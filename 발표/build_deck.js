// 기획서 덱 (pptxgenjs). 글자·차트·표가 모두 PowerPoint 에서 고칠 수 있다.
// 사용: $env:NODE_PATH="C:\dev\deck-tools\node_modules"; node 발표\build_deck.js
// 결과: 최종제출\기획서.pptx  →  export_png.ps1 로 PNG·PDF 를 뽑아 한 장씩 본다.
// 규칙: 문구와 숫자는 발표/원본.md 의 값만 쓴다. 장 순서 = 대본 순서(발표/대본.md).
const path = require("path");
const pptxgen = require("pptxgenjs");

const C = { text: "1E2228", text2: "5F6368", line: "DADCE0", gray: "B4B9BF", primary: "2F4A6D", danger: "A8322D", dark: "1E2228", white: "FFFFFF", soft: "F6F7F8" };
const F = "Pretendard";
const OUT = path.join(__dirname, "..", "최종제출", "기획서.pptx");
const SHOT = n => path.join(__dirname, "..", "shots", `deck_scene${n}.png`);

const px = v => v / 144, pt = v => v / 2;
const L = px(120), CW = px(1680);
const BODY_Y = px(260), BODY_H = px(700);

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.theme = { headFontFace: F, bodyFontFace: F };
pres.title = "지원금 검토비서";

pres.defineSlideMaster({
  title: "BODY", background: { color: C.white },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: L, y: px(96), w: CW, h: px(150), fontFace: F, fontSize: pt(50), bold: true,
      color: C.text, align: "left", valign: "top", margin: 0, lineSpacingMultiple: 1.1 }, text: "" } },
    { line: { x: L, y: px(990), w: CW, h: 0, line: { color: C.line, width: 1 } } },
  ],
  slideNumber: { x: px(1700), y: px(1005), w: px(100), h: px(40), fontFace: F, fontSize: pt(20), color: C.text2, align: "right" },
});
pres.defineSlideMaster({ title: "COVER", background: { color: C.white }, objects: [] });
pres.defineSlideMaster({ title: "DARK", background: { color: C.dark }, objects: [] });

const T = (s, text, o) => s.addText(text, Object.assign({ fontFace: F, color: C.text, margin: 0, valign: "top", fit: "none" }, o));
function body(title, source, notes) {
  const s = pres.addSlide({ masterName: "BODY" });
  s.addText(title, { placeholder: "title" });
  if (source) T(s, source, { x: L, y: px(1000), w: px(1540), h: px(56), fontSize: pt(19), color: C.text2, valign: "middle" });
  if (notes) s.addNotes(notes);
  return s;
}
function unit(s, text, x, y, w) { T(s, text, { x, y, w, h: px(36), fontSize: pt(20), color: C.text2, align: "right" }); }
function hbar(s, labels, values, highlight, box, fmt) {
  s.addChart(pres.charts.BAR, [{ name: "값", labels, values }], Object.assign({
    barDir: "bar", catAxisOrientation: "maxMin", chartColors: labels.map((_, i) => i === highlight ? C.primary : C.gray),
    showLegend: false, showValue: true, dataLabelFormatCode: fmt || "#,##0", dataLabelFontFace: F, dataLabelFontSize: pt(26), dataLabelColor: C.text,
    catAxisLabelFontFace: F, catAxisLabelFontSize: pt(26), catAxisLabelColor: C.text, catAxisLineShow: false,
    valAxisHidden: true, valGridLine: { style: "none" }, barGapWidthPct: 55, valAxisMinVal: 0,
  }, box));
}
function table(s, rows, box, emphasizeCol, fontPx) {
  const B = { type: "solid", pt: 0.75, color: C.line }, N = { type: "none" };
  const numCol = rows[0].map((_, ci) => ci > 0 && rows.slice(1).every(r => /^[-+]?\d/.test(String(r[ci]))));
  const data = rows.map((r, ri) => r.map((cell, ci) => ({ text: String(cell), options: {
    bold: ri === 0 || (ci === 0 && box.boldFirst), color: ri === 0 ? C.text2 : (ci === emphasizeCol ? C.primary : C.text),
    fill: ci === emphasizeCol && ri > 0 ? { color: C.soft } : undefined,
    border: [N, N, B, N], align: numCol[ci] ? "right" : "left" } })));
  const b = Object.assign({}, box); delete b.boldFirst; delete b.pad;
  const p = box.pad || 14;
  s.addTable(data, Object.assign({ fontFace: F, fontSize: pt(fontPx || 24), margin: [px(p), px(12), px(p), px(12)], valign: "middle" }, b));
}
const bullets = (lines, o) => lines.map((t, i) => ({ text: t, options: Object.assign({ bullet: { indent: 24 }, paraSpaceAfter: 16, breakLine: i < lines.length - 1 }, o || {}) }));

