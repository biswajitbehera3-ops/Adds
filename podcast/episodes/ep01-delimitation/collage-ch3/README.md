# EP01 Chapter 3 — "April fail, December pass" (collage style)

This is a 33.6 s, 1920×1080 explainer scene made with HyperFrames.
- **Style:** paper collage, borrowed from a reference preview (EarnEdits, "Twitter — the brand that disappeared overnight").
- **Colours:** re-done in the show's blue and yellow.
- **Facts:** the dates and votes come from SCRIPT.md, Chapter 3.
- **Images:** no real photos are used.

How to build it:
- `python3 build_scenes.py` writes `index.html` and `compositions/s1-s5.html`.
- `npx hyperframes check` checks the scenes. Run every `npx hyperframes` command as `node <plugin>/skills/hyperframes/scripts/plugin-cli.mjs`.
- `npx hyperframes render --output collage_ch3_vN.mp4` makes the video.

The scenes:

| Time (s) | Scene |
|---|---|
| 0-6.2 | APRIL 2026 calendar with a hand-drawn circle; "2026" crosses the frame |
| 6.2-12.4 | Constitution (Amendment) bill; 2/3 |
| 12.4-17.4 | 67 of 100 vote tokens |
| 17.4-23.6 | Newspapers, "Delimitation bill fails", FAILED stamp |
| 23.6-33.6 | Calendar flips 30 Nov → 1 Dec → 3 Dec; 363-166 and 177-65; PASSED; the April/December strip |

Sound: the sound effects are synthesised in code (`assets/sfx/*.wav`), so we own them. There is no voice yet. When the Chapter 3 voice exists, re-time the scenes to it.
