# 미리 읽은 결과(실제 Claude 출력 저장본)를 만든다. 행사장에서 AI 호출이 안 될 때 쓴다.
# 사용(작업 폴더에서): python -I 제작\build_cache.py reads    → 제작/cache_reads.json, 제작/정확도.md
#                       python -I 제작\build_cache.py drafts   → 제작/cache_drafts.json (app/index.html 의 규칙 필요)
#                       python -I 제작\build_cache.py rules    → 제작/cache_rules.json
#                       python -I 제작\build_cache.py js       → app/ai_cache.js (세 개를 합침)
import json, pathlib, re, sys
from concurrent.futures import ThreadPoolExecutor
ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "server"))
import ai_core

MK = ROOT / "제작"
NOTICE = (MK / "notice.txt").read_text(encoding="utf-8").strip() if (MK / "notice.txt").exists() else ""


def reads():
    truth = json.loads((MK / "truth.json").read_text(encoding="utf-8"))
    ids = sorted(truth)

    def one(did):
        try:
            r = ai_core.read_doc(ROOT / "app" / "docs" / f"{did}.png")
        except Exception as e:  # 실패도 그대로 기록한다
            r = {"error": str(e)}
        print(did, r.get("seconds"), "오류" if "error" in r else "")
        return did, r

    with ThreadPoolExecutor(4) as ex:
        out = dict(ex.map(one, ids))
    (MK / "cache_reads.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    # 정답표와 대조
    lines, ok_docs, ok_fields, n_fields = [], 0, 0, 0
    for did in ids:
        t, r = truth[did], out[did]
        want = ai_core.READ_FIELDS[t["type"]]
        bad = []
        for k in want:
            n_fields += 1
            got = (r.get("fields") or {}).get(k)
            exp = None if k in t["blur"] else t["fields"][k]
            if got == exp:
                ok_fields += 1
            else:
                bad.append(f"{k}: 정답 {exp!r} / 읽음 {got!r}")
        if not bad:
            ok_docs += 1
        lines.append(f"| {did} | {r.get('seconds')} | {'맞음' if not bad else '틀림: ' + '; '.join(bad)} |")
    secs = [r.get("seconds") for r in out.values() if r.get("seconds")]
    head = [f"# 미리 읽기 정확도 ({ai_core.MODEL})", "",
            f"- 서류 {len(ids)}장 중 모든 칸을 정확히 읽은 서류: {ok_docs}장",
            f"- 칸 {n_fields}개 중 정확: {ok_fields}개 (흐린 칸은 null로 둔 것이 정답)",
            f"- 장당 시간: 최소 {min(secs)}초, 최대 {max(secs)}초, 평균 {round(sum(secs)/len(secs),1)}초 (4개 동시 실행)" if secs else "- 시간 없음",
            "", "| 서류 | 초 | 결과 |", "|---|---|---|"]
    (MK / "정확도.md").write_text("\n".join(head + lines) + "\n", encoding="utf-8")
    print(f"서류 {ok_docs}/{len(ids)}장, 칸 {ok_fields}/{n_fields}개 정확")


def default_rules():
    src = (ROOT / "app" / "index.html").read_text(encoding="utf-8")
    m = re.search(r'<script type="application/json" id="rules-default">(.*?)</script>', src, re.S)
    return json.loads(m.group(1))


def drafts():
    cases = json.loads((MK / "flagged_cases.json").read_text(encoding="utf-8"))
    with ThreadPoolExecutor(4) as ex:
        res = list(ex.map(lambda c: (c["id"], ai_core.draft_message(c)), cases))
    (MK / "cache_drafts.json").write_text(json.dumps(dict(res), ensure_ascii=False, indent=1), encoding="utf-8")
    for k, v in res:
        print(k, v["seconds"]); print(v["text"]); print()


def rules():
    r = ai_core.propose_rules(NOTICE, default_rules())
    (MK / "cache_rules.json").write_text(json.dumps(r, ensure_ascii=False, indent=1), encoding="utf-8")
    print(json.dumps(r, ensure_ascii=False, indent=1))


def js():
    def load(n):
        p = MK / n
        return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}
    body = ("// 자동 생성: 제작/build_cache.py js. 실제 Claude 출력을 저장한 '미리 읽은 결과'(시연용 가짜 서류)\n"
            "window.AI_CACHE = " + json.dumps({"reads": load("cache_reads.json"), "drafts": load("cache_drafts.json"),
                                               "rules": load("cache_rules.json"), "model": ai_core.MODEL},
                                              ensure_ascii=False, indent=1) + ";\n"
            "window.SAMPLE_NOTICE = " + json.dumps(NOTICE, ensure_ascii=False) + ";\n")
    (ROOT / "app" / "ai_cache.js").write_text(body, encoding="utf-8")
    print("app/ai_cache.js 씀")


if __name__ == "__main__":
    {"reads": reads, "drafts": drafts, "rules": rules, "js": js}[sys.argv[1]]()
