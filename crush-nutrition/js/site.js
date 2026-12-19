{
/* Crush Nutrition Reno: menu data, goals, nutrition charts and the protein calculator.
   Every price and nutrition figure is copied from Crush's posted menu boards. */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => '$' + n.toFixed(2);
const slug = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/* ---------------- photos: transparent cut-outs from the menu boards ---------------- */
const SIZE = {"coffee":[323,467],"donuts":[886,323],"ptea-cherry-nerds":[148,230],"ptea-fruit-punch":[151,234],"ptea-peach-ring":[154,242],"ptea-ranch-water":[148,235],"ptea-tropical-coconut":[154,238],"shake-apple-pie-brulee":[159,262],"shake-banana-bread":[152,250],"shake-banana-peanut-butter":[153,251],"shake-banana-split":[163,252],"shake-blueberry-muffin":[159,258],"shake-chocolate-caramel-cheesecake":[160,262],"shake-cinnamon-toast-crunch":[159,261],"shake-cookies-cream":[152,250],"shake-dole-whip":[161,260],"shake-dutch-chocolate-brownie":[157,257],"shake-fruity-pebbles":[160,262],"shake-funfetti":[152,250],"shake-java-chip":[162,251],"shake-lemon-pound-cake":[163,254],"shake-mint-chip":[159,264],"shake-payday":[158,251],"shake-peanut-butter-cookie":[158,255],"shake-peanut-butter-cup":[154,258],"shake-pina-colada":[156,260],"shake-salted-caramel-cookie-dough":[153,254],"shake-salted-caramel-latte":[154,251],"shake-snickers":[159,261],"shake-strawberry-banana":[154,255],"shake-strawberry-cheesecake":[157,254],"shake-white-chocolate-raspberry-cheesecake":[155,256],"snack-cake-pop-bites":[191,261],"snack-protein-balls":[237,200],"snack-protein-cookie-dough":[203,248],"tea-aloha-sunset":[182,303],"tea-bahama-mama":[184,307],"tea-berry-crush":[184,302],"tea-cherry-nerds":[176,296],"tea-cucumber-lime":[182,304],"tea-huckleberry":[184,301],"tea-hulk-smash":[184,305],"tea-iron-man":[189,315],"tea-island-breeze":[180,302],"tea-jolly-rancher":[185,308],"tea-lemon-lagoon":[178,308],"tea-margarita":[184,307],"tea-orange-crush":[190,318],"tea-otter-pop":[192,308],"tea-peachy-peach":[176,298],"tea-shirley-temple":[190,309],"tea-spiderman":[185,308],"tea-strawberry-blast":[190,310],"tea-taste-the-rainbow":[193,314],"tea-tropicolada":[179,301],"waffles":[818,332]};
const KIND = { shake: 'protein shake', tea: 'energy tea', ptea: 'protein tea' };
// key is "shake:Banana Bread", "tea:Spiderman", "coffee", "donuts" ...
function pic(key, alt) {
  const [k, n] = key.split(':');
  const f = n ? `${k}-${slug(n)}` : k;
  const [w, h] = SIZE[f];
  const a = alt != null ? alt : n ? `${n} ${KIND[k]}` : '';
  return `<img src="images/drinks/${f}.webp" width="${w}" height="${h}" alt="${esc(a)}" decoding="async">`;
}

/* ---------------- menu data ---------------- */
const SHAKES = [
  { n: 'Cookies & Cream', t: ['dessert'], note: 'The one shake that can’t be made gluten-free.' },
  { n: 'Banana Peanut Butter', t: ['pb', 'fruity'], note: 'Vanilla or chocolate base.' },
  { n: 'Strawberry Cheesecake', t: ['fruity', 'dessert'] },
  { n: 'Java Chip', t: ['coffee'] },
  { n: 'Salted Caramel Latte', t: ['coffee'] },
  { n: 'Banana Bread', t: ['dessert', 'fruity'], star: 'Reviewers’ pick', note: 'The shake Google reviewers mention most.' },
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
  { n: 'Piña Colada', t: ['fruity'], note: 'Add strawberry to make it a Lava Flow.' },
  { n: 'Dutch Chocolate Brownie', t: ['dessert'] },
  { n: 'Blueberry Muffin', t: ['fruity', 'dessert'] },
  { n: 'White Chocolate Raspberry Cheesecake', t: ['fruity', 'dessert'] },
  { n: 'Peanut Butter Cup', t: ['pb'], note: 'Vanilla or chocolate base.' },
  { n: 'Mint Chip', t: ['dessert'] },
  { n: 'Lemon Pound Cake', t: ['dessert', 'fruity'] },
  { n: 'Banana Split', t: ['fruity', 'dessert'] }
];
const SIZES = [
  { n: 'Small / Kids', oz: 16, price: 6.47, cal: 100, p: 12, carbs: 8, fiber: 1.5, fat: 2.25 },
  { n: 'Regular', oz: 24, price: 8.49, cal: 170, p: 17, carbs: 13, fiber: 3, fat: 3 },
  { n: 'Extra Protein', oz: 24, price: 10.12, cal: 210, p: 24, carbs: 16, fiber: 3.5, fat: 4.5 },
  { n: 'Post Workout', oz: 24, price: 12.00, cal: 300, p: 33, carbs: 27, fiber: 4, fat: 3.5, extra: 'Whey, casein, BCAAs and L-glutamine' }
];
const BOOSTS = [
  { n: 'Fiber', s: '5 g', d: 'Keeps digestion regular and helps you stay full.', price: 2.00 },
  { n: 'Probiotic', d: 'Adds helpful bacteria that support gut health.', price: 1.50 },
  { n: 'Creatine', s: '5 g creatine monohydrate', d: 'One of the most researched supplements for strength and power when you train.', price: 2.00 },
  { n: 'Extra PB', s: '60 cal, 6 g protein', d: 'More protein and more peanut butter flavor.', price: 0.75 },
  { n: 'Collagen', d: 'Studied for skin hydration, elasticity and joint comfort.', price: 3.00 },
  { n: 'Coffee', s: '0 cal, 85 mg caffeine', d: 'About a cup of coffee’s worth of caffeine.', price: 1.00 },
  { n: 'Donut Hole Shot', s: 'Listed on the menu as a fat reducer', d: '', price: 5.00 }
];
const TEAS = [
  ['Aloha Sunset', 'Orange, peach, raspberry'], ['Island Breeze', 'Tropical fruit, mango, peach, blueberry'],
  ['Spiderman', 'Blue blast, cherry, rainbow candy, pomegranate'], ['Jolly Rancher', 'Green apple, watermelon, rainbow candy'],
  ['Cucumber Lime', 'Cucumber, watermelon, lemon-lime'], ['Huckleberry', 'Strawberry, huckleberry, pomegranate'],
  ['Hulk Smash', 'Green apple, grape, lemon-lime'], ['Tropicolada', 'Tropical, piña colada, pineapple, coconut'],
  ['Lemon Lagoon', 'Blue blast, strawberry, pink lemonade, lemon-lime'], ['Cherry Nerds', 'Cherry, blue raspberry, pomegranate'],
  ['Bahama Mama', 'Watermelon, pineapple, coconut, tropical fruit'], ['Margarita', 'Cucumber lime, margarita, lemon-lime'],
  ['Strawberry Blast', 'Strawberry, pomegranate'], ['Berry Crush', 'Blackberry, strawberry kiwi, pomegranate, grape'],
  ['Peachy Peach', 'Peach, mandarin, tropical fruit'], ['Shirley Temple', 'Cherry, strawberry, pomegranate'],
  ['Otter Pop', 'Green apple, blue blast, lime'], ['Orange Crush', 'Orange, melon, pineapple'],
  ['Taste the Rainbow', 'Blue blast, pineapple, mango, rainbow candy'], ['Iron Man', 'Mango, strawberry, orange']
].map(([n, f]) => ({ n, f }));
const PTEAS = [
  ['Ranch Water', 'Peach mango, cucumber lime, margarita, watermelon'], ['Cherry Nerds', 'Wild berry, cherry, raspberry, blue raspberry, blue blast'],
  ['Tropical Coconut', 'Peach mango, piña colada, coconut, pineapple'], ['Fruit Punch', 'Wild berry, cherry limeade, fruit punch, lime'],
  ['Peach Ring', 'Peach mango, white grape, peach']
].map(([n, f]) => ({ n, f }));
const LEVELS = [
  { n: 'Cooler', also: 'Kids Cooler', caf: 0, cal: null, k: 'Caffeine free. Aloe vera and sugar-free stevia flavors.', sizes: [[16, 3.65], [24, 4.59]] },
  { n: 'Refresher', caf: 85, cal: 5, k: 'Herbal tea, aloe vera and sugar-free stevia flavors.', sizes: [[16, 5.49], [24, 6.39]] },
  { n: 'Energizer', caf: 85, cal: 15, k: 'B-vitamin energy drink, guarana, ginseng, aloe vera and sugar-free stevia flavors.', sizes: [[24, 7.37], [32, 8.26]] },
  { n: 'Power Tea', caf: 170, cal: 20, k: 'Herbal tea plus the Energizer: B-vitamin energy drink, guarana, ginseng and aloe vera.', sizes: [[24, 8.28], [32, 9.18]], tag: 'Most popular' }
];
const PLEVELS = [
  { n: 'Protein Cooler', caf: 0, sizes: [7.09, 7.95] },
  { n: 'Protein Refresher', caf: 85, sizes: [8.39, 9.27] },
  { n: 'Protein Energizer', caf: 85, sizes: [10.49, 11.38] },
  { n: 'Protein Power Tea', caf: 170, sizes: [11.99, 12.88] }
];
const TEA_ADDS = [
  { n: 'Collagen', d: 'Studied for skin hydration, elasticity and joint comfort.', price: 3.00 },
  { n: 'Probiotic', d: 'Adds helpful bacteria that support gut health.', price: 1.50 },
  { n: 'Guarana', s: '+40 mg caffeine', d: 'Extra energy and focus.', price: 1.50 },
  { n: 'Immune Booster', s: 'Vitamin C, echinacea and zinc', d: 'Orange flavor.', price: 2.00 },
  { n: 'Electrolyte Booster', s: '5 cal, 1,000 mg sodium, 200 mg potassium, 60 mg magnesium', d: 'Helps you rehydrate after a workout or a hot day.', price: 2.50 }
];
const PTEA_ADDS = [{ n: 'Extra Protein', s: '35 cal, 7.5 g protein, 1.5 g fat', d: '', price: 2.00 }, ...TEA_ADDS];
const COFFEE_ADDS = [
  { n: 'Extra Coffee', s: '0 cal, 85 mg caffeine', d: '', price: 1.00 },
  { n: 'Collagen', d: 'Studied for skin hydration, elasticity and joint comfort.', price: 3.00 },
  { n: 'Extra Protein Coffee', s: '50 cal, 7.5 g protein, 40 mg caffeine', d: '', price: 2.50 },
  { n: 'Extra Protein, vanilla or chocolate', s: '55 cal, 7 g protein, 1.5 g carbs, 1.75 g fat', d: '', price: 2.00 },
  { n: 'Fat Burner', d: '', price: 5.00 }
];
const COMBOS = [
  { n: 'Cooler', oz: 16, tea: 3.65, c16: 8.39, c24: 10.14 },
  { n: 'Refresher', oz: 16, tea: 5.49, c16: 10.23, c24: 11.98 },
  { n: 'Energizer', oz: 24, tea: 7.37, c16: 12.25, c24: 13.78 },
  { n: 'Power Tea', oz: 24, tea: 8.28, c16: 13.39, c24: 14.49 }
];
const BAKE = [
  { n: 'Protein donuts', img: 'donuts', alt: 'Protein donuts with chocolate drizzle and Oreo, and a box of sprinkle donuts', price: 10.49 },
  { n: 'Protein waffle', img: 'waffles', alt: 'Protein waffles with chocolate and Oreo, and a waffle topped with strawberries and banana', price: 12.79 }
];
const SNACKS = [
  { n: 'Cake Pop Bites', img: 'snack-cake-pop-bites', d: '50 cal, 5 g protein, 4 g carbs, 1 g fat', price: 3.29 },
  { n: 'Protein Cookie Dough', img: 'snack-protein-cookie-dough', d: '150 cal, 21 g protein, 13 g carbs, 2.3 g fiber, 8.7 g fat', price: 8.00 },
  { n: 'Protein Balls', img: 'snack-protein-balls', d: '100 cal, 5 g protein, 8 g carbs, 8 g fat per ball', price: 8.00 }
];
const SHOTS = [
  { n: 'Immunity Shot', d: 'Vitamins C and D, echinacea, Epicor and zinc.', price: '$4.50' },
  { n: 'Super Greens Shot', d: '40 cal, 5 g carbs, 1 g protein. An organic blend of fruits, vegetables and herbs with spirulina, chlorella, moringa, barley grass and wheatgrass, plus organic turmeric and ashwagandha.', price: '$4.00' },
  { n: 'Immunity Lemonade, caffeine free', d: 'Vitamins C and D, echinacea, Epicor, zinc and aloe vera. Hot or cold.', price: '$7.37' },
  { n: 'Immunity Lemonade, caffeinated', d: '85 mg caffeine with vitamins C and D, echinacea, Epicor, zinc and aloe vera. Hot or cold.', price: '$8.69' }
];

/* ---------------- goals ---------------- */
const GOALS = [
  { id: 'energy', n: 'Energy and focus',
    why: 'Caffeine blocks the brain signal that makes you feel tired, so you feel more alert and can focus longer. The Energizer and Power Tea add guarana, a plant that’s naturally high in caffeine, plus ginseng and B vitamins, with 15 to 20 calories and no sugar, so there’s no sugar crash later.',
    picks: [['tea:Spiderman', 'Energizer, any flavor', '85 mg caffeine · 15 cal · from $7.37'], ['tea:Iron Man', 'Power Tea, any flavor', '170 mg caffeine · 20 cal · from $8.28'], ['coffee', 'Protein coffee', '80 mg caffeine · 15 g protein · $7.39']],
    adds: [TEA_ADDS[2]], src: 'Most healthy adults can have up to 400 mg of caffeine a day (U.S. Food and Drug Administration).' },
  { id: 'muscle', n: 'Build muscle and recover',
    why: 'Your muscles repair and grow with protein after you train, and sports nutrition research supports 20 to 40 g within a couple of hours of a workout. The Post Workout shake has 33 g from whey, which your body absorbs fast, and casein, which it absorbs slowly, plus BCAAs and L-glutamine.',
    picks: [['shake:Java Chip', 'Post Workout shake, any flavor', '33 g protein · 300 cal · $12.00'], ['shake:Peanut Butter Cup', 'Extra Protein shake', '24 g protein · 210 cal · $10.12'], ['snack-protein-cookie-dough', 'Protein cookie dough', '21 g protein · 150 cal · $8.00']],
    adds: [BOOSTS[2], BOOSTS[3]], src: 'Protein guidance from the International Society of Sports Nutrition.' },
  { id: 'full', n: 'Stay full on fewer calories',
    why: 'Protein and fiber keep you full the longest, which makes it easier to stick to your calorie goals. A Regular shake gives you 17 g of protein and 3 g of fiber for 170 calories, and a protein tea gives you 15 g of protein for 70.',
    picks: [['shake:Strawberry Banana', 'Regular shake', '17 g protein · 3 g fiber · 170 cal · $8.49'], ['ptea:Peach Ring', 'Protein tea', '15 g protein · 70 cal · 0 g sugar · from $7.09'], ['coffee', 'Protein coffee', '15 g protein · 100 cal · $7.39']],
    adds: [BOOSTS[0], PTEA_ADDS[0]] },
  { id: 'gut', n: 'Gut health',
    why: 'Fiber feeds the helpful bacteria in your gut and keeps digestion regular, yet most adults get less than the 25 to 34 g a day that U.S. dietary guidelines recommend. A probiotic adds live, helpful bacteria. You can put both in any shake.',
    picks: [['shake:Blueberry Muffin', 'Regular shake with fiber and probiotic', '8 g fiber · 17 g protein · $11.99'], ['shake:Banana Bread', 'Post Workout shake with fiber', '9 g fiber · 33 g protein · $14.00'], [null, 'Super Greens Shot', 'Spirulina, chlorella, moringa, barley grass and wheatgrass · $4.00']],
    adds: [BOOSTS[0], BOOSTS[1]], src: 'Fiber guidance from the Dietary Guidelines for Americans.' },
  { id: 'hydrate', n: 'Hydration',
    why: 'Reno’s dry, high-desert air pulls water out of you faster than you notice. The Electrolyte Booster adds sodium, potassium and magnesium to any tea, which helps your body hold on to the fluid you drink. It’s a good pick after a workout, a hike or a hot day. It has 1,000 mg of sodium, about 43% of a day’s limit, so skip it if you’re watching salt.',
    picks: [['tea:Otter Pop', 'Cooler with electrolytes', 'Caffeine free · from $6.15'], ['tea:Cucumber Lime', 'Refresher with electrolytes', '85 mg caffeine · 10 cal · from $7.99']],
    adds: [TEA_ADDS[4]], src: 'Daily sodium limit of 2,300 mg from the U.S. Food and Drug Administration.' },
  { id: 'immune', n: 'Immune support',
    why: 'Vitamin C, vitamin D and zinc each play a part in normal immune function. The Immunity Shot and Immunity Lemonade combine all three with echinacea and Epicor, and the Immune Booster adds vitamin C, echinacea and zinc to any tea.',
    picks: [[null, 'Immunity Shot', 'Vitamins C and D, echinacea, Epicor, zinc · $4.50'], [null, 'Immunity Lemonade', 'Hot or cold · caffeine free $7.37, caffeinated $8.69'], [null, 'Super Greens Shot', 'Greens, turmeric and ashwagandha · $4.00']],
    adds: [TEA_ADDS[3]] },
  { id: 'skin', n: 'Skin, hair and joints',
    why: 'Collagen is the protein that gives your skin its structure and cushions your joints. Studies of collagen supplements suggest they may help skin hydration and elasticity and ease joint discomfort. You can add it to any shake, tea or protein coffee.',
    picks: [['shake:White Chocolate Raspberry Cheesecake', 'Any shake with collagen', 'Regular from $11.49'], ['tea:Huckleberry', 'Any tea with collagen', 'Cooler from $6.65'], ['coffee', 'Protein coffee with collagen', '$10.39']],
    adds: [BOOSTS[4]] },
  { id: 'kids', n: 'Caffeine-free and kids',
    why: 'Pediatricians recommend that kids skip caffeine and energy drinks. Every Cooler is caffeine free, and a Small/Kids shake has 12 g of protein and 24 vitamins and minerals in 100 calories.',
    picks: [['tea:Taste the Rainbow', 'Kids Cooler', '0 mg caffeine · 16 oz $3.65'], ['shake:Funfetti', 'Small/Kids shake', '12 g protein · 100 cal · $6.47'], ['ptea:Tropical Coconut', 'Protein Cooler', '0 mg caffeine · 15 g protein · from $7.09']],
    adds: [], src: 'Caffeine guidance from the American Academy of Pediatrics.' },
  { id: 'sweet', n: 'Something sweet',
    why: 'Dessert flavors without the dessert. A Regular Banana Bread, Funfetti or Cookies & Cream shake has 170 calories and 17 g of protein, and the protein donuts and waffles have 25 g of protein and 5 g of fiber before toppings.',
    picks: [['shake:Banana Bread', 'Banana Bread shake', 'Reviewers’ pick · 17 g protein · 170 cal'], ['donuts', 'Protein donuts', '25 g protein · 250 cal · $10.49'], ['waffles', 'Protein waffle', '25 g protein · 250 cal · $12.79']],
    adds: [], src: 'Get $1.50 off donuts or a waffle when you add any tea.' }
];

/* ---------------- state ---------------- */
let st = { tab: 't-shakes', goal: 'energy', chip: 'all' };
const snap = () => ({ ...st, wt: $('#wt').value, act: $('#act-low').checked ? 'low' : 'high' });

/* ---------------- hero and picture groups ---------------- */
const LINEUP = [ // key, centre x %, bottom %, height %, layer
  ['tea:Hulk Smash', 26, 31, 44, 1], ['shake:Java Chip', 50, 33, 43, 1], ['tea:Orange Crush', 74, 31, 44, 1],
  ['tea:Aloha Sunset', 13, 5, 54, 2], ['shake:Banana Bread', 37.5, 3, 55, 3], ['tea:Taste the Rainbow', 62.5, 3, 58, 3], ['shake:Strawberry Banana', 87, 5, 53, 2]
];
function renderPictures() {
  $('#lineup').innerHTML = LINEUP.map(([k, x, b, h, z]) => `<div class="cup" style="left:${x}%;bottom:${b}%;height:${h}%;z-index:${z}">${pic(k, '')}</div>`).join('');
  $('#bodyPics').innerHTML = ['shake:Strawberry Banana', 'shake:Banana Bread', 'shake:Java Chip'].map(k => pic(k, '')).join('');
  $('#brainPics').innerHTML = ['tea:Aloha Sunset', 'tea:Taste the Rainbow', 'tea:Spiderman'].map(k => pic(k, '')).join('');
}

/* ---------------- goals ---------------- */
function addRows(list) {
  return list.map(a => `<li><div><b>${esc(a.n)}</b>${a.s || a.d ? `<small>${esc([a.s, a.d].filter(Boolean).join('. '))}</small>` : ''}</div><span class="pr">+${money(a.price)}</span></li>`).join('');
}
function renderGoals() {
  $('#glist').innerHTML = GOALS.map(g => `<button type="button" role="tab" id="g-${g.id}" aria-controls="gpanel" aria-selected="${g.id === st.goal}" tabindex="${g.id === st.goal ? 0 : -1}">${esc(g.n)}</button>`).join('');
  const g = GOALS.find(x => x.id === st.goal);
  $('#gpanel').setAttribute('aria-labelledby', 'g-' + g.id);
  $('#gpanel').innerHTML = `<h3>${esc(g.n)}</h3><p class="why">${esc(g.why)}</p>
    <h4>What to order</h4>
    <div class="picks">${g.picks.map(([k, n, line]) => `<div class="pick">${k ? `<span class="ph${/donuts|waffles/.test(k) ? ' wide' : ''}">${pic(k, n)}</span>` : '<span class="ph none">Shot</span>'}<div><b>${esc(n)}</b><span>${esc(line)}</span></div></div>`).join('')}</div>
    ${g.adds.length ? `<h4>Ask to add</h4><ul class="addrow">${addRows(g.adds)}</ul>` : ''}
    ${g.src ? `<p class="src">${esc(g.src)}</p>` : ''}`;
}
function pickGoal(id, focus) {
  st.goal = id; renderGoals();
  if (focus) $('#g-' + id).focus();
}

/* ---------------- nutrition charts ---------------- */
const PROT = [
  ['Protein tea', '70 cal, 15 g', 70, 15], ['Protein coffee', '100 cal, 15 g', 100, 15], ['Protein cookie dough', '150 cal, 21 g', 150, 21],
  ['Small shake', '100 cal, 12 g', 100, 12], ['Extra Protein shake', '210 cal, 24 g', 210, 24], ['Post Workout shake', '300 cal, 33 g', 300, 33],
  ['Regular shake', '170 cal, 17 g', 170, 17], ['Protein donuts', '250 cal, 25 g', 250, 25], ['Protein waffle', '250 cal, 25 g', 250, 25], ['Protein balls', '100 cal, 5 g', 100, 5]
].map(([n, d, cal, p]) => ({ n, d, v: p / cal * 100 })).sort((a, b) => b.v - a.v);
const CAF = [
  ['Cooler', 'Energy or protein tea', 0], ['Protein coffee', '', 80], ['Refresher', '', 85], ['Energizer', '', 85],
  ['Immunity Lemonade', 'Caffeinated', 85], ['Power Tea', '', 170], ['Power Tea + guarana', '', 210]
];
function bar(n, d, pct, val, top) {
  return `<li${top ? ' class="top"' : ''}><span class="lb">${esc(n)}${d ? `<small>${esc(d)}</small>` : ''}</span><span class="tr"><span class="fill" style="width:${pct}%"></span></span><span class="v">${val}</span></li>`;
}
function renderCharts() {
  const max = PROT[0].v;
  $('#protBars').innerHTML = PROT.map((m, i) => bar(m.n, m.d, (m.v / max * 100).toFixed(1), (Math.round(m.v * 10) / 10) + ' g', i === 0)).join('');
  $('#cafBars').innerHTML = CAF.map(([n, d, mg]) => bar(n, d, (mg / 400 * 100).toFixed(1), mg + ' mg', n === 'Power Tea')).join('');
}

/* ---------------- protein calculator ---------------- */
const COVER = [['Post Workout shake', 33], ['Extra Protein shake', 24], ['Protein cookie dough', 21], ['Regular shake', 17], ['Protein tea or coffee', 15]];
function calc() {
  const lb = parseFloat($('#wt').value);
  const ok = lb >= 60 && lb <= 500;
  if (!ok) { $('#needG').textContent = '–'; $('#needTxt').textContent = 'Enter a weight between 60 and 500 pounds.'; $('#cover').innerHTML = ''; return; }
  const kg = lb * 0.4536;
  const low = $('#act-low').checked;
  const a = Math.round(kg * (low ? 0.8 : 1.4)), b = Math.round(kg * 2.0);
  $('#needG').textContent = low ? `${a} g a day` : `${a}–${b} g a day`;
  $('#needTxt').textContent = low
    ? `That’s about ${Math.round(a / 3)} g at each of three meals. Here’s how much of your day each item covers:`
    : `Spread over three meals, that’s about ${Math.round(a / 3)}–${Math.round(b / 3)} g each. Here’s how much of your low end each item covers:`;
  $('#cover').innerHTML = COVER.map(([n, g]) => {
    const pct = Math.min(100, g / a * 100);
    return `<li><span>${esc(n)} <small>(${g} g)</small></span><span class="tr"><span class="fill" style="width:${pct.toFixed(1)}%"></span></span><span class="v">${Math.round(g / a * 100)}%</span></li>`;
  }).join('');
}

/* ---------------- menu ---------------- */
const td = (l, v) => `<td data-l="${esc(l)}">${v}</td>`;
const addTable = list => list.map(a => `<tr><td><b>${esc(a.n)}</b>${a.s ? `<small>${esc(a.s)}</small>` : ''}</td><td class="d">${esc(a.d || '')}</td><td>+${money(a.price)}</td></tr>`).join('');
const TAGS = [['all', 'All 25'], ['fruity', 'Fruity'], ['dessert', 'Dessert'], ['coffee', 'Coffee'], ['pb', 'Peanut butter'], ['nopb', 'No peanuts']];

function card(kind, i, item) {
  const sub = kind === 'shake'
    ? (item.star ? `<span class="tag">${esc(item.star)}</span>` : item.t.includes('pb') ? '<small>Contains peanuts</small>' : '')
    : `<small>${esc(item.f)}</small>`;
  return `<button type="button" class="fl" data-k="${kind}" data-i="${i}" aria-haspopup="dialog"><span class="ph">${pic(`${kind}:${item.n}`)}</span><b>${esc(item.n)}</b>${sub}</button>`;
}
function renderMenu() {
  $('#sizeTable tbody').innerHTML = SIZES.map(s => `<tr>${td('Size', `<b>${esc(s.n)}</b><small>${s.oz} oz${s.extra ? '. ' + esc(s.extra) : ''}</small>`)}${td('Calories', s.cal)}${td('Protein', s.p + ' g')}${td('Carbs', s.carbs + ' g')}${td('Fiber', s.fiber + ' g')}${td('Fat', s.fat + ' g')}${td('Price', money(s.price))}</tr>`).join('');
  $('#shakeChips').innerHTML = TAGS.map(([k, l]) => `<button type="button" data-chip="${k}" aria-pressed="${k === st.chip}">${l}</button>`).join('');
  $('#shakeGrid').innerHTML = SHAKES.map((s, i) => card('shake', i, s)).join('');
  $('#boostTable tbody').innerHTML = addTable(BOOSTS);

  $('#levels').innerHTML = LEVELS.map(l => `<div class="lvl"><h4>${esc(l.n)}${l.tag ? ` <span class="tagx">· ${esc(l.tag)}</span>` : ''}</h4>
    <p class="mg">${l.caf} mg <span>caffeine${l.cal != null ? `, ${l.cal} cal` : ''}</span></p>
    <div class="meter" aria-hidden="true"><i style="width:${l.caf / 170 * 100}%"></i></div>
    <p>${esc(l.k)}</p><p class="pz">${l.sizes.map(([oz, p]) => `${oz} oz ${money(p)}`).join(' · ')}</p></div>`).join('');
  $('#teaGrid').innerHTML = TEAS.map((t, i) => card('tea', i, t)).join('');
  $('#teaAdds tbody').innerHTML = addTable(TEA_ADDS);
  $('#combos tbody').innerHTML = COMBOS.map(c => {
    const s16 = c.tea + 6.47 - c.c16, s24 = c.tea + 8.49 - c.c24;
    return `<tr><td><b>${esc(c.n)}</b><small>${c.oz} oz tea</small></td><td>${money(c.c16)}<small>Save ${money(s16)}</small></td><td>${money(c.c24)}<small>Save ${money(s24)}</small></td></tr>`;
  }).join('');

  $('#pteaGrid').innerHTML = PTEAS.map((t, i) => card('ptea', i, t)).join('');
  $('#pLevels tbody').innerHTML = PLEVELS.map(l => `<tr>${td('Level', `<b>${esc(l.n)}</b>`)}${td('Caffeine', l.caf + ' mg')}${td('24 oz', money(l.sizes[0]))}${td('32 oz', money(l.sizes[1]))}</tr>`).join('');
  $('#pteaAdds tbody').innerHTML = addTable(PTEA_ADDS);

  $('#coffeeImg').innerHTML = pic('coffee', 'Two iced protein coffees in Crush cups');
  $('#coffeeAdds tbody').innerHTML = addTable(COFFEE_ADDS);

  $('#bake').innerHTML = BAKE.map(b => `<div class="bk"><div class="ph">${pic(b.img, b.alt)}</div>
    <div class="row"><h4>${esc(b.n)}</h4><span class="pz">${money(b.price)}</span></div>
    <div class="facts"><div><b>250</b><span>calories</span></div><div><b>25 g</b><span>protein</span></div><div><b>5 g</b><span>fiber</span></div><div><b>18 g</b><span>carbs</span></div><div><b>8 g</b><span>fat</span></div></div>
    <p class="note">13 g net carbs. Figures are before toppings.</p></div>`).join('');
  $('#snacks').innerHTML = SNACKS.map(s => `<div class="sn"><div class="ph">${pic(s.img, s.n)}</div><div><h4>${esc(s.n)}</h4><p>${esc(s.d)}</p><p class="pz">${money(s.price)}</p></div></div>`).join('');
  $('#shots').innerHTML = SHOTS.map(s => `<div class="shot"><div class="row"><h4>${esc(s.n)}</h4><span class="pz">${s.price}</span></div><p>${esc(s.d)}</p></div>`).join('');

  $('#pbList').textContent = SHAKES.filter(s => s.t.includes('pb')).map(s => s.n).join(', ') + '. The Extra PB boost adds peanut butter to any shake.';
}
function filterShakes() {
  const q = $('#shakeSearch').value.trim().toLowerCase();
  let shown = 0;
  $$('#shakeGrid .fl').forEach(b => {
    const s = SHAKES[b.dataset.i];
    const tagOk = st.chip === 'all' || (st.chip === 'nopb' ? !s.t.includes('pb') : s.t.includes(st.chip));
    const ok = tagOk && (!q || s.n.toLowerCase().includes(q));
    b.hidden = !ok; if (ok) shown++;
  });
  $('#shakeCount').textContent = shown === SHAKES.length ? 'Showing all 25 flavors' : `Showing ${shown} of 25 flavors`;
}
function filterTeas() {
  const q = $('#teaSearch').value.trim().toLowerCase();
  let shown = 0;
  $$('#teaGrid .fl').forEach(b => {
    const t = TEAS[b.dataset.i];
    const ok = !q || (t.n + ' ' + t.f).toLowerCase().includes(q);
    b.hidden = !ok; if (ok) shown++;
  });
  $('#teaCount').textContent = shown === TEAS.length ? 'Showing all 20 flavors' : `Showing ${shown} of 20 flavors`;
}
function selectTab(btn, focus) {
  $$('#tabs [role=tab]').forEach(t => {
    const on = t === btn;
    t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
    $('#' + t.getAttribute('aria-controls')).hidden = !on;
  });
  st.tab = btn.id;
  if (focus) btn.focus();
}

/* ---------------- detail dialog ---------------- */
const dlg = $('#dlg');
function openDetail(kind, i) {
  const it = kind === 'shake' ? SHAKES[i] : kind === 'tea' ? TEAS[i] : PTEAS[i];
  let table = '', good = [], extra = '';
  if (kind === 'shake') {
    table = `<table><thead><tr><th>Size</th><th>Calories</th><th>Protein</th><th>Price</th></tr></thead><tbody>${SIZES.map(s => `<tr><td>${esc(s.n)} <small>${s.oz} oz</small></td><td>${s.cal}</td><td>${s.p} g</td><td>${money(s.price)}</td></tr>`).join('')}</tbody></table>`;
    extra = [it.star && `<p class="flav"><b>${esc(it.star)}.</b> ${esc(it.note || '')}</p>`, !it.star && it.note && `<p class="flav">${esc(it.note)}</p>`, it.t.includes('pb') && '<p class="flav">Contains peanuts.</p>'].filter(Boolean).join('');
    good = ['muscle', 'full', 'gut'].concat(it.t.includes('dessert') ? ['sweet'] : []);
  } else if (kind === 'tea') {
    extra = `<p class="flav">${esc(it.f)}</p>`;
    table = `<table><thead><tr><th>Level</th><th>Caffeine</th><th>Price</th></tr></thead><tbody>${LEVELS.map(l => `<tr><td>${esc(l.n)}</td><td>${l.caf} mg</td><td>${l.sizes.map(([oz, p]) => `${oz} oz ${money(p)}`).join('<br>')}</td></tr>`).join('')}</tbody></table>`;
    good = ['energy', 'hydrate', 'kids'];
  } else {
    extra = `<p class="flav">${esc(it.f)}</p><p class="flav">70 calories, 15 g protein, 3 g carbs, 0 g sugar.</p>`;
    table = `<table><thead><tr><th>Level</th><th>Caffeine</th><th>24 oz</th><th>32 oz</th></tr></thead><tbody>${PLEVELS.map(l => `<tr><td>${esc(l.n)}</td><td>${l.caf} mg</td><td>${money(l.sizes[0])}</td><td>${money(l.sizes[1])}</td></tr>`).join('')}</tbody></table>`;
    good = ['full', 'energy', 'kids'];
  }
  $('#dlgBody').innerHTML = `<div class="dl"><div class="ph">${pic(`${kind}:${it.n}`)}</div><div class="bd">
    <h2 id="dlgTitle">${esc(it.n)}</h2><p class="kind">${kind === 'shake' ? 'Protein shake' : kind === 'tea' ? 'Energy tea' : 'Protein tea'}</p>${extra}
    <h4>${kind === 'shake' ? 'Sizes' : 'Energy levels'}</h4><div class="scroll">${table}</div>
    <h4>Good for</h4><ul class="good">${good.map(id => `<li><button type="button" data-goal="${id}">${esc(GOALS.find(g => g.id === id).n)}</button></li>`).join('')}</ul></div></div>`;
  dlg.showModal();
}

/* ---------------- events ---------------- */
document.addEventListener('click', e => {
  const t = e.target;
  const g = t.closest('#glist [role=tab]');
  if (g) return pickGoal(g.id.slice(2));
  const tab = t.closest('#tabs [role=tab]');
  if (tab) return selectTab(tab);
  const chip = t.closest('#shakeChips button');
  if (chip) {
    st.chip = chip.dataset.chip;
    $$('#shakeChips button').forEach(b => b.setAttribute('aria-pressed', b === chip));
    return filterShakes();
  }
  const fl = t.closest('.fl');
  if (fl) return openDetail(fl.dataset.k, +fl.dataset.i);
  const gb = t.closest('#dlg [data-goal]');
  if (gb) { dlg.close(); pickGoal(gb.dataset.goal); $('#goals').scrollIntoView(); return; }
  if (t.id === 'dlgClose' || t === dlg) return dlg.close();
  if (t.closest('#burger')) {
    const open = $('#links').classList.toggle('open');
    $('#burger').setAttribute('aria-expanded', open);
    return;
  }
  if (t.closest('#links a')) { $('#links').classList.remove('open'); $('#burger').setAttribute('aria-expanded', false); }
});
function arrows(list, cur, e, vertical) {
  const keys = vertical ? ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'] : ['ArrowLeft', 'ArrowRight'];
  if (!keys.includes(e.key) && e.key !== 'Home' && e.key !== 'End') return null;
  e.preventDefault();
  const i = list.indexOf(cur), n = list.length;
  if (e.key === 'Home') return list[0];
  if (e.key === 'End') return list[n - 1];
  return list[(i + (/Down|Right/.test(e.key) ? 1 : -1) + n) % n];
}
document.addEventListener('keydown', e => {
  if (e.target.closest('#glist [role=tab]')) {
    const next = arrows($$('#glist [role=tab]'), e.target, e, true);
    if (next) pickGoal(next.id.slice(2), true);
  } else if (e.target.closest('#tabs [role=tab]')) {
    const next = arrows($$('#tabs [role=tab]'), e.target, e, false);
    if (next) selectTab(next, true);
  }
});
$('#shakeSearch').addEventListener('input', filterShakes);
$('#teaSearch').addEventListener('input', filterTeas);
$('#calc').addEventListener('input', () => { calc(); window.claude?.hot?.snapshot?.(snap); });
$('#calc').addEventListener('submit', e => e.preventDefault());
addEventListener('claude:export', e => {
  e.detail.setRows('#shakeGrid', SHAKES.map(s => ({ Shake: s.n, Notes: [s.star, s.note, s.t.includes('pb') ? 'Contains peanuts' : ''].filter(Boolean).join(' ') })));
  e.detail.setRows('#teaGrid', TEAS.map(t => ({ 'Energy tea': t.n, Flavors: t.f })));
});

/* ---------------- start ---------------- */
function start(data) {
  data = data || {};
  if (data.goal && GOALS.some(g => g.id === data.goal)) st.goal = data.goal;
  if (data.chip) st.chip = data.chip;
  if (data.wt) $('#wt').value = data.wt;
  if (data.act === 'low') $('#act-low').checked = true;
  renderPictures(); renderGoals(); renderCharts(); renderMenu();
  filterShakes(); filterTeas(); calc();
  const tab = data.tab && $('#' + data.tab);
  if (tab) selectTab(tab);
  window.claude?.hot?.snapshot?.(snap);
}
if (window.claude?.hot?.ready) window.claude.hot.ready(start);
else start(window.claude?.hot?.data);
}
