// 3-slide Korean test deck: title / native chart / native table. All editable.
// Structured deck: theme + layouts (defineSlideMaster) + placeholders.
const path = require("path");
const pptxgen = require("pptxgenjs");
const { applyTheme } = require(process.env.PPTX_SKILL + "/scripts/apply_theme.js");

const FONT = "Malgun Gothic"; // ships with every Korean Windows; editable on judges' PCs
const THEME = {
  name: "AX Hackathon",
  headFontFace: FONT,
  bodyFontFace: FONT,
  colors: {
    dk1: "191F28", lt1: "FFFFFF", dk2: "4E5968", lt2: "F2F4F6",
    accent1: "0B4EA2", accent2: "8B95A1", accent3: "D1D6DB", accent4: "E5484D",
    accent5: "3182F6", accent6: "B0B8C1", hlink: "0B4EA2", folHlink: "4E5968",
  },
};
const HEX = THEME.colors;

// 1920x1080 reference -> LAYOUT_WIDE 13.333 x 7.5 in. 1px = 0.5pt = 1/144 in.
const px = (v) => v / 144;
const pt = (v) => v / 2;

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.theme = { headFontFace: FONT, bodyFontFace: FONT };
pres.title = "AX 해커톤 테스트 덱";
const C = pres.SchemeColor;

const L = px(120), R = px(120), TOP = px(96), W = 13.333 - L - R;

// ---- layouts ----
pres.defineSlideMaster({
  title: "TITLE",
  background: { color: HEX.lt1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: L, y: px(380), w: W * 0.8, h: px(260),
        fontSize: pt(120), bold: true, color: C.text1, valign: "bottom", align: "left", margin: 0, fontFace: FONT }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: L, y: px(670), w: W * 0.8, h: px(80),
        fontSize: pt(40), color: C.text2, valign: "top", margin: 0, fontFace: FONT }, text: "" } },
    { placeholder: { options: { name: "meta", type: "body", x: L, y: px(940), w: W, h: px(50),
        fontSize: pt(26), color: C.text2, valign: "bottom", align: "left", margin: 0, fontFace: FONT }, text: "" } },
  ],
});

pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: HEX.lt1 },
  margin: [TOP, R, px(120), L],
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: L, y: TOP, w: W, h: px(170),
        fontSize: pt(60), bold: true, color: C.text1, valign: "top", align: "left", margin: 0, fontFace: FONT }, text: "" } },
    { placeholder: { options: { name: "source", type: "body", x: L, y: px(1010), w: W - 1, h: px(40),
        fontSize: pt(23), color: C.text2, valign: "middle", margin: 0, fontFace: FONT }, text: "" } },
  ],
  slideNumber: { x: 13.333 - R - 1, y: px(1010), w: 1, h: px(40), fontFace: FONT, fontSize: pt(23), color: HEX.dk2, align: "right", margin: 0 },
});

// ---- 1. 표지 ----
pres.addSection({ title: "본문" });
let s = pres.addSlide({ masterName: "TITLE", sectionTitle: "본문" });
s.addText("서류검토 도우미", { placeholder: "title" });
s.addText("지원금 서류 한 건을 14분에서 3분으로 줄이는 검토 도구", { placeholder: "body" });
s.addText("영업관리팀 · 2026. 12. 18", { placeholder: "meta" });
s.addNotes("한 문장 소개: 이건 영업관리 담당자가 지원금 서류를 3분 만에 검토하게 해 주는 도구입니다.");

