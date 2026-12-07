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

## Failures explained (2026-12-07)
| Video | Image | Lines | Result |
|---|---|---|---|
| 8b6661cc | cc23425d (15 s old) | 12, language "Hindi" | FAILED |
| b1a97ffd | 831599e4 (15 s old) | 19 | FAILED |
| 89cc08a3 | 831599e4 (ready) | 19 | FAILED |
| ee610e64 | 831599e4 (ready) | 8, no "हा हा", no leading "…", no repeated speaker | FAILED |
| **3bd63e29** | 831599e4 (ready) | **2** | **OK**, 10.6 s, 4 credits (541 → 537) |

**Cause: length.** The Conversation tool fails (silently, no error, no charge) on longer dialogues; 2 lines work.
Every failure was free. Make the studio in 2-line chunks (test 4 next) and join them in the edit.

Clean image confirmed: no phone glow, no "?" badge in the video.
Speed: still **4.45 words/s while speaking** (target 2.5-3) — commas instead of "…" did not slow the voices; pitch range 13.5 st (lively).
Chunk 1 saved locally as `intro_c01.mp4` (not in git).
| aa63543f | 831599e4 (ready) | 12, plain text, NO motion prompt | FAILED → length confirmed as the cause |
| **94bb0f1b** chunk 2 | 831599e4 | 2 (lines 3-4) | **OK**, 6.4 s, 2 credits (537 → 535); 3.6 words/s speaking, pitch range 17.5 st |
Cost so far for short clips ≈ 0.3-0.4 credits per second.
| **e892752f** chunk 3 | 831599e4 | 2 (lines 5-6, long Ginny line) | **OK**, 11.8 s; 3.4 words/s, pitch 15.3 st |
| **235d5db1** chunk 4 | 831599e4 | 2 (lines 7-8) | **OK**, 5.9 s; 3.3 words/s, pitch 15.9 st |
Chunks 3+4 together: 6 credits (535 → 529). Joined preview of chunks 1-4: `intro_c01-04.mp4`, 34.6 s (local only).
| **46c72955** chunk 5 (greeting) | e8494bd9 (smaller-eyes v4) | 2 + LISTENER directions per line | **OK**, 7.4 s, 3 credits (527 → 524); 3.5 words/s, pitch 14.8 st |

### Listener reactions (owner note: the listener froze in his last smile)
Fix tested on chunk 5: the motion prompt now directs the LISTENER for each line ("stops smiling, calm attentive face,
turns to watch, blinks, one slow nod") plus a general rule. Result (`intro_c05_listener_faces.jpg`, faces every 0.7 s):
Kenny's smile fades to a calm listening face and he turns his head towards Ginny while Ginny speaks; Ginny stays relaxed
and glances at Kenny while Kenny speaks. Better than chunks 1-4. Kenny's smaller eyes stay small throughout.
Edit trick (`intro_c05_edit.mp4`): wide shot for Kenny's greeting → Ginny close-up while he speaks → Kenny listening
close-up at the end (crop 1056×594 → 1920×1080). Use this for every studio segment.
