# Top Notch Details: website concept by Marvani (v2)

A one-page site for **Top Notch Details**, a mobile car detailing business serving Reno, Sparks and the surrounding areas in Nevada. Version 2 is a full redesign. It answers feedback on v1 (unbalanced colour, too little interactivity, not polished enough) and follows the *Marvani Ultimate Website Creation System 2.0* brief. A later round of feedback made it **cars only** (no trucks, SUVs, bikes, boats or planes), changed the headline to "The detail shop comes to wherever you need." (no red underline), shortened the page and replaced the picture cards in the quote builder with plain dropdowns.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | Page markup, SEO tags and structured data |
| `css/site.css` | All styles: layout, responsive rules, reduced-motion handling |
| `js/site.js` | Page interactions: hero slider, motion, carousel, services, quote builder, lightbox |
| `js/viewer.js` | 360° 3D car viewer (three.js, loaded only when the visitor gets near it) |
| `models/car.glb`, `models/car-shadow.png` | 3D car model (meshopt-compressed) and its soft floor shadow |
| `models/car.txt` | The same model as base64 text, which the page actually loads, because the Claude artifact host doesn't serve `.glb` files. After changing the model, rebuild it with `base64 -w0 models/car.glb > models/car.txt` and update `MODEL_TXT_BYTES` in `js/viewer.js`. |
| `images/` | The business's own photos as WebP, at 720 and 1400 px plus wide hero crops |

## Where the content came from

Every fact on the page comes from the business's Google Business profile (the Maps link the client supplied, December 2026): phone (775) 400-3388, open every day 9 AM–5 PM, the Reno/Sparks service area, the service tags, the 5.0 rating and all five reviews, quoted word for word. The photos are the 10 owner-uploaded job photos Google shows without sign-in (the profile has 82).

Nothing was invented: no prices, years in business, team size, guarantees, awards or statistics. The owner's first name appears only inside a customer's quoted review.

## Design decisions

