import os
# 확인 묶음. 커밋 전마다 돌린다.
# 사용: python check.py            → 장면별 1366×768 스크린샷과 모든 검사
#       python check.py --all      → 해상도 4종(1280×720, 1366×768, 1536×864, 1920×1080)
# 결과: shots/ 에 PNG, 마지막 줄에 "문제 N개". 0개가 아니면 고친다.
import re, sys, pathlib
try: sys.stdout.reconfigure(encoding="utf-8")  # 한글 Windows 콘솔(cp949)에서 기호 때문에 멈추지 않게
except Exception: pass
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent
APP = ROOT / "app" / "index.html"
SHOTS = ROOT / "shots"; SHOTS.mkdir(exist_ok=True)
SIZES = [(1280, 720), (1366, 768), (1536, 864), (1920, 1080)] if "--all" in sys.argv else [(1366, 768)]
BANNED = ["TODO", "undefined", "NaN", "null", "lorem", "(채울 곳)", "\\u"]
BANNED_WORD = re.compile(r"\btest\b", re.I)

problems = []
def bad(msg): problems.append(msg); print("  ✗", msg)

# 화면 요소의 겹침, 넘침, 화면 밖, 대비를 세는 브라우저 쪽 코드
MEASURE = r"""
() => {
  const out = {overlap: [], overflow: [], offscreen: [], contrast: []};
  const vis = el => { const s = getComputedStyle(el); const r = el.getBoundingClientRect();
    return s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > 0 && r.width > 0 && r.height > 0; };
  const name = el => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : '');
  const leaves = [...document.querySelectorAll('body *')].filter(el => vis(el) && !el.closest('#__err') &&
    [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) );
  const W = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > W + 1) out.offscreen.push('가로 스크롤 생김');
  for (const el of leaves) {
    const r = el.getBoundingClientRect();
    if (r.right > W + 1 || r.left < -1) out.offscreen.push(name(el));
    if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX !== 'auto' && getComputedStyle(el).overflowX !== 'scroll' && el.clientWidth > 0) out.overflow.push(name(el));
  }
  const fixed = el => { for (let e = el; e; e = e.parentElement) if (getComputedStyle(e).position === 'fixed') return true; return false; };
  for (let i = 0; i < leaves.length; i++) for (let j = i + 1; j < leaves.length; j++) {
    const a = leaves[i], b = leaves[j];
    if (a.contains(b) || b.contains(a) || fixed(a) || fixed(b)) continue;
    const p = a.getBoundingClientRect(), q = b.getBoundingClientRect();
    const w = Math.min(p.right, q.right) - Math.max(p.left, q.left), h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
    if (w > 2 && h > 2) out.overlap.push(name(a) + ' ↔ ' + name(b));
  }
  const rgb = c => (c.match(/[\d.]+/g) || []).map(Number);
  const lum = ([r, g, b]) => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const bgOf = el => { for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length >= 3 && (c[3] === undefined || c[3] > 0.5)) return c; } return [255, 255, 255]; };
  for (const el of leaves) {
    const fg = rgb(getComputedStyle(el).color), bg = bgOf(el);
    const L1 = lum(fg), L2 = lum(bg), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const size = parseFloat(getComputedStyle(el).fontSize), weight = +getComputedStyle(el).fontWeight;
    const need = (size >= 24 || (size >= 18.66 && weight >= 700)) ? 3 : 4.5;
    if (ratio < need) out.contrast.push(name(el) + ' ' + ratio.toFixed(2) + ':1');
  }
  return out;
}
"""

def scene_count(page):
    return page.evaluate("document.querySelectorAll('[data-scene]').length") or 1

with sync_playwright() as p:
    try: browser = p.chromium.launch(channel="msedge")
    except Exception:  # Edge가 없는 환경(리눅스 클라우드): CHROME_PATH의 크로미움으로 대신 연다
        browser = p.chromium.launch(executable_path=os.environ["CHROME_PATH"]) if os.environ.get("CHROME_PATH") else p.chromium.launch()
    for (w, h) in SIZES:
        ctx = browser.new_context(viewport={"width": w, "height": h}, reduced_motion="reduce")
        page = ctx.new_page()
        errors = []
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(APP.as_uri() + "?reset&debug"); page.wait_for_timeout(500)
        n = scene_count(page)
        for s in range(1, n + 1):
            page.goto(APP.as_uri() + f"?scene={s}&debug"); page.wait_for_timeout(600)
            page.evaluate("document.fonts.ready")
            shot = SHOTS / f"scene{s}_{w}x{h}.png"
            page.screenshot(path=str(shot))
            print(f"장면 {s} @ {w}×{h} → {shot.name}")
            text = page.inner_text("body")
            for word in BANNED:
                if word in text: bad(f"장면 {s} @{w}: 화면에 '{word}'")
            if BANNED_WORD.search(text): bad(f"장면 {s} @{w}: 화면에 'test'")
            m = page.evaluate(MEASURE)
            for k, label in (("overlap", "겹침"), ("overflow", "넘침"), ("offscreen", "화면 밖"), ("contrast", "대비 부족")):
                for item in m[k][:5]: bad(f"장면 {s} @{w}: {label} {item}")
        for e in dict.fromkeys(errors): bad(f"@{w}: 콘솔 오류 {e}")  # 같은 오류는 한 번만
        ctx.close()
    browser.close()

