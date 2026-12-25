# Per-salon themes: plan (18 Dec 2026)

**Status:** planned, not built. Build only when the user says so; it can share a build with live sync (BUILD-SPEC 11.0 a). Like every build, it ends with the security check and the code-map refresh (`CLAUDE.md`).
**Asked (user, 18 Dec):** "the app is the skeleton; on it we give different UI styles according to each salon's brand colours and design."

## The idea
The app's rules (billing, wallet, staff, security) stay one shared engine. Each salon gets its own **skin**: a ready-made base style, its brand colour on top, its font, logo and app icon. The skin is chosen at the setup visit and built into that salon's APK and web app. Owners don't switch it themselves; a change goes through us (it's a rebuild, not a setting).

Not offered: fully custom layouts per salon. Every app update would become a separate job for each salon, and setup would no longer fit in half a day.

## What a salon's theme holds
One small file per salon, `src/config/salon-theme.json`, next to `salon-details.json`:

| Field | Example | Notes |
|---|---|---|
| `base` | `"dark-luxury"` | One of the ready-made looks below |
| `accent` | `"#C9A24B"` | The brand colour: buttons, money, highlights |
| `accent2` | `"#E8D3A2"` (optional) | A lighter partner; worked out from `accent` if left empty |
| `font` | `"urbanist"` | One of the bundled families below |
| `logo`, `icon` | files in `assets/brand/salon/` | From the salon's own logo; the logo right must be confirmed (BUILD-SPEC 9.6) |

**Base styles (first set of 4; more later if salons ask):**
1. **Dark luxury:** today's brown glass, generalised (deep background, frosted cards).
2. **Light & clean:** white/ivory background, soft shadows. For bright, modern salons.
3. **Warm earth:** terracotta and sand tones.
4. **Mono modern:** near-black and grey, with the brand colour as the only colour.

**Fonts (Latin script only; no Hindi fonts, per the user's rule):** Urbanist (today), Figtree (Mirror), Poppins, DM Sans, and Playfair Display for headings only (paired with DM Sans for text).

## How it works in the code
1. **One theme maker.** `src/theme/tokens.ts` stops being a fixed list and becomes `glass = makeTheme(salonTheme)`. It works out every colour the screens need from the base style and the brand colour. The name `glass` stays, so the 31 files that already use it don't change.
2. **Named colours instead of hard-coded ones.** About 270 colour values are written straight into 25 screen and component files. The biggest are `Me.tsx` (44), `Earnings.tsx` (27), `Staff.tsx` (24), `Login.tsx` (20) and `TopSpenders.tsx` (15). Each becomes a named colour from the theme:
   - coral `#F08C6A` (29 uses) → `danger`
   - `#F0A86A` → `warn`
   - `#9CCB8F` → `success`
   - `#9FB8E6` → `info`
   - chart and stylist colours → `chart[]`

   Warning, success and danger keep their meaning in every theme; their shade adjusts per base so they stay readable.
3. **Readability built in.** `makeTheme` checks every text and background pair. If a brand colour fails the readability standard (WCAG AA: 4.5:1 for text, 3:1 for large text and buttons), it adjusts the colour's lightness but keeps its hue, and reports the change. `scripts/contrast-check.mjs` (already part of `npm run release-check`) runs over the salon's actual theme and **blocks the release** if anything still fails.
4. **The font.** A small build step writes `src/theme/font.generated.ts`, importing only the chosen font family, so the APK carries one font, not four.
5. **Logo, icon, intro.**
   - The login logo and app icon come from `assets/brand/salon/`.
   - The current intro film is our own brand; per salon it becomes a short logo animation made in code (free).
6. **The live salon picture.** The floor image and the walking stylists are brown clay renders in `assets/live/`. Two options (decision below):
   - **(a) Recolour in code**, free: tone the background image to the base style and the brand colour, with the same people.
   - **(b) Render new floor images per base style** on Higgsfield. They look better, but each run is quoted first and needs your yes.

## Tools for the setup visit
- **Colours from the logo:** a script reads the main colours from the salon's logo and suggests a brand colour and the best-matching base style.
- **Theme preview page:** a phone page showing Home, the counter, a bill, Earnings and the live salon in the chosen theme. Show it to the owner before building; the owner says yes, then we build.

## Checks before a themed app ships
- Tests: `makeTheme` gives the same colours for the same input; every base passes readability with a range of brand colours (very light, very dark, neon).
- Screenshots of every screen in all 4 bases, compared by eye and checked automatically for leftover brown, using the existing Playwright harness (`design-studies/salon-day/`).
- The release check (legal details, contrast, tests, types), then the security check and code-map refresh as for every build.

## Order of work
1. Named colours: move the ~270 hard-coded colours into the theme (no visible change; screenshot-compare with today's app).
2. `makeTheme` + the 4 bases + readability adjustment + tests.
3. Font build step + the 5 font families.
4. Logo, icon and intro per salon.
5. Live salon picture (option a or b).
6. Logo-colour script + theme preview page.
7. Screenshot pass in all 4 bases, release check, security check, code-map refresh.

Steps 1–4 are code only. Step 5(b) costs Higgsfield credits and is quoted before anything is generated.

## Decisions for the user
1. **Base styles:** start with these 4?
2. **Fonts:** Urbanist, Poppins, DM Sans, Playfair Display headings?
3. **Live salon picture:** (a) recolour in code, free, or (b) new renders per style on Higgsfield, quoted first?
4. **Who changes a theme later:** only us, as a rebuild (recommended), or a colour setting for the owner?
5. **Build together with live sync, or on its own?**

**First skin designed (24 Dec):** Mirror Unisex Salon. See `design-studies/mirror/PLAN.md`. **Colour rule for every skin (24 Dec):** three materials with one job each: a rich colour card for the main thing, gold for the next tap, glass for the rest, over a dark glow of the same family. Only the colour set changes per salon (`design-studies/mirror/COLOUR-PLAN.md`).
