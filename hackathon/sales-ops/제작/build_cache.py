# 미리 만든 AI 결과(app/ai_cache.js)를 실제 Claude 출력으로 만든다. 이미 검증한 항목은 덮어쓰지 않는다.
import json, pathlib, subprocess, sys, concurrent.futures as cf
R = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(R / "server")); import ai_core
CJ = R / "제작" / "ai_cache.json"
cache = json.loads(CJ.read_text(encoding="utf-8")) if CJ.exists() else {"rules": {}, "msgs": {}}
EXPECT = {  # 사람이 공문을 읽고 정한 정답(달라지면 저장하지 않음)
  "subsidy": {"deliveryBy": "2026-12-24", "limits": {"520i": 1500000, "530e": 2000000, "X3 20d": 1000000, "iX1": 2000000, "i4 eDrive40": 2000000},
              "contractFrom": "2026-12-01", "contractTo": "2026-12-31", "oncePerContract": True},
  "delivery": {"leadDays": 5, "maxUnpaid": 0, "uniqueVin": True},
  "incentive": {"discountCap": {"520i": 8, "530e": 7, "X3 20d": 5, "iX1": 6, "i4 eDrive40": 5}, "periodFrom": "2026-12-01", "periodTo": "2026-12-31"},
}
def node(*a): return json.loads(subprocess.run(["node", str(R / "제작" / "cases.js"), *a], capture_output=True, text=True, check=True).stdout)
reqs = node("rules")
for k, req in reqs.items():
    if k in cache["rules"]: continue
    for attempt in range(3):
        try:
            res = ai_core.propose_rules(req)
        except Exception as e:
            print(k, "실패", e); continue
        d = {x: v["value"] for x, v in res["draft"].items()}
        bad = [x for x, v in EXPECT[k].items() if d.get(x) != v]
        if k == "delivery":
            if not all("보험 가입 증명" in v for v in d["docsByType"].values()): bad.append("docsByType")
        lines = "\n".join(req["lines"])
        badq = [x for x, v in res["draft"].items() if v["quote"] != "기재 없음" and v["quote"] not in lines]
        print(k, "시도", attempt + 1, "값 불일치", bad, "인용 불일치", badq, res["seconds"], "초")
        if not bad:
            res["quoteMismatch"] = badq; cache["rules"][k] = res; break
CJ.write_text(json.dumps(cache, ensure_ascii=False, indent=1), encoding="utf-8")
if len(cache["rules"]) < 3: sys.exit("조건표 초안 3개를 다 만들지 못함")
cases = [c for c in node("drafts", str(CJ)) if c["key"] not in cache["msgs"]]
print("문구 초안 만들 건:", len(cases))
def one(c):
    try: return c["key"], ai_core.draft_message(c)
    except Exception as e: return c["key"], {"error": str(e)}
with cf.ThreadPoolExecutor(6) as ex:
    for key, res in ex.map(one, cases):
        if "text" in res and res["text"].count("\n") >= 1: cache["msgs"][key] = res
        else: print("실패", key, res)
CJ.write_text(json.dumps(cache, ensure_ascii=False, indent=1), encoding="utf-8")
(R / "app" / "ai_cache.js").write_text("// 자동 생성(제작/build_cache.py). 실제 Claude 출력을 저장한 것(모델 " + ai_core.MODEL + ", 2026-12-17)\n"
  "const AI_CACHE = " + json.dumps(cache, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
print("저장: 조건표", len(cache["rules"]), "문구", len(cache["msgs"]))
