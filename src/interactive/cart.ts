/*
 * Peak Side bag and checkout. Framework-free, so the Next.js site and the single-file
 * Claude preview share one implementation.
 *
 *   <script type="application/json" id="ps-catalog">  the only product data the bag trusts
 *                                                      (names, prices, sizes, images, links)
 *   <ps-bag checkout-href shop-href>                   slide-in bag drawer
 *   <ps-buy slug colour>                               size picker + "Add to bag" on product pages
 *   <ps-checkout shop-href policy-href>                on-site checkout
 *   [data-bag-open]                                    any element that opens the bag
 *   [data-bag-count]                                   shows the number of items in the bag
 *   [data-buy-submit="<slug>"]                         proxy button (mobile sticky bar) for a <ps-buy>
 *
 * The bag stores only slug, colour index, size and quantity in localStorage. Everything shown
 * (name, price, image) is looked up in the catalog, so stale or edited storage can't change a price.
 *
 * Payments are not connected yet. The checkout validates the order and then says plainly that
 * nothing was charged and no order was sent. To take payments, replace `placeOrder()` with a call
 * to the store's payment provider (see README → "Connecting payments").
 */

export type CatalogItem = {
  name: string;
  price: number;
  href: string;
  kind: string;
  preorder?: boolean;
  sizes: string[];
  colours: { name: string; img: string }[];
};
export type Catalog = {
  items: Record<string, CatalogItem>;
  promo: { code: string; label: string };
  processing: string;
  email: string;
};
type Line = { slug: string; colour: number; size: string; qty: number };
export type Resolved = Line & { key: string; item: CatalogItem; colourName: string; img: string; total: number };

const KEY = "ps-bag-v1";
const DRAFT = "ps-checkout-draft";
const MAX_QTY = 10;

const esc = (s: string) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
const money = (n: number) => `$${n.toFixed(2)}`;
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ------------------------------------------------------------------ */
/* Store                                                               */
/* ------------------------------------------------------------------ */

let catalog: Catalog | null = null;
let lines: Line[] = [];
let promo = "";
let loaded = false;
const listeners = new Set<() => void>();

function getCatalog(): Catalog | null {
  if (catalog) return catalog;
  const s = document.getElementById("ps-catalog");
  if (!s?.textContent) return null;
  try {
    catalog = JSON.parse(s.textContent) as Catalog;
  } catch {
    catalog = null;
  }
  return catalog;
}

function load() {
  loaded = true;
  lines = [];
  promo = "";
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return;
    const d = JSON.parse(raw) as { lines?: unknown; promo?: unknown };
    if (Array.isArray(d.lines)) {
      for (const l of d.lines as Partial<Line>[]) {
        if (typeof l?.slug === "string" && typeof l.size === "string" && Number.isInteger(l.colour) && Number.isInteger(l.qty)) {
          lines.push({ slug: l.slug, size: l.size, colour: l.colour as number, qty: Math.min(MAX_QTY, Math.max(1, l.qty as number)) });
        }
      }
    }
    if (typeof d.promo === "string") promo = d.promo;
  } catch {
    /* storage blocked or corrupt: start with an empty bag */
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ lines, promo }));
  } catch {
    /* private mode: the bag still works for this page view */
  }
}

function emit() {
  save();
  listeners.forEach((fn) => fn());
}

const keyOf = (l: Line) => `${l.slug}|${l.colour}|${l.size}`;

export const bag = {
  lines(): Resolved[] {
    if (!loaded) load();
    const c = getCatalog();
    if (!c) return [];
    const out: Resolved[] = [];
    for (const l of lines) {
      const item = c.items[l.slug];
      if (!item || !item.colours[l.colour] || !item.sizes.includes(l.size)) continue;
      out.push({ ...l, key: keyOf(l), item, colourName: item.colours[l.colour].name, img: item.colours[l.colour].img, total: item.price * l.qty });
    }
    return out;
  },
  count() {
    return bag.lines().reduce((n, l) => n + l.qty, 0);
  },
  subtotal() {
    return bag.lines().reduce((n, l) => n + l.total, 0);
  },
  add(slug: string, colour: number, size: string, qty = 1) {
    if (!loaded) load();
    const c = getCatalog();
    const item = c?.items[slug];
    if (!item || !item.colours[colour] || !item.sizes.includes(size)) return false;
    const found = lines.find((l) => l.slug === slug && l.colour === colour && l.size === size);
    if (found) found.qty = Math.min(MAX_QTY, found.qty + qty);
    else lines.push({ slug, colour, size, qty: Math.min(MAX_QTY, qty) });
    emit();
    return true;
  },
  setQty(key: string, qty: number) {
    if (!loaded) load();
    const l = lines.find((x) => keyOf(x) === key);
    if (!l) return;
    if (qty < 1) lines = lines.filter((x) => x !== l);
    else l.qty = Math.min(MAX_QTY, qty);
    emit();
  },
  remove(key: string) {
    if (!loaded) load();
    lines = lines.filter((x) => keyOf(x) !== key);
    emit();
  },
  promo() {
    if (!loaded) load();
    const c = getCatalog();
    return c && promo.toUpperCase() === c.promo.code.toUpperCase() ? c.promo.code : "";
  },
  applyPromo(code: string) {
    if (!loaded) load();
    const c = getCatalog();
    if (!c || code.trim().toUpperCase() !== c.promo.code.toUpperCase()) return false;
    promo = c.promo.code;
    emit();
    return true;
  },
  removePromo() {
    promo = "";
    emit();
  },
  /** 0 with the free-shipping code; null means "calculated at payment". */
  shipping(): number | null {
    return bag.promo() ? 0 : null;
  },
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  open(highlight?: string) {
    const el = document.querySelector("ps-bag") as PsBag | null;
    el?.open(highlight);
  },
};

