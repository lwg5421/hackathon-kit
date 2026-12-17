# 손 떼기 시험: 심사위원이 직접 누른다고 보고 빈 입력, 엉뚱한 파일, 버튼 연타, 도중 장면 바꾸기를 해 본다.
# 사용: 서버를 켠 뒤 python -X utf8 제작\handsoff_test.py
import pathlib, time
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
SHOTS = ROOT / "shots"; SHOTS.mkdir(exist_ok=True)
URL = "http://127.0.0.1:8765/"
TMP = ROOT / "server" / "_tmp"; TMP.mkdir(exist_ok=True)
errors = []

def toast(pg):
    pg.wait_for_timeout(250)
    return pg.inner_text("#toast") if pg.locator("#toast").count() else ""

def cases(pg):
    return pg.evaluate("() => window.__cases().map(c => c.id + ':' + c.status).join(' ')")

with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge")
    pg = b.new_page(viewport={"width": 1366, "height": 768})
    pg.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(800)
    pg.wait_for_function("() => !document.querySelector('#conn').textContent.includes('확인 중')", timeout=45000)
    print("연결:", pg.inner_text("#conn"))

    # 1. [AI가 읽은 값으로 대조] 5번 연타
    btn = pg.locator("#btnReview")
    for _ in range(5):
        btn.click(force=True)
    pg.wait_for_timeout(3000)
    print("1 연타 후 요약:", pg.inner_text("#counts").replace("\n", " "), "| 건수", len(cases(pg).split()))

    # 2. 규칙 탭: 빈 공문으로 변경안 만들기
    pg.get_by_role("button", name="규칙").click()
    pg.fill("#notice", "")
    pg.get_by_role("button", name="AI로 규칙 변경안 만들기").click()
    print("2 빈 공문:", toast(pg))

    # 3. 규칙과 상관없는 공문(실시간)
    pg.fill("#notice", "12월 송년회는 26일 금요일 저녁 7시에 본사 3층에서 합니다. 참석 여부를 24일까지 알려 주세요.")
    t0 = time.time(); pg.get_by_role("button", name="AI로 규칙 변경안 만들기").click()
    pg.get_by_role("button", name="AI로 규칙 변경안 만들기").click(force=True)  # 처리 중 연타
    pg.wait_for_function("() => !document.querySelector('#timer')", timeout=120000)
    pg.wait_for_timeout(300)
    ap = pg.locator("#btnApply")
    print(f"3 상관없는 공문 {time.time()-t0:.1f}초:", pg.inner_text("#proposal")[:200].replace("\n", " / "),
          "| 표:", pg.locator("#proposal table").count(), "| 적용 버튼:", ("비활성" if ap.count() and ap.is_disabled() else ("활성" if ap.count() else "없음")))
    pg.screenshot(path=str(SHOTS / "handsoff_notice.png"))

    # 4. 엉뚱한 파일(텍스트)
    pg.get_by_role("button", name="신청 목록").click()
    pg.get_by_role("button", name="새 서류 읽히기").click(); pg.wait_for_timeout(200)
    txt = TMP / "메모.txt"; txt.write_text("서류 아님", encoding="utf-8")
    pg.set_input_files("#file", str(txt))
    print("4 텍스트 파일:", toast(pg))

    # 5. 서류가 아닌 이미지(실시간) — 화면 스크린샷
    t0 = time.time()
    pg.set_input_files("#file", str(SHOTS / "scene1_1366x768.png"))
    pg.wait_for_timeout(500)
    pg.set_input_files("#file", str(SHOTS / "scene1_1366x768.png"))  # 처리 중 또 올리기
    pg.wait_for_function("() => !document.querySelector('#timer')", timeout=120000)
    pg.wait_for_timeout(400)
    st = [c for c in cases(pg).split() if c.startswith("DEMO-025")]
    src = pg.evaluate("() => (document.querySelector('.docbox img')||{}).src||''")[:22]
    print(f"5 서류 아닌 이미지 {time.time()-t0:.1f}초:", st, "| 보이는 이미지:", src, "| 상자", pg.locator(".docbox .hl").count(), "|", toast(pg))
    pg.screenshot(path=str(SHOTS / "handsoff_wrongimage.png"))

    # 6. 읽는 도중 장면 바꾸기(키 1) → 응답이 늦게 와도 처음 화면이 깨지지 않아야
    pg.keyboard.press("0"); pg.wait_for_timeout(300)
    pg.keyboard.press("2"); pg.wait_for_timeout(300)
    pg.get_by_role("button", name="새 서류 읽히기").click(); pg.wait_for_timeout(200)
    pg.get_by_role("button", name="샘플 서류로 읽히기").click(); pg.wait_for_timeout(800)
    pg.keyboard.press("1")
    pg.wait_for_timeout(15000)
    ids = cases(pg)
    print("6 도중 장면 1:", "DEMO-025 있음(문제)" if "DEMO-025" in ids else "DEMO-025 없음(정상)",
          "| 검토 상태:", pg.inner_text("#btnReview"), "| 목록", len(ids.split()), "건")
    pg.screenshot(path=str(SHOTS / "handsoff_midreset.png"))

    # 7. 효과 입력에 이상한 값
    pg.keyboard.press("6"); pg.wait_for_timeout(300)
    pg.fill("#inBefore", "-5"); pg.fill("#inMonthly", "")
    print("7 이상한 입력:", pg.inner_text(".formula"))

    # 8. 연속 장면 키 빠르게
    for k in "1234561234560":
        pg.keyboard.press(k)
    pg.wait_for_timeout(500)
    print("8 키 연타 후:", pg.inner_text("#sumLine")[:60])

    print("콘솔 오류:", errors or "없음")
    b.close()
txt.unlink(missing_ok=True)
