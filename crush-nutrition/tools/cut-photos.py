"""Cut the real drink and treat photos out of Crush's menu-board screenshots.

Each photo is cropped at native size, upscaled 4x with the EDSR model
(OpenCV dnn_superres), separated from its board background, and saved as a
transparent WebP at 3x the board size.

usage: python3 cut-photos.py <uploads dir> <EDSR_x4.pb> <work dir> <output dir>
"""
import sys, os, unicodedata, re
import numpy as np, cv2
from PIL import Image

U, MODEL, WORK, OUT = sys.argv[1:5]
os.makedirs(WORK, exist_ok=True); os.makedirs(OUT, exist_ok=True)
board2 = np.array(Image.open(os.path.join(U, 'e993881f-image.png')).convert('RGB'))  # shakes + energy teas
board1 = np.array(Image.open(os.path.join(U, '9c9f8782-image.png')).convert('RGB'))  # coffee, protein teas, treats

sr = cv2.dnn_superres.DnnSuperResImpl_create()
sr.readModel(MODEL); sr.setModel('edsr', 4)

def slug(s):
    s = unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')

def upscale(board, box, name):
    """native crop -> 4x, cached in WORK"""
    x0, y0, x1, y1 = box
    path = os.path.join(WORK, name + '.png')
    if os.path.exists(path):
        return np.array(Image.open(path).convert('RGB'))
    crop = np.ascontiguousarray(board[y0:y1, x0:x1])
    big = cv2.cvtColor(sr.upsample(cv2.cvtColor(crop, cv2.COLOR_RGB2BGR)), cv2.COLOR_BGR2RGB)
    Image.fromarray(big).save(path)
    return big

def hsv(img):
    h = cv2.cvtColor(img, cv2.COLOR_RGB2HSV_FULL).astype(np.float32)
    return h[..., 0] / 255 * 360, h[..., 1] / 255, h[..., 2] / 255

def keep_main(fg):
    """largest connected blob, holes filled"""
    n, lab, stats, _ = cv2.connectedComponentsWithStats(fg.astype(np.uint8), 8)
    if n <= 1: return fg
    big = 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])
    m = (lab == big).astype(np.uint8)
    # fill holes: flood the background from the border
    h, w = m.shape
    pad = np.zeros((h + 2, w + 2), np.uint8); pad[1:-1, 1:-1] = m
    flood = pad.copy(); mask = np.zeros((h + 4, w + 4), np.uint8)
    cv2.floodFill(flood, mask, (0, 0), 1)
    holes = (flood[1:-1, 1:-1] == 0)
    return (m.astype(bool) | holes)

def finish(img, fg, name, smooth=6, edge=3):
    """smooth the mask, pull colours in from the inside, save transparent WebP at 3x"""
    m = fg.astype(np.uint8) * 255
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (smooth, smooth))
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, k)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, k)
    m = cv2.GaussianBlur(m, (0, 0), 2.2)
    m = np.where(m > 127, 255, 0).astype(np.uint8)            # smooth silhouette
    core = cv2.erode(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7 + 2 * edge, 7 + 2 * edge)))
    # colours near the edge come from inside the object, not the board
    bgr = cv2.cvtColor(img, cv2.COLOR_RGB2BGR)
    filled = cv2.inpaint(bgr, (core == 0).astype(np.uint8) * 255, 5, cv2.INPAINT_TELEA)
    rgb = cv2.cvtColor(filled, cv2.COLOR_BGR2RGB)
    alpha = cv2.GaussianBlur(cv2.erode(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (edge, edge))), (0, 0), 1.1)
    ys, xs = np.where(alpha > 8)
    pad = 6
    y0, y1 = max(ys.min() - pad, 0), min(ys.max() + pad, img.shape[0])
    x0, x1 = max(xs.min() - pad, 0), min(xs.max() + pad, img.shape[1])
    rgba = np.dstack([rgb, alpha])[y0:y1, x0:x1]
    im = Image.fromarray(rgba, 'RGBA')
    im = im.resize((round(im.width * 0.75), round(im.height * 0.75)), Image.LANCZOS)
    im.save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=90, method=6, exact=False)
    return im.size

