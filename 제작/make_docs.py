# 가짜 서류 PNG와 칸 좌표를 만든다.
# 사용: python -I 제작\make_docs.py   (작업 폴더에서)
# 결과: app/docs/<서류id>.png, app/data.js(신청 목록 + 서류 메타), 제작/truth.json(정답표)
import json, pathlib, sys, html
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from demo_data import applications, documents
from playwright.sync_api import sync_playwright
from PIL import Image, ImageFilter

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "app" / "docs"; OUT.mkdir(parents=True, exist_ok=True)
FONT = (ROOT / "app" / "fonts" / "Pretendard-Regular.woff2").as_uri()
FONTB = (ROOT / "app" / "fonts" / "Pretendard-SemiBold.woff2").as_uri()

CSS = f"""
@font-face {{ font-family: P; src: url('{FONT}'); font-weight: 400; }}
@font-face {{ font-family: P; src: url('{FONTB}'); font-weight: 600; }}
body {{ margin: 0; background: #fff; }}
#doc {{ width: 860px; padding: 28px 32px 30px; font-family: P, 'Malgun Gothic', sans-serif; color: #222; background: #fdfdfb; border: 1px solid #c9c9c4; }}
h1 {{ font-size: 25px; font-weight: 600; text-align: center; margin: 0; letter-spacing: 0.3em; }}
.sub {{ text-align: center; color: #b3261e; font-size: 13px; margin: 6px 0 16px; font-weight: 600; }}
table {{ border-collapse: collapse; width: 100%; font-size: 15px; }}
td {{ border: 1px solid #8f8f8a; padding: 9px 11px; height: 22px; }}
td.k {{ background: #f0f0ea; width: 132px; color: #444; }}
.foot {{ margin-top: 16px; font-size: 13px; color: #555; display: flex; justify-content: space-between; }}
"""

def page_html(doc):
    f = doc["fields"]; t = doc["type"]
    cell = lambda k, span=1: f'<td data-f="{html.escape(k)}" colspan="{span}">{html.escape(str(f[k]))}</td>'
    if t == "자동차등록증":
        rows = f"""
<tr><td class="k">자동차등록번호</td>{cell('자동차등록번호')}<td class="k">차명</td>{cell('차명')}</tr>
<tr><td class="k">차대번호</td>{cell('차대번호', 3)}</tr>
<tr><td class="k">최초등록일</td>{cell('최초등록일')}<td class="k">용도</td><td>자가용</td></tr>
<tr><td class="k">소유자 성명</td>{cell('소유자')}<td class="k">생년월일</td>{cell('생년월일')}</tr>
<tr><td class="k">사용본거지</td>{cell('사용본거지', 3)}</tr>"""
        title, foot = "자동차등록증", "<span>위와 같이 등록하였음을 증명합니다. (견본)</span><span>시연시장</span>"
    else:
        rows = f"""
<tr><td class="k">상호</td>{cell('상호')}<td class="k">대표자</td>{cell('대표자')}</tr>
<tr><td class="k">등록번호</td>{cell('등록번호')}<td class="k">개업연월일</td>{cell('개업연월일')}</tr>
<tr><td class="k">사업장 소재지</td>{cell('사업장 소재지', 3)}</tr>
<tr><td class="k">업태</td>{cell('업태')}<td class="k">종목</td>{cell('종목')}</tr>
<tr><td class="k">발급일</td>{cell('발급일', 3)}</tr>"""
        title, foot = "사업자등록증", "<span>(견본) 위와 같이 등록되었음을 확인합니다.</span><span>시연세무서장</span>"
    return f"""<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><style>{CSS}</style></head>
<body><div id="doc"><h1>{title}</h1><div class="sub">시연용 가짜 서류 · 실제 정보 아님</div>
<table>{rows}</table><div class="foot">{foot}</div></div></body></html>"""

def main():
    apps = applications()
    docs = documents(apps)
    meta, truth = {}, {}
    with sync_playwright() as p:
        b = p.chromium.launch(channel="msedge")
        pg = b.new_page(viewport={"width": 1000, "height": 800}, device_scale_factor=1.5)
        for did, d in docs.items():
            if d["missing"]:
                continue
            pg.set_content(page_html(d)); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(120)
            el = pg.locator("#doc")
            box = el.bounding_box()
            boxes = pg.evaluate("""() => { const d = document.querySelector('#doc').getBoundingClientRect(); const o = {};
              document.querySelectorAll('[data-f]').forEach(c => { const r = c.getBoundingClientRect();
                o[c.dataset.f] = [ (r.left-d.left)/d.width, (r.top-d.top)/d.height, r.width/d.width, r.height/d.height ].map(v => +v.toFixed(4)); });
              return o; }""")
            path = OUT / f"{did}.png"
            el.screenshot(path=str(path))
            if d["blur"]:
                im = Image.open(path)
                W, H = im.size
                for k in d["blur"]:
                    x, y, w, h = boxes[k]
                    region = (int(x * W), int(y * H), int((x + w) * W), int((y + h) * H))
                    im.paste(im.crop(region).filter(ImageFilter.GaussianBlur(7)), region)
                im.save(path)
            meta[did] = {"app": d["app"], "type": d["type"], "img": f"docs/{did}.png", "boxes": boxes,
                         "w": round(box["width"]), "h": round(box["height"])}
            truth[did] = {"type": d["type"], "fields": d["fields"], "blur": d["blur"]}
            print("만듦", path.name)
        b.close()
    (ROOT / "app" / "data.js").write_text(
        "// 자동 생성: 제작/make_docs.py. 전부 가짜 데이터(시연용)\n"
        "window.DEMO_APPS = " + json.dumps(apps, ensure_ascii=False, indent=1) + ";\n"
        "window.DOC_META = " + json.dumps(meta, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
    (ROOT / "제작" / "truth.json").write_text(json.dumps(truth, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"서류 {len(meta)}장, 신청 {len(apps)}건")

if __name__ == "__main__":
    main()
