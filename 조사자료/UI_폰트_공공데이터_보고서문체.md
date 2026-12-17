# UI 키트·폰트·공공데이터·보고서 문체 (조사 4건)

## 1. 데모 앱 UI (시험 화면 확인함)

- **결론**
  - 'AI가 만든 티'는 대부분 Tailwind·shadcn·Inter·Lucide를 기본값 그대로 쓴 데서 나온다.
  - 추천 구성은 다음 셋이다.
    - 자체 토큰 CSS(`:root`의 색, 둥글기 3단계, 글꼴)
    - Pretendard 로컬 파일
    - Chart.js 로컬 파일
  - 빌드와 npm은 쓰지 않는다.
- **순위**
  1. 자체 토큰 CSS + Pretendard + Tabler Icons SVG 인라인
  2. Chart.js 4.6.3 (MIT, 222KB) → 키트의 `assets/lib/chart.umd.min.js`에 저장해 둠
  3. ECharts (히트맵·게이지·지도), uPlot (시계열)
  4. Tabler 대시보드. 부트스트랩 템플릿처럼 보인다.
  5. Basecoat·Franken UI. shadcn 모양 자체가 AI 티다.
  6. Tailwind 브라우저 빌드. 개발용이고, 기본 팔레트가 AI 기본값이다.
- **Edge 스크린샷**
  - `--force-prefers-reduced-motion`을 붙인다. 붙이지 않으면 애니메이션 중간 상태가 찍힌다.
- **Chart.js 설정**
  - 한글 x축: `maxRotation:0`, 긴 라벨은 두 줄로 나눈다.
  - 범례: 끈다.
  - 격자: `#E5E8EB`
  - 강조할 막대 하나만 주 색으로 칠한다.
- **토스 제품 원칙** (토스피드 공개 글)
  - One Thing: 한 화면에 핵심 메시지 하나
  - Clear Action: 다음 행동이 분명할 것
  - Explain Why: 판정 이유를 한 줄로
  - Casual Concept: 쉬운 말로
- **한글 글자 규칙**
  - 자간: 제목 -0.02~-0.03em, 본문 0~-0.01em
  - 기울임꼴은 쓰지 않는다.
  - 굵기는 400/600/800 세 단계만 쓴다.
- **배치**
  - 주 데이터는 흰 면 하나에 1px 테두리, 둥글기 16으로 담는다.
  - 카드를 여러 장으로 쪼개지 않는다.
- **시험 화면 파일**
  - 화면: C:\Users\user\AppData\Local\Temp\claude\s\221652794367\scratchpad\ui_research\test\index.html
  - 스크린샷: C:\Users\user\AppData\Local\Temp\claude\s\221652794367\scratchpad\ui_research\shot_1440x900.png
- **출처**
  - https://toss.im/tossfeed/article/tossproductprinciples
  - https://tailwindcss.com/docs/installation/play-cdn
  - https://github.com/orioncactus/pretendard
  - https://jeangalea.com/ai-ui-looks-generic/

## 2. 한국어 폰트·사진·아이콘

- **Pretendard v1.3.9 (OFL)**
  - Edge에서 확인함.
  - HTML에는 static woff2를 쓴다. 키트의 `assets/fonts/`에 저장해 둠.
  - PPTX에는 TTF를 쓴다. 이 PC에 사용자용으로 설치함.
  - PDF에는 Variable 폰트를 쓰지 않는다. Type3로 바뀐다.
  - subset 파일은 쓰지 않는다. 한글 2,780자만 들어 있다.
  - 내장 권한(fsType)
    - Pretendard 0: 편집 가능
    - 맑은 고딕 8: 편집 가능
    - Gmarket Sans 4: 미리보기·인쇄 전용. PPTX에 넣지 않는다.
- **대안 (모두 OFL)**
  - SUIT
  - Wanted Sans
  - IBM Plex Sans KR
  - Spoqa Han Sans Neo
  - 나눔스퀘어 네오
- **PPTX를 코드로 만들 때**
  - `a:latin`과 `a:ea`를 모두 Pretendard로 지정한다. 빠지면 한글이 맑은 고딕으로 나온다.
- **회사 서체**
  - 이 PC에 BMWTypeNext Kr가 설치돼 있다. 회사가 허락할 때만 쓴다.
- **사진 출처**
  - 공유마당: 자동 접속은 403이라 사람이 직접 받는다. 공공누리 1유형, CC0, CC BY, CC BY-SA만 쓴다.
  - 포토코리아: 한국관광콘텐츠랩(conlab.visitkorea.or.kr)으로 옮겨졌다.
  - Pixabay: 출처 표기 없이 상업 이용 가능. 상표가 보이는 사진은 상업용으로 쓰지 않는다.
  - Openverse: User-Agent를 `hackathon-kit/1.0`으로 보내면 200이 온다.
- **아이콘**
  - 쓴다: Lucide(ISC), Tabler(MIT), Phosphor(MIT)
  - 안 쓴다: Remix Icon. 2026년 1월에 라이선스가 바뀌었다.
