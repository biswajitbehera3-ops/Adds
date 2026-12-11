---
name: pod-motion-director
description: >-
  The house motion-graphics director for the Kenny & Ginny channel. It turns a script beat into the right explainer
  graphic and builds it to the owner's standard: the newsroom-paper house style, the 13 animation principles, the
  editing grammar studied from Think School, Dhruv Rathee, Nitish Rajput, Raj Shamani, marksoy, talking-head-reels and
  EarnEdits, the owner's do and don't rules, and how to pick a style from our Lemo-Opuscar guide with a reason on
  screen. Use it for any motion graphic, explainer scene, chart, map, headline clip, stamp, transition, beat sheet,
  "make it like this reference", or "is this graphic good" request, before writing any HyperFrames, Remotion, Manim
  or Lemo-Opuscar code. Use it on your own; the owner should never have to name it.
---

# pod-motion-director

The owner taught these rules between 2026-12-06 and 12-11, through reference videos, rejected drafts and direct
instructions. They are the standard. Apply them without being asked, and say in one line which rules and skills you
used.

## 0. The order of work (never skip a step)

1. **Beat sheet first.** One row per beat: time · who speaks · exact words · shot · graphic · big word · why.
   Show it before building anything (`podcast/episodes/<ep>/beat-sheet/` is the pattern).
2. **Pick the graphic for each beat** with section 3 below, and show why (section 5).
3. **Check every fact** against a real source before it goes on screen (section 6).
4. **Build** in the house style (section 1) with the 13 principles (section 2).
5. **Check stills before rendering.** `hyperframes check`, then `snapshot` at one moment inside every beat and the
   middle of every transition. Read the frames. Fix overlaps, clipped text, labels under 28 px and anything over a
   face. Only then render.
6. **Watch the render** (frame sheet), then send it with a short "what you see" list and honest limits.
7. **Revisions:** number the owner's notes, apply them together when they say go, and save a new version each
   round (`_v2`, `_v3`). Never overwrite what they have seen.

## 1. The house style: "newsroom paper" (one look for the whole episode)

The owner's verdict on our first plans was "too many looks" (6 styles in one episode, scored 4/10). One system,
start to end:

