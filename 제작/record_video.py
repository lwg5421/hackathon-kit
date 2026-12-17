# 백업 영상: 서버를 켠 상태에서 데모를 실제로 눌러 60~90초 영상으로 남긴다(실시간 AI 포함).
# 사용: python -X utf8 제작\record_video.py  → shots\데모_백업영상.webm
import pathlib, shutil, time
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
SHOTS = ROOT / "shots"
VID = ROOT / "server" / "_tmp" / "video"
URL = "http://127.0.0.1:8765/"
W, H = 1366, 768

OVERLAY = """
(() => {
  const add = () => {
    const c = document.createElement('div'); c.id = '__cur';
    c.style.cssText = 'position:fixed;left:-40px;top:-40px;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:rgba(47,74,109,.28);border:2px solid #2F4A6D;z-index:99999;pointer-events:none;transition:transform .12s';
    const s = document.createElement('div'); s.id = '__cap';
    s.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);background:rgba(30,34,40,.88);color:#fff;font:600 20px Pretendard,sans-serif;padding:10px 20px;border-radius:8px;z-index:99999;pointer-events:none;display:none';
    document.body.append(c, s);
    addEventListener('mousemove', e => { c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; }, true);
    addEventListener('mousedown', () => c.style.transform = 'scale(.7)', true);
    addEventListener('mouseup', () => c.style.transform = '', true);
  };
  if (document.body) add(); else addEventListener('DOMContentLoaded', add);
})();
"""

def cap(pg, text):
    pg.evaluate("t => { const s = document.getElementById('__cap'); s.textContent = t; s.style.display = t ? 'block' : 'none'; }", text)

def click(pg, loc, after=2000):
    box = loc.bounding_box()
    pg.mouse.move(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2, steps=18)
    pg.wait_for_timeout(250)
    loc.click(); pg.wait_for_timeout(after)

if VID.exists(): shutil.rmtree(VID)
t_start = time.time()
with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge")
    ctx = b.new_context(viewport={"width": W, "height": H}, record_video_dir=str(VID), record_video_size={"width": W, "height": H})
    ctx.add_init_script(OVERLAY)
    pg = ctx.new_page()
    pg.goto(URL); pg.wait_for_timeout(1200)
    pg.wait_for_function("() => !document.querySelector('#conn').textContent.includes('확인 중')", timeout=45000)
    assert "실시간" in pg.inner_text("#conn"), "서버(실시간 AI)가 꺼져 있어요"
    pg.mouse.move(W / 2, H / 2)

    cap(pg, "단계 1 - 검토할 차량 지원금 신청 24건, 아직 검토 전 (시연용 가짜 데이터)"); pg.wait_for_timeout(3000)
    cap(pg, "단계 2 - 도착 때 AI가 읽어 둔 값을 규칙 7개와 대조")
    click(pg, pg.locator("#btnReview"), 2600); pg.wait_for_timeout(1500)

    cap(pg, "단계 3 - 걸린 건: 등록증 소유자와 신청 고객 이름이 다름")
    click(pg, pg.locator("#rows tr[data-id='DEMO-007']"), 3000)
    pg.mouse.move(1000, 560, steps=12); pg.wait_for_timeout(1200)
    cap(pg, "단계 3 - 담당자가 근거를 보고 확정, 기록이 남음")
    click(pg, pg.get_by_role("button", name="보완 요청으로 확정"), 2000)
    cap(pg, "단계 3 - 종목의 '리스'로 보류된 건: 기계 리스 회사라 담당자가 정상 확정, 따로 셈")
    click(pg, pg.locator("#rows tr[data-id='DEMO-020']"), 2200)
    click(pg, pg.get_by_role("button", name="정상으로 확정"), 2000)

    cap(pg, "단계 4 - 새로 들어온 서류를 Claude가 지금 읽음")
    click(pg, pg.get_by_role("button", name="새 서류 읽히기"), 1500)
    click(pg, pg.get_by_role("button", name="샘플 서류로 읽히기"), 300)
    pg.wait_for_function("() => document.querySelector('#rows').innerText.includes('DEMO-025')", timeout=90000)
    cap(pg, "단계 4 - 읽은 값으로 바로 판정: 정상"); pg.wait_for_timeout(3000)

    cap(pg, "단계 5 - 본사 공문을 붙여 넣으면 AI가 규칙 변경안을 만듦")
    click(pg, pg.get_by_role("button", name="규칙"), 1500)
    click(pg, pg.get_by_role("button", name="샘플 공문 붙여넣기"), 1500)
    click(pg, pg.get_by_role("button", name="AI로 규칙 변경안 만들기"), 300)
    pg.wait_for_selector("#btnApply", timeout=120000)
    cap(pg, "단계 5 - 바뀐 조건 2개와 시행일을 공문 문장과 함께 보여 줌"); pg.wait_for_timeout(4000)
    cap(pg, "단계 5 - 적용하면 25건을 다시 판정, 2건이 바뀜(시행일 전 11건은 기존 기준)")
    click(pg, pg.get_by_role("button", name="변경안 적용"), 3000)

    cap(pg, "단계 6 - 건당 12분 → 4분(가정), 확정 기록·AI와 다르게 정한 건수, 결과 내려받기")
    click(pg, pg.get_by_role("button", name="결과", exact=True), 3000)
    pg.mouse.move(1150, 420, steps=12); pg.wait_for_timeout(3000)
    cap(pg, ""); pg.wait_for_timeout(500)
    video = pg.video
    ctx.close(); b.close()
    src = pathlib.Path(video.path())
out = SHOTS / "데모_백업영상.webm"
shutil.copy(src, out)
shutil.rmtree(VID, ignore_errors=True)
print(f"저장: {out} ({out.stat().st_size // 1024} KB), 녹화 {time.time() - t_start:.0f}초")