// 1 표지
{ const s = pres.addSlide({ masterName: "COVER" });
  T(s, "지원금 검토비서", { x: L, y: px(360), w: CW, h: px(150), fontSize: pt(110), bold: true, valign: "bottom" });
  T(s, "차량 판매 지원금 서류를 AI가 먼저 읽고, 담당자는 걸린 건만 확정", { x: L, y: px(540), w: CW, h: px(70), fontSize: pt(40), color: C.text2 });
  T(s, "영업관리팀  |  2026-12-17", { x: L, y: px(940), w: CW, h: px(50), fontSize: pt(24), color: C.text2 });
  s.addNotes("지원금 검토비서는 AI가 지원금 서류를 먼저 읽고 대조하는 도구입니다. 담당자는 걸린 건만 확정합니다."); }

// 2 요약
{ const s = body("1월 한 지점 2주 파일럿 승인 요청", null, "오늘 드릴 요청은 1월 한 지점 2주 파일럿입니다.");
  const lines = [
    "요청: 1월 한 지점에서 2주 파일럿 승인, 정보보안 검토 함께 진행",
    "상황: 생성형 AI 업무 활용률 66.5%, 줄어든 업무시간은 9.2%(주 3.7시간)",
    "문제: 차량 판매 지원금(재구매·트레이드인·법인) 서류를 눈으로 대조, 담당 3개 지점 월 32시간(가정)",
    "해결: AI는 서류를 읽고 규칙이 대조, 담당자는 걸린 건만 근거를 보고 확정",
    "효과: 건당 12분 → 4분, 월 14~29시간 절감(가정), 만들기 비용 66만 원을 약 3.5개월에 회수",
  ];
  T(s, lines.map((t, i) => ({ text: t, options: { bullet: { indent: 30 }, bold: i === 0, color: i === 0 ? C.primary : C.text, paraSpaceAfter: 40, breakLine: i < lines.length - 1 } })),
    { x: L, y: BODY_Y + px(40), w: CW, h: BODY_H - px(60), fontSize: pt(38), lineSpacingMultiple: 1.15 }); }

// 3 현황: 큰 숫자 + 막대
{ const s = body("AI로 줄어든 업무시간은 9.2%로 늘었지만, 처리량·품질 개선과의 연결은 아직 약함",
    "자료: 한국은행, AI 확산과 생산성 효과: 더 널리, 더 효율적으로, 그러나 아직 얕게(2026-11-17)",
    "직장인 셋 중 둘이 업무에 생성형 AI를 씁니다. 줄어든 시간도 9.2%로 늘었습니다. 그런데 처리량이나 품질이 나아진 것과는 아직 약하게만 연결됩니다. 도구를 더하는 것만으로는 부족하고, 일하는 흐름을 바꿔야 합니다.");
  T(s, [{ text: "9.2", options: { fontSize: pt(200), bold: true, color: C.primary } }, { text: "%", options: { fontSize: pt(100), bold: true, color: C.primary } }],
    { x: L, y: BODY_Y + px(60), w: px(760), h: px(280), valign: "bottom" });
  T(s, "생성형 AI로 줄어든 업무시간\n(주 40시간 중 3.7시간, 2026년)", { x: L, y: BODY_Y + px(360), w: px(760), h: px(110), fontSize: pt(30), color: C.text2 });
  T(s, "시간 절감과 처리량·품질 개선의 상관은 아직 약한 수준", { x: L, y: BODY_Y + px(520), w: px(760), h: px(100), fontSize: pt(28), color: C.text });
  T(s, "업무용 생성형 AI 활용률", { x: px(980), y: BODY_Y + px(30), w: px(500), h: px(44), fontSize: pt(28), bold: true });
  unit(s, "(단위: %)", px(1480), BODY_Y + px(34), px(320));
  hbar(s, ["2025년", "2026년"], [51.8, 66.5], 1, { x: px(980), y: BODY_Y + px(100), w: px(820), h: px(300), valAxisMaxVal: 80 }, "0.0");
  T(s, "AI로 줄어든 업무시간 비중", { x: px(980), y: BODY_Y + px(430), w: px(500), h: px(44), fontSize: pt(28), bold: true });
  unit(s, "(단위: %)", px(1480), BODY_Y + px(434), px(320));
  hbar(s, ["2025년", "2026년"], [3.8, 9.2], 1, { x: px(980), y: BODY_Y + px(500), w: px(820), h: px(200), valAxisMaxVal: 11 }, "0.0"); }

