# A. 학술 근거 조사 — "AI로 우리 팀 업무를 혁신하라"

- 조사일: 2026-12-17
- 대상 업무: 수입차 공식 딜러사 영업관리팀(지원금 신청 서류 검토·정산, 계약·출고 집계, 품의서, 실적 보고)
- 사용한 출처: OpenAlex API(초록), KCI 논문 화면(국문·영문 초록), BFI(시카고대) 워킹페이퍼 화면, 웹 검색 1회
- 검색·페이지 읽기 횟수: 20회(그중 OpenAlex 속도 제한 2회, SSRN 403 1회 실패 포함)

## 등급 표기

- 연구 설계 등급: [A] 메타분석·체계적 리뷰 / [B] 무작위·현장 실험 / [C] 학술지 관찰·설문·사례 / [D] 프리프린트·워킹페이퍼·학위논문·학회 초록
- **이번 조사에서는 모든 논문을 초록까지만 읽었다.** 그래서 등급 칸에 설계 등급과 함께 `E`(초록만 읽음)를 붙였다. 예: `B·E`
- 숫자는 모두 초록에 실제로 적힌 문장에서 옮겼다. 본문 표·부록 숫자는 확인하지 않았다.

## 저자 표기 주의

- OpenAlex에서 저자 필드를 받지 않았고 읽기 횟수가 다 차서, A1·A2·A3·A4·A6·A7·A9는 **저자명을 확인하지 못했다**. 기억으로 채우지 않고 "저자 미확인"으로 두었다. 발표 자료에 넣기 전에 DOI 링크를 열어 저자를 확인할 것.
- 저자를 페이지에서 직접 본 것: A5(BFI 화면), A8(초록 끝 저자 기여 문구), K1~K3(KCI 서지).

---

## 1. 사실 표

