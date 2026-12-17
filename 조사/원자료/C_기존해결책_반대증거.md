# C. 기존 해결책 · 반대 증거 (원자료)

- 조사일: 2026-12-17
- 범위: 딜러 백오피스·서류 대조 AI(기존 해결책), 기업 AI 도입 실패·LLM 숫자 오류·사내 도구 방치(반대 증거)
- 쓴 횟수: 검색과 페이지 읽기 합쳐 22회(한도 22회). 이 문서의 출처는 **실제로 열어서 내용을 받은 페이지만** 쓴다.
- 확인 수준 표기
  - **확인**: 열어 본 페이지에 원문 문장이 있음
  - **확인(회사 주장)**: 원문은 있으나 판매 회사가 자기 제품에 대해 한 말
  - **확인(보도)**: 언론 기사로 확인. 원보고서는 직접 열지 못함
  - **확인(요약)**: 페이지는 열었으나 읽기 도구가 문장을 요약해서 넘겨 원문 문장을 그대로 확보하지 못함

---

## 1. 사실 표

| 번호 | 내용 | 숫자 | 원문 인용 (영문이면 한국어 한 줄) | URL | 날짜 | 확인 수준 |
|---|---|---|---|---|---|---|
| C1 | Tekion Deal Guard AI: 딜 서류 제출 전 누락 서류·체크리스트 미완료·규정 문제를 잡아 줌 | 없음 | "Helps F&I teams catch missing documents, incomplete checklist items, and potential compliance issues before submission," / "reducing funding delays and improving consistency in the deal workflow." → F&I(금융·보험) 팀이 제출 전에 빠진 서류, 미완료 체크리스트, 규정 위반 가능성을 잡도록 돕는다. | https://tekion.com/blog/tekion-unveils-new-ai-agents-and-t1-pro-its-ai-interface-and-agent-orchestrator | 2026-06-16 | 확인(회사 주장) |
| C2 | Tekion Accounts Payable AI: 매입 송장 처리(칸 읽기·계정 추천·발주서 대조·불일치 표시·결재 경로) | 없음 | "Automates invoice processing by capturing key details, recommending coding, matching purchase orders," / "flagging discrepancies, and routing approvals based on dealership rules." → 송장의 핵심 칸을 읽고, 계정을 추천하고, 발주서와 대조하고, 불일치를 표시하고, 딜러 규칙대로 결재를 보낸다. | 위 C1과 같은 URL | 2026-06-16 | 확인(회사 주장) |
| C3 | Tekion AP AI: 확신이 낮은 칸은 사람 검토로 넘김 | 50개 이상 칸 종류 | "Extracts 50+ invoice field types and auto-populates high-confidence fields. Low-confidence fields are flagged for review." → 송장 칸 50종 이상을 읽어 확신 높은 칸만 자동 입력하고, 확신 낮은 칸은 검토 표시를 붙인다. | https://tekion.com/accounting-ai | 페이지 날짜 표기 없음(2026-12-17 열람) | 확인(회사 주장) |
| C4 | Tekion AP AI 처리 속도 | 10초 | "Invoices can be posted in as little as 10 seconds of being received." → 송장 수신 후 빠르면 10초 안에 전기된다. | https://tekion.com/accounting-ai | 같음 | 확인(회사 주장) |
| C5 | Tekion 화면 속 숫자는 예시 화면 숫자 | 98% 등 | 이미지 대체 텍스트에만 "98% auto-sorted", "98% confidence", "12 intake, 8 AI coding, 4 approved, 223 posted"가 있음 → 성능 측정치가 아니라 **제품 화면 예시 숫자**. 성능 근거로 쓰면 안 됨. | https://tekion.com/accounting-ai | 같음 | 확인 |
| C6 | Tekion 회계 AI 페이지에 OEM 인센티브·리베이트·제조사 미수금 언급 없음 | 없음 | 읽기 결과: OEM incentives, rebates, factory receivables 관련 문구 **없음**("OEMs"는 메뉴 링크에만 있음). C1 블로그에도 인센티브·리베이트 언급 없음. | https://tekion.com/accounting-ai , C1 URL | 같음 | 확인(해당 두 페이지 안에서의 부재) |
| C7 | 삼성SDS Brity Automation 경비 처리 사례: 자동화 전 부담 | 월 약 1,450건, 월평균 24시간 이상 | "매달 약 1,450건에 이르는 영수증 검토 작업에 월평균 24시간 이상이 소요되고 있었는데" | https://www.samsungsds.com/kr/insights/ai-driven-business-automation.html | 2025-05-23 (작성자 김정현) | 확인(회사 발표 사례) |
| C8 | 삼성SDS: 단순 RPA로는 부족하다는 입장 | 없음 | "기업의 자동화가 다음 단계로 도약하기 위해 필요한 것은 단순한 RPA가 아닙니다." | 위 C7과 같음 | 2025-05-23 | 확인(회사 주장) |
| C9 | 삼성SDS: LLM 제안은 참고, 최종 결정은 사람 | 없음 | "이 제안은 어디까지나 참고용이며, 최종 결정은 사람이 내리게 됩니다." | 위 C7과 같음 | 2025-05-23 | 확인(회사 주장) |
| C10 | 삼성SDS: 사람 판단이 다음 건부터 자동 처리로 쌓임 | "수백 건" | "사람이 판단한 내용은 다음 건부터 자동으로 처리됩니다." / "즉, 사람이 개입한 순간은 단 한 번뿐이지만, 그 판단은 수백 건의 자동화를 가능하게 합니다." | 위 C7과 같음 | 2025-05-23 | 확인(회사 주장, 도입 후 측정치 없음) |
| C11 | MIT NANDA 보고서: 생성형 AI에 큰돈을 썼지만 95% 조직이 사업 성과 없음 | 300~400억 달러, 95% | "despite $30-40 billion in enterprise spending on generative AI, 95% of organizations are seeing no business return." → 기업이 생성형 AI에 300~400억 달러를 썼지만 95% 조직이 사업상 수익을 보지 못한다. | https://virtualizationreview.com/Articles/2025/08/19/MIT-Report-Finds-Most-AI-Business-Investments-Fail-Reveals-GenAI-Divide.aspx | 2025-08-19 (David Ramel) | 확인(보도) |
| C12 | MIT: 실제 운영까지 가는 비율 | 5%, 60%→20%→5% | "only 5% of custom enterprise AI tools reach production." / "60% of organizations evaluated enterprise-grade systems," "but only 20% reached pilot stage and just 5% reached production." → 맞춤형 사내 AI 도구 중 실제 운영까지 가는 것은 5%뿐. 검토 60%, 시범 20%, 운영 5%. | 위 C11과 같음 | 2025-08-19 | 확인(보도) |
| C13 | MIT 보고서 조사 방법(숫자의 무게를 따질 때 필요) | 300건+, 인터뷰 52, 설문 153 | "Researchers performed a systematic review of more than 300 publicly disclosed AI initiatives," "held 52 structured interviews with representatives from organizations across industries," "gathered 153 survey responses from senior leaders at four major conferences." → 공개 사례 300여 건 검토, 인터뷰 52건, 설문 153건. **표본이 작아 "95%"를 일반 법칙처럼 쓰기는 어렵다.** | 위 C11과 같음 | 2025-08-19 | 확인(보도) |
| C14 | MIT: 실패 원인은 '학습하지 못함' | 없음 | "Most GenAI systems do not retain feedback, adapt to context, or improve over time." / "attributes it to brittle workflows, weak contextual learning, and misalignment with day-to-day operations." → 대부분의 생성형 AI 시스템이 피드백을 기억하지 못하고, 상황에 맞추지 못하고, 나아지지 않는다. 깨지기 쉬운 업무 흐름과 일상 업무와의 어긋남이 원인. | 위 C11과 같음 | 2025-08-19 | 확인(보도) |
| C15 | MIT: 공식 도구보다 개인 AI를 더 씀(사내 도구가 안 쓰이는 이유 관련) | 40% vs 90% 이상 | "only 40% of companies say they purchased an official LLM subscription," "yet workers from over 90% of the companies reported regular use of personal AI tools for work." / "but reject them for mission-critical work due to lack of memory and persistence." → 공식 LLM 구독을 산 회사는 40%인데, 90% 넘는 회사의 직원이 개인 AI를 업무에 쓴다. 중요한 일에는 기억·지속성이 없어 거부한다. | 위 C11과 같음 | 2025-08-19 | 확인(보도) |
| C16 | S&P Global: AI 과제 대부분을 접은 회사 비율 급증 | 42%(전년 17%) | "The share of companies abandoning most of their AI initiatives jumped to 42%, up from 17% last year" → AI 과제 대부분을 포기한 회사 비율이 전년 17%에서 42%로 뛰었다. | https://www.ciodive.com/news/AI-project-fail-data-SPGlobal/742590/ | 2025-03-14 (Lindsey Wilkinson) | 확인(보도) |
| C17 | S&P Global: 시범(PoC)의 46%를 운영 전에 폐기 | 46%, 응답자 1,000명+ | "The average organization scrapped 46% of AI proof-of-concepts before they reached production." / "The findings are based on a survey of more than 1,000 respondents in North America and Europe." → 평균적인 조직이 AI 시범의 46%를 운영 전에 버렸다. 북미·유럽 1,000명 넘는 응답 기반. | 위 C16과 같음 | 2025-03-14 | 확인(보도) |
| C18 | S&P Global: 주된 장애물 | 없음(기사에 % 없음) | "Companies cited cost, data privacy and security risks as the top obstacles, S&P found." → 비용, 데이터 개인정보, 보안 위험이 최대 장애물. | 위 C16과 같음 | 2025-03-14 | 확인(보도) |
| C19 | 금융 표에서 LLM 환각·숫자 오류가 문제라는 연구 | 초록에 수치 없음 | "Hallucination remains a critical challenge for deploying Large Language Models (LLMs) in finance." / "Accurate extraction and precise calculation from tabular data are essential for reliable financial analysis" / "even minor numerical errors can undermine decision-making and regulatory compliance" → 금융에서 LLM 환각은 여전히 큰 문제이고, 작은 숫자 오류도 의사결정과 규정 준수를 무너뜨릴 수 있다. | https://arxiv.org/abs/2508.05201 (FAITH) | 2025-08-07 제출, 2025-10-24 수정 | 확인(초록만) |
| C20 | 시 정부 송장 검토 시제품: 흔한 금액끼리 잘못 짝지어지는 문제 발생 → 금액 + 키워드 1개 이상 일치로 규칙 변경, 사람이 직접 연결 가능 | 협력기관 200곳+, 분기 약 100건, 기관당 30~800쪽+ | "manages contracts with more than 200 nonprofit partners" / "requiring staff to manually verify roughly 100 projects each quarter" / "ranging from 30 to over 800 pages per organization" / "preserving human oversight of the reconciliation process." (오매칭 문장은 읽기 도구 요약: 초기 시험에서 흔한 금액으로 잘못 매칭돼 키워드 조건을 추가함) | https://dxhub.calpoly.edu/?p=8247 | 페이지 날짜 표기 없음 | 확인 / 오매칭 부분은 확인(요약) |
| C21 | UiPath AgentHack 제출작(송장-발주서 대조 앱): 전후 시간 | 건당 5~10분 → 1분 미만, 하루 100건, 주 30시간+ 절감 | "5–10 minutes per document" / "under 1 minute" / "100 invoices per day" / "over 30 hours of work saved weekly" → 건당 5~10분이던 대조가 1분 미만으로, 하루 100건 기준 주 30시간 이상 절감. (계산상 앞뒤가 맞음. 단, 측정 근거는 적혀 있지 않은 **팀 주장**) | https://forum.uipath.com/t/no-more-manual-invoice-verifications-our-uipath-app-does-it-for-you/2878345 | 날짜 표기 확인 못 함 | 확인(제출팀 주장) |
| C22 | 버즈빌 첫 전사 AI 해커톤: 현업이 과제를 내고 AI로 구현 | 15팀·35명·12시간, 사용률 21%, 비용 최대 92.4% 절감 | "실무 현장에서 비효율을 가장 잘 아는 구성원들이 아이디어를 내고 이를 AI로 구현하는 구조" (숫자 문장은 읽기 도구가 요약해 원문 그대로 확보 못 함: 15개 팀 35명 12시간, 개발 서버 하루 평균 사용률 21%, 서버 비용 최대 92.4% 절감 제시) | https://www.tech42.co.kr/?p=116784 | 2026-04-20 | 확인(요약) |