# 파일 검사: :root 밖에 직접 적힌 색, 외부 주소, 키처럼 보이는 문자열
src = APP.read_text(encoding="utf-8")
css_outside_root = re.sub(r":root\s*\{[^}]*\}", "", src)
hexes = sorted(set(re.findall(r"[:,(\"']\s*(#[0-9A-Fa-f]{3,8})\b(?![\w-])", css_outside_root)))
if hexes: bad("':root' 밖에 직접 적힌 색: " + ", ".join(hexes[:8]))

# AI 티 검사 (지침/10_벤치마킹.md 의 금지 목록)
css = "\n".join(re.findall(r"<style[^>]*>(.*?)</style>", src, re.S | re.I)) + "\n" + "\n".join(re.findall(r'style="([^"]*)"', src))
ai_rules = [
    (r"(linear|radial|conic)-gradient\(", "그라데이션"),
    (r"backdrop-filter", "유리(blur) 효과"),
    (r"background-clip\s*:\s*text", "그라데이션 글자"),
    (r"transition\s*:\s*all\b", "transition: all"),
    (r":hover[^{]*\{[^}]*translateY", "마우스 올리면 떠오르기"),
    (r"(?i)#(6366f1|4f46e5|8b5cf6|7c3aed|a855f7)\b", "보라·인디고 기본색"),
    (r"(?i)#(3b82f6|2563eb|1a73e8|1b64da|10b981|22c55e|f59e0b|ef4444)\b", "AI 기본 팔레트 색(쨍한 파랑·초록·노랑·빨강)"),
]
for pat, label in ai_rules:
    if re.search(pat, css): bad(f"AI 티: {label}")
for r in re.findall(r"(?:border-radius|--r-[\w-]+)\s*:\s*(\d+)px", css):
    if int(r) > 12: bad(f"AI 티: 둥글기 {r}px (12px 이하로)"); break
for blur in re.findall(r"box-shadow\s*:[^;}]*?-?\d+(?:px)?\s+-?\d+(?:px)?\s+(\d+)px", css):
    if int(blur) >= 16: bad(f"AI 티: 뿌연 큰 그림자(번짐 {blur}px)"); break
body_text = re.sub(r"<(script|style)[^>]*>.*?</\1>", "", src, flags=re.S | re.I)
emoji = re.findall(r"[\U0001F300-\U0001FAFF☀-➿⭐⬆↔-⇿]", body_text + "\n".join(re.findall(r"[\"'`]([^\"'`\n]*)[\"'`]", src)))
if emoji: bad("AI 티: 이모지·기호 아이콘 " + " ".join(sorted(set(emoji))[:8]) + " (SVG 아이콘이나 글자로)")
for w in ("혁신적인", "스마트한", "한눈에", "손쉽게", "새로운 가능성"):
    if w in src: bad(f"AI 티: 빈말 문구 '{w}'")

# impeccable 검사기(디자이너가 만든 AI 티 규칙 62개). 없으면 건너뛴다.
import json, os, subprocess
IMP = pathlib.Path(os.environ.get("IMPECCABLE_PATH") or r"C:\dev\deck-tools\node_modules\.bin\impeccable.cmd")
if IMP.exists():
    r = subprocess.run([str(IMP), "detect", "--json", str(APP)], capture_output=True, text=True,
                       encoding="utf-8", errors="replace", env={**os.environ, "DO_NOT_TRACK": "1"}, timeout=180)
    try: found = json.loads(r.stdout or "[]")
    except ValueError: found = None; print("  impeccable 결과를 읽지 못했다:", (r.stdout + r.stderr)[:200])
    for f in found or []:
        bad(f"impeccable [{f.get('antipattern')}] {f.get('line', '')}줄 {f.get('snippet', '')[:80]} → {f.get('name')}")
else:
    print("  (impeccable 검사기가 없어 건너뜀: cd C:\\dev\\deck-tools; npm install impeccable)")
for u in sorted(set(re.findall(r"https?://[^\s\"')]+", src))):
    if "api.anthropic.com" not in u: bad("외부 주소: " + u)
if re.search(r"sk-ant-[A-Za-z0-9_-]{10,}", src): bad("API 키로 보이는 문자열이 있다")

# 덱 검사: 최종제출의 PPTX 안에 채우지 않은 칸이나 금지 글자가 남았는지
import zipfile
for deck in sorted((ROOT / "최종제출").glob("*.pptx")) if (ROOT / "최종제출").exists() else []:
    with zipfile.ZipFile(deck) as z:
        for n in sorted(z.namelist()):
            if not (n.startswith("ppt/slides/slide") and n.endswith(".xml")): continue
            xml = z.read(n).decode("utf-8", "ignore")
            for word in ("(채울 곳)", "TODO", "undefined", "NaN", "lorem"):
                if word in xml: bad(f"{deck.name} {n.split('/')[-1]}: '{word}' 남음")
            for word in ("시너지", "인사이트", "패러다임", "게임 체인저", "한 단계 도약", "시사하는 바", "주목할 만", "압도적", "획기적", "혁신적", "완벽한", "극대화", "새로운 가능성", "핵심 동력"):
                if word in xml: bad(f"{deck.name} {n.split('/')[-1]}: AI 티 문구 '{word}'")

print(f"\n문제 {len(problems)}개")
sys.exit(1 if problems else 0)
