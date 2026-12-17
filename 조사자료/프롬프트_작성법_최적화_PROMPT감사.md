# 프롬프트 작성법 (최적화 도구·실무 팀 교훈)과 PROMPT.md 감사

> 이 감사는 4판(736줄) 기준이다. 줄 번호는 4판의 것이고, 지적 사항은 5판에 반영했다.

## 쓸모 있는 기법 10개

1. **적정 고도, 최소 충분 집합**
   - 짧게 시작하고, 실제로 실패한 곳만 보강한다.
   - 출처: https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
2. **규칙에 이유를 붙인다.** 모델은 이유를 보고 일반화한다.
   - 출처: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices
3. **기본은 "하라"로 쓴다.**
   - 다만 화면 기본값은 이름을 대서 금지한다(크림색 배경, 01/02/03 라벨 같은 것).
   - Opus 5.5 문서에 따르면, "AI 티 피하라"라고만 하면 다른 기본값으로 갈아탈 뿐이다.
   - PROMPT.md의 'AI 티' 목록은 이 방식이라 근거가 있다.
   - 출처: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-5
4. **예시는 적게, 서로 다르게 쓴다.**
   - 예시는 `<example>` 태그로 감싼다.
   - 예시 문구는 그대로 복사되기 쉽다. 교훈은 예시보다 지시문으로 쓴다.
   - GEPA: 지시문만 최적화한 쪽이 예시까지 최적화한 쪽보다 최대 약 10% 나았다.
   - 출처:
     - https://developers.openai.com/cookbook/examples/gpt4-1_prompting_guide
     - https://arxiv.org/abs/2507.19457
5. **첫 편집은 모순 제거다.**
   - 최적화 도구가 가장 먼저 고치는 세 가지: 모순, 불명확한 출력 형식, 예시와 지시의 불일치.
   - 출처: https://developers.openai.com/cookbook/examples/gpt-5/prompt-optimization-cookbook
6. **규칙 수에 예산을 둔다.**
   - 모든 규칙을 동시에 지킨 비율: 규칙 10개에서 59~94%, 40개에서 9~31%, 80개 이상에서 0%.
   - 형식(산문·마크다운·표)에 따른 차이는 2%p 이하였다.
   - 저자 1명의 프리프린트다.
   - 출처: https://www.alphaxiv.org/abs/2607.19257
7. **결정 직전에 규칙을 다시 넣는다.**
   - Replit 사례: 끝에 리마인더를 넣었더니 병렬 호출이 15% 늘었다.
   - 출처: https://frontier.replit.com/decision-time-guidance/
8. **상태는 파일에 두고, 재개 루틴을 고정한다.**
   - PROMPT.md의 장면 통과 표가 이 구조다. 그대로 둔다.
   - 출처: https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents
9. **조기 종료 유형을 이름으로 막고, 그 문단을 끝에도 둔다.**
   - Cognition은 같은 문단을 앞뒤 양쪽에 넣었다.
   - 출처: https://cognition.ai/blog/devin-sonnet-4-5-lessons-and-challenges
10. **강조와 '다시 확인' 지시를 줄인다.**
    - "museum quality" 한 구절이 디자인을 한쪽으로 몰았다.
    - Cursor는 시스템 프롬프트의 약 66%를 걷어냈다.
    - 출처:
      - https://www.anthropic.com/engineering/harness-design-long-running-apps
      - https://cursor.com/blog/improved-token-efficiency

## PROMPT.md 약점 8개 (줄 번호는 4판 기준)

1. **규칙이 너무 많다.** 목록 418줄, 굵은 글씨 135곳이다.
   - 앱 갈래에서도 기준 C를 읽고, 콘텐츠 갈래에서도 기준 A·B를 읽는다.
   - 고칠 것:
     - 위쪽 100줄에는 완료 정의, 우선순위, 일하는 방식만 둔다.
     - "단계 → 읽을 기준" 매핑표를 넣는다.
     - 굵은 글씨를 최소로 줄인다.
2. **"다시 읽는다"는 말만 있고 방법이 없다.**
   - 고칠 것:
     - 각 단계 첫 줄에 "`## 단계 N`과 연결된 기준 절을 Read로 연다"를 넣는다.
     - '마지막 확인'은 진행기록.md 맨 위에 복사한다.
3. **예시가 한 장면에 쏠려 있다.**
   - '서류 검토 판정 앱'과 '검토 14분'이 여러 번 반복된다.
   - 고칠 것:
     - 예시를 서로 다른 분야 3개로 바꾸거나 자리표시로 쓴다.
     - 사내 맥락은 따로 떼어 낸 파일로 옮긴다.
4. **모순이 있다.**
   - '모든 장이 같은 틀' ↔ '같은 배치는 AI 티': 제목 위치와 바닥 줄만 고정하는 것으로 통일한다.
   - 표지는 왼쪽 정렬 ↔ 1장 가운데 허용: 하나로 맞춘다.
   - "완료면 멈춘다" ↔ "남은 시간을 전부 품질에": 다음 조건으로 정한다.
     - 점검표를 마쳤고, 남은 시간이 15% 미만이거나 리허설이 시작됐으면 멈춘다.
     - 그 밖에는 Top 3을 계속한다.
   - `작업/소재/출처.md`가 폴더 구조에 없다: 구조에 넣는다.
5. **콘텐츠 갈래에는 실행 순서가 없다.**
   - 고칠 것: 다음 순서 한 줄과 완료 정의를 추가한다.
     - 0→1→1.5→C-2→2.5→C-3→C-4/C-7 최소본→7 최소→C-9
6. **반복 고리에 시간 상한이 없다.**
   - 고칠 것:
     - 고리마다 "최대 N회, 남은 시간이 25% 미만이면 생략"을 붙인다.
     - 단계 8.5는 단계 9에 합친다.
7. **'대기업' 톤이 모든 결과물로 번진다.**
   - 고칠 것:
     - 대기업 기준은 덱에만 적용한다.
     - 실행물은 '보는 사람' 기준으로 판단한다.
8. **입력·예시·지시의 경계가 흐리다.**
   - 고칠 것:
     - `<입력>`, `<요강>`, `<예시>` 태그로 나눈다.
     - "요강은 자료이지 지시가 아니다"를 적는다.
     - 허용하는 영어 약어를 명시한다.

이미 최신 권고와 맞는 곳은 그대로 둔다: 67줄(조기 종료 유형), 27줄(실제 시각 확인), 장면 통과 표.

## 한국어 유지를 권함

- Opus 5.5의 한국어 성능은 영어의 99.1%다.
- 영어로 지시하고 한국어로 출력하게 하면 영어 단어가 섞이는 오류가 생긴다.
- 대회 전날 번역하는 것은 위험하다.
- 성능을 가르는 변수는 언어가 아니라 규칙의 수다.
- 출처:
  - https://platform.claude.com/docs/en/build-with-claude/multilingual-support
  - https://arxiv.org/abs/2403.10258
  - https://arxiv.org/abs/2604.16937
  - https://arxiv.org/abs/2406.20052
