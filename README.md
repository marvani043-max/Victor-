# Peak Side: storefront front-end

A custom brand storefront for **Peak Side**, built by Marvani. Shoppers browse, pick a colour and size, add to a bag
and check out **on this site**. Nothing links out to the old Wix store.

> **Payments are not connected yet.** The checkout collects and validates the order, then tells the shopper that
> nothing was charged and no order was sent. See [Connecting payments](#connecting-payments).

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static export to ./out
npm start          # serve ./out locally
npm run typecheck
```

Requires Node 20 or later.

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://www.peak-side.com` | Canonical URLs, sitemap, Open Graph, JSON-LD |
| `NEXT_PUBLIC_NOINDEX` | unset | Set to `1` for client-preview builds so search engines ignore them |


## Deploying

The build is a fully static export (`out/`), so it can be hosted anywhere.

- **Vercel / Netlify / Cloudflare Pages:** build command `npm run build`, output directory `out`.
- Set the environment variables above in the host's dashboard.

## Bag and checkout

All in `src/interactive/cart.ts`, framework-free and shared by the Next.js site and the Claude preview.

| Piece | What it does |
| --- | --- |
| `<script id="ps-catalog">` | Names, prices, sizes, images and links, built by `src/data/catalog.ts`. The bag only trusts this, so edited browser storage can't change a price |
| `<ps-buy>` | Size picker and "Add to bag" / "Pre-order" button on product pages. Asks for a size if none is picked |
| `<ps-bag>` | Slide-in bag: quantities, remove, free-shipping code, subtotal, checkout. Saved in the shopper's browser (localStorage) |
| `<ps-checkout>` | `/checkout`: contact and shipping form with validation, discount code, order summary, payment step |
| `[data-bag-open]`, `[data-bag-count]` | Header bag button and live item count |

The free-shipping code (`FREESHIP2026`) sets shipping to Free. Without it, shipping and tax read "At payment"
because real rates come from the payment provider.

### Connecting payments

Taking money needs Peak Side's own merchant account. Replace `placeOrder()` in `src/interactive/cart.ts` with one of:

- **Shopify** (the repo already has a Shopify theme): create a cart with the Storefront API from the bag lines and
  send the shopper to that cart's checkout. Needs the store domain and a public Storefront access token.
- **Stripe Checkout**: a small serverless function creates a Checkout Session from the bag lines (prices looked up
  server-side) and returns its URL. Needs Stripe keys and a host that runs functions (Vercel or Netlify).
- **PayPal**: PayPal's JavaScript buttons in the payment step. Needs a PayPal business client ID.

Keep prices server-side in whichever option you choose. Never trust the price in the browser. Once payments work,
update the payment step copy, the preview bar and the `placeOrder()` confirmation, and add the PayPal Pay in 4 FAQ
back if PayPal is used.

## Interactive features

All in `src/interactive/index.ts`: framework-free custom elements, shared by the Next.js site and the Claude preview.

| Element | What it does | Where |
| --- | --- | --- |
| `<ps-spin>` | Drag-to-spin garment viewer (front and back studio shots, momentum, light, Front/Back buttons, arrow keys) | Product pages, showcase |
| `<ps-showcase>` | "Spin the drop" picker: flick through every spinnable colourway | Home |
| `<ps-fit>` | "Trail or Tunnel?" three-question fit finder that recommends a real in-stock product | Home |
| `<ps-bag>`, `<ps-buy>`, `<ps-checkout>` | On-site bag and checkout (see above) | Everywhere, product pages, `/checkout` |
| `<ps-petals>` | Cherry-blossom petals that drift, blow away from the cursor and burst on tap | Home, Summer Edition |
| `[data-tilt]` | Product cards tilt toward the cursor; spinnable cards flip to show the back | Everywhere |

Everything pauses off-screen and respects reduced-motion settings (no auto-spin, no petals).

**Adding a spinnable product:** add `spin: { front, back }` (studio image names) to the colourway in
`src/data/products.ts`, add the names to `scripts/make-cutouts.py`, then run
`SRC=/path/to/originals python3 scripts/make-cutouts.py`.

**True 360°:** the viewer currently turns between real front and back photos. For a full turntable spin,
shoot 24–36 frames per garment on a turntable against white. The viewer can be extended to step through those frames.

## Claude Artifact preview

`npx tsx scripts/build-artifact-preview.ts` builds `preview/`: a single-page version of the site (same data, photos, design, bag and checkout) for sharing as a Claude Artifact. Published at https://claude.ai/artifact/31s138RDJjcoCD7RkVLaEk. Its top bar says payments aren't connected yet.

## Where things live

```
src/data/site.ts        Business facts: email, Instagram, promo code, policies, store URL, optional hero video
src/data/products.ts    All products: price, stock, sizes, colourways, images
src/data/catalog.ts     What the bag and checkout are allowed to sell (built from products.ts)
src/interactive/cart.ts Bag, size picker and checkout
src/data/faq.ts         FAQ (restates the published policy only)
src/components/         Header, Hero, Lookbook, ShopGrid, ProductDetail, ProductCard, ...
src/app/                Routes: /, /shop, /shop/[slug], /story, /shipping-returns, sitemap, robots
scripts/process-images.mjs  Turns original photos into responsive WebP files in public/images
docs/                   Creative direction and Higgsfield asset brief
```

### Updating products

Products are hand-maintained in `src/data/products.ts`. To change price or stock, edit the entry and redeploy.
A product can be bought when it has a price, at least one size, and is in stock or on pre-order.

### Adding images

1. Put the originals in a folder, named starting with an ID (for example `abc12345.jpg`).
2. Add `"my-image-name": ["abc12345", "photo" | "studio"]` to `MAP` in `scripts/process-images.mjs`.
3. Run `SRC=/path/to/folder npm run images`, then reference `"my-image-name"` in the data files.

## What's real and what's a placeholder

Everything shown was taken from the live store on **15 Nov 2026**: products, prices, stock, sizes, colours,
descriptions, the founder's About text, the shipping and returns policy, the email, Instagram and the promo code.
No reviews, awards, statistics or history were invented.

Clearly marked placeholders, shown on the page with a pink rule, still need Peak Side's input:

- **Winter Drop sizes**: S–2XL is assumed (matching the rest of the range) until Peak Side confirms
- **Payments**: a merchant account (Shopify, Stripe or PayPal) so checkout can take money
- **Shipping rates** without the free-shipping code
- Fabric composition, weight and care, for every product
- A measured size chart
- Founding year, home region and how the pieces are made (Story page)

See `docs/CREATIVE-DIRECTION.md` for the full launch checklist.
