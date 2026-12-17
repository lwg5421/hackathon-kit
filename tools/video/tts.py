# 대사 한 줄씩 edge-tts로 MP3를 만들고, 길이(초)와 단어 타이밍을 narration.json에 적는다.
# 사용: python tts.py <out_dir> [voice]
import asyncio, json, sys, pathlib
import edge_tts

LINES = [
    "매달 말, 지원금 서류 이백 건을 사람이 한 장씩 대조합니다.",
    "차대번호 한 자리가 틀리면, 지원금 전체가 반려됩니다.",
    "이제 서류를 올리면, 빠진 칸이 바로 빨간색으로 표시됩니다.",
    "하루 걸리던 검토가 십 분으로 줄었습니다.",
]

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
    voice = sys.argv[2] if len(sys.argv) > 2 else "ko-KR-SunHiNeural"
    items = []
    for i, text in enumerate(LINES):
        p = out / f"line{i:02d}.mp3"
        words = await one(text, voice, p)
        items.append({"i": i, "text": text, "file": p.name, "words": words})
    (out / "narration.json").write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding="utf-8")
    print("ok", len(items))

asyncio.run(main())
