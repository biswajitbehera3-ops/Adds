# EP01 — which skill builds which graphic, and why
v1 · 2026-12-06 · awaiting owner approval (nothing generated yet)

Rule: **all on-screen text in English.** Verdicts: TRUE / FALSE / HALF TRUE / NOT KNOWN YET / ALLEGATION — NO PROOF.

## The tools compared
| Skill | Strength | Weakness | Best for |
|---|---|---|---|
| **pod-manim** (Manim) | exact numbers, positions and counts; charts, seat diagrams, step-by-step logic | geometric look, not hand-drawn people | hemicycle, bars, scales, the picnic grouping |
| **lemo-opuscar** (99 film styles) | complete art-directed looks: paper, marker, archive, maps, isometric | each style has its own palette, must be forced to ours | analogies, history, maps, process diagrams |
| **video-shotcraft** (150 shot recipes) | polished camera moves, title builds, card reveals, page-turn transitions | built for product promos (UI screens) | openings, card reveals, chapter transitions |
| **pod-effects** (HyperFrames) | short transparent overlays: odometer, stamps, kinetic words | 1-3 s pieces only | number pops, verdict stamps, the hook |
| **pod-motion-library** | channel's named styles + rules (1 effect per ~8 s, never on a face) | a catalogue, not a renderer | choosing and limiting effects |
| **librosa** | word and beat onsets from the audio | analysis only | landing every pop on the exact word |
| **Remotion** (pod-render) | assembles everything with the hosts, captions, sound | — | the final edit, quote cards |

## Scene by scene
| # | Scene | Chosen | Compared with | Why this one |
|---|---|---|---|---|
| G01 | Hook "543 → 816" | **shotcraft `lead-word-zoom-assemble` + pod-effects odometer** | pod-effects kinetic-hook alone; lemo `text-flash-cuts` | the number must *transform* 543→816 — a zoom-assemble title plus the rolling digits does that; kinetic-hook only slams words; text-flash-cuts needs a paid image generator |
| G02 | Chapter roadmap (reused 5×) | **shotcraft `timeline-travel`** | lemo `transit-map`; HyperFrames list | a camera travelling along a path to the next chapter gives the "progress" feeling; transit-map is saved for the ending (G14) so it stays special |
| G03 | School = constituency, morph into India | **lemo `marker-paper`** | Manim; lemo `stick-explainer` | hand-drawn marker on paper matches our hosts' 2D world and suits a kid-simple analogy; Manim draws shapes, not cute classrooms; stick figures look too basic next to our hosts |
| G04 | 1971 → 2026 freeze history | **lemo `halftone-dossier`** | lemo `newsreel`; shotcraft `timeline-travel` | a halftone case-file says "old official records" and sits on paper like our world; newsreel is 1920s black-and-white (wrong era, kills our colours) |
| G05 | South vs north map + pizza | **lemo `dataviz` (map) + Manim (pizza)** | Manim map; hand-drawn map | dataviz draws real state shapes from map data with clean labels; the pizza is a counting idea → Manim |
| G06 | One MP = 17 lakh vs 26 lakh | **Manim** | lemo `data-physical` | two exact numbers on balance scales; Manim gets the numbers precise and fast; data-physical looks lovely but is overkill for two values |
| G07 | The two doors | **lemo `iso-infographic`** | Manim; marker-paper | isometric 3D-style doors with little worlds behind them read instantly; reused at April (door 1 red) and December (door 2 green) |
| G08 | Women's 33% seats | **Manim hemicycle** | iso-infographic | seat counts must be exact (one third turning gold); the same hemicycle is reused in G01 and G10 for consistency |
| G09 | April FAILED vs December PASSED | **pod-effects odometer (built) + lemo `news-package` split** | Manim chart | it's a news moment — broadcast-style split with the two vote counters rolling; odometers already approved |
| G10 | What the bill does (5 points) | **Manim bars + shotcraft `card-flip-reveal`** | iso-infographic | +50% per state is exact data → Manim bars; the 5 rules land as cards flipping, one per spoken point |
| G11 | Viral claim check | **pod-effects (phone bubble + "serif stamp")** | lemo `news-package` | short overlay per claim, stamp lands on the verdict word (librosa); English stamps; generic chat UI, no app logos |
| G12 | Gerrymandering picnic | **Manim** | lemo `marker-paper` | kids must move between groups and scores must recount exactly; storyboard approved — text redone in English |
| G13 | Who draws the map | **lemo `iso-infographic`** | Manim flow chart | same isometric family as the doors → the "how the system works" scenes look related |
| G14 | What's next → 2029 | **lemo `transit-map`** | lemo `countdown` | a metro route with "YOU ARE HERE" shows steps left; `countdown` is a real-time split-screen clock, wrong idea |
| G15 | Payoff line | **Remotion quote card** | pod-effects | a calm full card with both hosts; Remotion already holds the hosts and fonts |
| — | Chapter transitions | **shotcraft `page-turn-transitions`** | `print-texture-transitions` | a page turn fits our paper world and signals "new chapter" |

## Consistency guard (senior-dev rules)
1. One palette everywhere: paper `#F6F1E7`, ink `#111418`, amber `#FFC83D`, teal `#2EC4B6`, red `#FF4D4D`, green `#7BC47F` — lemo styles are re-coloured to it.
2. One font pair: Inter Display Black (titles, numbers) + Inter (labels). English only.
3. Shared components built once and reused: hemicycle (G01/G08/G10), doors (G07/G09), host cameo bubble, source tag.
4. Every graphic renders at 1920×1080, 30 fps; transparent WebM when it sits over the studio, full-frame MP4 when it replaces it.
5. Each scene: render → 4 checked frames → screenshot sent to the owner → only then the next scene.
6. Sources on every number; "ILLUSTRATION" on G03, G05 (pizza), G12.
