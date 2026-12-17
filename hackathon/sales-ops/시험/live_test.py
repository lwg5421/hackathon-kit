# 실시간 AI 시험: 서버(시작.bat 또는 server.py)가 켜진 상태에서 돌린다. Claude를 실제로 부른다.
import os, sys, time
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8765/"
errs, ok = [], True
def check(name, cond):
    global ok; print(("통과 " if cond else "실패 ") + name); ok = ok and cond
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME_PATH")); pg = b.new_page(viewport={"width": 1440, "height": 900})
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(URL + "?scene=2")
    pg.wait_for_function("document.getElementById('aiPill').textContent.includes('실시간')", timeout=40000)
    check("연결 표시 = 실시간", True)
    t0 = time.time(); pg.click("#readBtn")
    pg.wait_for_function("document.getElementById('aiTag').textContent.includes('방금')", timeout=40000)
    check(f"공문 실시간 읽기({time.time()-t0:.0f}초)", True)
    check("C3 출고 기한 = 2026-12-24", pg.locator('input[data-k="deliveryBy"]').input_value() == "2026-12-24")
    check("X3 20d 한도 = 1000000", pg.locator('input[data-k="limits"][data-m="X3 20d"]').input_value() == "1000000")
    check("인용 불일치 표시 없음", pg.locator(".warnq").count() == 0)
    pg.click("#confirmBtn"); pg.wait_for_timeout(300)
    check("확정 후 22/15/3", "정상 22" in pg.locator("#summary").inner_text() and "확인 필요 15" in pg.locator("#summary").inner_text())
    pg.click('tr[data-id="P-2612003"]'); pg.click("#redraftBtn")
    pg.wait_for_function("document.querySelector('.msg .mhead span').textContent.includes('방금')", timeout=40000)
    txt = pg.locator("#msgText").input_value()
    check("문구 실시간 작성: P-2612003 포함, 고객 이름 없음", "P-2612003" in txt and "이*준" not in txt)
    # 늦게 온 답 버리기: 읽기 누르고 바로 초기화
    pg.keyboard.press("2"); pg.click("#readBtn"); pg.keyboard.press("Escape"); pg.locator("#reset").click()
    time.sleep(28)
    check("초기화 뒤 늦은 답 무시(홈 유지)", pg.locator("#viewHome").is_visible())
    b.close()
check("화면 오류 없음", not errs)
print("결과:", "모두 통과" if ok else "실패 있음"); sys.exit(0 if ok else 1)
