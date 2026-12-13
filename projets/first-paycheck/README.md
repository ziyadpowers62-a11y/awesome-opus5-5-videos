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