// 4 문제 정의: As-Is 흐름 + 원인 3갈래
{ const s = body("지원금 서류 대조에 월 32시간 소요(가정), 원인은 흩어진 서류·규칙·기준",
    "주: 월 160건(담당 지점 3곳 합계) × 건당 12분(열기 2 + 대조 7 + 걸린 건 30% × 10분 = 평균 3분, 다시 검토 제외) = 월 32시간. 건수·시간·비율은 모두 가정이며 파일럿에서 잼",
    "윤지아 매니저는 지점 세 곳의 지원금 신청을 혼자 봅니다. 서류를 한 장씩 열어 신청 화면과 눈으로 대조합니다. 월 32시간입니다. 가정입니다.");
  T(s, "지금 한 건을 처리하는 흐름", { x: L, y: BODY_Y + px(10), w: px(820), h: px(44), fontSize: pt(28), bold: true });
  table(s, [["단계", "담당", "시간(가정)"],
            ["서류 받아 DMS에 첨부", "SC", "—"],
            ["서류 열기", "영업관리", "2분"],
            ["신청 화면과 칸 대조", "영업관리", "7분"],
            ["걸린 건 사유 작성·연락\n(약 30%, 건당 10분)", "영업관리", "평균 3분"],
            ["보완 요청 건 다시 검토(약 20%)", "SC → 영업관리", "반복"]],
        { x: L, y: BODY_Y + px(70), w: px(840), colW: [px(440), px(220), px(180)], pad: 24 }, -1, 28);
  T(s, "왜 오래 걸리고 틀리나", { x: px(1020), y: BODY_Y + px(10), w: px(780), h: px(44), fontSize: pt(28), bold: true });
  const why = [
    ["서류", "서류가 이미지라 칸을 사람이 읽음"],
    ["규칙", "채널별 조건이 많고 본사 공문으로 자주 바뀜"],
    ["기준", "판단 기준이 담당자 기억에 있어 인수인계 때 공백"],
  ];
  why.forEach(([h, d], i) => {
    const y = BODY_Y + px(80 + i * 190);
    T(s, h, { x: px(1020), y, w: px(150), h: px(60), fontSize: pt(36), bold: true, color: C.primary });
    T(s, d, { x: px(1180), y, w: px(620), h: px(150), fontSize: pt(32) });
  }); }

// 5 데모
{ const s = pres.addSlide({ masterName: "DARK" });
  T(s, "데모", { x: 0, y: 0, w: 13.333, h: 7.5, fontSize: pt(160), bold: true, color: C.white, align: "center", valign: "middle" });
  s.addNotes("시연 데이터는 모두 가짜입니다. 서류를 읽은 결과는 Claude로 실제로 읽어 둔 것이고, 새 서류와 공문은 지금 실시간으로 읽습니다."); }

