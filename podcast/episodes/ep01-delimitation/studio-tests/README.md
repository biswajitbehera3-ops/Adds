# Studio tests (HeyGen Conversation video, Avatar 6 Turbo)

| Test | Result | Cost |
|---|---|---|
| Full 12-line intro, `language: "Hindi"` (video 8b6661cc…) | FAILED, no error message | 0 |
| First 2 lines, language left to auto-detect (video 4999d290…) | OK, 10.4 s, 1920×1088, 25 fps | 4 credits (545 → 541) |

## librosa check of the 2-line test
- 35 words in 7.8 s of speech = **4.5 words/s while speaking** (3.4 w/s overall). Target for easy listening: ~2.5-3.0. **Too fast.**
- Pauses: 0.33-0.35 s inside lines, 0.84 s at the speaker change (good).
- Kenny: median 247 Hz, pitch range 11.9 semitones (lively). Ginny: median 178 Hz, range 9.1 semitones (lively, not flat).
- Levels: Kenny -21.5 dB, Ginny -18.4 dB (3 dB apart; fixed in the loudness pass).
- Cost works out at ~0.4 credits/second → the 40 s intro ≈ 16 credits; the full 3 min studio ≈ 70 credits.
