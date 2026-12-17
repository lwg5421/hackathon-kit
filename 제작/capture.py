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
# 덱 6장용: 장면 3의 오른쪽 상세 영역만 자른다(CSS px × 2)
from PIL import Image
im = Image.open(ROOT / "shots" / "deck_scene3.png")
box = pg_box = (770 * 2, 166 * 2, 1418 * 2, 852 * 2)
im.crop(box).save(ROOT / "shots" / "deck_scene3_detail.png")
print("자름", box)
