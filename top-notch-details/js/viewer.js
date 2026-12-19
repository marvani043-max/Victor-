/* Top Notch Details: interactive 360° car viewer (three.js r147, loaded on demand). */
(() => {
  'use strict';
  const stage = document.getElementById('stage');
  if (!stage) return;
  const $ = id => document.getElementById(id);
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CDN = 'https://cdn.jsdelivr.net/npm/three@0.147.0/';
  const LIBS = ['examples/js/loaders/GLTFLoader.js', 'examples/js/controls/OrbitControls.js', 'examples/js/environments/RoomEnvironment.js', 'examples/js/libs/meshopt_decoder.js'];
  // The model is models/car.glb stored as base64 text (car.txt), because the artifact host serves text but not .glb.
  // On a normal host you can load car.glb directly with loader.load('models/car.glb', ...).
  const MODEL_URL = 'models/car.txt', MODEL_TXT_BYTES = 3154188;
  const load = $('spLoad'), ring = $('spRing'), pct = $('spPct'), msgEl = $('spMsg');
  const fin = $('fin'), card = $('hcard'), hots = Array.from(document.querySelectorAll('.hot'));
  const HOT = {
    paint: { k: 'Exterior', t: 'Paint & wax', d: 'A full body wash lifts off the road film, then wax brings back the depth and gloss and protects the paint between washes.', svc: 'wax' },
    wheels: { k: 'Exterior', t: 'Wheels & tires', d: 'Wheels and tires washed and the grime cleaned off the rims, so the car looks finished from the ground up.', svc: 'exterior' },
    lights: { k: 'Exterior', t: 'Headlights', d: 'Cloudy, yellowed lenses polished back to clear: a sharper looking car and better light on the road at night.', svc: 'lights' },
    interior: { k: 'Interior', t: 'Seats, carpets & cabin', d: 'Carpets, mats, seats and panels vacuumed and cleaned, so the inside feels as good as the outside looks.', svc: 'interior' }
  };

  const setPct = p => { const v = Math.max(0, Math.min(1, p)); ring.style.strokeDashoffset = String(132 * (1 - v)); pct.textContent = Math.round(v * 100) + '%'; };
  const setMsg = t => { msgEl.textContent = t; };
  const setFillVar = () => fin.style.setProperty('--v', fin.value + '%');
  setFillVar();

  function fail(text) {
    load.classList.add('fail');
    load.textContent = '';
    const img = document.createElement('img');
    img.src = 'images/ferrari-720.webp'; img.alt = 'Red Ferrari F8 after a detail by Top Notch Details'; img.width = 720; img.height = 960;
    const p = document.createElement('p'); p.textContent = text;
    load.append(img, p);
    document.querySelectorAll('.tools, .hots, .spin-ui .finish, .spin-ui .paint').forEach(n => { n.hidden = true; n.style.display = 'none'; });
  }
  function webgl() {
    try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; }
  }
  function script(src) {
    return new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = src; s.async = false; s.crossOrigin = 'anonymous';
      s.onload = res; s.onerror = () => rej(new Error('Could not load ' + src));
      document.head.appendChild(s);
    });
  }

  async function fetchModel(url, onProg) {
    const res = await fetch(url);
    if (!res.ok) throw new Error('Model request failed: ' + res.status);
    let text;
    if (res.body && res.body.getReader) {
      const reader = res.body.getReader(), chunks = [];
      let got = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value); got += value.length;
        onProg(Math.min(1, got / MODEL_TXT_BYTES));
      }
      const all = new Uint8Array(got);
      let o = 0;
      for (const c of chunks) { all.set(c, o); o += c.length; }
      text = new TextDecoder().decode(all);
    } else text = await res.text();
    const bin = atob(text.trim()), out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out.buffer;
  }

  let started = false;
  const io = new IntersectionObserver(es => {
    if (started || !es.some(e => e.isIntersecting)) return;
    started = true; io.disconnect(); boot();
  }, { rootMargin: '700px 0px' });
  io.observe(stage);

  async function boot() {
    if (!webgl()) { fail('This browser can’t show the 3D view, so here’s one of the real cars instead.'); return; }
    setMsg('Loading the 3D viewer…');
    try {
      if (!window.THREE) await script(CDN + 'build/three.min.js');
      await Promise.all(LIBS.map(p => script(CDN + p)));
      setPct(0.06);
      await init(window.THREE);
    } catch (e) {
      console.warn('[viewer]', e);
      fail('The 3D view couldn’t load right now. Here’s one of the real cars instead.');
    }
  }

  async function init(T) {
    const size = () => [Math.max(1, stage.clientWidth), Math.max(1, stage.clientHeight)];
    let [W, H] = size();
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(W, H);
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.85;
    const cvs = renderer.domElement;
    cvs.setAttribute('role', 'img');
    cvs.setAttribute('aria-label', '3D sports car. Drag, or use the left and right arrow keys, to turn it.');
    cvs.tabIndex = 0;
    stage.prepend(cvs);

    const scene = new T.Scene();
    const pmrem = new T.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new T.RoomEnvironment(), 0.04).texture;

    const camera = new T.PerspectiveCamera(34, W / H, 0.1, 100);
    const TARGET = new T.Vector3(0, 0.55, 0);
    const HOME_DIR = new T.Vector3(4.25, 1.55, -4.5).normalize();
    const fitDist = () => { const a = W / H; return a >= 1.35 ? 6.6 : Math.min(12, 6.6 * Math.pow(1.35 / a, 0.8)); };
    camera.position.copy(TARGET).addScaledVector(HOME_DIR, fitDist());

    const controls = new T.OrbitControls(camera, cvs);
    controls.target.copy(TARGET);
    controls.enableDamping = true; controls.dampingFactor = 0.07;
    controls.enablePan = false; controls.enableZoom = false;
    controls.minPolarAngle = 0.35; controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.rotateSpeed = 0.8;
    let autoPref = !RM;
    controls.autoRotate = autoPref; controls.autoRotateSpeed = 0.9;
    controls.update();
    cvs.style.touchAction = 'pan-y'; // vertical swipes keep scrolling the page; horizontal drags turn the car

    // Model
    const loader = new T.GLTFLoader();
    loader.setMeshoptDecoder(window.MeshoptDecoder);
    setMsg('Loading the car…');
    const buf = await fetchModel(MODEL_URL, p => setPct(0.06 + 0.88 * p));
    const gltf = await new Promise((res, rej) => loader.parse(buf, '', res, rej));
    const car = gltf.scene.children[0];

    // Materials
    const PAINT = new T.Color('#b5121b');
    const body = new T.MeshPhysicalMaterial({ color: PAINT.clone(), metalness: 0.5, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 0.9 });
    const rim = new T.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.35 });
    const glass = new T.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.25, roughness: 0, transmission: 1 });
    const swap = (name, m) => { const o = car.getObjectByName(name); if (o) o.material = m; };
    swap('body', body); swap('glass', glass);
    ['rim_fl', 'rim_fr', 'rim_rr', 'rim_rl', 'trim'].forEach(n => swap(n, rim));
    let tire = null, lens = null;
    car.traverse(o => {
      if (!o.isMesh) return;
      const mn = o.material && o.material.name;
      if (o.name === 'yellow_trim' || mn === 'Ferrari_Yellow') o.visible = false; // no maker badges
      if (mn === 'Tires') { if (!tire) tire = o.material.clone(); o.material = tire; }
      if (mn === 'Projector_Glass') { if (!lens) lens = o.material.clone(); o.material = lens; }
    });
    const yt = car.getObjectByName('yellow_trim'); if (yt) yt.visible = false;

    // Soft contact shadow
    const shadowTex = new T.TextureLoader().load('models/car-shadow.png', () => { dirty = true; });
    const shadow = new T.Mesh(new T.PlaneGeometry(0.655 * 4, 1.3 * 4), new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, toneMapped: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.renderOrder = 2;
    car.add(shadow);
    scene.add(car);
    car.updateMatrixWorld(true);

    // Before / after finish
    const DIRT = new T.Color('#6d655a'), DUST = new T.Color('#7b7064'), TIRE_NEW = new T.Color('#111111'), TIRE_OLD = new T.Color('#6a645c'), LENS_OLD = new T.Color('#d8c48a');
    const tireBase = tire ? tire.color.clone() : null;
    let finish = 1, paintFrom = PAINT.clone(), paintTo = PAINT.clone(), paintT = 1;
    const tmp = new T.Color();
    function applyFinish() {
      const f = finish, b = 1 - f;
      tmp.copy(paintFrom).lerp(paintTo, paintT);
      body.color.copy(tmp).lerp(DIRT, 0.32 * b);
      body.roughness = 0.22 + 0.68 * b; body.metalness = 0.5 - 0.3 * b;
      body.clearcoat = f; body.clearcoatRoughness = 0.03 + 0.5 * b;
      rim.color.setRGB(1, 1, 1).lerp(DUST, 0.75 * b); rim.roughness = 0.35 + 0.55 * b;
      glass.roughness = 0.3 * b; glass.color.setRGB(1, 1, 1).lerp(DUST, 0.35 * b);
      if (tire) { tire.color.copy(tireBase || TIRE_NEW).lerp(TIRE_OLD, 0.6 * b); tire.roughness = 0.6 + 0.4 * b; }
      if (lens) { lens.color.setRGB(1, 1, 1).lerp(LENS_OLD, 0.85 * b); lens.roughness = 0.55 * b; }
      dirty = true;
    }
    const finLabel = v => v < 34 ? 'Before: dusty, dull paint' : v < 67 ? 'Halfway there' : 'After: washed and waxed';
    let userTouchedFinish = false;
    fin.addEventListener('input', () => {
      userTouchedFinish = true;
      finish = fin.value / 100; setFillVar();
      fin.setAttribute('aria-valuetext', finLabel(+fin.value));
      applyFinish();
    });

    // Paint swatches
    const sw = Array.from(document.querySelectorAll('.paint [role=radio]'));
    let paintAnim = 0;
    function setPaint(btn) {
      sw.forEach(b => { const on = b === btn; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
      tmp.copy(paintFrom).lerp(paintTo, paintT);
      paintFrom = tmp.clone(); paintTo = new T.Color(btn.dataset.c); paintT = RM ? 1 : 0;
      const t0 = performance.now();
      cancelAnimationFrame(paintAnim);
      const step = now => { paintT = RM ? 1 : Math.min(1, (now - t0) / 650); applyFinish(); if (paintT < 1) paintAnim = requestAnimationFrame(step); };
      paintAnim = requestAnimationFrame(step);
    }
    sw.forEach((b, i) => {
      b.tabIndex = b.getAttribute('aria-checked') === 'true' ? 0 : -1;
      b.addEventListener('click', () => setPaint(b));
      b.addEventListener('keydown', e => {
        const k = e.key; let j = -1;
        if (k === 'ArrowRight' || k === 'ArrowDown') j = (i + 1) % sw.length;
        if (k === 'ArrowLeft' || k === 'ArrowUp') j = (i - 1 + sw.length) % sw.length;
        if (j >= 0) { e.preventDefault(); sw[j].focus(); setPaint(sw[j]); }
      });
    });

    // Hotspot anchors from the model itself
    const box = o => new T.Box3().setFromObject(o);
    const bodyObj = car.getObjectByName('body');
    const bb = box(bodyObj || car);
    const wfl = car.getObjectByName('wheel_fl'), wfr = car.getObjectByName('wheel_fr');
    const cFL = box(wfl).getCenter(new T.Vector3()), cFR = box(wfr).getCenter(new T.Vector3());
    const front = Math.sign(cFL.z) || 1; // +z or -z is the nose
    const ray = new T.Raycaster();
    const hit = (from, dir) => { ray.set(from, dir.normalize()); const h = ray.intersectObject(bodyObj || car, true)[0]; return h ? h.point : null; };
    const hoodZ = front * (bb.max.z - bb.min.z) * 0.28;
    const hood = hit(new T.Vector3(0, bb.max.y + 2, hoodZ), new T.Vector3(0, -1, 0)) || new T.Vector3(0, bb.max.y * 0.8, hoodZ);
    const lightsObj = car.getObjectByName('lights');
    const lb = lightsObj ? box(lightsObj) : bb;
    const inv = new T.Matrix4().copy(car.matrixWorld).invert();
    const toLocal = v => v.clone().applyMatrix4(inv);
    const steer = car.getObjectByName('steering_wheel');
    const cabin = steer ? box(steer).getCenter(new T.Vector3()) : new T.Vector3(0, bb.max.y * 0.7, 0);
    const A = {
      paint: { p: toLocal(hood), n: new T.Vector3(0, 1, 0.25 * front) },
      wheels: { pick: () => {
        const camSide = Math.sign(camera.position.x - TARGET.x) || 1;
        const c = (Math.sign(cFL.x) === camSide ? cFL : cFR).clone();
        c.x += camSide * 0.12; return { p: c, n: new T.Vector3(camSide, 0, 0) };
      } },
      lights: { pick: () => {
        const camSide = Math.sign(camera.position.x - TARGET.x) || 1;
        const c = lb.getCenter(new T.Vector3());
        const p = new T.Vector3(camSide * (lb.max.x - lb.min.x) * 0.36, c.y, front > 0 ? lb.max.z : lb.min.z);
        return { p, n: new T.Vector3(camSide * 0.45, 0.1, front) };
      } },
      interior: { p: cabin.clone().add(new T.Vector3(0, 0.12, 0)), n: new T.Vector3(0, 1, 0) }
    };
    const anchor = k => A[k].pick ? A[k].pick() : A[k];

    const v = new T.Vector3(), camDir = new T.Vector3(), wp = new T.Vector3(), wn = new T.Vector3();
    function placeHots() {
      hots.forEach(h => {
        const a = anchor(h.dataset.h);
        wp.copy(a.p).applyMatrix4(car.matrixWorld);
        wn.copy(a.n).transformDirection(car.matrixWorld);
        camDir.copy(camera.position).sub(wp).normalize();
        const facing = wn.dot(camDir) > 0.08;
        v.copy(wp).project(camera);
        const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H;
        const inView = v.z < 1 && x > 8 && x < W - 8 && y > 8 && y < H - 8;
        h.classList.toggle('off', !(facing && inView));
        h.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      });
    }

    // Camera moves
    let fly = null;
    const sph = new T.Spherical(), sA = new T.Spherical(), sB = new T.Spherical();
    function flyTo(dir, dist, target, ms) {
      const tFrom = controls.target.clone(), tTo = (target || TARGET).clone();
      sA.setFromVector3(camera.position.clone().sub(tFrom));
      sB.setFromVector3(dir.clone().normalize().multiplyScalar(dist));
      let dt = sB.theta - sA.theta; dt = Math.atan2(Math.sin(dt), Math.cos(dt));
      fly = { t0: performance.now(), ms: RM ? 1 : (ms || 1100), tFrom, tTo, a: sA.clone(), b: sB.clone(), dt };
    }
    function stepFly(now) {
      if (!fly) return;
      const k = Math.min(1, (now - fly.t0) / fly.ms), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      sph.radius = fly.a.radius + (fly.b.radius - fly.a.radius) * e;
      sph.phi = fly.a.phi + (fly.b.phi - fly.a.phi) * e;
      sph.theta = fly.a.theta + fly.dt * e;
      controls.target.copy(fly.tFrom).lerp(fly.tTo, e);
      camera.position.setFromSpherical(sph).add(controls.target);
      camera.lookAt(controls.target);
      if (k >= 1) fly = null;
      dirty = true;
    }
    const curDist = () => camera.position.distanceTo(controls.target);
    const curDir = () => camera.position.clone().sub(controls.target);
    function zoom(f) {
      const dist = Math.max(3.2, Math.min(fitDist() * 1.5, curDist() * f));
      flyTo(curDir(), dist, controls.target, 500);
    }

    // Auto-spin
    const autoB = $('spAuto');
    let idleT = 0;
    function setAuto(on) {
      autoPref = on; controls.autoRotate = on && card.hidden;
      autoB.setAttribute('aria-pressed', on);
      autoB.setAttribute('aria-label', on ? 'Pause auto-spin' : 'Start auto-spin');
    }
    setAuto(autoPref);
    autoB.addEventListener('click', () => setAuto(!autoPref));
    controls.addEventListener('start', () => { fly = null; controls.autoRotate = false; clearTimeout(idleT); });
    controls.addEventListener('end', () => { clearTimeout(idleT); idleT = setTimeout(() => { controls.autoRotate = autoPref && card.hidden; }, 3500); });
    controls.addEventListener('change', () => { dirty = true; });
    $('spIn').addEventListener('click', () => zoom(0.8));
    $('spOut').addEventListener('click', () => zoom(1.25));
    $('spReset').addEventListener('click', () => { closeCard(); flyTo(HOME_DIR, fitDist(), TARGET, 1000); });
    cvs.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const d = curDir(), s = new T.Spherical().setFromVector3(d);
      s.theta += (e.key === 'ArrowLeft' ? -1 : 1) * Math.PI / 8;
      flyTo(new T.Vector3().setFromSpherical(s), s.radius, controls.target, 450);
    });

    // Hotspot cards
    const hcK = $('hcK'), hcT = $('hcT'), hcD = $('hcD'), hcAdd = $('hcAdd');
    let active = null;
    function openCard(k) {
      const h = HOT[k]; active = k;
      hcK.textContent = h.k; hcT.textContent = h.t; hcD.textContent = h.d;
      hcAdd.dataset.svc = h.svc;
      card.hidden = false;
      hots.forEach(b => { const on = b.dataset.h === k; b.classList.toggle('on', on); b.setAttribute('aria-expanded', on); });
      if (window.TN) window.TN.sync();
      controls.autoRotate = false;
      const a = anchor(k);
      const side = Math.sign(camera.position.x - TARGET.x) || 1;
      const DIRS = {
        paint: [new T.Vector3(side * 0.85, 0.7, front * 0.9), 6.2],
        wheels: [new T.Vector3(side * 1, 0.3, front * 0.55), 5],
        lights: [new T.Vector3(side * 0.55, 0.32, front * 1), 5.4],
        interior: [new T.Vector3(side * 0.9, 1.1, front * 0.2), 5]
      };
      const tgt = TARGET.clone().lerp(a.p.clone().applyMatrix4(car.matrixWorld), 0.35);
      const [dir, dist] = DIRS[k];
      flyTo(dir, Math.max(dist, fitDist() * (dist / 6.6)), tgt, 1150);
    }
    function closeCard() {
      card.hidden = true; active = null;
      hots.forEach(b => { b.classList.remove('on'); b.setAttribute('aria-expanded', 'false'); });
      controls.autoRotate = autoPref;
    }
    hots.forEach(b => {
      b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'hcard');
      b.addEventListener('click', () => (active === b.dataset.h ? closeCard() : openCard(b.dataset.h)));
    });
    $('hcardX').addEventListener('click', () => { const k = active; closeCard(); const b = hots.find(x => x.dataset.h === k); if (b && !b.classList.contains('off')) b.focus(); });
    stage.addEventListener('keydown', e => { if (e.key === 'Escape' && !card.hidden) closeCard(); });

    // Resize
    new ResizeObserver(() => {
      [W, H] = size();
      renderer.setSize(W, H);
      camera.aspect = W / H; camera.updateProjectionMatrix();
      dirty = true;
    }).observe(stage);

    // Render loop: only while the stage is on screen
    let vis = true, dirty = true, raf = 0, revealed = false;
    function frame(now) {
      raf = 0;
      if (!vis || document.hidden) return;
      stepFly(now);
      if (!fly) controls.update();
      placeHots();
      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    new IntersectionObserver(es => {
      vis = es[0].isIntersecting; if (vis) kick();
      if (es[0].intersectionRatio > 0.45 && !revealed) reveal();
    }, { threshold: [0, 0.45] }).observe(stage);
    document.addEventListener('visibilitychange', kick);

    // First look: the car goes from dusty to freshly detailed
    function reveal() {
      revealed = true;
      if (userTouchedFinish) return;
      if (RM) { finish = 1; fin.value = 100; setFillVar(); applyFinish(); return; }
      const t0 = performance.now(), dur = 2600;
      const tick = now => {
        if (userTouchedFinish) return;
        const k = Math.min(1, (now - t0) / dur), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        finish = 0.0 + e; fin.value = Math.round(finish * 100); setFillVar(); applyFinish();
        fin.setAttribute('aria-valuetext', finLabel(+fin.value));
        if (k < 1) requestAnimationFrame(tick);
      };
      setTimeout(() => requestAnimationFrame(tick), 500);
    }

    // Start dusty, then reveal when in view
    finish = RM ? 1 : 0; fin.value = Math.round(finish * 100); setFillVar(); applyFinish();
    fin.setAttribute('aria-valuetext', finLabel(+fin.value));
    renderer.compile(scene, camera);
    setPct(1);
    load.classList.add('done');
    stage.classList.add('ready');
    kick();
    const r = stage.getBoundingClientRect();
    if (r.top < innerHeight * 0.55 && r.bottom > innerHeight * 0.45) reveal();
  }
})();
