# 01 · House style: "newsroom paper"

One system for the whole episode. It came from the owner's scorecard (our first plan mixed six looks and scored 4/10
on visual system; Think School scores 8 with one flat cream system) and was approved with the race-to-two-thirds
build (`podcast/episodes/ep01-delimitation/race-hemicycle/`).

Reference frames that show the target feel: `ts03`, `ts09`, `ts10`, `ts11`, `ts12`, `ts13`, `ts14`, `sj03`, `sj07`.

## Canvas

- 1920×1080, 30 fps for episodes. 1080×1920 for Shorts (same tokens, type +15%).
- Ground `#F6F1E7` + `paper.jpg` texture at 35–50% multiply + a 48 px grid in `rgba(17,20,24,.05)`.
- Camera: the whole board sits in a `#cam` wrapper that drifts (scale 1.00 → 1.04 over the beat, `none` ease) and
  punches in on the hero (1.0 → 1.18, 0.6 s, `power2.inOut`). Never leave a board perfectly still for more than 2 s.

## Colour meaning (never decorative)

| Token | Hex | Means | Never |
|---|---|---|---|
| `--paper` | `#F6F1E7` | ground | — |
| `--ink` | `#111418` | text, lines, dots that are neutral | pure black `#000` |
| `--ink-2` | `#5B6470` | secondary text, source lines, empty dots | body text below 28 px |
| `--yes` | `#E2BC3F` | yes, government, the thing that grows, highlighter | as a background fill for whole boards |
| `--no` | `#3373CD` | no, opposition, the other side | for "bad" (blue is a side, not a judgement) |
| `--fail` | `#D23B32` | FAILED, FALSE, "54 short", red underline | anything else |
| `--pass` | `#1F6B3A` | PASSED, TRUE, "+10 over" | anything else |
| `--white` | `#FFFFFF` | clipping paper, cards | the ground |

Rule: if a viewer asked "why is this yellow?" the answer must be one of the meanings above.

## Type

| Role | Font | Size (1080p) | Notes |
|---|---|---|---|
| Board title | Inter 800 | 64–80 px | Sentence case, top-left at (96, 84). Max 7 words. |
| Big number | League Gothic | 180–360 px | Counters, years, "2/3". Tabular feel; animate with a counter, never swap text. |
| Label | Inter 700 | 32–44 px | Dots legends, state names, chip text. |
| Source line | Inter 500 | 28 px, `--ink-2` | Bottom-left at y = 1010. "Source: The Hindu, 2 Dec 2026". |
| Masthead | Playfair Display 900 | 72–120 px | Only for our own made-up paper, never imitating a real masthead. |

Fonts load locally from `assets/fonts/` in each project (no CDN). English only on screen; Hinglish lives in captions.

## Building blocks (use these before inventing)

1. **Dot field** – circles 14–22 px, gap 6–8 px. Neutral dots `--ink-2` at 35%; filled dots take a meaning colour.
   Fill order follows the story (left to right for "yes", right to left for "no"). Stagger 0.004–0.01 s per dot.
2. **Hemicycle** – 540 seats on 11 rows (see race-hemicycle `index.html` for the exact geometry); dashed "needed"
   line through the arc; chip with the gap ("54 short" red, "+10 over" green).
3. **Two-box compare** – equal boxes, same scale, 160 px gutter, labels above, numbers below (`ts14`, `ts20`).
4. **Bars** – horizontal for names, vertical for years; the delta marked with a bracket and a label (`ts13`).
5. **Timeline** – a 4 px ink line, dots at events, years above in League Gothic, captions below; brackets for spans
   ("25 years") (`ts09`). Year dial for long jumps (`ts18`).
6. **Numbered chip** – dark square `--ink` 72 px with the number in `--yes`, topic text beside it (`ts06`).
7. **Clipping** – the real screenshot on a white card, 3° tilt, drop shadow 16/20 px blur 30, tape strips, highlighter
   wipe (yellow at 55% multiply, `power2.inOut` 0.6 s) or red underline drawn with stroke-dashoffset (`sj07`, `ts17`).
8. **Stamp** – rounded rectangle border 10 px, Inter 900 caps, rotated −8°, colour by verdict, ink texture mask.
9. **Name tag** – yellow label with name in ink caps, a small second line for party/role (`dr08`, `dr03`).
10. **Cut-out person** – licensed photo, white 8 px outline, shadow; arrives on an arc with follow-through (`ts06`).
11. **Icon figure** – flat circle-head figures in ink/yes/no for people in diagrams (`ts12`, `ts15`).
12. **Source line** – every data or proof frame, always.

## Layout grid

- 12 columns, 96 px margins, 24 px gutters. Title band top 200 px. Caption-safe bottom 20% stays empty.
- One hero per board, at the optical centre (slightly above middle). Supporting items are smaller and dimmer.
- When the board sits over studio footage (Remotion overlay), use a white card with 24 px radius instead of the full
  paper ground, max 45% of the frame, never over a face.

## Light and depth

- One light from top-left: shadows `16px 20px 30px rgba(17,20,24,.28)`; lifted objects grow to `28px 36px 50px`.
- Paper objects can tilt ±4°; nothing rotates more unless it is falling.
- 3D (three.js) boards use the same palette, an orthographic-ish camera (FOV ≤ 30°) and the same light direction.

## Copy rules on screen

- Max 7 words per title, max 3 lines per board besides labels.
- Numbers exactly as the source states them; units always shown ("363–166 votes", "₹2 lakh crore").
- Dates as "17 April 2026" (no ordinals).
