#!/usr/bin/env node
/* 미너비니 템플릿 통과 종목 비율로 본 시장 폭(강도) — 매일 점검용
 *   node tools/market/template_breadth.js [표시할 일수=10]
 * - 통과 비율 = 그날 템플릿 8/8 통과 종목 ÷ 판정 모집단(n_univ)
 * - 10일 변화(%p): 강한 종목이 늘고 있는지. 2025-01~2026-11 검증: +1.9%p 이상이면 이후 20일 코스피 +11.3%(93% 상승)
 * - 좁은 상승 경고: 코스피 종가가 60거래일 최고가의 −2% 이내인데 통과 비율이 20거래일 전보다 낮을 때
 *   (2026-02 통과 비율 정점 21.5% → 6월 지수 고점 9,115 때 4%대로 줄어든 뒤 −49% 하락한 패턴)
 */
const fs = require('fs'), path = require('path');
const REPO = path.resolve(__dirname, '..', '..');
const hp = (0, eval)(fs.readFileSync(path.join(REPO, 'tools/etf/hyparquet.min.js'), 'utf8') + ';hyparquet');
const rd = async f => { const b = fs.readFileSync(f); return hp.parquetReadObjects({ file: b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }); };
const dstr = x => (x instanceof Date ? x.toISOString() : String(x)).slice(0, 10);

(async () => {
  const show = Number(process.argv[2] || 10);
  const mdir = path.join(REPO, 'db/market/minervini');
  const files = fs.readdirSync(mdir).filter(f => f.endsWith('.parquet')).sort().slice(-5);
  const days = {};
  for (const f of files) for (const r of await rd(path.join(mdir, f))) {
    const k = dstr(r.date), o = days[k] || (days[k] = { pass: 0, n7: 0, univ: Number(r.n_univ) });
    if (r.passed) o.pass++; else if (Number(r.pass_n) === 7) o.n7++;
  }
  const idx = {};
  const years = [...new Set(Object.keys(days).map(k => k.slice(0, 4)))];
  for (const y of years) {
    const f = path.join(REPO, 'db/market/index', y + '.parquet');
    if (fs.existsSync(f)) for (const r of await rd(f)) if (r.name === '코스피') idx[dstr(r.date)] = Number(r.close);
  }
  const ks = Object.keys(days).sort().filter(k => idx[k]);
  const pct = k => days[k].pass / days[k].univ * 100;
  const rows = ks.map((k, i) => {
    const p = pct(k), p10 = i >= 10 ? p - pct(ks[i - 10]) : null, p20 = i >= 20 ? p - pct(ks[i - 20]) : null;
    const hi60 = Math.max(...ks.slice(Math.max(0, i - 59), i + 1).map(x => idx[x]));
    const narrow = p20 !== null && idx[k] >= hi60 * 0.98 && p20 < 0;
    return { k, pass: days[k].pass, n7: days[k].n7, p, p10, p20, kospi: idx[k], narrow };
  });
  const f = (v, d = 2) => v === null ? '—' : (v >= 0 ? '+' : '') + v.toFixed(d);
  console.log('날짜 | 통과 | 7/8 | 통과 비율 | 10일 변화 | 20일 변화 | 코스피 | 좁은 상승');
  for (const r of rows.slice(-show)) console.log(`${r.k} | ${r.pass} | ${r.n7} | ${r.p.toFixed(2)}% | ${f(r.p10)}%p | ${f(r.p20)}%p | ${r.kospi.toFixed(2)} | ${r.narrow ? '⚠️' : ''}`);
  const L = rows[rows.length - 1];
  const sig = L.p10 !== null && L.p10 >= 1.9 ? '확장 신호(강한 종목 빠르게 증가)' : L.p10 !== null && L.p10 <= -1.7 ? '수축(강한 종목 빠르게 감소)' : '정체';
  console.log(`[시장 폭] ${L.k} 템플릿 통과 ${L.pass}개(${L.p.toFixed(2)}%) · 10일 ${f(L.p10)}%p · 20일 ${f(L.p20)}%p → ${sig}${L.narrow ? ' · ⚠️ 좁은 상승 경고(지수 고점권인데 강한 종목 감소)' : ''}`);
})();
