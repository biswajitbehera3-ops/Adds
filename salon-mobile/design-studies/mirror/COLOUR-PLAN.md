# Colour plan (24 Dec 2026)

**Status: third version, shown to the user; waiting for them to pick a background. No app code has changed.** The user did not like the white background (second version), so there are now three backgrounds without white. **Recommended: Black.** Replaces the first Mirror palette, which the user rejected: colours "scattered over all the places" and confusing. They were right: the first preview used more than 40 colour values, and marigold did five jobs (button, wallet, chair light, menu tab, stamp).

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

## The nine colours, on three backgrounds
| Only job | Black (recommended) | Walnut brown | Warm sand |
|---|---|---|---|
| background of every screen | #151311 | #26180F | #E5D8C4 |
| cards | #221F1C | #362419 | #F3E9DA |
| second buttons, lines, photo circles | #38332E | #4E3828 | #D8C7AE |
| off, free, earlier days | #857D73 | #998471 | #857257 |
| small helping words | #B8B0A5 | #CDBBA8 | #594B38 |
| words, money, and whatever is chosen or busy | #F2E3CB | #F8E6CB | #211A12 |
| **marigold: the one thing to tap next** | #EE9C00 | #EE9C00 | #EE9C00 |
| good news: paid, on time, growth | #6CCB8A | #7DD69A | #1C6236 |
| a problem to look at | #FF7D6E | #FF9182 | #A81020 |

- **Black** comes from their logo, chairs and login wall. The marigold button stands out most here (8.3:1 against the background), and the login flows into the app without a change of colour.
- **Walnut brown** comes from the slat wall behind their round mirror (button 7.7:1). Closest to the app's present brown look.
- **Warm sand** comes from the warm light on their walls. Easiest to read near a sunny window, but marigold stands out least (1.6:1), so the main button is weaker.
- Words on the dark backgrounds are cream, not white. There is no pure white anywhere.
- To check on a real phone: a dark screen in bright daylight at the front desk.

## Rules
1. **One marigold button per screen, or none.** On the staff tabs it is always the + in the menu bar; on the steps of a visit it is the main button.
2. **Chosen = filled with the word colour** (cream on dark, black on sand). Tabs, chips, payment type, today's date, a busy chair.
3. **Green and red are only words, dots and the PAID stamp,** never blocks, and always with a word beside them for colour-blind people.
4. **People are never colour-coded.** Every initial circle is the same grey.
5. **The logo keeps its own colours.** The full logo always sits on a light round plate. On dark screens the small MiRROR wordmark has cream letters: ask the owner to approve that version. The login screen is the one brand moment: round mirror with marigold bulbs.
6. **No textures, glows, or gradients** on working screens.

## Checks (so colours cannot scatter again)
- `source/rules.mjs`: opens all 14 screens on each background; fails on any tenth colour or a second marigold button.
- `source/contrast.py`: 14 pairs on each background, all pass (smallest text pair 5.1:1).
- In the app build both go into `npm run release-check`.

## For every other salon
The same nine jobs. Only marigold changes to that salon's brand colour. The background is picked from the three; green and red stay. If a brand colour is itself green or red, or too close to them, use black for the main button and keep the brand colour for the logo and login.
