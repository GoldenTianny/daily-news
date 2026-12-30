/* 이벤트 계좌 기록 — 관리자 '🎁 이벤트 계좌' 탭 (마스터 본인 전용)
 * 무상증자 이벤트 매매(메인 계좌와 별도 계좌)의 실전 기록을 백테스트 기대치와 비교한다.
 * 새 매매는 TRADES에, 원칙상 신호였지만 사지 않은 건은 SKIPPED에 추가한다.
 * 손익은 세금·수수료 전 금액(원). ratio = 1주당 신주 수. */
(function (root) {
'use strict';

// 지금 운용 규칙 (12/5 기준 — 11년 검증 뒤 확정 예정)
var RULE = {
  now: [
    ['계좌', '3,000만 원 (메인 추세매매 계좌와 별도) — 12/5 사용자 결정 · 계좌 평가액을 3,000만 원에 딱 맞춰 둠(12/9 사용자 결정 — 12/9 약 1,430만 원 추가 이체로 맞춤, 1종목 목표 금액은 3,000만 원 기준)'],
    ['대상', '무상증자 공시 전부 · 시총·배정 비율 제한 없음 (11년 검증: 모든 구간 플러스, 거를수록 돈이 덜 일함)'],
    ['매수', '공시 2거래일 뒤(D+2) 종가 · 금요일 공시면 화요일'],
    ['비중', '보유 종목 수로 똑같이 나눔 · 1종목 최대 33% (1개면 33%, 2개면 33%씩, 3개 이상이면 균등) · 새로 살 때와 팔 때마다 같은 금액으로 다시 맞춤'],
    ['거래대금 한도', '1종목 매수 금액은 그 종목 하루 거래대금(전 거래일 기준)의 2% 이내 — 남는 돈은 현금으로 둠 (12/5 사용자 결정, 백테스트에 없는 실전 체결 조정. 예: 한익스프레스 거래대금 0.74억 → 약 150만 원까지)'],
    ['주문 방법', '매수(D+2)·매도(권리부 마지막 날) 모두 15:20~15:29 동시호가에 지정가 주문 — 매수는 15:20 가격 +1% 이내, 매도는 −1% 이내 · 15:30 정각 주문은 체결 안 됨 · 15:20 거래대금이 전날의 절반 아래로 거래가 유난히 적으면 그날 기준 2%로 한도를 줄임 (12/10 사용자 결정 — 케이피항공산업을 15:10 장중에 사서 종가보다 +1.1%(약 8만 원) 비싸게 체결, 내 주문이 호가를 끌어올림. 백테스트도 종가 체결 가정)'],
    ['익절', '매수가 +15% 장중 도달 시 전량 (키움 자동감시 주문)'],
    ['못 닿으면', '권리부 마지막 날(권리락 전날) 종가 전량 — 신주가 묶이지 않게'],
    ['손절', '없음 (백테스트: 손절을 넣으면 나빠짐)'],
    ['최대 종목', '10종목 · 꽉 차면 새 신호 건너뜀 (수익률 최저 교체는 11년 내내 더 나빴음)']
  ],
  candidate: '계좌가 1억 가까이 커지면 시총 하한(300~500억)·거래대금 조건 추가 검토 · 실전 20~30건 뒤 백테스트와 비교',
  // 백테스트 기대치 (2015~2026.4, 748건, 비용 0.5%, 신주 안 묶이는 현실 기준) — 관리자 🧪 2026-12-05 기록 18~22번
  bench: [
    { name: '거래당 (D+2 · +15% · 권리부 마지막 날)', avg: 3.7, win: 65 },
    { name: '이전 규칙 (D+1 · +15%)', avg: 3.2, win: 62 }
  ],
  port: '운용(1종목 최대 33%): 11년 연 +75% · 최대 낙폭 −38% · 최악의 해 2022 −16% — 비용·체결·우연을 감안한 현실 기대 연 +30~40%, 낙폭 −40% 안팎'
};

var TRADES = [
  { name: '고려제강', code: '002240', pub: '2026-11-06', ratio: 0.111, record: '2027-01-01', buy: '2026-11-09', qty: 203, px: 14780,
    sell: '2026-11-19', out: 14340, why: '시간 청산 (D+9 종가)', note: '1주당 0.111주 · 권리락까지 약 7주로 멀었음 · 52주 고점 대비 −48% 약세 종목' },
  { name: '핑거스토리', code: '417180', pub: '2026-11-10', ratio: 0.3, record: '2026-11-25', buy: '2026-11-11', qty: 242, px: 4147,
    sell: '2026-11-23', out: 3605, why: '시간 청산 (권리부 마지막 날 종가)', note: '1주당 0.3주 · 240주 + 2주 같은 날 매도' },
  { name: '액트로', code: '290740', pub: '2026-11-25', ratio: 1, record: '2026-12-11', buy: '2026-11-27', qty: 220, px: 9247,
    sell: '2026-11-30', out: 10640, why: '+15% 익절', note: '1:1 · 11/26 시간외 일부 + 11/27 매수, 최종 220주 평단 9,247' },
  { name: '슈피겐코리아', code: '192440', pub: '2026-11-30', ratio: 2, record: '2026-12-15', buy: '2026-12-01', qty: 91, px: 34900,
    sell: '2026-12-11', out: 34110, why: '시간 청산 (권리부 마지막 날)', target: 40150, exitPlan: '2026-12-11', note: '1:2 · 권리락 12/14 · 신주 상장 2027-01-08 · 12/11(권리부 마지막 날) 종가 전량, 그 전 40,150 자동 매도' },
  { name: 'HLB이노베이션', code: '024850', pub: '2026-12-03', ratio: 0.05, record: '2026-12-18', buy: '2026-12-07', qty: 526, px: 19064,
    sell: '2026-12-16', out: 17300, why: '시간 청산 (권리부 마지막 날) · −92.8만(−9.3%)', target: 21950, exitPlan: '2026-12-16', note: '새 규칙(D+2 · 33%) 첫 매수 · 1주당 0.05주 · 시총 약 6,900억 · 목표 1,000만(계좌 3,000만 ÷ 3) · 12/16(권리부 마지막 날) 종가 전량, 그 전 +15% 21,950 자동 매도 · 슈피겐은 이전 규칙 종목이라 재조정 안 함(12/7 사용자 결정)' },
  { name: '한익스프레스', code: '014130', pub: '2026-12-03', ratio: 0.3, record: '2026-12-18', buy: '2026-12-07', qty: 618, px: 2484,
    sell: '2026-12-16', out: 2437, why: '시간 청산 (권리부 마지막 날) · −2.9만(−1.9%)', target: 2860, exitPlan: '2026-12-16', note: '새 규칙 · 1주당 0.3주 · 시총 약 286억 · 거래대금 2% 한도 약 153만(618주) 전량 체결 — 264주 2,490 + 354주 2,480(정규장 일부체결 2건) = 평단 2,484 · 12/16 종가 전량, 그 전 +15% 2,860 자동 매도' },
  { name: '넥스틴', code: '348210', pub: '2026-12-07', ratio: 0.1, record: '2027-01-04', buy: '2026-12-09', qty: 300, px: 24944,
    sell: '2026-12-29', out: 24908, why: '시간 청산 (권리부 마지막 날) · −1.1만(−0.1%)', target: 28700, exitPlan: '2026-12-29', note: '새 규칙(D+2 · 4종목 균등) · 1주당 0.1주 · 시총 약 2,470억 · 반도체 검사장비 · 목표 약 744만(3,000만 ÷ 4) → 300주 약 748만 · 12/29(화, 권리부 마지막 날 — 12/31 휴장) 종가 전량, 그 전 +15% 28,700 자동 매도 · 12/11 슈피겐 매도 뒤에도 케이피항공산업 매수로 4종목 유지 → 추가 매수 없음' },
  { name: '케이피항공산업', code: '288180', pub: '2026-12-08', ratio: 1, record: '2027-01-05', buy: '2026-12-10', qty: 1060, px: 7085,
    sell: '2026-12-30', out: 6664, why: '시간 청산 (권리부 마지막 날) · −44.6만(−5.9%)', target: 8150, exitPlan: '2026-12-30', note: '새 규칙(D+2 · 4종목 균등) · 1:1 · 시총 약 483억 · 항공기 부품 · 12/8 장중 공시, 공시일 +16.4% · 목표 약 744만 → 1,060주 약 751만 · 12/30(수, 권리부 마지막 날 — 12/31·1/1 휴장) 종가 전량, 그 전 +15% 8,150 자동 매도 · 1:1 구간은 11년 평균 +2.4%·승률 59%로 가장 약함' },
  { name: '한국피아이엠', code: '448900', pub: '2026-12-16', ratio: 2, record: '2027-01-04', buy: '2026-12-18', qty: 104, px: 88900,
    sell: '2026-12-29', out: 90000, why: '시간 청산 (권리부 마지막 날) · +11.4만(+1.2%)', target: 102200, exitPlan: '2026-12-29', note: '새 규칙(D+2 · 3종목 균등) · 1:2(200%) — 11년 데이터에서 가장 강했던 1주 초과 구간 · 시총 약 5,500억 · MIM 부품·로봇 신사업, 적자·PBR 10배로 변동성 큼 · 공시일 12/16 +19% 급등(장중 공시), 12/17 −9.9% · 목표 약 940만(평가액 약 2,830만 ÷ 3) → 104주 약 925만, 12/17 거래대금 약 1,000억이라 2% 한도 안 · 동시호가 체결 · 12/29(화, 권리부 마지막 날 — 넥스틴과 같은 날) 종가 전량, 그 전 +15% 102,200 자동 매도 · 넥스틴·케이피는 청산 7~8거래일 전이라 재조정 안 함(운용의 묘)' },
  { name: '오늘이엔엠', code: '192410', pub: '2026-12-28', ratio: 2.5, record: '2027-02-15', buy: '2026-12-30', qty: 3600, px: 2214,
    sell: null, out: null, why: '', target: 2550, exitPlan: '2027-01-28', note: '새 규칙(D+2 · 33%) · 1:2.5(250%) · 시총 약 560억 · 안테나 · 한도 1,000만이지만 당일 거래대금 2%(약 794만)로 3,600주 약 797만 · 주식병합(2.5주→1주) 동시 진행으로 2027-01-29~02-18 거래정지 → 정지 전 마지막 날 1/28(목) 종가 전량(12/30 사용자 결정), 그 전 +15% 2,550 자동 매도 · 비율은 병합 뒤 기준이라 실제 주식 수 증가는 약 40% · 병합은 12/31 임시주총 통과 조건 — 1/4 결과 확인, 부결·일정 변경 시 청산일 재계산 · 신주 상장금지 소송·투자주의 이력' }
];

// 전략 점검 규칙 (12/5 사용자 결정) — 감정이 아니라 숫자로 판단
var CHECKS = [
  ['실전 20건', '새 규칙(D+2 · 33%) 완료 20건의 거래당 평균이 +1.5% 미만이면 1종목 상한 33% → 20%'],
  ['실전 40건', '완료 40건의 거래당 평균이 0% 이하면 신규 매수 중단 · 원인 분석 뒤 재개 여부 결정'],
  ['계좌 낙폭', '낙폭이 나도 33% 유지 (12/5 사용자 결정 — 수익 극대화. 낙폭 단계 축소는 11년 연 +76% → +67%로 깎아서 뺌). 매수 중단도 하지 않음 — 중단하면 회복할 수단이 없어져 손실이 굳음'],
  ['2월 주의', '2월 공시는 11년 평균 +0.8%·승률 46%로 가장 약한 달(두 기간 모두) — 규칙은 그대로 매수(12/5 사용자 결정 A안), 알고 운용'],
  ['각오할 것', '11년 중 가장 긴 침체: 2022.7 → 2023.5 약 10개월(바닥 −38%, 2022.10). 2026.5 고점 뒤로도 −30%(7월)까지 빠진 뒤 아직 회복 중. 3,000만 원이면 −900만~−1,100만 원 구간을 몇 달 견뎌야 할 수 있음']
];
// 원칙상 신호였지만 사지 않은 건 — 나중에 결과를 채워 "건너뛴 판단"도 검증
var SKIPPED = [
];

var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
var won = function (v) { return Math.round(v).toLocaleString('ko-KR'); };
var man = function (v) { var m = v / 1e4; return (m > 0 ? '+' : m < 0 ? '−' : '') + Math.abs(m).toFixed(1) + '만'; };
var pct = function (v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1) + '%'; };
var md = function (d) { return d ? d.slice(5).replace('-', '/') : ''; };
var rat = function (r) { return r === 1 ? '1:1' : r >= 1 ? '1:' + r : r + '주'; };

var CSS = '.ev-lead{background:#f3f6fb;border-left:4px solid #1a3a6c;border-radius:8px;padding:10px 12px;font-size:13.5px;line-height:1.6}'
  + '.ev-kpi{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;margin:8px 0}'
  + '.ev-kpi div{background:#f7f8fb;border-radius:10px;padding:8px 10px}.ev-kpi span{display:block;font-size:11.5px;color:#6b7280}.ev-kpi b{font-size:17px;font-variant-numeric:tabular-nums}'
  + '.ev-wrap{overflow-x:auto}.ev-t td,.ev-t th{white-space:nowrap;font-size:12.5px;vertical-align:top}.ev-t td.n{text-align:right;font-variant-numeric:tabular-nums}.ev-t td.memo{white-space:normal;min-width:220px;color:#4b5563}'
  + '.ev-up{color:#c23b2e;font-weight:700}.ev-dn{color:#2b5fa8;font-weight:700}.ev-note{font-size:12px;color:#6b7280;line-height:1.6}'
  + '.ev-rule td:first-child{font-weight:700;white-space:nowrap;color:#33415c}';

function render(box) {
  var done = TRADES.filter(function (t) { return t.sell; }), open = TRADES.filter(function (t) { return !t.sell; });
  var rets = done.map(function (t) { return (t.out / t.px - 1) * 100; });
  var pnl = done.reduce(function (s, t) { return s + t.qty * (t.out - t.px); }, 0);
  var wins = rets.filter(function (r) { return r > 0; }).length;
  var avg = rets.length ? rets.reduce(function (a, b) { return a + b; }, 0) / rets.length : 0;
  var tp = done.filter(function (t) { return /익절/.test(t.why); }).length;
  var cls = function (v) { return v > 0 ? 'ev-up' : v < 0 ? 'ev-dn' : ''; };

  var h = '<div class="card"><h2>🎁 이벤트 계좌 (무상증자) <span class="cnt">메인 계좌와 별도 · 실전 ' + done.length + '건 완료 · 보유 ' + open.length + '</span></h2>'
    + '<div class="ev-lead">실전 기록을 쌓아 백테스트 기대치와 비교해요. 12/5부터 규칙: D+2 종가 매수 · 1종목 최대 33% 균등 · +15% 익절 · 권리부 마지막 날 매도. 건너뛴 신호도 결과를 채워 "건너뛴 판단"이 맞았는지 확인해요.</div>'
    + '<div class="ev-kpi"><div><span>완료 건수</span><b>' + done.length + '건</b></div>'
    + '<div><span>승률</span><b>' + (done.length ? Math.round(wins / done.length * 100) : 0) + '%</b></div>'
    + '<div><span>거래당 평균 (비용 전)</span><b class="' + cls(avg) + '">' + pct(avg) + '</b></div>'
    + '<div><span>+15% 익절</span><b>' + tp + ' / ' + done.length + '</b></div>'
    + '<div><span>누적 손익 (세금·수수료 전)</span><b class="' + cls(pnl) + '">' + man(pnl) + '</b></div></div>'
    + '<div class="ev-wrap"><table class="ev-t"><tr><th>비교</th><th>거래당 평균</th><th>승률</th></tr>'
    + '<tr><td><b>실전 (' + done.length + '건)</b></td><td class="n ' + cls(avg) + '">' + pct(avg) + '</td><td class="n">' + (done.length ? Math.round(wins / done.length * 100) : 0) + '%</td></tr>'
    + RULE.bench.map(function (b) { return '<tr><td>백테스트: ' + esc(b.name) + '</td><td class="n">+' + b.avg.toFixed(1) + '%</td><td class="n">' + b.win + '%</td></tr>'; }).join('')
    + '</table></div><p class="ev-note">백테스트는 2015~2026.4 748건, 비용 0.5% 차감·신주 안 묶이는 현실 기준(관리자 🧪 2026-12-05 기록 18~22번). ' + esc(RULE.port) + '. 실전은 아직 표본이 적어 숫자가 크게 흔들려요. 12/4까지 매수한 건(슈피겐 포함)은 이전 규칙(D+1 · 1건 약 10%).</p></div>';

  if (open.length) h += '<div class="card"><h2>보유 중</h2><div class="ev-wrap"><table class="ev-t"><tr><th>종목</th><th>비율</th><th>공시</th><th>매수</th><th>수량</th><th>평단</th><th>투입</th><th>+15% 익절가</th><th>청산 예정</th><th>메모</th></tr>'
    + open.map(function (t) { return '<tr><td><b>' + esc(t.name) + '</b></td><td>' + rat(t.ratio) + '</td><td>' + md(t.pub) + '</td><td>' + md(t.buy) + '</td><td class="n">' + t.qty + '</td><td class="n">' + won(t.px) + '</td><td class="n">' + man(t.qty * t.px).replace('+', '') + '</td><td class="n">' + won(t.target || t.px * 1.15) + '</td><td>' + md(t.exitPlan) + ' 종가</td><td class="memo">' + esc(t.note) + '</td></tr>'; }).join('')
    + '</table></div></div>';

  h += '<div class="card"><h2>완료한 매매 <span class="cnt">' + done.length + '건</span></h2><div class="ev-wrap"><table class="ev-t"><tr><th>종목</th><th>비율</th><th>공시</th><th>매수</th><th>매도</th><th>수량</th><th>평단</th><th>매도가</th><th>수익률</th><th>손익</th><th>매도 이유</th><th>메모</th></tr>'
    + done.slice().reverse().map(function (t) { var r = (t.out / t.px - 1) * 100, p = t.qty * (t.out - t.px);
        return '<tr><td><b>' + esc(t.name) + '</b></td><td>' + rat(t.ratio) + '</td><td>' + md(t.pub) + '</td><td>' + md(t.buy) + '</td><td>' + md(t.sell) + '</td><td class="n">' + t.qty + '</td><td class="n">' + won(t.px) + '</td><td class="n">' + won(t.out) + '</td><td class="n ' + cls(r) + '">' + pct(r) + '</td><td class="n ' + cls(p) + '">' + man(p) + '</td><td>' + esc(t.why) + '</td><td class="memo">' + esc(t.note) + '</td></tr>'; }).join('')
    + '</table></div></div>';

  if (SKIPPED.length) h += '<div class="card"><h2>건너뛴 신호 <span class="cnt">' + SKIPPED.length + '건</span></h2><div class="ev-wrap"><table class="ev-t"><tr><th>종목</th><th>비율</th><th>공시</th><th>기준일</th><th>건너뛴 이유</th><th>메모</th></tr>'
    + SKIPPED.map(function (t) { return '<tr><td><b>' + esc(t.name) + '</b></td><td>' + rat(t.ratio) + '</td><td>' + md(t.pub) + '</td><td>' + md(t.record) + '</td><td class="memo">' + esc(t.why) + '</td><td class="memo">' + esc(t.note) + '</td></tr>'; }).join('')
    + '</table></div><p class="ev-note">12/5 재검증(현실 기준)에서는 작은 비율도 평균 +2~4%로 플러스였어요 — 건너뛴 판단이 맞았는지 권리락 전날 가격으로 확인해 채워요.</p></div>';

  h += '<div class="card"><h2>전략 점검 규칙 <span class="cnt">12/5 결정</span></h2><div class="ev-wrap"><table class="ev-t ev-rule">' + CHECKS.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td class="memo">' + esc(r[1]) + '</td></tr>'; }).join('') + '</table></div><p class="ev-note">11년 시뮬레이션: 최악의 시점(2022.7 고점)에 3,000만 원으로 시작했어도 그대로 운용하면 2023년 말 3,815만 원(+27%, 최저 2,061만 원). 「−30%에서 매수 중단」은 2,335만 원에서 멈춰 회복하지 못함. 11년 전체: 33% 유지 연 +76% · 낙폭 −38% / 낙폭 단계 축소 연 +67% · −35%.</p></div>';
  h += '<div class="card"><h2>지금 운용 규칙</h2><div class="ev-wrap"><table class="ev-t ev-rule">'
    + RULE.now.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td class="memo">' + esc(r[1]) + '</td></tr>'; }).join('')
    + '<tr><td>다음 검토</td><td class="memo">' + esc(RULE.candidate) + '</td></tr></table></div></div>';
  box.innerHTML = h;
}

root.EventLog = {
  TRADES: TRADES, SKIPPED: SKIPPED, RULE: RULE, CHECKS: CHECKS,
  mount: function (box) {
    if (!document.getElementById('ev-css')) { var st = document.createElement('style'); st.id = 'ev-css'; st.textContent = CSS; document.head.appendChild(st); }
    var done = false;
    return { open: function () { if (!done) { render(box); done = true; } } };
  }
};
})(window);