---

## 2. 기존 해결책 표

| 이름 | 무엇을 하나 | 한계 (사실로 확인된 것만) | URL |
|---|---|---|---|
| Tekion Deal Guard AI | F&I 딜 서류를 제출 전에 훑어 빠진 서류, 미완료 체크리스트, 규정 문제를 표시 (C1) | 공개 숫자(정확도·시간 절감·도입 딜러 수) 없음. 판매 프로모션 지원금(OEM 인센티브) 서류 언급 없음 (C1, C6) | https://tekion.com/blog/tekion-unveils-new-ai-agents-and-t1-pro-its-ai-interface-and-agent-orchestrator |
| Tekion Accounting AI / AP AI | 송장 칸 50종+ 읽기, 발주서 대조, 계정 추천, 규칙대로 결재 경로, 모든 단계 기록 (C2~C4) | 확신 낮은 칸은 사람 검토로 넘김(C3) = 완전 자동 아님. 페이지의 98% 등은 화면 예시 숫자(C5). OEM 인센티브·리베이트 언급 없음(C6). Tekion DMS 안에서 동작하는 제품 | https://tekion.com/accounting-ai |
| 삼성SDS Brity Automation (국내) | 영수증 이미지에서 품목·금액·날짜를 읽고(IDP), 허용/금지 목록 규칙으로 자동 분류, 목록에 없는 건만 LLM이 사내 규정을 보고 계정 제안, 사람이 확정한 판단은 다음 건부터 자동 처리 (C7~C10) | 범용 경비 처리 사례이며 딜러 프로모션 조건 대조 사례는 아님. 도입 후 정확도·시간 절감 수치가 글에 없음(기준선 1,450건/24시간만 있음). LLM 제안은 "참고용"이고 최종 결정은 사람(C9) | https://www.samsungsds.com/kr/insights/ai-driven-business-automation.html |
| Cal Poly DxHub × AWS, 샌프란시스코 송장 검토 시제품 | CSV 송장 항목과 PDF 증빙을 금액 + 키워드로 짝짓고, 항목을 누르면 PDF 속 해당 글자를 강조 표시, 사람이 수동으로 연결 가능 (C20) | 시제품(prototype). 성과 수치 없음. 흔한 금액끼리 잘못 짝지어지는 문제가 있었음(C20) | https://dxhub.calpoly.edu/?p=8247 |
| (참고) UiPath AgentHack 제출작 '송장 검증 앱' | 송장과 발주서(PO)를 대조해 "Correct"/"Need attention" 상태를 붙이고, 어느 칸이 안 맞는지 상세 화면으로 보여 줌 (C21) | 해커톤 제출물. 수상 표기 없음. 숫자는 팀 주장이고 측정 방법 미기재 | https://forum.uipath.com/t/no-more-manual-invoice-verifications-our-uipath-app-does-it-for-you/2878345 |

