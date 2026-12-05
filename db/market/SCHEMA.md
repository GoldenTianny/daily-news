# 시장 데이터 DB (db/market/)

수정주가·목표주가 컨센서스 시계열. **월별 Parquet 파일**(YYYY-MM.parquet)로 저장됩니다.

> **일일 갱신은 한 줄로**: `python3 tools/ingest_daily.py <원본.xlsx>` — 기준일을 자동 인식해 ETF·수정주가·컨센서스·영업이익 컨센서스·RS 등급·신고가 분석·미너비니 템플릿·주식 검색기 스냅샷을 순서대로 갱신합니다. 아래는 개별 단계 설명.

- 원천: HTS 다운로드 엑셀 `ETF_price_concensus_YYYYMMDD.xlsx` (시트: `수정주가`, `consencus` — `ETF raw` 시트는 `tools/etf/build_data.py` 담당)
- 생성: `python3 tools/market/build_market.py <원본.xlsx>` — 원본에 담긴 날짜만 교체하고 나머지는 유지(병합)하므로, 짧은 기간(예: 최근 2일)만 담긴 일일 원본을 올려도 과거 데이터가 지워지지 않음. 내용이 같은 달은 건너뜀
- 이후 `python3 tools/market/build_rs.py`를 실행해 RS 등급(`db/market/rs/`)을 갱신
- 압축: SNAPPY

## db/market/price/ — 수정주가

일별 수정주가(액면분할·배당 등 반영). 일반 종목과 ETF를 모두 포함합니다.

| 컬럼 | 타입 | 설명 |
|---|---|---|
| `date` | DATE | 거래일 |
| `code` | VARCHAR | 종목코드 (예: A005930) — `db/etf/`의 `etf_code`와 같은 체계 |
| `name` | VARCHAR | 종목명 |
| `close` | DOUBLE | 수정주가(원) |

- 범위: 2014-12-30 ~ (업로드 시점 전 영업일), 약 4,500개 종목·ETF
  - 2014-12-30~2023-12-27 구간은 2026-12-05 적재한 `수정주가_2015__.xlsx`(현재 상장 종목 2,865개만) — 그 사이 상장폐지된 종목은 없음(생존 편향 주의). ETF는 2023-12-28~
- 규모: 월당 약 7만~8만 행, 파일당 약 500KB
- **전면 갱신(분할·합병·사명변경 반영)**: HTS Peer Analysis 배열로 내려받은 수정주가 전체 이력 파일(`수정주가_YYYYMMDD.xlsx`, 행=종목·열=일자)을 `python3 tools/ingest_daily.py <파일>`에 넣으면 자동 인식해 `tools/market/refresh_prices.py`를 실행. (date, code) 단위 upsert라 ETF 등 원본에 없는 코드의 행은 유지되고, 코드별 현재 사명을 정본으로 가격·목표주가·RS·미너비니·영업이익 DB의 종목명을 일괄 정정한 뒤 RS 전체 재계산과 파생 스터디를 다시 만든다. 실행 전 `--dry-run`으로 소급 변경·사명변경 목록만 볼 수 있음

## db/market/consensus/ — 목표주가 컨센서스

애널리스트 목표주가 평균. 커버리지가 있는 종목(약 670개)만 값이 존재합니다.

| 컬럼 | 타입 | 설명 |
|---|---|---|
| `date` | DATE | 기준일 |
| `code` | VARCHAR | 종목코드 |
| `name` | VARCHAR | 종목명 |
| `target_price` | DOUBLE | 목표주가(원) |

- 범위: 2025-08-14 ~ (업로드일), 파일당 약 40KB

## db/market/rs/ — 오닐식 RS 등급

각 거래일 기준 상대강도 등급(1~99). `tools/market/build_rs.py`가 수정주가 DB에서 계산합니다.

| 컬럼 | 타입 | 설명 |
|---|---|---|
| `date` | DATE | 기준일 |
| `code` | VARCHAR | 종목코드 |
| `name` | VARCHAR | 종목명 |
| `rs` | UTINYINT | RS 등급 1~99 (99=최상위) |

