# Colour plan (24 Dec 2026)

**Status: shown to the user, waiting for approval. No app code has changed.** Replaces the first Mirror palette, which the user rejected: colours "scattered over all the places" and confusing. They were right: the first preview used more than 40 colour values, and marigold did five jobs (button, wallet, chair light, menu tab, stamp).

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

## The nine colours
| Name | Hex | Only job |
|---|---|---|
| White | #FFFFFF | cards |
| Paper | #F6F6F4 | background of every screen |
| Light grey | #EAE9E6 | second buttons, lines, photo circles |
| Mid grey | #8F8B85 | off, free, earlier days |
| Dark grey | #66625D | small helping words |
| Black | #1D1B19 | words, money, and whatever is chosen or busy |
| **Marigold** | #EE9C00 | the one thing to tap next |
| Green | #23733F | good news: paid, on time, growth |
| Red | #BD1426 | a problem to look at |

The black is softened and the background is off-white, which is easier on the eye over a long day than pure black on pure white.

## Rules
1. **One marigold button per screen, or none.** On the staff tabs it is always the + in the menu bar; on the steps of a visit it is the main button.
2. **Chosen = black.** Tabs, chips, payment type, today's date, a busy chair.
3. **Green and red are only words, dots and the PAID stamp,** never blocks, and always with a word beside them for colour-blind people.
4. **People are never colour-coded.** Every initial circle is the same grey.
5. **The logo keeps its own colours.** The login screen is the one brand moment: black wall, white mirror, marigold bulbs.
6. **No textures, glows, gradients or brown** on working screens (marble, walnut and lit arches are gone).

Result, average of ten working screens: 91% white and light grey, 7% black and dark grey, 2% colour (before: 81 / 12.5 / 7).

## Checks (so colours cannot scatter again)
- `source/rules.mjs`: opens all 14 screens; fails on any tenth colour or a second marigold button.
- `source/contrast.py`: 13 pairs, all pass (black on marigold 7.7:1; smallest text pair 5.0:1).
- In the app build both go into `npm run release-check`.

## For every other salon
The same nine jobs. Only marigold changes to that salon's brand colour. Greys, green and red stay. If a brand colour is itself green or red, or too close to them, use black for the main button and keep the brand colour for the logo and login.
