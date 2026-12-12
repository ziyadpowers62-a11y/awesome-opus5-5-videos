"""Montage « footballeurs en larmes », style de la référence :
bande 16:9 (1080x608) centrée sur fond noir, question fixe en haut,
coupes sur la grille de la musique (78 BPM : temps = 0,7692 s, mesure = 3,0769 s).

Usage : python3 montage.py DOSSIER_SOURCES DOSSIER_TRAVAIL TEXTE_PNG MUSIQUE_WAV DOSSIER_SORTIE
"""
import json, subprocess, sys
from pathlib import Path

SRC, WORK, TEXTE, MUSIC, OUT = map(Path, sys.argv[1:6])
WORK.mkdir(parents=True, exist_ok=True); OUT.mkdir(parents=True, exist_ok=True)
BEAT = 60 / 78; BAR = 4 * BEAT; FPS = 30
BW, BH = 1080, 608                       # bande vidéo
BAND_Y = (1920 - BH) // 2                # 656

# Recadrages dans chaque source (x, y, w, h), choisis pour éviter textes et logos incrustés
CROP = {
    "ronaldo_kc24_c": (0, 0, 1920, 1080),
    "messi_copa24_elcomercio": (0, 330, 576, 324),
    "messi_wc26_trend": (0, 15, 2016, 1134),
    "ronaldo_euro24_fox1": (0, 260, 576, 324),
    "ronaldo_euro24_fox2": (0, 70, 576, 324),   # moitié haute (légende entre 420 et 570)
    "messi_copa24_latinus": (0, 230, 576, 324),
    "haaland_wc26": (0, 150, 1080, 608),
    "neymar_wc22_c": (7, 130, 562, 316),
    "neymar_wc22_b": (83, 620, 554, 312),
    "neuer_wc26": (0, 72, 768, 432),
    "ronaldo_wc26_fox": (0, 0, 1280, 720),
    "ronaldo_wc26_hch": (0, 0, 1280, 720),
    "ronaldo_wc22_romain@fit": (0, 0, 576, 800, "fit"),  # Portugal-Maroc 2022 (légende source sous 830)
    # « fit » : cadre vertical entier au centre de la bande, fond flouté sur les côtés (visage complet)
    "messi_copa24_latinus@fit": (0, 0, 576, 700, "fit"),
}

# (durée en temps de musique, source, début source en s, vitesse, zoom début, zoom fin, focus x, focus y)
B = 1  # 1 temps
TIMELINE = [
    (4, "ronaldo_wc22_romain@fit", 1.3, 0.80, 1.12, 1.00, .50, .30),        # HOOK : Ronaldo en larmes, Maroc 2022
    (4, "ronaldo_wc22_romain@fit", 5.3, 0.80, 1.00, 1.08, .50, .30), # le tunnel, main sur les yeux
    (4, "ronaldo_kc24_c", 13.0, 0.80, 1.00, 1.10, .50, .55),            # s'effondre (SSC)
    (4, "messi_wc26_trend", 0.0, 1.00, 1.12, 1.18, .62, .40),  # Messi, finale 2026
    (8, "ronaldo_euro24_fox1", 12.5, 0.75, 1.00, 1.08, .50, .50),  # Ronaldo en larmes
    (4, "messi_copa24_latinus@fit", 0.0, 0.80, 1.00, 1.05, .50, .40),  # Messi, visage entier
    (4, "haaland_wc26", 3.1, 0.95, 1.00, 1.06, .50, .45),      # Haaland
    (8, "neymar_wc22_c", 6.0, 0.40, 1.00, 1.10, .50, .50),     # Neymar au sol
    (4, "neymar_wc22_b", 4.0, 1.00, 1.00, 1.04, .50, .50),     # fils de Perišić
    (4, "ronaldo_kc24_c", 32.0, 1.00, 1.10, 1.16, .50, .45),   # Ronaldo consolé
    (2, "neuer_wc26", 7.0, 0.80, 1.00, 1.05, .50, .45),        # Neuer
    (2, "NOIR", 0, 1, 1, 1, .5, .5),                            # passage au noir (silence)
    (4, "ronaldo_wc26_fox", 9.3, 1.00, 1.15, 1.22, .50, .40),  # Ronaldo 2026
    (4, "ronaldo_euro24_fox2", 0.0, 0.90, 1.00, 1.06, .50, .50),
    (4, "ronaldo_kc24_c", 21.0, 0.90, 1.05, 1.12, .50, .55),
    # rafale : 8 croches (mesure 17)
    (.5, "messi_copa24_latinus", 8.5, 1, 1.05, 1.05, .5, .5),
    (.5, "ronaldo_euro24_fox1", 20.0, 1, 1.0, 1.0, .5, .5),
    (.5, "neymar_wc22_c", 7.9, 1, 1.05, 1.05, .5, .5),
    (.5, "haaland_wc26", 10.0, 1, 1.0, 1.0, .5, .5),
    (.5, "ronaldo_wc26_hch", 0.5, 1, 1.1, 1.1, .5, .4),
    (.5, "messi_wc26_trend", 17.0, 1, 1.15, 1.15, .6, .4),
    (.5, "neuer_wc26", 7.8, 1, 1.0, 1.0, .5, .45),
    (.5, "ronaldo_euro24_fox1", 28.0, 1, 1.0, 1.0, .5, .5),
    (8, "messi_copa24_latinus@fit", 11.2, 0.40, 1.00, 1.08, .50, .40),  # Messi, visage découvert
    (8, "ronaldo_wc26_hch", 5.80, 0.728, 1.00, 1.08, .50, .45),  # Ronaldo seul, de dos
    (4, "messi_wc26_trend", 14.0, 0.80, 1.10, 1.18, .60, .40), # fin
]