| 번호 | 논문(저자, 연도, 제목, 학술지) | 핵심 숫자와 단위 | 원문 인용 (+ 한국어 한 줄) | URL / DOI | 등급 | 대상·표본 | 조건·한계 | 질문 |
|---|---|---|---|---|---|---|---|---|
| A1 | 저자 미확인, 2023, "Experimental evidence on the productivity effects of generative artificial intelligence", *Science* | 소요 시간 **-40%**, 결과물 품질 **+18%** | "Our results show that ChatGPT substantially raised productivity: The average time taken decreased by 40% and output quality rose by 18%." → ChatGPT를 쓰게 하자 평균 작업 시간은 40% 줄고 품질은 18% 올랐다. / "Inequality between workers decreased" → 근로자 간 격차가 줄었다. | https://doi.org/10.1126/science.adh2586 | B·E | "453 college-educated professionals", 절반을 무작위로 ChatGPT에 노출 | 사전등록 **온라인** 실험, 직무별 중간 수준 글쓰기 과제(짧은 단발 과제). 실제 회사 업무 흐름이 아님 | 1 |
| A2 | 저자 미확인, 2025, "Generative AI at Work", *The Quarterly Journal of Economics* (같은 연구의 NBER w31161 판 합침) | 시간당 해결 건수 **+15%**(NBER 판은 14%). 최고 숙련자는 속도 소폭↑, **품질 소폭↓** | "Access to AI assistance increases worker productivity, as measured by issues resolved per hour, by 15% on average, with substantial heterogeneity across workers." → AI 보조로 시간당 해결 건수가 평균 15% 늘었고 사람마다 차이가 컸다. / "the most experienced and highest-skilled workers see small gains in speed and small declines in quality." → 가장 숙련된 사람은 속도는 조금 늘고 품질은 조금 떨어졌다. | https://doi.org/10.1093/qje/qjae044 (NBER: https://doi.org/10.3386/w31161) | C·E (준실험: 단계적 도입) | "5,172 customer-support agents"(NBER 판 5,179명) | 무작위 배정이 아니라 **단계적 도입(staggered introduction)** 비교. 고객지원(채팅) 한 회사 사례 | 1, 3 |
| A3 | 저자 미확인, 2026, "Navigating the Jagged Technological Frontier: Field Experimental Evidence of the Effects of Artificial Intelligence on Knowledge Worker Productivity and Quality", *Organization Science* | 과제 **+12.2%** 더 완료, **25.1%** 더 빠름, 품질 유의하게 향상. 단 AI 능력 밖 과제에서는 정답률 **19% 낮음** | "subjects using AI outperformed those not using AI, completing 12.2% more tasks and completing them 25.1% more quickly on average while also delivering solutions of significantly improved quality." → AI 사용자는 과제를 12.2% 더 많이, 25.1% 더 빨리 끝냈고 품질도 좋았다. / "for a complex managerial task selected to be outside the frontier, subjects using AI were 19% less likely to produce correct solutions compared with those without AI" → AI가 못 하는 복잡한 경영 과제에서는 AI 사용자가 정답을 낼 확률이 19% 낮았다. | https://doi.org/10.1287/orsc.2025.21838 | B·E | "The preregistered experiment involved 758 knowledge workers."(Boston Consulting Group 협업) | 컨설팅 과제를 연구진이 설계한 실험(실제 고객 업무 아님). GPT-4 기준 | 1, 3 |
| A4 | 저자 미확인, 2025, "Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity", arXiv 프리프린트 | AI 허용 시 완료 시간 **+19%**(더 느려짐). 본인 예상은 -24%, 사후 체감은 -20% | "Surprisingly, we find that allowing AI actually increases completion time by 19%--AI tooling slowed developers down." → AI를 쓰게 하니 오히려 완료 시간이 19% 늘었다. / "After completing the study, developers estimate that allowing AI reduced completion time by 20%." → 끝난 뒤 본인들은 20% 빨라졌다고 착각했다. | https://doi.org/10.48550/arxiv.2507.09089 | D·E (설계는 RCT) | "16 developers with moderate AI experience complete 246 tasks in mature projects on which they have an average of 5 years of prior experience." | 표본 16명. 소프트웨어 개발(사무 아님). 자기 프로젝트를 잘 아는 **숙련자** 대상이라는 점이 핵심 | 3 |
| A5 | Anders Humlum, Emilie Vestergaard, 2025, "Large Language Models, Small Labor Market Effects", BFI(시카고대) Working Paper | 소득·근로시간 효과 **0(정밀한 영)**, 2년 뒤 효과가 **2%를 넘는 것은 배제** | "Using difference-in-differences, we estimate precise null effects on earnings and recorded hours at both the worker and workplace levels, ruling out effects larger than 2% two years after." → 이중차분 결과 소득·근로시간에 효과가 없었고 2년 뒤 2%보다 큰 효과는 배제된다. / "These null results hold for intensive users, early adopters, workplaces with substantial investments, workers reporting large gains" → 많이 쓰는 사람, 일찍 쓴 사람, 크게 투자한 직장에서도 마찬가지였다. | https://bfi.uchicago.edu/working-paper/large-language-models-small-labor-market-effect/ (SSRN DOI: https://doi.org/10.2139/ssrn.5219933) | D·E (준실험: 이중차분) | 덴마크 대표 표본 설문 + 행정 노동 기록 연결 | 결과 지표가 **과제 생산성이 아니라 소득·근로시간**. 웹 검색에서 개정판(NBER w33777, 제목 변경)이 보였으나 열어 읽지 않음 | 3 |
| A6 | 저자 미확인, 2024, "When combinations of humans and AI are useful: A systematic review and meta-analysis", *Nature Human Behaviour* | 사람+AI 조합이 사람·AI 중 나은 쪽보다 **나쁨: Hedges' g = -0.23** (95% CI -0.39~-0.07). 판단 과제는 손실, 생성 과제는 이득 | "on average, human-AI combinations performed significantly worse than the best of humans or AI alone (Hedges' g = -0.23; 95% confidence interval, -0.39 to -0.07)." → 평균적으로 사람+AI 조합이 둘 중 잘하는 쪽 단독보다 나빴다. / "we found performance losses in tasks that involved making decisions and significantly greater gains in tasks that involved creating content." → 판단(결정) 과제에서는 손실, 콘텐츠 생성 과제에서는 이득. / "when humans outperformed AI alone, we found performance gains in the combination, but when AI outperformed humans alone, we found losses." → 사람이 AI보다 나을 땐 조합이 이득, AI가 더 나을 땐 손실. | https://doi.org/10.1038/s41562-024-02024-1 | A·E | "106 experimental studies reporting 370 effect sizes"(2020.1~2023.6 발표 논문) | 저자들이 출판 편향 가능성과 연구 설계 이질성을 한계로 밝힘. 생성형 AI 이전 연구 다수 포함 가능 | 2, 3 |
| A7 | 저자 미확인, 2026, "Human + AI in Accounting: Early Evidence from the Field", *Journal of Accounting Research* | 숫자 없음(초록). 20만 건+ 거래 기록, 회계사 277명, 중소기업 79곳 | "accountants selectively intervene when AI confidence scores are low, consistent with complementarity between professional expertise and AI." → 회계사는 AI 확신도가 낮을 때만 골라서 개입했다. / "while AI assistance improves classification accuracy on average, reliance on non‐consensus AI recommendations can increase the risk of error." → AI가 평균 분류 정확도는 높이지만, 통념과 다른 AI 추천을 그대로 따르면 오류 위험이 커진다. / "systematic reallocation of effort away from routine data entry toward business communication and quality assurance tasks" → 일이 단순 입력에서 소통·품질 확인으로 옮겨갔다. | https://doi.org/10.1111/1475-679x.70052 | C·E (+ 프레이밍된 현장 실험 일부) | "Using survey data from 277 professional accountants"; "AI‐enabled accounting platform serving 79 small‐ and medium‐sized enterprises, we analyze over 200,000 transaction‐level records" | 관찰 자료 중심(연관성). 생산성 증가 폭 숫자는 초록에 없음 | 2 |
| A8 | Cheonsu Jeong, Seongmin Sim, Hyoyoung Cho, Sungsu Kim, Byounggwan Shin, 2025, "E2E Process Automation Leveraging Generative AI and IDP-Based Automation Agent: A Case Study on Corporate Expense Processing", *Artificial Intelligence and Applications* | 지점 영수증 경비 처리 시간 **80% 이상 단축**, 오류율 감소·규정 준수율 향상(수치 없음) | "As a result of the application to Company S, a large Korean company, quantitative effects such as reducing the processing time of branch receipt expenses by more than 80%, reducing error rates, and improving compliance rates were confirmed" → 국내 대기업 S사에 적용해 지점 영수증 경비 처리 시간을 80% 넘게 줄이고 오류율도 줄었다. / 구조: "automatic recognition of proofs such as receipts through OCR/IDP, item classification based on policy database, intelligent judgment support for exceptional situations through GenAI (LLMs), and human final decision and system learning (human-in-the-loop)" → 영수증 OCR 인식 → 규정 DB 기준 분류 → 예외는 LLM이 판단 보조 → 사람이 최종 결정. | https://doi.org/10.47852/bonviewaia52026307 | C·E (단일 기업 사례) | 국내 대기업 S사 지점 경비 처리 | 단일 사례, 비교군 없음, 오류율 수치 미제시. 초록 끝에 "no new data were created or analyzed" 문구가 있어 수치 근거 확인 필요 | 2, 4 |
| A9 | 저자 미확인, 2026, "Beyond Logprobs: A Multi-Signal Confidence Engine for LLM-Based Document Field Extraction", arXiv 프리프린트 | 송장(55개 칸) 추출에서 **80% 자동 처리 시 정확도 99.1%**. 모델 자체 확신도만으로는 구분 실패 | "On DocILE (55-field invoices, 26% failure rate), it achieves 0.928 ROC AUC and reduces selective prediction risk by 70% over logprob-mean. At 80% coverage, accuracy reaches 99.1%, enabling a practical human-in-the-loop workflow." → 송장 데이터에서 80%만 자동 처리하고 나머지를 사람에게 넘기면 자동 처리분 정확도가 99.1%. / "Token-level log-probabilities, verbalized confidence, and multi-sample self-consistency all collapse toward all-positive behaviour at practical thresholds" → LLM이 스스로 말하는 확신도는 실용 기준에서 거의 다 "확실"로 쏠려 쓸모가 없었다. | https://doi.org/10.48550/arxiv.2606.24420 | D·E | 공개 벤치마크 DocILE(송장), CORD(영수증) | 현장 실험 아님(벤치마크). 동료 심사 전 | 2 |
| K1 | 이창근·김용미, 2026, 「생성형 AI의 업무 활용 실태와 생산성 인식: 한국 임금근로자를 중심으로」, 『한국경제포럼』 19(2), pp.1~28 | 주 1회 이상 사용 **56.3%**, 체감 근무시간 절감 **약 17.6%**. 문서 작성은 뚜렷, 아이디어 개발은 미미 | "전체 근로자의 56.3%가 생성형 AI를 주 1회 이상 사용하고" / "활용 근로자들은 근무시간의약 17.6%가 절감된다고 인식하며" / "문서 작성 등 구조화된 업무에서는 뚜렷하게 나타나는 반면 아이디어 개발 등 고차원적 업무에서는 미미하다" / "인과효과가 아닌 상관관계 수준의 증거임에 유의할 필요가 있다" | https://www.kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART003364812 / DOI 10.22841/kefdoi.2026.19.2.001 | C·E | "a survey of 2,992 wage workers in South Korea" | 자기보고 횡단면 설문(체감치). 사용 시간이 활용 역량과 결합될 때만 절감 폭이 유의하게 커짐 | 1, 4 |
| K2 | 박지선·조남욱, 2026, 「생성형 AI 도입이 지식 근로자의 업무 생산성에 미치는 영향에 관한 실증 연구」, 『한국경영공학회지』 31(2), pp.135~148 | 1,667명(사용 320 / 미사용 1,347), 90일 로그. **영업 직무가 생산 직무보다 생산성 향상 훨씬 큼**(초록에 % 없음) | "System log data from 1,667 employees (320 Copilot users, 1,347 non-users) at a Korean mid-sized manufacturing company were analyzed over 90 days." → 국내 중견 제조사 1,667명의 90일 MS365 로그를 분석했다. / "sales-oriented roles demonstrated substantially higher productivity gains than production-oriented roles." → 영업 직무가 생산 직무보다 생산성 향상이 훨씬 컸다. / "Productivity gains are concentrated in roles with high natural-language task exposure and among intensive users" → 글·말 업무가 많은 직무와 많이 쓰는 사람에게 효과가 몰렸다. | https://www.kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART003352314 / DOI 10.35373/KMES.31.2.9 | C·E (이중차분 포함 관찰) | 국내 중견 제조사 직원, MS365 Copilot | 생산성 지표가 **활동량(소통·문서 공유)** 로그. 사용자 자기선택 가능성 | 1, 4 |
| K3 | 정동균·이종화·이현규, 2021, 「머신러닝을 이용한 국내 수입 자동차 구매 해약 예측 모델 연구: H 수입차 딜러사 대상으로」, 『정보시스템연구』 30(2), pp.105~126 | 계약·해약·판매 기록 **29,073건**(2015~2020) | "This study extracts 29,073 contracts, cancellations, and sales data from 2015 to 2020 accumulated in the sales support system(SFA) for imported car dealers" → 수입차 딜러사 SFA의 2015~2020년 계약·해약·판매 29,073건을 썼다. / "This study confirmed that cancellation prediction is possible by applying car purchase contract information to machine learning models." → 계약 정보로 해약 예측이 가능함을 확인했다. | https://www.kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART002736482 (DOI 표기 없음) | C·E | 국내 H 수입차 딜러사 1곳 | 예측 정확도 숫자는 초록에 없음. 생성형 AI 이전(머신러닝) 연구 | 4 |

