# 10 · Sound design for motion graphics

The owner singled out Nitish Rajput's sound: effects matched to what happens on screen. Rule: **every visible action
gets a sound**, mixed under the voice. Full sound pass procedure: `pod-sound`.

## Action → sound

| Action | Sound | Length | Level vs voice |
|---|---|---|---|
| Object flies in | soft whoosh (pitched to speed) | 0.2–0.4 s | −18 to −22 dB |
| Paper / clipping lands | paper slap + rustle | 0.15–0.3 s | −16 dB |
| Stamp hit | low thud + ink "tsk" | 0.25 s | −12 dB (the loudest sfx) |
| Counter step | tick (one per visible change, max ~12/s) | 0.03 s | −24 dB |
| Counter lands | small pop / ding | 0.2 s | −18 dB |
| Highlighter wipe | marker squeak | matches wipe | −22 dB |
| Pen / underline | scribble | matches stroke | −22 dB |
| Dot fill wave | soft granular patter | matches fill | −26 dB |
| Calendar / page flip | page flip | 0.25 s | −18 dB |
| Camera punch-in / chapter hit | sub boom + riser before | 0.6 s | −14 dB |
| Light-leak transition | short swell | 0.3 s | −20 dB |
| Name tag pop | soft click | 0.08 s | −22 dB |

Place sound 1–2 frames **before** the visual contact for hits (the ear leads the eye).

## Where sounds come from

- Synthesised in code (ours, free): `podcast/episodes/ep01-delimitation/collage-ch3-v2/assets/sfx/` (whoosh, paper,
  stamp, flip, tick, scribble). Make new ones the same way (numpy noise + envelopes + filters).
- Epidemic Sound (licensed): search freely; **download only with the owner's yes**.
- `hyperframes:media-use` for other free sources; check each licence.

## Music bed

- One bed per chapter; change the cue at every chapter turn; drop the bed to silence for the one big hit.
- Duck music 8–12 dB under speech (sidechain or volume automation).
- Final mix: voice at −14 LUFS integrated, true peak ≤ −1 dBTP (`pod.py loudnorm`).

## Sync

- Get onsets/word times with Whisper or `librosa.onset.onset_detect`; snap graphic beats to them.
- Beat-synced cuts for montage sections (teasers) — `video-shotcraft` has the method.
