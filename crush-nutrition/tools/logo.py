"""Cut the CRUSH lettering from the storefront sign as a one-colour logo mask.

usage: python3 logo.py <4x storefront png from cut-photos.py> <output logo.png>
"""
import sys
import numpy as np, cv2
from PIL import Image
SRC, OUT = sys.argv[1:3]
im = np.array(Image.open(SRC).convert('RGB'))[270+22:270+200, 600+28:600+578]
hsv = cv2.cvtColor(im, cv2.COLOR_RGB2HSV_FULL).astype(float) / 255
s, v = hsv[..., 1], hsv[..., 2]
fg = (v > 0.70) & (s < 0.16)
fg = fg.astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(fg, 8)
keep = np.zeros_like(fg)
for i in range(1, n):
    if st[i, cv2.CC_STAT_AREA] > 1500: keep[lab == i] = 1
h, w = keep.shape
pad = np.zeros((h + 2, w + 2), np.uint8); pad[1:-1, 1:-1] = keep
mask = np.zeros((h + 4, w + 4), np.uint8); cv2.floodFill(pad, mask, (0, 0), 1)
m = cv2.morphologyEx(keep * 255, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
m = cv2.GaussianBlur(m, (0, 0), 2.2); m = np.where(m > 127, 255, 0).astype(np.uint8)
a = cv2.GaussianBlur(m, (0, 0), 0.9)
# clean the two inks: white face, near-black outline
lum = im.mean(-1)
out = np.full(im.shape, 255, np.uint8)
ys, xs = np.where(a > 10)
rgba = np.dstack([out, a])[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
img = Image.fromarray(rgba, 'RGBA')
img.save(OUT); print(img.size)
