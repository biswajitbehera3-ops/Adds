# EP01 cold open render (0-42 s)

How `ep01_coldopen_vN.mp4` is made. It is free and runs locally.

1. `node capture.cjs FRAMES` captures two things:
   - Board 1 and Board 2 from `reference/motion-options/handdrawn/motion.html`, re-timed to Ginny's speech pauses.
   - The transparent hand-drawn cards from `overlays.html`.
2. `python3 captions.py` writes the caption timings. Then render the caption layer:
   `npx remotion render src/index.ts PodCaptions FRAMES/captions.mov --props='{"file":"ep01_coldopen"}' --codec=prores --prores-profile=4444 --pixel-format=yuva444p10le --image-format=png --browser-executable=/opt/pw-browsers/chromium`
   (run it in `podcast/remotion`).
3. `./render.sh FRAMES OUT.mp4` builds the video:
   - joins the HeyGen clips c01-c05;
   - cuts to the Kenny close-ups (16.92-20.0 and 28.72-32.5);
   - lays the boards over 12.96-16.92 and 20.0-28.72;
   - adds the cards and captions;
   - sets the voice to -14 LUFS.

Known limits:
- Caption word times are spread evenly inside each measured speech run; there is no word-level speech recognition yet.
- There is no music or sound effects.
