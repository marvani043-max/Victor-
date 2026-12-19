{
/* Crush Nutrition Reno: menu data, drawn drinks, builder and order list.
   All prices and nutrition figures are copied from Crush's posted menu boards. */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = n => '$' + n.toFixed(2);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slug = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const MAPS = 'https://www.google.com/maps/search/?api=1&query=Crush%20Nutrition%20Reno';

/* ---------------- menu data ---------------- */

const TEAS = [
  ['Aloha Sunset', ['Orange', 'Peach', 'Raspberry']],
  ['Island Breeze', ['Tropical Fruit', 'Mango', 'Peach', 'Blueberry']],
  ['Spiderman', ['Blue Blast', 'Cherry', 'Rainbow Candy', 'Pomegranate']],
  ['Jolly Rancher', ['Green Apple', 'Watermelon', 'Rainbow Candy']],
  ['Cucumber Lime', ['Cucumber', 'Watermelon', 'Lemon-Lime']],
  ['Huckleberry', ['Strawberry', 'Huckleberry', 'Pomegranate']],
  ['Hulk Smash', ['Green Apple', 'Grape', 'Lemon-Lime']],
  ['Tropicolada', ['Tropical', 'Piña Colada', 'Pineapple', 'Coconut']],
  ['Lemon Lagoon', ['Blue Blast', 'Strawberry', 'Pink Lemonade', 'Lemon-Lime']],
  ['Cherry Nerds', ['Cherry', 'Blue Raspberry', 'Pomegranate']],
  ['Bahama Mama', ['Watermelon', 'Pineapple', 'Coconut', 'Tropical Fruit']],
  ['Margarita', ['Cucumber Lime', 'Margarita', 'Lemon-Lime']],
  ['Strawberry Blast', ['Strawberry', 'Pomegranate']],
  ['Berry Crush', ['Blackberry', 'Strawberry Kiwi', 'Pomegranate', 'Grape']],
  ['Peachy Peach', ['Peach', 'Mandarin', 'Tropical Fruit']],
  ['Shirley Temple', ['Cherry', 'Strawberry', 'Pomegranate']],
  ['Otter Pop', ['Green Apple', 'Blue Blast', 'Lime']],
  ['Orange Crush', ['Orange', 'Melon', 'Pineapple']],
  ['Taste the Rainbow', ['Blue Blast', 'Pineapple', 'Mango', 'Rainbow Candy']],
  ['Iron Man', ['Mango', 'Strawberry', 'Orange']]
].map(([n, f]) => ({ n, f }));

// Protein tea flavors, from the protein tea board
const PTEAS = ['Ranch Water', 'Cherry Nerds', 'Tropical Coconut', 'Fruit Punch', 'Peach Ring'].map(n => ({ n }));

// Shakes: n name, t tags, note
const SHAKES = [
  { n: 'Cookies & Cream', t: ['dessert'], note: 'The one shake that can’t be made gluten-free' },
  { n: 'Banana Peanut Butter', t: ['pb', 'fruity'], note: 'Vanilla or chocolate base' },
  { n: 'Strawberry Cheesecake', t: ['fruity', 'dessert'] },
  { n: 'Java Chip', t: ['coffee'] },
  { n: 'Salted Caramel Latte', t: ['coffee'] },
  { n: 'Banana Bread', t: ['dessert', 'fruity'], star: 'Reviewers’ pick', note: 'The shake Google reviewers mention most' },
  { n: 'Payday', t: ['pb'] },
  { n: 'Salted Caramel Cookie Dough', t: ['dessert'] },
  { n: 'Cinnamon Toast Crunch', t: ['dessert'] },
  { n: 'Chocolate Caramel Cheesecake', t: ['dessert'] },
  { n: 'Strawberry Banana', t: ['fruity'] },
  { n: 'Snickers', t: ['pb'] },
  { n: 'Apple Pie Brulee', t: ['dessert', 'fruity'] },
  { n: 'Fruity Pebbles', t: ['fruity'] },
  { n: 'Dole Whip', t: ['fruity'] },
  { n: 'Funfetti', t: ['dessert'] },
  { n: 'Peanut Butter Cookie', t: ['pb', 'dessert'] },
  { n: 'Piña Colada', t: ['fruity'], note: 'Add strawberry to make it a Lava Flow' },
  { n: 'Dutch Chocolate Brownie', t: ['dessert'] },
  { n: 'Blueberry Muffin', t: ['fruity', 'dessert'] },
  { n: 'White Chocolate Raspberry Cheesecake', t: ['fruity', 'dessert'] },
  { n: 'Peanut Butter Cup', t: ['pb'], note: 'Vanilla or chocolate base' },
  { n: 'Mint Chip', t: ['dessert'] },
  { n: 'Lemon Pound Cake', t: ['dessert', 'fruity'] },
  { n: 'Banana Split', t: ['fruity', 'dessert'] }
];

const SIZES = [
  { id: 's16', n: 'Small / Kids', oz: 16, price: 6.47, cal: 100, p: 12, carbs: 8, fiber: 1.5, fat: 2.25 },
  { id: 'r24', n: 'Regular', oz: 24, price: 8.49, cal: 170, p: 17, carbs: 13, fiber: 3, fat: 3 },
  { id: 'x24', n: 'Extra Protein', oz: 24, price: 10.12, cal: 210, p: 24, carbs: 16, fiber: 3.5, fat: 4.5 },
  { id: 'pw24', n: 'Post Workout', oz: 24, price: 12.00, cal: 300, p: 33, carbs: 27, fiber: 4, fat: 3.5, extra: 'Whey + casein + BCAAs + L-glutamine' }
];

const BOOSTS = [
  { id: 'fiber', n: 'Fiber', d: '5 g', price: 2.00 },
  { id: 'probiotic', n: 'Probiotic', price: 1.50 },
  { id: 'creatine', n: 'Creatine', d: '5 g creatine monohydrate', price: 2.00 },
  { id: 'pb', n: 'Extra PB', d: '60 cal, 6 g protein', price: 0.75, cal: 60, p: 6 },
  { id: 'collagen', n: 'Collagen', price: 3.00 },
  { id: 'coffee', n: 'Coffee', d: '0 cal, 80 mg caffeine', price: 1.00, caf: 80 },
  { id: 'donut', n: 'Donut Hole Shot', d: 'Fat reducer', price: 5.00 }
];

const LEVELS = [
  { id: 'cooler', n: 'Cooler', alt: 'Kids Cooler', k: 'Caffeine free. Aloe vera and sugar-free stevia flavors.', caf: 0, cal: null, sizes: [[16, 3.65], [24, 4.59]] },
  { id: 'refresher', n: 'Refresher', k: 'Herbal tea, aloe vera and sugar-free stevia flavors.', caf: 85, cal: 5, sizes: [[16, 5.49], [24, 6.39]] },
  { id: 'energizer', n: 'Energizer', k: 'B-vitamin energy drink, guarana, ginseng, aloe vera and sugar-free stevia flavors.', caf: 85, cal: 15, sizes: [[24, 7.37], [32, 8.26]] },
  { id: 'power', n: 'Power Tea', k: 'Herbal tea plus the Energizer: metabolism-boosting B-vitamin energy drink, guarana, ginseng and aloe vera.', caf: 170, cal: 20, sizes: [[24, 8.28], [32, 9.18]] }
];

const PLEVELS = [
  { id: 'pcooler', n: 'Protein Cooler', k: 'Caffeine free. Aloe vera and sugar-free stevia flavors.', caf: 0, sizes: [[24, 7.09], [32, 7.95]] },
  { id: 'prefresher', n: 'Protein Refresher', k: 'Herbal tea, aloe vera and sugar-free stevia flavors.', caf: 85, sizes: [[24, 8.39], [32, 9.27]] },
  { id: 'penergizer', n: 'Protein Energizer', k: 'B-vitamin energy drink, guarana, ginseng and aloe vera.', caf: 85, sizes: [[24, 10.49], [32, 11.38]] },
  { id: 'ppower', n: 'Protein Power Tea', k: 'Herbal tea plus the Energizer, with guarana and ginseng.', caf: 170, sizes: [[24, 11.99], [32, 12.88]] }
];

const TEA_ADDS = [
  { id: 'collagen', n: 'Collagen', price: 3.00 },
  { id: 'probiotic', n: 'Probiotic', price: 1.50 },
  { id: 'guarana', n: 'Guarana', d: '+40 mg caffeine, for energy and focus', price: 1.50, caf: 40 },
  { id: 'immune', n: 'Immune Booster', d: 'Vitamin C, echinacea and zinc. Orange flavor.', price: 2.00 },
  { id: 'electrolyte', n: 'Electrolyte Booster', d: '5 cal, 1000 mg sodium, 200 mg potassium, 60 mg magnesium', price: 2.50, cal: 5 }
];
const PTEA_ADDS = [{ id: 'xprotein', n: 'Extra Protein', d: '35 cal, 7.5 g protein', price: 2.00, cal: 35, p: 7.5 }, ...TEA_ADDS];

const COFFEE_BASES = [
  { n: 'Mocha Latte' }, { n: 'Caramel Macchiato' }, { n: 'Caramel Latte' }
];
const COFFEE_FLAVORS = ['Peppermint', 'Salted Caramel', 'White Chocolate', 'Toffee', 'Hazelnut', 'Butter Rum'];
const COFFEE_ADDS = [
  { id: 'xcoffee', n: 'Extra Coffee', d: '0 cal, 85 mg caffeine', price: 1.00, caf: 85 },
  { id: 'collagen', n: 'Collagen', price: 3.00 },
  { id: 'xpcoffee', n: 'Extra Protein Coffee', d: '50 cal, 7.5 g protein, 40 mg caffeine', price: 2.50, cal: 50, p: 7.5, caf: 40 },
  { id: 'xpvc', n: 'Extra Protein, vanilla or chocolate', d: '55 cal, 7 g protein, 1.5 g carbs, 1.75 g fat', price: 2.00, cal: 55, p: 7 },
  { id: 'burner', n: 'Fat Burner', price: 5.00 }
];

const BAKE = {
  donut: { n: 'Protein Donuts', price: 10.49 },
  waffle: { n: 'Protein Waffle', price: 12.79 }
};
const BAKE_BASES = ['Vanilla', 'Cookies & Cream', 'Chocolate', 'Banana', 'Caramel', 'Berry'];
const TOPS = ['Strawberries', 'Banana', 'Peanut Butter Drizzle', 'Oreo', 'Heath Bar', 'Chocolate Drizzle', 'White Chocolate Drizzle', 'Caramel Drizzle', 'Chocolate Chips', 'Peanut Butter Chips', 'Butterfinger Pieces', 'Rainbow Sprinkles', 'Chocolate Sprinkles'];

const SNACKS = [
  { n: 'Cake Pop Bites', d: '50 cal, 5 g protein, 4 g carbs, 1 g fat', price: 3.29 },
  { n: 'Protein Cookie Dough', d: '150 cal, 21 g protein, 13 g carbs, 2.3 g fiber, 8.7 g fat', price: 8.00 },
  { n: 'Protein Balls', d: '100 cal, 5 g protein, 8 g carbs, 8 g fat per ball', price: 8.00 }
];
const IMMUNITY = [
  { n: 'Immunity Shot', d: 'Vitamins C and D, echinacea, Epicor and zinc', price: 4.50 },
  { n: 'Super Greens Shot', d: '40 cal. Organic fruit and vegetable blend with spirulina, chlorella, moringa, barley grass, wheatgrass, turmeric and ashwagandha', price: 4.00 },
  { n: 'Immunity Lemonade, caffeine free', d: 'Vitamins C and D, echinacea, Epicor, zinc and aloe vera. Hot or cold.', price: 7.37 },
  { n: 'Immunity Lemonade, caffeinated', d: '85 mg caffeine, with vitamins C and D, echinacea, Epicor, zinc and aloe vera. Hot or cold.', price: 8.69 }
];

/* ---------------- photos ----------------
   Real photos of Crush's drinks, cut from the shop's own menu boards (see tools/cut-photos.py).
   Each sits on the colour of the board it came from. */

const P = 'images/drinks/';
const PH = {
  shake: n => ({ src: `${P}shake-${slug(n)}.webp`, w: 132, h: 182, bg: 'b', alt: `${n} protein shake` }),
  tea: n => ({ src: `${P}tea-${slug(n)}.webp`, w: 156, h: 210, bg: 'w', alt: `${n} energy tea` }),
  ptea: n => ({ src: `${P}ptea-${slug(n)}.webp`, w: 126, h: 162, bg: 'w', alt: `${n} protein tea` }),
  coffee: () => ({ src: `${P}coffee.webp`, w: 208, h: 336, bg: 't', alt: 'Two iced protein coffees in Crush cups' }),
  donut: () => ({ src: `${P}donuts.webp`, w: 620, h: 214, bg: 'p', alt: 'Protein donuts with chocolate drizzle and Oreo, next to a box of sprinkle donuts' }),
  waffle: () => ({ src: `${P}waffles.webp`, w: 592, h: 218, bg: 'y', alt: 'Protein waffles with chocolate drizzle and Oreo, next to a waffle topped with strawberries and banana' })
};
const img = (p, lazy = true) => `<img src="${p.src}" width="${p.w}" height="${p.h}" alt="${esc(p.alt)}"${lazy ? ' loading="lazy"' : ''} decoding="async">`;
const tile = (p, lazy, cls = '') => `<span class="ph ${p.bg}${cls ? ' ' + cls : ''}">${img(p, lazy)}</span>`;
const thumb = p => `<span class="tn ph ${p.bg}"><img src="${p.src}" alt="" loading="lazy" decoding="async"></span>`;

/* ---------------- hero ---------------- */

const teaStats = [['0–20', 'calories'], ['0–170 mg', 'caffeine'], ['0 g', 'sugar']];
const HERO = [
  { k: 'tea', n: 'Taste the Rainbow' }, { k: 'tea', n: 'Spiderman' }, { k: 'tea', n: 'Otter Pop' }, { k: 'tea', n: 'Aloha Sunset' },
  { k: 'shake', n: 'Banana Bread' }, { k: 'shake', n: 'Java Chip' }, { k: 'shake', n: 'Funfetti' }, { k: 'shake', n: 'Strawberry Banana' }
].map(h => h.k === 'tea'
  ? { ...h, title: `${h.n} energy tea`, tag: TEAS.find(t => t.n === h.n).f.join(', '), st: teaStats, pr: 'From $3.65', go: { mode: 'tea', flavor: h.n } }
  : { ...h, title: `${h.n} shake`, tag: h.n === 'Banana Bread' ? 'The shake Google reviewers mention most' : 'Protein shake, made with water', st: [['170', 'calories'], ['17 g', 'protein'], ['24', 'vitamins & minerals']], pr: '$8.49 · Regular 24 oz', go: { mode: 'shake', flavor: h.n } });
let heroSel = 4;
function renderHero() {
  $('#heroWall').innerHTML = HERO.map((h, i) => `<button class="wt" role="tab" id="hc${i}" aria-selected="${i === heroSel}" aria-controls="heroInfo" tabindex="${i === heroSel ? 0 : -1}">${tile(PH[h.k](h.n), false)}<span>${esc(h.n)}</span></button>`).join('');
  heroInfo();
}
function heroInfo() {
  const h = HERO[heroSel];
  $('#heroInfo').innerHTML = `<p class="nm">${esc(h.title)}</p><p class="tagline">${esc(h.tag)}</p>
    <div class="st">${h.st.map(([b, s]) => `<div><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('')}</div>
    <div class="row"><span class="pr">${esc(h.pr)}</span><button type="button" class="btn pink" id="heroGo">Build this one</button></div>`;
}
function pickHero(i) {
  heroSel = (i + HERO.length) % HERO.length;
  $$('.wt').forEach((b, j) => { b.setAttribute('aria-selected', j === heroSel); b.tabIndex = j === heroSel ? 0 : -1; });
  heroInfo();
}

/* ---------------- marquee ---------------- */

function renderMarquee() {
  const names = [];
  for (let i = 0; i < 12; i++) { names.push(SHAKES[(i * 2 + 5) % SHAKES.length].n); names.push(TEAS[(i * 3 + 18) % TEAS.length].n); }
  const one = names.map(n => `<span>${esc(n)}</span>`).join('');
  $('#marquee').innerHTML = one + one.replace(/<span>/g, '<span class="dup" aria-hidden="true">');
}

/* ---------------- protein math ---------------- */

const MATH = [
  { n: 'Protein tea', d: '24 oz Protein Cooler', cal: 70, p: 15, price: 7.09 },
  { n: 'Protein coffee', d: 'Any base, 2 flavors', cal: 100, p: 15, price: 7.39 },
  { n: 'Protein cookie dough', d: 'Protein snack', cal: 150, p: 21, price: 8.00 },
  { n: 'Small shake', d: '16 oz', cal: 100, p: 12, price: 6.47 },
  { n: 'Extra Protein shake', d: '24 oz', cal: 210, p: 24, price: 10.12 },
  { n: 'Post Workout shake', d: '24 oz', cal: 300, p: 33, price: 12.00 },
  { n: 'Regular shake', d: '24 oz', cal: 170, p: 17, price: 8.49 },
  { n: 'Protein donuts', d: 'Before toppings', cal: 250, p: 25, price: 10.49 },
  { n: 'Protein waffle', d: 'Before toppings', cal: 250, p: 25, price: 12.79 },
  { n: 'Cake pop bites', d: 'Protein snack', cal: 50, p: 5, price: 3.29 }
];
let mathMode = 'cal';
function renderBars() {
  const val = m => mathMode === 'cal' ? m.p / m.cal * 100 : m.p / m.price;
  const rows = MATH.map(m => ({ m, v: val(m) })).sort((a, b) => b.v - a.v);
  const max = rows[0].v;
  const list = $('#bars');
  if (!list.children.length) list.innerHTML = MATH.map((m, i) => `<li data-i="${i}"><div class="lb"><b>${esc(m.n)}</b><small></small></div><div class="tr"><div class="fill" style="width:0%"><span></span></div></div></li>`).join('');
  rows.forEach(({ m, v }, order) => {
    const li = list.querySelector(`[data-i="${MATH.indexOf(m)}"]`);
    li.querySelector('small').textContent = mathMode === 'cal' ? `${m.p} g protein · ${m.cal} cal` : `${m.p} g protein · ${money(m.price)}`;
    li.querySelector('.fill span').textContent = mathMode === 'cal' ? `${v.toFixed(1).replace(/\.0$/, '')} g` : `${v.toFixed(2)} g per $1`;
    li.querySelector('.fill').style.width = (v / max * 100).toFixed(1) + '%';
    list.appendChild(li);
  });
}

/* ---------------- menu ---------------- */

const TAGS = { fruity: 'Fruity', dessert: 'Dessert', coffee: 'Coffee', pb: 'Peanuts' };
function renderMenu() {
  $('#shakeSizes').innerHTML = SIZES.map(s => `<div class="size${s.id === 'pw24' ? ' pw' : ''}"><div class="top"><h4>${esc(s.n)}</h4><span class="oz">${s.oz} oz</span></div>
    <p class="p">${money(s.price)}</p><p class="mac"><b>${s.cal} cal · ${s.p} g protein</b><br>${s.carbs} g carbs, ${s.fiber} g fiber, ${s.fat} g fat${s.extra ? '<br>' + esc(s.extra) : ''}</p></div>`).join('');

  const chips = [['all', 'All 25'], ['fruity', 'Fruity'], ['dessert', 'Dessert & bakery'], ['coffee', 'Coffee'], ['pb', 'Peanut butter'], ['nopb', 'Peanut-free']];
  $('#shakeChips').innerHTML = chips.map(([k, l], i) => `<button type="button" data-k="${k}" aria-pressed="${i === 0}">${l}</button>`).join('');
  $('#shakeGrid').innerHTML = SHAKES.map(s => `<li class="fl" data-tags="${s.t.join(' ')}" data-q="${esc(s.n.toLowerCase())}"><button type="button" data-go="shake" data-v="${esc(s.n)}" aria-label="Build a ${esc(s.n)} shake">
    ${tile(PH.shake(s.n))}<span class="n">${esc(s.n)}</span>${s.note ? `<span class="d">${esc(s.note)}</span>` : ''}
    <span class="tg">${s.star ? `<i class="star">${esc(s.star)}</i>` : ''}${s.t.map(t => `<i class="${t === 'pb' ? 'pk' : ''}">${TAGS[t]}</i>`).join('')}</span></button></li>`).join('');
  $('#shakeBoosts').innerHTML = BOOSTS.map(addRow).join('');

  $('#teaLevels').innerHTML = LEVELS.map(levelCard).join('');
  $('#teaGrid').innerHTML = TEAS.map(t => `<li class="fl" data-q="${esc((t.n + ' ' + t.f.join(' ')).toLowerCase())}"><button type="button" data-go="tea" data-v="${esc(t.n)}" aria-label="Build a ${esc(t.n)} energy tea">
    ${tile(PH.tea(t.n))}<span class="n">${esc(t.n)}</span><span class="d">${esc(t.f.join(', '))}</span></button></li>`).join('');
  $('#teaAdds').innerHTML = TEA_ADDS.map(addRow).join('');

  $('#pteaGrid').innerHTML = PTEAS.map(t => `<li class="fl"><button type="button" data-go="ptea" data-v="${esc(t.n)}" aria-label="Build a ${esc(t.n)} protein tea">${tile(PH.ptea(t.n))}<span class="n">${esc(t.n)}</span></button></li>`).join('');
  $('#pteaLevels').innerHTML = PLEVELS.map(levelCard).join('');
  $('#pteaAdds').innerHTML = PTEA_ADDS.map(addRow).join('');

  $('#coffeeArt').innerHTML = tile(PH.coffee());
  $('#coffeeBases').innerHTML = COFFEE_BASES.map(b => `<li>${esc(b.n)}</li>`).join('');
  $('#coffeeFlavors').innerHTML = COFFEE_FLAVORS.map(f => `<li>${esc(f)}</li>`).join('');
  $('#coffeeAdds').innerHTML = COFFEE_ADDS.map(addRow).join('');

  $('#treats').innerHTML = ['donut', 'waffle'].map(k => `<div class="treat ${k}">${img(PH[k]())}
    <div class="tx"><div><h4>${BAKE[k].n}</h4><p class="mac">250 cal · 25 g protein · 13 g net carbs</p><p class="mac">8 g fat, 5 g fiber, before toppings</p></div>
    <div class="tr"><p class="p">${money(BAKE[k].price)}</p><button type="button" class="btn" data-go="bakery" data-v="${k}">Build ${k === 'donut' ? 'donuts' : 'a waffle'}</button></div></div></div>`).join('');
  $('#bakeBases').textContent = BAKE_BASES.join(', ');
  $('#bakeTops').textContent = TOPS.join(', ');
  $('#snacks').innerHTML = SNACKS.map(x => `<li class="snack">${tile({ src: `${P}snack-${slug(x.n)}.webp`, w: 168, h: 170, bg: 's', alt: x.n })}<div><b>${esc(x.n)}</b><small>${esc(x.d)}</small></div><span class="pr">${money(x.price)}</span></li>`).join('');
  $('#immunity').innerHTML = IMMUNITY.map(addRow).join('');

  const caf = [['Cooler', 0], ['Refresher', 85], ['Energizer', 85], ['Power Tea', 170], ['Protein coffee', 80], ['Guarana add-on', 40]];
  $('#cafList').innerHTML = caf.map(([n, v]) => `<li><span>${n}</span><span class="bar" style="width:${Math.max(2, v / 170 * 100)}%;${v ? '' : 'opacity:.25'}"></span><b>${v} mg</b></li>`).join('');
}
function addRow(a) { return `<li><div><b>${esc(a.n)}</b>${a.d ? `<small>${esc(a.d)}</small>` : ''}</div><span class="pr">${a.price < 1 ? '+$' + a.price.toFixed(2).slice(1) : (a.id ? '+' : '') + money(a.price)}</span></li>`; }
function levelCard(l) {
  const col = { 0: '#7fd0f7', 85: '#ff8db0', 170: '#d81e6c' }[l.caf];
  return `<li class="lv"><h4>${esc(l.n)}</h4><p class="k">${esc(l.k)}</p>
    <div class="meter" aria-hidden="true"><i style="width:${Math.max(4, l.caf / 170 * 100)}%;background:${col}"></i></div>
    <p class="cf">${l.caf ? l.caf + ' mg caffeine' : 'No caffeine'}${l.cal != null ? ' · ' + l.cal + ' cal' : ''}</p>
    <div class="ps">${l.sizes.map(([oz, p]) => `<span>${oz} oz<b>${money(p)}</b></span>`).join('')}</div></li>`;
}

function filterShakes() {
  const k = $('#shakeChips [aria-pressed=true]').dataset.k;
  const q = $('#shakeSearch').value.trim().toLowerCase();
  let shown = 0;
  $$('#shakeGrid .fl').forEach(li => {
    const tags = li.dataset.tags.split(' ');
    const okTag = k === 'all' || (k === 'nopb' ? !tags.includes('pb') : tags.includes(k));
    const ok = okTag && (!q || li.dataset.q.includes(q));
    li.hidden = !ok; if (ok) shown++;
  });
  $('#shakeEmpty').hidden = shown > 0;
}
function filterTeas() {
  const q = $('#teaSearch').value.trim().toLowerCase();
  let shown = 0;
  $$('#teaGrid .fl').forEach(li => { const ok = !q || li.dataset.q.includes(q); li.hidden = !ok; if (ok) shown++; });
  $('#teaEmpty').hidden = shown > 0;
  $('#teaCount').textContent = q ? `${shown} of 20 flavors` : '20 flavors';
}

function selectTab(btn, focus) {
  $$('#tabs [role=tab]').forEach(b => {
    const on = b === btn;
    b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
    $('#' + b.getAttribute('aria-controls')).hidden = !on;
  });
  if (focus) btn.focus();
  btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

/* ---------------- builder ---------------- */

const MODES = [['shake', 'Protein shake'], ['tea', 'Energy tea'], ['ptea', 'Protein tea'], ['coffee', 'Protein coffee'], ['bakery', 'Waffle or donuts']];
const DEFAULTS = () => ({
  mode: 'shake',
  shake: { flavor: 'Banana Bread', size: 'r24', big: false, boosts: [] },
  tea: { flavor: 'Taste the Rainbow', level: 'energizer', oz: 24, adds: [] },
  ptea: { flavor: 'Cherry Nerds', level: 'prefresher', oz: 24, adds: [] },
  coffee: { base: 'Caramel Macchiato', flavors: ['Salted Caramel'], adds: [] },
  bakery: { item: 'waffle', base: 'Vanilla', tops: ['Strawberries', 'Banana', 'Chocolate Drizzle'], gf: false },
  order: []
});
let st = DEFAULTS();
const KEY = 'crush-order-v1';
function save() { try { localStorage.setItem(KEY, JSON.stringify(st.order)); } catch (e) { /* storage may be unavailable */ } }

const sum = (list, ids, f) => list.filter(a => ids.includes(a.id)).reduce((t, a) => t + (a[f] || 0), 0);
const names = (list, ids) => list.filter(a => ids.includes(a.id)).map(a => a.n);

function compute() {
  const m = st.mode;
  if (m === 'shake') {
    const s = st.shake, z = SIZES.find(x => x.id === s.size), f = SHAKES.find(x => x.n === s.flavor);
    const big = s.big && z.oz === 24;
    return {
      kind: 'shake', title: `${f.n} shake`,
      lines: [`${z.n}, ${big ? 32 : z.oz} oz`, ...names(BOOSTS, s.boosts)],
      price: z.price + (big ? 1 : 0) + sum(BOOSTS, s.boosts, 'price'),
      cal: z.cal + sum(BOOSTS, s.boosts, 'cal'), p: z.p + sum(BOOSTS, s.boosts, 'p'), caf: sum(BOOSTS, s.boosts, 'caf'),
      note: big ? 'Nutrition shown for the 24 oz cup.' : (f.note || 'Every shake has 24 vitamins and minerals.'),
      art: PH.shake(f.n)
    };
  }
  if (m === 'tea' || m === 'ptea') {
    const s = st[m], levels = m === 'tea' ? LEVELS : PLEVELS, adds = m === 'tea' ? TEA_ADDS : PTEA_ADDS;
    const l = levels.find(x => x.id === s.level), size = l.sizes.find(x => x[0] === s.oz) || l.sizes[0];
    const f = (m === 'tea' ? TEAS : PTEAS).find(x => x.n === s.flavor);
    const baseCal = m === 'tea' ? l.cal : 70;
    return {
      kind: 'tea', title: `${f.n} ${l.n}`,
      lines: [`${size[0]} oz`, ...names(adds, s.adds)],
      price: size[1] + sum(adds, s.adds, 'price'),
      cal: baseCal == null ? null : baseCal + sum(adds, s.adds, 'cal'),
      p: (m === 'ptea' ? 15 : 0) + sum(adds, s.adds, 'p'),
      caf: l.caf + sum(adds, s.adds, 'caf'),
      note: m === 'ptea' ? 'Protein teas: 3 g carbs and 0 g sugar.' : (baseCal == null ? 'The Cooler is caffeine-free with sugar-free stevia flavors.' : 'Sugar-free stevia flavors.'),
      art: m === 'tea' ? PH.tea(f.n) : PH.ptea(f.n)
    };
  }
  if (m === 'coffee') {
    const s = st.coffee, b = COFFEE_BASES.find(x => x.n === s.base);
    const extra = Math.max(0, s.flavors.length - 2);
    return {
      kind: 'coffee', title: `${b.n} protein coffee`,
      lines: [s.flavors.length ? s.flavors.join(' + ') : 'No added flavor', ...names(COFFEE_ADDS, s.adds)],
      price: 7.39 + extra * 0.5 + sum(COFFEE_ADDS, s.adds, 'price'),
      cal: 100 + sum(COFFEE_ADDS, s.adds, 'cal'), p: 15 + sum(COFFEE_ADDS, s.adds, 'p'), caf: 80 + sum(COFFEE_ADDS, s.adds, 'caf'),
      note: extra ? `${extra} extra flavor${extra > 1 ? 's' : ''} at $0.50 each.` : '2 flavors included. 0 g sugar.',
      art: PH.coffee()
    };
  }
  const s = st.bakery, it = BAKE[s.item];
  const extra = Math.max(0, s.tops.length - 3);
  return {
    kind: 'bakery', title: `${s.base} ${it.n.toLowerCase()}`,
    lines: [s.tops.length ? s.tops.join(', ') : 'No toppings', ...(s.gf ? ['Gluten-free'] : [])],
    price: it.price + extra * 0.5, cal: 250, p: 25, caf: 0,
    note: (extra ? `${extra} extra topping${extra > 1 ? 's' : ''} at $0.50 each. ` : '3 toppings included. ') + 'Macros before toppings.',
    art: PH[s.item]()
  };
}

const opt = (type, name, val, label, checked, small, pic) => {
  const id = `b-${name}-${slug(val)}`;
  return `<label class="opt"><input type="${type}" name="${name}" id="${id}" value="${esc(val)}"${checked ? ' checked' : ''}><span>${pic ? thumb(pic) : ''}<em>${esc(label)}${small ? `<small>${esc(small)}</small>` : ''}</em></span></label>`;
};
const grp = (title, help, body, cls = '') => `<div class="grp"><h3>${title}</h3>${help ? `<p class="gh">${help}</p>` : ''}<div class="opts ${cls}">${body}</div></div>`;

function renderControls() {
  const m = st.mode;
  $('#modes').innerHTML = MODES.map(([k, l]) => `<button type="button" role="radio" data-mode="${k}" id="mode-${k}" aria-checked="${k === m}" tabindex="${k === m ? 0 : -1}">${l}</button>`).join('');
  let h = '';
  if (m === 'shake') {
    const s = st.shake, z = SIZES.find(x => x.id === s.size);
    h += grp('Flavor', '25 flavors. All can be made gluten-free except Cookies &amp; Cream.', SHAKES.map(f => opt('radio', 'flavor', f.n, f.n, f.n === s.flavor, '', PH.shake(f.n))).join(''), 'pics');
    h += grp('Size', '', SIZES.map(x => opt('radio', 'size', x.id, `${x.n} · ${money(x.price)}`, x.id === s.size, `${x.oz} oz · ${x.cal} cal · ${x.p} g protein`)).join(''));
    if (z.oz === 24) h += grp('Go bigger', '', opt('checkbox', 'big', '32', 'Upgrade to 32 oz · +$1.00', s.big));
    h += grp('Boost it', 'Optional.', BOOSTS.map(b => opt('checkbox', 'boost', b.id, `${b.n} · +${money(b.price)}`, s.boosts.includes(b.id), b.d)).join(''));
  } else if (m === 'tea' || m === 'ptea') {
    const s = st[m], levels = m === 'tea' ? LEVELS : PLEVELS, adds = m === 'tea' ? TEA_ADDS : PTEA_ADDS, l = levels.find(x => x.id === s.level);
    const fl = m === 'tea' ? TEAS : PTEAS;
    h += grp('Flavor', m === 'tea' ? '20 flavors, all sugar-free.' : '5 protein tea flavors.', fl.map(f => opt('radio', 'flavor', f.n, f.n, f.n === s.flavor, m === 'tea' ? f.f.join(', ') : '', m === 'tea' ? PH.tea(f.n) : PH.ptea(f.n))).join(''), 'pics');
    h += grp('Energy level', '', levels.map(x => opt('radio', 'level', x.id, x.n, x.id === s.level, x.caf ? `${x.caf} mg caffeine` : 'No caffeine')).join(''));
    h += grp('Size', '', l.sizes.map(([oz, p]) => opt('radio', 'oz', String(oz), `${oz} oz · ${money(p)}`, oz === s.oz)).join(''));
    h += grp('Add-ons', 'Optional.', adds.map(a => opt('checkbox', 'add', a.id, `${a.n} · +${money(a.price)}`, s.adds.includes(a.id), a.d)).join(''));
    h += `<p class="hint">Getting a protein shake too? Pair them as a combo and save up to $2.28. <a href="#combos">See combos</a></p>`;
  } else if (m === 'coffee') {
    const s = st.coffee;
    h += grp('Base', '', COFFEE_BASES.map(b => opt('radio', 'base', b.n, b.n, b.n === s.base)).join(''));
    h += grp('Flavors', 'Up to 2 included. Each extra flavor is $0.50.', COFFEE_FLAVORS.map(f => opt('checkbox', 'cflavor', f, f, s.flavors.includes(f))).join(''));
    h += grp('Add-ons', 'Optional.', COFFEE_ADDS.map(a => opt('checkbox', 'add', a.id, `${a.n} · +${money(a.price)}`, s.adds.includes(a.id), a.d)).join(''));
  } else {
    const s = st.bakery;
    h += grp('Pick one', '250 calories and 25 g protein before toppings.', Object.entries(BAKE).map(([k, v]) => opt('radio', 'item', k, `${v.n} · ${money(v.price)}`, k === s.item)).join(''));
    h += grp('Base', '', BAKE_BASES.map(n => opt('radio', 'bbase', n, n, n === s.base)).join(''));
    h += grp('Toppings', '3 included. Each extra topping is $0.50.', TOPS.map(t => opt('checkbox', 'top', t, t, s.tops.includes(t))).join(''));
    h += grp('Gluten-free', '', opt('checkbox', 'gf', 'gf', 'Make it gluten-free', s.gf));
    h += `<p class="hint">Add any tea to your order and this is $1.50 off at the counter.</p>`;
  }
  const had = document.activeElement && document.activeElement.id;
  $('#controls').innerHTML = h;
  if (had && had.startsWith('b-')) { const el = document.getElementById(had); if (el) el.focus({ preventScroll: true }); }
}

function renderPreview() {
  const r = compute();
  const art = $('#pvArt');
  art.className = 'pv-art ph ' + r.art.bg + (r.kind === 'bakery' ? ' wide' : '');
  if (art.dataset.src !== r.art.src) { art.innerHTML = img(r.art, false); art.dataset.src = r.art.src; }
  $('#pvTitle').textContent = r.title;
  $('#pvLines').textContent = r.lines.join(' · ');
  const tiles = [['Calories', r.cal == null ? '—' : String(Math.round(r.cal))], ['Protein', (r.p ? +r.p.toFixed(1) : 0) + ' g'], ['Caffeine', r.caf + ' mg']];
  $('#pvMacros').innerHTML = tiles.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
  $('#pvNote').textContent = r.note;
  $('#pvPrice').textContent = money(r.price);
}

function onControl(e) {
  const t = e.target; if (!t.name) return;
  const m = st.mode, s = st[m];
  const toggle = (arr, v) => t.checked ? (arr.includes(v) ? arr : [...arr, v]) : arr.filter(x => x !== v);
  if (t.name === 'flavor') s.flavor = t.value;
  if (t.name === 'size') { s.size = t.value; if (!SIZES.find(x => x.id === t.value && x.oz === 24)) s.big = false; }
  if (t.name === 'big') s.big = t.checked;
  if (t.name === 'boost') s.boosts = toggle(s.boosts, t.value);
  if (t.name === 'level') { s.level = t.value; const l = (m === 'tea' ? LEVELS : PLEVELS).find(x => x.id === t.value); if (!l.sizes.some(x => x[0] === s.oz)) s.oz = l.sizes[0][0]; }
  if (t.name === 'oz') s.oz = +t.value;
  if (t.name === 'add') s.adds = toggle(s.adds, t.value);
  if (t.name === 'base') s.base = t.value;
  if (t.name === 'cflavor') s.flavors = toggle(s.flavors, t.value);
  if (t.name === 'item') s.item = t.value;
  if (t.name === 'bbase') s.base = t.value;
  if (t.name === 'top') s.tops = toggle(s.tops, t.value);
  if (t.name === 'gf') s.gf = t.checked;
  if (['size', 'level'].includes(t.name)) renderControls();
  renderPreview();
}

function setMode(mode, focus) {
  st.mode = mode;
  renderControls(); renderPreview();
  if (focus) $('#mode-' + mode).focus();
}

function goBuild(mode, v) {
  if (mode === 'shake' && v) st.shake.flavor = v;
  if (mode === 'tea' && v) st.tea.flavor = v;
  if (mode === 'ptea' && v) st.ptea.flavor = v;
  if (mode === 'bakery' && v) st.bakery.item = v;
  setMode(mode);
  $('#build').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}

/* order */
function orderTotal() { return st.order.reduce((t, i) => t + i.price, 0); }
function orderHint() {
  const k = st.order.map(i => i.kind);
  const tea = k.includes('tea'), shake = k.includes('shake'), bake = k.includes('bakery');
  if (tea && bake) return 'Waffles and donuts are $1.50 off with a tea. Combo savings come off at the counter.';
  if (tea && shake) return 'A tea and a shake can ring up as a combo for less. Ask at the counter.';
  return '';
}
function orderText() {
  return ['Crush Nutrition order', ...st.order.map(i => `- ${i.title} (${i.lines.join(', ')}): ${money(i.price)}`), `Total before tax: ${money(orderTotal())}`].join('\n');
}
function renderOrder() {
  const n = st.order.length;
  $('#orderList').innerHTML = st.order.map((i, x) => `<li><div class="oi"><b>${esc(i.title)}</b><small>${esc(i.lines.join(' · '))}</small></div><span class="op">${money(i.price)}</span><button type="button" class="x" data-rm="${x}" aria-label="Remove ${esc(i.title)}">×</button></li>`).join('');
  $('#orderEmpty').hidden = n > 0;
  $('#orderFoot').hidden = n === 0;
  $('#clearBtn').hidden = n === 0;
  $('#orderTotal').textContent = money(orderTotal());
  $('#orderHint').textContent = orderHint();
  $('#mobileOrder').hidden = n === 0;
  $('#moText').textContent = `${n} item${n > 1 ? 's' : ''} · ${money(orderTotal())}`;
}
function addToOrder() {
  const r = compute();
  st.order.push({ kind: r.kind, title: r.title, lines: r.lines, price: Math.round(r.price * 100) / 100 });
  save(); renderOrder();
  const b = $('#addBtn'); b.textContent = 'Added ✓';
  clearTimeout(addToOrder.t); addToOrder.t = setTimeout(() => { b.textContent = 'Add to my order'; }, 1400);
}

let lastFocus = null;
function openSheet() {
  lastFocus = document.activeElement;
  $('#sheetList').innerHTML = st.order.map(i => `<li><div><b>${esc(i.title)}</b><small>${esc(i.lines.join(' · '))}</small></div><span class="sp">${money(i.price)}</span></li>`).join('');
  $('#sheetTotal').textContent = money(orderTotal());
  $('#sheetHint').textContent = orderHint();
  $('#copied').textContent = '';
  $('#sheet').hidden = false;
  document.body.style.overflow = 'hidden';
  $('#sheetClose').focus();
}
function closeSheet() {
  $('#sheet').hidden = true;
  document.body.style.overflow = '';
  if (lastFocus) lastFocus.focus();
}
async function copyOrder(out) {
  try { await navigator.clipboard.writeText(orderText()); if (out) out.textContent = 'Copied. Paste it in a text or note.'; }
  catch (e) { if (out) out.textContent = 'Copy isn’t available here. Show this screen at the counter instead.'; }
}

/* ---------------- combos ---------------- */

const COMBOS = [
  { n: 'Cooler', oz: 16, tea: 3.65, c16: 8.39, c24: 10.14, pic: 'Otter Pop', sh: 'Funfetti' },
  { n: 'Refresher', oz: 16, tea: 5.49, c16: 10.23, c24: 11.98, pic: 'Strawberry Blast', sh: 'Banana Bread' },
  { n: 'Energizer', oz: 24, tea: 7.37, c16: 12.25, c24: 13.78, pic: 'Orange Crush', sh: 'Java Chip' },
  { n: 'Power Tea', oz: 24, tea: 8.28, c16: 13.39, c24: 14.49, pic: 'Bahama Mama', sh: 'Strawberry Banana' }
];
let comboSize = 24;
function renderCombos() {
  const shake = comboSize === 16 ? 6.47 : 8.49;
  const max = Math.max(...COMBOS.map(c => c.tea + shake));
  $('#comboList').innerHTML = COMBOS.map(c => {
    const combo = comboSize === 16 ? c.c16 : c.c24, sep = c.tea + shake;
    return `<li class="combo"><div class="pair">${tile(PH.tea(c.pic))}<span class="plus">+</span>${tile(PH.shake(c.sh))}
      <div><h3>${c.n}</h3><p class="what">${c.oz} oz ${c.n} + ${comboSize} oz shake</p></div></div>
      <div class="cmp"><div><span>Separately</span><span class="bar" style="width:${(sep / max * 100).toFixed(1)}%"></span><b>${money(sep)}</b></div>
      <div><span>As a combo</span><span class="bar c" style="width:${(combo / max * 100).toFixed(1)}%"></span><b>${money(combo)}</b></div></div>
      <div class="save"><small>You save</small><b>${money(sep - combo)}</b></div></li>`;
  }).join('');
}

/* ---------------- boot ---------------- */

function start(data) {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (Array.isArray(saved)) st.order = saved.filter(i => i && typeof i.title === 'string' && typeof i.price === 'number' && Array.isArray(i.lines));
  } catch (e) { /* ignore */ }
  if (data && data.st && typeof data.st === 'object') {
    const d = DEFAULTS();
    for (const k of Object.keys(d)) if (data.st[k] != null) st[k] = data.st[k];
  }
  if (data && data.heroSel != null) heroSel = data.heroSel;
  renderHero(); renderMarquee(); renderBars(); renderMenu(); renderCombos();
  renderControls(); renderPreview(); renderOrder();
  window.claude?.hot?.snapshot?.(() => ({ st, heroSel }));
}

// events
document.addEventListener('click', e => {
  const t = e.target.closest('button, a'); if (!t) return;
  if (t.matches('.wt')) pickHero(+t.id.slice(2));
  else if (t.id === 'heroGo') {
    const g = HERO[heroSel].go;
    goBuild(g.mode, g.flavor);
  }
  else if (t.dataset.go) goBuild(t.dataset.go, t.dataset.v);
  else if (t.dataset.mode) setMode(t.dataset.mode);
  else if (t.dataset.m) { mathMode = t.dataset.m; $$('[data-m]').forEach(b => b.setAttribute('aria-checked', b === t)); renderBars(); }
  else if (t.dataset.s) { comboSize = +t.dataset.s; $$('[data-s]').forEach(b => b.setAttribute('aria-checked', b === t)); renderCombos(); }
  else if (t.dataset.k) { $$('#shakeChips button').forEach(b => b.setAttribute('aria-pressed', b === t)); filterShakes(); }
  else if (t.getAttribute('role') === 'tab' && t.closest('#tabs')) selectTab(t);
  else if (t.dataset.rm != null) { st.order.splice(+t.dataset.rm, 1); save(); renderOrder(); }
  else if (t.id === 'addBtn') addToOrder();
  else if (t.id === 'clearBtn') { st.order = []; save(); renderOrder(); }
  else if (t.id === 'showBtn' || t.id === 'moShow') openSheet();
  else if (t.id === 'copyBtn') copyOrder(null).then(() => { const b = $('#copyBtn'); b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy order'; }, 1400); });
  else if (t.id === 'sheetCopy') copyOrder($('#copied'));
  else if (t.id === 'sheetClose' || t.id === 'sheetDone') closeSheet();
  else if (t.id === 'burger') {
    const open = t.getAttribute('aria-expanded') !== 'true';
    t.setAttribute('aria-expanded', open); t.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    $('#links').classList.toggle('open', open);
  }
  else if (t.closest('#links')) { $('#links').classList.remove('open'); $('#burger').setAttribute('aria-expanded', 'false'); $('#burger').setAttribute('aria-label', 'Open menu'); }
});
$('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') closeSheet(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('#sheet').hidden) closeSheet();
  const arrow = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (!arrow) return;
  const t = e.target;
  if (t.closest && t.closest('#tabs') && t.getAttribute('role') === 'tab') {
    const tabs = $$('#tabs [role=tab]'); e.preventDefault();
    selectTab(tabs[(tabs.indexOf(t) + arrow + tabs.length) % tabs.length], true);
  } else if (t.matches && t.matches('.wt')) {
    e.preventDefault(); pickHero(heroSel + arrow); $('#hc' + heroSel).focus();
  } else if (t.dataset && t.dataset.mode) {
    e.preventDefault(); const i = MODES.findIndex(([k]) => k === st.mode);
    setMode(MODES[(i + arrow + MODES.length) % MODES.length][0], true);
  }
});
$('#controls').addEventListener('change', onControl);
$('#shakeSearch').addEventListener('input', filterShakes);
$('#teaSearch').addEventListener('input', filterTeas);

addEventListener('claude:export', e => {
  e.detail?.setRows?.('#shakeGrid', SHAKES.map(s => ({ Shake: s.n, Type: s.t.map(t => TAGS[t]).join(', '), Note: s.note || '', 'Regular 24 oz': '$8.49' })));
  e.detail?.setRows?.('#teaGrid', TEAS.map(t => ({ 'Energy tea': t.n, Flavors: t.f.join(', ') })));
});

if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data ?? {});
}
