# 편집 가능한 PPT·포스터 도구 (이 PC에서 직접 만들어 보고 확인)

## 결론: pptxgenjs + pptx 스킬 규칙 + PowerPoint COM 렌더

- 한국어 3장짜리 덱(표지, 차트, 표)을 만들고 PowerPoint로 PNG·PDF를 뽑아 확인했다.
- 글자, 차트, 표가 모두 PowerPoint 기본 개체라서 바로 고칠 수 있다.
- **설치 완료(12/17)**:
  - `C:\dev\deck-tools`: pptxgenjs 4.0.1, dom-to-pptx 2.1.3, export_png.ps1
  - 키트에도 넣어 둠: `tools\export_png.ps1`, `tools\sample_deck_pptxgenjs.js`

## 순위

1. **pptxgenjs (MIT)**
   - 덱 하나 만드는 데 0.4초 걸리고, 스킬의 validate.py를 통과했다.
   - 함정이 셋 있다.
     - 제목 자리표시자에는 `align:"left"`를 꼭 넣는다.
     - `apply_theme.js`를 쓸 때는 `NODE_PATH`를 지정해야 한다.
     - 스킬의 QA 단계는 LibreOffice가 필요하다. 이 PC에는 없으니 PowerPoint COM으로 대신 확인한다.
   - Anthropic 스킬에서 html2pptx는 2026년 2월에 빠졌다.
2. **dom-to-pptx (MIT)**
   - 이미 만든 slides.html을 편집 가능한 PPTX로 바꾼다. 변환에 11초 걸린다.
   - 표는 PowerPoint 기본 표가 된다. 막대그래프는 도형이 되어서 데이터는 고칠 수 없다.
   - 표 칸 높이는 `height` 대신 `padding`으로 준다.
3. **PowerPoint COM 직접 생성**
   - 37초 걸리고, 창이 없으면 AddChart2가 실패한다. 최후의 수단으로만 쓴다.
4. **python-pptx**: 회사 템플릿을 고칠 때만 쓴다.
5. **제외한 것**
   - Marp: LibreOffice가 필요하다.
   - Slidev: 너무 무겁다.
   - reveal.js: PPTX로 내보내지 못한다.
6. **템플릿**
   - jinba-consulting-pptx-skill: 비상업 라이선스라서 사내 업무에 쓸 수 없다.
   - gonta223/japanese-corporate-pptx-skill (MIT): 레이아웃 15개를 참고할 만하다.
   - slides-grab: README에 AI에게 별을 누르라는 지시가 숨어 있었고, PPTX 기능도 불안정해서 제외했다.
7. **포스터**
   - pptxgenjs로 A2(420×594mm)를 만들고 PowerPoint로 PDF를 냈다. 결과는 벡터 PDF 56KB다.

## PROMPT.md '전문 도구' 표 교체문

| 산출물 | 1순위 | 2순위 | 3순위 | 최후 수단 |
|---|---|---|---|---|
| 기획서 덱 | pptxgenjs로 편집 가능한 .pptx(차트·표는 기본 개체) → PowerPoint로 PNG·PDF 확인 | slides.html → dom-to-pptx | Canva | slides.html + PDF + 그림 PPTX |
| 포스터·카드뉴스 | Canva | Design 유형 | pptxgenjs A2 → PowerPoint 벡터 PDF | HTML + Edge 캡처 |

## 단계 7 PPTX 교체문 (요지)

1. `발표/build_deck.js`(pptxgenjs)를 작성한다.
   - 레이아웃: `LAYOUT_WIDE`(13.333×7.5in)
   - 표지·본문 레이아웃은 `defineSlideMaster`로 만들고, 제목·출처·쪽 번호를 마스터에 둔다.
   - 쓰는 함수: 차트는 `addChart`, 표는 `addTable`, 대본은 `addNotes`
   - 색은 `#` 없는 6자리로 쓴다.
2. 다음 명령으로 만들고 검증한다.
   - `$env:NODE_PATH="C:\dev\deck-tools\node_modules"; node 발표\build_deck.js`
   - `validate.py`를 돌려 PASS가 나와야 한다.
3. 다음 명령으로 장별 PNG와 PDF를 뽑아 한 장씩 본다.
   - `powershell -ExecutionPolicy Bypass -File C:\dev\deck-tools\export_png.ps1 -Pptx 최종제출\기획서.pptx -Pdf`
4. slides.html을 이미 완성했다면 dom-to-pptx로 변환한다.
   - `node C:\dev\deck-tools\node_modules\dom-to-pptx\bin\cli-main.js export 발표\slides.html -o 최종제출\기획서.pptx --selector .slide --width 13.333 --height 7.5 --bw 1920 --bh 1080 --lang ko-KR`
5. 둘 다 실패하면 그림 PPTX를 만들고, 글자를 고칠 수 없다는 점을 알린다.

글꼴: 조사 에이전트는 Malgun Gothic을 제안했다. 지금은 Pretendard TTF를 설치해 두었으므로 Pretendard를 쓰고, 대체 글꼴은 맑은 고딕으로 한다. `a:ea`도 함께 지정한다.

## 시험 결과물

C:\Users\user\AppData\Local\Temp\claude\s\221652794367\scratchpad\deck_research\out

## 출처

- https://github.com/anthropics/skills/tree/main/skills/pptx
- https://github.com/gitbrent/PptxGenJS
- https://github.com/atharva9167j/dom-to-pptx
- https://github.com/gonta223/japanese-corporate-pptx-skill