/* ------------------------------------------------------------------ */
/* Shared styles                                                        */
/* ------------------------------------------------------------------ */

const BASE = `:host{--ink:#11110F;--bone:#F3F0EA;--stone:#E6E2DA;--granite:#6F6C66;--mist:#B9B5AD;--sakura:#F2A3C4;--bloom:#E0558F;--line:rgba(17,17,15,.14);--ease:cubic-bezier(.22,1,.36,1);color:var(--ink)}
*,*::before,*::after{box-sizing:border-box}
a{color:inherit}
button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}
:focus-visible{outline:2px solid var(--bloom);outline-offset:3px}
.label{font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:11px;text-transform:uppercase;letter-spacing:.14em;font-weight:400}
.mono{font-family:"IBM Plex Mono",ui-monospace,monospace;font-variant-numeric:tabular-nums}
.display{font-variation-settings:"wdth" 62;font-weight:800;text-transform:uppercase;line-height:.86;letter-spacing:-.01em;margin:0}
.btn{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:12px;padding:16px 24px;font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:12px;text-transform:uppercase;letter-spacing:.14em;text-decoration:none;transition:background-color .3s var(--ease),color .3s var(--ease),border-color .3s var(--ease);width:100%}
.btn-ink{background:var(--ink);color:var(--bone)}.btn-ink:hover{background:var(--bloom)}
.btn-line{border:1px solid currentColor}.btn-line:hover{background:var(--ink);color:var(--bone);border-color:var(--ink)}
.btn[disabled]{opacity:.45;cursor:not-allowed}
.thumb{position:relative;flex:none;width:84px;aspect-ratio:4/5;background:var(--stone);display:block;overflow:hidden}
.thumb img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;padding:10%;mix-blend-mode:multiply}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.pill{display:inline-block;background:var(--sakura);color:var(--ink);padding:3px 6px;font-size:10px}
`;
const ARROW = `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true"><path d="M1 8h13M9 3l5 5-5 5" stroke="currentColor" stroke-width="1.5"/></svg>`;
const CLOSE = `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.5"/></svg>`;
const LOCK = `<svg viewBox="0 0 16 16" width="13" height="13" fill="none" aria-hidden="true"><rect x="3" y="7" width="10" height="7" stroke="currentColor" stroke-width="1.3"/><path d="M5.5 7V5a2.5 2.5 0 015 0v2" stroke="currentColor" stroke-width="1.3"/></svg>`;

const qtyControl = (l: Resolved) => `<div class="qty" role="group" aria-label="Quantity for ${esc(l.item.name)}">
  <button type="button" data-dec="${esc(l.key)}" aria-label="${l.qty === 1 ? "Remove" : "Decrease quantity"}">−</button>
  <span class="mono" aria-live="polite">${l.qty}</span>
  <button type="button" data-inc="${esc(l.key)}" aria-label="Increase quantity"${l.qty >= MAX_QTY ? " disabled" : ""}>+</button>
</div>`;

const QTY_CSS = `.qty{display:inline-flex;align-items:center;border:1px solid var(--line);height:36px}
.qty button{width:36px;height:100%;font-size:16px;line-height:1;transition:background .2s}
.qty button:hover:not([disabled]){background:var(--stone)}
.qty button[disabled]{opacity:.3;cursor:not-allowed}
.qty span{min-width:28px;text-align:center;font-size:13px}`;

/* ------------------------------------------------------------------ */
/* <ps-bag>                                                             */
/* ------------------------------------------------------------------ */

const BAG_CSS = `${BASE}${QTY_CSS}
:host{position:fixed;inset:0;z-index:70;pointer-events:none;font-size:15px}
.scrim{position:absolute;inset:0;background:rgba(17,17,15,.45);opacity:0;transition:opacity .45s var(--ease)}
.panel{position:absolute;top:0;right:0;bottom:0;width:min(440px,100%);background:var(--bone);display:flex;flex-direction:column;transform:translateX(100%);transition:transform .55s var(--ease),visibility 0s .55s;visibility:hidden;box-shadow:-24px 0 60px rgba(17,17,15,.18);outline:none;padding-top:env(safe-area-inset-top,0px)}
:host([open]){pointer-events:auto}
:host([open]) .scrim{opacity:1}
:host([open]) .panel{transform:none;visibility:visible;transition:transform .55s var(--ease)}
@media (prefers-reduced-motion:reduce){.panel,.scrim{transition:none!important}}
header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px 20px;border-bottom:1px solid var(--line)}
h2{font-size:40px}
h2 .n{color:var(--bloom)}
.x{display:inline-flex;align-items:center;gap:8px;padding:10px 0 10px 10px}
.x:hover{color:var(--bloom)}
.body{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:0 20px}
.ship{margin:16px 0 4px;padding:12px 14px;background:var(--ink);color:var(--bone);display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:13px;line-height:1.4}
.ship b{color:var(--sakura);font-weight:500}
.ship button{flex:none;border-bottom:1px solid rgba(243,240,234,.45);padding-bottom:1px}
.ship button:hover{color:var(--sakura);border-color:var(--sakura)}
ul{list-style:none;margin:0;padding:0}
li{display:flex;gap:14px;padding:18px 0;border-bottom:1px solid var(--line)}
li.hi{animation:hi 1.6s var(--ease)}
@keyframes hi{0%{background:rgba(242,163,196,.45)}100%{background:transparent}}
.info{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}
.name{font-weight:500;line-height:1.3;text-decoration:none}
.name:hover{text-decoration:underline}
.meta{margin:0;color:var(--granite);font-size:13px}
.row{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;margin-top:auto;padding-top:8px}
.rm{font-size:12px;color:var(--granite);border-bottom:1px solid currentColor}
.rm:hover{color:var(--bloom)}
.price{font-size:13px;margin:0}
.empty{padding:56px 0;text-align:center}
.empty p{margin:14px auto 28px;max-width:26ch;color:var(--granite);line-height:1.5}
footer{border-top:1px solid var(--line);padding:16px 20px calc(16px + env(safe-area-inset-bottom,0px));display:grid;gap:10px;background:var(--bone)}
.sum{display:flex;justify-content:space-between;align-items:baseline;font-size:15px}
.fine{margin:0;color:var(--granite);font-size:12px;line-height:1.45}
`;

