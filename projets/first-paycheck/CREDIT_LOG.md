# Higgsfield credit log — First Paycheck

Hard cap: 200 credits. Starting balance 2026-12-13: **1271.43** (floor: 1071.43).
Models: `nano_banana_2_1` for references and keyframes (1k = 1.5, 2k = 2 credits) and `seedream_5_5`
edits at 2k (1.5 credits) for face variants (mouth open, blink, eyes up, smile). The quote was checked before every job.

| # | Job | Purpose | Res | Quote | Status | Running total |
|---|-----|---------|-----|-------|--------|---------------|
| 1 | da371a3e | REF Marcus character sheet | 1k | 1.5 | done, kept | 1.5 |
| 2 | 846b6e7a | REF Mom character sheet | 1k | 1.5 | done, kept | 3.0 |
| 3 | faee1be4 | REF Ruth character sheet | 1k | 1.5 | done, kept | 4.5 |
| 4 | 7c94c373 | REF checkout master v1 | 1k | 1.5 | done, rejected (real brand logo on detergent) | 6.0 |
| 5 | 33cf0657 | REF checkout master v2 (unbranded) | 1k | 1.5 | done, kept | 7.5 |
| 6–14 | 4df3f04e, 56d08136, 62b45bb1, 0f0932d5, 8f057e0e, b996d8ef, 1c44b098, d0a4bfd3, dc72603d | Shot keyframes 1,2,3,4,5,6/8,7,9,10 | 2k | 9 × 2 | done; d0a4bfd3 (shot 9) rejected: Marcus faced the wrong way | 25.5 |
| 15–25 | ec7834cf, 4868df62, fa4eb800, 59e9b804, 51cc2f11, 92115209, 2f0cf7af, f8af22aa, 8fbf940f, 9e5d5467, 64f647f3 | Seedream face variants: s1 mouths, s2 mouth/blink, s3 blink, s5 mouths/blinks, s6 mouth/blink, shot 8 eyes up, s10 blink/smile | 2k | 11 × 1.5 | done, kept | 42.0 |
| 26 | 9c3818a3 | Shot 9 keyframe retake (Marcus facing right, toward Mom) | 2k | 2 | done, kept | 44.0 |
| 27–29 | e234286c, a526e892, e7dfe47e | Seedream shot 9 variants: eyes up and smile, mouth, blink | 2k | 3 × 1.5 | done, kept | 48.5 |

**Total spent: 48.5 credits of the 200 allowed.** Balance checked after the last job: **1222.93**
(1271.43 − 1222.93 = 48.50, so no hidden or pending charges). No top-ups, subscriptions or
other paid services were used.

## Other tools (free, local)
- Voices: Kokoro TTS v1.0 (Apache-2.0 weights), synthetic voices `af_heart` (Mom), `af_kore` (Ruth),
  `am_fenrir` (Marcus). No cloning, nothing taken from the reference video.
- Intelligibility check: Whisper base.en via sherpa-onnx (local).
- Music: original piano arpeggio (F–Am–Dm–B♭) synthesized in `build_audio.py`. SFX synthesized in the same script.
- Editing, animation and export: Python/OpenCV/PIL plus ffmpeg (libx264, AAC).
- Phone screen: `src/final/phone_ui.html` rendered with Chromium (fictional, unbranded app).
