# BUM Energy: Marvani concept site

A one-page concept website for BUM Energy (RAW Nutrition), built by Marvani as a pitch.
It is **not** the official site. A concept bar at the top, the footer and `noindex` all say so.
Remove them only after the brand approves the site.

- `index.html`: the whole site in one file (HTML, CSS and vanilla JS, about 52 KB). Open it in a browser.
- `build-artifact.mjs`: writes the content-only version used for the Claude Artifact preview.
  Run `node build-artifact.mjs <out-file>`, then publish that file to the same artifact URL.

## Why the brand needs its own site

Instagram (192K followers) currently links to a product page on getrawnutrition.com. BUM Energy has no
home of its own that shows the flavor range, explains Cognizin or helps people find a store.

## Visual direction

- **Idea:** the can wrap. Cream stock, a heavy slanted wordmark and stepped colour bands that change with each flavor.
- **Colour:** cream `#F3EBDC`, ink `#141210`, BUM orange `#F05A28`, plus three shades per flavor taken from the cans.
- **Type:** Archivo (Google Fonts). Display is 900 italic at about 66% width; text is 400/700 at normal width.
- **Signature details:** skewed buttons that echo the italic wordmark, stair-step section edges, and a formula panel styled like a nutrition label.
- **Dark mode:** follows the system theme. The cans and the label panel stay physical objects.

## What's on the page

| Section | What it does |
| --- | --- |
| Hero | Drawn can that cycles through 14 flavors, with stepped bands in the flavor's colours. Arrows, swatches, arrow keys and auto-play (it pauses on hover, when hidden and when it scrolls out of view, and is off for reduced motion). Click the can for details. |
| Flavors | Shelf of 14 cans with filters (Soda shop, Fruit & ice, Lemonade & tea, Signature). Each can opens a detail dialog with previous/next buttons and arrow-key navigation. |
| Formula | Copy on caffeine and Cognizin, a caffeine meter against the FDA's 400mg/day reference, and a label-style facts panel. |
| Pouches | Citrus, Wintergreen and Peppermint tins, with a stock link. |
| Where to buy | RAW Nutrition, Walmart, Kroger, GNC, The Vitamin Shoppe and Amazon. Each links to the store's BUM page or search results. |
| Community | Instagram and Threads links. |
| FAQ | Six answers, all sourced. |
| Footer | Closing call to action, links, the FDA disclaimer and the concept/trademark notice. |

All links work. The site has no forms, because there is no backend. Every buy action hands off to the real store.

## Sources for every product claim

The client's Instagram bio and posts, the cans in Google Shopping results, the RAW Nutrition product page and retailer listings
(Walmart, GNC, The Vitamin Shoppe, Sam's Club, Stop & Shop). Flavor notes are short and follow from each flavor's name.
They were not supplied by the brand and need its approval.

## Still needed from the brand

- Product photography or 3D renders. The cans on this page are drawn in SVG as stand-ins.
- Approved flavor descriptions, and whether to list the flavors retailers show that aren't here yet
  (Orange Sunrise, Citrus Burst, Peach Mango, Blueberry Lemonade, Razzberry Rage, Champion Mentality).
- A link for each flavor (all buttons go to the one RAW product page today).
- A store-locator feed, if they want "Find Us" to search by ZIP.
- A link to the BUM CHAT channel.
- Confirmation that "per pouch" applies to the 30mg / 125mg tin figures.

## Assets to generate (Higgsfield was not available in this session)

None of these exist yet. These are prompts for when there's access.

1. **Hero loop (6–8 s, 1920×1080 and 1080×1350, muted):** "Slow macro orbit around a single sleek 12oz cream-coloured
   energy drink can, beaded with cold condensation, on a warm cream seamless backdrop. Hard key light from the upper left,
   soft orange rim light. The camera arcs 40 degrees and settles. No text, no hands, photoreal, shallow depth of field."
   Use real product art on the can. Serve as WebM/MP4 under 3 MB with a poster image, and skip it for reduced motion.
2. **Flavor pours (one per flavor, 4 s):** "A cream-coloured can tilts and pours over clear ice in a tall glass. The liquid
   colour matches [flavor]. Studio backdrop in the flavor's colour, slow motion, crisp bubbles."
3. **Lifestyle stills (3):** a gym at dawn with a can on a bench beside chalk; a desk at 3pm with a can and a laptop;
   a gym bag on a car seat. Natural light, no visible faces unless the brand supplies talent releases.

## Deploying

It's a static file, so it runs on any host (Netlify, Vercel, Cloudflare Pages or S3). Before a public launch:
remove the concept bar, the concept paragraph in the footer and `<meta name="robots" content="noindex, nofollow">`,
and add a canonical URL. Do this only once the brand has signed off.