class PsBag extends HTMLElement {
  private root!: ShadowRoot;
  private lastFocus: Element | null = null;
  private highlight = "";
  private unsub?: () => void;

  connectedCallback() {
    if (!this.root) {
      this.root = this.attachShadow({ mode: "open" });
      this.root.addEventListener("click", this.onClick);
      this.root.addEventListener("keydown", this.onKey as EventListener);
    }
    this.unsub = bag.subscribe(() => this.render());
    this.render();
  }
  disconnectedCallback() {
    this.unsub?.();
  }

  get isOpen() {
    return this.hasAttribute("open");
  }

  open(highlight?: string) {
    this.highlight = highlight || "";
    this.render();
    if (this.isOpen) return;
    this.lastFocus = document.activeElement;
    this.setAttribute("open", "");
    document.documentElement.style.overflow = "hidden";
    requestAnimationFrame(() => (this.root.querySelector(".x") as HTMLElement | null)?.focus());
  }

  close(restore = true) {
    if (!this.isOpen) return;
    this.removeAttribute("open");
    document.documentElement.style.overflow = "";
    if (restore && this.lastFocus instanceof HTMLElement) this.lastFocus.focus();
  }

  private onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      this.close();
      return;
    }
    if (e.key !== "Tab") return;
    const f = Array.from(this.root.querySelectorAll<HTMLElement>(".panel a[href],.panel button:not([disabled]),.panel input"));
    if (!f.length) return;
    const first = f[0];
    const last = f[f.length - 1];
    const active = this.root.activeElement;
    if (e.shiftKey && active === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  };

  private onClick = (e: Event) => {
    const t = e.target as HTMLElement;
    const el = t.closest("[data-inc],[data-dec],[data-rm],[data-close],[data-promo],.scrim,a") as HTMLElement | null;
    if (!el) return;
    if (el.classList.contains("scrim") || el.hasAttribute("data-close")) return this.close();
    const line = (k: string) => bag.lines().find((l) => l.key === k);
    if (el.dataset.inc) {
      const l = line(el.dataset.inc);
      if (l) bag.setQty(l.key, l.qty + 1);
    } else if (el.dataset.dec) {
      const l = line(el.dataset.dec);
      if (l) bag.setQty(l.key, l.qty - 1);
    } else if (el.dataset.rm) {
      bag.remove(el.dataset.rm);
    } else if (el.hasAttribute("data-promo")) {
      const c = getCatalog();
      if (c) bag.applyPromo(c.promo.code);
    } else if (el.tagName === "A") {
      // Links go to a product or the checkout: close without stealing focus back.
      this.close(false);
    }
  };

  private render() {
    if (!this.root) return;
    const c = getCatalog();
    const items = bag.lines();
    const n = items.reduce((a, l) => a + l.qty, 0);
    const sub = items.reduce((a, l) => a + l.total, 0);
    const checkout = this.getAttribute("checkout-href") || "#checkout";
    const shop = this.getAttribute("shop-href") || "#shop";
    const code = bag.promo();
    const ship = c
      ? code
        ? `<p class="ship"><span><b>${esc(c.promo.label)}</b> unlocked with ${esc(code)}</span><span aria-hidden="true">✓</span></p>`
        : `<p class="ship"><span>${esc(c.promo.label)} with code <b>${esc(c.promo.code)}</b></span><button type="button" data-promo>Apply</button></p>`
      : "";
    const active = this.root.activeElement as HTMLElement | null;
    const scroll = (this.root.querySelector(".body") as HTMLElement | null)?.scrollTop ?? 0;
    const refocus = active?.dataset?.inc ? `[data-inc="${active.dataset.inc}"]` : active?.dataset?.dec ? `[data-dec="${active.dataset.dec}"]` : "";
    this.root.innerHTML = `<style>${BAG_CSS}</style>
<div class="scrim" aria-hidden="true"></div>
<aside class="panel" role="dialog" aria-modal="true" aria-labelledby="bag-t" tabindex="-1">
  <header><h2 id="bag-t" class="display">Your bag <span class="n">(${n})</span></h2><button type="button" class="x label" data-close>Close ${CLOSE}</button></header>
  <div class="body">
    ${
      items.length
        ? `${ship}<ul>${items
            .map(
              (l) => `<li class="${l.key === this.highlight ? "hi" : ""}">
          <a class="thumb" href="${esc(l.item.href)}" tabindex="-1" aria-hidden="true"><img src="${esc(l.img)}" alt="" loading="lazy"></a>
          <div class="info">
            <a class="name" href="${esc(l.item.href)}">${esc(l.item.name)}</a>
            <p class="meta">${esc(l.colourName)} · Size ${esc(l.size)}</p>
            ${l.item.preorder ? `<p class="meta"><span class="pill label">Pre-order</span></p>` : ""}
            <div class="row">${qtyControl(l)}<div style="text-align:right"><p class="price mono">${money(l.total)}</p><button type="button" class="rm" data-rm="${esc(l.key)}">Remove</button></div></div>
          </div></li>`
            )
            .join("")}</ul>`
        : `<div class="empty"><p class="display" style="font-size:56px">Nothing here yet.</p><p>Pick a size on any product and it lands here.</p><a class="btn btn-ink" href="${esc(shop)}">Shop the collection ${ARROW}</a></div>`
    }
  </div>
  ${
    items.length
      ? `<footer>
    <div class="sum"><span class="label">Subtotal</span><span class="mono">${money(sub)}</span></div>
    <p class="fine">${code ? "Shipping is free with your code." : "Shipping and tax are worked out at checkout."} Orders ship in ${esc(c?.processing ?? "a few business days")}.</p>
    <a class="btn btn-ink" href="${esc(checkout)}">Checkout · ${money(sub)} ${ARROW}</a>
    <button type="button" class="btn btn-line" data-close>Keep shopping</button>
  </footer>`
      : ""
  }
</aside>`;
    const body = this.root.querySelector(".body") as HTMLElement | null;
    if (body && !this.highlight) body.scrollTop = scroll;
    if (refocus) (this.root.querySelector(refocus) as HTMLElement | null)?.focus();
    else if (this.isOpen && active && !this.root.contains(active)) (this.root.querySelector(".x") as HTMLElement | null)?.focus();
    this.highlight = "";
  }
}