| Element | Rule |
|---|---|
| Ground | Cream paper `#F6F1E7` with paper texture and a faint 48 px grid. Studio shots stay the HeyGen studio. |
| Colours | Yellow `#E2BC3F` = yes / government / the thing that grows. Blue `#3373CD` = no / opposition / the other side. Ink `#111418`. Red `#D23B32` **only** for FAILED / FALSE / "short". Green `#1F6B3A` only for PASSED / TRUE. |
| Type | Inter (bold titles, sentence case), League Gothic for giant numbers, Playfair for mastheads. English only on screen. |
| Counts | **Dots**: one dot = one person, seat or voter (Think School's strongest idea). Comparisons = two boxes side by side. Growth = a rolling counter. |
| Labels | A numbered chip (dark square + number + topic) for steps and problems ① ② ③. A source line on every data frame, ≥ 28 px. |
| Proof | Real headline or document screenshots on white paper with a yellow highlighter wipe or a red underline, and the outlet + date named. |
| Stamps | FAILED / PASSED / TRUE / FALSE / HALF TRUE / NOT KNOWN YET / ALLEGATION — NO PROOF (the verdict set is fixed). |
| People | Real people only from licensed sources (e.g. Government of India GODL portraits), credited on screen, shown only next to things they actually said or did. |

Reference build: `podcast/episodes/ep01-delimitation/race-hemicycle/` (race to two-thirds). Copy its structure.

## 2. The 13 animation principles (from the owner's tutorial video) with our recipes

Full notes: `podcast/reference/animation-principles/PRINCIPLES.md`. Before/after demo: `.../demo-hf/`.

| # | Principle | What we do (GSAP) |
|---|---|---|
| 1 | Timing & spacing | Hold reading text ≥ 0.5 s + 0.3 s a word. Fast arrivals, slow pushes. |
| 2 | Anticipation | Pull back 0.12–0.18 s before a move: the paper lifts, the stamp rises. |
| 3 | Ease in / out | Arrivals `expo.out` / `power3.out`; exits `power3.in` (40–50% shorter than entrances); camera `power2.inOut`. Never linear except constant pushes. |
| 4 | Squash & stretch | Stamp: stretch while falling (`scaleY 1.18, scaleX .9`), squash on impact (`.82 / 1.14`), settle with `elastic.out(1,.45)`. |
| 5 | Follow-through | Overshoot rotation 2–3° and settle (`back.out(2.2)`). Tape and torn strips lag by 0.05 s. |
| 6 | Arcs | Never straight-line flights: ease x and y differently, or use y keyframes up then down. |
| 7 | Staging | One focal point per beat: dim the rest about 25–35% while the key item acts. |
| 8 | Straight ahead / pose to pose | Pose to pose for layouts; straight ahead for pen, ink and highlighter marks. |
| 9 | Secondary action | Ink spatter on stamps, the paper bouncing under a hit, the shadow growing with height. |
| 10 | Slow in & out | Counters and colour floods use `power2.inOut`, then a 1.12× pop on landing. |
| 11 | Exaggeration | One big camera hit, only on the most important beat of a chapter. |
| 12 | Solid form | One light for the whole episode: shadows down-right 16/20 px, growing with height. |
| 13 | Appeal | One palette, one font set, one paper texture. |

## 3. How to pick the graphic for a beat

| Beat type | First choice | Built with | Reference |
|---|---|---|---|
| A number that grows (543 → 816) | Rolling counter on a dot hemicycle or dot grid | HyperFrames | race-hemicycle; Think School timeline 1971 → 2026 |
| A vote / majority | Dot hemicycle + dashed "needed" line + short/over chip + stamp | HyperFrames | race-hemicycle |
| Then vs now, A vs B | Two boxes side by side with dots or bars, same scale | HyperFrames / Manim | Think School "Frozen seat allocation", "The gap grows" |
| A timeline of laws or freezes | Dot-and-line timeline with year labels and brackets ("25 years") | HyperFrames | Think School freeze timeline |
| Per-state numbers | Bars per state (+50%) or state shapes with dot fills | Manim (exact data) / HyperFrames | Think School state rows |
| Where it happens | India map with states lit up; 3D tilted map for drama | Lemo `satellite-briefing` / `dataviz`, three.js | Nitish Rajput 3D maps |
| A process or who appoints whom | Icon figures building up with influence lines | HyperFrames | Think School commission diagram |
| A concept needing an analogy | **One** analogy per idea, built in steps on the words | HyperFrames / Lemo | Think School gerrymandering village (2 min, ~30 steps, no cuts) |
| A news event / date | Calendar or date chip + real headline clipping + stamp | HyperFrames | collage-ch3-v2 |
| A quote | The real article screenshot, quote highlighted, plus a credited photo | HyperFrames | collage-ch3-v2 shot 5–6 |
| A viral claim | The claim in the same WhatsApp-style card every time + verdict stamp | HyperFrames | EarnEdits principles video ("same container every time") |
| A chapter change | Numbered chip, or a short yellow light-leak (≤ 6 frames) | HyperFrames | Dhruv Rathee flashes |
| Studio talk | Remotion crops: wide / two singles / close-ups, cut on who speaks **or reacts** | Remotion | Raj Shamani camera grammar |
| A small fact during studio talk | Graphic over the wide studio shot, not full screen | Remotion overlay | Raj Shamani "65% working age" bar |
| Shorts captions | 1–2 words at a time, key word coloured, cuts to cards every 1–2 s | `pod-style-caption` | marksoy short |

**Lemo-Opuscar style guide** (`podcast/reference/lemo-styles/lemo-styles-guide.pdf`, frames in `frames/<slug>_0..2.jpg`):
- Use a Lemo style only for a whole 10–60 s explainer insert, and only if it fits the newsroom-paper system or the
  owner asked for it.
- Pick by the story:
  - maps / where → `satellite-briefing`, `dataviz`;
  - numbers → `dataviz`, `spreadsheet`;
  - history → `newsreel`, `halftone-dossier`;
  - investigations → `visual-investigation`, `archive-lighttable`.
- ✦ styles need a paid generator: quote first.
- The HyperFrames registry (`hyperframes:hyperframes-registry`) is for parts (a ticker, a lower third), restyled to
  the house style. Never send a stock block as-is.

## 4. Editing grammar (from the studied channels)

Notes: `podcast/reference/channel-study/STUDY.md`, `THINKSCHOOL_DELIMITATION.md`, `EP01_vs_THINKSCHOOL.md`.

- **Screen-time target for an explainer:**
  - ~45% graphics, ~35% hosts, ~20% real proof (headlines, documents, approved clips);
  - something changes every 2–4 s (a cut, a step in the graphic, a punch-in);
  - the hosts are never alone for more than ~6 s except the hook and the CTA.
- **The hook:**
  - an exact date or a reversal ("…days later") plus real proof in the first 20 s, then 3–4 open questions before the content;
  - the 1971 / 543 fact belongs in the first 10 s.
- **Proof every ~30 s:** a real headline, document or clip, with the source named.
- **Numbered problems and steps**, chips on screen; one analogy per idea; a skippable recap.
- **Sound:**
  - a sound on every visible action (whoosh on moves, paper on clippings, a tick per counter step, a thud on stamps);
  - a music bed that changes per chapter. Epidemic Sound needs the owner's yes.

## 5. "Show why" (owner rule, 2026-12-07)

Every time a style or skill is chosen for a scene, send without being asked:
- a sheet with the reference frame and our frame;
- the line it serves;
- one line on why it fits;
- one line on why not the runner-up.

Patterns: `podcast/reference/motion-options/handdrawn/ep01_handdrawn_direction.jpg`, the `collage_why.jpg` sheet.

## 6. Do and don't (the owner's corrections, keep them)

**Do**
- Plan from the script words, then pick visuals.
- Measure timing on the real voice (librosa / Whisper word times).
- Use real, sourced facts and say the source on screen.
- Use licensed or credited real material: headline screenshots for news reporting, and GODL government photos.
- Keep on-screen text English only; keep the blue/yellow palette.
- Check stills before every render; check the frames after.
- Number the owner's notes and apply them in one pass; save a new version each round.
- Say plainly what is missing (voice not recorded, music not approved, a clip needing rights).

**Don't**
- Don't send stock registry templates as they are. The owner rejected them as "too plain / stock".
- Don't mix many looks in one episode, or default to one look the owner didn't pick ("do not choose only hand-written").
- Don't invent headlines, quotes, dates or numbers. Made-up newspaper names must not imitate a real masthead.
- Don't recreate someone else's paid video frame for frame. Copy its grammar (timing, moves, structure), not its artwork.
- Don't put text over a host's face or in the bottom fifth; nothing under 28 px.
- Don't fly things in straight lines, stop them dead or slam them without anticipation (section 2).
- Don't show a real person next to something they didn't say or do.
- Don't spend credits (HeyGen, Higgsfield, ✦ Lemo styles, Epidemic downloads) without a quote and the owner's yes.
- Don't publish anything.

## 7. Build notes (what works in this environment)

- **HyperFrames:** `node /root/.claude/plugins/cache/hyperframes/hyperframes/0.9.80/skills/hyperframes/scripts/plugin-cli.mjs`
  (`init`, `check`, `snapshot --at`, `render --output`).
  - cdn.jsdelivr is blocked: copy `gsap.min.js` into `assets/` and load it locally.
  - Use `fromTo` with `immediateRender:false` on repeated targets.
  - Give `<audio>` a `data-duration`.
- **Playwright seeking GSAP directly can crash here:** use the HyperFrames renderer instead.
- **Remotion:** `podcast/remotion`, render with `--browser-executable=/opt/pw-browsers/chromium`.
- **Real headline screenshots:** Firecrawl `scrape` with `formats:["screenshot"]`, then download from storage.googleapis.com.
- **Transcripts:**
  - Whisper (`faster-whisper`, model `small`; pass audio as a numpy array);
  - YouTube captions via Firecrawl's YouTube data source;
  - reference videos via the owner's Mac (`~/Desktop/podcast/refs`) when it is attached.
- **Sound effects:** synthesised wavs in `collage-ch3-v2/assets/sfx/` (whoosh, paper, stamp, flip, tick, scribble).
