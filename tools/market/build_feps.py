#!/usr/bin/env python3
"""12개월 선행 EPS(Fwd.12M, 지배주주) 시계열 -> db/market/feps/

원본: HTS Peer Analysis 다운로드. 행 = 종목, 열 = 일자, 항목명 'EPS(Fwd.12M, 지배)'(없으면 'EPS(Fwd.12M)').
일자는 Period 행 또는 Base Date 행의 YYYYMMDD에서 읽는다. Base Date가 'CPW'처럼 날짜가 아닌 열은
조회 시점 값을 모든 날짜에 복사한 것이라 시계열로 쓰지 않는다(2026-11 받은 파일의 첫 시트가 이 경우).

산출물: db/market/feps/YYYY-MM.parquet — date DATE, code VARCHAR, name VARCHAR, eps DOUBLE (원, 지배주주 기준)
- 같은 (date, code)는 새 값으로 교체, 내용이 같은 달은 다시 쓰지 않음
- 용도: 매수 제외 규칙 예외 판단 — 시총 1조 미만 + 영업이익 컨센 종목이라도 90일 전 대비 Fwd EPS +20% 이상이면 매수 허용
  (2025-02~2026-11 52주 신고가 돌파 백테스트: 해당 47건 거래당 +0.68R, 반기 3번 모두 양수 / 나머지 마이너스)
    node tools/market/feps_change.js 종목명 ...   # 90일 변화율 조회
- 일일 파일 '수정주가, 목표주가' 시트의 Fwd EPS 열(Base Date 'CPD')은 build_snapshot()으로 1일치 병합 (ingest_daily 6단계)
실행: python3 tools/market/build_feps.py <파일.xlsx> [...] [--cpd=YYYY-MM-DD]   (ingest_daily.py가 시트 구조로 자동 인식)
"""
import sys, os, re, glob, numbers, datetime
import openpyxl

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(REPO, 'db', 'market', 'feps')
LABELS = ('EPS(Fwd.12M, 지배)', 'EPS(Fwd.12M)')     # 앞쪽 우선
KEYS = ['date', 'code']


def clean_name(s):
    return re.sub(r'^\(주\)|^㈜', '', str(s or '').strip()).strip()


def _header(rows):
    hdr = {str(r[1] or '').strip(): i for i, r in enumerate(rows[:16]) if r and len(r) > 1 and r[1]}
    code_hdr = next((i for i, r in enumerate(rows[:18]) if r and str(r[0] or '').strip() == 'Code'), None)
    return hdr, code_hdr


def _date_of(*vals):
    for v in vals:
        s = str(v or '').strip()
        if re.fullmatch(r'\d{8}', s):
            return datetime.date(int(s[:4]), int(s[4:6]), int(s[6:]))
    return None


def date_columns(rows, cpd_date=None):
    """-> (code_hdr, [(열 번호, 날짜)]) — 지배 항목 열이 있으면 그것만, 없으면 연결 항목. 날짜 없는 열(CPW 등)은 제외.
    cpd_date를 주면 Base Date가 'CPD'·'CPD-1TD' 같은 열을 그 날짜로 쓴다 (받은 시각 기준 상대 날짜라 확인한 경우에만)"""
    hdr, code_hdr = _header(rows)
    if code_hdr is None:
        return None, []
    item = rows[code_hdr]
    period = rows[hdr['Period']] if 'Period' in hdr else [None] * len(item)
    base = rows[hdr['Base Date']] if 'Base Date' in hdr else [None] * len(item)
    for label in LABELS:
        cols = []
        for c in range(3, len(item)):
            if str(item[c] or '').strip() != label:
                continue
            b = base[c] if c < len(base) else None
            if cpd_date and re.fullmatch(r'CPD(-\d+(TD)?)?', str(b or '').strip()):
                cols.append((c, cpd_date))
                continue
            if b not in (None, '') and _date_of(b) is None:
                continue                    # Base Date 'CPW' 등: 조회 시점 값을 복사한 열 — 시계열 아님
            d = _date_of(b, period[c] if c < len(period) else None)
            if d:
                cols.append((c, d))
        if cols:
            return code_hdr, cols
    return code_hdr, []


def is_feps_file(xlsx_path):
    wb = openpyxl.load_workbook(xlsx_path, read_only=True, data_only=True)
    for ws in wb.worksheets:
        for i, row in zip(range(18), ws.iter_rows(values_only=True)):
            if row and str(row[0] or '').strip() == 'Code':
                if any(str(v or '').strip() in LABELS for v in row[3:]):
                    return True
                break
    return False