### 빈틈 (확인된 사실에서 나온 것만)
1. 열어 본 딜러용 AI(Tekion)는 **F&I 딜 서류 누락**과 **매입 송장**만 다루고, 열어 본 두 페이지에 **제조사·수입사 판매 프로모션 지원금(인센티브) 서류를 조건표와 대조**하는 기능은 없다 (C1, C6).
2. 확인한 해결책은 모두 **"AI가 읽고 표시 → 사람이 확정"** 구조다 (C3, C9, C20, C21). 완전 자동 판정을 내세우는 공개 사례는 찾지 못했다. 즉 경쟁 포인트는 "자동 승인"이 아니라 **"어느 칸이 왜 안 맞는지 빨리 보여 주기"**와 **"사람이 고친 판단이 쌓이기"**(C10)다.
3. 국내 범용 제품(삼성SDS)은 경비 영수증 중심이고 도입 후 수치를 공개하지 않았다(C7~C10). 국내 수입차 딜러의 프로모션 서류 대조를 다루는 공개 사례는 이번 조사에서 찾지 못했다(아래 '못 찾은 것' 참조, **없다는 증명은 아님**).

---

## 3. 반대 증거

### 3-1. 기업 생성형 AI 도입이 실패하거나 효과가 작다
- **C11~C13 MIT NANDA "GenAI Divide"(보도)**: 95% 조직이 사업상 수익 없음, 맞춤형 사내 도구의 5%만 운영 도달. 단, 근거는 공개 사례 300여 건 + 인터뷰 52 + 설문 153 → **표본이 작다**는 점도 같이 알아 둘 것. 원보고서 PDF는 열지 못했다.
- **C16~C18 S&P Global(보도)**: AI 과제 대부분을 접은 회사 42%(전년 17%), 시범의 46%를 운영 전 폐기. 응답 1,000명+, 북미·유럽.
- 해커톤 발표에 주는 뜻: "AI를 쓰면 좋아진다"는 말은 심사위원에게 이미 의심받는 말이다. **시범에서 끝나지 않을 이유**(우리 실제 서류, 우리 물량, 사람 확정 단계)를 보여 줘야 한다.

