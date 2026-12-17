// 인수인계 가이드(.docx) 생성: node make_guide.js
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType,
  ShadingType, AlignmentType, HeadingLevel, LevelFormat, BorderStyle, PageBreak,
  Footer, PageNumber, TableOfContents,
} = require("docx");

const FONT = "Malgun Gothic";
const NAVY = "2F4A6D";
const GREY = "5F6368";
const W = 9638; // A4 본문 폭(여백 2cm씩) DXA

const p = (text, o = {}) => new Paragraph({ spacing: { after: 120 }, ...o.para, children: runs(text, o) });
function runs(text, o = {}) {
  // **굵게** 표기 지원
  const out = [];
  String(text).split(/(\*\*[^*]+\*\*|`[^`]+`)/).forEach(s => {
    if (!s) return;
    if (s.startsWith("**")) out.push(new TextRun({ text: s.slice(2, -2), bold: true, font: FONT, size: o.size || 21, color: o.color }));
    else if (s.startsWith("`")) out.push(new TextRun({ text: s.slice(1, -1), font: "Consolas", size: o.size || 20, color: "A8322D" }));
    else out.push(new TextRun({ text: s, font: FONT, size: o.size || 21, color: o.color, bold: o.bold }));
  });
  return out;
}
const h1 = t => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text: t, font: FONT })] });
const h2 = t => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: t, font: FONT })] });
const bullet = (t, lvl = 0) => new Paragraph({ numbering: { reference: "bul", level: lvl }, spacing: { after: 60 }, children: runs(t) });
const num = (t, ref = "num") => new Paragraph({ numbering: { reference: ref, level: 0 }, spacing: { after: 80 }, children: runs(t) });
const code = t => new Paragraph({
  spacing: { before: 60, after: 160 }, shading: { type: ShadingType.CLEAR, fill: "F1F3F4" },
  border: { left: { style: BorderStyle.SINGLE, size: 12, color: NAVY, space: 6 } },
  children: t.split("\n").map((line, i) => new TextRun({ text: line, font: "Consolas", size: 20, break: i ? 1 : 0 })),
});
const note = t => new Paragraph({
  spacing: { before: 80, after: 160 }, shading: { type: ShadingType.CLEAR, fill: "FDF3E1" },
  border: { left: { style: BorderStyle.SINGLE, size: 12, color: "8A5A00", space: 6 } },
  children: runs(t, { size: 20 }),
});

function table(widths, rows, head = true) {
  const border = { style: BorderStyle.SINGLE, size: 4, color: "DADCE0" };
  return new Table({
    width: { size: W, type: WidthType.DXA }, columnWidths: widths,
    rows: rows.map((r, i) => new TableRow({
      tableHeader: head && i === 0,
      children: r.map((c, j) => new TableCell({
        width: { size: widths[j], type: WidthType.DXA },
        borders: { top: border, bottom: border, left: border, right: border },
        margins: { top: 80, bottom: 80, left: 110, right: 110 },
        shading: head && i === 0 ? { type: ShadingType.CLEAR, fill: "E8EDF3" } : undefined,
        children: String(c).split("\n").map(line => new Paragraph({ children: runs(line, { size: 19, bold: head && i === 0 }) })),
      })),
    })),
  });
}
const gap = () => new Paragraph({ spacing: { after: 120 }, children: [] });

const body = [];
// 표지
body.push(new Paragraph({ spacing: { before: 2400, after: 240 }, children: [new TextRun({ text: "해커톤 인수인계 가이드", font: FONT, size: 56, bold: true, color: "1F1F1F" })] }));
body.push(new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text: "처음 쓰는 사람을 위한 단계별 안내 · 2인 팀 기준", font: FONT, size: 28, color: GREY })] }));
body.push(new Paragraph({ spacing: { after: 600 }, children: [new TextRun({ text: "예시 결과물: 조건판정기(영업관리 직무의 발전방향) · 2026-12-17", font: FONT, size: 22, color: GREY })] }));
body.push(p("이 문서 하나만 보고 따라 하면 됩니다. 순서대로 읽으세요. 회색 상자 안의 글은 **그대로 복사해서** Claude Code에 붙여 넣는 문장입니다. 노란 상자는 꼭 지켜야 할 주의입니다."));
body.push(new Paragraph({ children: [new PageBreak()] }));
body.push(new Paragraph({ spacing: { after: 200 }, children: [new TextRun({ text: "목차", font: FONT, size: 32, bold: true, color: NAVY })] }));
["1. 한 장 요약", "2. 전날 밤 준비 (둘 다)", "3. 어떤 때 어떤 모델을 쓰나", "4. 당일 진행 — 하나하나", "5. 2인 분업", "6. 문제가 생기면", "7. 하면 안 되는 것", "8. 이번 결과물에 시간 나면 더 넣을 것"].forEach(t => body.push(p(t, { size: 24 })));
body.push(new Paragraph({ children: [new PageBreak()] }));