// 6 해결 구조: 화면 캡처 60%
{ const s = body("AI는 읽고 규칙이 대조, 담당자는 걸린 건만 확정",
    "자료: Jeong 외(2025 온라인, 2026년 4(4)호) Artificial Intelligence and Applications; Vaccaro 외(2024) Nature Human Behaviour. 화면은 시연용 가짜 데이터",
    "AI는 읽고 쓰기만 합니다. 판정은 규칙이 하고, 결정은 사람이 합니다. 사람과 AI가 같이 판단하면 더 잘하는 쪽 혼자보다 못했다는 연구가 있습니다. 그래서 판정은 규칙에 맡기고, 사람은 걸린 건만 봅니다.");
  const roles = [["AI", "서류 읽기, 보완 요청 문구 초안"], ["규칙", "칸 대조와 판정, 공문으로 갱신"], ["담당자", "걸린 건만 근거 보고 확정"]];
  roles.forEach(([h, d], i) => {
    const y = BODY_Y + px(10 + i * 150);
    T(s, h, { x: L, y, w: px(900), h: px(60), fontSize: pt(40), bold: true, color: i === 2 ? C.primary : C.text });
    T(s, d, { x: L, y: y + px(62), w: px(900), h: px(60), fontSize: pt(30), color: C.text2 });
  });
  T(s, "서류 인식과 생성형 AI로 경비 서류를 처리한 국내 S사: 지점 경비 처리 시간 80% 이상 단축", { x: L, y: BODY_Y + px(470), w: px(880), h: px(110), fontSize: pt(28), bold: true });
  T(s, "사람+AI 조합은 판단 과제에서 더 나은 쪽 혼자보다 성과가 낮았음\n(106개 실험 메타분석) → 판정은 규칙, 사람은 걸린 건만", { x: L, y: BODY_Y + px(590), w: px(880), h: px(110), fontSize: pt(26), color: C.text2 });
  const png = require("fs").readFileSync(path.join(__dirname, "..", "shots", "deck_scene3_detail.png"));
  const ih = px(700), iw = px(700 * png.readUInt32BE(16) / png.readUInt32BE(20));
  s.addImage({ path: path.join(__dirname, "..", "shots", "deck_scene3_detail.png"), x: px(1800) - iw, y: BODY_Y, w: iw, h: ih });
  s.addShape(pres.shapes.RECTANGLE, { x: px(1800) - iw, y: BODY_Y, w: iw, h: ih, fill: { color: C.white, transparency: 100 }, line: { color: C.gray, width: 1 } }); }

// 7 대안 비교
{ const s = body("공문 반영과 확정 기록은 제안안만 가능, 현행·챗봇은 대조가 여전히 사람 몫",
    "주: 비용·효과는 가정(8장 산식). 외부 솔루션은 해외 딜러 솔루션 Tekion 공개 페이지 기준, 프로모션 지원금 대조 기능은 공개 자료에서 확인 안 됨",
    "엑셀 체크리스트나 챗봇은 대조 자체를 대신하지 못합니다. 해외 딜러 솔루션 공개 자료에서도 지원금 서류 대조는 찾지 못했습니다. 공문 반영과 확정 기록은 이 방식만 됩니다.");
  table(s, [["기준", "현행 유지", "엑셀 체크리스트·챗봇", "외부 솔루션", "제안안"],
            ["효과", "없음", "낮음: 대조는 여전히 사람", "지원금 대조 기능 확인 안 됨", "월 14~29시간(가정)"],
            ["비용", "월 32시간 대조", "낮음", "공개 가격 없음,\n국내 서류 지원 확인 안 됨", "66만 원 + 월 13만 원(가정)"],
            ["기간", "—", "즉시", "알 수 없음", "파일럿 2주"],
            ["위험", "기준이 사람 기억", "챗봇에 고객 서류 노출", "맞춤 어려움", "AI 오독 → 보류로 대응"],
            ["제안안만 가능", "", "", "", "공문 → 규칙 갱신, 확정 기록"]],
        { x: L, y: BODY_Y + px(20), w: CW, colW: [px(290), px(290), px(380), px(340), px(380)], boldFirst: true, pad: 26 }, 4, 28);
  T(s, "고른 이유: 대조를 사람 손에서 덜어내는 안은 제안안뿐, 비용과 효과는 2주 파일럿으로 먼저 확인",
    { x: L, y: BODY_Y + px(600), w: CW, h: px(80), fontSize: pt(30), bold: true, color: C.primary }); }

