#!/usr/bin/env node
/* Fwd EPS(12개월 선행, 지배주주) 90일 변화율 — 매수 제외 예외 판단용
 *   node tools/market/feps_change.js 종목명1 종목명2 ...   (이름 대신 A코드도 가능)
 * 규칙: 주력 대상 = 시총 9천억↑ + 90일 Fwd EPS +20%↑(12/5 변경, 이전 +10%) · 9천억 미만 + 컨센 종목은 매수 제외, 단 +20% 이상이면 최대 0.25R
 * 데이터: db/market/feps/*.parquet (build_feps.py) */
const fs = require('fs'), path = require('path');
const REPO = path.resolve(__dirname, '..', '..');
const hp = (0, eval)(fs.readFileSync(path.join(REPO, 'tools/etf/hyparquet.min.js'), 'utf8') + ';hyparquet');
const rd = async f => { const b = fs.readFileSync(f); return hp.parquetReadObjects({ file: b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }); };
const dstr = x => (x instanceof Date ? x.toISOString() : String(x)).slice(0, 10);
(async () => {
  const want = process.argv.slice(2);
  if (!want.length) { console.error('사용법: node tools/market/feps_change.js 종목명 ...'); process.exit(1); }
  const dir = path.join(REPO, 'db/market/feps');
  if (!fs.existsSync(dir)) { console.error('db/market/feps 없음 — Fwd EPS 파일을 ingest_daily.py로 먼저 반영'); process.exit(1); }
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.parquet')).sort().slice(-5);
  const by = new Map();
  for (const f of files) for (const r of await rd(path.join(dir, f))) {
    const k = r.code; if (!by.has(k)) by.set(k, { name: r.name, s: [] }); by.get(k).s.push([dstr(r.date), Number(r.eps)]);
  }
  const last = [...by.values()].reduce((m, v) => { const d = v.s.map(x => x[0]).sort().pop(); return d > m ? d : m; }, '');
  const cut = new Date(new Date(last) - 90 * 864e5).toISOString().slice(0, 10);
  console.log(`기준일 ${last} · 비교일 ${cut} 이전 마지막 값`);
  console.log('종목 | 90일 전 | 지금 | 변화 | 주력 조건(+20%↑, 12/5) | 옛 기준(+10%↑)');
  for (const w of want) {
    const e = [...by.entries()].find(([c, v]) => c === w || v.name === w);
    if (!e) { console.log(`${w} | — | — | 커버리지 없음 | ❌ | —`); continue; }
    const s = e[1].s.sort((a, b) => a[0] < b[0] ? -1 : 1), now = s[s.length - 1][1];
    const old = s.filter(x => x[0] <= cut).pop();
    if (!old) { console.log(`${w} | — | ${now} | 비교불가 | ❌ | —`); continue; }
    const o = old[1];
    const ch = o > 0 && now > 0 ? (now / o - 1) * 100 : null;
    const tag = ch === null ? (o <= 0 && now > 0 ? '흑자전환' : '적자') : (ch >= 0 ? '+' : '') + ch.toFixed(0) + '%';
    console.log(`${w} | ${o} | ${now} | ${tag} | ${ch !== null && ch >= 20 ? '✅' : '❌'} | ${ch !== null && ch >= 10 ? '✅' : '❌'}`);
  }
})();