// 1
body.push(h1("1. 한 장 요약"));
body.push(table([2600, 7038], [
  ["항목", "내용"],
  ["무엇을 하나", "주제를 한 줄 입력하면 Claude Code가 조사 → 아이디어 → 질문 한 번 → 설계 → 앱 → 기획서 덱 → 대본까지 만듭니다. 사람은 질문에 답하고, 숫자 감각을 주고, 발표합니다."],
  ["결과물", "기획서 덱(PPTX·PDF), 실행되는 앱, 발표 대본, 백업 영상·스크린샷"],
  ["걸리는 시간", "제작 6시간 기준으로 설계했습니다. 질문 한 번(단계 2.5)은 시작 후 약 1시간~1시간 30분에 옵니다."],
  ["역할(2인)", "A = 제작 담당(Claude Code를 운전), B = 발표 담당(숫자·덱·대본·리허설). 자세한 분업은 5장."],
  ["가장 중요한 규칙", "한 작업 폴더에는 Claude Code 하나만 켭니다. 실제 고객 정보는 절대 넣지 않습니다. 숫자는 `발표/원본.md` 하나에서만 가져옵니다."],
]));

// 2
body.push(h1("2. 전날 밤 준비 (둘 다)"));
body.push(p("아래를 **두 사람 노트북 모두**에서 끝내 두세요. 하나라도 안 되면 당일 30분 이상 날아갑니다."));
[
  "VS Code 설치 → 확장(Extensions)에서 **Claude Code** 설치 → 처음 열 때 claude.ai 계정으로 로그인.",
  "Python 설치(python.org). 설치 첫 화면에서 **'Add python.exe to PATH'에 체크**. 이게 없으면 실시간 AI 서버(`시작.bat`)가 켜지지 않습니다.",
  "키트 폴더(`hackathon-kit`)를 바탕화면 등 찾기 쉬운 곳에 둡니다.",
  "`tools\\준비점검.ps1` 마우스 오른쪽 → 'PowerShell에서 실행'. **'없음 0개'**가 나오면 끝.",
  "Canva: canva.com 무료 가입 → claude.ai → 설정 → 커넥터 → Canva → 연결. (B는 필수, A는 선택)",
  "바탕화면에 `해커톤` 폴더를 만들어 둡니다. 결과물은 `바탕화면\\해커톤\\<이름>_<날짜>`에 둡니다.",
  "전원 설정 '절전 안 함', 충전기, HDMI 젠더 챙기기.",
].forEach(t => body.push(num(t, "prep")));
body.push(note("회사 PC에서 설치가 막히면 개인 노트북을 쓰고, 사내 보안 규정상 외부 AI 사용이 허용되는지 미리 확인하세요. 실데이터는 어떤 경우에도 넣지 않습니다."));

