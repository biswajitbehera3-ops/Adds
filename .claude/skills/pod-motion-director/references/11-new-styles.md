# 11 · Creating new styles (and learning one from a video)

The house style is the default, not a cage. A new style is right when a new series, a special episode, a Shorts
format or a specific story needs a different feel. The owner asked explicitly not to default to one look.

## The style DNA card (fill `assets/templates/style-dna-card.md`)

A style is defined by ten decisions. Write all ten before building:

1. **Ground** – what the world is made of (paper, dark glass, terrain, newsprint, blackboard, 3D clay).
2. **Palette** – 1 ground, 1 ink, 2 meaning colours, 1 alarm colour. Every colour has a meaning.
3. **Type** – one display face, one text face, one number face.
4. **Texture** – grain, paper, halftone, scanlines, or none; one only.
5. **Motion signature** – the one move people will remember (Dhruv: light-leak; Nitish: 3D map fly-over; Think
   School: dots filling; ours: paper arc + stamp).
6. **Camera** – locked, drifting, or flying (3D).
7. **Transition** – hard cut, match-cut, flash, tear, or blur.
8. **Proof treatment** – how real evidence looks (clipping, document card, framed clip).
9. **Sound palette** – 4–6 core sounds that fit the material (paper vs glass vs digital).
10. **Rules** – 3 do, 3 don't.

## Process

1. Gather 3 reference frames for the feel (from `assets/reference-frames/`, the Lemo guide, or a video the owner
   sends → `scripts/frame_index.sh`).
2. Write the DNA card.
3. Build a 10-second test board with three beats from the real script (one NUM, one NEWS, one TURN).
4. Snapshot it; make a show-why sheet: references vs test, one line each on why it fits and why not the house style.
5. Owner's yes → save the DNA card as `references/styles/<name>.md` inside this skill so future sessions reuse it.

## Learning a style from a reference video

1. Get the file (owner's Mac via yt-dlp when attached, or an upload). Never try to get around YouTube's bot check.
2. `scripts/frame_index.sh <video> <outdir> <every_s>` → timed index sheets; read them.
3. Measure pacing: `scripts/cut_stats.py <video>` (average shot length, cuts per minute).
4. Log 10–20 key frames with what each does (like `assets/reference-frames/INDEX.md`).
5. Transcribe (Whisper) and map visuals to lines: what kind of line gets what kind of visual.
6. Write the DNA card from what you saw; rebuild 1–2 beats with our content.
7. For deep rebuilds use `hyperframes:reverse-any-video` (timing and moves only).

## Ideas bank (styles that would suit the channel)

| Style | When | Signature |
|---|---|---|
| Newsroom paper (house) | Policy, politics, numbers | Dots + clippings + stamps |
| Election night | Results, votes, counts | Dark set, glowing hemicycles, ticker, big numbers |
| 3D terrain briefing | Geography, borders, conflict, infrastructure | Tilted map, glow outlines, pins, fly-over |
| Evidence board | Investigations, viral claims | Cork board, red string, polaroids, stamps |
| Blueprint teardown | Tech, machines, ISRO, EVs | Blue grid, exploded parts, callout lines |
| Archive newsreel | History flashbacks | B&W grain, title cards, date chips |
| Notebook | Light explainers, Shorts | Ruled paper, marker, stickers |

Every new style still follows the 13 principles, the source-line rule, the verdict stamps and the safe zones.
