# EP01 — Production design bible (replaces the flat-chart plan)
v1 · 2026-12-06 · production designer's brief · awaiting owner approval

## 1. What we measured (not guessed)
Real frames from inside 10 top explainers (YouTube auto-frames + thumbnails), measured:

| Reference | Saturation | Brightness | Contrast | What a frame looks like |
|---|---|---|---|---|
| HinExp (46× hit) | 0.28 | 0.40 | 0.21 | painted *movie stills*: boardroom handshake, showroom with a giant golden key |
| Johnny Harris | 0.29 | 0.44 | 0.23 | real archive photos, lamp-lit desk, textured maps |
| Kurzgesagt | 0.58 | 0.62 | 0.17 | one bold metaphor per frame, saturated colour on dark glow |
| **Our storyboard v1** | **0.15** | **0.84** | 0.28 | **flat white slide — reads as PowerPoint** |

Verdict on our first plan: too bright, too flat, too "chart on a page". The hits look like *scenes from a film*.

Tutorial lessons (top "explainer with Claude" videos, 0.5-1.7M views):
1. Write a **look contract** that bans generic output before building anything.
2. Make Claude **measure** reference frames (colour, cuts, camera) — opinions can't be recreated, numbers can.
3. Flat 2D characters **lit like they exist in a real world**: key light, real shadows, ink outlines.
4. **Lighting follows the story**: warm while setting up, deep night-blue when the explanation lands.
5. The camera **travels** into the next moment instead of hard-cutting; ~80% of frames hold almost still with a slow drift.
6. Check stills first, compare side by side with the reference, fix what looks cheap, then render.

## 2. The look contract (every frame obeys this)
- **Every explainer beat is a painted scene, not a slide.** A full illustrated environment (room, street, Parliament, map table) with depth: background / midground / foreground layers for parallax.
- **One visual metaphor per beat** (the HinExp "golden key"): a classroom, a giant cake of seats, two doors, a picnic, a metro line.
- **Hand-drawn 2D, same artist as Ginny and Kenny**: textured ink outlines, flat colour + one shadow tone, painterly backgrounds.
- **Palette = owner's blue & yellow**: night navy `#041237` → royal `#193E8E` → glow `#3373CD`; mustard `#E2BC3F` for the one thing to look at. Target: saturation 0.30-0.45, brightness 0.40-0.55, contrast ≥ 0.20.
- **Light tells the story**: setup beats warm (mustard key light, lamp glow); the "aha" beats shift to deep night-blue with a mustard rim.
- **Data lives inside the world**, never on a white box: numbers on a Parliament wall screen, a chalkboard, a newspaper, a neon sign, a scoreboard.
- **Camera**: slow push / drift on every hold; travel-transitions between beats (move through a door, along a map); max 1 hard cut per scene.
- **English only on screen.** Sources small, bottom-left. "ILLUSTRATION" on analogies.
- **Banned**: white/cream slide backgrounds, centred bullet lists, clip-art icons, default chart styling, drop-shadow "card" UI, gradients that look like web buttons, more than one focal colour.

## 3. Scene designs (styleframe per scene)
| # | Beat | Setting / metaphor | Light | Camera | Data inside the world |
|---|---|---|---|---|---|
| S01 | Hook 543 → 816 | Night exterior of a grand domed Parliament-style building (generic, not a real logo/emblem), 543 lit windows; more windows light up to 816 | night-blue, warm windows | slow push to the dome | counter as glowing numerals in the sky |
| S02 | Roadmap | Kenny and Ginny walking a lantern-lit road with 5 signposts | dusk | travelling dolly | signpost text |
| S03 | School = constituency | Sunlit Indian classroom; one monitor kid overwhelmed as desks multiply; window view becomes India map | warm morning | push through the window | chalkboard: "1 monitor = 1 MP" |
| S04 | 50-year freeze | Dusty government records room; a big padlock on a ledger stamped 1971; calendar pages fly 1976 → 2001 → 2026 | lamp-lit amber | crane down to the ledger | stamped years on paper |
| S05 | South vs north | Giant kitchen table: one cake cut into 543 slices; north family grows around it | warm → blue | top-down drift | cake slice counts |
| S06 | One vote, unequal value | Two weighing scales in a market square at night, Kerala and Bihar banners | night-blue + mustard lamps | slow orbit | scale dials: 17 lakh / 26 lakh |
| S07 | The two doors | Long corridor with two glowing doors; worlds visible through the gaps | deep blue, door light mustard | push toward the doors | door plaques |
| S08 | Women's 33% | Parliament chamber; one third of the seats glow mustard, row by row | blue chamber, mustard seats | wide, slow rise | wall screen "33%" |
| S09 | April fail / December pass | Same chamber, giant wall scoreboard: April red FAILED; December counters roll 363 / 166, 177 / 65 | red flash → blue | push to the scoreboard | scoreboard |
| S10 | What the bill does | Clerk's desk: five stamped documents slide in one by one | lamp + blue | top-down | stamped document titles |
| S11 | Claim check | Kenny's phone in hand at a chai stall at night; chat bubbles float; verdict stamps slam | night street, neon | over-the-shoulder | bubbles + stamps |
| S12 | Picnic gerrymandering | School ground: 9 kids, three chalk circles, teacher with a clipboard | warm → blue on the trick | high angle, drift | chalk scoreboard ZOO / PARK |
| S13 | Who draws the map | Map room: round table, silhouettes (judge robe, election official), a big map under lamp; a gavel with a red cross | moody blue + lamp | slow circle | name cards on the table |
| S14 | What's next | Night railway platform; a metro-line map board with stations; train at "YOU ARE HERE" | blue platform, mustard signs | track along the board | station names |
| S15 | Payoff | Ginny and Kenny on a rooftop at night, city lights, the Parliament dome far away | blue night, warm rim | slow pull back | one line: "One map. 25 years. Your vote." |

## 4. How it is built
1. **Styleframes** (one painted still per scene, 16:9) in our hosts' style — the look is approved on stills first.
2. Each styleframe split into 3 depth layers (background / midground / foreground) for parallax.
3. **Motion in code**: Remotion + video-shotcraft camera recipes (depth-layer-moves, crane-rise, transition-travel), HyperFrames for counters/stamps, Manim only for exact counts placed *inside* the scene (wall screen, scoreboard).
4. Timing on the voice with librosa; side-by-side check against the reference frames before each final render.
