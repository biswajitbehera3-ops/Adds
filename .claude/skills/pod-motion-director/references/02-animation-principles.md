# 02 · The 13 animation principles (owner's tutorial) — and how we apply them

Source: a principles tutorial the owner shared (EarnEdits, about 80 s, vertical), watched at 2 frames a second and
transcribed. Our longer notes and a before/after demo: `podcast/reference/animation-principles/PRINCIPLES.md` and
`demo-hf/before_after.mp4`. Recipes as code: `assets/templates/gsap-recipes.js`.

Why this matters: the owner's complaint about early drafts was that graphics looked like "objects moving on a
screen". The principles are what makes motion feel designed. Apply all thirteen to every build; the review checklist
tests each one.

## The principles, the tutorial's line, our rule, and the usual mistake

| # | Principle | Tutorial line | Our rule | Typical failure we made |
|---|---|---|---|---|
| 1 | Timing & spacing | "Control how long a movement takes and how its speed changes." | Reading holds ≥ 0.5 s + 0.3 s/word. Contrast speeds: fast arrival (0.35–0.6 s), slow push (3–8 s). Beats land on the spoken word, not before it. | A counter on screen for 1.5 s – nobody could read it. |
| 2 | Anticipation | "Prepare the viewer before the main movement." | 0.12–0.18 s wind-up opposite to the move: paper lifts 12 px and rotates −1° before flying; stamp rises 40 px before the slam; camera eases back 2% before a punch-in. | Papers and stamps arriving with no warning. |
| 3 | Ease in & out | "Make movements accelerate and decelerate naturally." | Entrances `expo.out` / `power3.out`. Exits `power3.in`, 40–50% of the entrance time. Camera `power2.inOut`. Linear only for constant drift. | Hard-cut exits; linear slides. |
| 4 | Squash & stretch | "Add flexibility and impact by changing an object's shape." | Falling: `scaleY 1.18, scaleX .9`. Impact: `scaleY .82, scaleX 1.14` for 0.06 s. Settle: `elastic.out(1,.45)` 0.5 s. Counter digits pop 1.12× on landing. Keep volume roughly constant. | Stamp only scaled down. |
| 5 | Follow-through | "Let secondary parts continue moving after the main object stops." | Overshoot rotation 2–3° then settle with `back.out(2.2)`. Tape, torn strips and shadows lag the parent by 0.05 s. | Papers stopping dead. |
| 6 | Arcs | "Use curved paths to make movements feel more natural." | Animate x and y with different eases (x `power3.out`, y `power2.out` with an up-then-down keyframe) or use a motion path. Never a straight diagonal flight. | Clippings flying in straight lines. |
| 7 | Staging | "Direct the viewer's attention towards what's important." | One focal point per beat. Dim the rest to 65–75% opacity (or a 25–35% paper-coloured veil) while the hero acts; restore after. Camera favours the hero. | Two papers with equal weight on the same beat. |
| 8 | Straight ahead & pose to pose | "Either build movement continuously or plan key positions first." | Pose to pose (keyframes) for layout and objects. Straight ahead for organic marks: pen circles, highlighters, underlines, ink – drawn with stroke-dashoffset at hand speed (≈ 0.4–0.8 s per stroke). | Everything keyframed; marks looked robotic. |
| 9 | Secondary action | "Add small supporting movements to make animations more complete." | Ink spatter on a stamp hit, the paper bouncing 4 px under it, dust/paper particles on a slam, shadow growing as an object lifts, a tick sound per counter step. | No supporting motion at all. |
| 10 | Slow in & slow out | "Give transformations a gradual beginning and ending." | Counters, colour floods, scale and opacity changes `power2.inOut`; numbers land with a 1.12× pop. | Counters on `power2.out` racing then stopping. |
| 11 | Exaggeration | "Make important movements more noticeable." | One big hit per chapter: a 6-step camera shake (±14 px, decaying), 1.25× punch-in, flash of `--yes` at 20%. Everything else stays calm so the hit means something. | Weak shake everywhere – nothing stood out. |
| 12 | Solid form | "Maintain consistent geometry, perspective and spatial relationships." | One light (top-left), one shadow recipe, one perspective for 3D maps, consistent dot sizes per board. | Shadow offsets 14/18, 16/20, 18/22 in one film. |
| 13 | Appeal | "Make every animation visually engaging and satisfying." | One palette, one font set, one texture, whitespace, rounded corners 12–24 px, satisfying sounds on actions. | Mixed looks across chapters. |

## How the tutorial itself is edited (copy this grammar)

- **One container for every item.** All 13 principles play inside the same window; the viewer learns the frame once
  and only reads the new content. For us: every viral claim in the same WhatsApp-style card; every state in the same
  paper card; every chapter chip in the same place.
- **Same rhythm per item, 4–5 s:** container arrives → numbered label → title types word by word → one demo → blur
  out into the next. A numbered list tells viewers how much is left.
- **Show the motion itself:** ghost trails (onion skins) and dashed motion paths make the idea visible. Use them when
  explaining movement (seats moving between states, votes flowing).
- **Hook before content:** a question ("Ever wondered why…?"), a promise ("13 principles"), then the list; close with
  a call to act ("Now it's your turn").

## Timing table (default durations)

| Action | Duration | Ease |
|---|---|---|
| Wind-up (anticipation) | 0.12–0.18 s | `power2.out` |
| Object arrival | 0.35–0.6 s | `expo.out` |
| Object exit | 0.2–0.3 s | `power3.in` |
| Stamp fall + hit + settle | 0.18 + 0.06 + 0.5 s | `power4.in` → set → `elastic.out(1,.45)` |
| Highlighter wipe | 0.5–0.7 s | `power2.inOut` |
| Underline / pen stroke | 0.4–0.8 s | `power1.inOut` |
| Counter roll | 0.8–2.0 s (longer for bigger jumps) | `power2.inOut` + 1.12× pop |
| Dot fill (per dot) | 0.004–0.01 s stagger | `power2.out` |
| Camera push (drift) | 3–8 s | `none` / `sine.inOut` |
| Camera punch-in | 0.5–0.7 s | `power2.inOut` |
| Light-leak transition | ≤ 6 frames | — |
| Reading hold | 0.5 s + 0.3 s per word | — |

## Self-test before render

For each beat ask: Where does the eye go (7)? Did it get a warning (2)? Does it curve (6)? Does it settle (5)? Did
something support it (9)? Is it on the word (1)? Is this the one hit of the chapter, or should it be calmer (11)?
