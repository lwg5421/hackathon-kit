# AI 호출 모음. 이 PC의 Claude Code 실행 파일(claude -p)을 부른다. API 키가 필요 없다.
# 판정은 하지 않는다: 공문 → 조건표 초안, 걸린 건 → SC 보완 요청 문구 초안, 두 가지만.
# 고객 이름은 보내지 않는다(마스킹된 값도 보내지 않음).
import glob, json, os, re, shutil, subprocess, time

MODEL = os.environ.get("REVIEW_MODEL", "haiku")


def claude_exe():
    cands = glob.glob(os.path.expandvars(r"%USERPROFILE%\.vscode\extensions\anthropic.claude-code-*\resources\native-binary\claude.exe"))
    cands += [p for p in (shutil.which("claude"),) if p]
    if not cands:
        raise RuntimeError("Claude 실행 파일을 찾지 못했어요")
    return sorted(cands, key=os.path.getmtime)[-1]


def run_claude(prompt, timeout=28):
    # --setting-sources project: 사용자 개인 설정(훅, CLAUDE.md)이 답에 섞이지 않게 한다
    cmd = [claude_exe(), "-p", "--model", MODEL, "--setting-sources", "project", "--output-format", "text"]
    t0 = time.time()
    r = subprocess.run(cmd, input=prompt, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=timeout)
    if r.returncode != 0:
        raise RuntimeError("Claude 호출 실패: " + (r.stderr or r.stdout)[:300])
    return r.stdout.strip(), round(time.time() - t0, 1)


def parse_json(text):
    t = re.sub(r"^```(?:json)?\s*|\s*```$", "", text.strip(), flags=re.S)
    m = re.search(r"\{.*\}", t, re.S)
    if not m:
        raise ValueError("JSON을 찾지 못했어요: " + text[:200])
    return json.loads(m.group(0))


KIND_HELP = {
    "in": "문자열 배열(공문 표기 그대로)", "docs": "서류 이름 배열", "before": "날짜 YYYY-MM-DD", "range": "날짜 YYYY-MM-DD",
    "cap": "객체 {{구분: 숫자}}", "max": "숫자", "docsBy": "객체 {{고객 유형: 서류 이름 배열}}", "lead": "정수(일)",
    "unique": "true 또는 false", "not": "true 또는 false",
}

RULES_PROMPT = """너는 BMW 공식 딜러사 영업관리팀에서 본사·사내 공문을 조건표로 옮기는 담당이다. 신청 건을 판정하지 않는다. 확정은 담당자가 한다.

<업무>{name}</업무>
<조건표_칸>
{schema}
</조건표_칸>
<지금_조건표>
{current}
</지금_조건표>
<공문 제목="{title}" 날짜="{date}">
{notice}
</공문>
<지킬것>
- 칸마다 value와 quote를 쓴다. quote는 근거가 되는 공문 문장을 한 글자도 바꾸지 않고 그대로 옮긴다.
- 공문이 '변경 없음' 또는 '기존 유지'라고 한 값은 지금 조건표 값을 그대로 쓰고, 그 문장을 quote로 쓴다.
- 공문에 근거가 없는 칸은 지금 조건표 값을 그대로 두고 quote는 "기재 없음"으로 쓴다.
- 금액은 원 단위 정수, 비율은 % 숫자(예: 5), 날짜는 YYYY-MM-DD로 쓴다.
- 공문에 없는 내용을 만들지 않는다.
</지킬것>
<출력>JSON 하나만 쓴다. 설명이나 코드 블록 표시를 쓰지 않는다. 형식: {{"칸이름": {{"value": ..., "quote": "..."}}, ...}}</출력>"""


def propose_rules(req):
    """req: {name, title, date, lines:[문장], fields:[{key, kind, name}], current:{...}} → {draft, seconds, model}"""
    schema = "\n".join(f"- {f['key']}: {f['name']} — {KIND_HELP.get(f['kind'], '값')}".replace("{{", "{").replace("}}", "}") for f in req["fields"])
    prompt = RULES_PROMPT.format(name=req["name"], schema=schema, current=json.dumps(req["current"], ensure_ascii=False, indent=1),
                                 title=req["title"], date=req["date"], notice="\n".join(req["lines"]))
    out, sec = run_claude(prompt)
    data = parse_json(out)
    draft = {}
    for f in req["fields"]:
        x = data.get(f["key"]) or {}
        draft[f["key"]] = {"value": x.get("value", req["current"].get(f["key"])), "quote": x.get("quote") or "기재 없음"}
    return {"draft": draft, "seconds": sec, "model": MODEL}


DRAFT_PROMPT = """너는 딜러사 영업관리 담당자 {manager}를 돕는다. 담당 SC에게 보낼 {task} 보완 요청 문구 초안을 쓴다. 결정은 담당자가 한다.

<건>번호 {id} / 지점 {branch} / 담당 SC {sc} / 차종 {model} / 판정 {status}</건>
<걸린이유>
{reasons}
</걸린이유>
<규칙>
- 해요체로 3줄. 첫 줄은 "[{head}] {id} {model}".
- 둘째 줄: 무엇이 왜 안 맞는지, 걸린 이유의 값과 기준을 그대로 써서 설명한다.
- 셋째 줄: SC가 할 일 한 가지와 회신 기한(오늘 17시)을 쓴다.
- 판정이 '보류'면 결론을 내리지 않는다. "대상이 아니다", "지급 불가" 같은 판단을 쓰지 말고 확인에 필요한 사실만 묻는다.
- 조건 번호(C1, D2 등), 걸린 이유에 없는 내용, 사과, 인사말, 이모지를 쓰지 않는다.
</규칙>
<출력>문구 3줄만 쓴다.</출력>"""


def draft_message(case):
    """case: {task, manager, id, branch, sc, model, status, reasons:[문장]} → {text, seconds, model}"""
    status = case.get("status") or "확인 필요"
    head = "확인 요청" if status == "보류" else "보완 요청"
    reasons = "\n".join("- " + r for r in case["reasons"])
    out, sec = run_claude(DRAFT_PROMPT.format(head=head, status=status, reasons=reasons,
                                              **{k: case[k] for k in ("task", "manager", "id", "branch", "sc", "model")}))
    return {"text": out.strip(), "seconds": sec, "model": MODEL}
