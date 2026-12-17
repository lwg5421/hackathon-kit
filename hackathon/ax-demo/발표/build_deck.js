// 기획서 덱 만들기 (pptxgenjs). 글자·차트·표가 모두 PowerPoint 에서 고칠 수 있다.
// 사용: $env:NODE_PATH="C:\dev\deck-tools\node_modules"; node 발표\build_deck.js
// 결과: 최종제출\기획서.pptx  →  export_png.ps1 로 PNG·PDF 를 뽑아 한 장씩 본다.
// 규칙: 문구와 숫자는 발표/원본.md 의 값만 쓴다. 아래 SLIDES 의 "(채울 곳)"을 모두 바꾼다.
const path = require("path");
const pptxgen = require("pptxgenjs");

// ── 색과 글꼴 (설계.md 의 디자인 방향 값으로 바꾼다. # 없이 6자리) ──
const C = { text: "191F28", text2: "4E5968", line: "E5E8EB", gray: "B0B8C1", primary: "1B64DA", danger: "C8202F", dark: "191F28", white: "FFFFFF" };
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
function hbar(s, labels, values, highlight, box, fmt, hiColor) {
  s.addChart(pres.charts.BAR, [{ name: "값", labels, values }], Object.assign({
    barDir: "bar", catAxisOrientation: "maxMin", chartColors: labels.map((_, i) => i === highlight ? (hiColor || C.primary) : C.gray),
    showLegend: false, showValue: true, dataLabelFormatCode: fmt || "#,##0", dataLabelFontFace: F, dataLabelFontSize: pt(24), dataLabelColor: C.text,
    catAxisLabelFontFace: F, catAxisLabelFontSize: pt(24), catAxisLabelColor: C.text, catAxisLineShow: false,
    valAxisHidden: true, valGridLine: { style: "none" }, barGapWidthPct: 60,
  }, box));
}
// 표: 가로선만. emphasizeCol 열은 주 색 글자
function table(s, rows, box, emphasizeCol, emphasizeRow, fs) {
  const B = { type: "solid", pt: 0.75, color: C.line }, N = { type: "none" };
  // 본문 칸이 모두 숫자로 시작하는 열만 오른쪽 정렬(머리줄도 같이)
  const numCol = rows[0].map((_, ci) => ci > 0 && rows.slice(1).every(r => /^[-+]?[\d,.]+(%|명|분|시간)?$/.test(String(r[ci]))));
  const data = rows.map((r, ri) => r.map((cell, ci) => ({ text: String(cell), options: {
    color: ri === 0 ? C.text2 : (ci === emphasizeCol || ri === emphasizeRow ? C.primary : C.text), bold: ri === 0 || ri === emphasizeRow,
    border: [N, N, B, N], align: numCol[ci] ? "right" : "left" } })));
  s.addTable(data, Object.assign({ fontFace: F, fontSize: pt(fs || 24), margin: [px(14), px(10), px(14), px(10)], valign: "middle" }, box));
}

// ── 장 (문구와 숫자는 발표/원본.md 그대로) ──
const SHOT = n => path.join(__dirname, "..", "shots", n);
const bullets = (s, lines, box, o) => T(s, lines.map((t, i) => ({ text: t, options: Object.assign({ bullet: { indent: 24 }, paraSpaceAfter: box.paraSpaceAfter || 14, breakLine: true }, (o && o(i)) || {}) })), box);

// 1 표지
{ const s = pres.addSlide({ masterName: "COVER" });
  T(s, "내쇼날모터스 발전방향 제안", { x: L, y: px(300), w: CW, h: px(60), fontSize: pt(32), bold: true, color: C.primary });
  T(s, "재구매 레이더", { x: L, y: px(370), w: CW, h: px(150), fontSize: pt(110), bold: true, valign: "bottom" });
  T(s, "보유 고객 가운데 이번 주에 연락할 사람을 근거와 함께 골라 주는 도구", { x: L, y: px(550), w: CW, h: px(60), fontSize: pt(36), color: C.text2 });
  T(s, "신차 대수 경쟁에서 보유 고객 순환(정비 → 인증 중고 → 재구매)으로", { x: L, y: px(620), w: CW, h: px(60), fontSize: pt(36), color: C.text2 });
  T(s, "영업관리팀  |  2026-12-18  |  화면의 고객은 모두 데모 데이터", { x: L, y: px(940), w: CW, h: px(50), fontSize: pt(24), color: C.text2 });
  s.addNotes("SC가 보유 고객 명단에서 이번 주 연락할 사람을 1시간 대신 10분 만에, 근거와 함께 고르게 해 주는 도구입니다."); }

