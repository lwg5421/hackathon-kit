// 간단 가이드(.docx) 생성 — 회사 문서 양식, 검정색만: node make_simple.js
const fs = require("fs");
const path = require("path");
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, BorderStyle } = require("docx");

const FONT = "Malgun Gothic";
const W = 9638;
const line = { style: BorderStyle.SINGLE, size: 6, color: "000000" };

const t = (text, o = {}) => new TextRun({ text, font: FONT, size: o.size || 21, bold: o.bold, color: "000000" });
const p = (text, o = {}) => new Paragraph({ spacing: { after: o.after ?? 100 }, indent: o.indent ? { left: o.indent } : undefined, alignment: o.align, children: [t(text, o)] });
const sec = text => new Paragraph({ spacing: { before: 320, after: 140 }, keepNext: true, children: [t(text, { size: 24, bold: true })] });
// 입력할 문장: 검은 테두리 상자
const box = text => new Table({
  width: { size: W - 400, type: WidthType.DXA }, columnWidths: [W - 400], indent: { size: 400, type: WidthType.DXA },
  rows: [new TableRow({ children: [new TableCell({
    width: { size: W - 400, type: WidthType.DXA },
    borders: { top: line, bottom: line, left: line, right: line },
    margins: { top: 80, bottom: 80, left: 140, right: 140 },
    children: [new Paragraph({ children: [t(text, { size: 20 })] })],
  })] })],
});
const gap = (n = 100) => new Paragraph({ spacing: { after: n }, children: [] });

function table(widths, rows) {
  return new Table({
    width: { size: W, type: WidthType.DXA }, columnWidths: widths,
    rows: rows.map((r, i) => new TableRow({
      tableHeader: i === 0,
      children: r.map((c, j) => new TableCell({
        width: { size: widths[j], type: WidthType.DXA },
        borders: { top: line, bottom: line, left: line, right: line },
        margins: { top: 90, bottom: 90, left: 120, right: 120 },
        children: [new Paragraph({ alignment: i === 0 ? AlignmentType.CENTER : AlignmentType.LEFT, children: [t(c, { size: 20, bold: i === 0 || j === 0 })] })],
      })),
    })),
  });
}

const body = [];
body.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 }, children: [t("해커톤 진행 가이드", { size: 36, bold: true })] }));
body.push(new Paragraph({
  alignment: AlignmentType.RIGHT, spacing: { after: 240 },
  border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: "000000", space: 4 } },
  children: [t("2026. 12. 17.", { size: 20 })],
}));

body.push(sec("1. 진행 순서"));
body.push(p("가. Claude Code에 키트 저장소를 가져오도록 요청", { indent: 200 }));
body.push(box("https://github.com/lwg5421/hackathon-kit 긁어와줘"));
body.push(gap(60));
body.push(p("나. 주제 발표 후 주제 입력", { indent: 200 }));
body.push(box("PROMPT.md 를 읽고 그대로 끝까지 진행해줘. 주제: (받은 주제)"));
body.push(gap(60));
body.push(p("다. 진행 중 질문이 오면 답변 (판단이 어려우면 \"추천대로\" 입력)", { indent: 200 }));

body.push(sec("2. 역할 분담"));
body.push(table([1900, 3869, 3869], [
  ["구분", "A", "B"],
  ["결과물 생성 중", "주제 입력 및 결과물 생성", "PPT·기획서용 글씨체, Canva 템플릿 탐색"],
  ["결과물 생성 후", "결과물 수정", "PPT·발표자료 수정 및 발표 준비"],
]));
body.push(gap(60));
body.push(p("※ B가 선정한 글씨체·템플릿은 A가 Claude에 전달 (예: \"덱은 이 Canva 템플릿으로 만들어줘\" + 링크)", { size: 19 }));

body.push(sec("3. 사용 모델"));
body.push(table([2400, 7238], [
  ["모델", "용도"],
  ["Opus 5.5", "기본 사용. 생각 깊이 extra high(xhigh), 필요 시 max 사용 가능"],
  ["Fable", "최고 성능 모델. 토큰(사용량) 소모가 커 주의 필요"],
]));

body.push(sec("4. 유의 사항"));
body.push(p("가. 키트 저장소는 비공개이므로, 당일 PC의 GitHub 계정 접근 여부를 전날 확인", { indent: 200 }));
body.push(p("나. Claude Code는 A의 PC 1대에서만 실행 (동시 실행 시 작업 내용 덮어쓰기 발생)", { indent: 200 }));
body.push(p("다. 실제 고객 이름·연락처 등 개인정보 입력 금지", { indent: 200 }));

const doc = new Document({
  styles: { default: { document: { run: { font: FONT, size: 21, color: "000000" } } } },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1418, bottom: 1418, left: 1134, right: 1134 } } }, children: body }],
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(path.join(__dirname, "해커톤_간단가이드.docx"), b); console.log("ok"); });
