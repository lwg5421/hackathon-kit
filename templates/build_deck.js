// 기획서 덱 만들기 (pptxgenjs). 글자·차트·표가 모두 PowerPoint 에서 고칠 수 있다.
// 사용: $env:NODE_PATH="C:\dev\deck-tools\node_modules"; node 발표\build_deck.js
// 결과: 최종제출\기획서.pptx  →  export_png.ps1 로 PNG·PDF 를 뽑아 한 장씩 본다.
// 규칙: 문구와 숫자는 발표/원본.md 의 값만 쓴다. 아래 SLIDES 의 "(채울 곳)"을 모두 바꾼다.
const path = require("path");
const pptxgen = require("pptxgenjs");

// ── 색과 글꼴 (설계.md 의 디자인 방향 값으로 바꾼다. # 없이 6자리) ──
const C = { text: "1F1F1F", text2: "5F6368", line: "DADCE0", gray: "B4B9BF", primary: "2F4A6D", danger: "A8322D", dark: "1F1F1F", white: "FFFFFF" };  // 회색 + 채도 낮은 강조색 하나
const F = "Pretendard";
const OUT = path.join(__dirname, "..", "최종제출", "기획서.pptx");

// 1920×1080 기준 px → 인치, 글자 px → pt
const px = v => v / 144, pt = v => v / 2;
const L = px(120), CW = px(1680);              // 왼쪽 여백, 본문 너비
const BODY_Y = px(260), BODY_H = px(700);      // 본문 영역(높이 예산)

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.theme = { headFontFace: F, bodyFontFace: F };

pres.defineSlideMaster({
  title: "BODY", background: { color: C.white },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: L, y: px(96), w: CW, h: px(150), fontFace: F, fontSize: pt(52), bold: true,
      color: C.text, align: "left", valign: "top", margin: 0, lineSpacingMultiple: 1.1 }, text: "" } },
    { line: { x: L, y: px(990), w: CW, h: 0, line: { color: C.line, width: 1 } } },
  ],
  slideNumber: { x: px(1700), y: px(1005), w: px(100), h: px(40), fontFace: F, fontSize: pt(20), color: C.text2, align: "right" },
});
pres.defineSlideMaster({ title: "COVER", background: { color: C.white }, objects: [] });
pres.defineSlideMaster({ title: "DARK", background: { color: C.dark }, objects: [] });

// ── 부품 ──
const T = (s, text, o) => s.addText(text, Object.assign({ fontFace: F, color: C.text, margin: 0, valign: "top", fit: "none" }, o));
function body(title, source, notes) {
  const s = pres.addSlide({ masterName: "BODY" });
  s.addText(title, { placeholder: "title" });
  if (source) T(s, source, { x: L, y: px(1005), w: px(1500), h: px(40), fontSize: pt(20), color: C.text2, valign: "middle" });
  if (notes) s.addNotes(notes);
  return s;
}
function unit(s, text, x, w) { T(s, text, { x, y: BODY_Y - px(10), w, h: px(36), fontSize: pt(20), color: C.text2, align: "right" }); }
function bigNumber(s, value, unitText, label, x, y) {
  T(s, [{ text: value, options: { fontSize: pt(180), bold: true, color: C.primary } },
        { text: unitText, options: { fontSize: pt(90), bold: true, color: C.primary } }],
    { x, y, w: px(760), h: px(260), valign: "bottom" });
  T(s, label, { x, y: y + px(270), w: px(760), h: px(60), fontSize: pt(30), color: C.text2 });
}
// 가로 막대: 위에서부터 읽힌다. highlight 번째(0부터) 막대만 주 색
function hbar(s, labels, values, highlight, box, fmt) {
  s.addChart(pres.charts.BAR, [{ name: "값", labels, values }], Object.assign({
    barDir: "bar", catAxisOrientation: "maxMin", chartColors: labels.map((_, i) => i === highlight ? C.primary : C.gray),
    showLegend: false, showValue: true, dataLabelFormatCode: fmt || "#,##0", dataLabelFontFace: F, dataLabelFontSize: pt(24), dataLabelColor: C.text,
    catAxisLabelFontFace: F, catAxisLabelFontSize: pt(24), catAxisLabelColor: C.text, catAxisLineShow: false,
    valAxisHidden: true, valGridLine: { style: "none" }, barGapWidthPct: 60,
  }, box));
}
// 표: 가로선만. emphasizeCol 열은 주 색 글자
function table(s, rows, box, emphasizeCol) {
  const B = { type: "solid", pt: 0.75, color: C.line }, N = { type: "none" };
  // 본문 칸이 모두 숫자로 시작하는 열만 오른쪽 정렬(머리줄도 같이)
  const numCol = rows[0].map((_, ci) => ci > 0 && rows.slice(1).every(r => /^[-+]?\d/.test(String(r[ci]))));
  const data = rows.map((r, ri) => r.map((cell, ci) => ({ text: String(cell), options: {
    bold: ri === 0, color: ri === 0 ? C.text2 : (ci === emphasizeCol ? C.primary : C.text),
    border: [N, N, B, N], align: numCol[ci] ? "right" : "left" } })));
  s.addTable(data, Object.assign({ fontFace: F, fontSize: pt(24), margin: [px(14), px(10), px(14), px(10)], valign: "middle" }, box));
}