# ---------------- energy teas: light board, lavender floor shadow
TEAS = ['Aloha Sunset', 'Island Breeze', 'Spiderman', 'Jolly Rancher', 'Cucumber Lime', 'Huckleberry', 'Hulk Smash', 'Tropicolada', 'Lemon Lagoon', 'Cherry Nerds', 'Bahama Mama', 'Margarita', 'Strawberry Blast', 'Berry Crush', 'Peachy Peach', 'Shirley Temple', 'Otter Pop', 'Orange Crush', 'Taste the Rainbow', 'Iron Man']

def cup_mask(img, liquid, lid=0.075, flare=0.02, top=None):
    """a clear cup: fit straight walls to the coloured liquid and add the lid above it"""
    h, w = liquid.shape
    rows = [y for y in range(h) if liquid[y].sum() > w * 0.25]
    top, bot = top or rows[0], rows[-1] - 3
    ys, ls, rs = [], [], []
    for y in range(top + (bot - top) // 8, bot - (bot - top) // 8):
        xs = np.where(liquid[y])[0]
        if len(xs): ys.append(y); ls.append(xs.min()); rs.append(xs.max())
    ys = np.array(ys, float)
    fl = np.polyfit(ys, ls, 1); fr = np.polyfit(ys, rs, 1)
    H = bot - top
    lid_top = int(top - H * lid)
    poly = []
    for y in (lid_top, top):                                  # left side, lid flares out slightly
        poly.append((np.polyval(fl, y) - H * flare * (y < top + 1), y))
    r = H * 0.05                                              # rounded bottom corners
    poly += [(np.polyval(fl, bot - r), bot - r), (np.polyval(fl, bot) + r * 0.7, bot)]
    poly += [(np.polyval(fr, bot) - r * 0.7, bot), (np.polyval(fr, bot - r), bot - r)]
    for y in (top, lid_top):
        poly.append((np.polyval(fr, y) + H * flare * (y < top + 1), y))
    m = np.zeros((h, w), np.uint8)
    cv2.fillPoly(m, [np.array(poly, np.int32)], 1)
    return m.astype(bool)

ox, oy = 790, 790
cx = [58, 171, 285, 399, 515]; ty = [36, 180, 325, 467]
for i, n in enumerate(TEAS):
    c, r = i % 5, i // 5
    X, Y = ox + cx[c], oy + ty[r]
    x0 = X - 44
    if n == 'Cucumber Lime': x0 = X - 30                       # screen-recording cursor at its left
    img = upscale(board2, (x0, Y - 14, X + 44, Y + 98), 'tea-' + slug(n))
    hue, sat, val = hsv(img)
    board = (sat < 0.10) & (val > 0.70)
    shadow = (hue > 200) & (hue < 300) & (sat < 0.35) & (val > 0.55)
    shadow[: img.shape[0] * 3 // 4] = False                    # the floor shadow sits under the cup
    liquid = keep_main(~board & ~shadow)
    if n == 'Margarita':
        # its pale top fades into the board, so borrow the cup outline of Bahama Mama beside it
        mask = last
    else:
        mask = last = cup_mask(img, liquid)
    print('tea', n, finish(img, mask, 'tea-' + slug(n)))

# ---------------- protein teas (light zebra board)
ox, oy = 790, 200
for n, (a, b) in zip(['Ranch Water', 'Cherry Nerds', 'Tropical Coconut', 'Fruit Punch', 'Peach Ring'], [(405, 455), (476, 530), (563, 612), (640, 690), (712, 762)]):
    img = upscale(board1, (ox + a - 8, oy + 92, ox + b + 8, oy + 178), 'ptea-' + slug(n))
    hue, sat, val = hsv(img)
    liquid = keep_main(~((sat < 0.12) & (val > 0.62)))
    print('ptea', n, finish(img, cup_mask(img, liquid, lid=0.06), 'ptea-' + slug(n)))

# ---------------- protein shakes (blue board)
SHAKES = ['Cookies & Cream', 'Banana Peanut Butter', 'Strawberry Cheesecake', 'Java Chip', 'Salted Caramel Latte', 'Banana Bread', 'Payday', 'Salted Caramel Cookie Dough', 'Cinnamon Toast Crunch', 'Chocolate Caramel Cheesecake', 'Strawberry Banana', 'Snickers', 'Apple Pie Brulee', 'Fruity Pebbles', 'Dole Whip', 'Funfetti', 'Peanut Butter Cookie', 'Piña Colada', 'Dutch Chocolate Brownie', 'Blueberry Muffin', 'White Chocolate Raspberry Cheesecake', 'Peanut Butter Cup', 'Mint Chip', 'Lemon Pound Cake', 'Banana Split']
ox, oy = 790, 180
cx = [66, 173, 287, 398, 505]; ty = [12, 125, 240, 353, 467]
def board_blue(img):
    r, g, b = [img[..., i].astype(int) for i in range(3)]
    return (b - np.maximum(r, g) > 28) & (b > 70)
for i, n in enumerate(SHAKES):
    c, r = i % 5, i // 5
    X, Y = ox + cx[c], oy + ty[r]
    img = upscale(board2, (X - 36, Y - 10, X + 36, Y + 87), 'shake-' + slug(n))
    fg = keep_main(~board_blue(img))
    print('shake', n, finish(img, fg, 'shake-' + slug(n)))

# ---------------- coffee, treats and snacks: cut away flat coloured boards
def keep_big(fg, frac=0.04, holes=True):
    n, lab, stats, _ = cv2.connectedComponentsWithStats(fg.astype(np.uint8), 8)
    area = fg.size * frac
    keep = np.zeros_like(fg, bool)
    for i in range(1, n):
        if stats[i, cv2.CC_STAT_AREA] > area: keep |= lab == i
    return keep_main(keep) if keep.sum() == 0 else (fill(keep) if holes else keep)

def fill(m):
    h, w = m.shape
    pad = np.zeros((h + 2, w + 2), np.uint8); pad[1:-1, 1:-1] = m
    mask = np.zeros((h + 4, w + 4), np.uint8)
    cv2.floodFill(pad, mask, (0, 0), 1)
    return m | (pad[1:-1, 1:-1] == 0)

def near(img, colour, tol):
    d = np.sqrt(((img.astype(float) - np.array(colour)) ** 2).sum(-1))
    return d < tol

ox, oy = 790, 200
img = upscale(board1, (ox + 262, oy + 78, ox + 382, oy + 256), 'coffee')
hue, sat, val = hsv(img)
teal = (hue > 160) & (hue < 220) & (sat > 0.18)
print('coffee', finish(img, keep_big(~teal), 'coffee', edge=9))

ox, oy = 790, 800
for name, box, test in [
    ('donuts', (ox + 44, oy + 280, ox + 362, oy + 398), lambda h, s, v, im: ((h > 290) | (h < 15)) & (s > 0.28) & (v > 0.55)),
    ('waffles', (ox + 448, oy + 280, ox + 752, oy + 400), lambda h, s, v, im: (h > 35) & (h < 80) & (s > 0.35) & (v > 0.62)),
    ('snack-cake-pop-bites', (ox + 80, oy + 434, ox + 170, oy + 542), lambda h, s, v, im: (h > 175) & (h < 220) & (s > 0.2)),
    ('snack-protein-cookie-dough', (ox + 338, oy + 446, ox + 432, oy + 536), lambda h, s, v, im: (h > 175) & (h < 220) & (s > 0.2)),
    ('snack-protein-balls', (ox + 598, oy + 452, ox + 692, oy + 534), lambda h, s, v, im: (h > 175) & (h < 220) & (s > 0.2)),
]:
    img = upscale(board1, box, name)
    h, s_, v = hsv(img)
    print(name, finish(img, keep_big(~test(h, s_, v, img), 0.02, holes=name != 'snack-protein-balls'), name, edge=9))

# ---------------- storefront, from the Google Maps listing photo
shop = np.array(Image.open(os.path.join(U, 'a8fefc27-image.png')).convert('RGB'))
big = upscale(shop, (84, 816, 576, 1246), 'storefront')
im = Image.fromarray(big)
im = im.resize((1200, round(im.height * 1200 / im.width)), Image.LANCZOS)
im.save(os.path.join(OUT, '..', 'storefront.webp'), 'WEBP', quality=86, method=6)
print('storefront', im.size)
