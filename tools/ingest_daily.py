#!/usr/bin/env python3
"""일일 원본 엑셀 하나로 ETF·수정주가·컨센서스·RS 등급 DB를 한 번에 갱신.

  python3 tools/ingest_daily.py ~/Downloads/ETF_price_concensus_20260818.xlsx
  python3 tools/ingest_daily.py 시가고가.xlsx 저가종가.xlsx   # 나눠 받은 Peer Analysis 파일

- 기준일은 'ETF raw' 시트의 Date 셀(CPD [YYYYMMDD] / CPD-1TD [YYYYMMDD])에서 자동 인식
  (인식 실패 시 두 번째 인자로 YYYY-MM-DD 직접 지정)
- 실행 순서: build_data(ETF 보유내역) -> build_market(수정주가·컨센서스)
  -> build_index(코스피·코스닥 지수, 시트가 있을 때) -> build_halt/build_value.build_snapshot(거래정지 여부·거래대금·시가총액·유동시총, 열이 있을 때)
  -> build_earnings.build_daily(영업이익 컨센서스) -> build_rs(RS 등급) -> build_mrs(와인스타인 RS)
  -> build_high52(52주 신고가 돌파 분석, 스터디) -> build_etf_movers(편입 비중 증가 TOP 10 검증, 스터디)
  -> build_semi_cycle(반도체 병목 업종 과열 계기판, 스터디)
  -> build_minervini(미너비니 트렌드 템플릿) -> build_vcp(VCP 베이스) -> build_screen(주식 검색기 스냅샷)
- 어느 디렉터리에서 실행해도 저장소 기준 경로로 동작
- 별도 형식 파일은 시트 구조로 자동 인식: concensus_for_db*.xlsx(영업이익 실적·컨센서스 -> build_earnings),
  op_YYYYQn.csv(분기 영업이익, 원 단위 -> earnings/quarterly.parquet에 해당 분기 추가),
  kospi_kosdaq.xlsx(코스피·코스닥 지수 -> build_index)
"""
import sys, os, re, datetime, numbers
import openpyxl

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(HERE, 'etf'))
sys.path.insert(0, os.path.join(HERE, 'market'))
sys.path.insert(0, os.path.join(HERE, 'study'))
import build_data, build_market, build_rs, build_high52, build_earnings, build_minervini, build_etf_movers, build_index
import notes_todo, build_feps
import refresh_prices, build_halt, build_ohlc, build_value, build_flow, build_vcp, build_semi_cycle, build_mrs, build_screen


def detect_date(xlsx_path):
    """기준일(종가 기준일, YYYY-MM-DD) 인식.

    1순위: '수정주가' 시트에서 실제 가격이 채워진 마지막 날짜.
      CPD 태그는 장 시작 전에 받으면 다음 거래일을 가리켜 하루 밀리므로
      (예: 8/28 07시 다운로드 → CPD [20260828], 실제 데이터는 8/27 종가),
      값이 존재하는 마지막 날짜를 종가 기준일로 본다.
    2순위: 'ETF raw' 시트의 Date 셀 CPD 태그 (수정주가 시트가 없을 때).
    """
    wb = openpyxl.load_workbook(xlsx_path, read_only=True, data_only=True)

    if '수정주가' in wb.sheetnames:
        last = None
        for row in wb['수정주가'].iter_rows(values_only=True):
            d = row[0] if row else None
            if isinstance(d, datetime.datetime):
                if any(isinstance(v, numbers.Number) for v in row[1:]):
                    last = d.date()
        if last:
            return last.isoformat()

    ws = wb['ETF raw'] if 'ETF raw' in wb.sheetnames else wb[wb.sheetnames[0]]
    for i, row in enumerate(ws.iter_rows(values_only=True)):
        if i > 8:
            break
        for cell in row[:4]:
            m = re.search(r'\[(\d{8})\]', str(cell or ''))
            if m:
                d = m.group(1)
                return f'{d[:4]}-{d[4:6]}-{d[6:]}'
    return None