- 산식: 최근 4개 분기 수익률(거래일 63/126/189/252 기준)을 **40/20/20/20 가중**한 점수의 백분위 순위
- 모집단: **일반 종목만** — ETF는 종목 조합의 복제라 순위 모집단에서 제외하되, 자기 점수가 일반 종목 분포에서 차지하는 백분위로 등급 부여 (예: ETF 등급 90 = 일반 종목 상위 10% 성과. ETF 코드는 `db/etf/`에서 추출)
- 252거래일 이력이 있는 날짜·종목만 포함 (신규 상장은 1년 후부터 등급 부여)
- 동점(거래정지로 가격이 불변이면 점수 1.0으로 다수 동점)은 같은 순위(동점 그룹의 마지막 순위)를 받아 재계산해도 결과가 동일
- 범위: 2016-01 ~ (가격 DB 시작일 + 1년), 월당 약 7만 행·250KB
- 갱신: `python3 tools/market/build_rs.py` — 미계산 날짜만 추가하므로 일일 실행은 수 초

## db/market/mrs/ — 와인스타인 RS (맨스필드 RS · 주가÷코스피 비율의 1년 평균 대비)

스탠 와인스타인이 쓰는 상대강도선. `tools/market/build_mrs.py`가 수정주가·지수 DB에서 계산합니다 (ingest_daily 8단계). **월별** 파일.

| 컬럼 | 타입 | 설명 |
|---|---|---|
| `date` | DATE | 기준일 |
| `code` / `name` | VARCHAR | 종목코드 / 종목명 |
| `mrs` | FLOAT | (주가÷코스피 비율 ÷ 그 비율의 252거래일 평균 − 1) × 100 |

- 0 = 지난 1년 평균만큼 시장을 따라감, 플러스 = 평소보다 시장을 이기는 중. 제로선을 아래에서 위로 넘는 순간이 와인스타인의 매수 관문
- 오닐식 RS 등급(`db/market/rs`, 종목 간 백분위)과는 별개 지표 — 등급은 "남들보다 잘 갔나", RS선은 "시장 대비 성적이 평소보다 좋아지는 중인가"
- 대상: 가격 DB의 종목·ETF 전부(코스닥 종목도 코스피 대비), 252거래일 이력 확보 후부터. 월당 약 8만 행·400KB
- 소비처: ETF 검색기 종목 차트 하단 패널, 초기화면 "와인스타인 RS 제로선 돌파" 위젯(회원 전용) · 전용 페이지 tools/etf/weinstein.html(회원 전용 · 3거래일 연속 플러스 확정 · 최근 10거래일)

## db/market/earnings/ — 연간 영업이익 실적·컨센서스

원본 `concensus_for_db*.xlsx` (시트: `fixed` 확정 실적, `YYYY annual margin` 컨센서스 추이).
`python3 tools/market/build_earnings.py <원본.xlsx>` 로 갱신 (ingest_daily.py가 시트 구성으로 자동 인식).

**annual.parquet** — 회계연도별 영업이익 (단위: 천원)

| 컬럼 | 타입 | 설명 |
|---|---|---|
| `code` / `name` | VARCHAR | 종목코드 / 종목명(가격 DB 명칭으로 정규화) |
| `fy` | SMALLINT | 회계연도 |
| `op` | DOUBLE | 영업이익(천원) |
| `src` | VARCHAR | 'A' 확정 실적 / 'E' 최신 컨센서스 |

- 확정(A)은 2019~, 4분기 실적 확정 시 해당 연도가 자동 추가됨 (fixed 시트의 AS 컬럼 기준)
- 컨센서스(E)는 확정이 없는 연도만 수록 (현재 2026·2027)

**quarterly.parquet** — 분기별 확정 영업이익 (code, name, fy SMALLINT, q TINYINT, op DOUBLE 천원)

- 기본 출처는 `concensus_for_db*.xlsx`의 `fixed` 시트(YYYYMM 분기 컬럼). fixed 시트에 없는 분기는 기존 행 유지
- 최신 분기를 먼저 넣을 때는 CSV `op_YYYYQn.csv`(컬럼 code,name,op[,fs], **원** 단위, 오픈DART 3개월 값)를
  `python3 tools/ingest_daily.py op_2026Q3.csv` 로 올리면 해당 분기만 (code, fy, q) 단위로 추가·교체 (천원 환산)
- 2026Q3: 오픈DART 3분기보고서 연결 기준(연결 없으면 별도) 2,515종목 (2026-11-24 적재)

