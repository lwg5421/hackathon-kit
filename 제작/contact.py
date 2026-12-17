# 장별 PNG를 한 장으로 모아 본다(검수용).
import pathlib, sys
from PIL import Image
d = pathlib.Path(sys.argv[1]); out = pathlib.Path(sys.argv[2]); cols = int(sys.argv[3]) if len(sys.argv) > 3 else 3
files = sorted(d.glob("slide-*.png"))
W = 760
ims = [Image.open(f).convert("RGB") for f in files]
H = int(ims[0].height * W / ims[0].width)
rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGB", (cols * W + (cols + 1) * 8, rows * H + (rows + 1) * 8), (120, 120, 120))
for i, im in enumerate(ims):
    r, c = divmod(i, cols)
    sheet.paste(im.resize((W, H)), (8 + c * (W + 8), 8 + r * (H + 8)))
sheet.save(out)
print(out, sheet.size)
