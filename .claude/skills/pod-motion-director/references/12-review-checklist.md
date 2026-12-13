# 12 · Review checklist (stills before render, frames after)

Run on the snapshot sheet (one still inside every beat + the middle of every transition) before rendering, and on
the render's contact sheet after. Fix every ✗ before sending. Then run `pod-review-gate` for the full gate.

## Per frame

- [ ] One focal point; the eye knows where to go in under 1 s.
- [ ] Nothing clipped at the edges; 96 px side margins kept.
- [ ] No text in the bottom 20% (captions) and nothing over a host's face.
- [ ] All text ≥ 28 px, English only, sentence-case titles ≤ 7 words.
- [ ] Colours carry meaning (yes/no/fail/pass); no decorative red or green.
- [ ] Source line present on every data or proof frame.
- [ ] Numbers match the source exactly, with units.
- [ ] Real people only from licensed sources, credited, next to what they actually said or did.
- [ ] Shadows all fall the same way; one paper texture; one font set.

## Per beat (motion)

- [ ] Lands on the spoken word (±2 frames).
- [ ] Anticipation before big moves; arcs, not straight flights; follow-through on landing.
- [ ] Holds long enough to read (0.5 s + 0.3 s/word).
- [ ] Something changes every 2–4 s.
- [ ] Only one exaggerated hit in the chapter.
- [ ] Every visible action has a sound, mixed under the voice.

## Per episode / sequence

- [ ] One visual system from start to end (or an approved DNA card).
- [ ] Proof about every 30 s.
- [ ] Graphics ~45% / hosts ~35% / proof ~20%.
- [ ] No stock registry block shipped as-is.
- [ ] `check` passes; render has no black or frozen frames (`pod.py check`); voice at −14 LUFS.

## Sending to the owner

1. The video (or stills), plus a **what you see** table (time → what happens).
2. The **show-why** sheet for every style choice (reference frame vs ours, the line, why it fits, why not the
   runner-up) — `scripts/show_why_sheet.py`.
3. **Honest limits**: what is estimated, missing or needs a yes (voice, music, clips, credits).
4. One line naming the skills and references used.
5. Ask for numbered notes; apply them together on "go"; new version number.