**consensus/YYYY-MM.parquet** — 연간 컨센서스의 일별 추이 (date, code, name, fy, op).
날짜 단위 병합이라 짧은 기간 원본을 올려도 과거가 유지됨. Base Date가 날짜가 아닌 컬럼('CPD-1TD')은 제외.

- 소비처: ETF 검색기 종목 화면의 "연도별 영업이익 증가율" 카드 (E 연도 클릭 시 추이 차트)

## db/market/minervini/ — 미너비니 트렌드 템플릿 판정

마크 미너비니의 '트렌드 템플릿' 8개 조건을 매 거래일 종목별로 판정. `tools/market/build_minervini.py`가 수정주가·RS DB에서 계산합니다 (ingest_daily 6단계).

| 컬럼 | 타입 | 설명 |
|---|---|---|
| `date` / `code` / `name` | | 기준일 / 종목코드 / 종목명 |
| `close` | DOUBLE | 종가(원) |
| `rs` | UTINYINT | 그날의 RS 등급 (없으면 NULL → 조건 8 미충족) |
| `ma50` / `ma150` / `ma200` | DOUBLE | 종가 이동평균 (거래일 창) |
| `hi52` / `lo52` | DOUBLE | 252거래일 종가 최고 / 최저 |
| `flags` | UTINYINT | 비트 i-1 = 조건 i 충족 (예: 255 = 8개 모두) |
| `pass_n` | UTINYINT | 충족 조건 수 (0~8) |
| `passed` | BOOLEAN | 8개 모두 충족 |
| `streak` | USMALLINT | 연속 충족 거래일 수 (미충족이면 0) |
| `n_univ` | USMALLINT | 그날 판정한 모집단 종목 수 |

- 조건: ① 종가 > 150·200일선 ② 150일선 > 200일선 ③ 200일선이 21거래일 전보다 상승 ④ 50일선 > 150·200일선 ⑤ 종가 > 50일선 ⑥ 52주 저점 대비 +30% 이상 ⑦ 52주 고점 대비 −25% 이내 ⑧ RS 70 이상
- 모집단: 일반 종목만 (`tools/study/build_high52.universe_filter` — ETF·ETN·스팩·우선주·동전주 제외), 260거래일 이상 이력 필요
- **저장은 6개 이상 충족 종목만** (충족 + 근접). streak는 전 종목으로 계산한 뒤 걸러 저장. 월당 약 7천 행·150KB
- 소비처: `tools/etf/minervini.html` (최신 월 파일의 마지막 날짜)

## db/market/screen/ — 주식 검색기 일별 스냅샷

주식 검색기(`tools/etf/screener.html`, 회원 전용)가 기준일 하루치 조건을 한 파일로 거르도록 일반 종목 전부의 기술 지표를 거래일별로 모은 DB. `tools/market/build_screen.py`가 미너비니 판정(저장 하한 없이)과 와인스타인 RS DB에서 계산 (ingest_daily 14단계). **월별** 파일 `YYYY-MM.parquet`.

| 컬럼 | 타입 | 설명 |
|---|---|---|
| `date` / `code` / `name` | | 기준일 / 종목코드 / 종목명 |
| `close` | DOUBLE | 종가(원) |
| `rs` | UTINYINT | 오닐식 RS 등급 (없으면 NULL) |
| `mrs` | FLOAT | 와인스타인 RS |
| `mrs_days` | USMALLINT | 와인스타인 RS 제로선 위 연속 거래일 = 돌파 n일째 (제로선 아래면 0, DB 시작부터 내내 플러스라 돌파일을 모르면 NULL) |
| `hi52` | DOUBLE | 252거래일 종가 최고 |
| `tpl_flags` / `tpl_n` | UTINYINT | 미너비니 조건 비트(비트 i-1 = 조건 i) / 충족 개수 0~8 |

- 모집단·이력: 미너비니 DB와 같음 (일반 종목 · 260거래일 이상), 전 종목 저장. 월당 약 5만 행·600KB
- 영업이익 성장 가속·CANSLIM 실적 조건은 이 DB에 넣지 않고 검색기가 `db/market/earnings/`(연간·분기·기준일 컨센서스)를 직접 읽어 판정

## db/market/vcp/ — VCP(변동성 수축 패턴) 베이스 판정