// 3
body.push(h1("3. 어떤 때 어떤 모델을 쓰나"));
body.push(p("Claude Code 입력창에 `/model`을 치면 지금 모델이 보이고 바꿀 수 있습니다. 아래 별칭(opus, sonnet, haiku)을 그대로 쓰면 됩니다. 쓸 수 있는 모델은 계정 요금제에 따라 다를 수 있으니 전날 `/model`로 목록을 한 번 보세요."));
body.push(table([2700, 1500, 2300, 3138], [
  ["상황", "모델", "입력", "왜"],
  ["키트를 처음부터 끝까지 돌릴 때(조사·아이디어·설계·앱 제작)", "opus", "`/model opus`", "가장 똑똑합니다. 판단이 많은 단계라 여기서 아끼면 결과물이 약해집니다."],
  ["덱 문구 다듬기, 대본 줄이기, 버튼 글자·색 같은 작은 수정", "sonnet", "`/model sonnet`", "빠르고 충분히 정확합니다. 사용량도 덜 씁니다."],
  ["'사용량 한도' 경고가 떴을 때", "sonnet", "`/model sonnet`", "멈추지 말고 한 단계 내려서 계속 진행합니다."],
  ["앱 안의 실시간 AI(공문 읽기·보완 요청 문구)", "haiku (고정)", "바꿀 필요 없음", "앱이 30초 안에 답을 받아야 해서 가장 빠른 모델로 정해 두었습니다. `server/ai_core.py`에 들어 있습니다."],
  ["심사위원 리뷰(단계 9)", "자동", "없음", "키트가 하위 에이전트를 알아서 띄웁니다."],
  ["Canva 덱 만들기·수정", "상관없음", "Canva 커넥터", "모델이 아니라 연결이 중요합니다. 2장 5번을 하세요."],
]));
body.push(note("실시간 AI 모델을 꼭 바꾸고 싶다면 `시작.bat`을 켜기 전에 검은 창(명령 프롬프트)에서 `set REVIEW_MODEL=sonnet`을 입력한 뒤 같은 창에서 `python -X utf8 server\\server.py`를 실행합니다. 느려져서 30초를 넘기면 앱이 저장본으로 바꿉니다. 발표 때는 바꾸지 않는 것을 권합니다."));

// 4
body.push(h1("4. 당일 진행 — 하나하나"));
body.push(h2("4-1. 시작 (A의 노트북)"));
[
  "VS Code → 파일 → 폴더 열기 → `hackathon-kit` 선택.",
  "왼쪽 아래 또는 오른쪽 위의 Claude Code 아이콘을 눌러 엽니다. 권한 모드는 **auto**.",
  "`/model opus`를 입력합니다.",
  "주제가 발표되면 아래 문장을 입력합니다. 괄호 안만 바꿉니다.",
].forEach(t => body.push(num(t, "start")));
body.push(code("PROMPT.md 를 읽고 그대로 끝까지 진행해줘. 주제: (발표된 주제 그대로)\n행사: 사내 AX 해커톤, 제작 6시간, 발표 5분, 인원 2명, 심사기준: (알면 적기)"));
body.push(p("심사기준과 심사위원을 알면 꼭 붙이세요. 결과물의 방향이 달라집니다."));
body.push(h2("4-2. 질문 한 번(단계 2.5) 답하기 — 둘이 같이"));
[
  "조사가 끝나면 조사 요약, 추천안, 질문 6~7개가 한 번에 옵니다. **둘이 같이 읽습니다(15분).**",
  "`1A 2A 3추천`처럼 짧게 답합니다. 모르는 건 `추천대로`.",
  "**숫자 질문(건수, 건당 시간 등)은 B가 실제 감각으로 답합니다.** 대략치면 충분하고, 안 주면 '(가정)'으로 표시됩니다.",
  "회사 이름은 사내 허락을 모르면 익명(예: 'BMW 공식 딜러 A사')으로 답합니다.",
  "API 키가 없으면 '없음'으로 답합니다. 키 없이도 발표 PC의 Claude Code로 실시간 AI 시연이 됩니다.",
].forEach(t => body.push(bullet(t)));
body.push(h2("4-3. 만드는 동안 Claude에게 쓰는 문장"));
body.push(table([3400, 6238], [
  ["상황", "그대로 입력"],
  ["대화가 끊겼거나 '요약' 표시가 보일 때", "`PROMPT.md와 hackathon/<이름>/진행기록.md 보고 이어서 해줘`"],
  ["화면이 AI가 만든 티가 날 때", "`구글 업무 화면처럼 장식 빼고 촘촘하게 다시 다듬어줘`"],
  ["기능을 고치고 싶을 때", "그냥 말로: `표에 정렬 기능 넣어줘`, `버튼 이름을 '확정'으로 바꿔줘`"],
  ["더 좋게 만들고 싶을 때", "`더 좋게`"],
  ["숫자가 덱과 앱에서 다를 때", "`원본.md 기준으로 덱·대본·앱 숫자 전부 대조해서 맞춰줘`"],
  ["리허설을 시작할 때", "`지금부터 리허설 중이야`"],
  ["자리를 비울 때", "`진행 방식: 질문 없이 자동`"],
  ["마지막 점검", "`완료 점검 돌리고 통과 못 한 것만 알려줘`"],
]));
body.push(h2("4-4. 앱 켜기와 데모 조작 (발표 PC)"));
[
  "`최종제출\\조건판정기\\시작.bat` 더블클릭 → 검은 창이 뜨고 브라우저가 열립니다.",
  "화면 오른쪽 위가 **'AI 실시간 연결(Claude)'**이면 성공. 'AI 저장된 결과 사용'이면 아래 6장의 첫 줄을 보세요. 그대로 진행해도 화면은 같습니다.",
  "발표 직전 **숫자 키 0**을 눌러 처음 상태로 만듭니다.",
  "숫자 키 1~6으로 장면을 바로 이동할 수 있습니다(입력칸에 커서가 있으면 안 먹힙니다. 빈 곳을 한 번 클릭).",
  "끝나면 검은 창을 닫습니다.",
].forEach(t => body.push(num(t, "app")));
body.push(table([1000, 3400, 5238], [
  ["키", "장면", "말할 것(대본 요약)"],
  ["1", "홈: AI가 08:30에 공문 3건 읽고 94건 판정", "71건 통과, 사람이 결정할 건 23건"],
  ["2", "지원금 정산 → 조건표: AI 초안", "기한 24일, 한도 100만 원, 옆에 공문 문장 인용"],
  ["3", "조건표 확정 → 바뀐 건 9건, P-2612003", "[AI로 다시 쓰기] — 5~10초 기다리며 '고객 이름은 안 보냅니다'"],
  ["4", "출고 기한 12-26으로 수정 → 다시 판정", "3건이 바뀌고 누가 고쳤는지 남음"],
  ["5", "보류 → P-2612034 예외 승인", "40건 중 사람이 본 건 15건"],
  ["6", "출고 서류 점검 확정 → D-122306", "같은 엔진, 보험 증명 신설로 8건 바뀜"],
]));
body.push(h2("4-5. 덱 고치기 (B, Canva)"));
[
  "Claude Code가 알려 준 Canva 편집 링크를 엽니다(이번 예시: '조건판정기 — 영업관리 직무 발전방향').",
  "글자는 Canva에서 직접 고쳐도 됩니다. 단, **숫자는 `발표/원본.md`에 있는 값만** 씁니다.",
  "다 고치면 Claude Code에 `Canva 덱 PPTX와 PDF로 다시 내려받아서 최종제출에 넣어줘`라고 입력합니다.",
  "Canva가 안 되면: `최종제출\\기획서.pptx`를 PowerPoint로 열어 고칩니다.",
].forEach(t => body.push(num(t, "deck")));

