# 07 · Lemo-Opuscar: designed 10–60 s inserts in one of 99 film styles

Lemo-Opuscar is a library of 99 code-rendered film styles (cloned at `~/lemo-opuscar`, style index
`~/lemo-opuscar/styles/README.md`). Load the `lemo-opuscar` skill to run it. Our when-to-use guide for all 99 is
`podcast/reference/lemo-styles/` (`lemo-styles-guide.pdf`, `clips/<slug>.mp4`, `frames/<slug>_0..2.jpg`, notes in
`build_guide.py` → `OURS`).

## When to use it (and when not)

- **Use** for a whole explainer insert (10–60 s) that needs a designed film look: a satellite briefing of where
  something happened, an investigation of a viral clip, a newsreel flashback, a teardown of how a machine works.
- **Don't** use it for single overlays, stamps, counters or charts inside the newsroom-paper system — build those in
  HyperFrames so the episode keeps one look.
- **Don't** mix a Lemo look into an episode without a story reason; say the reason on the show-why sheet.
- Styles marked ✦ need a paid image generator → written quote and owner's yes first.

## Pick by the story

| Story need | Styles to reach for first |
|---|---|
| Breaking / world news | `news-package`, `caption-news`, `countdown` |
| Where it happened | `satellite-briefing`, `dataviz` (maps), `transit-map` |
| What really happened in a viral clip | `visual-investigation`, `telestrator`, `archive-lighttable` |
| Numbers | `dataviz`, `data-physical`, `spreadsheet` |
| How a machine works | `teardown`, `hardcore-info`, `precise-mechanism`, `blueprint`, `iso-infographic` |
| Quick concept | `whiteboard`, `stick-explainer`, `sketchnote`, `ipad-sketch`, `flat-space-explainer` |
| AI / tech | `dark-keynote`, `hologram-hud` |
| History / flashback | `newsreel`, `halftone-dossier`, `comic-history` |
| Dramatic / serious | `dark-documentary`, `kino-montage` |

## Fitting a Lemo insert into the house system

- Re-colour to the house palette where the style allows (most accept palette tokens in `style.json`).
- Keep the source-line rule and the verdict stamps.
- Bridge in and out with the chapter chip so the viewer knows it is a segment.
- Show the owner the style's frame from `podcast/reference/lemo-styles/frames/` on the show-why sheet.

## Licence

Films we make with it are ours, commercial use included. Its docs and prompts are CC BY-NC: fine to follow for our
films, not to resell.