/* ------------------------------------------------------------------ */
/* <ps-buy>                                                             */
/* ------------------------------------------------------------------ */

const BUY_CSS = `${BASE}
:host{display:block}
fieldset{border:0;margin:0;padding:0;min-width:0}
legend{padding:0;display:flex;gap:6px}
legend .sel{color:var(--granite)}
.sizes{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.sizes button{min-width:52px;height:46px;padding:0 14px;border:1px solid var(--line);font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:13px;transition:border-color .2s,background-color .2s,color .2s}
.sizes button:hover{border-color:var(--ink)}
.sizes button[aria-pressed="true"]{background:var(--ink);color:var(--bone);border-color:var(--ink)}
:host(.shake) .sizes{animation:shake .45s var(--ease)}
@keyframes shake{20%{transform:translateX(-6px)}40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(3px)}}
@media (prefers-reduced-motion:reduce){:host(.shake) .sizes{animation:none}}
.err{margin:10px 0 0;color:#B0275F;font-size:13px}
.add{margin-top:22px;padding:20px 24px}
.add.ok{background:var(--bloom)}
`;

class PsBuy extends HTMLElement {
  static observedAttributes = ["colour", "slug"];
  private root!: ShadowRoot;
  private size = "";
  private timer = 0;

  connectedCallback() {
    if (!this.root) {
      this.root = this.attachShadow({ mode: "open" });
      this.root.addEventListener("click", (e) => {
        const b = (e.target as HTMLElement).closest("button") as HTMLButtonElement | null;
        if (!b) return;
        if (b.dataset.size) {
          this.size = b.dataset.size;
          this.root.querySelectorAll<HTMLButtonElement>("[data-size]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
          const sel = this.root.querySelector(".sel");
          if (sel) sel.textContent = `— ${this.size}`;
          const err = this.root.querySelector(".err") as HTMLElement | null;
          if (err) err.hidden = true;
        } else if (b.classList.contains("add")) this.submit();
      });
    }
    this.render();
  }
  attributeChangedCallback() {
    if (this.root) this.render();
  }

  private get item() {
    const slug = this.getAttribute("slug") || "";
    return getCatalog()?.items[slug] ?? null;
  }

  /** Adds the chosen size to the bag; asks for a size first if none is picked. */
  submit() {
    const item = this.item;
    if (!item) return;
    const slug = this.getAttribute("slug") || "";
    const colour = Math.max(0, parseInt(this.getAttribute("colour") || "0", 10) || 0);
    if (!this.size) {
      const err = this.root.querySelector(".err") as HTMLElement | null;
      if (err) err.hidden = false;
      this.classList.remove("shake");
      void this.offsetWidth;
      this.classList.add("shake");
      this.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "center" });
      (this.root.querySelector("[data-size]") as HTMLElement | null)?.focus({ preventScroll: true });
      return;
    }
    if (!bag.add(slug, colour, this.size)) return;
    const btn = this.root.querySelector(".add") as HTMLButtonElement | null;
    if (btn) {
      btn.classList.add("ok");
      btn.innerHTML = `Added to bag ✓`;
      clearTimeout(this.timer);
      this.timer = window.setTimeout(() => this.render(), 1800);
    }
    bag.open(`${slug}|${colour}|${this.size}`);
  }

  private render() {
    const item = this.item;
    if (!item) {
      this.root.innerHTML = "";
      return;
    }
    if (this.size && !item.sizes.includes(this.size)) this.size = "";
    this.root.innerHTML = `<style>${BUY_CSS}</style>
<fieldset><legend class="label">Size <span class="sel">${this.size ? `— ${esc(this.size)}` : "— pick one"}</span></legend>
  <div class="sizes">${item.sizes.map((s) => `<button type="button" data-size="${esc(s)}" aria-pressed="${s === this.size}">${esc(s)}</button>`).join("")}</div>
</fieldset>
<p class="err" role="alert" hidden>Pick a size first.</p>
<button type="button" class="btn btn-ink add">${item.preorder ? "Pre-order" : "Add to bag"} <span style="opacity:.6">·</span> <span class="mono">${money(item.price)}</span> ${ARROW}</button>`;
  }
}

/* ------------------------------------------------------------------ */
/* <ps-checkout>                                                        */
/* ------------------------------------------------------------------ */

