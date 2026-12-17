# 제출 파일 만들기: 최종제출\지원금검토비서\ 에 실행물을 복사하고, 최종제출 전체를 ZIP으로 묶는다.
# 사용: python -I -X utf8 제작\package.py  → ax-salesops_제출.zip (작업 폴더 바로 아래)
import pathlib, shutil, zipfile
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "최종제출"
RUN = OUT / "지원금검토비서"
ZIP = ROOT / "ax-salesops_제출.zip"
skip = shutil.ignore_patterns("__pycache__", "_tmp", "*.pyc")

if RUN.exists():
    shutil.rmtree(RUN)
RUN.mkdir(parents=True)
shutil.copytree(ROOT / "app", RUN / "app", ignore=skip)
shutil.copytree(ROOT / "server", RUN / "server", ignore=skip)
shutil.copy2(ROOT / "시작.bat", RUN / "시작.bat")

allowed = {"기획서.pptx", "기획서.pdf", "README.md", "지원금검토비서"}
extra = [p.name for p in OUT.iterdir() if p.name not in allowed]
if extra:
    raise SystemExit(f"최종제출에 정해진 것 말고 다른 파일이 있어요: {extra}")

if ZIP.exists():
    ZIP.unlink()
n = 0
with zipfile.ZipFile(ZIP, "w", zipfile.ZIP_DEFLATED) as z:
    for p in sorted(OUT.rglob("*")):
        if p.is_file():
            z.write(p, pathlib.Path("최종제출") / p.relative_to(OUT)); n += 1
print(f"{ZIP} ({ZIP.stat().st_size // 1024} KB, 파일 {n}개)")
