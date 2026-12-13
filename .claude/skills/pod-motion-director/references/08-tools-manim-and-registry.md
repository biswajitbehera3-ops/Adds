# 08 · Manim, the HyperFrames registry, and the sampling skills

## Manim (`pod-manim`)

- Use when exactness matters more than texture: real data charts (state bars from a table), math, precise diagrams,
  physics/process animations.
- Environment: `podcast/tools/manim-env` (Manim Community 0.22). Load `pod-manim` for the procedure.
- House style in Manim: background `#F6F1E7`, ink `#111418`, yes `#E2BC3F`, no `#3373CD`; Inter font; render
  transparent (`-t`) when it will sit on paper composed in HyperFrames, so the paper texture stays consistent.
- Animate with `rate_func=smooth`/`there_and_back_with_pause`, not linear; respect the timing table in reference 02.

## HyperFrames registry (`hyperframes:hyperframes-registry`)

- About 450 ready-made blocks: transitions, overlays, titles, kinetic type, captions, charts, map overlays, 3D,
  camera moves. Check it before hand-building any named visual.
- **Rule:** a registry block is a part, not a deliverable. Restyle it to the house tokens (palette, fonts, paper,
  shadows, easing) before it reaches the owner. Stock blocks sent as-is were rejected ("too plain / stock").
- Known gaps: no India map; the world map failed to load its data here. Use Lemo maps, a three.js map, or Manim
  shapes for India.

## Learning from a reference video

| Skill | Use |
|---|---|
| `hyperframes:reverse-any-video` | Rebuild a video as an editable HyperFrames project and compare frame by frame — to learn its timing and moves. |
| `hyperframes:style-sampling` | Make a new episode in a proven style (Collage Explainer, Finance Explainer, Animated Science Explainer, 3D Brand Explainer, 3D True Crime). |
| `video-shotcraft` (`/root/video-shotcraft`) | Cinematic shot recipes (camera moves, title reveals, transitions) and beat-synced cuts. Swap in our content; check each SFX/BGM licence. |
| `pod-watch` | Turn any video into timed contact sheets to study it. |
| `scripts/frame_index.sh` (this skill) | Timed index sheets + single frames from a reference video, with the right timestamps. |

Copy grammar (timing, structure, moves), never artwork. A paid template (EarnEdits) is studied, not reproduced frame
for frame.