// 2 요약: 첫 줄은 요청. 줄마다 본문 장 제목과 뜻이 같다
{ const s = body("전주 전시장 2주 시범으로 '보유 고객 순환'의 첫걸음 검증 제안", "주: 시간·효과 숫자는 (가정), 산식은 8장과 부록 A2",
    "결론부터 말씀드리면, 전주 전시장 2주 시범과 DMS 보유 고객 내보내기 파일 1회 제공을 요청드립니다.");
  bullets(s, [
    "요청: 전주 전시장 2주 시범과 DMS 보유 고객 내보내기 파일 1회 제공 승인",
    "상황: 수입 승용차 등록 +23.4%(1~11월)에도 BMW 등록 -0.9%, 늘어난 수요는 직판 브랜드로 이동",
    "방향: 신차 대수 경쟁보다 보유 고객 순환(정비 → 인증 중고 → 재구매)이 기존 거점을 바로 쓰는 길",
    "해결: 재구매 레이더 — 같은 규칙으로 이번 주 연락할 고객을 근거와 함께 선정, 연락 문구 초안은 AI",
    "효과: 연락 대상 고르는 시간 월 172시간 감소(범위 100~241시간, 가정), 절반을 상담에 재배치",
  ], { x: L, y: BODY_Y + px(20), w: CW, h: BODY_H - px(40), fontSize: pt(32), paraSpaceAfter: 28 }, i => i === 0 ? { bold: true, color: C.primary } : null); }

// 3 현황
{ const s = body("수입차 시장은 23.4% 커졌지만 BMW 등록은 0.9% 줄어 늘어난 수요를 직판 브랜드가 가져감",
    "자료: 한국수입자동차협회(KAIDA) 2026년 11월 등록 통계, 언론 보도 인용(2026-12-03)",
    "올해 11월까지 수입 승용차는 23.4% 늘었습니다. 그런데 테슬라가 두 배 가까이 늘어 점유율 32.3%를 가져가는 동안 BMW는 0.9% 줄었습니다.");
  T(s, [{ text: "-0.9", options: { fontSize: pt(180), bold: true, color: C.danger } }, { text: "%", options: { fontSize: pt(90), bold: true, color: C.danger } }],
    { x: L, y: BODY_Y + px(80), w: px(760), h: px(260), valign: "bottom" });
  T(s, "BMW 누적 등록 증감(1~11월)\n같은 기간 시장 +23.4%, 테슬라 점유율 19.9% → 32.3%", { x: L, y: BODY_Y + px(360), w: px(760), h: px(120), fontSize: pt(28), color: C.text2 });
  unit(s, "(단위: 전년 동기 대비 %, 2026년 1~11월)", px(960), px(840));
  hbar(s, ["수입 승용차 전체", "테슬라", "BMW"], [23.4, 99.7, -0.9], 2, { x: px(960), y: BODY_Y + px(40), w: px(840), h: px(560), catAxisLabelPos: "low", valAxisMinVal: -20, valAxisMaxVal: 110 }, "+0.0;-0.0", C.danger); }

