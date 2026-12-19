# Crush Nutrition Reno: website concept

A concept site for Crush Nutrition in South Reno: protein shakes, energy teas, protein teas, protein coffee and protein treats. It's plain HTML, CSS and JS with no build step. Open `index.html` to view it.

Every page shows "A website concept by Marvani" and is set to `noindex` until the shop approves it.

The site is for browsing and learning only. It has no ordering or checkout.

## What's on the page

- **Hero.** "More protein. Fewer calories." over a lineup of real Crush drinks.
- **Body and brain.** What the protein, vitamins, fiber, caffeine, B vitamins and electrolytes on the menu do for you.
- **Find a drink for your goal.** Nine goals: energy, muscle, staying full, gut health, hydration, immune support, skin and joints, kids, and something sweet. Each goal shows what to order, what to add and why it helps.
- **Know what's in your cup.** Two charts: protein per 100 calories and caffeine per drink. There's also a calculator that shows how much protein someone needs a day.
- **Menu.** Shakes, energy teas, protein teas, coffee, treats and snacks, and immunity drinks, with sizes, nutrition, add-ons and combos. Tap any drink for its details.
- **Visit and FAQ.** The storefront photo, the Google rating, review themes, directions and common questions.

## Where the content came from

- **Menu, prices, nutrition and ingredients:** Crush's Instagram menu-board stories.
- **Rating, review themes, price range, accessibility and storefront photo:** the Google Maps listing for "Crush Nutrition Reno" (4.9 stars, 86 reviews).
- **Health explanations:** general, widely accepted guidance with sources named on the page:
  - FDA (caffeine and sodium)
  - National Academies and the International Society of Sports Nutrition (protein)
  - Dietary Guidelines for Americans (fiber)
  - American Academy of Pediatrics (caffeine for kids)
- **Drink and treat photos** (`images/drinks/`): cut from the menu boards by `tools/cut-photos.py`. The script upscales them 4x with the EDSR model and removes the board background.
- **Logo** (`images/logo.png`): cut from the storefront sign by `tools/logo.py`.

No testimonials, numbers or business facts were made up.

## Needed from the shop before launch

- [ ] Original drink photos and the logo file. The current ones come from phone screenshots, so they can only be so sharp.
- [ ] Street address, phone number and weekly hours. Google showed only "Opens 8 AM Sat".
- [ ] Instagram handle and any other social links.
- [ ] Permission to use the storefront photo, which comes from Google Maps.
- [ ] Current prices. The menu story was dated Feb 5.
- [ ] What "contains peanuts $.75" on the shake board means. The site just shows "Contains peanuts".
- [ ] Sign-off on the health wording in the goals and body-and-brain sections.
- [ ] A domain. On approval, remove the concept bar, the footer notice and `noindex`.
