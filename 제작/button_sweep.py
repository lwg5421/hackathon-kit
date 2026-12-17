# 완료 관문: 화면의 모든 버튼과 탭을 한 번씩 눌러 반응(화면 변화·알림·내려받기·파일 창)이 있는지 본다.
# 사용: python -X utf8 제작\button_sweep.py [주소]   (기본 file:// — AI 호출 없이 미리 읽은 결과로)
import pathlib, sys
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = sys.argv[1] if len(sys.argv) > 1 else (ROOT / "app" / "index.html").resolve().as_uri()
errors, seen, dead = [], set(), []

def snap(pg):
    return pg.evaluate("() => document.querySelector('main, body').innerHTML.length + '|' + (document.querySelector('#toast')||{}).textContent + '|' + document.body.innerText.length + '|' + [...document.querySelectorAll('textarea')].map(t => t.value.length).join(',')")

with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge")
    ctx = b.new_context(viewport={"width": 1366, "height": 768}, accept_downloads=True)
    pg = ctx.new_page()
    pg.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(600)
    for scene in "123456":
        pg.keyboard.press(scene); pg.wait_for_timeout(300)
        n = pg.locator("button:visible").count()
        for i in range(n):
            pg.keyboard.press(scene); pg.wait_for_timeout(200)
            btns = pg.locator("button:visible")
            if i >= btns.count():
                break
            btn = btns.nth(i)
            label = (btn.inner_text() or btn.get_attribute("id") or "").strip().replace("\n", " ")
            key = label
            if key in seen or btn.is_disabled():
                continue
            seen.add(key)
            before = snap(pg)
            reacted = ""
            try:
                if btn.get_attribute("id") == "btnPick":
                    with pg.expect_file_chooser(timeout=2000):
                        btn.click()
                    reacted = "파일 창"
                elif btn.get_attribute("id") == "btnCsv":
                    with pg.expect_download(timeout=3000) as d:
                        btn.click()
                    reacted = "내려받기 " + d.value.suggested_filename
                else:
                    btn.click(); pg.wait_for_timeout(450)
                    reacted = "화면 변화" if snap(pg) != before else ""
            except Exception as e:
                reacted = ""
                errors.append(f"{label}: {e}")
            print(f"장면 {scene} [{label}] → {reacted or '반응 없음'}")
            if not reacted:
                dead.append(f"장면 {scene} [{label}]")
    # 표의 행과 숫자 입력도 한 번씩
    pg.keyboard.press("2"); pg.wait_for_timeout(300)
    before = snap(pg); pg.locator("#rows tr").nth(1).click(); pg.wait_for_timeout(300)
    print("장면 2 표의 행 클릭 →", "화면 변화" if snap(pg) != before else "반응 없음")
    # 이미 그 상태라 변화가 없던 것과, 순회에서 안 보이던 버튼을 상황을 만들어 다시 누른다
    def check(name, setup, click_sel, chooser=False):
        setup(); pg.wait_for_timeout(250); before = snap(pg)
        if chooser:
            with pg.expect_file_chooser(timeout=2000):
                pg.locator(click_sel).click()
            r = "파일 창"
        else:
            pg.locator(click_sel).click(); pg.wait_for_timeout(1500)
            r = "화면 변화" if snap(pg) != before else ""
        print(f"[{name}] → {r or '반응 없음'}")
        if not r: dead.append(name)
        else: dead[:] = [d for d in dead if name not in d]
    check("신청 목록", lambda: (pg.keyboard.press("5")), "button.tab[data-tab=list]")
    check("샘플 공문 붙여넣기", lambda: (pg.keyboard.press("2"), pg.locator("button.tab[data-tab=rules]").click(), pg.fill("#notice", "")), "#btnSample")
    check("새 서류: 파일 고르기", lambda: (pg.keyboard.press("2"), pg.locator("#btnNew").click()), "#btnPick", chooser=True)
    check("새 서류: 닫기", lambda: (pg.keyboard.press("2"), pg.locator("#btnNew").click()), "#btnNewClose")
    check("새 서류: 샘플 서류로 읽히기", lambda: (pg.keyboard.press("2"), pg.locator("#btnNew").click()), "#btnSampleDoc")
    check("되돌리기", lambda: (pg.keyboard.press("3"), pg.locator("#btnFix").click()), "#btnUndo")
    print(f"\n누른 버튼 {len(seen) + 4}개, 반응 없음 {len(dead)}개:", dead or "없음")
    print("콘솔 오류:", errors or "없음")
    b.close()