### 3-2. LLM이 서류·숫자 대조에서 틀린다
- **C19 FAITH(arXiv 초록)**: 금융 표에서 환각은 여전히 큰 문제이고 작은 숫자 오류도 의사결정·규정 준수를 무너뜨린다. 초록에 수치 결과는 없다(본문은 열지 않음; 학술 조사는 다른 담당).
- **C3 Tekion**: 판매사도 확신 낮은 칸은 사람에게 넘긴다고 스스로 밝힘 → 칸 읽기가 늘 맞지는 않는다는 뜻.
- **C20 DxHub**: 금액만으로 짝지으면 흔한 금액(예: 같은 액수 여러 건)에서 잘못 매칭됨 → 키워드 조건 추가.
- **C9 삼성SDS**: LLM 제안은 "참고용", 최종 결정은 사람.

### 3-3. 사내 AI 도구가 쓰이지 않고 버려지는 이유
- **C14 MIT**: 피드백을 기억하지 못하고 나아지지 않음, 깨지기 쉬운 흐름, 일상 업무와 어긋남.
- **C15 MIT**: 공식 구독은 40% 회사인데 개인 AI는 90%+ 회사의 직원이 씀. 중요한 일에는 "기억·지속성 부족"으로 거부.
- **C18 S&P**: 비용, 개인정보, 보안이 최대 장애물.