---

## 2. 결론별 묶음

### 결론 ① 문서·글쓰기·정형 업무에서는 시간이 크게 줄고 품질도 오른다 (질문 1)

- **A1**(온라인 무작위 실험): 시간 -40%, 품질 +18%.
- **A3**(BCG 컨설턴트 758명 실험): AI가 잘하는 과제에서 12.2% 더 많이, 25.1% 더 빨리, 품질도 향상.
- **A2**(고객지원 5,172명, 준실험): 시간당 해결 건수 +15%.
- **K1**(국내 임금근로자 2,992명 설문): 체감 근무시간 절감 약 17.6%, **문서 작성 같은 구조화 업무에서 뚜렷**.
- **K2**(국내 중견 제조사 로그): **영업 직무**가 생산 직무보다 효과가 훨씬 큼.
- 대비: A1·A3은 연구진이 만든 과제라 효과가 크게 나오고(-40%, -25%), 실제 회사 데이터(A2 +15%), 국내 체감 설문(K1 17.6%)은 더 작다. **발표에서는 "실험실 40%, 현장 15% 안팎"처럼 범위로 말하는 편이 안전하다.**

### 결론 ② 숙련자에게는 효과가 작거나 오히려 나빠질 수 있다 (질문 3)

- **A2**: 가장 숙련된 상담원은 속도 소폭↑, **품질 소폭↓**. 효과는 신입·저숙련자에게 몰림.
- **A4**: 자기 프로젝트를 5년 안 숙련 개발자 16명은 AI를 쓰자 **19% 더 느려짐**. 그런데 본인들은 20% 빨라졌다고 느낌(체감과 실제가 반대).
- **A3**: AI 능력 밖의 복잡한 과제에서는 AI 사용자가 정답률 **19% 낮음**.
- 시사점: 신입 담당자의 서류 검토 보조로는 효과가 크고, 숙련자에게는 "체감 효율 ≠ 실제 효율"일 수 있으니 **시간을 실제로 재서** 보여줘야 한다.

