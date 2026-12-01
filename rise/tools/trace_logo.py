"""Trace the Rise wordmark from the Instagram profile picture into an SVG path.

    python3 rise/tools/trace_logo.py > rise/site/logo-path.txt

Source is only ~160x50 px, so this is a stand-in until Rise supplies a vector logo.
Needs: pip install potracer
"""
from pathlib import Path

import numpy as np
import potrace
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
X0, Y0, X1, Y1 = 676, 244, 842, 296          # wordmark inside the 2360 px profile screenshot
CX, CY, R = 759 - X0, 270 - Y0, 83           # the white profile circle, in crop coordinates
SC = 8

im = Image.open(ROOT / "source" / "ig-profile.webp").convert("L").crop((X0, Y0, X1, Y1))
a = np.asarray(im).copy()
yy, xx = np.mgrid[: a.shape[0], : a.shape[1]]
a[(xx - CX) ** 2 + (yy - CY) ** 2 > R * R] = 255   # outside the circle is app chrome, not logo
big = Image.fromarray(a).resize((a.shape[1] * SC, a.shape[0] * SC), Image.BICUBIC).filter(ImageFilter.GaussianBlur(3))
bm = potrace.Bitmap(np.asarray(big) >= 128)  # potracer: True = paper, False = ink
path = bm.trace(turdsize=60, alphamax=1.0, opticurve=True, opttolerance=0.3)
f = lambda p: f"{p.x / SC:.2f} {p.y / SC:.2f}"
out = []
for curve in path:
    d = [f"M{f(curve.start_point)}"]
    for s in curve.segments:
        d.append(f"L{f(s.c)}L{f(s.end_point)}" if s.is_corner else f"C{f(s.c1)} {f(s.c2)} {f(s.end_point)}")
    out.append("".join(d) + "Z")
print(f"0 0 {a.shape[1]} {a.shape[0]}|{''.join(out)}")
