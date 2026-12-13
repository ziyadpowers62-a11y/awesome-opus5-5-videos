# Test motion design n° 2 : « Apple 1997, 2 % de batterie »

26,4 s, verticale 1080×1920, en français. Export : `export/apple-1997-test-motion.mp4` (H.264 High 4.1, yuv420p, 30 i/s, AAC 48 kHz stéréo, faststart).
Remplace le test « 42 plis », jugé sans intérêt, sans sound design, et avec une musique qui ne suivait pas.

**Histoire** : en 1997, Apple est presque en faillite. Microsoft y investit 150 millions de dollars (annonce d'août 1997). Suivent l'iMac (1998), l'iPod (2001) et l'iPhone (2007). En 2022, Apple devient la première entreprise à atteindre 3 000 milliards de dollars, soit 20 000 fois la mise de Microsoft.
**Image** : Apple est une batterie. Le hook la montre à 2 %, rouge et clignotante, avec « APPLE 1997 ». La prise « MICROSOFT » s'y branche. Chaque produit la recharge, puis elle atteint 100 %. La fin reprend la mise en page du hook avec « 2022 · 100 % », 1997 barré. Aucun logo : seulement des noms et des formes.

**Raccords**
- Le chiffre « +150 M$ » plonge dans la batterie et devient sa première charge (9,0 – 9,6 s).
- La caméra entre dans la batterie pleine, et son vert devient le fond de « 3 000 milliards » (16,2 – 16,8 s).

## Musique (générée, 100 BPM, la mineur, Am – F – C – G)
| Section | Temps | Ce qui joue |
|---|---|---|
| Intro | 0 – 4,8 s | Nappe sombre filtrée, battement de cœur (grosse caisse lub-dub), bips de batterie faible |
| Montée | 4,8 – 6,0 s | Riser, roulement de caisse claire qui accélère, filtre qui s'ouvre, blanc juste avant le drop |
| Drop 1 | 6,0 – 14,4 s | Batterie complète, basse, arpège, nappe pompée par la grosse caisse |
| Break | 14,4 – 16,8 s | Batterie coupée, arpège qui s'ouvre, riser, roulement, poussée de caméra |
| Drop 2 | 16,8 – 24,0 s | Tout revient, plus dense (contretemps de basse, charleston ouvert) |
| Fin | 24,0 – 26,4 s | Coup final, accord tenu, queue de réverbération |

La musique baisse d'environ 20 dB pendant la voix, avec 60 ms d'anticipation. La voix reste 6 à 20 dB au-dessus du reste sur chaque phrase.

## Sound design (chaque mouvement a son son)
Bips de batterie faible, souffles sur toutes les entrées et sorties rapides (`cues.json` → `souffles`), clics sur les apparitions de texte (`pops`), tic à chaque changement du compteur 0 → 150 M$ (le rythme ralentit avec le compteur), arc électrique et étincelles au branchement, notes de charge qui montent (iMac, iPod, iPhone), cymbale inversée et riser avant chaque drop, boom, crash et scintillement sur 3 000 milliards, accord final.

## Impacts (mesurés dans le MP4 final)
| Impact | Temps | Image | Attaque audio |
|---|---|---|---|
| Arrivée de la batterie | 0,25 s | 8 | 0,250 s (piste musique + bruitages ; dans le mix final, la mesure accroche la voix à 0,30 s) |
| Branchement Microsoft (drop 1) | 6,00 s | 180 | 6,000 s |
| 150 M$ entrent dans la batterie | 9,60 s | 288 | 9,600 s |
| iMac / iPod / iPhone | 10,80 / 12,00 / 13,20 s | 324 / 360 / 396 | 10,805 / 12,000 / 13,205 s (piste) |
| 3 000 milliards (drop 2) | 16,80 s | 504 | 16,800 s |
| Fin 100 % | 24,00 s | 720 | 24,000 s |
Les mots « L'iMac », « L'iPod » et « L'iPhone » démarrent 0,15 s après le coup, pour ne pas être couverts.

## Pipeline
`voix.py` (Piper, fr-siwis-medium) → `cues.json` → `node render.js out.mp4` → `python3 mix.py <voix> mix.wav` (numpy, scipy, pedalboard) → ffmpeg (voir le README du test 1) → `python3 verif.py out.mp4`.