// ── 장 (지침/07_기획서덱.md 의 구성. 필요 없는 장은 지우고, 부록은 뒤에 더한다) ──
// 1 표지
{ const s = pres.addSlide({ masterName: "COVER" });
  T(s, "(채울 곳) 결과물 이름", { x: L, y: px(380), w: CW, h: px(140), fontSize: pt(96), bold: true, valign: "bottom" });
  T(s, "(채울 곳) 한 줄 소개", { x: L, y: px(540), w: CW, h: px(70), fontSize: pt(36), color: C.text2 });
  T(s, "(채울 곳) 팀·부서  |  2026-12-18", { x: L, y: px(940), w: CW, h: px(50), fontSize: pt(24), color: C.text2 }); }

// 2 요약: 첫 줄은 요청. 줄마다 본문 장 제목 하나와 뜻이 같다
{ const s = body("(채울 곳) 요약의 결론 한 문장", null, "(채울 곳) 대본 문장");
  const lines = ["(채울 곳) 요청: 무엇을 승인해 달라는가", "(채울 곳) 상황", "(채울 곳) 문제", "(채울 곳) 해결", "(채울 곳) 효과(범위와 가정)"];
  T(s, lines.map((t, i) => ({ text: t, options: { bullet: { indent: 24 }, bold: i === 0, color: i === 0 ? C.primary : C.text, paraSpaceAfter: 18, breakLine: true } })),
    { x: L, y: BODY_Y + px(20), w: CW, h: BODY_H - px(40), fontSize: pt(30) }); }

// 3 현황: 큰 숫자 하나 + 그것을 뒷받침하는 막대
{ const s = body("(채울 곳) 숫자가 든 결론 제목", "자료: (채울 곳) 기관, 자료 이름(연도)");
  bigNumber(s, "0", "(단위)", "(채울 곳) 숫자 설명", L, BODY_Y + px(120));
  unit(s, "(단위: 채울 곳, 기준일)", px(960), px(840));
  hbar(s, ["(항목1)", "(항목2)", "(항목3)"], [3, 2, 1], 0, { x: px(960), y: BODY_Y + px(40), w: px(840), h: px(620) }); }

// 6 데모
{ const s = pres.addSlide({ masterName: "DARK" });
  T(s, "데모", { x: 0, y: 0, w: 13.333, h: 7.5, fontSize: pt(160), bold: true, color: C.white, align: "center", valign: "middle" }); }

// 7 대안 비교: 제안안 열만 주 색
{ const s = body("(채울 곳) 제안안을 고른 이유가 든 제목", "주: 평가 근거는 부록 A3");
  table(s, [["기준", "현행 유지", "있는 도구", "외부 솔루션", "제안안"],
            ["효과", "-", "(채울 곳)", "(채울 곳)", "(채울 곳)"],
            ["총비용", "(채울 곳)", "(채울 곳)", "(채울 곳)", "(채울 곳)"],
            ["기간", "-", "(채울 곳)", "(채울 곳)", "(채울 곳)"],
            ["위험", "(채울 곳)", "(채울 곳)", "(채울 곳)", "(채울 곳)"]],
        { x: L, y: BODY_Y + px(20), w: CW, colW: [px(280), px(350), px(350), px(350), px(350)] }, 4); }

require("fs").mkdirSync(path.dirname(OUT), { recursive: true });
pres.writeFile({ fileName: OUT }).then(f => console.log("저장:", f));
