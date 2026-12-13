# 03 · Picking the right effect for a script line

The job: for every beat, choose the one visual that makes the sentence understood with sound off, in the house
system, and that keeps the screen changing every 2–4 s. Pick by what the line **does**, not by what looks cool.

## Step 1 — classify the line (one tag per beat)

| Tag | The line… | Example (EP01) |
|---|---|---|
| NUM | states or changes a number | "543 se lagbhag 816" |
| VOTE | is about a vote, majority, threshold | "352 chahiye the, 298 mile" |
| CMP | compares two things or then vs now | "Kerala 17 lakh vs Bihar 26 lakh per MP" |
| TIME | walks through dates, laws, freezes | "1976 freeze, 2001 extended, 2026…" |
| GEO | says where | "South ke states" |
| SYS | explains who controls / a process | "commission kaun banata hai" |
| IDEA | needs an analogy to click | gerrymandering |
| NEWS | reports an event with a date | "1 December ko Lok Sabha mein pass" |
| QUOTE | repeats what someone said | "PM ne 'pehla failure' kaha" |
| WHO | introduces a person | "Amit Shah ne bill rakha" |
| SHARE | a percentage or proportion | "two-thirds" |
| CLAIM | a viral claim to verify | WhatsApp forward |
| TURN | moves to a new chapter/question | "Ab sawaal ye hai…" |
| TALK | host banter, joke, reaction | Kenny's jokes |
| HOOK | the first 5–20 s | cold open |

## Step 2 — choose from the matrix

| Tag | First choice | Runner-up (when to switch) | Tool | Reference frames | EarnEdits category to study |
|---|---|---|---|---|---|
| NUM | Rolling counter on a dot field or timeline, number in League Gothic | Big number slam full-frame (only for the hook or the one chapter hit) | HyperFrames | `ts03`, `ts18`, `sj08` | Mo-graph Edits |
| VOTE | Dot hemicycle + dashed needed-line + gap chip + verdict stamp | Dot row (100 dots, 67 yellow) when seats aren't the point | HyperFrames | `ts11`, `dr12`, `dr13` | VOX Edits |
| CMP | Two equal boxes, dots or bars on one scale, delta bracket | Split screen of two clippings (when comparing statements) | HyperFrames / Manim | `ts13`, `ts17`, `ts18`, `sj06` | VOX Edits |
| TIME | Dot-and-line timeline with brackets ("25 years") | Year dial over a map (long jumps, `ts15`); calendar flip (single date) | HyperFrames | `ts09`, `ts15`, `nr06` | Storytelling Edits |
| GEO | Flat state map with dot fills and labels | 3D tilted terrain map with glow outlines and pins (drama, conflict, movement) | HyperFrames (+ three.js); Lemo `satellite-briefing` | `ts07`, `ts04`, `dr05`, `nr02`, `nr05`, `nr07`, `nr10` | Mo-graph Edits |
| SYS | Icon figures building one by one with influence lines | Flow diagram with arrows (process steps) | HyperFrames / Manim | `ts12`, `ts16` | VOX Edits |
| IDEA | One analogy built in 20–30 steps on the words, one continuous scene, no cuts | Stick/whiteboard explainer insert (Lemo `whiteboard`, `stick-explainer`) | HyperFrames / Lemo | `ts10` | Storytelling Edits |
| NEWS | Date chip + real headline clipping + highlighter + stamp | Newspaper stack (two papers slide over each other) | HyperFrames | `dr02`, `dr07`, `sj07`, `ts14`, `nr03` | Viral Edits |
| QUOTE | Article screenshot, quote highlighted, credited photo or cut-out | Quote card over a photo (`dr06`) | HyperFrames | `dr06`, `nr12`, `ts05` | Viral Edits |
| WHO | Licensed cut-out + yellow name tag + party/role line | Red circle + tag on an archive group photo (`dr09`) | HyperFrames | `dr08`, `dr03`, `dr09`, `sj04` | Storytelling Edits |
| SHARE | Ring that fills to the number | Dot row / icon row (`rs03`, `rs05`) | HyperFrames | `dr10`, `rs03`, `rs05` | Mo-graph Edits |
| CLAIM | Same WhatsApp-style card every time → verdict stamp → "what the record says" | Social-post card (claim came from X) | HyperFrames | our claim card (see `collage-ch3-v2`) | Viral Edits |
| TURN | Numbered chip + chapter title, 1.5 s | Light-leak flash ≤ 6 frames (Dhruv signature; max once per chapter) | HyperFrames | `ts06`, `dr04` | Retro / Viral Edits |
| TALK | Studio crops cut on who speaks **or reacts**; punch-in on the joke | Graphic over the wide shot for a quick fact | Remotion | `rs01`–`rs06` | — |
| HOOK | Exact date + real proof + the biggest number, 3–4 cuts in 10 s | Reversal ("…and 30 days later") built on two headlines | HyperFrames + Remotion | `ts01`, `ts02`, `dr02`, `nr01` | Viral Edits |


## Step 3 — check the beat against the rhythm

- **Changes every 2–4 s.** If a board holds longer, add build steps (one per spoken clause), a punch-in, or a cut to
  a host reaction.
- **Alternate sources of attention:** graphic → host → proof → graphic. Never three graphics of the same type in a
  row; never the hosts alone for more than ~6 s outside hook and CTA.
- **Proof every ~30 s.** If 30 s pass with no headline, document or clip, the next NEWS/QUOTE/NUM beat gets one.
- **One hit per chapter.** Only the most important beat gets exaggeration (principle 11).

## Step 4 — "how to find the right-choice effect" when the matrix doesn't fit

1. Write the line's job in five words ("show the gap is growing").
2. Search the reference frames (`assets/reference-frames/INDEX.md`) for the same job. Take the grammar.
3. Search the Lemo guide (`podcast/reference/lemo-styles/`, frames per style) if the beat is a whole insert.
4. Search the HyperFrames registry (`hyperframes:hyperframes-registry`) for a part to restyle.
5. Look at the matching EarnEdits category previews (`references/13-earnedits.md`) for a motion idea.
6. Sketch two options as stills, score them with the rubric below, pick the higher, show why.

## Scoring rubric (use for every option; ship only ≥ 16/20)

| Criterion | 0 | 2 | 4 |
|---|---|---|---|
| Clarity: sound-off viewer gets the point | no | partly | yes, in 1 s |
| Motion: follows the principles | slides/linear | some | all relevant ones |
| System: matches house style | another look | mostly | exactly |
| Proof: source/visual evidence | none | source line | real clipping/document |
| Eye-catch: would stop a scroller | flat | okay | strong hero + hit |

## Effect durations that work (from the studied videos)

| Effect | Typical on-screen time |
|---|---|
| Headline clipping with highlight | 2.5–4 s |
| Name tag on a person | 1.5–2.5 s |
| Counter / big number | 2–3 s (plus hold) |
| Hemicycle race | 8–20 s with steps every 2–3 s |
| Analogy scene (gerrymander village) | up to 120 s, ~30 build steps, no cuts |
| Light-leak transition | 4–6 frames |
| Chapter chip | 1.5–2 s |
| Real news clip (proof) | 4–15 s, subtitled |
