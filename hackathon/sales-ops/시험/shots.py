# 장면별 화면 캡처(1920x1080, 2배) → shots/
import os, pathlib
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; (R / "shots").mkdir(exist_ok=True)
with sync_playwright() as p:
    kw = {"executable_path": os.environ["CHROME_PATH"]} if os.environ.get("CHROME_PATH") else {}
    b = p.chromium.launch(**kw); pg = b.new_page(viewport={"width": 1600, "height": 900}, device_scale_factor=2)
    for n in range(1, 7):
        pg.goto((R / "app" / "index.html").as_uri() + f"?scene={n}"); pg.wait_for_timeout(300)
        pg.screenshot(path=str(R / "shots" / f"scene{n}.png"))
    b.close()
print("ok")
