#!/usr/bin/env python3
"""시장 DB -> 주도주 연구 데이터 (study/leaders/)

목적: 연도별 주도주를 골라 차트에서 직접 매수 타이밍을 짚고, 그 날의
스냅샷(RS·미너비니·시총·Fwd EPS 변화·이평 위치)을 바로 볼 수 있게 한다.

정의
- 주도주: 각 연도 수익률(직전 연말 종가 -> 그해 마지막 종가) 상위 TOPN.
  직전 연말 시가총액 MIN_MCAP 이상. ETF·ETN·스팩·우선주 제외(build_high52.universe_filter).
  직전 연말에 Fwd EPS(지배) 추정치가 있고 흑자(> 0)인 종목만 — 애널리스트 커버리지가 있어
  Fwd EPS 변화로 판단할 수 있는 종목으로 한정 (바이오·테마 등 추정 없는 종목 제외).
- 차트 구간: 전년 7월 1일 ~ 그해 12월 31일. MA·52주 고점은 그 전 이력까지 써서 계산.
- 첫 신고가 돌파일: 전년 10월 1일 ~ 그해 고점일 사이에 종가가 직전 250거래일 최고 종가를 처음 넘은 날.

산출물
- study/leaders/index.json : 연도별 종목 목록(코드·이름·업종·연간 수익률·순위·돌파일)
- study/leaders/YYYY.json  : 그해 종목별 일별 배열
    d 날짜(YYYYMMDD), c 종가, m50/m200 이평, h52 직전 250거래일 최고 종가,
    rs RS 등급, mv 미너비니 충족 수(6 미만은 null), mc 시총(억), e Fwd EPS(지배)

주의: 2023-12-28 이전 가격·시총은 현재 상장 종목만 담겨 있음(생존 편향).
실행: python3 tools/study/build_leaders.py
"""
import os, sys, glob, json
import pandas as pd, numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'study'))
from build_high52 import universe_filter  # noqa: E402

DB = os.path.join(ROOT, 'db', 'market')
OUT = os.path.join(ROOT, 'study', 'leaders')
TOPN = 10
MIN_MCAP = 3e11
FIRST_YEAR = 2016


def load(sub, cols=None):
    fs = sorted(glob.glob(os.path.join(DB, sub, '*.parquet')))
    return pd.concat([pd.read_parquet(f, columns=cols) for f in fs], ignore_index=True)


def piv(df, v):
    df = df.copy(); df['date'] = pd.to_datetime(df['date'])
    return df.pivot_table(index='date', columns='code', values=v)


def main():
    os.makedirs(OUT, exist_ok=True)
    px = load('price', ['date', 'code', 'name', 'close'])
    names = px.drop_duplicates('code', keep='last').set_index('code')['name']
    uni = universe_filter(names.reset_index())
    px = px[px.code.isin(set(uni.code))]
    P = piv(px, 'close')
    M = piv(load('mcap'), 'mcap')
    notes = json.load(open(os.path.join(DB, 'stock_notes.json')))
    ind_names = notes.get('industry_names', {})
    ind = json.load(open(os.path.join(DB, 'industry.json')))['map']
    days = P.index
    hi = P.rolling(250, min_periods=200).max().shift(1)

    F = piv(load('feps'), 'eps')
    picks = {}
    for y in range(FIRST_YEAR, days[-1].year + 1):
        ys = days[days.year == y]
        if len(ys) < 50:
            continue
        prev_end = days[days < ys[0]][-1]
        ret = P.loc[ys[-1]] / P.loc[prev_end] - 1
        mc0 = M.loc[:prev_end].iloc[-1].reindex(ret.index)
        e0 = F.loc[:prev_end].tail(25).ffill().iloc[-1].reindex(ret.index)   # 직전 연말 Fwd EPS
        top = ret[(mc0 >= MIN_MCAP) & (e0 > 0)].dropna().sort_values(ascending=False).head(TOPN)
        picks[y] = [(i + 1, c, float(r)) for i, (c, r) in enumerate(top.items())]

    codes = {c for v in picks.values() for _, c, _ in v}
    R = piv(load('rs').query('code in @codes'), 'rs')
    MV = piv(load('minervini', ['date', 'code', 'pass_n']).query('code in @codes'), 'pass_n')
    P = P[sorted(codes)]; hi = hi[sorted(codes)]
    ma50 = P.rolling(50).mean(); ma200 = P.rolling(200).mean()

    def col(df, c, idx):
        return df[c].reindex(idx) if c in df.columns else pd.Series(np.nan, index=idx)

    def arr(s, nd=0, scale=1.0):
        return [None if pd.isna(v) else (round(v / scale, nd) if nd else int(round(v / scale))) for v in s]

    index = {'updated': days[-1].strftime('%Y-%m-%d'), 'topn': TOPN, 'min_mcap_eok': int(MIN_MCAP / 1e8), 'years': []}
    for y, lst in picks.items():
        out = {}
        items = []
        for rank, c, r in lst:
            s = P[c].loc[f'{y-1}-07-01':f'{y}-12-31'].dropna()
            if len(s) < 40:
                continue
            idx = s.index
            # 첫 52주 신고가 돌파일
            lo = idx[idx >= pd.Timestamp(f'{y-1}-10-01')]
            peak = s.loc[f'{y-1}-12-01':].idxmax() if len(s.loc[f'{y-1}-12-01':]) else s.idxmax()
            brk = s[(s > hi[c].reindex(idx)) & (idx >= (lo[0] if len(lo) else idx[0])) & (idx <= peak)]
            feps = col(F, c, F.index.union(idx)).ffill(limit=25).reindex(idx)
            out[c] = {
                'd': [d.strftime('%Y%m%d') for d in idx],
                'c': arr(s),
                'm50': arr(ma50[c].reindex(idx)),
                'm200': arr(ma200[c].reindex(idx)),
                'h52': arr(hi[c].reindex(idx)),
                'rs': arr(col(R, c, idx)),
                'mv': arr(col(MV, c, idx)),
                'mc': arr(col(M, c, M.index.union(idx)).ffill(limit=5).reindex(idx), scale=1e8),
                'e': arr(feps),
            }
            iv = ind.get(c, '')
            items.append({'code': c, 'name': names.get(c, c), 'rank': rank, 'ret': round(r * 100, 1),
                          'ind': ind_names.get(str(iv), ''),
                          'brk': brk.index[0].strftime('%Y-%m-%d') if len(brk) else None})
        json.dump(out, open(os.path.join(OUT, f'{y}.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
        index['years'].append({'year': y, 'partial': y == days[-1].year, 'stocks': items})
        print(y, len(items))
    json.dump(index, open(os.path.join(OUT, 'index.json'), 'w'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