def main():
    csvs = [a for a in sys.argv[1:] if a.lower().endswith('.csv')]
    if csvs:                                    # 분기 영업이익 CSV(op_YYYYQn.csv) — 실적 DB에 분기 추가
        for f in csvs:
            if build_earnings.is_quarter_csv(f):
                print(f'== 분기 영업이익 CSV · {os.path.basename(f)}')
                build_earnings.build_quarter_csv(f)
            else:
                print(f'SKIP: 알 수 없는 CSV 형식 · {os.path.basename(f)}')
        print('== 완료')
        return
    files = [a for a in sys.argv[1:] if a.lower().endswith('.xlsx')]
    dates = [a for a in sys.argv[1:] if re.fullmatch(r'\d{4}-\d{2}-\d{2}', a)]
    if not files:
        sys.exit('사용법: python3 tools/ingest_daily.py <ETF_price_concensus_YYYYMMDD.xlsx> [YYYY-MM-DD]\n'
                 '       (용량 제한으로 나눠 받은 Peer Analysis 파일은 함께 지정: <파일1.xlsx> <파일2.xlsx>)')
    xlsx = files[0]
    all_sheets = {f: openpyxl.load_workbook(f, read_only=True).sheetnames for f in files}
    sheets = all_sheets[xlsx]

    # 실적·컨센서스 파일(concensus_for_db*.xlsx)이면 earnings 적재만 수행
    if any('annual margin' in s for s in sheets):
        print(f'== 영업이익 실적·컨센서스 파일 · {os.path.basename(xlsx)}')
        build_earnings.build(xlsx)
        print('== 완료')
        return
    # 시장지수 파일(kospi_kosdaq.xlsx)이면 index 적재만 수행
    if 'ETF raw' not in sheets and build_index.is_index_file(xlsx):
        print(f'== 시장지수 파일 · {os.path.basename(xlsx)}')
        build_index.build(xlsx)
        print('== 완료')
        return
    # Peer Analysis 배열 파일: 수정주가 전체 이력 시트(가격 DB 전면 갱신 + 종목명 정정)와
    # 거래정지 시계열 시트(halt DB), 수정 시가·고가·저가 시트(OHLC DB), 거래대금·시가총액·유동시가총액 시트(value·mcap·ffmcap DB),
    # 투자자별 순매수대금 시트(flow DB)를
    # 시트 구조로 각각 인식.
    # 30MB 제한으로 항목이 여러 파일에 나뉘면 함께 넘긴다 (OHLC는 파일 간 필드 병합).
    # 가격이 실제로 바뀐 경우에만 파생 재계산
    if all('ETF raw' not in all_sheets[f] for f in files):
        price_files = [f for f in files if refresh_prices.is_price_history_file(f)]
        halt_files = [f for f in files if build_halt.is_halt_file(f)]
        ohlc_files = [f for f in files if build_ohlc.is_ohlc_file(f)]
        value_files = [f for f in files if build_value.is_value_file(f)]
        flow_files = [f for f in files if build_flow.is_flow_file(f)]
        feps_files = [f for f in files if build_feps.is_feps_file(f)]
        if price_files or halt_files or ohlc_files or value_files or flow_files or feps_files:
            print(f"== Peer Analysis 파일 · {', '.join(os.path.basename(f) for f in files)}")
            changed = False
            for f in price_files:
                print(f'[수정주가 전체 갱신] {os.path.basename(f)}')
                changed = bool(refresh_prices.refresh(f).get('price_changed')) or changed
            for f in halt_files:
                print(f'[거래정지 시계열] {os.path.basename(f)}')
                build_halt.build(f)
            for f in value_files:
                print(f'[거래대금·시가총액·유동시총 시계열] {os.path.basename(f)}')
                build_value.build(f, dates[0] if dates else None)   # 날짜 인자 = CPD 열의 날짜
            if flow_files:
                print('[투자자별 순매수대금]')
                build_flow.build(flow_files)
            if feps_files:
                print('[Fwd EPS(12개월 선행, 지배주주)]')
                build_feps.build(feps_files, dates[0] if dates else None)   # 날짜 인자 = CPD 계열 열의 날짜
            if ohlc_files:
                print('[수정 시가·고가·저가]')
                changed = bool(build_ohlc.build(ohlc_files)) or changed
                changed = bool(build_ohlc.reconcile_price()) or changed
            if changed:
                print('[재계산 1/8] RS 등급 전체')
                build_rs.build(force=True)
                print('[재계산 2/8] 와인스타인 RS')
                build_mrs.build(force=True)
                print('[재계산 3/8] 52주 신고가 돌파 분석')
                build_high52.build()
                print('[재계산 4/8] 편입 비중 증가 TOP 10 검증')
                build_etf_movers.build()
                print('[재계산 5/8] 반도체 병목 업종 과열 계기판')
                build_semi_cycle.build()
                print('[재계산 6/8] 미너비니 트렌드 템플릿')
                build_minervini.build()
                print('[재계산 7/8] VCP 베이스')
                build_vcp.build(force=True)
                print('[재계산 8/8] 주식 검색기 스냅샷')
                build_screen.build()
            elif price_files or ohlc_files:
                print('가격 변경 없음 — 파생 재계산 생략')
            print('== 완료')
            notes_reminder()
            return

    date_key = dates[0] if dates else detect_date(xlsx)
    if not date_key:
        sys.exit('오류: 기준일을 인식하지 못했습니다. 두 번째 인자로 YYYY-MM-DD를 지정해주세요.')

    snap = build_market.SNAP_SHEET in sheets   # 신형 일일 스냅샷 형식
    print(f'== 기준일 {date_key} · {os.path.basename(xlsx)}')
    print('[1/14] ETF 보유내역')
    build_data.build(xlsx, date_key, os.path.join(REPO, 'tools', 'etf', 'data'))
    print('[2/14] 수정주가 · 목표주가')
    build_market.build(xlsx, date_key)
    print('[3/14] 수정 시가·고가·저가')
    if snap and build_ohlc.build_snapshot(xlsx, date_key):
        build_ohlc.reconcile_price()      # 분할·병합으로 종가가 고저 범위를 벗어나면 소급 보정
    elif not snap:
        print('SKIP: 스냅샷 시트 없음 (구형 파일)')
    print('[4/14] 코스피·코스닥 지수')
    if build_index.is_index_file(xlsx):
        build_index.build(xlsx)
    else:
        print('SKIP: 지수 시트 없음')
    print('[5/14] 거래정지 여부 · 거래대금 · 시가총액 · 유동시총 · 투자자 순매수')
    if snap:
        build_halt.build_snapshot(xlsx, date_key)
        build_value.build_snapshot(xlsx, date_key)   # 거래대금·시가총액·유동시총 열이 있을 때만
        build_flow.build_snapshot(xlsx, date_key)    # 투자자별 순매수대금 열이 있을 때만
    else:
        print('SKIP: 스냅샷 시트 없음 (구형 파일)')
    print('[6/14] 영업이익 컨센서스 · Fwd EPS')
    if snap:
        build_earnings.build_daily(xlsx, date_key)
        build_feps.build_snapshot(xlsx, date_key)     # Fwd EPS 열이 있을 때만
    else:
        print('SKIP: 스냅샷 시트 없음 (구형 파일)')
    print('[7/14] RS 등급')
    build_rs.build()
    print('[8/14] 와인스타인 RS')
    build_mrs.build()
    print('[9/14] 52주 신고가 돌파 분석')
    build_high52.build()
    print('[10/14] 편입 비중 증가 TOP 10 검증')
    build_etf_movers.build()
    print('[11/14] 반도체 병목 업종 과열 계기판')
    build_semi_cycle.build()
    print('[12/14] 미너비니 트렌드 템플릿')
    build_minervini.build()
    print('[13/14] VCP 베이스')
    build_vcp.build()
    print('[14/14] 주식 검색기 스냅샷')
    build_screen.build()
    print('== 완료')
    notes_reminder()


def notes_reminder():
    """템플릿 종목 메모(호재·악재·성장 스토리) 할 일 안내 — 실패해도 DB 반영은 그대로."""
    try:
        notes_todo.report()
    except Exception as e:
        print(f'[종목 메모] 점검 생략: {e}')


if __name__ == '__main__':
    main()
