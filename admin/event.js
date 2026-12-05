/* 이벤트 계좌 기록 — 관리자 '🎁 이벤트 계좌' 탭 (마스터 본인 전용)
 * 무상증자 이벤트 매매(메인 계좌와 별도 계좌)의 실전 기록을 백테스트 기대치와 비교한다.
 * 새 매매는 TRADES에, 원칙상 신호였지만 사지 않은 건은 SKIPPED에 추가한다.
 * 손익은 세금·수수료 전 금액(원). ratio = 1주당 신주 수. */
(function (root) {
'use strict';

// 지금 운용 규칙 (12/5 기준 — 11년 검증 뒤 확정 예정)
var RULE = {
  now: [
    ['매수', '공시 다음 거래일(D+1) 종가 · 1건당 이벤트 계좌의 약 10%(약 300만 원)'],
    ['익절', '매수가 +15% 장중 도달 시 전량 (키움 자동감시 주문)'],
    ['못 닿으면', '권리부 마지막 날(권리락 전날) 종가 전량 — 신주가 묶이지 않게'],
    ['손절', '없음 (백테스트: 손절을 넣으면 나빠짐)'],
    ['최대 종목', '10종목 · 꽉 차면 새 신호 건너뜀']
  ],
  candidate: 'D+2 종가 매수 · 1:1은 낮추거나 제외 · 최대 7종목(1건 약 14%) — 2016~2020 공시 목록으로 11년 검증 뒤 결정',
  // 백테스트 기대치 (2021~2026.4, 410건, 비용 0.5%, 신주 안 묶이는 현실 기준) — 관리자 🧪 2026-12-05 기록 11~17번
  bench: [
    { name: '지금 규칙 (D+1 · +15% · 권리부 마지막 날)', avg: 2.7, win: 60 },
    { name: '후보 (D+2 · +15% · 권리부 마지막 날)', avg: 3.5, win: 64 }
  ]
};

var TRADES = [
  { name: '고려제강', code: '002240', pub: '2026-11-06', ratio: 0.111, record: '2027-01-01', buy: '2026-11-09', qty: 203, px: 14780,
    sell: '2026-11-19', out: 14340, why: '시간 청산 (D+9 종가)', note: '1주당 0.111주 · 권리락까지 약 7주로 멀었음 · 52주 고점 대비 −48% 약세 종목' },
  { name: '핑거스토리', code: '417180', pub: '2026-11-10', ratio: 0.3, record: '2026-11-25', buy: '2026-11-11', qty: 242, px: 4147,
    sell: '2026-11-23', out: 3605, why: '시간 청산 (권리부 마지막 날 종가)', note: '1주당 0.3주 · 240주 + 2주 같은 날 매도' },
  { name: '액트로', code: '290740', pub: '2026-11-25', ratio: 1, record: '2026-12-11', buy: '2026-11-27', qty: 220, px: 9247,
    sell: '2026-11-30', out: 10640, why: '+15% 익절', note: '1:1 · 11/26 시간외 일부 + 11/27 매수, 최종 220주 평단 9,247' },
  { name: '슈피겐코리아', code: '192440', pub: '2026-11-30', ratio: 2, record: '2026-12-15', buy: '2026-12-01', qty: 91, px: 34900,
    sell: null, out: null, why: '', target: 40150, exitPlan: '2026-12-11', note: '1:2 · 권리락 12/14 · 신주 상장 2027-01-08 · 12/11(권리부 마지막 날) 종가 전량, 그 전 40,150 자동 매도' }
];

// 원칙상 신호였지만 사지 않은 건 — 나중에 결과를 채워 "건너뛴 판단"도 검증
var SKIPPED = [
  { name: 'HLB이노베이션', code: '024850', pub: '2026-12-03', ratio: 0.05, record: '2026-12-18', why: '배정 비율이 작음(0.05주) — 사용자 결정', note: '시총 6,919억 · 공시일 +3.8%' },
  { name: '한익스프레스', code: '014130', pub: '2026-12-03', ratio: 0.3, record: '2026-12-18', why: '배정 비율이 작고 초소형(시총 286억, 거래대금 약 1.3억)', note: '공시일 +3.5%' }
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
    + '<div class="ev-lead">실전 기록을 쌓아 백테스트 기대치와 비교해요. 30건쯤 모이면 실전 평균이 백테스트의 절반 이상인지 보고 비중(1건 10% → 14%)을 정해요. 건너뛴 신호도 결과를 채워 "건너뛴 판단"이 맞았는지 확인해요.</div>'
    + '<div class="ev-kpi"><div><span>완료 건수</span><b>' + done.length + '건</b></div>'
    + '<div><span>승률</span><b>' + (done.length ? Math.round(wins / done.length * 100) : 0) + '%</b></div>'
    + '<div><span>거래당 평균 (비용 전)</span><b class="' + cls(avg) + '">' + pct(avg) + '</b></div>'
    + '<div><span>+15% 익절</span><b>' + tp + ' / ' + done.length + '</b></div>'
    + '<div><span>누적 손익 (세금·수수료 전)</span><b class="' + cls(pnl) + '">' + man(pnl) + '</b></div></div>'
    + '<div class="ev-wrap"><table class="ev-t"><tr><th>비교</th><th>거래당 평균</th><th>승률</th></tr>'
    + '<tr><td><b>실전 (' + done.length + '건)</b></td><td class="n ' + cls(avg) + '">' + pct(avg) + '</td><td class="n">' + (done.length ? Math.round(wins / done.length * 100) : 0) + '%</td></tr>'
    + RULE.bench.map(function (b) { return '<tr><td>백테스트: ' + esc(b.name) + '</td><td class="n">+' + b.avg.toFixed(1) + '%</td><td class="n">' + b.win + '%</td></tr>'; }).join('')
    + '</table></div><p class="ev-note">백테스트는 2021~2026.4 410건, 비용 0.5% 차감·신주 안 묶이는 현실 기준(관리자 🧪 2026-12-05 기록 11~17번). 실전은 아직 표본이 적어 숫자가 크게 흔들려요.</p></div>';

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

  h += '<div class="card"><h2>지금 운용 규칙</h2><div class="ev-wrap"><table class="ev-t ev-rule">'
    + RULE.now.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td class="memo">' + esc(r[1]) + '</td></tr>'; }).join('')
    + '<tr><td>후보</td><td class="memo">' + esc(RULE.candidate) + '</td></tr></table></div></div>';
  box.innerHTML = h;
}

root.EventLog = {
  TRADES: TRADES, SKIPPED: SKIPPED, RULE: RULE,
  mount: function (box) {
    if (!document.getElementById('ev-css')) { var st = document.createElement('style'); st.id = 'ev-css'; st.textContent = CSS; document.head.appendChild(st); }
    var done = false;
    return { open: function () { if (!done) { render(box); done = true; } } };
  }
};
})(window);
