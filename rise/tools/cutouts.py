"""Cut every Rise garment out of the Instagram flat-lay screenshots, one image per piece.

    python3 rise/tools/cutouts.py            # writes rise/site/images/<slug>.webp

How it works
1. Each screenshot is cropped to the photo (the Instagram UI is dropped).
2. rise/source/masks/<photo>-mask.png is a background-removal matte of that photo
   (made once with tools/segment.py and the BiRefNet-lite model; committed so this
   script runs without the model).
3. The matte holds every garment in the photo. Each piece gets a "territory" polygon,
   traced by hand along the gap or the edge where two garments meet, and only the
   matte inside it is kept.
4. Ash Fleece Pants: the hoodie lay over the left hip. That hidden area is rebuilt by
   mirroring the visible fabric across the hoodie's edge (a standard retouch). Replace
   with a proper product shot when Rise supplies one.
5. Each piece is turned upright, trimmed and saved as a transparent WebP.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "source"
OUT = ROOT / "site" / "images"
K = 1.18  # screenshots are 2360 px wide; the regions below were measured at 2000 px

PHOTOS = {  # photo area inside each screenshot (2000 px coordinates)
    "ig-contrast-stitch-set": (570, 120, 1430, 1263),
    "ig-piped-set": (570, 85, 1430, 1230),
    "ig-ash-fleece-set": (570, 103, 1430, 1250),
    "ig-plaid-sets": (570, 55, 1430, 1203),
    "ig-wide-leg-set": (570, 237, 1430, 1383),
}

W, H = 1014, 1360  # big enough to close any polygon past the photo's edge

# Plaid photo: four garments meet near (575, 722). Shared borders, traced by hand.
L1 = [(720, 452), (700, 458), (650, 465), (620, 480), (590, 520), (560, 560), (540, 590), (535, 615),
      (545, 640), (555, 665), (565, 690)]                                   # black hoodie | black shorts
L2 = [(552, 708), (546, 690), (538, 668), (528, 658), (505, 650), (480, 640), (460, 632), (440, 624),
      (420, 617), (400, 605), (300, 575), (200, 560)]                       # black hoodie | grey hoodie
L3 = [(540, 716), (470, 712), (448, 722), (428, 750), (412, 775), (392, 808), (370, 845), (352, 875),
      (356, 900), (378, 940), (390, 970), (400, 1000), (420, 1050), (480, H)]  # grey hoodie | grey shorts
L4 = [(650, 750), (700, 773), (720, 782), (740, 793), (754, 802), (760, 812), (770, 830)]  # grey | black shorts
J = (575, 722)

CS_SPLIT = [(1014, 540), (700, 540), (610, 556), (578, 576), (560, 594), (530, 618), (470, 652), (400, 689),
            (368, 706), (340, 750), (0, 760)]
ASH_SPLIT = [(700, 0), (700, 380), (622, 428), (636, 462), (637, 494), (622, 520), (610, 545), (600, 570),
             (592, 590), (583, 612), (578, 660), (575, 700), (572, 718), (540, 712), (500, 707), (462, 709),
             (448, 716), (430, 738), (400, 762), (360, 775), (0, 785)]
# The hoodie edge lying across the pants, moved 6 px into the pants so its soft shadow is replaced too.
ASH_SLEEVE_EDGE = ((639, 494), (578, 718))
ASH_HIDDEN = [(639, 494), (628, 520), (616, 545), (606, 570), (598, 590), (589, 612), (584, 660), (581, 700),
              (578, 721), (540, 716), (500, 711), (462, 713), (455, 724), (480, 690), (510, 650), (540, 609),
              (570, 568), (600, 530), (625, 500)]
WL_SPLIT = [(1014, 500), (660, 500), (640, 455), (612, 446), (590, 441), (390, 441), (370, 500), (0, 500)]

TL, TR = (0, 0), (W, 0)
# Near a hand-traced cut line the matte can still hold a sliver of floor or of the neighbouring
# garment. Pixels that touch the cut line and match the piece's "not me" colour rule are dropped.
lum = lambda p: 0.299 * p[..., 0] + 0.587 * p[..., 1] + 0.114 * p[..., 2]
blue = lambda p: p[..., 2] - p[..., 0] > 15
RULES = {
    "dark": lambda p: lum(p) > 110,                       # black piece: drop floor and grey neighbours
    "dark-plaid": lambda p: lum(p) > 165,                 # black piece whose grey-plaid waistband meets the cut
    "light-on-dark-floor": lambda p: lum(p) < 130,        # ash fleece on brown concrete
    "grey-hoodie": lambda p: blue(p) | (lum(p) < 105),    # drop the shorts' navy waistband, shadowed floor, black hoodie
    "grey-shorts": lambda p: (p[..., 2] - p[..., 0] < 8) & (lum(p) < 105),  # keep its navy waistband
}

TL, TR = (0, 0), (W, 0)
PIECES = [
    # slug, photo, territory polygon (None = everything), seed inside the piece, rotation (deg, CCW), cleanup rule
    ("contrast-stitch-tee", "ig-contrast-stitch-set", [TL, TR] + CS_SPLIT, (250, 500), -31, "dark"),
    ("contrast-stitch-shorts", "ig-contrast-stitch-set", ("not", [TL, TR] + CS_SPLIT), (600, 850), -28, "dark"),
    ("piped-tee", "ig-piped-set", None, (600, 450), 9, None),
    ("piped-shorts", "ig-piped-set", None, (400, 850), 15, None),
    ("ash-fleece-hoodie", "ig-ash-fleece-set", [TL] + ASH_SPLIT, (350, 500), -12, "light-on-dark-floor"),
    ("ash-fleece-pants", "ig-ash-fleece-set", ("not", [TL] + ASH_SPLIT), (700, 900), 18, "light-on-dark-floor"),
    ("plaid-zip-hoodie-black", "ig-plaid-sets", [TL, TR, (W, 452)] + L1 + [J] + L2 + [(0, 560)], (400, 480), -66, "dark"),
    ("plaid-shorts-black", "ig-plaid-sets", [(W, 452)] + L1 + [J] + L4 + [(W, 880)], (750, 620), -54, "dark-plaid"),
    ("plaid-zip-hoodie-grey", "ig-plaid-sets", [(0, 560)] + L2[::-1] + [J] + L3 + [(0, H)], (250, 750), -41, "grey-hoodie"),
    ("plaid-shorts-grey", "ig-plaid-sets", [J] + L4 + [(W, 880), (W, H)] + L3[::-1], (560, 950), -60, "grey-shorts"),
    ("cropped-zip-hoodie-black", "ig-wide-leg-set", [TL, TR] + WL_SPLIT, (500, 300), 0, "dark"),
    ("wide-leg-pants-black", "ig-wide-leg-set", ("not", [TL, TR] + WL_SPLIT), (500, 800), 0, "dark-plaid"),
]


def poly_mask(points, size):
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).polygon([tuple(p) for p in points], fill=255)
    return np.asarray(m) > 0


def keep_component(binary, seed):
    """Flood-fill from the seed so stray specks or other garments are dropped."""
    m = Image.fromarray(binary.astype(np.uint8) * 255).copy()  # floodfill is a no-op on a numpy-backed image
    ImageDraw.floodfill(m, seed, 128)
    return np.asarray(m) == 128


def mirror_fill(rgb, alpha, hidden, edge):
    """Fill `hidden` by reflecting the image across the line `edge` (seamless at that line)."""
    (x0, y0), (x1, y1) = edge
    d = np.array([x1 - x0, y1 - y0], float)
    d /= np.linalg.norm(d)
    n = np.array([-d[1], d[0]])
    ys, xs = np.nonzero(hidden)
    p = np.stack([xs - x0, ys - y0], 1).astype(float)
    dist = p @ n
    q = p - 2 * dist[:, None] * n[None, :]
    qx = np.clip(np.round(q[:, 0] + x0).astype(int), 0, rgb.shape[1] - 1)
    qy = np.clip(np.round(q[:, 1] + y0).astype(int), 0, rgb.shape[0] - 1)
    out = rgb.copy()
    out[ys, xs] = rgb[qy, qx]
    # Feather the join with the real fabric by blending a few pixels either side.
    soft = np.asarray(Image.fromarray(hidden.astype(np.uint8) * 255).filter(ImageFilter.GaussianBlur(2))) / 255.0
    blended = rgb * (1 - soft[..., None]) + out * soft[..., None]
    out = np.where(hidden[..., None], out, blended).astype(np.uint8)
    a = alpha.copy()
    edge_soft = np.asarray(Image.fromarray(hidden.astype(np.uint8) * 255).filter(ImageFilter.GaussianBlur(0.8)))
    a = np.maximum(a, edge_soft)
    return out, a


def with_floor_shadow(rgba, dy=9, blur=11, strength=0.34):
    """Bake a soft contact shadow under the garment, as if it still lay on the floor.
    Baked in (rather than a CSS drop-shadow) so the page never animates a filter."""
    a = rgba.getchannel("A")
    shadow_a = Image.new("L", a.size, 0)
    shadow_a.paste(a, (0, dy))
    shadow_a = shadow_a.filter(ImageFilter.GaussianBlur(blur)).point(lambda v: int(v * strength))
    base = Image.new("RGBA", a.size, (18, 18, 20, 0))
    base.putalpha(shadow_a)
    return Image.alpha_composite(base, rgba)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    cache = {}
    for slug, photo, territory, seed, angle, rule in PIECES:
        if photo not in cache:
            box = tuple(round(v * K) for v in PHOTOS[photo])
            im = Image.open(SRC / f"{photo}.webp").convert("RGB").crop(box)
            mask = Image.open(SRC / "masks" / f"{photo}-mask.png").convert("L").resize(im.size)
            cache[photo] = (np.asarray(im), np.asarray(mask))
        rgb, alpha = cache[photo]
        h, w = alpha.shape
        if territory is None:
            region = np.ones((h, w), bool)
        elif isinstance(territory, tuple) and territory[0] == "not":
            region = ~poly_mask(territory[1], (w, h))
        else:
            region = poly_mask(territory, (w, h))
        a = np.where(region, alpha, 0).astype(np.uint8)
        if rule and territory is not None:
            # Cut line = territory edge that is not the photo's own border.
            reg = Image.fromarray(region.astype(np.uint8) * 255)
            line = region & ~(np.asarray(reg.filter(ImageFilter.MinFilter(3))) > 0)
            line[:2, :] = line[-2:, :] = False
            line[:, :2] = line[:, -2:] = False
            near = np.asarray(Image.fromarray(line.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(51))) > 0
            bad = RULES[rule](rgb.astype(float)) & near & (a > 0)
            touching = np.asarray(Image.fromarray(line.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(7))) > 0
            # Grow the "bad" set outward from the cut line only, so lookalike pixels deep inside stay.
            drop = bad & touching
            for _ in range(40):
                nxt = (np.asarray(Image.fromarray(drop.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(3))) > 0) & bad
                if (nxt == drop).all():
                    break
                drop = nxt
            a = np.where(drop, 0, a).astype(np.uint8)
        solid = Image.fromarray(((a > 110) * 255).astype(np.uint8))
        solid = solid.filter(ImageFilter.MinFilter(7)).filter(ImageFilter.MaxFilter(7))  # opening: drops thin slivers
        body = keep_component(np.asarray(solid) > 0, seed)
        grow = np.asarray(Image.fromarray(body.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(5))) > 0
        a = np.where(grow & region, a, 0).astype(np.uint8)
        img = rgb
        if slug == "ash-fleece-pants":
            hidden = poly_mask(ASH_HIDDEN, (w, h))
            img, a = mirror_fill(rgb, a, hidden, ASH_SLEEVE_EDGE)
        # Soften the hand-traced cut lines a touch so they match the matte's natural edge.
        a = np.asarray(Image.fromarray(a).filter(ImageFilter.GaussianBlur(0.6)))
        rgba = Image.fromarray(np.dstack([img, a]), "RGBA")
        if angle:
            rgba = rgba.rotate(angle, resample=Image.BICUBIC, expand=True)
        bbox = rgba.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox()
        pad = 34  # room for the shadow
        rgba = rgba.crop((bbox[0] - pad, bbox[1] - pad, bbox[2] + pad, bbox[3] + pad))
        rgba = with_floor_shadow(rgba)
        rgba.save(OUT / f"{slug}.webp", "WEBP", quality=86, method=6)
        print(f"{slug:28s} {rgba.size[0]}x{rgba.size[1]}  {(OUT / f'{slug}.webp').stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
