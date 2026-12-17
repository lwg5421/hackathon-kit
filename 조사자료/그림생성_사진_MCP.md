# 그림 생성·사진 MCP 조사 (이 PC에서 시험함)

## 결론

- 이 PC에서 키 없이 그림이 실제로 만들어진 곳은 Hugging Face FLUX.1-schnell뿐이다.
  - 3장을 만든 뒤 무료 한도에 걸렸다.
  - 그림 안의 한글은 깨진다.
- 행사장에서는 같은 IP를 여러 사람이 쓴다. 무료 한도는 사실상 없다고 보고, 오늘 밤 계정과 키를 준비해야 한다.

## 순위

| 순위 | 이름 | 키 | 이 PC 결과 | 추천 |
|---|---|---|---|---|
| 1 | Canva 커넥터: 디자인 생성, AI 그림, PDF·PNG·PPTX·MP4 내보내기 | 무료 계정으로 로그인 | 로그인 안 됨 | ★★★ |
| 2 | mcp-image(shinpr, MIT) + Gemini | 유료 키. 이미지는 무료 티어 없음. 장당 $0.039~0.24 | 키 없어 시험 못 함 | ★★★ (한글 글자가 필요할 때) |
| 3 | fal 공식 MCP | 로그인 + 선불 크레딧 | 서버 200 | ★★☆ |
| 4 | Hugging Face MCP: FLUX, Z-Image | 무료 토큰, 하루 GPU 몇 분 | 3장 성공 후 한도 초과, 한글 깨짐 | ★★☆ |
| 5 | OpenAI gpt-image | 유료 + 조직 인증 | 시험 못 함 | ★ |
| 6 | Pollinations | 이제 키 필요 | 11번 모두 실패 | ✗ |
| 7 | Replicate | 유료 | 401 | ★ |
| 8 | 위키미디어, Openverse (사진 검색) | 없음 | 200 | ★★★ |
| 9 | Pexels, Pixabay (사진·영상) | 무료 키 | 키 없이 401·400 | ★★ |
| 10 | Unsplash | 무료 키 | **napi 오늘 403** → 키트 문구 고쳐야 함 | ★★ |
| 11 | Gamma 공식 MCP: 덱 생성 | 로그인 + 크레딧 | 시험 못 함 | ★★ |
| 12 | Excalidraw, draw.io | 없음 | 시험 못 함 | ★ |

## 오늘 밤 준비 (사람이 할 일)

**A. Canva** (무료)
1. canva.com에 가입한다.
2. claude.ai에서 설정 → 커넥터 → Canva → 연결 → Allow를 누른다.
3. Claude Code에서 `/mcp`를 열어 연결됐는지 확인한다.

**B. Gemini 유료** (그림 안에 한글이 꼭 필요할 때만)
1. aistudio.google.com/apikey에서 키를 만든다.
2. 결제 수단을 연결하고, 예산 알림을 설정한다.
3. 아래 명령으로 등록한다.
   - `& $claude mcp add mcp-image -s user -e GEMINI_API_KEY=<키> -e IMAGE_OUTPUT_DIR=C:\dev\ai-images -- cmd /c npx -y mcp-image`
   - 대안: `& $claude mcp add --transport http -s user fal https://mcp.fal.ai/mcp-relay`로 등록하고 $10을 충전한다.

**C. Hugging Face** (무료, 한글 글자는 안 됨)
1. 가입한다.
2. Read 권한 토큰을 만든다.
3. settings/mcp에서 FLUX·Z-Image Space를 추가한다.
4. 아래 명령으로 등록한다.
   - `& $claude mcp add hf -s user -t http https://huggingface.co/mcp -H "Authorization: Bearer <토큰>"`

**함께 할 것**
- Pexels와 Pixabay에서 무료 키를 받는다.
- 받은 키는 `%USERPROFILE%\hackathon-keys.txt`에 저장한다. 결과물, git, 채팅에는 넣지 않는다.

**claude 명령 경로**
- `claude` 명령이 PATH에 없다. 먼저 아래 줄을 실행해 경로를 잡는다.
  - `$claude=(Get-ChildItem "$env:USERPROFILE\.vscode\extensions\anthropic.claude-code-*\resources\native-binary\claude.exe"|Sort-Object LastWriteTime|Select-Object -Last 1).FullName`

## PROMPT.md에 붙일 문구 (요지)

**전문 도구 표: '사진이 없는 장면의 그림'**
- 순서: Canva `generate-image` → mcp-image(Gemini) 또는 fal → Hugging Face FLUX
- 다 안 되면 그 장면을 빼거나 글자·도식으로 대신한다.

**전문 도구 표: '실제 사진·영상 찾기'**
- 순서: Canva 사진 → 위키미디어·Openverse → Pexels·Pixabay·Unsplash(키가 있을 때) → 촬영 목록

**비용이 드는 생성 도구**
- 첫 호출 전에 예상 비용을 적는다.
- 20장을 넘기지 않는다.
- 한도 초과 메시지가 오면 같은 호출을 반복하지 않고 다음 순위로 넘어간다.

**기준 D 5번 (이미지 생성)**
- 실제로 찍을 수 없는 장면에만 쓴다.
- 프롬프트는 영어 사진 스타일로 쓴다(`documentary photo, natural light, 35mm`).
- 장면마다 3장 이상 만들어 콘택트 시트로 고른다.
- 그림 안에 한글을 넣지 않는다. 글자는 HTML·PPT에서 얹는다.
- 실제 장소, 제품·로고, 실존 인물은 진짜처럼 만들지 않는다.
- 'AI 생성 이미지(모델명)'를 표기하고, 사용한 프롬프트를 출처.md에 기록한다.

**기준 D Unsplash 줄**
- 키 없는 napi는 403이다. 무료 Access Key가 있을 때만 api.unsplash.com을 쓴다.

## 시험 파일

- FLUX 사진(품질 양호): C:\Users\user\AppData\Local\Temp\claude\s\221652794367\scratchpad\mcp_research\flux_showroom.jpg
- 한글이 깨진 예: C:\Users\user\AppData\Local\Temp\claude\s\221652794367\scratchpad\mcp_research\flux_korean.jpg

## 출처

- https://www.canva.dev/docs/apps/mcp/tools/
- https://www.canva.com/help/mcp-agent-setup/
- https://aistudio.google.com/docs/pricing
- https://github.com/shinpr/mcp-image
- https://github.com/fal-ai/fal-mcp
- https://huggingface.co/docs/hub/en/hf-mcp-server
- https://huggingface.co/docs/hub/spaces-zerogpu
- https://developers.gamma.app/mcp/gamma-mcp-server
- https://code.claude.com/docs/en/mcp