`tools/market/build_vcp.py`가 OHLC와 미너비니 템플릿에서 계산 (ingest_daily 12단계). **월별** 파일 `YYYY-MM.parquet`.

| 컬럼 | 타입 | 설명 |
|---|---|---|
| `date` / `code` / `name` | | 거래일 / 종목코드 / 종목명 |
| `tf` | VARCHAR | 시간축 — `D` 일봉 / `W` 주봉 (같은 날짜에 두 행) |
| `close` / `rs` | | 종가 / RS 등급 |
| `in_tpl` | BOOLEAN | 템플릿 8개 전부 통과(true) / 조건 ⑤만 미달(false) |
| `pivot_px` | DOUBLE | 매수 기준선 = 마지막 수축의 고점 |
| `dist` | DOUBLE | 종가의 피벗 대비 거리(%), 음수면 아직 아래 |
| `n_cont` | UTINYINT | 수축 횟수 (2~5) |
| `d1`~`d5` | DOUBLE | 각 수축의 깊이(%), 없으면 NULL |
| `base_days` | USMALLINT | 베이스 고점 이후 경과 — 일봉은 거래일, 주봉은 주 |
| `tight` | DOUBLE | 마지막 수축 깊이(%) |
| `tier` | VARCHAR | `fit` 완성 / `near` 형성 중 |

- 모집단: 미너비니 템플릿 8개 통과 **또는** 조건 ⑤(종가 > 50일선)만 미달. 베이스 후반에 50일선을 잠시 내주는 종목을 놓치지 않기 위함이며, 추세 구조 조건(②③④)은 반드시 충족
- 시간축: 일봉(창 120거래일 · 베이스 최소 10거래일 · 반전폭 5%)과 주봉(창 52주 · 최소 3주 · 반전폭 6%)을 함께 계산. 주봉 막대는 월~일로 묶고 기준일이 속한 주는 그날까지의 미완성 막대
- 판정: 창 안의 최고 고가를 베이스 시작점으로, 반전폭 이상만 골라 수축 2~5회 추출. 첫 수축이 가장 깊고 35% 이하. 완성은 마지막 수축 12% 이하이면서 첫 수축의 60% 이하이고 계속 좁아지는 경우, 형성 중은 20%·85%의 완화 기준. 종가가 피벗 대비 −20% ~ +5%
- **거래량 미반영** — 원전 VCP는 각 수축에서 거래 감소를 함께 보지만 거래량 자료가 없어 가격 쪽만 판정
- 규모: 37,646행 · 399거래일 · 1.1MB. 소비처: `tools/etf/minervini.html` (회원 전용 카드, 일봉·주봉 전환)

## db/market/ohlc/ — 수정 시가·고가·저가

원본은 HTS Peer Analysis 배열의 `수정시가`·`수정고가`·`수정저가` 시트(항목별 1시트). `tools/market/build_ohlc.py`가 시트명과 무관하게 항목명으로 인식해 적재 (ingest_daily.py 자동 인식). **월별** 파일 `YYYY-MM.parquet`.

| 컬럼 | 타입 | 설명 |
|---|---|---|
| `date` / `code` / `name` | | 거래일 / 종목코드 / 종목명 |
| `open` / `high` / `low` | DOUBLE | 수정 시가·고가·저가(원) |

- **종가는 여기 없음** — `db/market/price/`가 정본. 검색기가 매 화면 13개월치 가격 파일을 읽으므로 컬럼을 늘리지 않고 분리 (백테스트 전용)
- 일일 파일 `ETF_price_concensus_*.xlsx` 스냅샷 시트의 `수정시가`·`수정고가`·`수정저가` 열(기준일 1일치, 2026-09-14~)도 같은 DB에 병합 (ingest_daily 3단계)
- 범위: 2014-12-30 ~ (기준일), 종목 약 2,900개, 약 650만 행 · 84MB
  - 2014-12-30~ 이력은 2026-12-05 적재한 `수정시가·수정고가·수정저가_2015__.xlsx`(현재 상장 종목 2,865개만 — 상장폐지 종목 없음, 생존 편향 주의)
- 적재 후 `reconcile_price()`가 가격 DB와 정합성을 점검: OHLC 파일이 수정주가 파일보다 최신이면 그 사이 시행된 액면분할·병합이 고가·저가에만 반영돼 종가가 `[low, high]` 밖으로 나간다. `close × r`이 거의 모든 날 범위에 들어가는 배율 `r`을 찾아 가격 DB를 소급 보정하고, 보정이 있으면 RS·파생을 재계산
  (범위를 벗어난 마지막 날짜까지만 보정 — 그 이후 행은 이미 새 기준)
