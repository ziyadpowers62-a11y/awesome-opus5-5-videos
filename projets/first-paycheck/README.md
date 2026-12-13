# First Paycheck — timed animatic (scratch)

9:16, 57.8 s, English, burned-in captions (+ `out/first-paycheck_animatic.en.srt`).
Free build: SVG flat illustration rendered in Chromium, scratch voices from espeak-ng + MBROLA,
synthesized checkout sounds. No paid credits used.

**Cast:** Marcus (16, green Hartley's Market polo, name tag, backpack strap) · his mom (navy scrubs,
grey cardigan, hair in a bun, gold hoops, work badge) · Ruth (cashier, 60s, silver curls, glasses, same polo).
**Location:** Hartley's Market, lane 3, late afternoon.

| # | Time | Shot | Action / dialogue |
|---|------|------|-------------------|
| 1 | 0.0–7.2 | MCU Mom at register | MOM: "Can you take the chicken off?" RUTH: "Sure, hon." Ruth's hand slides it away. MOM: "And the detergent. I'll get it next time." |
| 2 | 7.2–13.6 | Marcus, end of aisle 6 | Phone buzzes: direct deposit +$187.42. Smiles, opens sneaker cart. RUTH (off): "Okay. That's fifty-two eighteen." He looks up. |
| 3 | 13.6–20.4 | Top-down counter insert | Chicken and detergent slid aside; display $73.65 → $64.17 → $52.18. MOM (quiet): "Forty… fifty… fifty-two." Coins. |
| 4 | 20.4–30.4 | Two-shot over Ruth's shoulder | MARCUS: "Mom." MOM: "Hey. You're off already?" MARCUS: "Ring 'em back up, Miss Ruth. I got it." MOM: "No. Baby, that's your money." |
| 5 | 30.4–32.8 | Insert: his phone | Cart: Retro Court High, $139.99, savings bar full, "Place Order". |
| 6 | 32.8–37.4 | CU Mom | Eyes drop to the phone, back up to him. MOM: "You've been saving for those." Pause. |
| 7 | 37.4–45.8 | CU Marcus | Looks at the cart. Holds. Locks the phone. MARCUS: "I can wait till next Friday." Taps his card: chime. |
| 8 | 45.8–55.4 | CU Mom, Ruth soft behind | Ruth bags the chicken, then the detergent; receipt prints. Mom presses her lips, eyes fill, small nod. Fade. |
| — | 55.4–57.8 | Title | "First Paycheck" |

Reference technique borrowed (CFL Prod illustrated drama; technique only): open mid-conversation,
alternate singles with reaction close-ups held longer than the lines, end on a held reaction before the title.

Rebuild: `python3 src/build_audio.py <audioDir>` → `node src/render.js <audioDir> <framesDir>` → ffmpeg (see commit).

---

# Final version (v3, 74 s)

**Video:** `out/first-paycheck_final_9x16.mp4`, 1080×1920, 24 fps, H.264 High 4.1, 1 s GOP, faststart,
AAC 48 kHz stereo at about -15 LUFS. **Subtitles:** `out/first-paycheck_final_9x16.en.srt` (also burned in).
**Credits:** see `CREDIT_LOG.md` (48.5 of 200).

## Editable project
| Path | Contents |
|---|---|
| `src/final/timeline.json` | Cut list (10 shots), dialogue, SFX, sound-effect captions, music window, voices |
| `src/final/build_audio.py` | Kokoro voices, room tone, SFX, piano → `dialogue.wav`, `bed.wav`, `mix.wav`, `lines.json` |
| `src/final/asr_check.py` | Whisper re-transcribes each line from the mix (intelligibility check) |
| `src/final/make_patch.py` | Aligns a face variant to its base image and extracts the changed region as an RGBA patch |
| `src/final/render_final.py` | Composites the frames (camera moves, lip sync, blinks, expressions, captions, title) and encodes |
| `src/final/phone_ui.html` | The sneaker cart on the phone (shot 7) |
| `assets/refs`, `assets/shots`, `assets/variants` | Higgsfield images (JPEG q95). `shots/s7ui` = shot 7 with the screen composited |
| `assets/patch` | Face patches cropped to their bounding box + `offsets.json` |
| `assets/audio` | Built dialogue and bed stems + `lines.json` (per-frame mouth envelopes) |

Re-render: `python3 src/final/render_final.py src/final/timeline.json assets assets/audio out/first-paycheck_final_9x16.mp4`
(`--stills DIR` writes the first and last frame of each shot). Rebuild the voices with
`python3 src/final/build_audio.py <dir> src/final/timeline.json <kokoro-dir>`, which needs `kokoro-v1.0.onnx` + `voices-v1.0.bin`.

## Shots
1 wide cold open (0–9 s) · 2 Ruth (9–13.4) · 3 Marcus at the end of the aisle, cut mid-line (13.4–21) · 4 hands counting, $52.18 (21–27) ·
5 two-shot, Marcus arrives (27–36) · 6 Mom close-up, cut mid-line (36–42) · 7 phone insert (42–45) · 8 Mom looks up, "You've been saving for those." (45–51.5) ·
9 Marcus looks at the cart, then at her, "I can wait till next Friday." (51.5–61.5) · 10 Mom's reaction, Ruth bags the chicken, held, title (61.5–74).
