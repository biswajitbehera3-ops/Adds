# Studio master plate (locked)

`studio_master_v1.png` is the channel's studio room, chosen by the channel owner (option C).

- Made with: SDXL 1.0 base + madebyollin/sdxl-vae-fp16-fix (CreativeML OpenRAIL++-M, commercial use allowed), on Kaggle.
- Source: `podcast/kaggle/characters/make_characters.py`, job `studio`, seed 2, 1344×768, 32 steps, guidance 7.0.
- Re-running that job with the same seed and model versions reproduces it.

Seating plan: the Genius sits in the blue armchair (left of the table); the Questioner sits on the navy sofa with the yellow cushions (right).

Known limits of v1: one camera angle only; 1344×768 (needs upscaling for 1080p/4K); the items on the table are not clearly podcast microphones.

## v1 brightened (owner request, 2026-12-07)
`studio_bright_F.jpg` — same room, lighter and without haze: dark-channel-prior dehaze (omega 0.85), then a shadow
gamma of 0.45 on the L channel with the black point kept (no milky lift), a little high-pass detail, saturation ×1.15,
light unsharp mask; upscaled Lanczos to 1920×1080. Brightness 0.23 → 0.30, contrast 0.25. Free, local (OpenCV).
(An earlier gamma+CLAHE version was brighter, 0.39, but looked foggy; owner rejected it.)
Seating unchanged: Genius = blue armchair (left), Questioner = navy sofa (right).

## Studio with both hosts — v1 (2026-12-07)
`studio_hosts_v1.png` (1920×1088) — HeyGen create_image, gpt-image-2.6, 2 credits (551 → 549). Prompt: `STUDIO_HOSTS_PROMPT.md`.
References: studio_bright_F (asset 3b41eea1…), Ginny portrait (25e34a08…), Kenny portrait (5b82f120…).
Ginny in the blue armchair (left), Kenny on the navy sofa (right), two mics below their chins, chai, notebook.
This is the image the HeyGen Conversation video animates.
Note: Kenny's "?" chest emblem did not come through (hidden by the angle); everything else is on-model.
`studio_hosts_v2.png` — edit of v1 (2 credits, 549 → 547): mics and chai removed, Kenny holds a phone, his "?" emblem added.
`studio_hosts_v3.png` — edit of v2 (2 credits, 547 → 545): table dressed with notebook + pen, folded newspaper (no readable text), bowl of namkeen, small succulent, brass bell; everything low, faces clear. **Current master for the studio video.**
  Phone screen glow on Kenny turned down locally (OpenCV, free): halo lightness pulled to the jacket's level within ~110 px of the phone, skin untouched.
  2026-12-07 (owner): remaining phone glow removed completely (lightness and colour pulled to the jacket teal), the "?" chest badge removed (inpainted). This file is what HeyGen animates (asset 831599e4…).
`studio_hosts_v4_kenny_eyes.png` — edit of v3 (2 credits, 529 → 527): Kenny's eyes ~1/3 smaller, almond shape, same expression; everything else unchanged. Candidate for the next studio clips (owner to approve). Before/after: `kenny_eyes_before_after.jpg`.