// 4 문제 정의: 성장 경로 비교
{ const s = body("성장 경로 셋 중 '보유 고객 순환'이 기존 거점과 인증 중고 자산을 바로 쓰는 길",
    "자료: 비즈워치(2026-04-14), 다음뉴스(2026-04-22), 컨슈머인사이트 보도(2026-10-28), KAIDA 11월(2026-12-03)  주: 판단은 팀 평가",
    "성장 경로는 셋입니다. 할인 경쟁은 이익을 깎고, 온라인 판매는 본사가 주도합니다. 우리가 바로 손댈 수 있는 것은 이미 가진 고객과 정비, 인증 중고를 잇는 길입니다.");
  table(s, [["성장 경로", "근거", "내쇼날모터스가 가진 것", "판단"],
            ["신차 할인 경쟁", "BMW코리아 영업이익 약 절반 감소, 판촉비 증가의 악순환", "전시장 4곳", "낮음: 이익 감소"],
            ["온라인 판매 대응", "BMW 샵 온라인 1분기 약 3,400대, 계약·인도는 딜러", "출고·인도 거점", "중간: 본사 주도"],
            ["보유 고객 순환", "정비 전 핵심 설명 제공률 49.0% → 46.8%, 11월 전기차 비중 57.1%", "서비스센터 2곳, 호남권 유일 인증 중고 전시장", "높음: 바로 시작"]],
        { x: L, y: BODY_Y + px(10), w: CW, colW: [px(300), px(640), px(460), px(280)] }, -1, 3, 24);
  T(s, "순환의 출발점은 '언제, 누구에게 연락할지'임. 지금은 SC마다 엑셀 명단과 기억으로 정해 기준이 다르고 근거가 남지 않음",
    { x: L, y: BODY_Y + px(380), w: CW, h: px(100), fontSize: pt(28) }); }

// 5 해결 방안: 실제 화면이 장의 60% 이상
{ const s = body("같은 규칙으로 이번 주 연락할 고객을 고르고 근거를 남김", "주: 화면의 고객 40명은 데모 데이터",
    "명단 40명에서 버튼 하나로 9명을 고릅니다. 줄마다 원본 값을 인용한 근거가 붙어서, 왜 이 고객인지 SC가 바로 압니다.");
  const w = px(1180), h = w * 1030 / 2304;
  s.addImage({ path: SHOT("deck_scene2_crop.png"), x: L, y: BODY_Y, w, h, line: { color: C.line, width: 1 } });
  const X = L + w + px(60), W = CW - w - px(60);
  T(s, [{ text: "40명 → 9명", options: { fontSize: pt(72), bold: true, color: C.primary, breakLine: true } },
        { text: "이번 주 연락 추천", options: { fontSize: pt(28), color: C.text2 } }], { x: X, y: BODY_Y, w: W, h: px(200) });
  bullets(s, ["판정은 규칙, 문구 초안은 AI", "근거는 원본 값 그대로 인용", "동의 없음·최근 상담은 SC에게"],
    { x: X, y: BODY_Y + px(240), w: W, h: px(360), fontSize: pt(28) }); }

// 6 데모
{ const s = pres.addSlide({ masterName: "DARK" });
  T(s, "데모", { x: 0, y: 0, w: 13.333, h: 7.5, fontSize: pt(160), bold: true, color: C.white, align: "center", valign: "middle" });
  s.addNotes("명단 → [이번 주 연락 대상 고르기] → 이*수 고객 문구 → 규칙 차령 4년을 3년으로 → [연락 목록 내려받기]"); }

// 7 대안 비교
{ const s = body("엑셀 정리·범용 챗봇·CRM 도입보다 작게 빨리 시작 가능",
    "주: 제안안 비용은 AI 문구 한 건 약 20원 가정(Claude Opus 5.5, 1달러 1,450원). CRM 비용은 견적 전이라 미확인",
    "다른 길도 있습니다. 범용 챗봇은 고객 명단을 밖에 넣어야 하고, CRM 도입은 시간이 걸립니다. 우리는 2주 안에 시작합니다.");
  table(s, [["기준", "현행(엑셀·기억)", "범용 AI 챗봇", "CRM 솔루션 도입", "재구매 레이더"],
            ["선정 기준", "SC마다 다름", "질문마다 다름", "같음", "같음, 현장이 수정"],
            ["근거 기록", "없음", "재현 어려움", "있음", "원본 값 인용"],
            ["고객정보", "내부", "외부 입력 위험", "내부", "AI에 이름·연락처 안 보냄"],
            ["비용", "SC 주 60분(가정)", "구독료", "미확인(견적 필요)", "월 약 3,100원 + 주 1시간"],
            ["시작까지", "—", "즉시", "수개월(가정)", "2주 시범"]],
        { x: L, y: BODY_Y + px(10), w: CW, colW: [px(240), px(340), px(340), px(360), px(400)] }, 4, -1, 24); }

