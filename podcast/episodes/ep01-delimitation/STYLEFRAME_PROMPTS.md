# EP01 — Styleframe prompts (test set: S01, S07, S12)
Model: HeyGen create_image · gpt-image-2.6 (detailed) · 16:9 · style references: Ginny + Kenny portraits.
Rules applied: design bible look contract, owner's blue & yellow palette, English-only / no text in image
(all numbers and labels are added later in code so they are sharp and correct).

## Shared style block (prepended to every prompt)
```
STYLE: a single frame from a premium hand-drawn 2D animated feature film, painted background art by a
senior visual-development artist. Same drawing style as the attached character references: confident
textured ink outlines, flat colour with one soft shadow tone, painterly brush-textured backgrounds,
subtle paper grain. Cinematic composition with clear foreground, midground and background layers and
real depth. Lit like a film set: one strong key light, soft bounce, long shadows, atmospheric haze.

PALETTE (strict): night navy #041237 in the darkest areas, royal blue #193E8E and glowing blue #3373CD
for the environment and sky, and ONE focal accent in warm mustard yellow #E2BC3F that leads the eye.
Small touches of cream #F6F1E7 for highlights. No other dominant colours. Rich but not neon; moody,
premium, like a still from an animated documentary.

RULES: absolutely no text, letters, numbers, logos, flags, emblems or real-world insignia anywhere in the
image — leave screens, boards and signs blank or softly glowing so text can be added later. No real
people, no recognisable politicians. Not photorealistic, not 3D render, not anime, not clip-art, not a
flat infographic. 16:9 widescreen, highest detail, sharp focus on the focal point.
```

## S01 — Hook: the House of 543 windows
```
SCENE: a wide establishing shot at night of a grand, imaginary circular parliament building with a large
central dome and a ring of columns, standing on a broad stone plaza with wide steps — clearly fictional,
no real landmark. The building's facade is covered in rows of tall arched windows: most windows glow
warm mustard yellow from inside, and a few rows on the right side are just switching on, a soft burst of
golden light spilling out of them, suggesting that more seats are being added. Above the dome the deep
navy sky has faint stars and a large, empty, softly glowing rectangular light-panel floating in the air,
blank, where a big number will be placed later. Foreground: dark silhouettes of a lamp post and the edge
of a stone balustrade framing the left side; on the plaza, tiny silhouettes of a few citizens looking up
at the building. Light mist hangs low over the plaza, catching the golden window light. Camera: eye
level, slightly low angle, symmetrical, the dome on the upper third. Mood: awe, the night before a big
change.
```

## S07 — The two doors
```
SCENE: a long, high-ceilinged corridor inside an old government building at night, painted in deep
royal and navy blues, with tall wooden panels and hanging brass lamps receding into darkness. At the end
of the corridor stand TWO large, identical wooden double doors side by side, each slightly open.
Through the gap of the LEFT door spills a cool blue light and we glimpse a crowded map table where one
half of a large map is bigger and brighter than the other. Through the gap of the RIGHT door spills a
warm mustard-gold light and we glimpse an evenly lit map table where every region has grown equally.
Above each door hangs a blank, softly lit brass plaque with no writing. The floor is polished stone that
reflects both lights, blue on the left and gold on the right, meeting in the middle. Foreground: the
dark silhouettes of the two hosts from behind, standing in the middle of the corridor looking at the
doors — on the left a tall thin young man with tousled hair, round glasses and a parka with a messenger
bag, on the right a big round young man in a baseball cap and a half-zip track top (match the attached
character references). Camera: centred, one-point perspective, slightly low. Mood: a decision about to
be made.
```

## S12 — The picnic vote (gerrymandering)
```
SCENE: a sunny-turning-to-dusk school playground in a small Indian town, painted from a high three-quarter
angle. On the dusty ground, three large circles are drawn in white chalk, evenly spaced across the
frame. Nine children aged about 8-10 in simple school uniforms stand in and around the circles: five of
them wear small mustard-yellow paper badges shaped like a lion's face, four wear small blue paper badges
shaped like a tree. The circles are mixed so the badges are easy to count. At the left, a friendly
teacher in a cardigan holds a clipboard and a piece of chalk, looking thoughtful, about to redraw a
circle. Background: a two-storey school building in blue paint with arched verandas, a big neem tree,
a blank chalkboard on an easel (no writing), and a low wall with the sky turning from warm gold near the
horizon to deep blue above. Long late-afternoon shadows of the children stretch across the ground.
Camera: high angle so all three circles and all nine children are clearly visible and countable. Mood:
playful, curious, with a hint of a trick about to happen.
```

