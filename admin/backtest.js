/* 백테스트 기록 — 관리자 '🧪 백테스트' 탭 (마스터 본인 전용)
 * 매매 원칙을 정할 때 돌린 백테스트의 조건·결과·결론을 날짜별로 남긴다.
 * 새 기록은 REPORTS에 추가한다(date 기준 최신이 목록 맨 위, 날짜를 누르면 그날 기록). */
(function (root) {
'use strict';
var REPORTS = [
{
 date: '2026-12-03',
 basis: '기간 2025-01 ~ 2026-11 · 52주 신고가 돌파 신호 · 매도는 D 규칙(손절 −8% · +20%에서 컨센 없으면 전량/있으면 1/3 · +10% 뒤 본전 · 고점 −15%) · 운용은 1천만 원 시작, 신호일 종가 매수, 수수료·슬리피지 제외',
 summary: '최종 매수 필터: ① 시총 9천억↑ ② Fwd EPS 90일 +10%↑ ③ 52주 종가 고점 종가 돌파 ④ 15:20 위치 0.75↑ ⑤ 추격 +5% 이내·상한가 제외 ⑥ RS 80↑·와인스타인 RS 0↑ ⑦ 팔로스루 상승장 → 모두 통과하면 1R, 아니면 사지 않음. 총 한도 6R · 업종 한도 2R(1R 2종목). 이 조합의 운용 결과는 +75% · 최대 하락 −9.7%(같은 기간 코스피 +102% · −45.5%). 업종 강세·성장 성격·0선 돌파 일수·손잡이 피벗·추세선·20일 신고가는 넣으면 나빠지거나 시험마다 뒤집혀 뺐다. 장기 목표는 1.5R · 8R · 업종 3R(+117~146%).',
 sections: [
  { t: '1. 최종 규칙의 성적', c: '위 필터 76건(주력 그룹) · 1R · 총 6R', h: ['방식', '수익률', '최대 하락', '메모'], r: [
    ['필터 통과 종목 1R · 6R (지금 규칙)', '+75%', '−9.7%', '거래당 +1.07R · 승률 43%'],
    ['같은 필터 0.5R · 4R (이전 크기)', '+47%', '−6.6%', ''],
    ['이전 규칙: 9천억↑ + 전망 있음 0.5R', '+29%', '−7.6%', '169건 · +1.00R · 중앙값 −0.13R'],
    ['코스피 그냥 보유', '+102%', '−45.5%', '6월 고점 9,114에서 반토막']],
    k: '같은 위험으로 이전 규칙보다 수익은 2.5배, 하락은 비슷. 코스피보다 수익은 적지만 하락은 4분의 1.' },
  { t: '2. Fwd EPS 조건 (전망 있음 → Fwd 90일 +10%↑)', c: '9천억↑ 돌파에 Fwd EPS 조건 추가 · 0.5R/1R/2R', h: ['조건', '0.5R', '1R', '2R'], r: [
    ['9천억↑ + 전망 있음', '+29% (−7.6%)', '+48% (−13.0%)', '+41% (−19.0%)'],
    ['+ Fwd EPS 90일 +10%↑', '+47% (−6.6%)', '+75% (−9.7%)', '+111% (−13.4%)'],
    ['+ Fwd EPS 상승 상위 1/3 (경계 평균 +13%)', '+46% (−4.8%)', '+90% (−7.2%)', '+158% (−8.9%)']],
    k: '전망이 오르는 종목만 남기면 신호가 줄어 한도가 덜 차고, 전망이 깎이는 종목(반기마다 −0.2R 안팎)을 피한다. 단순하게 +10%로 채택.' },
  { t: '3. Fwd EPS 기간 × 기준', c: '30·60·90·120·180일 × 0·5·10·15·20% · 0.5R 운용 수익률', h: ['기간', '+5%', '+10%', '+15%', '+20%'], r: [
    ['30일', '+26%', '+23%', '+7%', '+8%'], ['60일', '+36%', '+26%', '+21%', '+9%'], ['90일', '+42%', '+47%', '+41%', '+18%'], ['120일', '+35%', '+39%', '+51%', '+41%'], ['180일', '+25%', '+41%', '+38%', '+37%']],
    k: '90일은 +5~15% 어디든 좋아 가장 안정적(반기별 +1.63/+0.93/+1.05R). 120일 +15%는 숫자상 1등이지만 옆 칸이 크게 흔들려 우연 가능성 → 90일 +10% 유지.' },
  { t: '4. 시총 기준', c: 'Fwd +10%↑ 고정, 시총 조건만 바꿈', h: ['조건', '건수', '거래당', '1R 운용'], r: [
    ['9천억↑ + Fwd +10%↑', '76', '+1.07R', '+75% (−9.7%)'], ['시총 기준 없음', '106', '+0.81R', '+69% (−9.7%)'], ['↳ 늘어난 9천억 미만', '30', '+0.16R (손절 43%)', ''],
    ['9천억 미만 + 전망 + Fwd +20%↑ (옛 0.25R 예외)', '21', '+0.40R (2026 상반기 −0.46R)', '—'], ['9천억 미만 + 전망 + Fwd +20% 미만', '60', '−0.25R', '—'], ['10조↑ + 강한 업종', '43', '+1.20R', '+60% (−11.0%)']],
    k: '작은 종목은 전망이 올라도 이미 가격에 반영된 경우가 많다. 9천억↑ 유지, 0.25R 예외는 폐지.' },
  { t: '5. 베팅 크기 (계좌 5,450만 원, 1R = 54.5만 원)', c: '필터 통과 종목 · 총 한도를 크기에 맞춤', h: ['종목당', '총 한도', '수익률', '최대 하락', '최악의 달'], r: [
    ['0.5R', '4R', '+47%', '−6.6%', '−4.4%'], ['1R (지금)', '6R', '+75%', '−9.7%', '−6.5%'], ['1.5R (장기 목표)', '8R', '+117%', '−11.7%', '−8.7%'], ['2R', '10R', '+111%', '−13.4%', '−8.9%'], ['3R', '15R', '+146%', '−18.0%', '−11.6%']],
    k: '1.5R이 가장 효율적이지만 1R로 몇 달 실전 확인 뒤 올린다. 2R부터는 한도가 빨리 차 좋아지지 않음.' },
  { t: '6. 업종 한도', c: '총 한도 고정, 업종 한도만 바꿈', h: ['종목당 · 총 한도', '업종 없음', '업종 2R', '업종 3R', '업종 4R'], r: [
    ['1R · 6R', '+75%', '+102% (−9.0%)', '+72%', '+75%'], ['1.5R · 8R', '+117%', '+101%', '+146% (−11.3%)', '+136%']],
    k: '두 경우 모두 "업종당 2종목"(1R→2R, 1.5R→3R)이 가장 좋았다. 같은 업종 3종목째는 다른 업종에 자리를 주는 게 낫다.' },
  { t: '7. 업종 강세 필터 (주력 그룹 안에서)', c: '필터 통과 76건을 업종 상대 강세 1배 기준으로 나눔', h: ['구분', '건수', '거래당', '1R 운용'], r: [
    ['업종 필터 없음', '76', '+1.07R', '+75% (−9.7%)'], ['업종 1배 이상만', '53', '+0.85R', '+50% (−11.3%)'], ['업종 1배 미만', '23', '+1.59R (승률 35%)', '—']],
    k: 'Fwd EPS가 이익 개선 확인을 대신하므로, 업종이 약해도 혼자 가는 종목을 놓치지 않게 업종 조건을 뺐다(예전 11/23 업종 효과는 Fwd 조건이 없을 때).' },
  { t: '8. 성장 성격 구분', c: '필터 통과 76건을 직접 구조적·사이클·회복·테마로 판별(사후 판별)', h: ['성격', '건수', '거래당', '중앙값'], r: [
    ['구조적', '21', '+1.41R', '−0.03R'], ['장기 사이클', '20', '+1.03R', '−0.25R'], ['회복·일회성·테마', '35', '+0.90R', '−0.34R'],
    ['운용: 모두 1R', '', '+75% (−9.7%)', ''], ['운용: 회복·테마 0.25R', '', '+67% (−8.3%)', ''], ['운용: 구조적·사이클만', '', '+53% (−7.6%)', '']],
    k: '차이가 작고 반기마다 뒤집힘(2026 상반기는 회복·테마 +1.65R) → 성격과 관계없이 1R. 일회성 이익 논란도 Fwd EPS가 오르면 비중을 줄이지 않는다.' },
  { t: '9. 매수 지점: 52주 신고가 vs 손잡이 피벗 vs 추세선', c: '같은 필터, 매수 지점만 바꿈(손잡이 = VCP 마지막 수축 고점, 추세선 = 1년 고점에서 이후 고점을 위에서 스치는 하락선)', h: ['매수 지점', '건수', '거래당', '운용'], r: [
    ['52주 신고가 돌파', '76', '+1.07R', '+75%'], ['손잡이 피벗 돌파', '46', '+0.39R', '+12%'],
    ['손잡이 0.5R → 52주 돌파 때 0.5R 추가', '', '', '+11% (손잡이 매수 37%가 52주 못 넘고 −1.09R)'],
    ['하락 추세선 돌파 (52주 고점 0~−20%)', '246*', '+0.80R · 승률 45%', '+34%*'], ['하락 추세선 돌파 (−20%보다 아래)', '64*', '−0.22R · 승률 23%', ''],
    ['52주 + 추세선(항상, 52주 먼저)', '', '', '+82%* (1.5R에선 +81% < 52주만 +96%)'], ['52주 + 추세선(열린 위험 2R/3R/4R 미만일 때)', '', '', '+66%/+60%/+24%* — 일관성 없음']],
    k: '대박은 위 매물이 없는 52주 돌파에서 나온다. 추세선 돌파(0~−20%)는 좋은 신호지만 섞으면 한도를 먼저 차지해 일관되게 좋아지지 않음 → 매수는 52주 돌파만, 추세선은 관심 상위 표시. (*는 신호를 새로 만든 표본이라 기준 표와 숫자 수준이 다름 — 같은 표 안에서만 비교)' },
  { t: '10. 와인스타인 RS 조건', c: '0선 돌파 후 경과일 × N일 신고가(*새로 만든 표본)', h: ['0선 돌파 후', '20일 신고가', '60일', '120일', '52주'], r: [
    ['1~10일', '+0.06R', '+0.02R', '+0.21R', '−0.05R'], ['11~40일', '+0.11R', '+0.26R', '+0.36R', '+0.21R'], ['41~120일', '+0.51R', '+0.58R', '+0.36R', '+0.58R'], ['121일↑', '+0.38R', '+0.25R', '+0.33R', '+0.33R'], ['제한 없음', '+0.28R', '+0.30R', '+0.32R', '+0.31R']],
    k: '막 0선을 넘은 종목(1~20일)이 가장 약함(기준 표본에서도 +0.15R). 구간별 최고는 시험마다 달라 순위를 두지 않고 "0 이상"만. 20일 신고가로 완화하면 운용 +3%로 나빠짐.' },
  { t: '11. 시장 국면 지표 (관찰용)', c: '크기·스타일 우세, 동시 돌파', h: ['지표', '결과', '쓰임'], r: [
    ['우세 크기(대형·중형·소형 60일 중앙값)', '"우세 그룹 이상 + 전망 + 강한 업종" 거래당 +1.39R(중앙값 +0.75R). 소형 우세 43일은 하락장 방어 구간 — 돌파 10건 중 9건 손실', '미너비니 화면·정기 점검에 표시만'],
    ['PER(저PER/고PER 우세)', '거의 항상 고PER 우세, 스타일 맞춰도 효과 없음', '안 씀'],
    ['Fwd EPS 방향', '거의 항상 상향 우세, 하향 종목 돌파는 반기마다 손실', 'Fwd +10% 필터로 반영'],
    ['업종 동시 돌파 / 시장 전체 돌파 수', '혼자 돌파가 조금 약함 · 시장 돌파 "보통"이 좋지만 반기마다 뒤집힘', '안 씀'],
    ['10조↑ 집중(2R)', '+81~83%(−15.6~17.2%), 신호가 적어 작게 걸면 돈이 놂', '보류']],
    k: '국면 지표는 매수 규칙에 넣지 않고 관찰만.' }
 ],
 note: '한계: 표본 수십~수백 건, 대부분 상승장(코스피 두 배), 큰 수익 몇 건(효성중공업 +16R 등)의 영향이 큼, 성장 성격 판별은 사후 판단, 수수료·슬리피지·갭 하락 추가 손실 미반영. 계산 스크립트: 세션 작업 폴더 bt/(port.py·fwin.py·size.py·sect.py·cls76.py·handle.py·splitC.py·zero20.py·grid.py·tline*.py).'
}
];
var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
var CSS = '.bt-lead{background:#f3f6fb;border-left:4px solid #1a3a6c;border-radius:8px;padding:10px 12px;font-size:13.5px;line-height:1.6;white-space:normal}'
 + '.bt-wrap{overflow-x:auto}.bt-t td,.bt-t th{white-space:normal;vertical-align:top;font-size:12.5px}.bt-t td:first-child{font-weight:600}'
 + '.bt-c{font-size:12px;color:#6b7280;margin:0 0 8px;line-height:1.5}.bt-k{margin:8px 0 0;font-size:13px;line-height:1.6;color:#1a3a6c;font-weight:600;white-space:normal}'
 + '.bt-list{display:flex;flex-direction:column;gap:8px}.bt-item{display:block;width:100%;text-align:left;border:1.5px solid #dfe3e8;border-radius:12px;padding:12px 14px;background:#fff;font:inherit;cursor:pointer}.bt-item:hover{border-color:#1a3a6c;background:#f7f9fd}.bt-item b{font-size:15px;color:#1a3a6c}.bt-item .new{display:inline-block;margin-left:6px;padding:0 7px;border-radius:999px;background:#c23b2e;color:#fff;font-size:11px;font-weight:700;vertical-align:2px}.bt-item p{margin:4px 0 0;font-size:12.5px;color:#55606e;line-height:1.5}'
 + '.bt-back{font:inherit;font-size:13px;padding:5px 12px;border-radius:999px;border:1.5px solid #dfe3e8;background:#fff;color:#33415c;font-weight:700;cursor:pointer;margin-bottom:10px}.bt-note{font-size:12px;color:#6b7280;line-height:1.6;white-space:normal}';
function render(box, i) {
  var R = REPORTS[i];
  var h = '<button class="bt-back" id="btBack">← 날짜 목록</button><div class="card"><h2>🧪 ' + esc(R.date) + ' 백테스트 <span class="cnt">' + esc(R.basis) + '</span></h2><div class="bt-lead">' + esc(R.summary) + '</div></div>';
  R.sections.forEach(function (s) {
    h += '<div class="card"><h2>' + esc(s.t) + '</h2><p class="bt-c">' + esc(s.c) + '</p><div class="bt-wrap"><table class="bt-t"><tr>' + s.h.map(function (x) { return '<th>' + esc(x) + '</th>'; }).join('') + '</tr>'
      + s.r.map(function (row) { return '<tr>' + row.map(function (x) { return '<td>' + esc(x) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div><p class="bt-k">→ ' + esc(s.k) + '</p></div>';
  });
  h += '<div class="card"><h2>한계</h2><p class="bt-note">' + esc(R.note) + '</p></div>';
  box.innerHTML = h;
  box.querySelector('#btBack').onclick = function () { list(box); };
  window.scrollTo(0, box.getBoundingClientRect().top + window.pageYOffset - 70);
}
function list(box) {
  var order = REPORTS.map(function (r, i) { return i; }).sort(function (a, b) { return REPORTS[a].date < REPORTS[b].date ? 1 : -1; });
  box.innerHTML = '<div class="card"><h2>🧪 백테스트 기록 <span class="cnt">' + REPORTS.length + '회 · 날짜를 누르면 그날 기록을 봐요</span></h2><div class="bt-list">'
    + order.map(function (i, k) { var r = REPORTS[i];
        return '<button class="bt-item" data-i="' + i + '"><b>' + esc(r.date) + ' 백테스트</b>' + (k === 0 ? '<span class="new">최신</span>' : '')
          + '<p>' + esc(r.summary.length > 140 ? r.summary.slice(0, 140) + '…' : r.summary) + '</p></button>'; }).join('') + '</div></div>';
  box.querySelectorAll('.bt-item').forEach(function (b) { b.onclick = function () { render(box, +b.dataset.i); }; });
}
root.Backtest = {
  REPORTS: REPORTS,
  mount: function (box) {
    if (!document.getElementById('bt-css')) { var st = document.createElement('style'); st.id = 'bt-css'; st.textContent = CSS; document.head.appendChild(st); }
    var done = false;
    return { open: function () { if (!done) { list(box); done = true; } } };
  }
};
})(window);