// ---- 2. 기대 효과: 네이티브 막대 차트 ----
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "본문" });
s.addText("서류 한 건 검토 시간이 14분에서 3분으로 줄어듭니다", { placeholder: "title" });
s.addText("출처: 영업관리팀 12월 1~2주 검토 기록 20건 직접 측정 (가정 포함)", { placeholder: "source" });
// big number (one hero number)
s.addText([
  { text: "-79", options: { fontSize: pt(200), bold: true, color: HEX.accent1 } },
  { text: "%", options: { fontSize: pt(100), bold: true, color: HEX.accent1 } },
], { x: L, y: px(330), w: px(560), h: px(260), margin: 0, valign: "bottom", fontFace: FONT, isTextBox: true, objectName: "hero-number" });
s.addText("건당 검토 시간 변화", { x: L, y: px(600), w: px(560), h: px(60), margin: 0, fontSize: pt(34), color: HEX.dk2, fontFace: FONT, isTextBox: true });
s.addText("산식: (14 - 3) ÷ 14 = 78.6%, 월 120건 기준 22시간 절감", { x: L, y: px(900), w: px(900), h: px(50), margin: 0, fontSize: pt(23), color: HEX.dk2, fontFace: FONT, isTextBox: true });
s.addChart(pres.charts.BAR, [
  { name: "검토 시간(분)", labels: ["지금 방식", "도입 후"], values: [14, 3] },
], {
  x: px(760), y: px(300), w: px(1040), h: px(560), barDir: "bar", objectName: "before-after-chart",
  chartColors: [HEX.accent6, HEX.accent1], invertedColors: [HEX.accent6], barGapWidthPct: 60,
  showValue: true, dataLabelPosition: "outEnd", dataLabelFontSize: pt(34), dataLabelColor: HEX.dk1, dataLabelFontBold: true,
  dataLabelFontFace: FONT, dataLabelFormatCode: '0"분"',
  catAxisLabelFontFace: FONT, catAxisLabelFontSize: pt(32), catAxisLabelColor: HEX.dk1, catAxisOrientation: "maxMin",
  catAxisLineShow: false, valAxisHidden: true, valGridLine: { style: "none" }, catGridLine: { style: "none" },
  showLegend: false, showTitle: false, valAxisMinVal: 0, valAxisMaxVal: 16,
});
s.addNotes("After만 주 색. 산식과 가정은 아래 작은 글씨.");

// ---- 3. 차별점: 네이티브 표 (선으로만 나눔, 우리 열만 주 색) ----
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "본문" });
s.addText("기존 방식과 달리 빠진 서류를 제출 전에 알려 줍니다", { placeholder: "title" });
s.addText("출처: 사내 업무 매뉴얼(2026), DMS 화면 확인 12/16", { placeholder: "source" });
const line = (c) => ({ type: "solid", pt: 1, color: c });
const none = { type: "none" };
const hdr = (t, isUs) => ({ text: t, options: { bold: true, color: isUs ? HEX.accent1 : HEX.dk1, border: [none, none, line(HEX.dk1), none] } });
const cell = (t, isUs) => ({ text: t, options: { color: isUs ? HEX.accent1 : HEX.dk1, bold: !!isUs, border: [none, none, line(HEX.accent3), none] } });
const rows = [
  [hdr("구분"), hdr("지금 방식"), hdr("기존 서비스"), hdr("서류검토 도우미", true)],
  [cell("빠진 서류 확인"), cell("눈으로 대조"), cell("없음"), cell("자동 표시", true)],
  [cell("건당 검토 시간"), cell("14분"), cell("10분"), cell("3분", true)],
  [cell("DMS 칸 이름 대조"), cell("수작업"), cell("일부"), cell("전부", true)],
  [cell("추가 비용"), cell("없음"), cell("월 구독"), cell("없음", true)],
];
s.addTable(rows, {
  x: L, y: px(300), w: W, colW: [W * 0.28, W * 0.24, W * 0.24, W * 0.24],
  fontFace: FONT, fontSize: pt(32), rowH: px(110), valign: "middle", margin: [0, 0.1, 0, 0], objectName: "compare-table",
});
s.addNotes("우리 열만 주 색.");

(async () => {
  const out = path.resolve(process.argv[2] || "test_deck.pptx");
  await pres.writeFile({ fileName: out });
  await applyTheme(out, THEME);
  console.log("wrote", out);
})();
