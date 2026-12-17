# 백업 영상: 데모 순서대로 누르며 화면을 찍고 ffmpeg로 잇는다 → 최종제출/백업영상_데모.mp4
import os, pathlib, subprocess, shutil
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; F = R / "shots" / "video"; shutil.rmtree(F, ignore_errors=True); F.mkdir(parents=True)
frames = []
def snap(pg, sec, cap):
    pg.evaluate("""c=>{let b=document.getElementById('__cap');if(!b){b=document.createElement('div');b.id='__cap';b.style.cssText='position:fixed;left:16px;bottom:16px;z-index:9999;background:#1E2228;color:#fff;font:600 18px Pretendard,sans-serif;padding:8px 14px;border-radius:4px';document.body.appendChild(b)}b.textContent=c}""", cap)
    p = F / f"f{len(frames):02d}.png"; pg.screenshot(path=str(p)); frames.append((p, sec))
with sync_playwright() as p:
    kw = {"executable_path": os.environ["CHROME_PATH"]} if os.environ.get("CHROME_PATH") else {}
    b = p.chromium.launch(**kw); pg = b.new_page(viewport={"width": 1440, "height": 860}, accept_downloads=True)
    pg.goto((R / "app" / "index.html").as_uri()); pg.add_style_tag(content="#reset{display:none!important}")
    snap(pg, 6, "1 - 홈: AI가 08:30 공문 3건 읽고 94건 판정, 사람이 결정할 건 23건")
    pg.click('button[data-nav="subsidy"]'); snap(pg, 3, "2 - 지원금 정산: 지금은 12-01 기준 판정")
    pg.click("#noticeBtn"); snap(pg, 7, "2 - AI 초안(실제 Claude 저장본): 조건마다 공문 인용")
    pg.click("#confirmBtn"); pg.wait_for_timeout(1000); snap(pg, 5, "3 - 조건표 확정 → 전 건 다시 판정: 바뀐 건 9건")
    pg.click('tr[data-id="P-2612003"]'); snap(pg, 7, "3 - 걸린 조건·근거 + AI 보완 요청 문구")
    pg.click("#tabRules"); pg.fill('[data-k="deliveryBy"]', "2026-12-26"); snap(pg, 4, "4 - 본사 협의로 출고 기한 12-26 수정")
    pg.click("#confirmBtn"); snap(pg, 4, "4 - 다시 판정: 바뀐 건 3건, 수정 기록 남김")
    pg.click("#tabInbox"); pg.click('[data-filter="hold"]'); pg.click('tr[data-id="P-2612034"]')
    pg.fill("#memo", "DMS 차량 정보에서 X3 20d 확인"); snap(pg, 4, "5 - 보류 건: 메모 남기기")
    pg.click('[data-decide="예외 승인"]'); pg.wait_for_timeout(2500); snap(pg, 5, "5 - 예외 승인 · 40건 중 사람이 볼 건 15건")
    pg.click('button[data-nav="home"]'); snap(pg, 4, "6 - 홈으로: 지원금 확정 반영")
    pg.click('tr[data-nav="delivery"] .btn'); pg.click("#noticeBtn"); snap(pg, 4, "6 - 출고 서류 점검: 같은 엔진, AI 초안")
    pg.click("#confirmBtn"); pg.wait_for_timeout(800); pg.click('tr[data-id="D-122306"]'); snap(pg, 6, "6 - 바뀐 건 8건 · 탁송 요청 기한 근거")
    b.close()
lst = F / "list.txt"; lst.write_text("".join(f"file '{p}'\nduration {s}\n" for p, s in frames) + f"file '{frames[-1][0]}'\n")
out = R / "최종제출" / "백업영상_데모.mp4"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-vf", "fps=30,format=yuv420p", "-c:v", "libx264", str(out)], check=True)
print("ok", out.stat().st_size)