// 5
body.push(new Paragraph({ children: [new PageBreak()] }));
body.push(h1("5. 2인 분업"));
body.push(h2("5-1. 역할"));
body.push(table([1700, 3969, 3969], [
  ["", "A · 제작 담당", "B · 발표 담당"],
  ["누가", "컴퓨터에 더 익숙한 사람", "업무를 더 잘 알고 말을 잘하는 사람"],
  ["주로 하는 일", "Claude Code 운전(키트 진행), 앱 실행·테스트, 실시간 AI 확인, 백업 영상·ZIP", "실제 업무 숫자 제공, 심사기준 분석, Canva 덱, 대본 다듬기·시간 재기, 리허설 진행"],
  ["쓰는 도구", "VS Code + Claude Code(opus)", "Canva(웹), PowerPoint, 스톱워치, 필요하면 claude.ai 채팅(sonnet)"],
  ["발표 때", "데모 클릭(숫자 키 1~6), 기술 질문 답변", "말하기(5분 대본), 효과·비용·확대 질문 답변"],
]));
body.push(note("**같은 작업 폴더에 Claude Code를 두 개 켜지 마세요.** 두 AI가 같은 파일을 동시에 고쳐 서로 덮어씁니다. B는 Claude Code 대신 Canva·PowerPoint·메모장으로 일하고, 고칠 것은 A에게 말로 넘깁니다."));
body.push(h2("5-2. 시간표 (제작 6시간 기준)"));
body.push(table([1500, 3600, 3600, 938], [
  ["시각", "A", "B", "함께"],
  ["0:00–0:20", "노트북 연결, Claude Code 켜고 첫 문장 입력", "주제·심사기준·심사위원 받아 적기 → A에게 전달", "●"],
  ["0:20–1:20", "조사 진행 지켜보기(막히면 4-3장 문장)", "실제 숫자 모으기: 월 건수, 건당 시간, 조건 변경 횟수, 반려율. 심사위원이 좋아할 말 메모", ""],
  ["1:20–1:40", "단계 2.5 질문 읽기", "숫자 질문에 답 주기", "●"],
  ["1:40–3:40", "설계 → 앱 제작. 중간중간 화면 확인하고 이상하면 말로 고치기", "`발표/원본.md`가 생기면 그 숫자로 Canva 덱 뼈대 보기, 대본 초안 읽어 보기", ""],
  ["3:40–4:40", "앱 테스트, 실시간 AI 확인, 장면 캡처·백업 영상", "덱에 화면 넣기, 숫자 대조, 대본 소리 내어 읽고 시간 재기", ""],
  ["4:40–5:30", "고칠 것 반영, 완료 점검", "리허설 2회(A가 클릭, B가 말하기). 막힌 곳 메모 → A에게", "●"],
  ["5:30–6:00", "ZIP 만들기, 바탕화면 폴더에 복사", "발표 PC에 연결 확인, 첫 30초 5번 연습", "●"],
]));
body.push(h2("5-3. 넘겨줄 때 지킬 것"));
[
  "**숫자는 한 곳(`발표/원본.md`)에서만.** B가 덱에 숫자를 쓸 때 원본.md를 열어 그대로 옮깁니다. 바꾸고 싶으면 A에게 말해 원본.md부터 고칩니다.",
  "**고칠 것은 한 번에 묶어서.** B는 메모장에 '덱 3장 제목 짧게', '대본 1:20 줄이기'처럼 적어 두었다가 한 번에 A에게 넘깁니다. A는 그 목록을 그대로 Claude Code에 붙여 넣습니다.",
  "**큰 수정 뒤에는 백업.** A는 큰 수정이 끝날 때마다 `최종제출` 폴더를 통째로 USB나 바탕화면에 복사합니다.",
  "**발표 PC는 하나로 정합니다.** 실시간 AI는 그 PC의 Claude Code 로그인으로 돕니다. 다른 PC로 바꾸면 그 PC에서도 `claude` 로그인과 Python이 있어야 합니다.",
].forEach(t => body.push(bullet(t)));

