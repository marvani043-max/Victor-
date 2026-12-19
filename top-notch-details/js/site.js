/* Top Notch Details: page interactions.
   Works without GSAP (content stays visible); GSAP + ScrollTrigger add the motion layer. */
(() => {
  'use strict';
  const d = document, root = d.documentElement;
  const $ = (s, r = d) => r.querySelector(s);
  const $$ = (s, r = d) => Array.from(r.querySelectorAll(s));
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const G = window.gsap, ST = window.ScrollTrigger;
  const HAS = !!(G && ST) && !RM;
  if (HAS) { G.registerPlugin(ST); root.classList.add('anim'); } else root.classList.add('no-gsap');
  const el = (tag, cls, text) => { const n = d.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

  /* ---------- Content (all from the Google Business profile) ---------- */
  const S = [
    { id: 'full', n: 'Full detail', s: 'Inside and out, one visit', img: 'urus',
      d: 'The whole vehicle in one visit: the exterior washed, wheels included, and the interior vacuumed and cleaned. Add wax or headlight polishing to finish it off.',
      t: ['Auto detailing', 'Exterior', 'Interior'] },
    { id: 'wash', n: 'Exterior wash & wheels', s: 'Full body wash, wheel washing', img: 'ferrari',
      d: 'A full body wash from the roof down, with the wheels and tires washed too, so the whole car looks finished.',
      t: ['Full body wash', 'Wheel washing'] },
    { id: 'interior', n: 'Interior & carpets', s: 'Vacuum, carpets, seats, panels', img: 'lexus-interior',
      d: 'Carpets, mats, seats, door panels and dash vacuumed and cleaned. Made for the cabins that need it most: kids, pets, work boots and road trips.',
      t: ['Interior vacuuming', 'Carpets & mats', 'Seats & panels'] },
    { id: 'wax', n: 'Car waxing', s: 'Gloss and protection', img: 'porsche',
      d: 'Wax brings back depth and shine and adds a layer of protection between washes. The finishing touch on an exterior detail.',
      t: ['Car waxing'] },
    { id: 'lights', n: 'Headlight polishing', s: 'Clear, bright lenses', img: 'acura',
      d: 'Cloudy, yellowed headlight lenses polished back to clear, for a sharper looking car and better light on the road at night.',
      t: ['Headlight polishing'] }
  ];
  const R = [
    { n: 'Tanya N.', t: 'He did really good and is a really respectful guy. The carpet on my truck came out incredible and smelled like new. I do highly recommend.', s: 'Auto detailing · Full body wash · Headlight polishing · Interior vacuuming' },
    { n: 'James L.', t: 'Brandon is great! Really professional and does amazing work for a reasonable price. Definitely going to continue to have him detail my cars.', s: 'Auto detailing' },
    { n: 'Ashley A.', t: 'They left my car speechless it feels clean and bran new !!! You won’t regret it !', s: 'Car waxing · Full body wash' },
    { n: 'K N.O.', t: 'Great guy and very respectful of property. Very professional!', s: 'Auto detailing · Full body wash · Interior vacuuming · Wheel washing' },
    { n: 'Anthony O.', t: 'Attention to detail on the interior and exterior details!', s: 'Google review' }
  ];
  const CAP = {
    urus: 'Lamborghini Urus', ferrari: 'Ferrari F8', porsche: 'Porsche 911',
    'lexus-exterior': 'Lexus ES, exterior', 'lexus-interior': 'Lexus ES, interior', acura: 'Acura',
    'subaru-door': 'Subaru door panel', 'subaru-rear': 'Rear seats',
    'truck-before': 'Truck interior, before', 'leather-seat': 'Leather seat'
  };
  const CLS = { lux: 'luxury or exotic car', car: 'everyday car', truck: 'truck or SUV', other: 'bike, boat or plane' };
  const CHK = S.map(s => ({ id: s.id, n: s.n })).concat({ id: 'unsure', n: 'Not sure, advise me' });

  /* ---------- Shared quote state (also used by the 3D viewer) ---------- */
  const bus = new EventTarget();
  const TN = window.TN = {
    svc: new Set(), cls: '',
    names: Object.fromEntries(CHK.map(c => [c.id, c.n])),
    toggle(id, on) {
      const has = this.svc.has(id), want = on === undefined ? !has : !!on;
      if (want === has) return;
      want ? this.svc.add(id) : this.svc.delete(id);
      this.sync();
    },
    setCls(c) { if (!CLS[c]) return; this.cls = c; bus.dispatchEvent(new Event('cls')); },
    sync() {
      $$('.add[data-svc]').forEach(b => {
        const on = this.svc.has(b.dataset.svc);
        b.setAttribute('aria-pressed', on);
        const l = b.querySelector('span'); if (l) l.textContent = on ? 'Added to quote' : 'Add to quote';
      });
      bus.dispatchEvent(new Event('svc'));
    },
    on(t, f) { bus.addEventListener(t, f); }
  };
  d.addEventListener('click', e => {
    const b = e.target.closest('.add[data-svc]');
    if (b && b.dataset.svc) TN.toggle(b.dataset.svc);
  });

  /* ---------- Header, menu, sticky bars ---------- */
  const hd = $('#hd'), burger = $('#burger'), nav = $('#nav'), mbar = $('.mbar');
  let lastY = scrollY, menuOpen = false, bookVis = false;
  const qpill = el('a', 'qpill'); qpill.href = '#book';
  qpill.append(el('span'), el('b', null, 'Finish quote'));
  d.body.appendChild(qpill);

  function bars() {
    const y = scrollY;
    mbar && mbar.classList.toggle('on', y > innerHeight * 0.7 && !bookVis && !menuOpen);
    const q = TN.svc.size > 0 && !bookVis && !menuOpen;
    qpill.classList.toggle('on', q);
    qpill.tabIndex = q ? 0 : -1;
  }
  function onScroll() {
    const y = scrollY;
    hd.classList.toggle('s', y > 40);
    if (!menuOpen && Math.abs(y - lastY) > 6) { hd.classList.toggle('hide', y > lastY && y > innerHeight * 0.8); lastY = y; }
    bars();
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function setMenu(o) {
    menuOpen = o;
    nav.classList.toggle('open', o);
    hd.classList.toggle('menu', o);
    burger.setAttribute('aria-expanded', o);
    burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
    d.body.style.overflow = o ? 'hidden' : '';
    if (o) hd.classList.remove('hide');
    bars();
  }
  burger.addEventListener('click', () => setMenu(!menuOpen));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && menuOpen) { setMenu(false); burger.focus(); } });
  matchMedia('(min-width: 901px)').addEventListener('change', e => { if (e.matches && menuOpen) setMenu(false); });

  const quoteBox = $('#quote');
  if (quoteBox) new IntersectionObserver(es => { bookVis = es[0].isIntersecting; bars(); }, { rootMargin: '0px 0px -20% 0px' }).observe(quoteBox);
  TN.on('svc', () => { const n = TN.svc.size; qpill.firstChild.textContent = n === 1 ? '1 service added' : n + ' services added'; bars(); });

  // Active nav link
  const navMap = { vehicles: 'vehicles', luxury: 'vehicles', everyday: 'vehicles', trucks: 'vehicles', more: 'vehicles', spin: 'spin', reviews: 'reviews', services: 'services', book: 'book' };
  const navLinks = $$('.nav a[href^="#"]');
  const secIO = new IntersectionObserver(es => {
    es.forEach(e => {
      if (!e.isIntersecting) return;
      const k = navMap[e.target.id];
      navLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + k));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  Object.keys(navMap).forEach(id => { const s = d.getElementById(id); if (s) secIO.observe(s); });
  ['hero', 'intro', 'faq'].forEach(id => {
    const s = d.getElementById(id);
    if (s) new IntersectionObserver(es => { if (es[0].isIntersecting) navLinks.forEach(a => a.classList.remove('on')); }, { rootMargin: '-45% 0px -50% 0px' }).observe(s);
  });

  /* ---------- Curtain + hero intro ---------- */
  const curtain = $('#curtain');
  function heroIn(delay) {
    if (!HAS) return;
    G.timeline({ delay })
      .from('.hero .ln>span', { yPercent: 112, duration: 1.15, ease: 'power4.out', stagger: 0.1 })
      .from(['.hero .concept', '.hero .kicker'], { y: 14, autoAlpha: 0, duration: 0.7, stagger: 0.06, ease: 'power2.out' }, 0.1)
      .from(['.hero .lede', '.hero .ctas'], { y: 22, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08 }, 0.45)
      .from('.hero-bar', { autoAlpha: 0, y: 14, duration: 0.8, ease: 'power2.out' }, 0.75);
  }
  function lift() {
    if (!curtain || curtain.dataset.done) return;
    curtain.dataset.done = '1';
    if (HAS) {
      G.to(curtain, { yPercent: -100, duration: 0.95, ease: 'power4.inOut', onComplete: () => curtain.remove() });
      heroIn(0.4);
    } else curtain.remove();
  }
  const heroImg = $('.slide.on img');
  Promise.race([
    heroImg && heroImg.decode ? heroImg.decode().catch(() => {}) : Promise.resolve(),
    new Promise(r => setTimeout(r, 1100))
  ]).then(() => setTimeout(lift, RM ? 0 : 200));

  /* ---------- Hero slider ---------- */
  const hero = $('#hero'), slides = $$('#slides .slide'), dots = $$('#dots button'), dotsBox = $('#dots');
  const DUR = 6500;
  let cur = 0, tmr = 0, heroVis = true, paused = false;
  dots.forEach((b, i) => {
    b.setAttribute('aria-label', 'Show photo ' + (i + 1) + ': ' + b.textContent.trim());
    b.addEventListener('click', () => go(i, true));
  });
  function hydrate(i) {
    const s = slides[i]; if (!s) return;
    $$('[data-srcset]', s).forEach(n => { n.srcset = n.dataset.srcset; n.removeAttribute('data-srcset'); });
  }
  function restartBar() { const b = dots[cur]; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); }
  function arm(restart) {
    clearTimeout(tmr);
    const stop = RM || !heroVis || d.hidden;
    dotsBox.classList.toggle('paused', stop);
    if (stop) { paused = true; return; }
    if (paused || restart) restartBar();
    paused = false;
    tmr = setTimeout(() => go(cur + 1), DUR);
  }
  function go(i, user) {
    i = (i + slides.length) % slides.length;
    hydrate(i); hydrate((i + 1) % slides.length);
    if (i !== cur) {
      slides[cur].classList.remove('on'); dots[cur].classList.remove('on'); dots[cur].setAttribute('aria-pressed', 'false');
      cur = i;
      slides[i].classList.add('on'); dots[i].setAttribute('aria-pressed', 'true');
    }
    arm(true);
    if (user) dots[i].focus({ preventScroll: true });
  }
  if (slides.length) {
    new IntersectionObserver(es => { heroVis = es[0].isIntersecting; arm(); }, { threshold: 0.15 }).observe(hero);
    d.addEventListener('visibilitychange', () => arm());
    addEventListener('load', () => setTimeout(() => hydrate(1), 600));
    arm(true);
  }

  // Rotating word in the headline
  const rotW = $('#rot .rot-w');
  const WORDS = ['driveway.', 'garage.', 'marina.', 'hangar.'];
  let wi = 0;
  if (rotW && !RM && rotW.animate) {
    setInterval(() => {
      if (d.hidden || !heroVis) return;
      wi = (wi + 1) % WORDS.length;
      const out = rotW.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-115%)' }], { duration: 420, easing: 'cubic-bezier(.6,0,.8,.2)', fill: 'forwards' });
      out.onfinish = () => {
        rotW.textContent = WORDS[wi];
        rotW.animate([{ transform: 'translateY(115%)' }, { transform: 'translateY(0)' }], { duration: 700, easing: 'cubic-bezier(.2,.7,.1,1)', fill: 'forwards' });
        out.cancel();
      };
    }, 3200);
  }

  /* ---------- Reviews carousel ---------- */
  const track = $('#revTrack');
  if (track) {
    R.forEach(r => {
      const a = el('article', 'rc');
      const st = el('span', 'stars', '★★★★★'); st.setAttribute('role', 'img'); st.setAttribute('aria-label', '5 out of 5 stars');
      const q = el('q', null, r.t);
      const who = el('div', 'who');
      const av = el('span', 'av', r.n.charAt(0)); av.setAttribute('aria-hidden', 'true');
      const box = el('div'); box.append(el('b', null, r.n), el('small', null, r.s === 'Google review' ? 'Google review' : 'Google review · ' + r.s));
      who.append(av, box);
      a.append(st, q, who);
      track.appendChild(a);
    });
    const prev = $('#revPrev'), next = $('#revNext'), bar = $('#revBar');
    const stepW = () => { const c = track.children[0]; return c ? c.getBoundingClientRect().width + 16 : 300; };
    const upd = () => {
      const max = track.scrollWidth - track.clientWidth;
      const w = Math.min(100, track.clientWidth / track.scrollWidth * 100);
      bar.style.width = w + '%';
      const off = max > 0 ? track.scrollLeft / max * (100 - w) : 0;
      bar.style.transform = 'translateX(' + (off / w * 100) + '%)';
      prev.disabled = track.scrollLeft < 4; next.disabled = track.scrollLeft > max - 4;
      prev.style.opacity = prev.disabled ? 0.35 : ''; next.style.opacity = next.disabled ? 0.35 : '';
    };
    prev.addEventListener('click', () => track.scrollBy({ left: -stepW(), behavior: RM ? 'auto' : 'smooth' }));
    next.addEventListener('click', () => track.scrollBy({ left: stepW(), behavior: RM ? 'auto' : 'smooth' }));
    track.addEventListener('scroll', upd, { passive: true });
    addEventListener('resize', upd);
    upd();
    // mouse drag
    let dn = false, sx = 0, sl = 0;
    track.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      dn = true; sx = e.clientX; sl = track.scrollLeft;
      track.setPointerCapture(e.pointerId);
    });
    track.addEventListener('pointermove', e => {
      if (!dn) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 4) track.classList.add('drag');
      track.scrollLeft = sl - dx;
    });
    const up = () => {
      if (!dn) return; dn = false;
      const w = stepW(), target = Math.round(track.scrollLeft / w) * w;
      track.classList.remove('drag');
      track.scrollTo({ left: target, behavior: RM ? 'auto' : 'smooth' });
    };
    track.addEventListener('pointerup', up);
    track.addEventListener('pointercancel', up);
  }

  /* ---------- Services list ---------- */
  const svl = $('#svl'), fl = $('#svFloat');
  if (svl) {
    S.forEach((s, i) => {
      const li = el('li', 'sv'); li.dataset.i = i;
      const h = el('button', 'sv-h'); h.type = 'button'; h.id = 'svh-' + s.id;
      h.setAttribute('aria-expanded', 'false'); h.setAttribute('aria-controls', 'svb-' + s.id);
      const icon = el('span', 'sv-i'); icon.setAttribute('aria-hidden', 'true');
      h.append(el('span', 'sv-n', s.n), el('span', 'sv-s', s.s), icon);
      const b = el('div', 'sv-b'); b.id = 'svb-' + s.id; b.setAttribute('role', 'region'); b.setAttribute('aria-labelledby', h.id);
      const wrap = el('div'), inner = el('div', 'sv-in');
      const img = el('img'); img.src = 'images/' + s.img + '-720.webp'; img.alt = ''; img.loading = 'lazy'; img.width = 720; img.height = 450;
      const txt = el('div'); txt.appendChild(el('p', null, s.d));
      const ul = el('ul', 'chips'); s.t.forEach(t => ul.appendChild(el('li', null, t))); txt.appendChild(ul);
      const add = el('button', 'add'); add.type = 'button'; add.dataset.svc = s.id; add.setAttribute('aria-pressed', 'false');
      add.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
      add.appendChild(el('span', null, 'Add to quote'));
      inner.append(img, txt, add); wrap.appendChild(inner); b.appendChild(wrap);
      li.append(h, b);
      svl.appendChild(li);
      h.addEventListener('click', () => {
        const o = li.classList.toggle('open');
        h.setAttribute('aria-expanded', o);
      });
      if (fl) { const fi = el('img'); fi.src = 'images/' + s.img + '-720.webp'; fi.alt = ''; fi.loading = 'lazy'; fl.appendChild(fi); }
    });
    if (FINE && fl) {
      let fx = 0, fy = 0, tx = 0, ty = 0, raf = 0, shown = false;
      const fimgs = $$('img', fl);
      const tick = () => {
        fx += (tx - fx) * 0.16; fy += (ty - fy) * 0.16;
        const off = tx + 340 > innerWidth ? -180 : 180;
        fl.style.translate = (fx + off) + 'px ' + fy + 'px';
        raf = (Math.abs(tx - fx) > 0.5 || Math.abs(ty - fy) > 0.5) ? requestAnimationFrame(tick) : 0;
      };
      const hide = () => { shown = false; fl.classList.remove('on'); };
      svl.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse') return;
        tx = e.clientX; ty = e.clientY;
        const h = e.target.closest('.sv-h');
        if (!h || innerWidth < 901) { hide(); return; }
        if (!shown) { fx = tx; fy = ty; shown = true; }
        const i = +h.parentElement.dataset.i;
        fimgs.forEach((im, k) => im.classList.toggle('on', k === i));
        fl.classList.add('on');
        if (!raf) raf = requestAnimationFrame(tick);
      });
      svl.addEventListener('pointerleave', hide);
      addEventListener('scroll', hide, { passive: true });
    }
  }

  /* ---------- Lightbox ---------- */
  const lb = $('#lb'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
  const keys = [...new Set($$('[data-lb]').map(b => b.dataset.lb))];
  let li = 0, opener = null;
  function lbShow(i) {
    li = (i + keys.length) % keys.length;
    const k = keys[li], src = $('[data-lb="' + k + '"] img');
    lbImg.src = 'images/' + k + '-1400.webp';
    lbImg.alt = src ? src.alt : '';
    lbCap.textContent = '';
    lbCap.append(el('b', null, CAP[k] || ''), ' · ' + (li + 1) + ' of ' + keys.length);
  }
  if (lb && lb.showModal) {
    d.addEventListener('click', e => {
      const b = e.target.closest('[data-lb]');
      if (!b) return;
      opener = b;
      lbShow(keys.indexOf(b.dataset.lb));
      lb.showModal();
    });
    $('#lbX').addEventListener('click', () => lb.close());
    $('#lbP').addEventListener('click', () => lbShow(li - 1));
    $('#lbN').addEventListener('click', () => lbShow(li + 1));
    lb.addEventListener('close', () => { if (opener) opener.focus({ preventScroll: true }); });
    lb.addEventListener('click', e => { if (e.target === lb || e.target.id === 'lbStage') lb.close(); });
    lb.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); lbShow(li - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); lbShow(li + 1); }
    });
    let lx = null;
    const stage = $('#lbStage');
    stage.addEventListener('pointerdown', e => { lx = e.clientX; });
    stage.addEventListener('pointerup', e => {
      if (lx == null) return;
      const dx = e.clientX - lx; lx = null;
      if (Math.abs(dx) > 50) lbShow(li + (dx < 0 ? 1 : -1));
    });
  }

  /* ---------- Outside / inside flip ---------- */
  const flip = $('#flip');
  if (flip) {
    const tabs = $$('[role=tab]', flip), imgs = $$('.flip-img', flip), pill = $('.flip-pill', flip), cap = $('#flipCap'), stg = $('#flipStage');
    const CAPS = ['Lexus ES · exterior', 'Lexus ES · interior'];
    const pillTo = () => { const t = tabs.find(x => x.getAttribute('aria-selected') === 'true'); pill.style.width = t.offsetWidth + 'px'; pill.style.transform = 'translateX(' + (t.offsetLeft - 4) + 'px)'; };
    const set = (v, focus) => {
      tabs.forEach((t, i) => { t.setAttribute('aria-selected', i === v); t.tabIndex = i === v ? 0 : -1; });
      imgs.forEach((m, i) => { m.classList.toggle('on', i === v); m.tabIndex = i === v ? 0 : -1; });
      stg.setAttribute('aria-labelledby', tabs[v].id);
      cap.textContent = CAPS[v];
      pillTo();
      if (focus) tabs[v].focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => set(i));
      t.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); set((i + 1) % tabs.length, true); }
      });
    });
    set(0);
    addEventListener('resize', pillTo);
    if (d.fonts) d.fonts.ready.then(pillTo);
  }

  /* ---------- FAQ ---------- */
  $$('#acc .qa button').forEach(b => b.addEventListener('click', () => {
    const o = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', o);
    b.closest('.qa').classList.toggle('open', o);
  }));

  /* ---------- Open now (Reno time) ---------- */
  const openEl = $('#open');
  function openNow() {
    if (!openEl) return;
    try {
      const p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
      const h = +p.find(x => x.type === 'hour').value % 24, m = +p.find(x => x.type === 'minute').value;
      const t = h * 60 + m, open = t >= 540 && t < 1020;
      openEl.classList.toggle('yes', open);
      openEl.lastElementChild.textContent = open ? 'Open now, until 5 PM' : (t < 540 ? 'Closed now, opens at 9 AM' : 'Closed now, opens 9 AM tomorrow');
    } catch (e) { openEl.remove(); }
  }
  openNow(); setInterval(openNow, 60000);

  /* ---------- Quote builder ---------- */
  const wiz = $('#wiz');
  if (wiz) {
    const panes = $$('.pane', wiz), N = panes.length;
    const nextB = $('#next'), backB = $('#back'), prog = $('#prog'), stepL = $('#wizStep');
    const F = { veh: $('#q-veh'), color: $('#q-color'), notes: $('#q-notes'), name: $('#q-name'), when: $('#q-when'), area: $('#q-area') };
    const bubble = $('#bubble'), bubble2 = $('#bubble2'), send = $('#send'), copyB = $('#copy'), status = $('#status');
    const chk = $('#chk');
    let step = 0, reached = 0;

    CHK.forEach(c => {
      const l = el('label'), i = el('input'); i.type = 'checkbox'; i.value = c.id; i.name = 'svc';
      l.append(i, el('span', null, c.n)); chk.appendChild(l);
      i.addEventListener('change', () => { TN.toggle(c.id, i.checked); err('e-svc', null, ''); });
    });
    $$('input[name=cls]', wiz).forEach(r => r.addEventListener('change', () => { if (r.checked) { TN.setCls(r.value); err('e-cls', null, ''); } }));
    TN.on('cls', () => { const r = $('#c-' + TN.cls); if (r) r.checked = true; err('e-cls', null, ''); update(); });
    TN.on('svc', () => { $$('input', chk).forEach(i => { i.checked = TN.svc.has(i.value); }); update(); });
    Object.values(F).forEach(f => f.addEventListener('input', () => { if (f.getAttribute('aria-invalid') === 'true' && f.value.trim()) { f.setAttribute('aria-invalid', 'false'); const e = $('#' + f.getAttribute('aria-describedby')); if (e) e.textContent = ''; } update(); }));
    F.when.addEventListener('change', update);

    function msg() {
      const L = ['Hi Top Notch Details, I’d like a quote.'];
      const veh = F.veh.value.trim(), col = F.color.value.trim();
      const v = [veh && (veh + (col ? ' (' + col + ')' : '')), TN.cls && CLS[TN.cls]].filter(Boolean).join(', ');
      if (v) L.push('Vehicle: ' + v);
      const sv = CHK.filter(c => TN.svc.has(c.id)).map(c => c.n);
      if (sv.length) L.push('Services: ' + sv.join(', '));
      const notes = F.notes.value.trim(); if (notes) L.push('Notes: ' + notes);
      if (reached >= 3) L.push('When: ' + F.when.value);
      const area = F.area.value.trim(); if (area) L.push('Where: ' + area);
      const name = F.name.value.trim(); if (name) L.push('Name: ' + name);
      return L.join('\n');
    }
    function update() {
      const m = msg();
      bubble.textContent = m; bubble2.textContent = m;
      send.href = 'sms:+17754003388?&body=' + encodeURIComponent(m);
    }
    function err(id, input, text) {
      const e = $('#' + id); if (e) e.textContent = text;
      if (input) input.setAttribute('aria-invalid', text ? 'true' : 'false');
      return !text;
    }
    function valid(s) {
      if (s === 0) return err('e-cls', null, TN.cls ? '' : 'Pick the kind of vehicle to start.');
      if (s === 1) return err('e-veh', F.veh, F.veh.value.trim() ? '' : 'Add the year, make and model, even roughly.');
      if (s === 2) return err('e-svc', null, TN.svc.size ? '' : 'Pick at least one, or choose “Not sure”.');
      if (s === 3) return err('e-name', F.name, F.name.value.trim() ? '' : 'Add a name so we know who’s texting.');
      return true;
    }
    function show(s, back, focus) {
      step = Math.max(0, Math.min(N - 1, s));
      reached = Math.max(reached, step);
      panes.forEach((p, i) => { const on = i === step; p.classList.toggle('on', on); p.classList.toggle('back', on && !!back); });
      prog.style.width = ((step + 1) / N * 100) + '%';
      stepL.textContent = 'Step ' + (step + 1) + ' of ' + N;
      backB.hidden = step === 0;
      nextB.hidden = step === N - 1;
      status.textContent = '';
      update();
      if (focus) {
        const r = wiz.getBoundingClientRect();
        if (r.top < 0 || r.top > innerHeight * 0.6) wiz.scrollIntoView({ block: 'start', behavior: RM ? 'auto' : 'smooth' });
        const p = panes[step];
        const t = step === 0 ? ($('input:checked', p) || $('input', p)) : step === N - 1 ? send : $('input, textarea, select', p);
        if (t) setTimeout(() => t.focus({ preventScroll: true }), 60);
      }
    }
    function next() {
      if (!valid(step)) {
        const p = panes[step];
        const bad = $('[aria-invalid=true]', p) || $('input', p);
        if (bad) bad.focus();
        return;
      }
      show(step + 1, false, true);
    }
    nextB.addEventListener('click', next);
    backB.addEventListener('click', () => show(step - 1, true, true));
    wiz.addEventListener('submit', e => { e.preventDefault(); next(); });
    wiz.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.target.matches('input[type=text]')) { e.preventDefault(); next(); }
    });
    send.addEventListener('click', () => {
      status.classList.remove('bad');
      status.textContent = 'Your messaging app should open with the text filled in, ready for you to press send. Nothing opened? Copy the message and text it to (775) 400-3388.';
    });
    copyB.addEventListener('click', async () => {
      const m = msg(); let ok = false;
      try { await navigator.clipboard.writeText(m); ok = true; } catch (e) {
        const ta = el('textarea'); ta.value = m; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;top:0';
        d.body.appendChild(ta); ta.select();
        try { ok = d.execCommand('copy'); } catch (e2) { ok = false; }
        ta.remove();
      }
      status.classList.toggle('bad', !ok);
      status.textContent = ok ? 'Copied. Paste it into a text to (775) 400-3388.' : 'Couldn’t copy here. Select the message above, copy it and text it to (775) 400-3388.';
    });

    // Vehicle-specific CTAs preselect the class
    d.addEventListener('click', e => {
      const a = e.target.closest('[data-class]');
      if (!a) return;
      TN.setCls(a.dataset.class);
      if (step === 0) show(1, false, false);
    });

    // Keep state across live reloads of the page
    const snap = () => ({ wiz: { step, reached, cls: TN.cls, svc: [...TN.svc], f: Object.fromEntries(Object.entries(F).map(([k, f]) => [k, f.value])) } });
    function start(data) {
      const w = data && data.wiz;
      if (w) {
        if (w.f) Object.entries(w.f).forEach(([k, v]) => { if (F[k] && typeof v === 'string') F[k].value = v; });
        if (w.cls) TN.setCls(w.cls);
        if (Array.isArray(w.svc)) { w.svc.forEach(id => TN.svc.add(id)); TN.sync(); }
        reached = w.reached || 0;
        show(w.step || 0, false, false);
      } else show(0, false, false);
    }
    window.claude?.hot?.snapshot?.(snap);
    window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
  }

  /* ---------- Cursor label + magnetic buttons (mouse only) ---------- */
  if (FINE) {
    const cur = $('#cursor'), lab = $('span', cur);
    let cx = -200, cy = -200, px = -200, py = -200, raf = 0;
    const loop = () => {
      cx += (px - cx) * 0.22; cy += (py - cy) * 0.22;
      cur.style.translate = cx + 'px ' + cy + 'px';
      raf = (Math.abs(px - cx) > 0.3 || Math.abs(py - cy) > 0.3) ? requestAnimationFrame(loop) : 0;
    };
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      px = e.clientX; py = e.clientY;
      const t = e.target.closest && e.target.closest('[data-cursor]');
      const inner = e.target.closest && e.target.closest('button, a, input, select, textarea, label, .hcard, .tools, .hots');
      const show = !!t && (!inner || inner === t) && !(lb && lb.open);
      if (show) { lab.textContent = t.dataset.cursor; if (!cur.classList.contains('on')) { cx = px; cy = py; } }
      cur.classList.toggle('on', show);
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    d.addEventListener('pointerleave', () => cur.classList.remove('on'));
    addEventListener('scroll', () => cur.classList.remove('on'), { passive: true });
    if (!RM) $$('.mag').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.22) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.32) + 'px)';
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  /* ---------- Motion layer (GSAP) ---------- */
  if (!HAS) return;

  // Hero parallax
  G.to('#slides', { yPercent: 9, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
  G.to('.hero-copy', { y: -70, opacity: 0, ease: 'none', scrollTrigger: { trigger: '#hero', start: '35% top', end: 'bottom top', scrub: true } });
  if (FINE) {
    const qx = G.quickTo('#slides', 'x', { duration: 1.4, ease: 'power3' }), qy = G.quickTo('#slides', 'y', { duration: 1.4, ease: 'power3' });
    hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); qx((e.clientX / r.width - 0.5) * -26); qy((e.clientY / r.height - 0.5) * -16); });
  }

  // Luxury: pinned horizontal scroll on wide screens (native swipe on small ones)
  const mm = G.matchMedia();
  mm.add('(min-width: 901px)', () => {
    const lt = $('#luxTrack');
    const dist = () => Math.max(0, lt.scrollWidth - innerWidth);
    const tw = G.to(lt, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '#luxury', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 } });
    $$('.lux-card img').forEach(img => G.fromTo(img, { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: img.closest('.lux-card'), containerAnimation: tw, start: 'left right', end: 'right left', scrub: true } }));
    $$('.lux-card figcaption').forEach(c => G.from(c, { y: 30, autoAlpha: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: c.closest('.lux-card'), containerAnimation: tw, start: 'left 70%', toggleActions: 'play none none reverse' } }));
  });

  // Marquee that speeds up with scroll
  const mq = $('#mq');
  if (mq) {
    const loopT = G.to(mq, { xPercent: -50, ease: 'none', duration: 36, repeat: -1 });
    ST.create({
      trigger: '.mq', start: 'top bottom', end: 'bottom top',
      onUpdate: s => {
        const v = Math.min(Math.abs(s.getVelocity()) / 220, 6);
        G.to(loopT, { timeScale: 1 + v, duration: 0.2, overwrite: true, onComplete: () => G.to(loopT, { timeScale: 1, duration: 1.4, ease: 'power2.out' }) });
      }
    });
  }

  // Statement: words light up as you read
  const say = $('#say');
  if (say) {
    const words = say.textContent.trim().split(/\s+/);
    say.textContent = '';
    words.forEach((w, i) => { if (i) say.append(' '); say.appendChild(el('span', 'w', w)); });
    const ws = $$('.w', say);
    ST.create({ trigger: say, start: 'top 80%', end: 'bottom 45%', scrub: true, onUpdate: s => { const n = Math.round(s.progress * ws.length); ws.forEach((w, i) => w.classList.toggle('on', i < n)); } });
  }

  // Counters
  $$('.count').forEach(c => {
    const to = +c.dataset.to, dec = +(c.dataset.dec || 0), o = { v: 0 };
    c.textContent = (0).toFixed(dec);
    G.to(o, { v: to, duration: 1.8, ease: 'power2.out', scrollTrigger: { trigger: c, start: 'top 90%', once: true }, onUpdate: () => { c.textContent = o.v.toFixed(dec); } });
  });

  // Headings rise word by word
  const splitWords = node => {
    Array.from(node.childNodes).forEach(c => {
      if (c.nodeType === 3) {
        const frag = d.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(p => {
          if (!p) return;
          if (/^\s+$/.test(p)) frag.appendChild(d.createTextNode(p));
          else { const o = el('span', 'wd'); o.appendChild(el('span', null, p)); frag.appendChild(o); }
        });
        c.replaceWith(frag);
      } else if (c.nodeType === 1) splitWords(c);
    });
  };
  $$('.split').forEach(h => {
    h.setAttribute('aria-label', h.textContent.trim());
    splitWords(h);
    $$('.wd', h).forEach(w => w.setAttribute('aria-hidden', 'true'));
    G.from($$('.wd>span', h), { yPercent: 115, duration: 1.05, ease: 'power4.out', stagger: 0.045, scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
  });

  // Vehicle tiles
  G.from('.tile', { y: 70, autoAlpha: 0, duration: 1.1, ease: 'power3.out', stagger: 0.09, scrollTrigger: { trigger: '.tiles', start: 'top 85%', once: true } });

  // Image reveals
  $$('.rv').forEach(n => {
    const img = n.classList.contains('flip-stage') ? null : $('img', n);
    const tl = G.timeline({ scrollTrigger: { trigger: n, start: 'top 88%', once: true }, onComplete: () => { n.classList.add('in'); G.set(n, { clearProps: 'clipPath' }); } });
    tl.fromTo(n, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.25, ease: 'power4.inOut' });
    if (img) tl.from(img, { scale: 1.3, duration: 1.7, ease: 'power3.out', clearProps: 'transform' }, 0);
  });

  // Line drawings
  $$('svg.draw').forEach(s => G.to(s, { strokeDashoffset: 0, duration: 2.4, ease: 'power2.inOut', scrollTrigger: { trigger: s, start: 'top 88%', once: true } }));

  // Star fill
  const sf = $('#starFill');
  if (sf) G.fromTo(sf, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'power2.inOut', scrollTrigger: { trigger: sf, start: 'top 88%', once: true } });

  // Review cards
  G.from('.rc', { x: 60, autoAlpha: 0, duration: 1, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: '#revTrack', start: 'top 85%', once: true } });

  // Services rows
  G.from('.sv', { y: 40, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.07, scrollTrigger: { trigger: '#svl', start: 'top 85%', once: true } });

  // Booking steps
  G.fromTo('#stepsPath', { scaleX: 0 }, { scaleX: 1, transformOrigin: '0% 50%', ease: 'none', scrollTrigger: { trigger: '.steps', start: 'top 80%', end: 'top 35%', scrub: true } });
  G.from('.steps li', { y: 30, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.14, scrollTrigger: { trigger: '.steps', start: 'top 82%', once: true } });

  // Footer word
  G.from('.ft-word', { yPercent: 40, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.ft-word', start: 'top bottom', end: 'bottom 85%', scrub: true } });

  const refresh = () => ST.refresh();
  addEventListener('load', refresh);
  if (d.fonts) d.fonts.ready.then(refresh);
})();
