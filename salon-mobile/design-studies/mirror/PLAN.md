# Mirror Unisex Salon: app look (design plan, 24 Dec 2026)

**Status: Ember chosen; the exact look and build order are in `BUILD-PLAN.md`, waiting for the user's yes. No app code has changed.** The skeleton (screens, steps, words, rules) stays as built; only the look changes. This is the first real skin for the per-salon themes (`THEMES-PLAN.md`, BUILD-SPEC 11.2).

## What the study found
Sources: their website (mirror-unisex-salon.grexa.site), Instagram @mirrorunisexsalonbbsr (12 latest posts) and the photos on both.
- The website's teal and green are its template's (Grexa), not Mirror's. The look comes from the logo and the interior instead.
- **Logo:** marigold sun with black scissors, comb and dryer; very heavy black "MiRROR" with the second R turned around like a reflection.
- **Interior:** white veined marble floor, arched mirrors edged in warm light, a round make-up mirror with bulbs on a walnut-and-gold slat wall, black chairs.
- **Sells most (from posts):** hair colour, haircuts, keratin and nanoplastia, bridal and party make-up.
- Open 9:30 am to 9 pm every day (the demo app closes on Tuesdays).

## Colours and their jobs
Three materials with one job each, in three colour sets (Ember, Emerald, Burgundy): see **`COLOUR-PLAN.md`** (fifth version, inspired by Panze's Kelly app; the user picks the set).

**Type:** Figtree (free, OFL; `@expo-google-fonts/figtree`), with the ₹ sign. Light (300) and large for money and titles, 400 to 600 for the rest. No Hindi fonts.

## What makes it theirs
1. **Login and opening:** their round bulb mirror on the slat wall, drawn in code. The bulbs come on one by one, then the second R in the logo turns around.
2. **Bulbs count customers:** the ring on the staff home lights one bulb per paid customer.
3. **Lit arch mirrors:** the check-in selfie and the staff photos sit inside their arches.
4. **Live floor:** the app's own 3D salon and people (`assets/live/`), with no frame: it fades into the glow. No new pictures and no credits.

## Build steps (after approval)
1. Theme maker + move the ~270 hard-coded colours into it (BUILD-SPEC 11.2), with `mirror` as the first skin and three components: `Rich`, `Gold` and `Glass`; the brown look stays as the default.
2. Background glow (one pre-drawn picture per colour set, so scrolling stays smooth), font, round mirror, arches, dot chart, PAID stamp and opening as components that read the theme. On cheaper Android phones, plain see-through cards instead of live blur: test the speed on one.
3. Customer history and walk-in card (BUILD-SPEC 4.20), including saving the price paid on every bill.
4. Mirror's `salon-details.json`: prices, hours (open 7 days), chairs.
5. Tests, release check with contrast per skin, screenshots of every screen, `security-audit`, code map refresh.
6. Live sync before any real use (locked rule).

## Ask the owner
Their yes to use the logo and the original logo file; number of chairs; full price list (add-on prices, minutes and due-back days in the preview are samples); hours.

## Rights
The preview files carry Mirror's logo (traced from their website), so they stay in the git-ignored `private/` folder. `source/` rebuilds them: `trace.py` + `trace.cjs` need the logo picture, then `python3 build.py`. `neha.webp` is a crop of our own `assets/live/walk-neha.png`. Customers, staff and earnings in the preview are invented; the main service prices are the ones Mirror publishes. Picture 4 in `private/` shows other designers' work with credit, for the user only: never commit or publish it.