type Field = { id: string; label: string; auto: string; type?: string; required?: boolean; half?: boolean; mode?: string; check?: (v: string) => string };
const FIELDS: Field[] = [
  { id: "email", label: "Email", auto: "email", type: "email", required: true, check: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Enter an email address like name@example.com.") },
  { id: "first", label: "First name", auto: "given-name", required: true, half: true },
  { id: "last", label: "Last name", auto: "family-name", required: true, half: true },
  { id: "country", label: "Country / region", auto: "country-name", required: true },
  { id: "address1", label: "Address", auto: "address-line1", required: true },
  { id: "address2", label: "Apartment, suite, etc. (optional)", auto: "address-line2" },
  { id: "city", label: "City", auto: "address-level2", required: true, half: true },
  { id: "state", label: "State / province", auto: "address-level1", required: true, half: true },
  { id: "zip", label: "ZIP / postal code", auto: "postal-code", required: true, half: true, check: (v) => (/^[A-Za-z0-9][A-Za-z0-9 -]{2,9}$/.test(v) ? "" : "Enter a valid ZIP or postal code.") },
  { id: "phone", label: "Phone (optional, for delivery updates)", auto: "tel", type: "tel", half: true, mode: "tel", check: (v) => (!v || /^[+()\d\s.-]{7,20}$/.test(v) ? "" : "Enter a valid phone number, or leave it blank.") },
];

const CO_CSS = `${BASE}${QTY_CSS}
:host{display:block;font-size:15px}
.grid{display:grid;gap:0}
@media (min-width:960px){.grid{grid-template-columns:minmax(0,1fr) minmax(360px,440px);gap:64px;align-items:start}}
h1{font-size:clamp(64px,14vw,148px)}
.steps{display:flex;gap:14px;align-items:center;color:var(--granite);margin:0 0 18px;flex-wrap:wrap}
.steps b{color:var(--ink);font-weight:400}
.steps a{text-decoration:none;border-bottom:1px solid currentColor}
form{margin-top:36px;display:grid;gap:34px}
fieldset{border:0;margin:0;padding:0;min-width:0;display:grid;grid-template-columns:1fr 1fr;gap:12px}
legend{padding:0;margin-bottom:14px;width:100%;display:flex;justify-content:space-between;align-items:baseline;border-bottom:1px solid var(--ink);padding-bottom:10px}
.f{grid-column:span 2;display:flex;flex-direction:column;gap:6px}
.f.half{grid-column:span 2}
@media (min-width:560px){.f.half{grid-column:span 1}}
label{font-size:13px;color:var(--granite)}
input{font:inherit;font-size:16px;color:var(--ink);background:#fff;border:1px solid rgba(17,17,15,.22);border-radius:0;padding:14px 14px;width:100%;transition:border-color .2s,box-shadow .2s;-webkit-appearance:none;appearance:none}
input:hover{border-color:rgba(17,17,15,.45)}
input:focus{outline:none;border-color:var(--ink);box-shadow:0 0 0 1px var(--ink)}
input[aria-invalid="true"]{border-color:#B0275F;box-shadow:0 0 0 1px #B0275F}
.ferr{color:#B0275F;font-size:13px;margin:0}
.opt{grid-column:span 2;display:flex;gap:14px;align-items:flex-start;border:1px solid var(--ink);background:#fff;padding:16px}
.opt .dot{flex:none;width:18px;height:18px;border-radius:50%;border:5px solid var(--ink);margin-top:2px}
.opt div{flex:1}
.opt p{margin:4px 0 0;color:var(--granite);font-size:13px;line-height:1.45}
.opt .mono{font-size:13px}
.pay{grid-column:span 2;border:1px dashed rgba(17,17,15,.35);padding:18px;background:rgba(242,163,196,.16);line-height:1.5}
.pay p{margin:0}
.pay p+p{margin-top:8px;color:var(--granite);font-size:13px}
.alert{border-left:3px solid #B0275F;background:#fff;padding:12px 14px;font-size:14px;margin:0}
.submit{padding:20px 24px;font-size:13px}
.legal{margin:-18px 0 0;color:var(--granite);font-size:12px;line-height:1.5}
.legal a{color:var(--ink)}
aside{margin-top:40px;background:var(--stone);padding:20px}
@media (min-width:960px){aside{margin-top:0;position:sticky;top:calc(var(--header-h,64px) + 24px);padding:28px}}
@media (max-width:959px){aside{order:-1;margin:0 0 32px}}
details>summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:12px}
details>summary::-webkit-details-marker{display:none}
details>summary .chev{transition:transform .3s var(--ease)}
details[open]>summary .chev{transform:rotate(180deg)}
@media (min-width:960px){details>summary{pointer-events:none}details>summary .chev,details>summary .tot{display:none}}
ul{list-style:none;margin:18px 0 0;padding:0}
li{display:flex;gap:14px;padding:14px 0;border-bottom:1px solid var(--line)}
li:first-child{border-top:1px solid var(--line)}
.thumb{width:72px;background:#EFEBE4}
.info{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
.name{font-weight:500;line-height:1.3;text-decoration:none;font-size:14px}
.meta{margin:0;color:var(--granite);font-size:13px}
.row{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:auto;padding-top:6px}
.price{font-size:13px;margin:0}
.code{display:flex;gap:8px;margin:18px 0 0}
.code input{padding:12px;background:#fff}
.code button{flex:none;padding:0 18px;background:var(--ink);color:var(--bone);font-family:"IBM Plex Mono",monospace;font-size:11px;text-transform:uppercase;letter-spacing:.14em;transition:background .3s}
.code button:hover{background:var(--bloom)}
.chip{display:flex;justify-content:space-between;align-items:center;margin-top:18px;background:var(--ink);color:var(--bone);padding:10px 12px;font-size:13px}
.chip button{border-bottom:1px solid rgba(243,240,234,.5);font-size:12px}
.hint{margin:8px 0 0;font-size:12px;color:var(--granite)}
.hint button{border-bottom:1px solid currentColor;color:var(--ink)}
dl{margin:18px 0 0;display:grid;grid-template-columns:1fr auto;gap:10px 0;font-size:14px}
dt{color:var(--granite)}dd{margin:0;padding-left:16px;text-align:right}
.total{border-top:1px solid var(--ink);padding-top:12px;color:var(--ink);font-weight:500}
.total+dd{border-top:1px solid var(--ink);padding-top:12px;font-size:18px}
.empty,.done{padding:24px 0 8px;max-width:640px}
.empty p,.done p{line-height:1.55}
.done .tag{display:inline-flex;align-items:center;gap:8px;background:var(--ink);color:var(--bone);padding:6px 10px}
.done h2{font-size:clamp(52px,10vw,104px);margin:18px 0 0}
.done .lede{font-size:17px;margin:20px 0 0}
.done .box{margin-top:26px;border-top:1px solid var(--line);padding-top:18px;display:grid;gap:6px;font-size:14px;color:var(--granite)}
.done .box b{color:var(--ink);font-weight:500}
.actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:28px}
.actions .btn{width:auto}
`;

class PsCheckout extends HTMLElement {
  private root!: ShadowRoot;
  private unsub?: () => void;
  private values: Record<string, string> = {};
  private errors: Record<string, string> = {};
  private placed: null | { email: string; name: string; address: string; items: string[]; total: string } = null;
  private codeMsg = "";
  private mq?: MediaQueryList;

  connectedCallback() {
    if (!this.root) {
      this.root = this.attachShadow({ mode: "open" });
      try {
        const d = sessionStorage.getItem(DRAFT);
        if (d) this.values = JSON.parse(d) as Record<string, string>;
      } catch {
        /* no draft */
      }
      if (!this.values.country) this.values.country = "United States";
      this.root.addEventListener("click", this.onClick);
      this.root.addEventListener("input", this.onInput);
      this.root.addEventListener("submit", this.onSubmit);
      this.root.addEventListener("focusout", this.onBlur);
      this.mq = matchMedia("(min-width: 960px)");
      this.mq.addEventListener?.("change", () => this.syncSummary());
    }
    this.unsub = bag.subscribe(() => this.render());
    this.render();
  }
  disconnectedCallback() {
    this.unsub?.();
  }

  /** Called by the host page when the checkout view is shown again. */
  reset() {
    this.placed = null;
    this.render();
  }

  private syncSummary() {
    const d = this.root.querySelector("details");
    if (d && this.mq?.matches) d.open = true;
  }

  private onInput = (e: Event) => {
    const t = e.target as HTMLInputElement;
    if (!t.name) return;
    if (t.name === "code") return;
    this.values[t.name] = t.value;
    try {
      // Session storage only: the draft disappears when the tab closes.
      sessionStorage.setItem(DRAFT, JSON.stringify(this.values));
    } catch {
      /* ignore */
    }
    if (this.errors[t.name]) {
      const msg = this.validateField(t.name);
      if (!msg) this.setError(t.name, "");
    }
  };

  private onBlur = (e: Event) => {
    const t = e.target as HTMLInputElement;
    if (!t.name || t.name === "code" || !t.value) return;
    this.setError(t.name, this.validateField(t.name));
  };

  private validateField(id: string) {
    const f = FIELDS.find((x) => x.id === id);
    if (!f) return "";
    const v = (this.values[id] || "").trim();
    if (f.required && !v) return `${f.label.replace(/ \(.*\)$/, "")} is required.`;
    return v || f.required ? f.check?.(v) ?? "" : "";
  }

  private setError(id: string, msg: string) {
    if (msg) this.errors[id] = msg;
    else delete this.errors[id];
    const input = this.root.querySelector(`input[name="${id}"]`) as HTMLInputElement | null;
    const p = this.root.querySelector(`#e-${id}`) as HTMLElement | null;
    if (input) input.setAttribute("aria-invalid", String(!!msg));
    if (p) {
      p.textContent = msg;
      p.hidden = !msg;
    }
  }

  private onClick = (e: Event) => {
    const el = (e.target as HTMLElement).closest("[data-inc],[data-dec],[data-apply],[data-unpromo],[data-fill],[data-edit]") as HTMLElement | null;
    if (!el) return;
    const line = (k: string) => bag.lines().find((l) => l.key === k);
    if (el.dataset.inc) {
      const l = line(el.dataset.inc);
      if (l) bag.setQty(l.key, l.qty + 1);
    } else if (el.dataset.dec) {
      const l = line(el.dataset.dec);
      if (l) bag.setQty(l.key, l.qty - 1);
    } else if (el.hasAttribute("data-apply") || el.hasAttribute("data-fill")) {
      const c = getCatalog();
      const input = this.root.querySelector('input[name="code"]') as HTMLInputElement | null;
      const code = el.hasAttribute("data-fill") ? c?.promo.code ?? "" : input?.value ?? "";
      this.codeMsg = code.trim() ? (bag.applyPromo(code) ? "" : "That code isn't valid.") : "Enter a code first.";
      this.render();
    } else if (el.hasAttribute("data-unpromo")) {
      bag.removePromo();
    } else if (el.hasAttribute("data-edit")) {
      this.placed = null;
      this.render();
      this.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
    }
  };

  private onSubmit = (e: Event) => {
    e.preventDefault();
    const items = bag.lines();
    if (!items.length) return;
    for (const f of FIELDS) {
      const input = this.root.querySelector(`input[name="${f.id}"]`) as HTMLInputElement | null;
      if (input) this.values[f.id] = input.value;
      this.setError(f.id, this.validateField(f.id));
    }
    const bad = FIELDS.filter((f) => this.errors[f.id]);
    const alert = this.root.querySelector(".alert") as HTMLElement | null;
    if (bad.length) {
      if (alert) {
        alert.hidden = false;
        alert.textContent = `Check ${bad.length === 1 ? "1 field" : `${bad.length} fields`} below: ${bad.map((f) => f.label.replace(/ \(.*\)$/, "")).join(", ")}.`;
      }
      (this.root.querySelector(`input[name="${bad[0].id}"]`) as HTMLInputElement | null)?.focus();
      return;
    }
    if (alert) alert.hidden = true;
    this.placeOrder(items);
  };

  /**
   * Payments are not connected. This is the one place to swap in a real payment provider
   * (create the order / payment session with the provider and redirect or confirm here).
   * Until then nothing is charged and nothing is sent anywhere.
   */
  private placeOrder(items: Resolved[]) {
    const v = this.values;
    const sub = items.reduce((a, l) => a + l.total, 0);
    this.placed = {
      email: v.email.trim(),
      name: `${v.first.trim()} ${v.last.trim()}`,
      address: [v.address1, v.address2, `${v.city}, ${v.state} ${v.zip}`, v.country].map((x) => (x || "").trim()).filter(Boolean).join(", "),
      items: items.map((l) => `${l.qty} × ${l.item.name} (${l.colourName}, ${l.size})`),
      total: money(sub),
    };
    this.render();
    this.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
    (this.root.querySelector(".done h2") as HTMLElement | null)?.focus();
  }

  private summary(items: Resolved[]) {
    const c = getCatalog();
    const sub = items.reduce((a, l) => a + l.total, 0);
    const code = bag.promo();
    const ship = bag.shipping();
    const totalLabel = ship === 0 ? "Total before tax" : "Total before shipping & tax";
    return `<aside aria-label="Order summary"><details open>
  <summary><span class="label">Order summary · ${items.reduce((a, l) => a + l.qty, 0)} item${items.reduce((a, l) => a + l.qty, 0) === 1 ? "" : "s"}</span><span style="display:flex;gap:10px;align-items:center"><span class="mono tot">${money(sub)}</span><svg class="chev" viewBox="0 0 12 12" width="12" height="12" fill="none" aria-hidden="true"><path d="M2 4l4 4 4-4" stroke="currentColor" stroke-width="1.4"/></svg></span></summary>
  <ul>${items
    .map(
      (l) => `<li><a class="thumb" href="${esc(l.item.href)}" tabindex="-1" aria-hidden="true"><img src="${esc(l.img)}" alt="" loading="lazy"></a>
    <div class="info"><a class="name" href="${esc(l.item.href)}">${esc(l.item.name)}</a><p class="meta">${esc(l.colourName)} · Size ${esc(l.size)}${l.item.preorder ? ` · <span class="pill label">Pre-order</span>` : ""}</p>
    <div class="row">${qtyControl(l)}<p class="price mono">${money(l.total)}</p></div></div></li>`
    )
    .join("")}</ul>
  ${
    code
      ? `<p class="chip"><span><span class="mono">${esc(code)}</span> · ${esc(c?.promo.label ?? "")}</span><button type="button" data-unpromo>Remove</button></p>`
      : `<div class="code"><label class="sr" for="code">Discount code</label><input id="code" name="code" placeholder="Discount code" autocomplete="off" autocapitalize="characters" spellcheck="false"><button type="button" data-apply>Apply</button></div>
         ${this.codeMsg ? `<p class="hint" role="alert" style="color:#B0275F">${esc(this.codeMsg)}</p>` : c ? `<p class="hint">${esc(c.promo.label)} with <button type="button" data-fill>${esc(c.promo.code)}</button></p>` : ""}`
  }
  <dl>
    <dt>Subtotal</dt><dd class="mono">${money(sub)}</dd>
    <dt>Shipping</dt><dd class="mono">${ship === 0 ? "Free" : "At payment"}</dd>
    <dt>Tax</dt><dd class="mono">At payment</dd>
    <dt class="total">${totalLabel}</dt><dd class="mono">${money(sub)} <span class="label" style="font-size:10px;color:var(--granite)">USD</span></dd>
  </dl>
</details></aside>`;
  }

  private render() {
    if (!this.root) return;
    const items = bag.lines();
    const shop = this.getAttribute("shop-href") || "#shop";
    const policy = this.getAttribute("policy-href") || "#shipping";
    const c = getCatalog();
    const keepFocus = (this.root.activeElement as HTMLElement | null)?.dataset;
    const refocus = keepFocus?.inc ? `[data-inc="${keepFocus.inc}"]` : keepFocus?.dec ? `[data-dec="${keepFocus.dec}"]` : "";

    if (this.placed) {
      const p = this.placed;
      this.root.innerHTML = `<style>${CO_CSS}</style>
<div class="done" role="status">
  <span class="tag label">${LOCK} Order details checked</span>
  <h2 class="display" tabindex="-1">Nothing was <span style="color:var(--bloom)">charged.</span></h2>
  <p class="lede">Payments aren't switched on for this site yet, so this order wasn't sent to Peak Side and no card was charged. Your bag is saved and ready the moment checkout goes live.</p>
  <div class="box">
    <span><b>${esc(p.name)}</b> · ${esc(p.email)}</span>
    <span>${esc(p.address)}</span>
    ${p.items.map((i) => `<span>${esc(i)}</span>`).join("")}
    <span><b>Total before ${bag.shipping() === 0 ? "tax" : "shipping & tax"}: ${esc(p.total)}</b></span>
  </div>
  <div class="actions"><button type="button" class="btn btn-line" data-edit>Edit details</button><a class="btn btn-ink" href="${esc(shop)}">Keep shopping ${ARROW}</a></div>
</div>`;
      return;
    }

    if (!items.length) {
      this.root.innerHTML = `<style>${CO_CSS}</style>
<p class="steps label"><b>Bag</b><span aria-hidden="true">/</span><span>Details</span><span aria-hidden="true">/</span><span>Payment</span></p>
<h1 class="display">Checkout</h1>
<div class="empty"><p style="font-size:17px">Your bag is empty. Pick a size on any product and it'll be waiting here.</p><div class="actions"><a class="btn btn-ink" href="${esc(shop)}">Shop the collection ${ARROW}</a></div></div>`;
      return;
    }

    const field = (f: Field) => `<div class="f${f.half ? " half" : ""}">
      <label for="${f.id}">${esc(f.label)}</label>
      <input id="${f.id}" name="${f.id}" type="${f.type ?? "text"}" autocomplete="${f.auto}"${f.required ? " required" : ""}${f.mode ? ` inputmode="${f.mode}"` : ""} value="${esc(this.values[f.id] ?? "")}" aria-describedby="e-${f.id}" aria-invalid="${!!this.errors[f.id]}">
      <p class="ferr" id="e-${f.id}"${this.errors[f.id] ? "" : " hidden"}>${esc(this.errors[f.id] ?? "")}</p>
    </div>`;
    const sub = items.reduce((a, l) => a + l.total, 0);
    const ship = bag.shipping();

    this.root.innerHTML = `<style>${CO_CSS}</style>
<div class="grid">
  <div>
    <p class="steps label"><span>Bag</span><span aria-hidden="true">/</span><b>Details</b><span aria-hidden="true">/</span><span>Payment</span></p>
    <h1 class="display">Checkout</h1>
    <form novalidate>
      <p class="alert" role="alert" hidden></p>
      <fieldset><legend class="label"><span>01 — Contact</span></legend>${FIELDS.slice(0, 1).map(field).join("")}</fieldset>
      <fieldset><legend class="label"><span>02 — Shipping address</span></legend>${FIELDS.slice(1).map(field).join("")}</fieldset>
      <fieldset><legend class="label"><span>03 — Delivery</span></legend>
        <div class="opt"><span class="dot" aria-hidden="true"></span><div><div style="display:flex;justify-content:space-between;gap:12px"><b style="font-weight:500">Standard shipping</b><span class="mono">${ship === 0 ? "Free" : "Rate at payment"}</span></div>
          <p>Processed in ${esc(c?.processing ?? "a few business days")}, with tracking emailed when it ships.${ship === 0 ? "" : ` Free with code ${esc(c?.promo.code ?? "")}.`}${items.some((l) => l.item.preorder) ? " Pre-order pieces ship when the Winter Drop arrives." : ""}</p></div></div>
      </fieldset>
      <fieldset><legend class="label"><span>04 — Payment</span><span style="display:inline-flex;gap:6px;align-items:center">${LOCK} Secure</span></legend>
        <div class="pay"><p><b style="font-weight:500">Payments aren't connected yet.</b></p><p>Card payment will appear right here once Peak Side's payment account is linked. Until then you can check your details, and nothing is charged.</p></div>
      </fieldset>
      <button type="submit" class="btn btn-ink submit">Place order · <span class="mono">${money(sub)}</span> ${ARROW}</button>
      <p class="legal">By placing an order you agree to Peak Side's <a href="${esc(policy)}">shipping &amp; return policy</a>. Questions? Email ${esc(c?.email ?? "Peak Side")}.</p>
    </form>
  </div>
  ${this.summary(items)}
</div>`;
    const d = this.root.querySelector("details");
    if (d && this.mq && !this.mq.matches && !this.hasAttribute("data-summary-open")) d.open = false;
    d?.addEventListener("toggle", () => {
      if (!this.mq?.matches) this.toggleAttribute("data-summary-open", d.open);
    });
    if (refocus) (this.root.querySelector(refocus) as HTMLElement | null)?.focus();
  }
}

/* ------------------------------------------------------------------ */

function syncCounts() {
  const n = bag.count();
  document.querySelectorAll<HTMLElement>("[data-bag-count]").forEach((el) => {
    el.textContent = String(n);
  });
  document.querySelectorAll<HTMLElement>("[data-bag-open]").forEach((el) => {
    el.setAttribute("aria-label", `Open bag, ${n} item${n === 1 ? "" : "s"}`);
    el.toggleAttribute("data-has-items", n > 0);
  });
}

export function registerCart() {
  const w = window as Window & { __psCart?: boolean; PeakBag?: typeof bag };
  if (w.__psCart) return;
  w.__psCart = true;
  w.PeakBag = bag;
  const define = (name: string, ctor: CustomElementConstructor) => {
    if (!customElements.get(name)) customElements.define(name, ctor);
  };
  define("ps-bag", PsBag);
  define("ps-buy", PsBuy);
  define("ps-checkout", PsCheckout);
  bag.subscribe(syncCounts);
  const ready = () => syncCounts();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready);
  else ready();
  document.addEventListener("click", (e) => {
    const t = e.target as Element | null;
    const open = t?.closest?.("[data-bag-open]");
    if (open) {
      e.preventDefault();
      bag.open();
      return;
    }
    const proxy = t?.closest?.("[data-buy-submit]") as HTMLElement | null;
    if (proxy) {
      const slug = proxy.getAttribute("data-buy-submit") || "";
      const buy = Array.from(document.querySelectorAll<PsBuy>("ps-buy")).find((b) => b.getAttribute("slug") === slug);
      buy?.submit();
    }
  });
  // Keep the bag in step across tabs.
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY) return;
    load();
    listeners.forEach((fn) => fn());
  });
}
