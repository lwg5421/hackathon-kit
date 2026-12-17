# 서버를 켠 상태에서 데모 시나리오를 실제로 눌러 본다(실시간 AI 포함).
# 사용: python -X utf8 제작\live_test.py   (먼저 시작.bat 또는 python server\server.py --no-browser)
import pathlib, time
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
SHOTS = ROOT / "shots"; SHOTS.mkdir(exist_ok=True)
URL = "http://127.0.0.1:8765/"
errors = []
with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge")
    pg = b.new_page(viewport={"width": 1366, "height": 768})
    pg.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(800)
    print("첫 연결 표시:", pg.inner_text("#conn"))
    t0 = time.time(); pg.wait_for_function("() => !document.querySelector('#conn').textContent.includes('확인 중')", timeout=45000)
    print(f"연결 확인 {time.time()-t0:.1f}초 →", end=" ")
    print("연결 표시:", pg.inner_text("#conn"))
    # 장면 1 → 2
    pg.get_by_role("button", name="AI가 읽은 값으로 대조").click(); pg.wait_for_timeout(2600)
    print("요약:", pg.inner_text("#counts").replace("\n", " "))
    # 장면 3
    pg.get_by_text("DEMO-007").first.click(); pg.wait_for_timeout(300)
    t0 = time.time(); pg.get_by_role("button", name="AI로 다시 쓰기").click()
    pg.wait_for_function("() => !document.querySelector('#btnRedraft') || document.querySelector('#btnRedraft').textContent !== '쓰는 중…'", timeout=90000)
    print(f"문구 다시 쓰기 {time.time()-t0:.1f}초:", pg.input_value("#draft").replace("\n", " / "))
    pg.get_by_role("button", name="보완 요청으로 확정").click(); pg.wait_for_timeout(300)
    pg.screenshot(path=str(SHOTS / "live_scene3.png"))
    # 장면 4: 새 서류 실시간 읽기
    pg.get_by_role("button", name="새 서류 읽히기").click(); pg.wait_for_timeout(200)
    t0 = time.time(); pg.get_by_role("button", name="샘플 서류로 읽히기").click()
    pg.wait_for_function("() => document.querySelector('#rows').innerText.includes('DEMO-025')", timeout=90000)
    pg.wait_for_timeout(300)
    print(f"새 서류 읽기 {time.time()-t0:.1f}초:", pg.inner_text(".src") if pg.locator(".src").count() else "")
    pg.screenshot(path=str(SHOTS / "live_scene4.png"))
    # 장면 5: 공문 → 규칙
    pg.get_by_role("button", name="규칙").click()
    pg.get_by_role("button", name="샘플 공문 붙여넣기").click()
    t0 = time.time(); pg.get_by_role("button", name="AI로 규칙 변경안 만들기").click()
    pg.wait_for_selector("#btnApply", timeout=120000)
    print(f"규칙 변경안 {time.time()-t0:.1f}초:", pg.inner_text("#proposal")[:300].replace("\n", " / "))
    pg.get_by_role("button", name="변경안 적용").click(); pg.wait_for_timeout(300)
    print("적용 후:", pg.inner_text("#proposal").replace("\n", " / "))
    pg.screenshot(path=str(SHOTS / "live_scene5.png"))
    # 장면 6
    pg.get_by_role("button", name="결과", exact=True).click(); pg.wait_for_timeout(300)
    print("결과:", pg.inner_text("#weekly")[:200].replace("\n", " / "))
    with pg.expect_download() as d:
        pg.get_by_role("button", name="결과 내려받기").click()
    print("내려받기:", d.value.suggested_filename)
    b.close()
print("콘솔 오류:", errors or "없음")