// 8 기대 효과
{ const s = body("연락 대상 고르는 시간 월 172시간 감소(가정), 절반을 상담에 재배치",
    "주: 월 감소 시간 = SC 수 × (지금 분 − 도입 후 분) ÷ 60 × 4.3주. 모두 (가정), 2주 시범에서 실측해 바꿈",
    "4개 전시장 SC 48명이 매주 60분 쓰던 일을 10분으로 줄이면 월 172시간입니다. 보수적으로 잡아도 100시간입니다.");
  T(s, [{ text: "172", options: { fontSize: pt(180), bold: true, color: C.primary } }, { text: "시간/월", options: { fontSize: pt(64), bold: true, color: C.primary } }],
    { x: L, y: BODY_Y + px(20), w: px(800), h: px(240), valign: "bottom" });
  T(s, "범위 100~241시간, 그중 절반 약 86시간을 상담에 재배치(가정)", { x: L, y: BODY_Y + px(270), w: px(800), h: px(50), fontSize: pt(26), color: C.text2 });
  table(s, [["가정", "보수", "기준", "낙관"], ["SC 수(명)", "40", "48", "48"], ["지금(분/주)", "50", "60", "80"], ["도입 후(분/주)", "15", "10", "10"], ["월 감소(시간)", "100", "172", "241"]],
    { x: L, y: BODY_Y + px(340), w: px(800), colW: [px(260), px(180), px(180), px(180)], margin: [px(8), px(10), px(8), px(10)] }, 2, -1, 22);
  unit(s, "(단위: SC 1명의 주당 분)", px(1000), px(800));
  hbar(s, ["지금", "도입 후"], [60, 10], 1, { x: px(1000), y: BODY_Y + px(30), w: px(800), h: px(280) });
  bullets(s, ["근거 있는 연락 월 약 155명(4개 전시장 × 주 9명 × 4.3주)", "그중 10~20%가 재구매·트레이드인 상담 예약이면 월 15~31건(가정)", "운영비 월 약 3,100원 + 데이터 내보내기 주 1시간"],
    { x: px(1000), y: BODY_Y + px(340), w: px(800), h: px(340), fontSize: pt(24) }); }

// 9 실행 계획
{ const s = body("2주 시범 → 4개 전시장 → DMS 연결, 단계마다 적중률로 넘어감",
    "주: 적중률 = SC가 '연락할 만하다'고 표시한 추천의 비율. 일정과 인원은 (가정)",
    "1단계는 전주 전시장 SC 12명, 2주입니다. 적중률 60%와 사용률 70%를 넘으면 4개 전시장으로 넓히고, 40% 미만이면 규칙을 다시 짭니다.");
  table(s, [["단계", "기간", "범위와 할 일", "담당", "다음 단계로 가는 기준"],
            ["1 시범", "1월 2주", "전주 전시장 SC 12명, DMS 내보내기 파일 주 1회", "영업관리팀, 전주 전시장장", "적중률 60%↑, 사용률 70%↑ (40% 미만이면 규칙 재설계)"],
            ["2 확대", "2~3월", "전주·군산·평택·안성 SC 48명", "영업관리팀", "상담 예약 건수가 시범 전 4주 평균보다 늘어남"],
            ["3 연결", "2분기~", "DMS 자동 내보내기, 정비 예약·인증 중고 신호 추가", "영업관리팀, IT·개인정보 담당", "개인정보 검토 통과"]],
        { x: L, y: BODY_Y + px(10), w: CW, colW: [px(160), px(160), px(520), px(360), px(480)] }, -1, -1, 24);
  T(s, "필요한 자원: DMS 보유 고객 내보내기 파일(이름·연락처 제외 가능), 시범 SC 12명의 주 10분, AI API 키 1개",
    { x: L, y: BODY_Y + px(400), w: CW, h: px(80), fontSize: pt(26) }); }