// 8 기대 효과
{ const s = body("건당 12분 → 4분, 월 14~29시간 절감(가정), 3.5개월(보수 8개월)에 회수",
    "주: 월 절감 = 건수 × (전 − 후) ÷ 60. 후 = 정상 70% × 2분 + 걸린 30% × 8분 = 3.8분, 올려서 4분. 월 효과 = 절감 × 시간당 3만 원 × 활용률 50%(절감 시간의 절반만 다른 일에 씀). 모두 가정",
    "건당 12분이 4분으로 줄면 월 160건 기준 21시간입니다. 범위는 14에서 29시간, 모두 가정입니다. 만드는 비용은 약 3.5개월, 보수적으로 8개월에 회수합니다. 운영비는 규칙 갱신 4시간과 AI 사용료입니다. 파일럿에서 건당 5분 이상 줄지 않으면 넓히지 않겠습니다. 5분이면 회수는 약 9개월, 1년 안입니다.");
  T(s, "건당 검토 시간", { x: L, y: BODY_Y + px(10), w: px(700), h: px(44), fontSize: pt(28), bold: true });
  unit(s, "(단위: 분, 가정)", px(520), BODY_Y + px(14), px(340));
  hbar(s, ["지금", "검토비서"], [12, 4], 1, { x: L, y: BODY_Y + px(70), w: px(740), h: px(300) });
  T(s, "비용: 만들기 66만 원(22시간, 사내 인건비 환산)\n운영: 월 13만 원(규칙 갱신 4시간 12만 + AI 사용료 1만)\n회수 = 66 ÷ (월 효과 − 13): 약 3.5개월(보수 8개월)\n멈춤 기준: 건당 5분 미만 절감(5분이면 회수 약 9개월)\n빠진 시간: DMS 내려받기·결과 반영(하루 10분이면 회수 4.8개월, 부록 A2)", { x: L, y: BODY_Y + px(400), w: px(820), h: px(300), fontSize: pt(26), lineSpacingMultiple: 1.3 });
  unit(s, "(단위: 건, 분, 시간, 만 원, 개월)", px(1000), BODY_Y + px(14), px(800));
  table(s, [["입력", "보수", "기준", "낙관"],
            ["월 신청 건수", "140", "160", "180"],
            ["전 건당 분", "11", "12", "13"],
            ["후 건당 분", "5", "4", "3.5"],
            ["월 절감 시간", "14", "21", "29"],
            ["월 효과(만 원)", "21", "32", "43"],
            ["회수 기간(개월)", "8", "3.5", "2"]],
        { x: px(960), y: BODY_Y + px(70), w: px(840), colW: [px(300), px(180), px(180), px(180)] }, 2, 26); }

// 9 실행 계획
{ const s = body("1월 한 지점 2주 파일럿 후 건당 5분 이상 줄면 2월 전 지점으로 확대",
    "주: 다른 지점·다른 서류로 넓힐 때는 서류 양식과 규칙표만 바꿈. 기준값은 파일럿에서 잰 값으로 다시 정함",
    "1월에 한 지점에서 2주 동안 기존 방식과 함께 씁니다. 서류는 DMS에서 하루 한 번 내려받고, 확정 결과는 엑셀로 DMS에 다시 적습니다. 건당 5분 이상 줄면 2월 전 지점, 3월부터 시승차·데모카 등록 서류와 법인 계약 서류로 넓힙니다. 정보보안 검토가 늦으면 파일럿을 미룹니다.");
  table(s, [["단계", "기간", "내용", "넘어가는 기준", "담당"],
            ["파일럿", "1월 2주", "한 지점 지원금 신청 약 25건(가정), 기존 방식과 병행", "건당 5분 이상 절감(1년 안 회수선 4.6분), 읽기 오류로 잘못 확정 0건", "영업관리, 정보보안"],
            ["확대", "2월", "전 지점 지원금 신청", "본사 반려율이 파일럿 전보다 높지 않음\n(반려 결과가 늦으면 결정을 3월로)", "영업관리팀장"],
            ["넓히기", "3월~", "시승차·데모카 등록 서류, 법인 판매 계약 서류", "서류 양식·규칙표 추가만으로 운영", "영업관리"]],
        { x: L, y: BODY_Y + px(10), w: CW, colW: [px(170), px(170), px(560), px(500), px(280)], boldFirst: true, pad: 16 }, -1, 26);
  T(s, "파일럿에서 함께 잴 것", { x: L, y: BODY_Y + px(440), w: px(1000), h: px(44), fontSize: pt(28), bold: true });
  T(s, bullets(["서류 가져오기: DMS 신청 목록 엑셀과 첨부 서류를 하루 한 번 폴더로 내려받음, 확정 결과는 엑셀로 DMS 비고에 반영. 첫 주에 일괄 내려받기 가능 여부와 걸리는 시간 확인",
                "건당 시간, 읽기 오류, 본사 반려 건수와 금액",
                "2월 결정 자료: 전 지점 월 건수와 운영비. 표본이 작아 확대 뒤에도 같은 지표를 계속 잼"], { paraSpaceAfter: 10 }),
    { x: L, y: BODY_Y + px(494), w: px(1040), h: px(220), fontSize: pt(25), lineSpacingMultiple: 1.15 });
  T(s, "필요한 것", { x: px(1240), y: BODY_Y + px(440), w: px(560), h: px(44), fontSize: pt(28), bold: true, color: C.primary });
  T(s, bullets(["사내에서 쓸 수 있는 AI 범위 확정", "파일럿 지점 1곳", "파일럿 기간 담당자 기록 시간(하루 10분 안팎, 가정)", "정보보안 검토가 늦으면 파일럿을 미룸"], { paraSpaceAfter: 10, color: C.primary }),
    { x: px(1240), y: BODY_Y + px(494), w: px(560), h: px(220), fontSize: pt(25), lineSpacingMultiple: 1.15 }); }