// 6
body.push(h1("6. 문제가 생기면"));
body.push(table([3300, 6338], [
  ["증상", "해결"],
  ["앱 머리줄이 'AI 저장된 결과 사용'", "검은 창(시작.bat)이 떠 있는지 확인 → VS Code 터미널에서 `claude`를 한 번 실행해 로그인 상태 확인 → 브라우저 새로고침. 그래도 안 되면 그대로 발표(저장본도 실제 Claude 결과)."],
  ["시작.bat을 눌렀는데 창이 바로 꺼짐", "Python이 없거나 PATH 체크를 안 함. Python 다시 설치(Add to PATH 체크). 급하면 `app\\index.html`을 더블클릭해서 저장본으로 진행."],
  ["'포트가 사용 중' 같은 메시지", "이전에 켠 검은 창을 모두 닫고 다시 시작."],
  ["실시간 AI가 오래 걸림", "30초가 넘으면 앱이 자동으로 저장본을 씁니다. 기다리는 동안 대본의 다음 문장을 말하세요."],
  ["Claude Code가 '사용량 한도'", "`/model sonnet`으로 바꾸고 계속. 그래도 막히면 A·B 중 다른 사람 계정으로 같은 폴더를 열고 4-3장 '이어서' 문장 입력(동시에 두 개 켜지 않기)."],
  ["대화가 너무 길어져 앞 내용을 잊은 듯함", "`PROMPT.md와 hackathon/<이름>/진행기록.md 보고 이어서 해줘`"],
  ["Canva 연결이 안 됨", "claude.ai → 설정 → 커넥터에서 Canva 다시 연결. 시간이 없으면 PPTX를 PowerPoint로 직접 수정."],
  ["프로젝터에서 화면이 잘림", "브라우저 확대/축소(Ctrl + -/+)로 맞춤. 125% 권장. 최악이면 `백업영상_데모.mp4` 재생."],
  ["발표 중 앱이 멈춤", "숫자 키 0으로 처음 상태 → 해당 장면 숫자 키로 점프. 그래도 안 되면 백업 영상으로 전환하고 말은 그대로 이어감."],
]));

