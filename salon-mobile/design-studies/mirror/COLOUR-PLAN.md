# Colour plan (24 Dec 2026)

**Status: Ember chosen by the user (24 Dec), then sent back because it did not match the original closely enough. The look to build is now in `BUILD-PLAN.md`; this file keeps the research and the history.** No app code has changed.

**How it got here:** version 1 was rejected because colours were "scattered over all the places" (more than 40 colour values, marigold doing five jobs). Version 2 gave nine flat colours one job each, on white; the user did not like the white. Version 3 had three dark backgrounds. Version 4 (one flat marigold panel) was dropped before it was sent: the user does not want "cheap quality colour levels" and asked for richer colour combinations, like Panze's work. Version 5 follows that.

## What good apps do
**Rules**
- [Apple](https://developer.apple.com/design/human-interface-guidelines/color): "Avoid using the same color to mean different things." Keep a limited palette that goes with the logo. Never rely on colour alone.
- [Google Material](https://m3.material.io/styles/color/roles): colours are roles, not decoration. The primary colour is for the most important action; backgrounds are neutral; red is only for errors.
- [Nielsen Norman Group](https://www.nngroup.com/articles/color-enhance-design/): about 60% main neutral, 30% second neutral, 10% accent, with the accent kept for the main button. Limit the palette and use each colour the same way everywhere.

**Real apps**, measured on their store pictures (`source/measure.py`; small pictures, so approximate)
| App | What it does | Colour on screen |
|---|---|---:|
| Square (payments, closest to ours) | white, black words, black main button; green and red only for up and down | 0 to 1% |
| Uber | white, black main button; colour only in the map and pictures | 0% on the time screen |
| Bumble (a yellow brand, like Mirror) | white and grey screens, black main button, yellow for the chosen answer | 13% on the filter list |
| Our first Mirror preview | marigold, black, brown and beige blocks | 1.5 to 12%, login 31% |

## What Panze's work showed (24 Dec)
Panze is a mobile app design studio on Dribbble. The closest match is the **Kelly** app by Mahmudul Hasan Manik: [one](https://dribbble.com/shots/27892584-Kelly-Oil-Gas-Heavy-Industry-Mobile-App), [two](https://dribbble.com/shots/27930911-Kelly-Oil-Gas-Heavy-Industry-Mobile-App-UI-UX-Design). Ideas only: no picture, icon or drawing of theirs is in our files.
- one glowing colour mood behind every screen, never a flat colour
- big thin numbers with small words
- one rich card for the main thing, one gold card next to it
- charts made of small dots, today bright and earlier days dim
- frosted glass for the rest

Earlier references: Zarela, Royal Cut, Kites Design, Nixtio and Taqwah on Dribbble. **Pinterest:** its robots.txt asks unlisted automated visitors to stay out, so no further automated visits. If the user likes a pin, they send a screenshot.

## The rule: three materials, three jobs
| Material | Only job | Per screen |
|---|---|---|
| **Rich colour card** | the main thing on this screen | at most one |
| **Gold** | the one thing to tap next | at most one |
| **Glass** | everything else, quiet | any number |

- **Cream** (#FFF4E6): words, money, and whatever is chosen (filled cream with dark words). There is no pure white.
- **Green #93EBB1 and red #FFB1A2:** only a small dot or arrow, always with a word beside it.
- The background glows but never carries meaning.
- People are never colour-coded.

## Three colour sets
| | Ember (recommended) | Emerald | Burgundy |
|---|---|---|---|
| **From Mirror** | red, marigold and black in their logo | the leaf wall in their salon | the hair colour in their photos |
| Rich card | #CC2B10 → #A81A0D → #560C08 → #1D0605 | #0C764E → #095A3C → #07392A → #03130E | #BE2257 → #8F1645 → #4C0C2C → #1A0511 |
| Gold | #FFD07A → #F6A31C → #E08300 | #FFE08A → #F3B52B → #D48F06 | #FFDDBB → #F8B584 → #E08F5E |
| Background | #150A05 → #6A2D13 → #1E0D07 | #05110C → #17442F → #071812 | #150610 → #62213F → #1D0916 |

- **Watch out in Ember:** the main card is red, so a problem must never be shown by red alone. That is why problems are a small dot with words.
- A fine grain sits over the background so the glow has no visible stripes.
- To check on a real phone: a dark screen in bright daylight at the front desk.
- The small MiRROR wordmark has cream letters: ask the owner to approve that version. The full logo keeps its own colours on the lit round mirror.

## Checks
- `source/contrast.mjs` + `contrast.py`: open 20 views of the 13 screens in each colour set and measure every text against the real pixels behind it, glow and glass included. 1,638 texts, none below the limit (lowest small text 4.8:1, limit 4.5:1). They also fail on a second rich card, a second gold item, or sideways scroll.
- `source/flow.mjs`: taps through two full visits and the owner screens. Totals are right (1,750 → 2,150 → 3,800), no errors, no sideways scroll at 390, 820 and 1024 wide.
- In the app build these go into `npm run release-check`.

## For every other salon
The same three materials. Only the colour set changes: a rich card made from the salon's main colour, gold (or a warm partner colour) for the next tap, and a dark glow of the same family behind.