### 결론 ③ 판단(판정) 업무에 사람+AI를 붙이면 자동으로 좋아지지 않는다 — 역할 나누기가 관건 (질문 2)

- **A6**(메타분석 106편): 평균적으로 사람+AI 조합은 둘 중 잘하는 쪽보다 **나쁨(g = -0.23)**. 특히 **판단 과제에서 손실**, 생성 과제에서 이득. AI가 사람보다 나은 과제에서 사람이 끼면 손실.
- **A7**(회계 현장): 회계사가 **AI 확신도가 낮을 때만 골라 개입**하는 방식이 관찰됨(보완 관계). 다만 통념과 다른 AI 추천을 그대로 따르면 오류 위험↑.
- **A9**(송장 추출 벤치마크): 자동 처리 비율을 80%로 제한하면 그 부분 정확도 99.1%. 그러나 **LLM이 스스로 말하는 확신도는 쓸모없었고**, 별도 신호(두 번 읽기 불일치, OCR 품질 등)를 합쳐야 했음.
- **A8**(국내 S사 경비): OCR → 규정 DB 분류 → 예외만 LLM 보조 → 사람 최종 결정 구조로 처리 시간 80%+ 단축(단일 사례).
- 시사점: 지원금 서류 검토는 "판단 과제"다. **"AI가 다 보고 사람이 다시 다 본다"는 A6의 손실 구조에 가깝고, "규칙으로 확실한 건 자동 통과, 애매한 것만 사람"(A7·A8·A9)이 근거에 맞는 설계**다. 이때 확신도는 LLM 자기 응답이 아니라 규칙 대조 결과(서류 유무·칸 일치)로 정해야 한다(A9).