- 30MB 업로드 제한으로 항목이 여러 파일에 나뉘면 함께 넘긴다: `python3 tools/ingest_daily.py 시가고가.xlsx 저가종가.xlsx` — 파일 간 (date, code)로 필드 병합. 시가·고가·저가 중 하나라도 빠지면 행 단위 upsert가 기존 값을 지우므로 적재를 거부
- 종가와 함께 쓰려면 조인:
  ```sql
  SELECT o.*, p.close FROM 'db/market/ohlc/*.parquet' o
  JOIN 'db/market/price/*.parquet' p USING (date, code)
  ```

## db/market/halt/ — 거래정지 시계열

원본은 HTS Peer Analysis 배열의 `거래정지구분` 시트(값 '정상'/'거래정지', 2023-12-28~ 전체 이력)와, 일일 파일 `ETF_price_concensus_*.xlsx` 스냅샷 시트의 `거래정지구분` 열(기준일 1일치, 2026-09-11~). `tools/market/build_halt.py`가 시트명과 무관하게 항목명으로 인식해 적재 (ingest_daily.py — 일일 파일은 4단계). **월별** 파일 `YYYY-MM.parquet`.

| 컬럼 | 타입 | 설명 |
|---|---|---|
| `date` | DATE | 거래일 |
| `code` / `name` | VARCHAR | 종목코드 / 종목명 |

- **거래정지인 (date, code)만 저장** — 행이 없으면 그 날 정상 거래. 원본 전 종목이 '정상' 또는 '거래정지'로 채워져 있어 결측과 구분됨 (가격 DB에 없는 미상장 종목은 애초에 대상 아님)
- 원본에 있는 날짜는 통째로 교체(정지 해제 반영), 없는 날짜는 유지. 내용이 같은 달은 재기록하지 않음
- 용도: 백테스트에서 매매 불가일 제외, 신고가·RS 판정 시 정지 종목 필터 등
  ```sql
  SELECT p.* FROM 'db/market/price/*.parquet' p
  LEFT JOIN 'db/market/halt/*.parquet' h USING (date, code) WHERE h.code IS NULL
  ```

## db/market/value/ · mcap/ · ffmcap/ — 거래대금 · 시가총액 · 유동시가총액 시계열

원본은 HTS Peer Analysis 배열의 `거래대금`·`시가총액`·`유동시가총액` 시트(2023-12-28~ 전체 이력. 거래대금·시총은 주식·ETF, 유동시총은 주식만)와, 일일 파일 스냅샷 시트에 같은 이름의 열(Period `CPD`/`CPD-n`)이 있으면 그 기준일 1일치. `tools/market/build_value.py`가 시트명과 무관하게 항목명으로 DB를 골라 적재 (ingest_daily.py — 일일 파일은 5단계, 열이 없으면 건너뜀). **월별** 파일 `YYYY-MM.parquet`.

| 컬럼 | 타입 | 설명 |
|---|---|---|
| `date` | DATE | 거래일 |
| `code` / `name` | VARCHAR | 종목코드 / 종목명 |
| `value` (value/) | DOUBLE | 거래대금 (원) |
| `mcap` (mcap/) | DOUBLE | 시가총액 (원) |
| `ffmcap` (ffmcap/) | DOUBLE | 유동시가총액 (원) — 최대주주 등 고정 보유분을 뺀 유통 물량 기준. 원본 그대로이며 일부(약 0.3%) 행은 HTS 산출 시차로 시총보다 큼 |

