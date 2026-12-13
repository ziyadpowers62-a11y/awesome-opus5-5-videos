# First Paycheck: handoff for the local session (Google Flow)

This file is for the Claude Code session on Ziyad's Mac, which can drive Google Flow in the built-in browser.
Reply to Ziyad in French.

## Where we are
- **The v3 film** (`out/first-paycheck_final_9x16.mp4`) was **rejected**.
  - Still images with patch-based lip flap meant characters "talked without moving their lips".
  - There was too much dead air.
  - It felt bland, and the story had no clear emotional point.
- **SadTalker** (local, free) was tested and rejected: the lips move, but there is no emotion.
- **A Gemini video test was a success** (`gemini_test/`).
  - It started from `gemini_test/mom_keyframe.jpg` with `gemini_test/PROMPT.txt`.
  - Same face and style, real tears, and the line "You've been saving for those." is spoken with lip sync (ASR confirms it).
  - Problems: Gemini returned 16:9 (1280×720) instead of 9:16, the son seen from behind did not look like Marcus, and the audio was quiet (-26 LUFS).
  - `gemini_test/test_gemini_mom_9x16.mp4` is a face-tracked 9:16 crop of that clip.
- **Decision:** make every shot with Google Flow (Veo), using Ziyad's Google AI Pro credits.
  - Third-party sources say this is about 1,000 credits a month plus 50 a day, and Veo 3.1 Lite is about 10 credits a clip. Check this on Flow's own page.
  - **Higgsfield:** 48.5 of the 200 allowed credits are spent. Do not spend more without asking.
- **Process:** Ziyad signs in to Google himself in the built-in browser. Never ask for his password.

## Rules Ziyad cares about
- A character's lips must move whenever they speak on screen. Do not cut away to a listener in the middle of a line.
- Keep pauses short, except for one or two deliberate emotional beats.
- The emotion must be clear. The message is "the day you become an adult is the day you put your family before yourself."
- Show it, don't tell it: no speech about sacrifice. No romance.
- Vertical 9:16 for TikTok, 60–75 s, English, with burned-in English captions.

## Assets (already paid, consistent characters)
- `assets/refs/`: character sheets `marcus.jpg` (teen, black fade, green HARTLEY'S polo, name tag MARCUS, black backpack), `mom.jpg` (grey cardigan, navy scrubs, lanyard, low bun, gold hoops), `ruth.jpg` (older white-haired cashier, glasses, beige cardigan over green polo, tag RUTH), and `checkout_v2.jpg` (unbranded lane 3).
- `assets/shots/`: one keyframe per shot.
  - `s1` wide, `s2` Ruth, `s3` Marcus at the end of the aisle, `s4` hands counting with the display reading 52.18, `s5` two-shot, `s6` Mom close-up, `s7ui` the phone with the sneaker cart, `s9b` Marcus close-up, `s10` final (Mom, with Ruth bagging the chicken behind her).
  - **`s6` has an unwanted child in the lower left: crop it out** (as `gemini_test/mom_keyframe.jpg` does).
- Use Flow's **9:16** setting. Give the character sheets as ingredients or references so faces stay the same.

## Shot list (Flow clips, about 8 s each, generate in 9:16)
Every prompt should start with: "Animate this exact image. Keep the same 2D illustrated style, same characters, same faces, same outfits, same grocery checkout. Vertical 9:16." Then describe the action, the line in quotes, the emotion and the camera. Audio: quiet supermarket ambience, no music.

| # | Start image | Action / line | Note |
|---|---|---|---|
| 1 | s7ui (phone) | Hook: Marcus's thumb hovers over "Place Order"; the deposit notification "+$187.42" glows. A woman's voice off-screen: "Can you take the chicken off?" His thumb freezes. | Sets the stakes in 3 s |
| 2 | s1 wide | Mom (right) quietly slides the chicken back to Ruth: "Can you take the chicken off?" Ruth: "Sure, honey." Mom, embarrassed: "And the detergent… I'll get it next week." | Two speakers; check lip sync |
| 3 | s4 hands | Mom's hands count crumpled bills and coins; she whispers "Forty… fifty… fifty-one… fifty-two." | Tension |
| 4 | s3 Marcus | Marcus at the end of the aisle sees his mom; his face drops. Softly: "Mom?" | |
| 5 | s5 two-shot | Mom forces a smile: "Hey! You're off already?" Marcus: "Where's the chicken?" Mom: "Oh, it's fine. We got pasta at home." | Her pride and shame |
| 6 | s9b Marcus | He looks at the belt, then at Ruth, firm: "Miss Ruth, ring those back up. I got it." | |
| 7 | mom_keyframe | Mom, gently: "No. Baby, that's your money." | |
| 8 | s7ui | Insert: his phone, with the sneaker cart at $139.99. | No dialogue |
| 9 | (done) `gemini_test` clip | "You've been saving for those." with tears | Reuse it, or regenerate in 9:16 |
| 10 | s9b | He glances at the cart, a beat, then a small smile: "I can wait till next Friday." Taps his card; the reader chimes. | Emotional beat |
| 11 | s2 Ruth | Ruth puts the chicken back in the bag, moved, with a soft smile. | |
| 12 | s10 final | Mom looks at her son, tearful and proud, and smiles. Hold. Title "First Paycheck". | Ends on her reaction |

## Assembly (local scripts, already written)
- **Lines:** the tight dialogue (no dead air) is in `src/v4/timeline.json`.
  - Use Veo's own voices for the on-screen lines, because Veo does the lip sync.
  - Kokoro voices (`src/final/build_audio.py`) are only a fallback for off-screen lines.
- **Editing pipeline** (see `src/final/render_final.py` and `README.md`):
  - captions with PIL in Inter Bold;
  - loudness: compress the dialogue, then a limiter, to about -15/-14 LUFS;
  - export as H.264 High at 1080×1920, 1 s GOP, with faststart;
  - check intelligibility with `src/final/asr_check.py` (Whisper);
  - check the first and last frame of every shot against the references.
- **Faces:** if a face drifts between clips, regenerate or cut it out. A face-tracked crop (RetinaFace via facexlib) worked for 16:9 clips.
- **Delivery:** `out/first-paycheck_v5_9x16.mp4`, the SRT, and an updated credit log. Commit to the branch `claude/vigilant-newton-w8bjaz`. **Do not publish.**