def parse(xlsx_path, cpd_date=None):
    import pandas as pd
    wb = openpyxl.load_workbook(xlsx_path, read_only=True, data_only=True)
    best = []
    for ws in wb.worksheets:
        rows = list(ws.iter_rows(values_only=True))
        code_hdr, cols = date_columns(rows, cpd_date)
        if not cols:
            continue
        out = []
        for r in rows[code_hdr + 1:]:
            code = str(r[0] or '').strip()
            if not code.startswith('A'):
                continue
            nm = clean_name(r[1])
            for c, d in cols:
                v = r[c] if c < len(r) else None
                if isinstance(v, numbers.Number):
                    out.append((d, code, nm, float(v)))
        print(f'    {os.path.basename(xlsx_path)} / {ws.title}: 날짜 열 {len(cols)}개 · {len(out):,}행')
        if len(out) > len(best):
            best = out
    return pd.DataFrame(best, columns=KEYS + ['name', 'eps'])


def write(df):
    import duckdb, pandas as pd
    os.makedirs(OUT, exist_ok=True)
    con = duckdb.connect()
    n_new = n_same = 0
    for ym, g in df.groupby(df['date'].map(lambda d: f'{d.year:04d}-{d.month:02d}')):
        dst = os.path.join(OUT, ym + '.parquet')
        if os.path.exists(dst):
            old = pd.read_parquet(dst)
            old['date'] = pd.to_datetime(old['date']).dt.date
            g = pd.concat([old, g]).drop_duplicates(KEYS, keep='last')
        g = g.sort_values(KEYS).reset_index(drop=True)
        g['date'] = g['date'].astype(str).str[:10]
        if os.path.exists(dst):
            o = pd.read_parquet(dst); o['date'] = o['date'].astype(str).str[:10]
            if o.sort_values(KEYS).reset_index(drop=True)[KEYS + ['eps']].equals(g[KEYS + ['eps']]):
                n_same += 1
                continue
        con.execute(f"""
            COPY (SELECT CAST(date AS DATE) AS date, code, name, CAST(eps AS DOUBLE) AS eps FROM g ORDER BY date, code)
            TO '{dst}' (FORMAT PARQUET, COMPRESSION SNAPPY)""")
        n_new += 1
    size = sum(os.path.getsize(f) for f in glob.glob(os.path.join(OUT, '*.parquet')))
    print(f"OK  Fwd EPS -> db/market/feps/: {len(df):,}행, 종목 {df['code'].nunique():,}개, "
          f"{df['date'].min()} ~ {df['date'].max()} | 월 파일 {n_new}개 갱신, {n_same}개 동일 ({size // 1024}KB)")
    return n_new


def build(xlsx_paths, cpd_date=None):
    """cpd_date(YYYY-MM-DD): 'CPD'/'CPD-1TD' 열을 이 날짜로 적재 (기본은 제외)"""
    if isinstance(xlsx_paths, str):
        xlsx_paths = [xlsx_paths]
    if isinstance(cpd_date, str):
        cpd_date = datetime.date.fromisoformat(cpd_date)
    import pandas as pd
    frames = [d for d in (parse(f, cpd_date) for f in xlsx_paths) if not d.empty]
    if not frames:
        print('SKIP: Fwd EPS 날짜별 데이터 없음 (Base Date가 CPW뿐인 시트는 시계열이 아님)')
        return False
    return write(pd.concat(frames).drop_duplicates(KEYS, keep='last')) > 0


def build_snapshot(xlsx_path, date_key):
    """일일 파일('수정주가, 목표주가' 시트)의 Fwd EPS 열(Base Date 'CPD') -> 기준일 1일치 병합. 열이 없으면 건너뜀"""
    import pandas as pd
    wb = openpyxl.load_workbook(xlsx_path, read_only=True, data_only=True)
    d = datetime.date.fromisoformat(date_key)
    out = []
    for ws in wb.worksheets:
        rows = list(ws.iter_rows(values_only=True))
        hdr, code_hdr = _header(rows)
        if code_hdr is None or 'Base Date' not in hdr:
            continue
        item, base = rows[code_hdr], rows[hdr['Base Date']]
        col = next((c for lab in LABELS for c in range(3, len(item))
                    if str(item[c] or '').strip() == lab and re.fullmatch(r'CPD(-\d+)?', str(base[c] or '').strip())), None)
        if col is None:
            continue
        for r in rows[code_hdr + 1:]:
            code = str(r[0] or '').strip()
            v = r[col] if col < len(r) else None
            if code.startswith('A') and isinstance(v, numbers.Number):
                out.append((d, code, clean_name(r[1]), float(v)))
    if not out:
        print('SKIP: Fwd EPS 열 없음')
        return False
    write(pd.DataFrame(out, columns=KEYS + ['name', 'eps']).drop_duplicates(KEYS, keep='last'))
    return True


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    cpd = next((a.split('=', 1)[1] for a in sys.argv[1:] if a.startswith('--cpd=')), None)
    build([a for a in sys.argv[1:] if not a.startswith('--')], cpd)
