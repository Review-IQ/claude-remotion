"""
Character videos: cut a pose out of its plain background, free and locally, with rembg (BiRefNet lite).

    .venv-tools/Scripts/python -I scripts/characters/cutout.py characters/raw/r-point.png public/characters/r/point.png
    .venv-tools/Scripts/python -I scripts/characters/cutout.py <in> <out> [--model birefnet-general]

It trims to the character with a small margin and caps the height at 1600 px, so every pose is a tight transparent
PNG whose bottom edge is where the feet (or the ghost's hem) end: the video stands each pose on that edge.
Background labels such as SiliconFlow's "AI生成" sit apart from the character and are dropped with the background.

Setup once (from the repo root):  python -m venv .venv-tools && .venv-tools/Scripts/python -m pip install "rembg[cpu]" pillow
"""
import sys

from PIL import Image
from rembg import new_session, remove

args = [a for a in sys.argv[1:] if not a.startswith("--")]
model = "birefnet-general-lite"
if "--model" in sys.argv:
    model = sys.argv[sys.argv.index("--model") + 1]
    args = [a for a in args if a != model]
if len(args) != 2:
    sys.exit(__doc__)
src, dst = args

img = Image.open(src).convert("RGBA")
cut = remove(img, session=new_session(model), post_process_mask=True)

# Drop faint specks (stray shadow, the corner label) so the trim box hugs the character.
alpha = cut.getchannel("A").point(lambda a: 0 if a < 24 else a)
cut.putalpha(alpha)
box = alpha.getbbox()
if not box:
    sys.exit(f"Nothing left after the cut-out: {src}")
pad = max(8, int(0.02 * max(cut.size)))
l, t, r, b = box
cut = cut.crop((max(0, l - pad), max(0, t - pad), min(cut.width, r + pad), b))  # no margin under the feet
if cut.height > 1600:
    cut = cut.resize((round(cut.width * 1600 / cut.height), 1600), Image.LANCZOS)
cut.save(dst, optimize=True)
print(f"ok {dst} {cut.width}x{cut.height}")