## Run log — v1 (2026-12-06)
Sent: STYLE + PALETTE + RULES block + scene. S07 also named both hosts from the references (Ginny: glasses,
mustard hoodie, olive parka; Kenny: sand cap, teal half-zip). S12 also fixed the badge split per circle
(3 lion | 2 lion + 1 tree | 3 tree). Refs: Ginny asset 25e34a08…, Kenny asset 5b82f120….
Cost: 2 credits each, 6 total (587 → 581). Output 1920×1088 → crop to 1080.

| Frame | Sat raw → graded | Bright | Verdict |
|---|---|---|---|
| S01 | 0.67 → 0.57 | 0.46 | strong; no text. Hills/cypress read a bit European; dome slightly "colosseum". |
| S07 | 0.61 → 0.55 | 0.35 | best of the three; hosts recognisable. Kenny drift: white sleeve stripes + grey hood (not in the reference). Wall busts are generic. |
| S12 | 0.46 → 0.46 | 0.55 | badge count correct (5 lion / 4 tree). Camera is eye level, not high. Teacher's mustard cardigan competes with the focal colour. A South-Indian temple tower in the background (remove: keep the political episode neutral). |

Note: HSV saturation stays high on night-blue frames because deep navy itself is highly saturated; graded frames
are judged by eye against the references, not by the number alone.
Animation note: S12's kids must move between circles, so the final S12 is built as a clean background plate +
separate kid cut-outs, not this baked still.

## S01 v2 — real Parliament (owner request, 2026-12-06)
Owner asked for India's real Parliament. Reference: "Glimpses of the new Parliament Building, in New Delhi (2).jpg",
Wikimedia Commons, PIB / Ministry of Parliamentary Affairs, **GODL-India** (commercial use allowed with attribution:
"Reference photo: Ministry of Parliamentary Affairs, GODL-India"). Passed to HeyGen as a URL reference (this
container cannot reach upload.wikimedia.org). Emblem, flags and text deliberately left out (the State Emblem's use is
legally restricted). Cost 2 credits (581 → 579).
Result: red-and-beige sandstone, vertical window bands, Delhi lamp, neem, citizens, a Rashtrapati Bhavan-style dome on
the skyline — reads as New Delhi. The exact triangular massing of the real building is simplified.

## Full set — run 2 (2026-12-06, owner: "generate the other graphics from first to last including the example")
14 frames, gpt-image-2.6, 2 credits each = 28 (579 → 551). Same STYLE / PALETTE / RULES block as above; host frames
(S02, S07 v2, S11, S15) name both hosts' designs explicitly (Kenny: plain teal half-zip, no stripes, no hood).
S15 also uses the Parliament photo URL for the distant building. Files: `styleframes/S02…S15`.

| # | Frame | Sat / Bright | Check |
|---|---|---|---|
| S01 | Parliament v2 (graded) | 0.56 / 0.47 | real sandstone Parliament, blank sky panel for 543 → 816 |
| S02 | Roadmap road, 5 signposts | 0.39 / 0.42 | hosts on-model; first lantern lit; boards blank |
| S03 | Endless classroom, 1 monitor | 0.40 / 0.60 | funny, readable; blank board |
| S04 | Locked ledger, flying calendar pages | 0.52 / 0.38 | pages blank (years added in code) |
| S05 | One cake, big family vs small family | 0.52 / 0.46 | reads instantly |
| S06 | Two brass scales, night market | 0.51 / 0.45 | right pan heavier ✓; dials blank. Background has a temple spire + domes — consider a repaint for neutrality |
| S07 | Two doors v2 | 0.51 / 0.44 | Kenny fixed (plain teal top) |
| S08 | Chamber, one third of seats gold | 0.48 / 0.44 | peacock ceiling, blank wall screen |
| S09 | Chamber, red / gold scoreboard | 0.51 / 0.45 | anonymous silhouettes only |
| S10 | Clerk's desk, 5 sealed documents | 0.49 / 0.56 | papers blank for the 5 rule titles |
| S11 | Chai stall, Kenny's phone, Ginny sceptical | 0.56 / 0.50 | no app logos; bubbles blank |
| S12 | Picnic v2 (the example) | 0.39 / 0.59 | high angle ✓, blue cardigan ✓, no temple ✓, badges 3L / 2L+1T / 3T = 5 lion, 4 tree ✓ |
| S13 | Map room, judge chairs the table | 0.57 / 0.43 | abstract map (no real border), faceless figures |
| S14 | Metro platform, route board | 0.44 / 0.48 | 6 stations: 2 done, marker, 4 to go ✓ |
| S15 | Rooftop, both hosts, Delhi skyline | 0.67 / 0.43 | empty sky for the payoff line; distant building reads more Rashtrapati Bhavan than the new Parliament |

Grade pass in the edit: colour ×0.75–0.85, contrast ×1.1 on every frame (same as S01).
