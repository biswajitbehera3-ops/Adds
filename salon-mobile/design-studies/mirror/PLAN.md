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
| Token | Hex | Job | From |
|---|---|---|---|
| marble | #F4F4F3 + vein image | every background | floor |
| card | #FFFFFF | cards | walls |
| ink | #12100E | words, money, menu bar, selected state | logo, chairs |
| sun | #EE9C00 | the one main action per screen, light | logo sun |
| walnut | #4A3226 | login wall | slat wall |
| leaf | #2A683D on #E3F0E6 | good news only | leaf wall |
| red | #BD1426 on #FBE7E8 | problems only | logo tagline |
| grey text / links | #5B5650 / #855000 | secondary text / links | |

Rule: marigold never carries white text and is never used as a text colour on white (about 2.2:1). Ink on marigold is 8.5:1. `source/contrast.py` checks every pair (all pass).

**Type:** Libre Franklin (free, OFL; `@expo-google-fonts/libre-franklin`), the closest free match to the wordmark, with the ₹ sign. 900 for titles and money, 400 to 700 for the rest.

## Three ideas that make it theirs
1. **The bulb mirror:** login, check-in selfie, and the staff earnings ring. One bulb lights per paid customer (12 bulbs; after 12 all stay lit).
2. **The lit arches:** each chair is an arched mirror, lit when busy, dark when free. Staff photos sit in the same arch. Drawn in code, so it fits any number of chairs and costs no credits.
3. **The turned R:** in the opening, the bulbs come on, then the second R turns around. The PAID stamp is the logo's sun.

## Build steps (after approval)
1. Theme maker + move the ~270 hard-coded colours into it (BUILD-SPEC 11.2), with `mirror` as the first skin; the brown look stays as the default.
2. Font, marble image, bulb mirror, arches, sun stamp and opening as components that read the theme.
3. Customer history and walk-in card (BUILD-SPEC 4.20), including saving the price paid on every bill.
4. Mirror's `salon-details.json`: prices, hours (open 7 days), chairs.
5. Tests, release check with contrast per skin, screenshots of every screen, `security-audit`, code map refresh.
6. Live sync before any real use (locked rule).

## Ask the owner
Their yes to use the logo and the original logo file; number of chairs; full price list (add-on prices, minutes and due-back days in the preview are samples); hours.

## Rights
The preview files carry Mirror's logo (traced from their website), so they stay in the git-ignored `private/` folder. `source/` rebuilds them: `trace.py` + `trace.cjs` need the logo picture, then `python3 build.py`. Customers, staff and earnings in the preview are invented; the main service prices are the ones Mirror publishes.
