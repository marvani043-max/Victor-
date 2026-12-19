# Top Notch Details: website concept by Marvani

A one-page site for **Top Notch Details**, a mobile car detailing business serving Reno, Sparks and the surrounding areas in Nevada.

- Preview (Claude artifact): see the link in the session that built it
- Files: `index.html` (the whole site: HTML, CSS and JS) and `images/`

## Where the content came from

Everything factual on the page comes from the business's Google Business profile (the Maps link the client supplied, December 2026):

| Item | Value |
| --- | --- |
| Category | Car detailing service (mobile, at the customer's home) |
| Phone | (775) 400-3388 |
| Hours | Every day, 9 AM–5 PM |
| Area | Reno, Sparks and surrounding areas |
| Vehicles | Car, truck, SUV, motorcycle, boat, plane (from the profile description) |
| Services | Auto detailing, full body wash, wheel washing, interior vacuuming, car waxing, headlight polishing (the service tags on reviews) |
| Rating | 5.0 from 5 Google reviews; all 5 are quoted word for word |
| Photos | 10 owner-uploaded job photos (Google shows only these without sign-in; the profile has 82) |

Nothing was invented: no prices, years in business, certifications, guarantees or statistics. Reviewer names are shortened to first name and last initial.

## Design decisions

- **Look:** graphite and white bands with one red accent, taken from the cars in the photos (wet garage floors, Ferrari and Lexus red). One red band marks the booking steps.
- **Type:** Archivo, with expanded headings that suggest automotive badging and normal width for body text.
- **Hero:** the Lamborghini Urus garage shot, with an interior photo inset, so the first screen shows both outside and inside work. The headline ("The detail shop comes to your driveway.") leads with the business's real advantage: it's mobile.
- **Photography:** only the business's own photos. A bystander was cropped out of the Urus photo; no stock photos and no AI images.
- **Wordmark:** a placeholder mark (a red badge with a notch) until the business supplies a logo.

## Features

- Sticky header with active-section highlighting; full-screen menu on phones
- Services list where hovering a service swaps the photo; each service has an **Add to quote** toggle that is linked to the form
- Swipeable photo gallery (scroll-snap, previous/next buttons, arrow keys, position counter) with a full-screen viewer
- All 5 Google reviews, with links to read them on Google and to leave a review
- Live open/closed status in Reno time
- **Quote builder**: name, vehicle, type, services, location, timing and notes become a ready-to-send text message shown as a live preview. **Open in Messages** opens the phone's messaging app with the text filled in (`sms:` link); **Copy message** is the fallback. Nothing is sent from the page itself, and the page never says a message was sent.
- Phone action bar fixed to the bottom of the screen on mobile (Call / Text a quote)
- Form validation with inline errors; typed values survive a page reload in the artifact viewer
- Light and dark themes; respects reduced-motion settings; keyboard and screen-reader friendly

## Technology

Plain HTML, CSS and JavaScript in one file, with no framework and no build step. A one-page local-service site doesn't need React or Next.js, and this keeps it fast and easy to host anywhere. The only external request is Google Fonts. Images are WebP at two sizes (720 and 1400 px wide) with `srcset`, the hero is preloaded, and everything below it lazy-loads.

## SEO

- Title, meta description, Open Graph and Twitter tags
- `AutoWash` (LocalBusiness) structured data: phone, hours, Reno/Sparks service area, services
- One H1 with a logical H2/H3 structure; descriptive alt text on every photo
- Local keywords (mobile car detailing, Reno, Sparks) in the headings and copy

**Before launch:** remove `<meta name="robots" content="noindex">` and the black "Website concept by Marvani" bar at the top, add a `<link rel="canonical">` and an absolute `og:image` URL once the domain is known, then submit the domain to Google Search Console and add it as the website on the Google Business profile (the profile currently has no website).

## Still needed from the business

1. Approval to use their Google photos, and the originals at full resolution
2. Logo (the current mark is a placeholder)
3. Prices or starting prices per service, if they want them shown
4. Their two Google videos (a 16-second truck clean-out and a 4-second Lexus interior); Google serves them from a host this environment can't reach. The truck video would make a strong before/after.
5. Email address and social accounts, if any
6. Whether they bring their own water and power (a common customer question, left out because it isn't known)
7. Domain name and hosting choice

## Asset prompts (not generated)

No Higgsfield or other generation tool was available in this session, so no AI images or videos were made. If the client wants a hero video, these prompts fit the brand. Use them only alongside the real job photos, never in place of them:

1. *Hero loop, 8–10 s, 16:9 and 9:16:* "Slow-motion close-up of thick white foam sliding down the side of a dark satin-olive SUV in a home garage, garage door open to pine trees and bright high-desert daylight, water beading on the panels, wet concrete floor reflections, handheld cinematic feel, natural light, no people's faces, no logos."
2. *Interior detail, 6 s:* "Macro shot of a vacuum nozzle pulling pet hair out of dark truck carpet in one clean stroke, soft daylight through the open door, shallow depth of field, satisfying before-to-after reveal."
3. *Headlight polishing, 6 s:* "A yellowed, cloudy car headlight lens being polished clear with a small orbital pad, the clarity spreading across the lens, studio-like daylight, close-up."

Export as MP4 (H.264) under 3 MB with a poster image, muted autoplay and loop. Show the poster image instead of the video for visitors who have reduced motion turned on.

## Running and deploying

- **Preview locally:** open `index.html` in a browser, or run `npx serve top-notch-details` from the repository root.
- **Deploy:** upload `index.html` and the `images/` folder to any static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages). There's nothing to build.
- **Republish the Claude artifact:** publish `index.html` and `images/*.webp` (and `images/og-image.jpg`) to the same artifact.
