# Projet : footballeurs en larmes, TikTok 9:16

Statut : préparation. Aucune production lancée, rien de payant utilisé.

## 1. Vidéo de référence
- Lien : https://vt.tiktok.com/ZSG6fe424/
- Résultat : inaccessible depuis cette session (yt-dlp et Chromium ont été refusés par le proxy réseau, `tiktok.com` n'est pas autorisé).
- Il manque le fichier MP4 original.
- Dès réception : `scripts/analyse_reference.sh reference.mp4` extrait les coupes, la durée de chaque plan, une planche contact (zooms, étalonnage), la luminosité et la saturation par seconde, le BPM et les temps forts.

## 2. Séquences authentiques retenues (vrais moments, ni figurants ni IA)

| # | Joueur | Moment | Plan clé | Où trouver la source |
|---|--------|--------|----------|----------------------|
| 1 | Neymar | Croatie–Brésil, quart de finale Coupe du monde 2022 (9 déc. 2022), éliminé aux tirs au but | Effondré sur la pelouse, consolé par le fils de Perišić | Diffuseurs (FIFA+, beIN, TF1) ; clip de David Ornstein (The Athletic) sur X |
| 2 | Kylian Mbappé | Finale Coupe du monde 2022 contre l'Argentine (18 déc. 2022), assis seul après les tirs au but | Regard vide, Macron qui le console | Diffuseur TF1/beIN ; nombreuses reprises sur X |
| 3 | Cristiano Ronaldo | Portugal–Slovénie, Euro 2024 (1er juil. 2024), penalty arrêté par Oblak | Gros plan sur les larmes pendant la pause des prolongations | Diffuseurs UEFA (M6/beIN) ; clips FOX Soccer et ESPN FC sur X |
| 4 | Cristiano Ronaldo | Finale de la King's Cup, Al Nassr–Al Hilal (31 mai 2024), défaite aux tirs au but | Allongé au sol, inconsolable | SSC (diffuseur saoudien) ; compte X d'Al Nassr |
| 5 | Lionel Messi | Finale de la Copa América 2024 (14 juil. 2024), sorti blessé | Visage dans les mains sur le banc | Clips FOX Soccer sur X |
| 6 | Cristiano Ronaldo | Finale de l'Euro 2016 contre la France, sorti blessé | Larmes et papillon sur le visage | Archives UEFA |
| 7 | Mbappé ou un autre joueur | Euro 2020, France–Suisse : penalty raté (Mbappé) ; Messi après la finale perdue de 2014 ; Salah blessé en finale de LDC 2018 | Solitude, tête baissée | Archives FIFA et UEFA |

### Conditions de réutilisation (constat vérifié)
- Aucune de ces images n'est sous licence libre. Elles appartiennent à la FIFA, à l'UEFA, à la CONMEBOL ou aux diffuseurs.
- UEFA, archives vidéo : l'usage sur les réseaux sociaux et les plateformes de partage est interdit sans licence.
- La FIFA et l'UEFA font retirer des contenus de fans grâce à la détection automatique (cas Twitter en 2018, cas Scotland en 2025).
- Au Royaume-Uni, la justice a déjà jugé que des extraits de 8 secondes pouvaient constituer une « partie substantielle » d'une œuvre.
- En pratique, les montages de fans sur TikTok sont tolérés de façon inégale : risque de son coupé, de vidéo mise en sourdine ou retirée, de blocage de la monétisation. Le risque et la responsabilité restent du côté de celui qui publie.
- Cette session ne peut télécharger aucune de ces sources (YouTube, X, Instagram et TikTok sont bloqués par le réseau). Il faudra me fournir les extraits en MP4, idéalement la meilleure qualité disponible (1080p ou 4K).

## 3. Musique : 5 propositions (popularité actuelle NON vérifiée)
Impossible de vérifier les tendances de décembre 2026 : TikTok, le Creative Center et Metricool sont bloqués, et aucun compte TikTok n'est connecté à Higgsfield. Ce sont des sons classiques des montages tristes de football, pas un classement.

1. **Tom Odell – « Another Love »** : montée piano puis cri du refrain, idéale pour un drop émotionnel.
2. **Katy Perry – « The One That Got Away » (version slowed)** : vue dans des montages tristes sur l'Argentine et Messi.
3. **Dominic Fike – « Babydoll »** : vue dans des montages tristes sur Neymar.
4. **Rap français triste, en tendance de fond (#raptriste, 45,9 M de vues)** : par exemple PNL, Damso ou Ninho, au choix selon l'extrait.
5. **Chanson francophone (Dadju, Tayc)** : pour toucher le public africain francophone ; le titre précis reste à choisir.

Remarque : le son des musiques commerciales est soumis aux droits. Le mieux est de choisir le son directement dans TikTok au moment de publier : la vidéo s'exporte sans musique, plus une version avec musique pour caler le montage.

## 4. Plan de montage provisoire (à caler sur la référence)
Durée cible : 20 à 30 s, 1080×1920, 30 ou 60 i/s, H.264 CRF 16 + AAC 320k, sans texte ni filigrane.

| Temps musique | Contenu | Effet |
|---------------|---------|-------|
| Intro (0–4 s) | Mbappé seul, plan large qui se resserre | Ralenti à 50 %, zoom avant lent, désaturation |
| Couplet (4–10 s) | Neymar au sol, puis Ronaldo au sol (King's Cup) | Coupes calées sur chaque temps, fondu bref |
| Pré-drop (10–13 s) | Messi visage dans les mains | Ralenti, gros plan, léger flou des bords |
| **Drop / refrain (13–20 s)** | Ronaldo en larmes (Euro 2024), le plan le plus fort | Coupe pile sur le drop, punch-in zoom, flash blanc 2 images |
| Outro (20–25 s) | Retour sur Mbappé ou Neymar, tête baissée | Ralenti extrême, fondu au noir avec la fin de la musique |

Étalonnage par défaut : contraste élevé, saturation à −25 %, ombres froides et bleutées, grain léger, vignette. À ajuster quand la référence sera analysée.

Recadrage 9:16 : crop centré sur le visage. L'option auto-zoom ×1.2 de Clipping-Ziyad suit celui qui parle, elle est donc peu utile ici ; je préfère un recadrage manuel avec les filtres `crop` et `zoompan` de FFmpeg.

## 5. Ce qu'il me faut pour lancer la production
1. Le **MP4 de la vidéo de référence**.
2. Les **extraits vidéo** des moments ci-dessus (ou les tiens), en MP4.
3. Le **choix de la musique** parmi les 5 propositions (fichier audio pour caler le montage, ou export sans son).
