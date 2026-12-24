# Mirror Unisex Salon: app look (design plan, 24 Dec 2026)

**Status: shown to the user, waiting for approval. No app code has changed.** The skeleton (screens, steps, words, rules) stays as built; only the look changes. This is the first real skin for the per-salon themes (`THEMES-PLAN.md`, BUILD-SPEC 11.2).

## What the study found
Sources: their website (mirror-unisex-salon.grexa.site), Instagram @mirrorunisexsalonbbsr (12 latest posts) and the photos on both.
- The website's teal and green are its template's (Grexa), not Mirror's. The look comes from the logo and the interior instead.
- **Logo:** marigold sun with black scissors, comb and dryer; very heavy black "MiRROR" with the second R turned around like a reflection.
- **Interior:** white veined marble floor, arched mirrors edged in warm light, a round make-up mirror with bulbs on a walnut-and-gold slat wall, black chairs.
- **Sells most (from posts):** hair colour, haircuts, keratin and nanoplastia, bridal and party make-up.
- Open 9:30 am to 9 pm every day (the demo app closes on Tuesdays).

## Colours and their jobs
Nine colours, one job each: see **`COLOUR-PLAN.md`** (third version: no white background; the user picks black, walnut or sand).

**Type:** Libre Franklin (free, OFL; `@expo-google-fonts/libre-franklin`), the closest free match to the wordmark, with the ₹ sign. 900 for titles and money, 400 to 700 for the rest.

## What makes it theirs
1. **Login and opening:** a round mirror with marigold bulbs. The bulbs come on, then the second R in the logo turns around.
2. **Mirror shapes, no colour:** the earnings ring is their round mirror with 12 dots (one lights up per paid customer); chairs and staff photos are their arched mirrors (filled = busy, outlined = free). Drawn in code, any number of chairs, no credits.
3. **Marigold** is the main button everywhere, and heavy letters close to their logo.

## Build steps (after approval)
1. Theme maker + move the ~270 hard-coded colours into it (BUILD-SPEC 11.2), with `mirror` as the first skin; the brown look stays as the default.
2. Font, round mirror, arches, PAID stamp and opening as components that read the theme.
3. Customer history and walk-in card (BUILD-SPEC 4.20), including saving the price paid on every bill.
4. Mirror's `salon-details.json`: prices, hours (open 7 days), chairs.
5. Tests, release check with contrast per skin, screenshots of every screen, `security-audit`, code map refresh.
6. Live sync before any real use (locked rule).

## Ask the owner
Their yes to use the logo and the original logo file; number of chairs; full price list (add-on prices, minutes and due-back days in the preview are samples); hours.

## Rights
The preview files carry Mirror's logo (traced from their website), so they stay in the git-ignored `private/` folder. `source/` rebuilds them: `trace.py` + `trace.cjs` need the logo picture, then `python3 build.py`. Customers, staff and earnings in the preview are invented; the main service prices are the ones Mirror publishes.