// 10 위험과 요청
{ const s = body("위험 4개는 보류·담당자 확정·사내 승인 AI로 통제 가능, 1월 파일럿 승인 요청",
    "자료: 과학기술정보통신부(2026-01-21) — AI 기본법은 최종 결정에 사람이 개입하는지를 고영향AI 판단에서 고려함(담당자 확정을 필수로 둔 이유). 판독 정확도는 이 팀의 시연 서류 판독 시험",
    "가장 큰 위험은 개인정보입니다. 사내 승인 AI에서만 다루고, 정보보안 검토를 파일럿 조건으로 걸었습니다. AI가 잘못 읽으면 보류로 넘깁니다. 1월에 한 지점에서 2주 파일럿을 승인해 주십시오. 정보보안 검토를 함께 요청합니다. AI가 서류를 먼저 읽고, 담당자는 걸린 건만 확정합니다. 감사합니다.");
  table(s, [["위험(큰 순서)", "영향", "가능성", "대응"],
            ["고객 개인정보 외부 전송", "높음", "중간", "사내 승인 AI만 사용(오늘 시연은 가짜 데이터만 외부 AI로 보냄),\n주민번호 가린 이미지, 사본 저장 안 함, 정보보안 검토가 파일럿 조건"],
            ["AI가 칸을 잘못 읽음", "높음", "중간", "판정은 규칙, 못 읽으면 보류, 담당자 확정 필수.\n시연 서류 24장 132칸 모두 정확(실제 스캔본은 파일럿에서 잼)"],
            ["공문 반영 누락·오해", "중간", "중간", "변경안마다 공문 문장 인용(공문에 없는 문장이면 뺌), 시행일 전 신청은 기존 기준,\n적용은 담당자, 변경 이력 남김"],
            ["AI 서비스 멈춤", "중간", "낮음", "판정·확정 화면은 그대로 동작, 못 읽은 서류만 지금처럼 사람이 대조"]],
        { x: L, y: BODY_Y + px(10), w: CW, colW: [px(360), px(120), px(140), px(1060)], boldFirst: true, pad: 20 }, -1, 27);
  T(s, "1월에 한 지점에서 2주 파일럿을 승인해 주십시오. 정보보안 검토를 함께 요청합니다.",
    { x: L, y: BODY_Y + px(590), w: CW, h: px(110), fontSize: pt(38), bold: true, color: C.primary, valign: "middle" }); }

