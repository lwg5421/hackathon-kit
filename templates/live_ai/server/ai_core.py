# AI 호출 모음. Claude Code 실행 파일(claude.exe -p)을 부른다. API 키가 필요 없다.
# 판정은 하지 않는다: 서류 읽기, 보완 요청 문구, 공문 → 규칙 변경안 세 가지만.
import glob, json, os, pathlib, re, shutil, subprocess, time, uuid

ROOT = pathlib.Path(__file__).resolve().parent.parent
TMP = ROOT / "server" / "_tmp"
MODEL = os.environ.get("REVIEW_MODEL", "haiku")


def claude_exe():
    cands = glob.glob(os.path.expandvars(r"%USERPROFILE%\.vscode\extensions\anthropic.claude-code-*\resources\native-binary\claude.exe"))
    cands += [p for p in (shutil.which("claude"),) if p]
    if not cands:
        raise RuntimeError("Claude 실행 파일을 찾지 못했어요")
    return sorted(cands, key=os.path.getmtime)[-1]


def run_claude(prompt, cwd=None, tools=None, timeout=90):
    # --setting-sources project: 사용자 개인 설정(훅, CLAUDE.md)이 답에 섞이지 않게 한다
    cmd = [claude_exe(), "-p", "--model", MODEL, "--setting-sources", "project", "--output-format", "text"]
    if tools:
        cmd += ["--allowedTools", tools]
    t0 = time.time()
    r = subprocess.run(cmd, input=prompt, capture_output=True, text=True, encoding="utf-8",
                       errors="replace", cwd=cwd, timeout=timeout)
    if r.returncode != 0:
        raise RuntimeError("Claude 호출 실패: " + (r.stderr or r.stdout)[:300])
    out = "\n".join(l for l in r.stdout.strip().splitlines() if not l.startswith("🎯")).strip()
    return out, round(time.time() - t0, 1)


def parse_json(text):
    t = re.sub(r"^```(?:json)?\s*|\s*```$", "", text.strip(), flags=re.S)
    m = re.search(r"\{.*\}", t, re.S)
    if not m:
        raise ValueError("JSON을 찾지 못했어요: " + text[:200])
    return json.loads(m.group(0))


READ_FIELDS = {
    "자동차등록증": ["자동차등록번호", "차명", "차대번호", "최초등록일", "소유자"],
    "사업자등록증": ["상호", "대표자", "등록번호", "개업연월일", "업태", "종목", "발급일"],
}

READ_PROMPT = """너는 자동차 딜러사 영업관리팀의 서류 읽기 담당이다. 판정은 하지 않고, 서류에 적힌 값만 옮겨 적는다.

<할일>작업 폴더의 이미지 파일 {name} 을 Read 도구로 열어 읽는다.</할일>
<서류종류>자동차등록증 또는 사업자등록증. 둘 다 아니면 "기타".</서류종류>
<읽을칸>
{fields}
</읽을칸>
<규칙>
- 서류에 보이는 글자를 그대로 옮긴다. 고치거나 추측하지 않는다.
- 날짜는 YYYY-MM-DD 형식으로 쓴다.
- 흐리거나 가려져 확실히 읽을 수 없는 칸은 값을 null로 두고 unreadable에 칸 이름과 이유를 적는다. 일부만 보여도 null이다.
- 차대번호는 17자리를 한 글자씩 확인해 옮긴다.
- 주민등록번호와 생년월일은 옮기지 않는다.
</규칙>
<출력>JSON 하나만 쓴다. 설명이나 코드 블록 표시를 쓰지 않는다.
예: {{"type": "자동차등록증", "fields": {{"자동차등록번호": "123가 4567", "차명": "520d", "차대번호": "ABCDE123456789012", "최초등록일": "2020-01-02", "소유자": "홍길동"}}, "unreadable": [{{"field": "최초등록일", "reason": "흐려서 숫자가 보이지 않음"}}]}}
</출력>"""


def read_doc(image_path):
    """서류 이미지 → {"type","fields","unreadable","seconds","model"}"""
    image_path = pathlib.Path(image_path)
    work = TMP / uuid.uuid4().hex[:10]
    work.mkdir(parents=True, exist_ok=True)
    name = "document" + image_path.suffix.lower()
    shutil.copy(image_path, work / name)
    fields = "\n".join(f"- {k}: {', '.join(v)}" for k, v in READ_FIELDS.items())
    try:
        out, sec = run_claude(READ_PROMPT.format(name=name, fields=fields), cwd=str(work), tools="Read")
        data = parse_json(out)
    finally:
        shutil.rmtree(work, ignore_errors=True)  # 서류 사본은 남기지 않는다
    data.setdefault("fields", {}); data.setdefault("unreadable", [])
    data["seconds"] = sec; data["model"] = MODEL
    return data


