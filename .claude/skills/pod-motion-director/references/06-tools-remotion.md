# 06 · Remotion: studio edit, captions, overlays, assembly

Remotion (`podcast/remotion`) is the editor: it cuts the HeyGen studio clips into camera setups, places captions,
lays graphics over studio shots and assembles the episode. Load `pod-render` and `pod-captions` for their full
procedures. Always render with `--browser-executable=/opt/pw-browsers/chromium`.

## What already exists

| Composition | What it is |
|---|---|
| `Cam-wide`, `Cam-twoShot`, `Cam-genius`, `Cam-questioner`, `Cam-table` | Camera setups cut from the locked studio plate (`src/studio/CameraSetups.tsx`, `SETUPS`) |
| `Cam-geniusVertical`, `Cam-questionerVertical`, `Cam-stackedVertical` | 9:16 setups for Shorts |
| `StudioPushIn`, `StudioWide/Left/Right/High` | Moves and stills of the studio |
| `PodCaptions` | Word-by-word Hinglish captions, transparent; data from `pod.py captions` → `public/captions/<name>.json` |
| `SetupsReel` | Preview of all setups |

Ginny (the Genius) is on the left armchair; Kenny (the Questioner) on the right sofa. Caption colours: Ginny
yellow/amber, Kenny blue/teal (match the house palette).

## Camera grammar for the studio (from Raj Shamani, `rs01`–`rs06`)

- Cut on **who speaks or who reacts**. A reaction shot of the listener after a bold line is a cut, not a hold.
- Wide shot for channel moments (greeting, show name, CTA) — owner rule.
- Singles for long explanations; close-ups for the key line or the punchline; two-shot for back-and-forth.
- Never hold one studio angle more than ~6 s outside hook and CTA; a slow push (1.00 → 1.06 over the shot) keeps a
  hold alive.
- Punch-in (1.0 → 1.15 in 0.3 s) on a joke's last word; cut to the listener for the laugh.
- Before a full-screen graphic, punch in on the speaker's face for one beat, then cut on the key word.

## Overlays on studio shots

- Small facts during talk go over the **wide or high shot** in a white card (≤ 45% of frame), not full screen
  (`rs03`, `rs05`). Never over a face; never in the caption zone (bottom 20%).
- Build the graphic in HyperFrames as transparent WebM (`pod.py fx` route or HyperFrames alpha render), then place
  it in Remotion with `<OffthreadVideo transparent>` or composite with `pod.py overlay`.
- Name tags on the hosts: once per episode, at the greeting.

## Assembly order (the edit decision list lives in one file)

1. One timeline file per episode (JSON or TSX array): each item = `{start, end, source, setup|graphic, notes}`. Every
   cut, graphic and word lives there; re-rendering gives the same video.
2. Studio clips → camera setups per the beat sheet.
3. Full-screen graphics (HyperFrames MP4s) as sequences at their beat times.
4. Overlays (transparent WebM) on top.
5. Captions (`PodCaptions`) on top of studio shots, off during full-screen boards that carry their own text.
6. Sound: voice, then sfx stems from the graphics, then music bed with ducking (`pod-sound`).
7. Render → `pod.py loudnorm` to −14 LUFS → `pod.py check` → `pod-review-gate`.

## Gotchas

- Use `OffthreadVideo` for long sources; `Video` stutters on long renders.
- Keep fps consistent (30) between HyperFrames renders and Remotion, or graphics drift.
- Still-check first: render `--frames` for one frame inside each beat before the full render.
