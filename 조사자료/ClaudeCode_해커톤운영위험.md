# Claude Code로 해커톤 할 때의 위험과 대책

## 위험 Top 6

1. **자동 요약되면 PROMPT.md 규칙이 사라진다 (가장 큰 위험).**
   - 대화로 읽어 들인 지시는 요약에 묻힌다. 폴더 맨 위의 CLAUDE.md는 요약 뒤에 다시 읽힌다.
   - 대책: CLAUDE.md를 두고, 요약 뒤에는 PROMPT.md와 진행기록을 다시 읽게 한다.
2. **한글이 다른 글자로 바뀐다.** 원인은 `\uXXXX` 변환 오류다(#83033).
   - 대책: CLAUDE.md에 영어로 한 줄 넣는다. "write Korean as literal UTF-8"
3. **자리를 비운 사이 멈춘다.**
   - 자동 모드는 3번 연속 또는 모두 20번 막히면 허락을 묻는다.
   - 대책:
     - 충전기를 꽂고 절전을 끈다.
     - 30~60분마다 파란 점이 떴는지 확인한다.
     - 시작 전에 `/usage`를 확인한다.
4. **대화 길이와 사용량이 빨리 늘어난다.**
   - 대책:
     - 스크린샷 검수는 하위 에이전트에게 맡긴다.
     - 조사 에이전트는 3~4개로 줄인다.
     - 웹 검색은 세션당 200회까지다.
5. **한글 경로 문제가 있다**(#40946).
   - 대책: VS Code는 `C:\dev\hackathon-kit`에서 연다.
6. **같은 수정을 계속 반복한다.**
   - 대책: Esc를 누른다. 두 번 고쳐도 안 되면 새 대화에서 다시 지시한다. git 커밋이 안전망이다.

## 세션 설정 권장

- 권한은 Auto로 둔다. Bypass는 쓰지 않는다.
- 모델은 Opus 5.5, effort는 xhigh로 둔다. 사용량이 모자라면 high로 낮춘다.
- 선택: `permissions.ask`에 `Bash(git push *)`를 넣는다.

## CLAUDE.md 초안 (조사 에이전트 제안)

```
# 해커톤 규칙 (요약돼도 유지)
- 주 지시서는 PROMPT.md. 시작할 때, 앞 대화의 요약이 보일 때, 재개할 때 PROMPT.md 전체와 hackathon/<이름>/진행기록.md를 다시 읽고 이어간다.
- 하위 에이전트는 PROMPT.md 흐름을 따르지 않고 받은 지시만 한다.
- Always write Korean (and other non-ASCII) strings in tool-call parameters as literal UTF-8; never as \uXXXX unicode escapes.
- 실데이터·외부 전송(git push, 업로드, 메일)이 필요하면 멈추고 묻는다.

## Compact Instructions
요약에 반드시 남길 것: 작업 폴더 경로, 현재 단계, 사용자 결정(2.5 답) 원문, 마감 시각, 미통과 장면, 가짜로 둔 곳.
```

## PROMPT.md 추가 제안

- 진행기록은 커밋할 때마다, 그리고 30분마다 고친다.
- 앞 대화의 요약이 보이면 다음 순서로 다시 시작한다.
  1. PROMPT.md를 다시 읽는다.
  2. 진행기록과 git log를 본다.
  3. 남은 시간을 계산한다.
  4. 장면 1을 스크린샷으로 확인한다.
- 질문은 질문 도구 대신 번호 목록 글로 한다. VS Code에서 한글이 깨진다는 보고가 있다.
- 파일은 쓰기 도구로 만든다. PowerShell의 Set-Content는 한글을 cp949로 저장한다. python에서는 encoding="utf-8"을 쓴다.
- check에 `\u[0-9a-fA-F]{4}` 검색을 추가한다.

## 출처

- https://code.claude.com/docs/en/best-practices
- https://code.claude.com/docs/en/context-window
- https://code.claude.com/docs/en/permission-modes
- https://code.claude.com/docs/en/goal
- https://code.claude.com/docs/en/model-config
- https://code.claude.com/docs/en/vs-code-troubleshooting
- https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents
- https://github.com/anthropics/claude-code/issues/83033
- https://github.com/anthropics/claude-code/issues/88132
- https://github.com/anthropics/claude-code/issues/40946
- https://humaninference.substack.com/p/why-i-didnt-win-the-opus-47-hackathon