// 7
body.push(h1("7. 하면 안 되는 것"));
[
  "실제 고객 이름·전화번호·계약 정보를 AI나 앱에 넣기. 데모는 전부 가짜 데이터입니다.",
  "API 키나 비밀번호를 채팅이나 파일에 적기.",
  "`PROMPT.md`, `지침/`, `조사자료/`, `tools/`, `assets/` 고치기. 작업은 `hackathon/<이름>/` 안에서만.",
  "GitHub 등 남이 볼 수 있는 곳에 올리기를 AI에게 맡기기. 올릴 때는 사람이 직접 확인하고 결정합니다.",
  "같은 폴더에서 Claude Code 두 개 동시 실행.",
].forEach(t => body.push(bullet(t)));

// 8
body.push(h1("8. 이번 결과물에 시간 나면 더 넣을 것"));
body.push(p("지금 버전은 키트의 새 규칙(홈 + 핵심 업무 1개 + 같은 엔진의 업무 2개, 키 없는 실시간 AI, 실제 Claude 저장본, 12개월 회수 게이트)을 모두 지킵니다. 시간이 남으면 아래 순서로 더하면 좋습니다."));
body.push(table([600, 3000, 4538, 1500], [
  ["#", "무엇", "왜 좋은가", "난이도"],
  ["1", "서류 사진을 AI가 읽기", "출고 서류(보험 증명 등) 스캔본을 올리면 AI가 있는지·날짜가 맞는지 읽어 판정에 넣습니다. 실시간 AI 장면이 하나 더 생겨 심사위원 눈에 가장 잘 띕니다. 키트 템플릿에 이미 `/api/read`가 있습니다.", "중"],
  ["2", "공문 시행일", "'12월 20일 계약분부터' 같은 시행일을 조건표에 넣어, 날짜에 따라 옛 기준·새 기준을 나눠 판정합니다. 실제 공문이 늘 이렇게 옵니다.", "중"],
  ["3", "DMS 엑셀 올리기", "가짜 데이터 대신 엑셀 파일을 끌어다 놓으면 바로 판정. '파일럿 첫날 바로 쓸 수 있다'는 말에 힘이 생깁니다(시연은 가짜 파일로).", "중"],
  ["4", "홈의 주간 추이", "지난 4주 '사람이 본 건수'가 줄어드는 작은 막대 하나. 효과를 그림으로 보여 줍니다(가정 표시 필수).", "하"],
  ["5", "결정 기록 화면", "누가 언제 어떤 건을 예외 승인했는지 한 화면에. 감사·본사 대응 질문에 강해집니다.", "하"],
]));
body.push(p("더하고 싶으면 A가 Claude Code에 이렇게 입력합니다."));
body.push(code("인수인계 가이드 8장의 1번(서류 사진을 AI가 읽기)을 지금 앱에 같은 엔진으로 더해줘. 데모 장면과 대본, 덱 6장도 맞춰줘."));

const doc = new Document({
  creator: "hackathon-kit", title: "해커톤 인수인계 가이드",
  styles: {
    default: { document: { run: { font: FONT, size: 21 } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: FONT, size: 32, bold: true, color: NAVY }, paragraph: { spacing: { before: 360, after: 160 }, keepNext: true, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: FONT, size: 25, bold: true, color: "1F1F1F" }, paragraph: { spacing: { before: 240, after: 120 }, keepNext: true, outlineLevel: 1 } },
    ],
  },
  numbering: {
    config: [
      { reference: "bul", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 260 } } } }] },
      ...["num", "prep", "start", "app", "deck"].map(r => ({ reference: r, levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 420, hanging: 300 } } } }] })),
    ],
  },
  sections: [{
    properties: { page: { margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 18, color: GREY })] })] }) },
    children: body,
  }],
});
const out = path.join(__dirname, "인수인계_가이드.docx");
Packer.toBuffer(doc).then(b => { fs.writeFileSync(out, b); console.log("ok", out); });
