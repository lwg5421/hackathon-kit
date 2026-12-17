# 잘 짜인 프롬프트 파일 8개와 PROMPT.md 개선안 10개

## 파일 8개와 가져올 기법

1. **superpowers verification-before-completion**
   - https://github.com/obra/superpowers/blob/main/skills/verification-before-completion/SKILL.md
   - 기법: 모델이 대는 핑계를 '생각 | 실제' 표로 미리 막는다. '주장 | 필요한 증거' 표도 쓴다.
2. **superpowers brainstorming**
   - https://github.com/obra/superpowers/blob/main/skills/brainstorming/SKILL.md
   - 기법: 질문을 세 더미로 나눈다(이미 답이 있음 / 내가 정함 / 사용자만 앎). 마지막 더미만 묻는다.
3. **superpowers code-reviewer**
   - https://github.com/obra/superpowers/blob/main/skills/requesting-code-review/code-reviewer.md
   - 기법:
     - 판단을 보류한 것도 따로 적게 한다.
     - 문제는 치명, 중요, 사소로 나눈다.
     - 잘된 점을 먼저 쓴다.
4. **anthropics doc-coauthoring**
   - https://github.com/anthropics/skills/blob/main/skills/doc-coauthoring/SKILL.md
   - 기법: 독자 시험. 맥락 없는 새 에이전트에게 문서만 주고 질문에 답하게 한다.
5. **Anthropic 메타프롬프트**
   - https://github.com/anthropics/claude-cookbooks/blob/main/misc/metaprompt.ipynb
   - 기법:
     - 근거를 먼저 쓰고 점수는 나중에 매긴다.
     - 긴 입력은 지시보다 앞에 둔다.
6. **Claude 프롬프트 모범 사례**
   - https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices
   - 기법:
     - 경쟁 가설을 세우고 확신도를 기록한다.
     - 규칙마다 이유를 붙인다.
   - Opus 5 주의: "심각한 것만 보고하라"고 하면 덜 보고한다. 전부 보고하게 하고, 거르기는 따로 한다.
7. **OpenAI GPT-5 프롬프팅 가이드**
   - https://github.com/openai/openai-cookbook/blob/main/examples/gpt-5/gpt-5_prompting_guide.ipynb
   - 기법: 조사를 멈추는 조건을 정한다. 결과가 약 70% 한쪽으로 모이면 멈춘다.
   - 가장 흔한 실패는 지시끼리 모순되는 것이다.
8. **fabric analyze_paper**
   - https://github.com/danielmiessler/fabric/blob/main/data/patterns/analyze_paper/system.md
   - 기법: 감점 규칙을 명시한다. 예: "주장이 셀수록 증거도 강해야 한다."

그 밖에 참고한 것:
- Google 백서(Boonstra 2025): 금지보다 지시가 낫다. step-back 질문이 쓸 만하다.
- ToT: 후보를 '확실/아마/불가'로 가지치기한다.
- awesome-chatgpt-prompts: 대부분 역할극이다. 'PRD Mastermind'만 볼 만하다.

## PROMPT.md 개선안 10개

1. **단계 2**: 근거 한 줄을 먼저 쓰고 점수는 그 뒤에 매긴다.
   - 5점: 사실 숫자가 있고, 데모 화면에 보인다.
   - 3점: '(가정)' 숫자에 기댄다.
   - 1점: 근거가 없다.
   - 단계 8도 같은 순서로 채점한다.
2. **단계 2 앞**: 수상작에 공통으로 있는 원리 3~5개를 먼저 쓴다. 아이디어마다 '시간 안에 데모 가능'을 확실/아마/불가로 표시하고, 불가는 뺀다.
3. **단계 2.5**: 질문 후보를 세 더미로 나눈다.
   - 이미 답이 있는 것: 묻지 않는다.
   - 내가 정해도 되는 것: 추천값으로 정하고 '내가 정한 것' 목록으로 보여 준다.
   - 사용자만 아는 것: 이것만 묻는다.
4. **단계 1.5**: '왜 문제가 생기나'에 대한 경쟁 가설을 2~3개 세우고 확신도를 계속 고친다. 반대 증거 검색을 한 번은 한다.
5. **일하는 방식**: 핑계 표를 넣는다.

   | 이런 생각이 들면 | 실제로는 |
   |---|---|
   | 시간이 없으니 스크린샷은 건너뛰자 | 찍지 않은 장면은 '미통과'다 |
   | 하위 에이전트가 성공이라고 했다 | 파일과 화면을 직접 다시 본다 |
   | 이 숫자는 대충 맞을 것이다 | 사실 표에 없으면 '(가정)'이다 |
   | 기준을 조금 바꾸면 통과다 | 기준을 고쳐서 통과시키지 않는다 |
   | 데모에 안 나오는 버튼이니 괜찮다 | 화면에 보이면 동작해야 한다 |

6. **단계 8 지시**
   - 문제를 거르지 말고 전부 보고하게 한다.
   - 문제마다 치명/중요/사소를 붙인다.
   - 판단을 보류한 것은 따로 적는다.
   - 잘된 점 2개를 먼저 쓴다.
7. **단계 8 끝: 덱 독자 시험**
   - 기획서 PDF만 주고 다섯 가지에 답하게 한다.
     - 무엇을 승인해 달라는가
     - 누가 어떤 불편을 겪나
     - 효과 숫자와 근거
     - 첫 시범은 어디서 얼마 동안
     - 가장 큰 위험
   - 답이 틀리면 그 장의 제목부터 고친다.
8. **기준 B**: 금지 항목마다 '대신 할 것'을 짝지어 둔다.
   - 아이콘 카드 3칸 → 비교표
   - 숫자 타일 여러 개 → 큰 숫자 하나와 근거
   - 그라데이션 → 단색
   - 상투어 → 누가, 몇 분, 몇 건으로 바꾼 문장
9. **기준 E**: 주장이 클수록 근거도 강해야 한다.
   - 큰 효과에는 산식, 기준값 출처, 측정 방법을 같은 장에 둔다.
   - '무엇을 재면 틀렸다고 알 수 있나'를 한 줄로 쓴다.
10. **모순 2곳 정리**
    - 경로 모순: 단계 9와 기준 D의 `작업/소재/출처.md`가 단계 0의 폴더 구조에 없다.
    - 설계 파일 모순: 단계 8은 리뷰어에게 `설계.md`를 주지 말라는데, 기준표가 그 안에 있다.
    - 고칠 것:
      - 단계 0 폴더 구조에 `소재/출처.md`와 `기준표.md`를 더한다. 기준표.md는 리뷰어에게 주는 유일한 설계 파일이다.
      - 단계 9와 기준 D의 경로를 `소재/출처.md`로 통일한다.

참고: Opus 5 안내서는 "다시 확인하라" 같은 일반적인 재확인 지시가 과잉 검증을 부른다고 경고한다. PROMPT.md의 확인은 명령과 스크린샷에 묶여 있으므로 그대로 둔다.
