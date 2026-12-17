# 덱용 앱 화면 캡처(1440x860, 배율 2, 초기화 버튼 숨김) → 소재/
import os, pathlib
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; (R / "소재").mkdir(exist_ok=True)
with sync_playwright() as p:
    kw = {"executable_path": os.environ["CHROME_PATH"]} if os.environ.get("CHROME_PATH") else {}
    b = p.chromium.launch(**kw); pg = b.new_page(viewport={"width": 1440, "height": 860}, device_scale_factor=2)
    for n, name in [(1, "app_1_홈"), (2, "app_2_조건표초안"), (3, "app_3_다시판정"), (5, "app_5_예외승인"), (6, "app_6_출고서류")]:
        pg.goto((R / "app" / "index.html").as_uri() + f"?scene={n}"); pg.add_style_tag(content="#reset{display:none!important}"); pg.wait_for_timeout(300)
        pg.screenshot(path=str(R / "소재" / f"{name}.png"))
    b.close()
print("ok")
