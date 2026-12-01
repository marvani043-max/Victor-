# Rise: concept storefront by Marvani

A one-page store for **Rise** (Instagram [@risebrand.shop](https://www.instagram.com/risebrand.shop/)).
Every piece is shown on its own and sold on its own at **$60**. Shoppers buy here: nothing links to
risebrand.shop, and the bag and checkout run on this page.

Live preview (Claude Artifact): https://claude.ai/artifact/6UH8yrYyHVxhK674dPp3Aj

It is a pitch. A thin bar at the top says so, the page is set to `noindex`, and checkout takes no payment.

## Build

```bash
node rise/build.mjs        # writes rise/dist/index.html + rise/dist/images/
```

No dependencies. `dist/` is static and can be hosted anywhere (Netlify, Vercel, Cloudflare Pages, S3).
To publish it as a Claude Artifact, publish `dist/index.html` with `images/*.webp` as its files.

## What's on the page

| Section | What it does |
| --- | --- |
| Hero | "Every piece, $60." over a flat lay of six cut-out pieces. Each piece is a button that opens it. Category buttons jump to the shop already filtered. |
| Shop | All 12 pieces, each photographed alone. Filters (Hoodies, Tees, Shorts, Pants). With a mouse, hovering a card shows quick-add sizes. |
| Product view | Large photo, size picker, quantity, details, fit note, and the piece it was shot with ("Build this fit"). Each piece has its own link: `#p-<piece>`, for example `#p-ash-fleece-pants`. |
| Build a fit | Pick any top and any bottom, see them laid together, pick sizes, add both ($120). Shuffle, plus the six pairs Rise shot together. |
| Bag + checkout | Quantities, remove, subtotal. The bag is kept in the shopper's browser (localStorage). Checkout validates contact and shipping details, then shows an order preview saying no payment was taken and nothing was sent. |
| Good to know | FAQ and the Rise Fam / Instagram block. |

Works from 360 px phones to wide desktops, in light and dark mode, and with reduced motion (animations off).

## Product photos

Rise only had flat lays (two to four pieces per photo), so each piece was cut out of the
Instagram screenshots:

1. `tools/segment.py` ran a background-removal model (BiRefNet-lite, ONNX) over each photo. The
   results are committed in `source/masks/`, so the model isn't needed again.
2. `tools/cutouts.py` splits each matte into single garments along hand-traced lines, cleans
   slivers of floor or neighbouring garments off the cut, turns each piece upright, adds a soft
   floor shadow and writes `site/images/<piece>.webp`.
3. **Retouch to disclose:** in the Ash Fleece set the hoodie lay across the pants' left hip. That
   hidden area was rebuilt by mirroring the visible fabric. Swap in a real photo when there is one.

`tools/trace_logo.py` traces the wordmark from the profile picture (about 160 px wide) into the SVG
path in `site/logo-path.txt`.

To redo the photos: `python3 rise/tools/cutouts.py` (needs Pillow + NumPy). To redo the mattes:
`python3 rise/tools/segment.py <model.onnx> rise/source/masks <photo.png>...` (needs onnxruntime).

## Still needed from Rise

- **Payments.** Connect Shopify, Stripe or PayPal. The bag already holds piece, size and quantity
  per line, ready to pass to a cart or checkout API. Until then, nothing is charged.
- **Real product photos.** Front and back of each piece, shot alone on the same concrete. The plaid
  pieces are the smallest crops (about 400 px) and look soft on high-density screens.
- **Vector logo** to replace the trace.
- **Sizes and fit.** The page offers S, M, L and XL with general fit notes. Confirm the real size
  run and add a size chart.
- **Currency, shipping and returns.** Rise prices in AUD, USD, CAD, EUR and GBP. Pick how this store
  shows prices, and supply shipping rates and a returns policy.
- **Product names.** The names here are working titles taken from what each piece looks like.
- **Not included:** the three colourblock tracksuits and the Black Friday campaign. In the
  screenshots they're too small to cut out cleanly, and the campaign shows people. Add them once
  there are proper photos.

## Higgsfield prompts (optional, if Rise wants campaign visuals)

No generated images or video are used on the page. If Rise wants a moving hero later:

- *Overhead, slow 6-second push-in on polished grey concrete in soft window light. A black cropped
  zip hoodie and black barrel-leg pants are laid flat, sleeves relaxed. Neutral colour grade, no people,
  no text.* (Use as a muted, looping hero background with the current flat lay as its still fallback.)
- *Hands lay a heather-grey fleece hoodie onto concrete and smooth it flat, top-down, 4 seconds.*

Generated product shots should not replace real photos of the actual garments.
