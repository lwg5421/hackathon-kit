# 대사 한 줄씩 edge-tts로 MP3를 만들고, 길이(초)와 단어 타이밍을 narration.json에 적는다.
# 사용: python tts.py <work_dir>/tts [voice]   (work_dir/대사.txt 를 한 줄에 한 문장으로 먼저 쓴다)
import asyncio, json, sys, pathlib
import edge_tts

LINES = []  # <out_dir>의 위 폴더에 있는 대사.txt에서 읽는다 (한 줄에 한 문장)

async def one(text, voice, path):
    c = edge_tts.Communicate(text, voice, rate="+0%", boundary="WordBoundary")
    words = []
    with open(path, "wb") as f:
        async for ch in c.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                words.append({"t": ch["offset"] / 1e7, "d": ch["duration"] / 1e7, "w": ch["text"]})
    return words

async def main():
    out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
    voice = sys.argv[2] if len(sys.argv) > 2 else "ko-KR-InJoonNeural"
    src = out.parent / "대사.txt"
    if not src.exists(): sys.exit(f"대사 파일이 없습니다: {src}")
    LINES[:] = [l.strip() for l in src.read_text(encoding="utf-8").splitlines() if l.strip()]
    items = []
    for i, text in enumerate(LINES):
        p = out / f"line{i:02d}.mp3"
        words = await one(text, voice, p)
        items.append({"i": i, "text": text, "file": p.name, "words": words})
    (out / "narration.json").write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding="utf-8")
    print("ok", len(items))

asyncio.run(main())
