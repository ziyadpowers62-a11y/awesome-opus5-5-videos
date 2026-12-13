"""Vérifie un MP4 rendu : pour chaque impact de cues.json, compare
- l'attaque audio mesurée dans le fichier (montée brutale d'énergie, fenêtres de 5 ms)
- l'image où le mouvement s'arrête net (différence entre images consécutives, zone hors compteur)
Usage : python3 verif.py video.mp4 [décalage_début_s]
"""
import json, os, subprocess, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
cues = json.load(open(os.path.join(HERE, 'cues.json')))
src = sys.argv[1]; off = float(sys.argv[2]) if len(sys.argv) > 2 else 0.0
FPS = cues['fps']; SR = 48000

raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', src, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'])
a = np.frombuffer(raw, dtype=np.int16).astype(float) / 32768
hop = int(SR * .005); e = np.sqrt(np.add.reduceat(a ** 2, np.arange(0, len(a) - hop, hop)) / hop)
db = 20 * np.log10(e + 1e-7)

w, h = 108, 192
vr = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', src, '-vf', f'scale={w}:{h},format=gray', '-f', 'rawvideo', '-'])
v = np.frombuffer(vr, dtype=np.uint8).reshape(-1, h, w).astype(float)
v[:, :40, :50] = 0                      # ignore le compteur PLIS
diff = np.r_[0, np.abs(np.diff(v, axis=0)).mean(axis=(1, 2))]   # diff[f] = changement entre f-1 et f

print(f'fichier : {src}  ({len(v)} images, {len(a)/SR:.2f} s audio)')
for name, t in cues['impacts'].items():
    tl = t - off
    if tl < 0 or tl > len(a) / SR: continue
    # attaque : plus grand saut d'énergie (5 ms vs 50 ms précédents) dans ±150 ms
    i0, i1 = int((tl - .15) / .005), int((tl + .15) / .005)
    jump = [db[i] - db[max(0, i - 10):i].mean() for i in range(i0, i1)]
    ta = (i0 + int(np.argmax(jump))) * .005 + off
    # mouvement : image où la diff chute (fin du déplacement rapide), autour du repère
    f0 = int(round(tl * FPS))
    win = range(max(1, f0 - 4), min(len(diff) - 1, f0 + 4))
    fstop = max(win, key=lambda f: diff[f] - diff[f + 1])
    print(f'{name:16s} repère {t:6.2f} s (image {int(round(t*FPS))}) | attaque audio {ta:6.3f} s '
          f'(écart {1000*(ta-t):+.0f} ms) | dernière image en mouvement rapide : {fstop + int(round(off*FPS))}'
          f'  diffs {[round(diff[f],1) for f in range(f0-3, f0+4)]}')