// 부록 A1 조사 근거
{ const s = body("부록 A1. 발표에는 원문을 다시 열어 확인한 숫자만 사용",
    "주: 2026-12-17 다시 열어 대조: F1·F2·F5·F6 원문 페이지, F3·F4 초록. MIT NANDA '95% 사업 성과 없음'(2025)은 원보고서를 열지 못해 본문에 쓰지 않음");
  table(s, [["번호", "내용", "출처", "확인"],
            ["F1", "업무용 생성형 AI 활용률 51.8% → 66.5%", "한국은행(2026-11-17)", "원문 재확인"],
            ["F2", "AI로 줄어든 업무시간 3.8% → 9.2%, 처리량·품질과 상관 약함", "한국은행(2026-11-17)", "원문 재확인"],
            ["F3", "글쓰기 실험: 시간 −40%, 품질 +18% (453명)", "Noy·Zhang(2023) Science", "초록 재확인"],
            ["F4", "사람+AI가 판단 과제에서 더 나은 쪽 혼자보다 낮음 (106개 실험 연구)", "Vaccaro 외(2024) Nature Human Behaviour", "초록 재확인"],
            ["F5", "국내 S사 지점 경비 처리 시간 80% 이상 단축", "Jeong 외(2025 온라인, 2026년 4(4)호) Artificial Intelligence and Applications", "초록 재확인"],
            ["F6", "AI 기본법 2026-01-22 시행", "과학기술정보통신부(2026-01-21)", "원문 재확인"]],
        { x: L, y: BODY_Y + px(10), w: CW, colW: [px(110), px(800), px(560), px(210)], pad: 26 }, -1, 27); }

// 부록 A2 민감도
{ const s = body("부록 A2. 입력 하나씩 바꿔도 월 18.7~24.0시간, 건당 5분 절감이면 1년 안에 회수",
    "주: 기준 월 21.3시간. 시간 1시간의 가치 = 시간당 3만 원 × 활용률 50% = 1.5만 원. 모두 가정");
  T(s, "운영비 손익 경계: 13만 원 ÷ 1.5만 원 = 월 8.7시간 = 160건 × 3.3분\n1년 안 회수선: (13 + 66 ÷ 12)만 원 ÷ 1.5만 원 = 월 12.3시간 = 160건 × 4.6분\n멈춤 기준 5분: 월 효과 20만 원, 운영비 빼고 7만 원, 회수 9.4개월\nDMS 내려받기·결과 반영 하루 10분(하루 약 7.6건 → 건당 1.3분)을 더해도: 절감 6.7분, 월 17.8시간, 회수 4.8개월",
    { x: L, y: BODY_Y + px(540), w: CW, h: px(170), fontSize: pt(26), color: C.text2, lineSpacingMultiple: 1.25 });
  unit(s, "(단위: 시간/월)", px(1300), BODY_Y - px(6), px(500));
  table(s, [["바꾼 입력(나머지는 기준값)", "보수", "기준", "낙관"],
            ["월 신청 건수 140 / 160 / 180건", "18.7", "21.3", "24.0"],
            ["전 건당 11 / 12 / 13분", "18.7", "21.3", "24.0"],
            ["후 건당 5 / 4 / 3.5분", "18.7", "21.3", "22.7"],
            ["모두 보수 / 기준 / 모두 낙관", "14.0", "21.3", "28.5"]],
        { x: L, y: BODY_Y + px(40), w: CW, colW: [px(840), px(280), px(280), px(280)], pad: 28 }, 2, 32); }

// 부록 A3 데이터 출처
{ const s = body("부록 A3. 시연 데이터는 전부 가짜, AI 결과는 Claude로 실제 생성해 저장", null);
  T(s, bullets([
    "신청 25건, 고객·SC·회사·주소·차대번호: 모두 지어낸 값(차대번호는 'XYZDM'으로 시작)",
    "서류 24장: '시연용 가짜 서류'라고 적어 HTML로 그린 견본",
    "AI 결과: Claude haiku로 실제 읽고 쓴 출력 저장(서류 24장 132칸 모두 정답과 일치, 장당 평균 7.1초, 4개 동시)",
    "규칙 7개와 공문: 시연용 예시, 실제 사내 기준·본사 공문 아님",
    "AI 호출: 이 PC의 로컬 서버가 Claude(외부 AI)에 가짜 서류만 보냄. 실제 도입은 사내 승인 AI 환경에서만",
    "글꼴 Pretendard(SIL OFL). 앱 화면은 인터넷 없이도 미리 읽은 결과로 동작",
  ], { paraSpaceAfter: 34 }), { x: L, y: BODY_Y + px(30), w: CW, h: BODY_H - px(40), fontSize: pt(32) }); }

require("fs").mkdirSync(path.dirname(OUT), { recursive: true });
pres.writeFile({ fileName: OUT }).then(f => console.log("저장:", f));
