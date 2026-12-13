# Test motion design : « 42 plis jusqu'à la Lune »

Vidéo de 25 s, verticale 1080×1920, en français. Hook : « 42 plis = ? ». La fin répond au hook avec la même mise en page, et le « ? » devient la Lune.
Export : `export/42-plis-test-motion.mp4` (H.264 High 4.1, yuv420p, 30 i/s, AAC 48 kHz stéréo, faststart).

## Référence analysée (Trois Coups, TikTok, 120 s, 1024×576)
Ce qui suit vient de la vidéo téléchargée (planches d'images, détection d'attaques audio). Je n'ai pas écouté le son.
- **0:00–0:02,9, ce qui attire l'œil** : formes floues en mouvement rapide sur un écran de téléphone dès la 1re image, puis poussée de caméra jusqu'à ce que la carte de l'écran remplisse le cadre.
- **0:02,4–0:03, passage de plan** : cette carte devient le support du plan suivant (« Rien n'a été filmé »). C'est un raccord par l'objet.
- **0:19,7–0:20,7, son et action** : filé horizontal très flou « Et vous êtes → toujours là → Ce n'est pas un hasard », qui se pose net à 0:20,7. Le trait souligné est conservé d'un plan à l'autre. Des attaques d'énergie audio sont mesurées à 0:20,37 et 0:20,70, alignées sur le filé et son arrêt.

## Ce que j'ai choisi pour ce test (original : ni script, ni voix, ni éléments du créateur)
Sujet : une feuille de 0,1 mm pliée 42 fois atteint 2⁴² × 0,1 mm ≈ 439 805 km, soit plus que la distance Terre–Lune (384 400 km). En pratique, impossible : le record réel est de 12 plis, et c'est dit à l'écran.
- Raccord 1 (9,75–10,2 s) : la pile de « 10 cm » s'affine en colonne, file vers le haut, et devient la colonne de l'échelle d'altitude. La caméra la rattrape et s'arrête net (impact).
- Raccord 2 (19,9–20,5 s) : la Lune rétrécit et vient se loger dans le cercle « ? » du titre.
- Échelle d'altitude logarithmique : 1 pli = 170 px.

## Impacts (vérifiés dans le MP4 final par `verif.py`)
| Impact | Temps | Image (30 i/s) | Attaque audio mesurée |
|---|---|---|---|
| La feuille claque | 0,30 s | 9 | 0,300 s |
| Raccord pile → colonne | 10,20 s | 306 | 10,200 s |
| Contact avec la Lune | 16,80 s | 504 | 16,800 s |
Les trois tombent dans des blancs de la voix. S'y ajoutent 4 petits claquements de papier sur les plis (5,8 / 6,3 / 6,8 / 7,3 s), environ 15 dB sous la voix.

## Pipeline (tout en local, sans crédit)
1. `voix.py <modèle.onnx> <dossier>` : voix off Piper (`fr-siwis-medium`, release GitHub rhasspy/piper v0.0.2), une prise par ligne de `script.json`, durées écrites dans `durs.json`.
2. `cues.json` : source unique du timing (voix, impacts, plis, souffles). L'image et le son la lisent tous les deux.
3. `scene.js` + `index.html` : moteur canvas, image par image. `node render.js out.mp4 [a b]` pour la vidéo muette, `node render.js prefix a b pas` pour des images fixes.
4. `mix.py <dossier_voix> mix.wav` : bruitages et nappe synthétisés avec numpy, ducking sous la voix, loudnorm.
5. Assemblage :
   `ffmpeg -i video.mp4 -i mix.wav -map 0:v -map 1:a -c:v libx264 -profile:v high -level 4.1 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart out.mp4`
6. `python3 verif.py out.mp4` : compare l'attaque audio et l'arrêt du mouvement pour chaque impact.

Sur un Mac Intel (non testé, pas de Mac connecté à la session) : `brew install ffmpeg node python`, `npm i playwright && npx playwright install chromium`, `pip install numpy piper-tts`, puis les mêmes commandes. La police Inter Display doit être installée, sinon le rendu bascule sur une sans-serif par défaut.
