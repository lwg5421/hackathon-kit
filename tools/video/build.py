# 대사 MP3들 → 타임라인 → 내레이션 WAV → HTML seek(t) 프레임 → H.264 MP4(소리 포함)
# 사용: python build.py <work_dir>   (work_dir 안에 tts/narration.json, tts/*.mp3, photo.jpg, index.html, fonts/*.woff2)
import json, subprocess, sys, wave, pathlib, time
import imageio_ffmpeg
from playwright.sync_api import sync_playwright

FF = imageio_ffmpeg.get_ffmpeg_exe()
W = pathlib.Path(sys.argv[1]); FPS = 30; LEAD = 0.6; GAP = 0.45; TAIL = 2.0

def dur(mp3):
    wav = mp3.with_suffix(".wav")
    subprocess.run([FF, "-y", "-v", "error", "-i", str(mp3), "-ar", "48000", "-ac", "2", str(wav)], check=True)
    with wave.open(str(wav)) as w: return w.getnframes() / w.getframerate(), wav

items = json.loads((W / "tts/narration.json").read_text(encoding="utf-8"))
t = LEAD; tl = []
for it in items:
    d, wav = dur(W / "tts" / it["file"])
    tl.append({"start": round(t, 3), "end": round(t + d, 3), "text": it["text"], "words": it["words"], "wav": str(wav)})
    t += d + GAP
TOTAL = round(t - GAP + TAIL, 3)

# 1) 내레이션 합치기: 각 줄을 시작 시각만큼 밀고(adelay) 섞은 뒤 음량 맞춤(loudnorm -16 LUFS)
args = [FF, "-y", "-v", "error"]
for s in tl: args += ["-i", s["wav"]]
fc = "".join(f"[{i}]adelay={int(s['start']*1000)}|{int(s['start']*1000)}[a{i}];" for i, s in enumerate(tl))
fc += "".join(f"[a{i}]" for i in range(len(tl))) + f"amix=inputs={len(tl)}:normalize=0,apad,atrim=0:{TOTAL},loudnorm=I=-16:TP=-1.5:LRA=11[out]"
subprocess.run(args + ["-filter_complex", fc, "-map", "[out]", "-ar", "48000", str(W / "narration.wav")], check=True)

# 2) 자막 파일(SRT)도 남긴다 — ffmpeg 번인·플랫폼 업로드용
def ts(x): h=int(x//3600); m=int(x%3600//60); s=x%60; return f"{h:02d}:{m:02d}:{s:06.3f}".replace(".", ",")
(W / "subs.srt").write_text("".join(f"{i+1}\n{ts(s['start'])} --> {ts(s['end']+0.3)}\n{s['text']}\n\n" for i, s in enumerate(tl)), encoding="utf-8")

# 3) HTML에 타임라인 주입
html = (W / "index.html").read_text(encoding="utf-8")
html = html.replace("/*TIMELINE*/[]", json.dumps([{k: s[k] for k in ("start","end","text","words")} for s in tl], ensure_ascii=False)).replace("/*DURATION*/0", str(TOTAL))
(W / "index.built.html").write_text(html, encoding="utf-8")

# 4) 프레임을 JPEG로 찍어 ffmpeg에 파이프 → libx264 + AAC 한 번에
N = int(TOTAL * FPS); out = W / "video.mp4"
ff = subprocess.Popen([FF, "-y", "-v", "error", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "mjpeg", "-i", "pipe:0",
                       "-i", str(W / "narration.wav"),
                       "-vf", "scale=in_range=pc:out_range=tv,format=yuv420p",  # JPEG(풀레인지) → 방송 레인지: 휴대폰·SNS 호환
                       "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-r", str(FPS),
                       "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", str(out)], stdin=subprocess.PIPE)
t0 = time.time()
with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge", args=["--allow-file-access-from-files"])
    pg = b.new_page(viewport={"width": 1920, "height": 1080})
    pg.goto((W / "index.built.html").as_uri()); pg.wait_for_load_state("networkidle")
    pg.evaluate("document.fonts.ready")
    for i in range(N):
        pg.evaluate(f"window.seek({i / FPS})")
        ff.stdin.write(pg.screenshot(type="jpeg", quality=92))
    b.close()
ff.stdin.close(); ff.wait()
print(f"frames={N} total={TOTAL}s render={time.time()-t0:.1f}s -> {out}")