def run(cmd):
    subprocess.run(cmd, check=True)

segs = []
cum = 0.0
for i, (beats, name, ss, speed, z0, z1, fx, fy) in enumerate(TIMELINE):
    dur = beats * BEAT
    # images arrondies sur le cumul : aucune dérive entre les coupes et la musique
    nframes = round((cum + beats) * BEAT * FPS) - round(cum * BEAT * FPS); cum += beats
    out = WORK / f"seg{i:02d}.mp4"
    if name == "NOIR":
        run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"color=black:s={BW}x{BH}:r={FPS}",
             "-frames:v", str(nframes), "-c:v", "libx264", "-crf", "12", "-pix_fmt", "yuv420p", str(out)])
    else:
        x, y, w, h, *mode = CROP[name]
        fit = mode == ["fit"]
        src_len = dur * speed + 0.3
        small = w < 1000                                   # source basse définition : un peu de netteté
        interp = speed <= 0.6
        f = [f"crop={w}:{h}:{x}:{y}", f"setpts=(PTS-STARTPTS)/{speed}"]
        f.append(f"minterpolate=fps={FPS}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1" if interp else f"fps={FPS}")
        if fit:
            f.append(f"split[a][b];[a]scale={BW*2}:{BH*2}:force_original_aspect_ratio=increase,crop={BW*2}:{BH*2},"
                     f"gblur=sigma=40,eq=brightness=-0.18[bg];[b]scale=-2:{BH*2}:flags=lanczos[fg];"
                     f"[bg][fg]overlay=(W-w)/2:0,setsar=1")
        else:
            f.append(f"scale={BW*2}:{BH*2}:flags=lanczos,setsar=1")
        dz = (z1 - z0) / max(nframes - 1, 1)
        f.append(f"zoompan=z='{z0}+{dz}*on':x='(iw-iw/zoom)*{fx}':y='(ih-ih/zoom)*{fy}':d=1:s={BW}x{BH}:fps={FPS}")
        if small:
            f.append("unsharp=5:5:0.6:5:5:0")
        f.append("eq=saturation=0.9:contrast=1.03")
        run(["ffmpeg", "-v", "error", "-y", "-ss", str(ss), "-t", f"{src_len:.3f}", "-i", str(SRC / f"{name.split('@')[0]}.mp4"),
             "-an", "-vf", ",".join(f), "-frames:v", str(nframes), "-r", str(FPS),
             "-c:v", "libx264", "-crf", "12", "-preset", "medium", "-pix_fmt", "yuv420p", str(out)])
    got = int(subprocess.run(["ffprobe", "-v", "error", "-count_frames", "-select_streams", "v:0",
                              "-show_entries", "stream=nb_read_frames", "-of", "csv=p=0", str(out)],
                             capture_output=True, text=True).stdout.strip())
    if got != nframes:
        raise SystemExit(f"segment {i} ({name}) : {got} images au lieu de {nframes}")
    segs.append(out)
    print(f"{i:02d} {name:26s} {beats:>4} temps  {got} images")

lst = WORK / "liste.txt"
lst.write_text("".join(f"file '{p.resolve()}'\n" for p in segs))
band = WORK / "bande.mp4"
run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(band)])
total = sum(t[0] for t in TIMELINE) * BEAT
fade_st = total - 2.3

compose = (f"color=black:s=1080x1920:r={FPS}:d={total:.3f}[bg];"
           f"[0:v]fade=t=out:st={fade_st:.3f}:d=2.3[b];"
           f"[bg][b]overlay=0:{BAND_Y}:shortest=1[v1];[v1][1:v]overlay=0:0,format=yuv420p[v]")
venc = ["-c:v", "libx264", "-preset", "slow", "-crf", "16", "-profile:v", "high", "-level", "4.2",
        "-pix_fmt", "yuv420p", "-r", str(FPS), "-movflags", "+faststart"]
final = OUT / "foot_larmes_1080x1920.mp4"
muet = OUT / "foot_larmes_1080x1920_SANS_MUSIQUE.mp4"
run(["ffmpeg", "-v", "error", "-y", "-i", str(band), "-loop", "1", "-i", str(TEXTE), "-i", str(MUSIC),
     "-filter_complex", compose, "-map", "[v]", "-map", "2:a", *venc,
     "-c:a", "aac", "-b:a", "320k", "-ar", "48000", "-t", f"{total:.3f}", str(final)])
run(["ffmpeg", "-v", "error", "-y", "-i", str(final), "-map", "0:v", "-c", "copy", "-movflags", "+faststart", str(muet)])
print(json.dumps({"duree": round(total, 3), "final": str(final), "muet": str(muet)}))
