# 앱의 판정 엔진으로 걸린 건과 이유를 뽑는다(보완 문구 캐시용). 공문 적용 후 새로 걸리는 건도 넣는다.
import json, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
url = (ROOT / "app" / "index.html").as_uri()
with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge")
    pg = b.new_page()
    pg.goto(url + "?scene=2"); pg.wait_for_timeout(300)
    before = {c["id"]: c for c in pg.evaluate("window.__cases()")}
    pg.goto(url + "?scene=5"); pg.wait_for_timeout(300)
    pg.click("#btnApply"); pg.wait_for_timeout(200)
    after = {c["id"]: c for c in pg.evaluate("window.__cases()")}
    b.close()
out = [c for c in before.values() if c["status"] != "정상"]
out += [c for k, c in after.items() if c["status"] != "정상" and before[k]["status"] == "정상"]
(ROOT / "제작" / "flagged_cases.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
for c in out:
    print(c["id"], c["status"], c["reasons"])
print(len(out), "건")
