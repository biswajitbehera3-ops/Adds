# 05 · Building in HyperFrames (our main graphics engine)

HyperFrames renders HTML + CSS + GSAP to video, frame-accurately. Use it for nearly every explainer board. Load the
`hyperframes:hyperframes` skill (render contract) and `hyperframes:hyperframes-cli` before the first build in a
session; this page is our project-specific layer on top.

## CLI (cloud session)

```bash
CLI="node /root/.claude/plugins/cache/hyperframes/hyperframes/0.9.80/skills/hyperframes/scripts/plugin-cli.mjs"
$CLI init <dir>                       # scaffold
$CLI check                            # lint + runtime + layout + motion + contrast — must pass
$CLI snapshot --at 1.0,3.2,5.6        # stills to read BEFORE rendering
$CLI render --output name_v1.mp4      # final
```

If the plugin path differs, `ls /root/.claude/plugins/cache/hyperframes/hyperframes/`. `podcast/effects/` is pinned
to 0.8.147 for transparent overlay effects (`python3 -I podcast/tools/pod.py fx <effect>`).

## Project skeleton (copy `assets/templates/hyperframes-scene-skeleton.html`)

```
<episode>/<scene>/
  index.html          root composition (one paused root timeline on window.__timelines)
  assets/gsap.min.js  local copy — cdn.jsdelivr is blocked here
  assets/fonts/       Inter, League Gothic, Playfair (local)
  assets/tex/paper.jpg
  assets/img/clip_*.jpg   real headline screenshots (credited)
  assets/sfx/*.wav        synthesised sounds
  README.md           facts + sources table, media credits, build command
  .gitignore          *.mp4, .hyperframes/, node_modules/
```

## Contract rules that bite (from real failures)

1. Every timed element: `data-start` + a duration; give timed visuals `class="clip"`.
2. Register exactly one paused root timeline: `window.__timelines["<id>"] = gsap.timeline({paused:true})`. Child
   timelines added to it must not be paused.
3. Deterministic only: no `Math.random()` (use a seeded generator), no `Date.now()`, no network fetches.
4. Repeated targets: use `fromTo(..., {immediateRender:false})` or later tweens fight earlier ones on seek.
5. Every `<audio>` needs `data-duration`; sound effects are `<audio>` elements placed at their `data-start`.
6. Static SVG lines that never animate should be plain markup, not tweens (they flickered when tweened from 0).
7. Elements animated by a camera wrapper must sit inside it, or they get clipped when the camera moves (the chip in
   race-hemicycle had to move outside `#cam`).
8. Playwright seeking GSAP directly crashed the page here; always render through the HyperFrames CLI.

## Patterns we already built (reuse the code)

| Need | Copy from |
|---|---|
| Dot hemicycle with counters, needed-line, chips, stamps, clipping | `podcast/episodes/ep01-delimitation/race-hemicycle/index.html` |
| Collage of real clippings flying in, stacks, highlighter, GODL cut-out, speech bubble | `podcast/episodes/ep01-delimitation/collage-ch3-v2/` (`build_scenes.py` generates scenes) |
| Principles applied (paper arc, stamp squash/stretch, counter pop) | `podcast/reference/animation-principles/demo-hf/index.html` |
| Hand-drawn boards (pen draw-on with rough.js) | `podcast/reference/motion-options/handdrawn/` |
| Transparent overlay effects (confetti, odometer, markup) | `podcast/effects/` via `pod-effects` |

## Recipes

`assets/templates/gsap-recipes.js` has functions for: anticipation wind-up, arc fly-in with follow-through, stamp
with squash/stretch + spatter, counter with pop, highlighter wipe, underline draw, dot-field fill, staging dim,
camera drift + punch-in, exaggerated chapter hit, light-leak flash, name tag pop, typewriter title. Paste the ones
you need into the scene and call them on the root timeline at the voice times.

## Timing to the voice

1. Get word times: Whisper (`faster-whisper`, model `small`, pass audio as a numpy array) or the HeyGen line timings.
2. Put the times in a `BEATS` object at the top of the script (`{ n543: 3.42, n816: 5.10, ... }`).
3. Schedule every tween against `BEATS`, never against hand-typed numbers scattered in code. Re-timing to a new take
   then means editing one object.
4. The visual lands **on** the word (±2 frames); the wind-up starts 0.12–0.18 s before.

## 3D in HyperFrames

- three.js loaded locally from `assets/` (no CDN). Drive the camera from GSAP on the root timeline (seekable).
- Use for tilted terrain maps (`nr02`, `nr07`), 3D hemicycles (`ts02` era Think School), extruded state shapes.
- Keep the house palette and a single directional light from top-left; FOV ≤ 30° for a map look.
- Bake geometry deterministically; no physics simulation that depends on frame rate.

## Checking

- `check` must pass with zero errors; read warnings.
- `snapshot` one moment inside every beat and the middle of every transition; tile them into a sheet and read it
  against `references/12-review-checklist.md`.
- After render: `python3 -I podcast/tools/pod.py watch <mp4>` for a contact sheet, `pod.py check <mp4>` for black or
  frozen frames and loudness.