### 결론 ④ 개인 과제 효과가 회사 단위 성과로 바로 이어지지 않는다 (질문 3)

- **A5**(덴마크 대표 표본·행정 기록): 챗봇 도입 후 소득·근로시간 효과가 사실상 0, 2년 뒤에도 2% 넘는 효과 배제. 많이 쓰는 사람, 크게 투자한 직장에서도 같음.
- **K1**: 사용 시간만 늘어서는 안 되고 **활용 역량과 결합될 때만** 절감이 커짐.
- 대비: 결론 ①의 과제 단위 30~40% 효과와 A5의 노동시장 단위 0 효과는 측정 대상이 다르다(과제 시간 vs 소득·근로시간). 절약된 시간을 어디에 쓰는지 업무 재설계가 없으면 성과로 안 잡힌다는 해석이 가능(해석은 조사자 의견).

### 결론 ⑤ 국내 딜러 업무 자체를 다룬 연구는 드물다 (질문 4)

- **K3**: 수입차 딜러사 SFA 29,073건으로 해약 예측(머신러닝) — 딜러 데이터가 분석에 쓸 만하다는 근거는 되지만, 영업관리(서류 검토·정산) 자동화 연구는 못 찾음.

---

## 3. 뺀 논문과 이유 (모두 초록 이상 읽음)