DRAFT_PROMPT = """너는 딜러사 영업관리 담당자 {manager}를 돕는다. SC에게 보낼 지원금 신청 보완 요청 문구 초안을 쓴다. 결정은 담당자가 한다.

<신청>신청번호 {id} / 고객 {customer} / 채널 {channel} / 담당 SC {sc} / 검토 상태 {status}</신청>
<걸린이유>
{reasons}
</걸린이유>
<규칙>
- 해요체로 3줄. 첫 줄은 "[{head}] {id} {customer} 고객 {channel} 지원금".
- 둘째 줄: 무엇이 왜 안 맞는지, 서류의 값을 따옴표로 그대로 인용해 쓴다.
- 셋째 줄: SC가 할 일(다시 첨부하거나 확인해 회신할 것)을 한 가지로 쓴다.
- 검토 상태가 '보류'면 결론을 내리지 않는다. "대상이 아니다", "승인 불가" 같은 판단을 쓰지 말고 확인에 필요한 사실만 묻는다.
- 규칙 번호(R1, R2 등), 걸린 이유에 없는 내용, 사과, 인사말, 이모지를 쓰지 않는다.
</규칙>
<출력>문구 3줄만 쓴다.</출력>"""


def draft_message(case):
    reasons = "\n".join("- " + re.sub(r"^R\d+\s+", "", r) for r in case["reasons"])
    status = case.get("status") or "확인 필요"
    head = "확인 요청" if status == "보류" else "보완 요청"
    out, sec = run_claude(DRAFT_PROMPT.format(reasons=reasons, status=status, head=head, **{k: case[k] for k in ("manager", "id", "customer", "channel", "sc")}))
    return {"text": out, "seconds": sec, "model": MODEL}


RULES_PROMPT = """너는 딜러사 영업관리팀의 규칙 관리 담당을 돕는다. 본사 공문을 읽고, 지금 검토 규칙에서 바꿀 점을 찾아 변경안을 만든다. 적용 여부는 담당자가 정한다.

<지금규칙>
{rules}
</지금규칙>
<규칙종류>
- doc: 필수 서류가 있음
- eq: 두 칸의 값이 같음 (a, b)
- minDays: 날짜 칸(field)부터 신청일까지 days일 이상
- maxDays: 날짜 칸(field)부터 신청일까지 days일 이내
- noWord: 칸(fields)에 단어(words)가 있으면 걸림
날짜 칸 이름: "등록증.최초등록일", "사업자등록증.발급일", "사업자등록증.개업연월일"
</규칙종류>
<공문>
{notice}
</공문>
<지킬것>
- 변경마다 공문 문장을 한 글자도 바꾸지 않고 그대로 인용한다(quote). 인용할 문장이 없으면 그 변경은 만들지 않는다.
- 기존 규칙의 숫자만 바뀌면 op "change", 새 조건이면 op "add"(id는 기존 다음 번호).
- 기준이 그대로라고 적힌 항목은 변경안에 넣지 않는다.
- 공문에 '언제 신청분부터 적용'하는지 날짜가 있으면 effective에 YYYY-MM-DD로, 그 문장을 effectiveQuote에 그대로 적는다. 날짜가 없으면 effective는 null. 시행일은 화면이 effective로 처리하므로 notes에 다시 적지 않는다.
- 예외·조건처럼 규칙표로 옮길 수 없거나 모호한 내용은 notes에 한 줄로 적는다.
- 공문에 없는 내용을 만들지 않는다.
</지킬것>
<출력>JSON 하나만 쓴다. 설명이나 코드 블록 표시를 쓰지 않는다.
예: {{"changes": [{{"op": "change", "id": "R4", "param": "days", "from": 365, "to": 200, "summary": "재구매 보유 기간 365일 → 200일", "quote": "…공문 문장…"}}, {{"op": "add", "rule": {{"id": "R9", "label": "…", "channels": ["법인"], "kind": "maxDays", "field": "사업자등록증.발급일", "days": 30, "onFail": "확인 필요"}}, "summary": "…", "quote": "…"}}], "effective": "2027-03-01", "effectiveQuote": "…공문 문장…", "notes": ["…"]}}
</출력>"""


def propose_rules(notice, rules):
    out, sec = run_claude(RULES_PROMPT.format(notice=notice, rules=json.dumps(rules, ensure_ascii=False, indent=1)))
    data = parse_json(out)
    data.setdefault("changes", []); data.setdefault("notes", []); data.setdefault("effective", None)
    data["seconds"] = sec; data["model"] = MODEL
    return data
