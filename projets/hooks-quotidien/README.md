# Hooks quotidien : série de 3 shorts en motion design

Style : fond noir, pictogrammes blancs lumineux, accent rouge, personnage « TOI » commun aux 3 vidéos.
Voix : élément vocal Higgsfield « Voix conteur » (text2speech_v2 / elevenlabs). Musique : ElevenLabs Music v2.5. SFX : Epidemic Sound.

1. **Ton téléphone te vole ta vie** : 4 h/jour = 60 jours/an ≈ 10 ans de vie.
2. **Personne ne te regarde** : effet projecteur (Gilovich et al., 2000, Cornell).
3. **Il te reste moins de 4000 semaines** : 80 ans ≈ 4160 semaines, « je commencerai lundi ».

## Pipeline
- `scripts.json` : texte des voix off (1 ligne = 1 scène)
- `build_data.py` : durées des voix + timings mot à mot (Whisper) → `data.json`
- `engine.js` + `scenes.js` + `index.html` : moteur canvas 1080×1920 (rendu image par image)
- `render.js v1 out.mp4` : rendu vidéo muette (Playwright → ffmpeg)
- `mix.py v1` : voix + musique avec ducking + SFX, loudnorm −14 LUFS

Les médias (voix, musiques, SFX, MP4) ne sont pas versionnés (repo public, licences).
