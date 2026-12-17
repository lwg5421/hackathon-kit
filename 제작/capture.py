# 덱에 넣을 앱 화면을 1440×860, 2배 해상도로 찍는다(미리 읽은 결과 상태).
import pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
url = (ROOT / "app" / "index.html").as_uri()
with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge")
    pg = b.new_page(viewport={"width": 1440, "height": 860}, device_scale_factor=2)
    for n in (3, 5, 6):
        pg.goto(url + f"?scene={n}"); pg.wait_for_timeout(500); pg.evaluate("document.fonts.ready")
        pg.screenshot(path=str(ROOT / "shots" / f"deck_scene{n}.png"))
        print("찍음", n)
    b.close()
# 덱 6장용: 장면 3의 상세 칸을 위에서 'SC에게 보낼 문구' 상자 끝까지 자른다(버튼이 잘리지 않게)
with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge")
    pg = b.new_page(viewport={"width": 1440, "height": 1100}, device_scale_factor=2)
    pg.goto(url + "?scene=3"); pg.wait_for_timeout(500); pg.evaluate("document.fonts.ready")
    d = pg.locator("#detail").bounding_box(); t = pg.locator("#draft").bounding_box()
    clip = {"x": d["x"] + 1, "y": d["y"] + 1, "width": d["width"] - 2, "height": t["y"] + t["height"] + 16 - d["y"] - 1}  # 칸 테두리는 빼고 덱에서 틀을 그림
    pg.screenshot(path=str(ROOT / "shots" / "deck_scene3_detail.png"), clip=clip)
    print("자름", clip)
    b.close()
