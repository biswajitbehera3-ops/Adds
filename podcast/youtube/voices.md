# Host voices (HeyGen designed voices)

## Ginny — the Genius
- HeyGen voice_id: `3b5ef2b9cf834270bd5749931c77bf46` (instant, designed 2026-12-06, Creator plan, 0 credits)
- Design prompt: Young Indian man, 28, clear warm mid-pitch voice, slightly bright and nerdy. Natural urban
  Hinglish (English words like news, system, majority in an Indian accent). Calm, patient, friendly explainer
  who loves facts; speeds up with excitement. Dry humour: soft amused chuckle, sly smile when teasing his
  best friend back. Natural, human, conversational; not robotic, not a news anchor.
- Delivery rules: speed 1.0, Devanagari for Hindi words + Latin for English words, `[laughs]` for chuckles,
  short sentences. Raw TTS lands ~-15 LUFS / 0 dBTP peak -> always loudnorm to -14 / -1.5 (pod-sound).
- HeyGen photo avatar: group/look id `15d7af32c16049088a8e26276467bec5` ("Ginny", 1672x941 landscape, from genius_portrait_raw). Default voice set to ours (`3b5ef2b9cf834270bd5749931c77bf46`) on 2026-12-06 (was HeyGen auto-pick `LleqrLjpO5vsvU6cLpf1`).
- Samples: `voice-test/heygen/ginny_preview.mp3`, `voice-test/heygen/ginny_sample_ep01.mp3`

## Kenny — the Questioner  ✅ chosen 2026-12-06: v3 "loud nasal comic"
- HeyGen voice_id: `43ee986c265c49d0bb684a7d38dae828` (instant, designed 2026-12-06, 0 credits)
- Design prompt: Indian man, 28, chubby funny guy with a thick, slightly nasal, loud and energetic voice, a bit
  breathless and fast. Strong Bihari-flavoured Hinglish, very expressive, jumps between whining and laughing.
  Naughty troublemaker who mimics and mocks his nerdy friend in a silly exaggerated voice, giggles and snorts.
  Desi street-comedy feel, very human, not a narrator.
- Why v3: clearly different from Ginny (measured ~240 Hz vs Ginny ~174 Hz, brighter/nasal), best for teasing.
- Emotion tags that work: [sarcastic] [laughs] [excited] [surprised] [angry] [sad] [whispers] [nervous]
- Samples: `voice-test/heygen/kenny_v3_emotions_hinglish.mp3`, `kenny_v3_emotions_english.mp3`, `pair_kenny_v3_ginny.mp3`
- Rejected options (still in HeyGen workspace): first Kenny `4162cad0…`, v2 gravelly `ad9c090d…`, v4 smoky `bc8a3992…`
- HeyGen photo avatar: group/look id `e0d964affb8eaedf590c66e1cad99f64` ("Kenny", 1672x941 landscape, from questioner_portrait_raw), default voice set to v3 on 2026-12-06.

## Credit log
| When | Balance | Note |
|---|---|---|
| 2026-12-06 after Creator upgrade | 600 | |
| after Ginny voice design + 3 samples | 600 | design and early speech: 0 |
| after Kenny 4 voice designs + ~9 samples + Kenny avatar | 587 | **13 credits used**; per-item source not visible over MCP (avatar creation itself: 0, balance unchanged while it processed) |