| 논문 | 뺀 이유 |
|---|---|
| "Generative AI at Work", NBER w31161 (2023) | A2의 워킹페이퍼판. 하나로 합침(14%, 5,179명) |
| "The Effects of Generative AI on High-Skilled Work: Evidence from Three Field Experiments with Software Developers", *Management Science* 2026 (완료 과제 +26.08%, 개발자 4,867명) | 좋은 RCT지만 소프트웨어 개발이라 사무 업무와 거리. 12편 상한 때문에 예비로 둠 |
| "The Productivity Effects of Generative AI: Evidence from a Field Experiment with GitHub Copilot" (2024 미리보기) | 위 Management Science 논문의 초기판 |
| "The Impact of AI on Developer Productivity: Evidence from GitHub Copilot", arXiv 2023 (55.8% 빠름) | 실험실 단일 코딩 과제, 사무 업무와 거리 |
| "AI and jobs. A review of theory, estimates, and evidence", arXiv 2025 ("20 to 60 percent in controlled RCTs, and 15 to 30 percent in field experiments") | 프리프린트 리뷰, 원 연구와 중복. **발표용 요약 숫자로는 쓸 만하니 예비** |
| "Generative AI without guardrails can harm learning", *PNAS* 2025 | 고등학생 수학 학습, 업무 아님 |
| "Towards Intelligent Virtual Clerks: AI-Driven Automation for Clinical Data Entry in Dialysis Care", *Technologies* 2025 (기록당 85.2초→42.1초) | 의료 기록, 보고서 65건 소표본. Q2 예비 |
| "Beyond Accuracy: Understanding Model Confidence in Key Information Extraction with Conformal Prediction", *IJDAR* 2026 (98.3% 포함, 70% 고확신) | A9와 내용 겹침. Q2 예비(동료심사판이라 A9 대체 가능) |
| 이정구·민대환·유종광, 2022, 「중소기업의 RPA 도입 효과에 관한 의사결정자와 실무자 간의 인식 비교」, 『e-비즈니스연구』 23(5) (의사결정자 84명, 실무자 197명) | 인식 차이 설문, 효과 숫자 없음. 12편 상한으로 예비 |
| 심선영, 2024, 「일하는 방식의 디지털 혁신을 위한 RPA 기반 행정업무 자동화 사례 분석」, 『한국 사회과학연구』 43(2) | 공공기관 사례 3건 소개, 초록에 효과 숫자 없음 |
| "E2E…" 외 OpenAlex Q2 검색의 개념·리뷰 글(Human-in-the-Loop Control Patterns 등) | 실증 자료 없는 개념 글 또는 저명도 낮은 학술지 |
| "When combinations…" 외 자동화 편향 체계적 리뷰(의료·교육) | 의료·교육 영역, 사무 업무와 거리 |
| "The Value, Benefits, and Concerns of Generative AI-Powered Assistance in Writing", CHI 2024 | 초록에 숫자 없음 |

## 4. 못 찾은 것

- **백오피스 서류 검토에서 "AI 판정 + 예외만 사람" 구조의 현장 오류율 숫자**: 현장 실험·관찰로 오류율을 숫자로 낸 논문은 못 찾음. 있는 것은 벤치마크(A9)와 단일 기업 사례(A8, 오류율 수치 없음)뿐.
- **KCI: 자동차 딜러 영업관리(프로모션 지원금 정산, 출고 집계) 자동화·AI 연구**: 못 찾음. 딜러 관련 KCI는 해약 예측(K3), 마케팅 소구점, AS 인센티브 연구뿐.
- **KCI: 생성형 AI 업무 효과의 무작위 실험**: 못 찾음(K1 설문, K2 로그 관찰뿐).
- "No Great Equalizer: Experimental Evidence on Productivity Effects of Generative AI Use in the UK Labor Market"(SSRN 2023): OpenAlex에 초록이 없어 읽지 못함.
- A5 개정판(NBER w33777 "Still Waters, Rapid Currents…"): 검색 결과 제목만 봄, 열어 읽지 않음.
- 저자명: A1·A2·A3·A4·A6·A7·A9 미확인(위 "저자 표기 주의" 참조).

## 5. 더 파 볼 질문

1. 우리 지원금 서류에서 "규칙 대조로 확실히 통과/보완"이 나오는 비율과 그 정확도는 얼마인가? → 지난 달 건으로 A9처럼 "자동 처리 비율 vs 정확도"를 직접 재 보면 논문보다 강한 근거가 된다.
2. 검토는 A6이 말한 "판단 과제"다. 사람이 AI 판정을 그냥 승인만 하는(도장만 찍는) 문제를 어떻게 막을 것인가? → A7의 "통념과 다른 추천 따를 때 오류↑"를 화면 설계(근거 칸 같이 보여주기)로 다룰 수 있는지.
3. 신입(본인)과 숙련 담당자의 시간 절감 폭이 다른가? → A2·A4가 말한 숙련도 차이를 팀 안에서 실제 시간으로 재 볼 수 있는지.