- 기간: 시가총액(mcap)은 2014-12-30~ (2026-12-05 `시총_2015__.xlsx` 적재, 2023-12-28 이전은 현재 상장 종목만 — 생존 편향 주의), 거래대금·유동시총은 2023-12-28~
- 값이 0 이하이거나 빈 칸은 저장하지 않음. `CPD-1TD` 같은 비날짜 열은 제외(받은 시각에 따라 가리키는 날짜가 달라짐)
- 원본에 있는 (date, code)만 교체하는 upsert, 내용이 같은 달은 재기록하지 않음
- 용도: 유동성 필터(예: 20일 평균 거래대금 하한), 거래대금 급증 탐지, 시총 규모별 분류(대형·중형·소형), 회전율(거래대금÷시총 또는 ÷유동시총), 유동비율(유동시총÷시총), 백테스트 체결 가능 규모 점검
  ```sql
  SELECT p.*, v.value, m.mcap, v.value / m.mcap AS turnover
  FROM 'db/market/price/*.parquet' p
  JOIN 'db/market/value/*.parquet' v USING (date, code)
  JOIN 'db/market/mcap/*.parquet'  m USING (date, code)
  ```

## db/market/flow/ — 투자자별 순매수대금 시계열

원본은 HTS Peer Analysis 배열의 `<투자자> 순매수대금(일간)` 시트(투자자 1종류당 파일 1개, 2023-12-28~ 전체 이력, 주식·ETF 포함)와, 일일 파일 스냅샷 시트에 같은 항목 열(Period `CPD`/`CPD-n`)이 있으면 그 기준일 1일치. `tools/market/build_flow.py`가 항목명으로 투자자를 판별해 적재 (ingest_daily.py — 일일 파일은 5단계, 열이 없으면 건너뜀). **월별** 파일 `YYYY-MM.parquet`.

| 컬럼 | 타입 | 설명 |
|---|---|---|
| `date` | DATE | 거래일 |
| `code` / `name` | VARCHAR | 종목코드 / 종목명 |
| `retail` | DOUBLE | 개인 |
| `frgn` | DOUBLE | 외국인총합계 (`foreign`은 SQL 예약어라 `frgn`) |
| `inst` | DOUBLE | 기관계 |
| `fin_inv` / `insurance` / `trust` / `pe` / `bank` / `other_fin` / `pension` / `govt` | DOUBLE | 금융투자 / 보험 / 투신 / 사모펀드 / 은행 / 기타금융 / 연기금 / 국가지자체 |
| `corp` | DOUBLE | 기타법인 |

- 값 = 일간 순매수대금(매수−매도), **원** 단위 (원본 백만원 × 10⁶). 0은 그대로 저장(거래 없음과 구분 없음)
- **열 단위 병합**: 원본에 든 투자자 열만 (date, code) 기준으로 교체하고 나머지 투자자 열은 유지 — 투자자별로 나눠 올려도 됨. 아직 안 올린 투자자 열은 NULL
- 현재 적재: 개인·외국인·금융투자·보험·투신·사모펀드·은행·연기금 (2023-12-28 ~ 2026-11-18). 기관계·기타금융·국가지자체·기타법인은 미적재(NULL)
- 용도: 외국인·기관 연속 순매수 추적, 누적 순매수/시총(수급 강도), 개인 역지표, 수급 동반 돌파 백테스트
  ```sql
  SELECT f.date, f.code, f.frgn, sum(f.frgn) OVER w / m.mcap AS 외인20일순매수_시총비
  FROM 'db/market/flow/*.parquet' f JOIN 'db/market/mcap/*.parquet' m USING (date, code)
  WINDOW w AS (PARTITION BY f.code ORDER BY f.date ROWS 19 PRECEDING)
  ```

## db/market/index/ — 시장지수 (코스피·코스닥)

원본은 HTS Time Series (Sector) 형식의 코스피·코스닥 시트 — 단독 파일 `kospi_kosdaq.xlsx`(전체 이력)이든 일일 파일 `ETF_price_concensus_*.xlsx`에 추가된 시트든 시트명과 무관하게 Code 행의 지수 코드로 자동 인식 (ingest_daily.py 3단계). `python3 tools/market/build_index.py <원본.xlsx>` 로 단독 실행도 가능. **연도별** 파일 `YYYY.parquet`.

| 컬럼 | 타입 | 설명 |
|---|---|---|
| `date` | DATE | 거래일 |
| `code` | VARCHAR | `IKS900` 코스피 / `IKQ900` 코스닥 |
| `name` | VARCHAR | 코스피 / 코스닥 |
| `open` / `high` / `low` / `close` | DOUBLE | 시가·고가·저가·종가 지수(포인트) |