---

## 4. 못 찾은 것 (그리고 왜)

| 찾으려던 것 | 결과 |
|---|---|
| CDK Global, Reynolds and Reynolds, Cox Automotive(Dealertrack)의 딜 서류·인센티브 청구 AI 공식 자료 | 검색 결과에 CDK 관련 발표가 없었고, Cox 인센티브 관련 글은 결과 목록에만 보였을 뿐 열지 못함(횟수 한도). **사실로 쓰지 않음** |
| BMW의 딜러용 AI 도구 | 이번 횟수 안에서 검색하지 못함 |
| 딜러 인센티브 청구 자동화 전문 서비스의 숫자 | 검색 결과가 판매사 블로그(ustechautomations 등)뿐이고 열지 않음. 판매사 블로그 숫자는 독립 근거 아님 |
| 문서 AI(IDP) 정확도의 독립 벤치마크 | 찾지 못함. 송장 칸 읽기 정확도를 독립적으로 잰 공개 자료는 이번 범위에서 확인 못 함 |
| MIT NANDA 원보고서 PDF | 직접 열지 않음. The Register 기사는 유료 우회 주소로 넘어가 열지 못함 → Virtualization Review 보도로 대체 |
| "생산성 효과가 작다"는 대규모 조사(덴마크 근로자 대상 NBER 논문 등) | NBER 페이지가 403 차단. **인용하지 않음** |
| S&P 장애물별 %(38% 등) | 검색 요약에만 있었고 연 기사(CIO Dive)에는 % 없음 → 쓰지 않음 |