- **보고서 관례**
  - 단위는 표 위 오른쪽에 '(단위: 억원, %)'로 적는다.
  - 출처는 표 아래에 '자료: 기관(연도)'로 적는다.
  - 증감은 ▲▼와 +/− 부호로 쓰고, 색만으로 구분하지 않는다.
  - 표에는 세로선을 넣지 않는다.

## 3. 키 없이 받는 공공데이터 (이 PC에서 curl로 확인)

| 소스 | 키 | 결과 | 주소 |
|---|---|---|---|
| 국토부 통계누리 자동차등록 | 없음 | 200, 2026-11 전국 26,757,238대 | `https://stat.molit.go.kr/portal/stat/data.do?formId=5498&styleNum=2&apprYn=Y&startDate=YYYYMM&endDate=YYYYMM` |
| KAIDA 브랜드 월별 | 없음 | POST 200, 2026-11 33,025대·BMW 6,337대 | POST `https://www.kaida.co.kr/ko/statistics/NewRegistListAjax.do` programId=117&layId=NewBrandSummary&searchStart=YYYYMM&searchEnd=YYYYMM |
| 공공데이터포털 파일 | 없음 | 3건 200 | POST `/tcs/dss/selectFileDataDownload.do` → atchFileId → GET `/cmm/cmm/fileDownload.do` |
| 한국은행 ECOS | sample 키(10행) | 200 | `https://ecos.bok.or.kr/api/StatisticSearch/sample/json/kr/1/10/722Y001/M/202603/202612/0101000` |
| 서울 열린데이터 | sample 키(5행) | 200 | `http://openapi.seoul.go.kr:8088/sample/json/RealtimeCityAir/1/5/` |
| World Bank | 없음 | 200 | `https://api.worldbank.org/v2/country/KOR/indicator/NY.GDP.MKTP.CD?format=json` |
| OECD | 없음 | 200 | sdmx.oecd.org, `format=csvfilewithlabels` |
| Our World in Data | 없음 | 200 | `https://ourworldindata.org/grapher/electric-car-sales-share.csv?...` |
| Open-Meteo 날씨 | 없음 | 200 | archive-api.open-meteo.com |

막힌 곳:
- 키가 필요한 곳: KOSIS API, 기상청, 공공데이터포털 OpenAPI
- 로그인이 필요한 곳: MDIS
- 봇을 차단하는 곳: ev.or.kr

주의:
- 통계누리와 KAIDA 주소는 공식 API가 아니다. 출처에는 화면 주소를 적는다.
- 받은 원본 파일: C:\Users\user\AppData\Local\Temp\claude\s\221652794367\scratchpad\data_research

## 4. 한국 대기업 보고서 문체

1. **헤드메시지는 결론 한 문장으로, 2줄 이내로 쓴다.**
   - "현황", "다음과 같음"은 헤드메시지가 아니다.
2. **요청을 첫 줄에 쓴다.**
   - 예: "[승인 요청] ○○지점 2주 시범 운영, 검토 시간 14분→3분"
3. **끝맺음을 통일한다.**
   - 사실: 명사로 끝낸다(발생, 증가).
   - 분석: '~ㅁ'으로 끝낸다(나타남).
   - 건의: '필요·요청'으로 끝낸다.
   - 진행: '중·예정'으로 끝낸다.
   - 장표에는 '~다', '~습니다', '~사료됨'을 쓰지 않는다. 마침표도 찍지 않는다.
4. **모호한 말은 주체·숫자·기한으로 바꾼다.**
   - '상당한', '조속히'를 쓰지 않는다.
   - 번역투('~에 있어서', '~을 통하여')를 지운다.
5. **숫자를 정확히 쓴다.**
   - 분모를 함께 쓴다. 예: '120건 중 84건(70%)'
   - 비율의 차이는 %p로 쓴다.
   - 단위는 머리글에 한 번만 쓴다.
   - 날짜는 '2026. 12. 18.' 형식으로 쓴다.
6. **표 아래에 '자료:'와 '주:'를 단다.**
7. **대안은 2개 이상 두고 비교한다.**
8. **임원이 싫어하는 것**
   - 인사말이나 경과로 시작하기
   - 유보 표현
   - 7개가 넘는 나열
   - 장마다 다른 숫자
   - 대안이 하나뿐인 것

단계 7의 예시도 고친다. "서류 한 건 검토에 평균 14분이 걸립니다"를 "서류 1건 검토에 평균 14분 소요"로 바꾼다.

출처:
- https://brunch.co.kr/@mystalin/91
- https://brunch.co.kr/@note2026/68
- https://toolgom.com/guide/bullet-style-report/
- https://github.com/byungjunjang/slop-rewrite (개조식 보고서 가이드라인)
- https://hadacompany.com/insight/48
- https://www.yes24.com/Product/Goods/67473363 (백승권)
- https://m.yes24.com/Goods/Detail/82244616 (길영로)
