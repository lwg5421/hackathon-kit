# 데모 시나리오 클릭 시험: 발표 순서대로 누르고 화면 숫자와 내려받은 CSV를 확인한다
# 사용: python demo_test.py   (마지막 줄 "시나리오 통과" 또는 실패 이유)
#       python demo_test.py --video  → 장면마다 화면을 찍어 ffmpeg로 shots/백업영상_데모.mp4 를 만든다
import os, sys, csv, io, pathlib
from playwright.sync_api import sync_playwright, expect
ROOT = pathlib.Path(__file__).resolve().parent
APP = (ROOT / "app" / "index.html").as_uri()
SHOTS = ROOT / "shots"; SHOTS.mkdir(exist_ok=True)
errs = []
with sync_playwright() as p:
    VIDEO = "--video" in sys.argv; frames = []
    FR = SHOTS / "_frames"
    if VIDEO: FR.mkdir(exist_ok=True)
    def snap(sec):  # 영상용 한 컷: 화면을 찍고 몇 초 보여 줄지 적는다
        if not VIDEO: return
        f = FR / f"{len(frames):03d}.png"; pg.wait_for_timeout(250); pg.screenshot(path=str(f)); frames.append((f, sec))
    try: b = p.chromium.launch(channel="msedge")
    except Exception: b = p.chromium.launch(executable_path=os.environ["CHROME_PATH"]) if os.environ.get("CHROME_PATH") else p.chromium.launch()
    ctx = b.new_context(viewport={"width": 1920, "height": 1080} if VIDEO else {"width": 1366, "height": 768}, accept_downloads=True, reduced_motion="reduce")
    pg = ctx.new_page(); pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(APP + "?reset")
    expect(pg.get_by_role("heading", name="보유 고객")).to_be_visible()
    pg.get_by_label("이름, 차종 검색").fill("520i"); expect(pg.locator("#rawRows tr")).to_have_count(5); pg.get_by_label("이름, 차종 검색").fill("없는차"); expect(pg.get_by_text("맞는 고객이 없습니다")).to_be_visible(); pg.get_by_label("이름, 차종 검색").fill("")
    snap(7)
    # 장면 1 → 2
    pg.get_by_role("button", name="이번 주 연락 대상 고르기").click()
    expect(pg.locator("#s2Pick")).to_have_text("9")
    expect(pg.get_by_role("button", name="확인 필요 11")).to_be_visible()
    expect(pg.get_by_role("button", name="보류 4")).to_be_visible()
    expect(pg.get_by_text("출고 2021-11-12 → 차령 5.1년")).to_be_visible()
    pg.screenshot(path=str(SHOTS / "demo_2_판정.png"))
    snap(10)
    pg.get_by_role("button", name="보류 4").click()
    expect(pg.get_by_text("연락 동의 없음 → 동의 먼저 확인").first).to_be_visible()
    snap(7)
    pg.get_by_role("button", name="연락 추천 9").click()
    # 장면 3: 주인공 고객
    pg.locator("#judgedRows button.link").first.click()
    expect(pg.locator("#c3Title")).to_have_text("이*수 · 520i")
    expect(pg.locator("#draftTag")).to_have_text("AI 초안 · 미리 생성")
    pg.locator("#c3Path button", has_text="연락함").click(); expect(pg.locator("#c3Path [aria-current=step]")).to_have_text("연락함")
    pg.locator("#c3Path button", has_text="연락 전").click()
    snap(12)
    pg.get_by_role("button", name="문구 다시 쓰기").click()           # 키 없이 누르면 안내만
    expect(pg.locator("#toast")).to_contain_text("API 키를 넣으면")
    pg.locator("#draft").fill("")                                     # 빈 문구 저장 막기
    pg.get_by_role("button", name="문구 저장").click()
    expect(pg.locator("#toast")).to_contain_text("문자가 비어 있습니다")
    pg.locator("#draft").fill("고객님, 전주 전시장 박지훈입니다. 보증이 1월 28일에 끝나 그 전에 점검을 권해 드리려고 연락드렸어요. 편하신 날 알려 주세요.")
    pg.get_by_role("button", name="문구 저장").click()
    expect(pg.locator("#draftTag")).to_have_text("저장됨")
    snap(6)
    pg.get_by_role("button", name="다음 추천 고객").click()
    expect(pg.locator("#draftTag")).to_have_text("기본 문구")
    pg.screenshot(path=str(SHOTS / "demo_3_고객.png"))
    # 장면 4: 차령 4 → 3
    pg.keyboard.press("4")
    age = pg.get_by_label("차령 기준")
    age.fill("3")
    expect(pg.locator("#s4Now")).to_have_text("13")
    expect(pg.locator("#s4Was")).to_have_text("9명")
    snap(9)
    age.fill("")                                                     # 빈칸은 무시
    expect(pg.locator("#s4Now")).to_have_text("13")
    age.fill("3"); pg.locator("body").click(position={"x": 5, "y": 5})
    pg.screenshot(path=str(SHOTS / "demo_4_규칙.png"))
    # 장면 5: 내려받기
    pg.keyboard.press("5")
    expect(pg.locator("#s5Pick")).to_have_text("13")
    pg.get_by_label("이*수 연락 단계").select_option("예약 완료")
    expect(pg.locator(".lane").nth(2).locator("h3")).to_contain_text("1")
    expect(pg.locator(".lane").nth(2)).to_contain_text("이*수")
    with pg.expect_download() as dl:
        pg.get_by_role("button", name="연락 목록 내려받기").click()
    d = dl.value; raw = pathlib.Path(d.path()).read_bytes()
    assert raw.startswith(b"\xef\xbb\xbf"), "CSV에 BOM 없음"
    rows = list(csv.reader(io.StringIO(raw.decode("utf-8-sig"))))
    assert d.suggested_filename == "재구매레이더_연락목록_2026-12-18.csv", d.suggested_filename
    assert len(rows) == 14, f"CSV 행 {len(rows)}"
    assert any("박지훈입니다. 보증이 1월 28일" in r[6] and r[5] == "예약 완료" for r in rows), "저장한 문구·상태가 CSV에 없음"
    pg.screenshot(path=str(SHOTS / "demo_5_결과.png"))
    snap(11)
    # 연타, 초기화
    for _ in range(5): pg.get_by_role("button", name="처음으로").click() if pg.get_by_role("button", name="처음으로").is_visible() else None
    pg.keyboard.press("2"); expect(pg.locator("#s2Pick")).to_have_text("9")
    pg.goto(APP + "?scene=3"); expect(pg.locator("#draftTag")).to_have_text("AI 초안 · 미리 생성")
    ctx.close(); b.close()
if VIDEO:
    import subprocess, shutil
    lst = FR / "list.txt"
    lst.write_text("".join(f"file '{f.name}'\nduration {d}\n" for f, d in frames) + f"file '{frames[-1][0].name}'\n", encoding="utf-8")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-vf", "fps=30,format=yuv420p",
                    "-c:v", "libx264", "-movflags", "+faststart", str(SHOTS / "백업영상_데모.mp4")], check=True)
    shutil.rmtree(FR); print("영상:", SHOTS / "백업영상_데모.mp4")
if errs: print("콘솔 오류:", errs); sys.exit(1)
print("시나리오 통과 (판정 9/11/4, 규칙 변경 13명, CSV 13행+BOM)")