// 10 리스크와 요청
{ const s = body("가장 큰 위험은 규칙이 현장 감각과 어긋나는 것, 2주 시범으로 확인",
    "주: 영향·가능성은 팀 평가",
    "가장 큰 위험은 규칙이 현장 감각과 다른 것입니다. 그래서 규칙을 SC가 직접 고치게 했고, 2주 시범에서 적중률로 확인합니다.");
  table(s, [["리스크", "영향", "가능성", "대응"],
            ["규칙이 현장 감각과 어긋남", "높음", "중간", "SC가 기준값을 직접 수정, 시범 2주 적중률 측정"],
            ["연락 미동의 고객에게 연락", "높음", "낮음", "미동의·최근 30일 상담은 자동으로 보류, SC 확인"],
            ["AI 문구가 가격·할인을 약속", "중간", "중간", "지시문으로 금지, SC가 읽고 고쳐서 직접 발송"]],
        { x: L, y: BODY_Y + px(10), w: CW, colW: [px(520), px(160), px(160), px(840)] }, -1, -1, 24);
  T(s, "전주 전시장 2주 시범과 DMS 보유 고객 내보내기 파일 1회 제공을 승인해 주십시오",
    { x: L, y: BODY_Y + px(360), w: CW, h: px(180), fontSize: pt(44), bold: true, color: C.primary, valign: "middle" }); }

// A1 조사 근거
{ const s = body("부록 A1. 조사 근거: 시장 숫자는 KAIDA 집계 보도, 회사 정보는 언론 보도",
    "주: '검색 인용'은 검색 결과의 인용문으로 확인, 원문 페이지는 발표 전 다시 확인 필요");
  table(s, [["번호", "사실", "출처", "확인"],
            ["F1", "BMW 공식 딜러, 전주·군산 전시장·서비스센터, 평택·안성 전시장, 호남권 유일 인증 중고 전시장", "디지털타임스, 오토뷰", "검색 인용"],
            ["F2", "수입 승용차 1~11월 343,871대, +23.4%", "KAIDA 집계 보도(2026-12-03)", "검색 인용"],
            ["F3", "테슬라 1~11월 111,019대(+99.7%), 점유율 19.9% → 32.3%", "더팩트(2026-12-03)", "검색 인용"],
            ["F4", "BMW 11월 6,337대(2위), 누적 -0.9%", "지디넷코리아(2026-12-03)", "확인"],
            ["F7", "BMW코리아 2025년 영업이익 약 절반 감소", "비즈워치(2026-04-14)", "단일 출처"],
            ["F9", "BMW 샵 온라인 1분기 약 3,400대, 계약·인도는 딜러", "다음뉴스(2026-04-22)", "확인"],
            ["F11", "정비 전 핵심 설명 제공률 49.0% → 46.8%, 첫 통화 예약 68.2% → 67.0%", "컨슈머인사이트 보도(2026-10-28)", "검색 인용"]],
        { x: L, y: BODY_Y - px(10), w: CW, colW: [px(120), px(920), px(440), px(200)], margin: [px(8), px(10), px(8), px(10)] }, -1, -1, 20); }

// A2 효과 산식과 민감도
{ const s = body("부록 A2. 전주 한 곳만으로 월 30~60시간, 4개 전시장이면 100~241시간",
    "주: 월 감소 시간 = SC 수 × 줄어든 분 ÷ 60 × 4.3주. 모두 (가정)");
  unit(s, "(단위: 시간/월)", L, CW);
  table(s, [["SC 수 \\ 줄어든 분(주당)", "35분", "50분", "70분"],
            ["12명(전주 시범)", "30", "43", "60"],
            ["40명", "100", "143", "201"],
            ["48명(4개 전시장)", "120", "172", "241"]],
        { x: L, y: BODY_Y + px(30), w: CW, colW: [px(600), px(360), px(360), px(360)] }, 2, -1, 26);
  bullets(s, ["AI 비용: 한 건 입력 1,500·출력 400토큰 × (입력 4달러·출력 20달러/100만 토큰) ≈ 0.014달러 ≈ 20원(1달러 1,450원 가정)",
              "상담 전환 10~20%는 가정이며 시범에서 상담 예약 건수로 측정"],
    { x: L, y: BODY_Y + px(420), w: CW, h: px(240), fontSize: pt(24) }); }

pres.writeFile({ fileName: OUT }).then(f => console.log("저장:", f));
