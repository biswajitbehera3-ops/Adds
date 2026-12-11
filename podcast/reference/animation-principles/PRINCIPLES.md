# The 13 animation principles, and how we apply them

Source: a reference video the owner shared on 2026-12-11 (EarnEdits, about 80 s, vertical). I watched it at 2 frames a second and transcribed it with Whisper. Below: what it teaches, how the video itself is built, where our own graphics break each rule, and the fix we use from now on.

## What the narrator says (transcript)

| Time | Principle | His line |
|---|---|---|
| 0:13 | 1. Timing & spacing | "Control how long a movement takes and how its speed changes." |
| 0:19 | 2. Anticipation | "Prepare the viewer before the main movement." |
| 0:22 | 3. Ease in & ease out | "Make movements accelerate and decelerate naturally." |
| 0:27 | 4. Squash & stretch | "Add flexibility and impact by changing an object's shape." |
| 0:31 | 5. Follow through | "Let secondary parts continue moving even after the main object stops." |
| 0:36 | 6. Arcs | "Use curved paths to make movements feel more natural." |
| 0:40 | 7. Staging | "Direct the viewer's attention towards what's important." |
| 0:43 | 8. Straight ahead & pose to pose | "Either build movement continuously or plan key positions first." |
| 0:49 | 9. Secondary action | "Add small supporting movements to make animations more complete." |
| 0:54 | 10. Slow in & slow out | "Give transformations a gradual beginning and ending." |
| 0:58 | 11. Exaggeration | "Make important movements more noticeable." |
| 1:01 | 12. Solid form | "Maintain consistent geometry, perspective and spatial relationships." |
| 1:06 | 13. Appeal | "Make every animation visually engaging and satisfying." |

**Hook (0:00):** a question, "Ever wondered why some animations feel so smooth… while others just look like objects moving on a screen?". **Payoff (0:06):** "The difference is…". **Close:** "Now it's your turn".

## How the video itself is edited

- **One container for every item.** All 13 principles play inside the same retro "File Manager" window.
  - The viewer learns the frame once, then only reads the new title and watches the new demo.
  - For us: every claim in the claim check sits in the same WhatsApp-style card, and every state in the same paper card.
- **Same rhythm for each item, about 4–5 s:**
  1. The window slides or blurs in.
  2. The label "(N) Animation Principle" appears.
  3. The title types word by word.
  4. The demo plays on a plain white ground, one black shape doing one thing.
  5. A blur-out leads into the next window.
- **The demo shows the idea, not decoration.** Two things make the motion itself visible:
  - ghost trails (onion skins);
  - dashed motion paths drawn behind the ball.
- **Hook before content.** A question, then the promise "13 principles", then the list. The list is numbered, so viewers know how much is left.

## Where our graphics break the principles (v1/v2 collage, cold-open boards)

| Principle | What we do now | What we do from now on (GSAP) |
|---|---|---|
| Timing & spacing | Some holds are too short to read (the counter in v2 shot 9 is only on for 1.5 s) | Hold reading text at least 0.5 s plus 0.3 s a word. Contrast speeds: a fast arrival, a slow push. |
| Anticipation | Papers and stamps arrive with no warning | Pull back 0.12–0.18 s first: the paper lifts back before flying, the stamp rises before slamming |
| Ease in & out | Arrivals use `expo.out` (good), but some exits are hard cuts | Arrive on `expo.out` or `power3.out`, leave on `power3.in`. Camera moves use `power2.inOut`. |
| Squash & stretch | The stamp only scales down | Stretch while falling (`scaleY 1.18, scaleX .9`), squash on impact (`scaleY .82, scaleX 1.14`), settle with `elastic.out(1,.45)` |
| Follow through | Papers stop dead | Overshoot the rotation 2–3° and settle (`back.out(2.2)`). Tape and torn strips lag the paper by 0.05 s. |
| Arcs | Papers fly in straight lines | Ease x and y differently (x `power3.out`, y up then down with keyframes) so the path curves |
| Staging | Shot 11 gives two papers equal weight | One focal point per beat: dim the rest about 25% while the key item acts |
| Straight ahead / pose to pose | All pose to pose | Keep pose to pose for layout. Use straight-ahead for organic marks: the pen circle, the highlighter, ink. |
| Secondary action | None | Ink spatter on the stamp, the paper bouncing under the stamp, a shadow growing as the paper lifts |
| Slow in & slow out | Counters `power2.out` | Counters and colour floods use `power2.inOut`, then a small 1.12× pop when they land |
| Exaggeration | Weak shake on the stamp | A bigger, 6-step camera hit on the one most important beat per chapter only |
| Solid form | Shadow offsets vary (14/18, 16/20, 18/22) | One light: every shadow falls down-right at 16/20 px, and grows with height |
| Appeal | Fine | Keep: one palette, one font set, one paper texture across the whole episode |

## The demo

`demo-hf/before_after.mp4` shows the same beat side by side: the paper lands, the FAILED stamp hits, the 298/352 counter runs.
- **Left:** how v2 does it.
- **Right:** with the principles applied.

The source is `demo-hf/index.html`, a HyperFrames project; render it with `hyperframes render`.
