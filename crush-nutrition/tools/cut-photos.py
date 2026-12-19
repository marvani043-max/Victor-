# Cut real drink photos out of the menu-board screenshots the user sent.
import sys, colorsys, statistics
from PIL import Image, ImageFilter, ImageDraw
U = '/root/.claude/uploads/9bf53036-2189-5fd6-b88f-757b715d6de8/'
OUT = sys.argv[1]
board2 = Image.open(U + 'e993881f-image.png').convert('RGB')   # shakes + energy
board1 = Image.open(U + '9c9f8782-image.png').convert('RGB')   # coffee, teas, treats

def slug(s):
    import unicodedata, re
    s = unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')

def hsv(p):
    return colorsys.rgb_to_hsv(*(c / 255 for c in p))

def span(im, box, test, rows):
    """columns inside box (x0,x1) whose pixels pass test, measured over rows; return (l,r) around centre"""
    x0, y0, x1, y1 = box
    px = im.load()
    cols = []
    for x in range(x0, x1):
        n = sum(1 for y in range(rows[0], rows[1]) if test(px[x, y]))
        cols.append(n)
    need = (rows[1] - rows[0]) * 0.35
    c = (x1 - x0) // 2
    # walk out from centre
    l = c
    while l > 0 and cols[l - 1] >= need: l -= 1
    r = c
    while r < len(cols) - 1 and cols[r + 1] >= need: r += 1
    return x0 + l, x0 + r

def finish(img, name, scale=2):
    big = img.resize((img.width * scale, img.height * scale), Image.LANCZOS)
    big = big.filter(ImageFilter.UnsharpMask(radius=1.4, percent=55, threshold=2))
    big.save(f'{OUT}/{name}.webp', 'WEBP', quality=88, method=6)
    return big.size

def whiten(img, sat=0.07, val=0.86):
    """flood the light board background from the edges to pure white"""
    img = img.copy()
    W, H = img.size
    px = img.load()
    seen = set()
    stack = [(x, 0) for x in range(W)] + [(x, H - 1) for x in range(W)] + [(0, y) for y in range(H)] + [(W - 1, y) for y in range(H)]
    while stack:
        x, y = stack.pop()
        if (x, y) in seen or not (0 <= x < W and 0 <= y < H): continue
        seen.add((x, y))
        h, s, v = hsv(px[x, y])
        if s < sat and v > val:
            px[x, y] = (255, 255, 255)
            stack += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    return img

# ---- energy teas (white board)
TEAS = ['Aloha Sunset','Island Breeze','Spiderman','Jolly Rancher','Cucumber Lime','Huckleberry','Hulk Smash','Tropicolada','Lemon Lagoon','Cherry Nerds','Bahama Mama','Margarita','Strawberry Blast','Berry Crush','Peachy Peach','Shirley Temple','Otter Pop','Orange Crush','Taste the Rainbow','Iron Man']
ox, oy = 790, 790
cx = [58, 171, 285, 399, 515]; ty = [36, 180, 325, 467]
sat_test = lambda p: hsv(p)[1] > 0.22
for i, n in enumerate(TEAS):
    c, r = i % 5, i // 5
    X, Y = ox + cx[c], oy + ty[r]
    l, rr = span(board2, (X - 48, Y, X + 48, Y + 90), sat_test, (Y + 62, Y + 86))
    if n == 'Cucumber Lime': l = max(l, X - 28)
    w = rr - l
    pad = (78 - w) // 2
    crop = board2.crop((l - pad, Y - 8, l - pad + 78, Y + 97))
    crop = whiten(crop)
    if n == 'Cucumber Lime':  # a screen-recording cursor sits at the left edge
        d = crop.load()
        for x in range(0, 17):
            for y in range(crop.height):
                h, s, v = hsv(d[x, y])
                if s < 0.2: d[x, y] = (255, 255, 255)
    print('tea', n, finish(crop, 'tea-' + slug(n)), 'span', w)