- 범위: 1999-12-28 ~ (업로드 전 영업일). 원본 마지막 행(당일 CPD)은 값이 없어 제외
- 원본에 있는 날짜만 교체하는 병합이라 재업로드 시 과거 유지, 내용이 같은 연도 파일은 재기록하지 않음
- 용도: 백테스트 벤치마크·시장 국면(추세) 판단. 종목 DB와 `date`로 조인

## 쿼리 예시 (DuckDB)

```python
import duckdb

# 종가 대비 목표주가 괴리율
duckdb.sql("""
  SELECT p.date, p.name, p.close, c.target_price,
         ROUND((c.target_price/p.close - 1)*100, 1) AS upside_pct
  FROM 'db/market/price/*.parquet' p
  JOIN 'db/market/consensus/*.parquet' c USING(date, code)
  WHERE p.name = 'SK하이닉스' ORDER BY p.date DESC LIMIT 5
""")

# ETF 보유내역(db/etf/)과 결합해 종목별 수익률 가중 분석도 가능
# (조인 키: price.code = etf.etf_code 또는 name 매칭)
```

## 유의

- 값이 없는 셀(거래정지·미커버리지 등)은 행 자체가 없습니다
- 수정주가는 이벤트(분할 등) 발생 시 과거치가 소급 변경될 수 있어, 재업로드 시 과거 월 파일도 갱신될 수 있습니다 (build_market.py가 자동 감지)
- 컨센서스 최신일은 업로드 당일(CPD)까지 포함되어 price보다 하루 앞설 수 있습니다

## db/market/stock_notes.json — 템플릿 종목 메모 (업종 · 성장 스토리 · 호재 · 악재)

미너비니 차트 카드 아래에 붙는 한 줄 메모. `notes[Acode] = {name, ind, story, good, bad, asof}` — `ind` 짧은 업종명, `story` 성장 스토리(구조적 성장 / 실적 턴어라운드 / 이벤트성 구분), `good` 호재, `bad` 악재(각 한 줄, 가능하면 숫자), `asof` 메모 작성일(카드에 "MM/DD 업데이트"로 표시). 최상위 `updated`는 마지막 일괄 갱신일.

- **일일 DB 반영 때 함께 갱신**: `ingest_daily.py`가 끝나면 `tools/market/notes_todo.py`가 최신 기준일의 템플릿 8/8 + 7/8 종목 중 메모가 없는 종목(신규)과 `asof`가 **14일(2주) 이상** 지난 종목(갱신)을 출력합니다. **DB를 반영할 때마다 이 종목들의 최근 뉴스·실적을 조사해 메모를 채우고 `asof`를 기준일로 적어 같은 PR로 커밋합니다** (사용자 요청 규칙, 2026-11-30~).
- 조사 목록 저장: `python3 tools/market/notes_todo.py --json 파일.json` (기존 메모 포함)
- 메모가 없는 종목은 카드에 네이버 업종명과 "성장 스토리 미조사"만 표시

## db/market/feps/ — 12개월 선행 EPS(지배주주) 시계열

원본은 HTS Peer Analysis 배열의 `EPS(Fwd.12M, 지배)` 항목(없으면 `EPS(Fwd.12M)`). `tools/market/build_feps.py`가 열 머리의 Period/Base Date 날짜로 시계열을 만든다(ingest_daily.py 자동 인식). Base Date가 `CPW`처럼 날짜가 아닌 열은 조회 시점 값을 모든 날짜에 복사한 것이라 버린다. **월별** 파일 `YYYY-MM.parquet`.

| 컬럼 | 타입 | 설명 |
|---|---|---|
| `date` / `code` / `name` | | 일자 / 종목코드 / 종목명 |
| `eps` | DOUBLE | 12개월 선행 EPS(원, 지배주주) — 애널리스트 추정이 있는 종목만 |

- 화면: 미너비니 차트 모아보기의 '재무 · 컨센 · EPS' 장, 컨센서스 추이 아래 칸(`tools/etf/stockpanels.js` fepsChart, 90일 변화율 표시)
- 용도: 매수 제외 예외 — 시총 1조 미만 + 영업이익 컨센 종목도 90일 전 대비 Fwd EPS +20% 이상이면 매수 허용(2025-02~2026-11 돌파 백테스트 47건 +0.68R, 반기 3번 모두 양수). 조회: `node tools/market/feps_change.js 종목명 ...`
- 2026-11 첫 적재 파일: 2023-12-28 ~ 2026-11-20, 1,024종목