- **Colour balance.** Dark graphite carries the page (hero, luxury, 360°, services, booking, footer). Two warm stone bands (everyday cars plus reviews, and the FAQ) break it up so it never feels like one long black page. Red (#e5322d) appears only on calls to action, small markers and progress, never as a background block.
- **Type.** Archivo at 125% width for headings, with an automotive-badge feel, and normal width for reading text.
- **Cars only, in two parts.** The client asked for nothing that isn't a car, so the page has *Luxury & exotic* (a horizontal showcase of the Urus, Ferrari F8 and Porsche 911) and *Everyday cars* (the Lexus outside/inside switch plus Acura and Subaru photos). Each part has its own review quote, matching services and a quote button. The truck photos are no longer used. The Google profile itself also lists trucks, SUVs, motorcycles, boats and planes; the site leaves them out at the client's request. Four of the five Google reviews are shown word for word; the fifth is about a truck, so it is left out (it is still on Google, and the 5.0 from 5 reviews figure is unchanged).
- **360° view.** No customer car was photographed from every angle, so the 360° view uses a real-time 3D model instead of generated images. It is labelled on the page as an illustration, not a customer's car, and the before/after finish is labelled as a simulation. Maker badges on the model are hidden.
- **Photography.** Only the business's own photos: no stock photos and no AI images.
- **Wordmark.** A placeholder mark (a red badge with a notch) until the business supplies a logo.

## Features

Completed and tested:

- **Hero:** full-screen slider with the four best cars (Urus, Ferrari, Porsche, Lexus), slow zoom, progress bars that double as controls, mouse parallax, and the headline "The detail shop comes to wherever you need." On phones the photo sits above the headline so the car is visible.
- **Motion layer (GSAP + ScrollTrigger):** curtain intro, scroll-speed marquee, headings that rise word by word, image wipe reveals and a star fill.
- **Luxury showcase:** pinned horizontal scroll with image parallax on desktop; native swipe with snap on phones.
- **360° viewer:** drag to spin (arrow keys also work), auto-spin with a pause button, zoom in/out and reset, and six paint colours. A finish slider fades from dusty and dull to washed and waxed, and plays once on its own when the viewer first comes into view. Four hotspots (paint, wheels, headlights, interior) follow the car as it turns, hide when facing away, fly the camera to that area and open a card with an **Add to quote** button.
- **Everyday cars:** outside/inside switch with a wipe transition. Every photo on the site opens in a full-screen viewer with arrow keys, swipe and a counter.
- **Reviews:** all five in a draggable carousel with buttons and a progress bar, plus links to read and write reviews on Google.
- **Services:** expandable rows; on desktop a photo follows the cursor. Every **Add to quote** button on the page (services and 360° hotspots) feeds one shared quote, and a floating "Finish quote" pill shows the count.
- **Quote builder:** four steps (the car as simple dropdowns in the order colour, make, year, then a model box, with no pictures; services; name, time and place; review). The make list holds car brands only, plus Other; years run from next year back to 1960, plus Older with validation, a progress bar and a live text-message preview on a phone mockup. **Open in Messages** opens the visitor's messaging app with the text filled in (`sms:` link); **Copy message** is the fallback. Nothing is sent from the page, and the page never claims a message was sent. Progress survives a reload in the Claude artifact viewer.
- Live open/closed status in Reno time, FAQ accordion, sticky header with active-section highlight, full-screen mobile menu, Call / Get a quote bar on phones, cursor labels and magnetic buttons on desktop.
- **Accessibility and resilience:** keyboard access for every control, visible focus, ARIA states on tabs, accordions, radios and toggles. Reduced-motion settings switch off the motion layer and auto-play. If GSAP fails to load, every section still shows (the luxury row becomes a normal sideways scroller). If WebGL or the 3D files are unavailable, the viewer shows a real photo instead.

Tested in Chromium with Playwright at 1440 × 900, at 720 px (artifact side panel), at 390 × 844 (phone, touch) and in dark mode, plus reduced motion and GSAP blocked. No horizontal scrolling and no script errors. All the controls above were clicked through. Not tested: Safari/iOS and Firefox, real phones, and the `sms:` link opening a real messaging app.

## Technology

Plain HTML, CSS and JavaScript with no build step. Libraries load from public CDNs:

- **GSAP 3.12.5 + ScrollTrigger** (cdnjs) for scroll and timeline animation
- **three.js r147** (jsDelivr) with GLTFLoader, OrbitControls, RoomEnvironment and the meshopt decoder for the 3D viewer. It loads only when the visitor scrolls near the viewer, so the first screen stays fast. The model download is 3.2 MB as base64 text (about 1.8 MB gzipped). On a normal host, loading `car.glb` directly saves about a third.
- Google Fonts (Archivo)

A one-page local-service site doesn't need React or Next.js. The site stays easy to host anywhere and quick to load: the hero image is preloaded, other slides load on demand, and everything below the fold lazy-loads.

## SEO

- Title, meta description, Open Graph and Twitter tags
- `AutoWash` (LocalBusiness) structured data: phone, hours, Reno/Sparks area, services, Maps link
- One H1 with a logical H2/H3 structure, descriptive alt text on every photo, and local keywords in headings and copy

## Assets

- **Used:** 10 job photos from the Google profile, and the 3D model "Ferrari 458 Italia" by vicent091036 on Sketchfab (https://sketchfab.com/models/57bf6cc56931426e87494f554df1dab6), as distributed with the three.js examples and credited in the footer.
- **Model licence still to confirm:** check the licence on the Sketchfab page before launch. For a commercial site it is safer to buy or commission a generic (unbranded) car model. To swap it, replace `models/car.glb` and rebuild `car.txt`; the viewer uses the node names `body`, `glass`, `trim`, `rim_*`, `wheel_fl`/`wheel_fr`, `lights` and `steering_wheel` for materials and hotspots.
- **Not generated:** no image or video generation tool (Higgsfield or similar) was available, so there are no AI visuals. The prompts from v1 still apply if the client wants a hero video later.

## Still needed from the business

1. Approval to use their Google photos, and the originals at full resolution (plus more of the 82, especially before/after pairs)
2. Logo
3. Prices or starting prices, if they want them shown
4. Their two Google videos (a Lexus interior clip is the one that fits a cars-only site). Google serves them from a host this environment couldn't reach.
5. Email and social accounts, if any
6. Domain name and hosting

## Before launch

- Remove `<meta name="robots" content="noindex">` and the "Website concept by Marvani · preview" label in the hero
- Add `<link rel="canonical">` and an absolute `og:image` URL once the domain is known
- Confirm the 3D model licence, or replace the model
- Optionally self-host GSAP and three.js instead of using the CDNs
- Submit the domain to Google Search Console and add it as the website on the Google Business profile (it currently has none)
- Test on iPhone Safari and a real Android phone

## Running and deploying

- **Preview locally:** run `npx serve top-notch-details` from the repository root and open the printed address. Opening the file directly won't load the 3D model, because browsers block `file://` fetches.
- **Deploy:** upload the whole `top-notch-details/` folder (`index.html`, `css/`, `js/`, `models/`, `images/`) to any static host such as Netlify, Vercel, Cloudflare Pages or GitHub Pages. There's nothing to build.