# ---- protein shakes (blue board)
SHAKES = ['Cookies & Cream','Banana Peanut Butter','Strawberry Cheesecake','Java Chip','Salted Caramel Latte','Banana Bread','Payday','Salted Caramel Cookie Dough','Cinnamon Toast Crunch','Chocolate Caramel Cheesecake','Strawberry Banana','Snickers','Apple Pie Brulee','Fruity Pebbles','Dole Whip','Funfetti','Peanut Butter Cookie','Piña Colada','Dutch Chocolate Brownie','Blueberry Muffin','White Chocolate Raspberry Cheesecake','Peanut Butter Cup','Mint Chip','Lemon Pound Cake','Banana Split']
ox, oy = 790, 180
cx = [66, 173, 287, 398, 505]; ty = [12, 125, 240, 353, 467]
def not_blue(p):
    r, g, b = p
    return not (b > r + 40 and b > g + 15)
# board blue = median of a patch of plain background
bg = board2.crop((ox + 115, oy + 40, ox + 125, oy + 60)).get_flattened_data()
BLUE = tuple(int(statistics.median(ch)) for ch in zip(*bg))
print('board blue', '#%02x%02x%02x' % BLUE)
for i, n in enumerate(SHAKES):
    c, r = i % 5, i // 5
    X, Y = ox + cx[c], oy + ty[r]
    l, rr = span(board2, (X - 40, Y, X + 40, Y + 86), not_blue, (Y + 4, Y + 26))
    w = rr - l
    crop = board2.crop((l - 2, Y - 6, rr + 3, Y + 85))
    canvas = Image.new('RGB', (66, 91), BLUE)
    canvas.paste(crop, ((66 - crop.width) // 2, 0))
    print('shake', n, finish(canvas, 'shake-' + slug(n)), 'span', w)

# ---- protein teas (white zebra board)
ox, oy = 790, 200
for n, (a, b) in zip(['Ranch Water', 'Cherry Nerds', 'Tropical Coconut', 'Fruit Punch', 'Peach Ring'], [(405, 455), (476, 530), (563, 612), (640, 690), (712, 762)]):
    crop = board1.crop((ox + a - 6, oy + 96, ox + b + 6, oy + 177))
    crop = whiten(crop, sat=0.08, val=0.8)
    print('ptea', n, finish(crop, 'ptea-' + slug(n)))

# ---- protein coffee (teal), treats, snacks
print('coffee', finish(board1.crop((ox + 274, oy + 84, ox + 378, oy + 252)), 'coffee'))
ox, oy = 790, 800
print('donuts', finish(board1.crop((ox + 48, oy + 287, ox + 358, oy + 394)), 'donuts'))
print('waffles', finish(board1.crop((ox + 452, oy + 287, ox + 748, oy + 396)), 'waffles'))
print('cakepop', finish(board1.crop((ox + 84, oy + 440, ox + 166, oy + 540)), 'snack-cake-pop-bites'))
print('dough', finish(board1.crop((ox + 342, oy + 452, ox + 428, oy + 533)), 'snack-protein-cookie-dough'))
print('balls', finish(board1.crop((ox + 603, oy + 457, ox + 688, oy + 530)), 'snack-protein-balls'))
for nm, im, box in [('coffee-bg', board1, (790 + 240, 200 + 60, 790 + 250, 200 + 70)), ('donut-bg', board1, (800 + 30, 800 + 240, 800 + 40, 800 + 250)), ('waffle-bg', board1, (790 + 420, 800 + 285, 790 + 430, 800 + 290)), ('snack-bg', board1, (790 + 230, 800 + 470, 790 + 240, 800 + 480))]:
    d = im.crop(box).get_flattened_data()
    print(nm, '#%02x%02x%02x' % tuple(int(statistics.median(ch)) for ch in zip(*d)))
