/* 성장 성격 분류 — 관리자 '🧭 성장 분류' 탭 (마스터 본인 전용)
 * 보유·관심 종목을 구조적 성장 / 업황 사이클 / 이벤트·회복·테마로 나눈 보고서. 업데이트 일자가 제목.
 * 새 보고서는 REPORTS에 추가한다(date 필드 기준으로 최신 일자가 목록 맨 위, 날짜를 누르면 그날 보고서). */
(function (root) {
'use strict';
var REPORTS = [
{
 "date": "2026-12-03",
 "basis": "2026-12-02 종가(일부 12/3 장중) · 보유 11 · 관심 34 = 45종목",
 "summary": "구조적 성장 15 · 업황 사이클 9 · 이벤트·회복·테마 21. 4조건(실적 폭발·Fwd EPS 폭발·구조적 성장·성장 스토리)을 모두 통과한 종목은 나노신소재·티엘비·코세스 3개, 보유 중에는 코스맥스·펌텍코리아가 가장 가까움. 보유 11종목 중 지어소프트·한진칼·한미사이언스·라온시큐어·슈프리마 5종목은 이벤트·테마라 추가매수 없이 손절·익절·교체 규칙으로만 관리.",
 "criteria": [
  [
   "구조적 ⭐",
   "구조적 성장 + 분기 이익 폭발(+50% 이상 지속) + Fwd EPS 90일 +20% 이상·6개월 꾸준 + 구체적 성장 스토리",
   "분기 영업이익, Fwd EPS 경로, 증권사 리포트",
   "0.75R"
  ],
  [
   "구조적",
   "새 시장·새 고객·새 기술로 여러 해 이어질 수요. 업황이 나빠져도 고객·제품 확대로 이익이 늘 수 있음",
   "고객 다변화, 신제품 비중, 수출 확대, 수주잔고",
   "0.5R"
  ],
  [
   "업황 사이클",
   "업종 전체의 가격·물량이 좋아지는 국면(메모리·조선·항공·플랜트). 초·중반에만 유효, 후반엔 손실",
   "판가·운임·수주 사이클 위치, 전망 상향 지속 여부",
   "0.5R (적자·턴어라운드 0.25R)"
  ],
  [
   "이벤트·회복·테마",
   "경영권·주주환원 이벤트, 정책 수혜, 기저효과 회복, 실적이 따라오지 않는 테마",
   "이익 부재·감소, 일회성, 전망 하향·부재",
   "0.25R · 추가매수 없음"
  ]
 ],
 "backtest": "2025.2~2026.9 신고가 돌파 중 실적+Fwd EPS 폭발 44건: 구조적+사이클 24건 평균 +1.15R(승률 50%, −1R 이하 21%) vs 이벤트·회복·테마 20건 +0.34R(−1R 이하 40%). 기존 시스템 341건 +0.67R.",
 "structural": [
  {
   "name": "나노신소재",
   "own": "관심 → 12/3 매수 예정",
   "ind": "2차전지 소재(CNT 도전재)·태양전지 소재",
   "q1": "+838%",
   "q2": "+189%",
   "q3": "+633%",
   "ann": "215억 → 337억(+57%)",
   "f90": "+92%",
   "f6": "+111%",
   "grade": "⭐ 구조적 (4조건 통과)",
   "driver": "CNT 도전재 고객 다변화(LG에너지솔루션 46시리즈·삼성SDI·북미 완성차 4680·Panasonic·ACC·PowerCo), 미국·폴란드 공장 가동률 상승, 태양전지용 TCO 타겟은 탈중국 공급망에서 비중국권 유일 양산",
   "ev": "3Q 매출 424억(+36%)·영업익 66억(+633%)으로 컨센 47억 상회, 이익률 8%→17%. iM증권 목표가 8만→11.5만, 2027년 CNT 매출 +53% 전망(유안타·iM)",
   "risk": "최근 급등의 직접 계기는 우주 태양광 테마(태양전지 소재 매출 비중 2.6%). 2차전지 업황 의존",
   "act": "구조적⭐ 0.75R. 78,000 돌파 확인 시 매수(12/3 계획: 28주, 슈프리마와 교체)"
  },
  {
   "name": "티엘비",
   "own": "관심(반도체 경고로 보류)",
   "ind": "메모리 모듈 PCB",
   "q1": "+472%",
   "q2": "+86%",
   "q3": "+92%",
   "ann": "601억 → 1,062억(+77%)",
   "f90": "+35%",
   "f6": "+73%",
   "grade": "⭐ 구조적 (4조건 통과)",
   "driver": "엔비디아 AI 서버용 새 메모리 모듈(SOCAMM2) 기판 채택 확대와 판가 인상 — AI 서버 메모리 구조 변화의 직접 수혜",
   "ev": "3Q 영업익 166억(+92%), 수주잔고 2,735억(분기마다 약 2배), 신한투자 목표가 6.8만, 12/10 코스닥150 편입",
   "risk": "동박적층판 원가 상승이 4Q부터 반영(연말 마진 저점 우려), 11/5~6 이틀 −30% 급락 이력, 메모리 업황과 동행",
   "act": "구조적⭐ 0.75R. 반도체 경고(삼성전자 21만) 해제 후 47,900 돌파 시"
  },
  {
   "name": "코세스",
   "own": "관심",
   "ind": "연료전지 장비(반도체 장비 겸업)",
   "q1": "−63%",
   "q2": "−16%",
   "q3": "+581%",
   "ann": "610억 → 1,015억(+66%)",
   "f90": "+55%(10월 이후)",
   "f6": "—",
   "grade": "⭐ 구조적 (4조건 통과)",
   "driver": "미국 블룸에너지 SOFC(고체산화물 연료전지) 전극 장비 독점 공급 — 블룸 연료전지가 AI 데이터센터 자체 전력원으로 급성장",
   "ev": "3Q 영업익 243억(+582%, 이익률 39%), 수주잔고 2,371억, SK증권 목표가 7.3만. 증권사 커버 시작(10월) 후 두 달간 Fwd EPS +55%",
   "risk": "고객이 블룸 한 곳. 수주잔고 중 1,505억은 2027년 인식(올해 이익은 분기별로 들쭉날쭉). 12/1 돌파 후 되밀림",
   "act": "구조적⭐ 0.75R. 연료전지 장비로 재분류해 반도체 경고와 무관. 43,450 재돌파 시"
  },
  {
   "name": "코스맥스",
   "own": "보유",
   "ind": "화장품 ODM",
   "q1": "+3%",
   "q2": "+21%",
   "q3": "+95%",
   "ann": "2,865억 → 3,674억(+28%)",
   "f90": "+24%",
   "f6": "+52%",
   "grade": "구조적 (⭐ 근접)",
   "driver": "K-인디 브랜드의 미국·일본 수출 확대를 ODM 1위로 흡수, 미국 법인 매출 +88% — 고객사가 늘수록 생산량이 늘어나는 구조",
   "ev": "3Q 영업익 833억(+95%) 역대 최대, 분기 이익 성장 가속(+3%→+21%→+95%). Fwd EPS 6개월 +52%로 꾸준히 상향",
   "risk": "미국·중국 법인 적자, 인디 브랜드 유행 변화. 화장품 업종 한도(2R) 거의 참",
   "act": "추가매수 1순위 — 347,000 신고가 종가 돌파 + 위치 0.75↑(본전선 상향 345,243 돌파로 업종 자리 생김)"
  },
  {
   "name": "펌텍코리아",
   "own": "보유",
   "ind": "화장품 용기",
   "q1": "−3%",
   "q2": "+11%",
   "q3": "+64%",
   "ann": "823억 → 999억(+21%)",
   "f90": "+27%",
   "f6": "+54%",
   "grade": "구조적 (⭐ 근접)",
   "driver": "K-뷰티 수출 증가 → 용기(펌프·튜브) 수요 증가, 6·7공장 증설로 생산능력 확대 — 화장품 수출의 '곡괭이' 역할",
   "ev": "3Q 영업익 251억(+64%, 이익률 20%) 사상 최대, 목표가 상향, Fwd EPS 6개월 +54%",
   "risk": "시총 약 9,900억(1조 경계), 고객사 재고 조정 시 용기 발주가 먼저 줄어듦",
   "act": "구조적 0.5R. 추가매수 12/7부터, 89,277 고점 돌파 시 본전선"
  },
  {
   "name": "네오팜",
   "own": "보유(12/2 매수)",
   "ind": "더마 화장품(아토팜·제로이드)",
   "q1": "+12%",
   "q2": "+40%",
   "q3": "+48%",
   "ann": "370억 → 460억(+24%)",
   "f90": "+33%",
   "f6": "+36%",
   "grade": "구조적",
   "driver": "아토팜 아마존 판매·수출 확대(수출 비중 15→20%), 무차입·현금 1,400억으로 해외 마케팅 여력",
   "ev": "분기 이익 성장 가속(+12%→+40%→+48%), 90일 Fwd EPS +31~33%로 매수 제외 예외 기준 통과, PBR 1.6",
   "risk": "바로 위 26,000(8월 고점) 매물, 소형주라 화장품 테마에 따라 등락",
   "act": "구조적 0.5R. 추가매수 12/9부터"
  },
  {
   "name": "한국콜마",
   "own": "보유",
   "ind": "화장품 ODM",
   "q1": "+32%",
   "q2": "+50%",
   "q3": "+40%",
   "ann": "3,414억 → 4,107억(+20%)",
   "f90": "+4%",
   "f6": "+31%",
   "grade": "구조적 (전망 상향 정체)",
   "driver": "K-인디 브랜드 수출 + 글로벌 대형사 수주 — 코스맥스와 같은 구조",
   "ev": "분기 이익 +30~50% 꾸준. 다만 Fwd EPS는 6개월 +31% 중 대부분이 9월 이전(최근 90일 +4%)",
   "risk": "이미 반영된 성장, 고점 대비 −13%(9월 매물대)",
   "act": "구조적 0.5R이지만 추가매수 후순위"
  },
  {
   "name": "셀트리온",
   "own": "보유",
   "ind": "바이오시밀러",
   "q1": "+115%",
   "q2": "+86%",
   "q3": "+74%",
   "ann": "1.91조 → 2.41조(+26%)",
   "f90": "+8%",
   "f6": "+21%",
   "grade": "구조적 (전망 상향 둔화)",
   "driver": "고마진 신제품(짐펜트라 등) 비중 67%, 미국·아시아 직판 확대 — 제품 믹스 개선으로 이익률 상승",
   "ev": "3Q 영업익 5,253억(+74%) 역대 최대, 분기 +70% 이상 3연속",
   "risk": "Fwd PER 약 28배로 비쌈, 최근 90일 전망 상향 +8%로 둔화, 바이오 업종 약세",
   "act": "구조적 0.5R. 추가매수 3순위(226,000 종가 돌파 + 위치 0.5↑)"
  },
  {
   "name": "가온전선",
   "own": "관심",
   "ind": "전력 케이블·美 데이터센터 부스덕트",
   "q1": "+27%",
   "q2": "+56%",
   "q3": "+99%",
   "ann": "1,537억 → 2,724억(+77%)",
   "f90": "+4%",
   "f6": "—",
   "grade": "구조적 (전망 상향 정체)",
   "driver": "미국 자회사(LSCUS)를 통해 빅테크 AI 데이터센터에 부스덕트·배전 케이블 공급 — 전력망·데이터센터 투자의 직접 수혜",
   "ev": "3Q 영업익 520억(+99%) 역대 최대, 美 AIDC 배전 케이블 540억 추가 수주, 12/11 코스피200 편입",
   "risk": "대신증권 목표가 36만→30만 하향, 美 데이터센터 건설 지연(민주당 주지사 규제) 우려, Fwd EPS 정체",
   "act": "구조적 0.5R. 285,000 돌파 시, 다만 Fwd EPS 재상향 확인이 이상적"
  },
  {
   "name": "디케이티",
   "own": "관심(매수 제외)",
   "ind": "전자부품(FPCA 모듈)",
   "q1": "+260%",
   "q2": "+22%",
   "q3": "+168%",
   "ann": "388억 → 611억(+58%)",
   "f90": "+14%",
   "f6": "+59%",
   "grade": "구조적 (사업 전환 중)",
   "driver": "OLED 부품사 → ESS용 BMS·차량용 OLED·무선충전 전장·북미 휴머노이드 부품으로 사업 전환",
   "ev": "3Q 매출 1,496억·영업익 129억(컨센 55% 상회). 하나증권 2027년 매출 8,108억(+42%), ESS BMS +52%, 차량 OLED +156%",
   "risk": "OLED(스마트폰) 매출이 아직 약 61%, 휴머노이드는 테마 성격. 시총 1조 미만 + 컨센이고 90일 Fwd EPS +14%라 매수 제외 유지",
   "act": "90일 Fwd EPS +20% 넘거나 시총 1조 넘으면 재검토"
  },
  {
   "name": "아모레퍼시픽",
   "own": "관심",
   "ind": "화장품 브랜드",
   "q1": "+8%",
   "q2": "+59%",
   "q3": "+25%",
   "ann": "4,862억 → 5,732억(+18%)",
   "f90": "+3%",
   "f6": "+15%",
   "grade": "구조적 (약함)",
   "driver": "에스트라·코스알엑스·북미 성장으로 중국 의존 탈피 — 브랜드 재편",
   "ev": "3Q 영업익 1,152억(+25%), 4Q +140% 전망, 밸류업 계획",
   "risk": "Fwd EPS 상향 거의 없음, 성장의 상당 부분이 기저효과(턴어라운드)",
   "act": "구조적 0.5R이지만 148,000 돌파 + RS 80 회복 때만, 화장품 업종 한도"
  },
  {
   "name": "코스메카코리아",
   "own": "관심",
   "ind": "화장품 ODM",
   "q1": "+78%",
   "q2": "+39%",
   "q3": "0%",
   "ann": "1,114억 → 1,429억(+28%)",
   "f90": "+11%",
   "f6": "+28%",
   "grade": "구조적 (성장 둔화)",
   "driver": "K-인디 브랜드 수출 수혜, 분기 매출 2천억 돌파",
   "ev": "연간 성장 +30% 안팎 유지, 시총 1.3조 + 컨센",
   "risk": "3Q 이익 성장 0%로 급둔화 — 고객사 재고 조정 가능성",
   "act": "구조적 0.5R이나 4Q 이익 재가속 확인 전에는 보류"
  },
  {
   "name": "동국제약",
   "own": "관심",
   "ind": "화장품·헬스케어(센텔리안24)",
   "q1": "+8%",
   "q2": "+18%",
   "q3": "−4%",
   "ann": "1,058억 → 1,243억(+17%)",
   "f90": "+1%",
   "f6": "−2%",
   "grade": "구조적 이야기, 숫자는 정체",
   "driver": "제약사 → 더마 화장품 회사로 전환(헬스케어 매출 약 40%), 미국 코스트코·얼타 입점",
   "ev": "2Q 화장품 매출 +47.6%·해외 +566%",
   "risk": "해외 마케팅비로 3Q 영업익 −4%, Fwd EPS 하향",
   "act": "구조적이나 0.25R 유지 — 이익이 따라오는 것 확인 후"
  },
  {
   "name": "에이플러스에셋",
   "own": "보유",
   "ind": "보험 판매(GA)",
   "q1": "+115%",
   "q2": "+13%",
   "q3": "+144%",
   "ann": "351억(2026E)",
   "f90": "데이터 없음",
   "f6": "데이터 없음",
   "grade": "구조적 (완만, 검증 부족)",
   "driver": "보험 판매가 독립 판매회사(GA)로 이동 + 고령화로 건강·간병보험 수요 — 완만한 구조적 성장",
   "ev": "3Q 누적 영업익 411억(+82%), 순익이 작년 연간 초과",
   "risk": "증권사 전망이 7월 이후 멈춤(Fwd EPS로 확인 불가), 금융 규제 변화",
   "act": "전망 없는 종목이라 최대 0.25R 원칙, 추가매수 없음"
  },
  {
   "name": "안랩",
   "own": "관심",
   "ind": "보안 소프트웨어",
   "q1": "+84%",
   "q2": "+56%",
   "q3": "+39%",
   "ann": "425억 → 588억(+38%)",
   "f90": "데이터 없음",
   "f6": "데이터 없음",
   "grade": "구조적 (약함) — 보안 중 유일하게 실적 확인",
   "driver": "AI 해킹·금융권 해킹 증가로 기업·공공 보안 투자 확대",
   "ev": "분기 영업익 +84%→+56%→+39%로 실제 이익 증가, 2027E +38%",
   "risk": "주가가 9월 대비 2배 이상(돌파선 +42%), 하루 변동 ±10%, 증권사 Fwd EPS 데이터 없음",
   "act": "보안 1~2종목 허용 시 가장 적합. 다만 지금은 너무 올라 눌림 대기, 0.25R"
  }
 ],
 "cyclical": [
  {
   "name": "엑시콘",
   "own": "관심(반도체 경고로 보류)",
   "ind": "메모리·SSD 테스터",
   "q1": "적자",
   "q2": "흑전",
   "q3": "흑전",
   "ann": "260억 → 774억(+198%)",
   "f90": "+91%",
   "f6": "—",
   "grade": "사이클 (메모리 장비 교체 주기)",
   "driver": "삼성전자 5.5세대 SSD 테스터 공급 시작, 6세대 검증 완료 — 2027년 Gen6 양산 시 추가 수주",
   "ev": "3Q 매출 505억·영업익 151억 흑자 전환, 신한투자 SSD 테스터 매출 340억→736억 전망",
   "risk": "고객이 삼성 하나, 수주가 분기에 몰림, 반도체 대형주 따라 변동",
   "act": "사이클 0.5R, 반도체 경고 해제 + 65,100 돌파 시"
  },
  {
   "name": "삼성E&A",
   "own": "관심",
   "ind": "플랜트 EPC",
   "q1": "+20%",
   "q2": "+51%",
   "q3": "+184%",
   "ann": "1.39조 → 1.47조(+6%)",
   "f90": "+28%",
   "f6": "+46%",
   "grade": "사이클 (수주 사이클 중반)",
   "driver": "삼성 그룹사 설비투자·중동 화공 플랜트 수주 확대 + 자사주 7,800억 매입(6,900억 소각)",
   "ev": "연간 영업익 가이던스 1.4조·수주 19조로 상향, 삼성전기 7,103억 수주(11/24)",
   "risk": "3Q에 일회성 이익 포함, 2027년 이익 성장 +4~6%로 둔화(KB)",
   "act": "사이클 0.5R. 12/3 63,150 돌파했으나 추격 한도 초과 — 눌림 대기"
  },
  {
   "name": "대한항공",
   "own": "관심",
   "ind": "항공",
   "q1": "+20%",
   "q2": "적자",
   "q3": "+122%",
   "ann": "7,393억 → 2.15조(+190%)",
   "f90": "+19%",
   "f6": "+99%",
   "grade": "사이클 (+통합이라는 구조 변화)",
   "driver": "12/17 아시아나 통합 출범 — 비용 절감·환승 연결, 화물 공급 +10%. 여객·화물 운임 강세와 연료비 안정",
   "ev": "하나증권 2027년 연결 영업익 2조 270억 전망, NH 목표가 4.1만(+21% 상향), 통합 시너지 연 3,000~4,000억(iM)",
   "risk": "유가·환율 민감, 통합 비용 9,000억~1조 선반영, 4Q 이익 감소 전망",
   "act": "사이클 0.5R. 33,000 돌파 시, 항공은 1종목만"
  },
  {
   "name": "한국공항",
   "own": "관심",
   "ind": "항공 지상조업",
   "q1": "+36%",
   "q2": "+13%",
   "q3": "+4%",
   "ann": "635억(2026E)",
   "f90": "데이터 없음",
   "f6": "—",
   "grade": "사이클 (성장 둔화)",
   "driver": "통합 대한항공 출범 후 조업사 통합 기대, 중국 개방으로 운항 증가",
   "ev": "2026E +35%이나 분기 성장률 +36%→+13%→+4%로 둔화",
   "risk": "증권사 전망 8월 이후 멈춤, 성장 둔화, 12/3 저가권",
   "act": "사이클 0.5R이지만 전망 없음 → 0.25R이 원칙에 맞음"
  },
  {
   "name": "제주항공",
   "own": "관심",
   "ind": "항공(LCC)",
   "q1": "흑전",
   "q2": "적자",
   "q3": "흑전",
   "ann": "922억 → 1,317억(+43%)",
   "f90": "+172%",
   "f6": "—",
   "grade": "사이클 (턴어라운드 초기, 유가 민감)",
   "driver": "중국·일본 단거리 노선 집중으로 흑자 복귀, 유가 하락",
   "ev": "3Q 영업익 549억(컨센 94억의 5배 이상), 하나증권 목표가 1만, Fwd EPS 90일 +172%",
   "risk": "유가·환율이 다시 오르면 이익 급감, 4Q 비용 부담(NH)",
   "act": "사이클이지만 턴어라운드 성격이 강해 0.25R 유지. 8,600 돌파 시"
  },
  {
   "name": "SFA반도체",
   "own": "관심(반도체 경고로 보류)",
   "ind": "반도체 후공정",
   "q1": "적자",
   "q2": "적자",
   "q3": "적자",
   "ann": "적자 → 1,025억(흑전)",
   "f90": "+111%",
   "f6": "+158%",
   "grade": "사이클 (회복 초기)",
   "driver": "DDR5 외주 패키징·테스트 확대, 필리핀 라인 가동",
   "ev": "Fwd EPS 6개월 +158%(흑자 전환 기대가 숫자로 반영 중)",
   "risk": "아직 분기 적자 지속 — 실적이 확인되지 않음",
   "act": "사이클이나 적자라 0.25R, 반도체 경고 해제 + 흑자 전환 확인 후"
  },
  {
   "name": "심텍홀딩스",
   "own": "관심(반도체 경고)",
   "ind": "반도체 기판 지주사",
   "q1": "흑전",
   "q2": "흑전",
   "q3": "+4,033%",
   "ann": "—",
   "f90": "데이터 없음",
   "f6": "—",
   "grade": "사이클 (메모리 기판 호황)",
   "driver": "자회사 심텍의 AI 서버·메모리 기판(SOCAMM) 호황",
   "ev": "3Q 영업익 1,047억으로 급증(지주사 연결)",
   "risk": "지주사 할인, 메모리 업황 의존, 돌파선 대비 +51%로 과열",
   "act": "사이클 0.25R, 반도체 경고 해제 + 눌림 후"
  },
  {
   "name": "케이씨",
   "own": "관심(반도체 경고)",
   "ind": "반도체 지주사(케이씨텍)",
   "q1": "−45%",
   "q2": "+52%",
   "q3": "+834%",
   "ann": "799억 → 973억(+22%)",
   "f90": "—",
   "f6": "—",
   "grade": "사이클 + 이벤트(지주 할인 해소)",
   "driver": "자회사 케이씨텍 반도체 장비·소재(CMP) — 반도체 설비투자 사이클, 저PBR 밸류업",
   "ev": "100억 자사주 매입, 케이씨텍 SK하이닉스 211억 수주",
   "risk": "거래량 적음, 지주 할인 이벤트 성격",
   "act": "0.25R 유지, 반도체 경고 해제 후"
  },
  {
   "name": "매커스",
   "own": "관심(매수 제외)",
   "ind": "반도체 유통(FPGA)",
   "q1": "−6%",
   "q2": "+40%",
   "q3": "+139%",
   "ann": "386억 → 436억(+13%)",
   "f90": "+1%",
   "f6": "+32%",
   "grade": "사이클",
   "driver": "AI·데이터센터용 FPGA(AMD·자일링스) 유통 회복",
   "ev": "3Q 영업익 +139%",
   "risk": "유통이라 이익률 낮음, Fwd EPS 정체, 시총 1조 미만 + 컨센",
   "act": "매수 제외 유지"
  }
 ],
 "events": [
  {
   "name": "지어소프트",
   "own": "보유",
   "why": "자회사 오아시스마켓 지분가치(토스 투자) 재평가",
   "manage": "손절선 본전 16,540 · +20% 19,850 전량"
  },
  {
   "name": "한진칼",
   "own": "보유",
   "why": "호반 vs 조원태 경영권 분쟁",
   "manage": "손절선 본전 252,500 · 추가매수 취소(12/3)"
  },
  {
   "name": "한미사이언스",
   "own": "보유",
   "why": "지주사 할인 해소(주가 누르기 방지법), 3Q 영업익 −75%",
   "manage": "교체 2순위"
  },
  {
   "name": "라온시큐어",
   "own": "보유",
   "why": "보안 테마, 적자, Fwd EPS 6개월 −22%",
   "manage": "교체 3순위"
  },
  {
   "name": "슈프리마",
   "own": "보유",
   "why": "보안 테마, 이익 감소, Fwd EPS 90일 −16%",
   "manage": "교체 1순위 — 12/3 나노신소재와 교체 예정"
  },
  {
   "name": "에스원",
   "own": "관심",
   "why": "4,500억 자사주 공개매수·소각(주주환원 이벤트), 2026E 이익 −13%",
   "manage": "0.25R"
  },
  {
   "name": "지니언스",
   "own": "관심(매수 제외)",
   "why": "보안 — 이익 급증이나 소형·테마 동반",
   "manage": "매수 제외"
  },
  {
   "name": "이글루 · 윈스테크넷",
   "own": "관심",
   "why": "보안 — 이익 반등 초기(윈스 1~2Q 감소), 전망 없음",
   "manage": "0.25R, 4Q 실적 확인 후"
  },
  {
   "name": "파수AI · 디지캡",
   "own": "관심",
   "why": "보안 — 적자 또는 이익 미미",
   "manage": "0.25R(사실상 보류)"
  },
  {
   "name": "DB · 아이크래프트",
   "own": "관심",
   "why": "그룹 IT 재평가 · 수주 이벤트(아이크래프트 적자)",
   "manage": "0.25R"
  },
  {
   "name": "아이마켓코리아",
   "own": "관심",
   "why": "MRO 실적 회복(+157%)은 작년 −55% 기저효과, 美 텍사스 진출 기대",
   "manage": "0.25R"
  },
  {
   "name": "디지털대성",
   "own": "관심(매수 제외)",
   "why": "재수생 증가(입시 정책) — 정책 의존",
   "manage": "매수 제외"
  },
  {
   "name": "글로벌텍스프리",
   "own": "관심",
   "why": "중국인 단체관광 확대 기대 — 정책 이벤트",
   "manage": "0.25R"
  },
  {
   "name": "지씨지놈",
   "own": "관심",
   "why": "췌장암 조기검사 미국 진출(FDA 일정) 이벤트",
   "manage": "0.25R"
  },
  {
   "name": "아가방컴퍼니",
   "own": "관심",
   "why": "출생아 증가 테마, 혼인 건수 감소는 악재",
   "manage": "0.25R"
  },
  {
   "name": "블루콤",
   "own": "관심",
   "why": "자산주(청라 공장 활용 기대)",
   "manage": "0.25R · 관심 손절선 근처"
  },
  {
   "name": "인피니트헬스케어",
   "own": "관심",
   "why": "고배당 + 경영권 분쟁 소송",
   "manage": "0.25R · 관심 손절선 근처"
  },
  {
   "name": "바이오비쥬",
   "own": "관심(매수 제외)",
   "why": "스킨부스터 이야기는 있으나 분기 이익 성장 둔화(+24→+11→+2%), Fwd EPS 6개월 −29%",
   "manage": "매수 제외 — 숫자가 이야기를 따라오지 않음"
  }
 ],
 "changes": [
  [
   "안랩",
   "회복·테마",
   "구조적(약함)",
   "보안 중 유일하게 분기 이익이 +39~84% 증가 — 보안 1~2종목 허용 시 1순위"
  ],
  [
   "제주항공",
   "회복·테마",
   "사이클(턴어라운드)",
   "항공 업황 사이클의 일부, 유가 민감도가 커 0.25R 유지"
  ],
  [
   "SFA반도체 · 케이씨",
   "회복·테마",
   "사이클",
   "메모리·반도체 설비 사이클과 동행, 적자·지주 할인으로 0.25R 유지"
  ],
  [
   "바이오비쥬",
   "구조적(매수 제외)",
   "이벤트·테마",
   "분기 이익 둔화, Fwd EPS 6개월 −29%"
  ],
  [
   "한국공항",
   "사이클 0.5R",
   "사이클, 0.25R 권장",
   "증권사 전망 8월 이후 멈춤 → 전망 없는 종목 최대 0.25R"
  ]
 ],
 "note": "숫자: gjbuffet.kr 가격·실적·컨센서스·Fwd EPS DB(분기 영업이익은 공시 기준, 2026E·2027E는 증권사 컨센서스 평균). 성장 동력·근거: 사이트 종목 메모(11/27~12/1)와 2026년 11월 증권사 리포트·기사(iM·유안타·신한·SK·하나·NH·KB·대신 등). 분류는 사업 구조에 대한 판단이라 주관이 들어가며, 백테스트 분류는 사후 판별 편향 가능성이 있음. 실적 발표·수주·정책 변화가 있으면 다시 분류."
}
];
var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
var CSS = '.gr-lead{background:#f3f6fb;border-left:4px solid #1a3a6c;border-radius:8px;padding:10px 12px;font-size:13.5px;line-height:1.6;white-space:normal}'
 + '.gr-k{display:inline-block;padding:1px 8px;border-radius:999px;font-size:11.5px;font-weight:700;color:#fff;white-space:nowrap}.gr-s{background:#2f6f5e}.gr-c{background:#2b5fa8}.gr-e{background:#b66a00}'
 + '.gr-t td,.gr-t th{white-space:normal;vertical-align:top;font-size:12.5px}.gr-wrap{overflow-x:auto}'
 + '.gr-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:10px}'
 + '.gr-card{border:1px solid #e3e7ee;border-radius:12px;padding:12px 14px;border-left:5px solid #2f6f5e;background:#fff}.gr-card.cyc{border-left-color:#2b5fa8}'
 + '.gr-card h3{font-size:15px;margin:0;display:flex;gap:6px;align-items:baseline;flex-wrap:wrap}.gr-card h3 small{font-size:11.5px;color:#6b7280;font-weight:500}'
 + '.gr-grade{font-size:12px;font-weight:700;color:#2f6f5e;margin:2px 0}.gr-card.cyc .gr-grade{color:#2b5fa8}.gr-ind{font-size:12px;color:#6b7280;margin-bottom:6px}'
 + '.gr-num{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin:6px 0;font-size:12px}.gr-num div{background:#f7f8fb;border-radius:6px;padding:4px 6px}.gr-num span{display:block;font-size:10.5px;color:#6b7280}.gr-num b{font-variant-numeric:tabular-nums}'
 + '.gr-dl{display:grid;grid-template-columns:64px 1fr;gap:3px 8px;font-size:12.5px;line-height:1.5;margin:6px 0 0}.gr-dl dt{font-weight:700;color:#33415c}.gr-dl dd{margin:0}.gr-dl dd.act{color:#1a3a6c;font-weight:600}'
 + '.gr-list{display:flex;flex-direction:column;gap:8px}.gr-item{display:block;width:100%;text-align:left;border:1.5px solid #dfe3e8;border-radius:12px;padding:12px 14px;background:#fff;font:inherit;cursor:pointer}.gr-item:hover{border-color:#1a3a6c;background:#f7f9fd}.gr-item b{font-size:15px;color:#1a3a6c}.gr-item .new{display:inline-block;margin-left:6px;padding:0 7px;border-radius:999px;background:#c23b2e;color:#fff;font-size:11px;font-weight:700;vertical-align:2px}.gr-item p{margin:4px 0 0;font-size:12.5px;color:#55606e;line-height:1.5}.gr-back{font:inherit;font-size:13px;padding:5px 12px;border-radius:999px;border:1.5px solid #dfe3e8;background:#fff;color:#33415c;font-weight:700;cursor:pointer;margin-bottom:10px}'
 + '.gr-note{font-size:12px;color:#6b7280;line-height:1.6;white-space:normal}.gr-sel{margin-left:auto;font:inherit;font-size:13px;padding:4px 8px;border-radius:8px;border:1px solid #dfe3e8}';
function kind(g) { return /사이클/.test(g) ? 'c' : /이벤트|회복|테마/.test(g) ? 'e' : 's'; }
function card(r, cyc) {
  return '<div class="gr-card' + (cyc ? ' cyc' : '') + '"><h3>' + esc(r.name) + ' <small>' + esc(r.own) + '</small></h3>'
    + '<div class="gr-grade">' + esc(r.grade) + '</div><div class="gr-ind">' + esc(r.ind) + '</div>'
    + '<div class="gr-num"><div><span>영업익 YoY 1Q→2Q→3Q</span><b>' + esc(r.q1) + ' → ' + esc(r.q2) + ' → ' + esc(r.q3) + '</b></div>'
    + '<div><span>영업익 2026E → 2027E</span><b>' + esc(r.ann) + '</b></div>'
    + '<div><span>Fwd EPS 90일 · 6개월</span><b>' + esc(r.f90) + ' · ' + esc(r.f6) + '</b></div></div>'
    + '<dl class="gr-dl"><dt>성장 동력</dt><dd>' + esc(r.driver) + '</dd><dt>근거</dt><dd>' + esc(r.ev) + '</dd><dt>리스크</dt><dd>' + esc(r.risk) + '</dd><dt>매매</dt><dd class="act">' + esc(r.act) + '</dd></dl></div>';
}
function render(box, i) {
  var R = REPORTS[i];
  var h = '<button class="gr-back" id="grBack">← 날짜 목록</button><div class="card"><h2>🧭 ' + esc(R.date) + ' 성장 성격 분류 <span class="cnt">' + esc(R.basis) + '</span></h2><div class="gr-lead">' + esc(R.summary) + '</div></div>';
  h += '<div class="card"><h2>판별 기준</h2><div class="gr-wrap"><table class="gr-t"><tr><th>분류</th><th>정의</th><th>확인한 증거</th><th>첫 매수 비중</th></tr>'
    + R.criteria.map(function (c) { return '<tr><td><span class="gr-k gr-' + kind(c[0]) + '">' + esc(c[0]) + '</span></td><td>' + esc(c[1]) + '</td><td>' + esc(c[2]) + '</td><td>' + esc(c[3]) + '</td></tr>'; }).join('')
    + '</table></div><p class="gr-note" style="margin-top:8px">' + esc(R.backtest) + '</p></div>';
  var all = R.structural.concat(R.cyclical);
  h += '<div class="card"><h2>한눈에 보기 <span class="cnt">구조적 ' + R.structural.length + ' · 사이클 ' + R.cyclical.length + ' · 이벤트 ' + R.events.reduce(function (n, r) { return n + r.name.split(' · ').length; }, 0) + '종목</span></h2><div class="gr-wrap"><table class="gr-t"><tr><th>종목</th><th>보유/관심</th><th>분류</th><th>3Q 영업익 YoY</th><th>Fwd EPS 90일</th></tr>'
    + all.map(function (r) { return '<tr><td><b>' + esc(r.name) + '</b></td><td>' + esc(r.own) + '</td><td><span class="gr-k gr-' + kind(r.grade) + '">' + esc(r.grade) + '</span></td><td>' + esc(r.q3) + '</td><td>' + esc(r.f90) + '</td></tr>'; }).join('')
    + '</table></div></div>';
  h += '<div class="card"><h2><span class="gr-k gr-s">구조적 성장</span> <span class="cnt">' + R.structural.length + '종목</span></h2><div class="gr-cards">' + R.structural.map(function (r) { return card(r, false); }).join('') + '</div></div>';
  h += '<div class="card"><h2><span class="gr-k gr-c">업황 사이클</span> <span class="cnt">' + R.cyclical.length + '종목</span></h2><div class="gr-cards">' + R.cyclical.map(function (r) { return card(r, true); }).join('') + '</div></div>';
  h += '<div class="card"><h2><span class="gr-k gr-e">이벤트·회복·테마</span></h2><div class="gr-wrap"><table class="gr-t"><tr><th>종목</th><th>보유/관심</th><th>성격</th><th>관리</th></tr>'
    + R.events.map(function (r) { return '<tr><td><b>' + esc(r.name) + '</b></td><td>' + esc(r.own) + '</td><td>' + esc(r.why) + '</td><td>' + esc(r.manage) + '</td></tr>'; }).join('') + '</table></div></div>';
  if (R.changes && R.changes.length) h += '<div class="card"><h2>기존 분류에서 바뀐 점</h2><div class="gr-wrap"><table class="gr-t"><tr><th>종목</th><th>기존</th><th>이번 분류</th><th>이유</th></tr>'
    + R.changes.map(function (c) { return '<tr><td><b>' + esc(c[0]) + '</b></td><td>' + esc(c[1]) + '</td><td>' + esc(c[2]) + '</td><td>' + esc(c[3]) + '</td></tr>'; }).join('') + '</table></div></div>';
  h += '<div class="card"><h2>한계와 출처</h2><p class="gr-note">' + esc(R.note) + '</p></div>';
  box.innerHTML = h;
  box.querySelector('#grBack').onclick = function () { list(box); };
  window.scrollTo(0, box.getBoundingClientRect().top + window.pageYOffset - 70);
}
/* 날짜 목록 — 최신 일자가 맨 위. 날짜를 누르면 그날 보고서 */
function list(box) {
  var order = REPORTS.map(function (r, i) { return i; }).sort(function (a, b) { return REPORTS[a].date < REPORTS[b].date ? 1 : -1; });
  var h = '<div class="card"><h2>🧭 성장 분류 <span class="cnt">업데이트 ' + REPORTS.length + '회 · 날짜를 누르면 그날 분류를 봐요</span></h2><div class="gr-list">'
    + order.map(function (i, k) { var r = REPORTS[i];
        return '<button class="gr-item" data-i="' + i + '"><b>' + esc(r.date) + ' 업데이트</b>' + (k === 0 ? '<span class="new">최신</span>' : '')
          + '<p>' + esc(r.basis) + '</p><p>' + esc(r.summary.length > 120 ? r.summary.slice(0, 120) + '…' : r.summary) + '</p></button>'; }).join('')
    + '</div></div>';
  box.innerHTML = h;
  box.querySelectorAll('.gr-item').forEach(function (b) { b.onclick = function () { render(box, +b.dataset.i); }; });
}
root.Growth = {
  REPORTS: REPORTS,
  mount: function (box) {
    if (!document.getElementById('gr-css')) { var st = document.createElement('style'); st.id = 'gr-css'; st.textContent = CSS; document.head.appendChild(st); }
    var done = false;
    return { open: function () { if (!done) { list(box); done = true; } } };
  }
};
})(window);
