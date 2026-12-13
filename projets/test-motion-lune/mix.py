"""Mixage : voix off (Piper) + bruitages et nappe synthétisés ici (numpy seul, aucun fichier externe).
Usage : python3 mix.py <dossier_voix> <sortie.wav>
Tout le placement vient de cues.json : l'impact i tombe sur l'échantillon t_i * 48000, c'est-à-dire sur l'image t_i * 30.
"""
import json, os, subprocess, sys
import numpy as np

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
cues = json.load(open(os.path.join(HERE, 'cues.json')))
VO_DIR, OUT = sys.argv[1], sys.argv[2]
N = int(cues['total'] * SR)
rng = np.random.default_rng(42)


def lp(x, fc):  # passe-bas 1 pôle ; fc peut varier dans le temps (tableau)
    a = np.broadcast_to(np.exp(-2 * np.pi * np.asarray(fc, dtype=float) / SR), x.shape)
    y = np.empty_like(x); s = 0.0
    for i in range(len(x)):
        s = (1 - a[i]) * x[i] + a[i] * s; y[i] = s
    return y


def hp(x, fc):
    return x - lp(x, fc)


def tt(d):
    return np.arange(int(d * SR)) / SR


def env(t, attack, decay):
    return np.minimum(1, t / max(attack, 1e-4)) * np.exp(-t / decay)


def sweep(f0, f1, d, k=6):  # sinus qui glisse en fréquence
    t = tt(d); f = f1 + (f0 - f1) * np.exp(-t * k)
    return np.sin(2 * np.pi * np.cumsum(f) / SR), t


def slam():      # impact 1 : la feuille claque sur la table
    s, t = sweep(140, 45, .5, 18)
    body = s * env(t, .002, .12)
    n = rng.standard_normal(len(t)); crack = lp(n, 3500) * env(t, .0005, .018) * 1.2
    return .9 * body + crack


def thud():      # impact 2 : la caméra rattrape le sommet de la colonne
    s, t = sweep(220, 60, .45, 25)
    body = s * env(t, .001, .09)
    n = rng.standard_normal(len(t)); tick = hp(n, 2500) * env(t, .0003, .01) * .8
    return .85 * body + tick


def boom():      # impact 3 : contact avec la Lune (grave, court pour libérer la voix 0,5 s après)
    s, t = sweep(90, 32, 1.4, 5)
    body = s * env(t, .002, .22)
    n = rng.standard_normal(len(t)); air = lp(n, 900) * env(t, .002, .12) * .9
    ring = np.sin(2 * np.pi * 660 * t) * env(t, .001, .35) * .08 + np.sin(2 * np.pi * 990 * t) * env(t, .001, .25) * .05
    return body + air + ring


def snap():      # petits plis de papier
    t = tt(.06); n = rng.standard_normal(len(t))
    return hp(n, 1800) * env(t, .0005, .012) * .5


def pop():       # la Lune se pose dans le cercle
    s, t = sweep(1300, 700, .18, 30)
    return s * env(t, .002, .05) * .45


def whoosh(d):   # souffle qui monte jusqu'à la fin de la fenêtre (= l'impact suivant)
    t = tt(d); n = rng.standard_normal(len(t))
    shape = (t / d) ** 2.2
    lo = lp(n, 400 + 3000 * (t / d) ** 2) ; band = hp(lo, 250)
    return band * shape * .9


def pad():       # nappe : accords tenus (la mineur → fa → do → sol), très bas
    t = np.arange(N) / SR; out = np.zeros(N)
    chords = [(0, [220, 261.63, 329.63]), (6.25, [174.61, 220, 261.63]), (12.5, [261.63, 329.63, 392]), (17.0, [196, 246.94, 293.66]), (20.3, [220, 261.63, 329.63])]
    for i, (t0, fr) in enumerate(chords):
        t1 = chords[i + 1][0] if i + 1 < len(chords) else cues['total']
        w = np.clip((t - t0 + .4) / .8, 0, 1) * np.clip((t1 + .4 - t) / .8, 0, 1)
        for f in fr:
            for det in (-.6, .6):
                out += w * np.sin(2 * np.pi * (f + det) * t) * .06
                out += w * np.sin(2 * np.pi * (f / 2) * t) * .03
    out *= .6 + .4 * np.sin(2 * np.pi * .25 * t) ** 2
    # silence aspiré juste avant le contact : tension
    I3 = cues['impacts']['contact_lune']
    out *= 1 - .85 * np.clip((t - (I3 - .9)) / .9, 0, 1) * (t < I3)
    return lp(out, 1800)


def place(buf, clip, t, gain=1.0, peak_at=0.0):
    i = int(round((t - peak_at) * SR))
    j = max(0, i); k = min(len(buf), i + len(clip))
    if k > j: buf[j:k] += clip[j - i:k - i] * gain


def load_wav(p):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', p, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'])
    return np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768


vo = np.zeros(N)
for i, t0 in enumerate(cues['vo']):
    place(vo, load_wav(os.path.join(VO_DIR, f'l{i}.wav')), t0)
vo /= max(1e-9, np.abs(vo).max()) / .8

sfx = np.zeros(N)
I = cues['impacts']
place(sfx, slam(), I['chute_feuille'], 1.0)
place(sfx, thud(), I['raccord_colonne'], .9)
place(sfx, boom(), I['contact_lune'], 1.0)
for f in cues['folds']:
    place(sfx, snap(), f, 1.0)
for a, b in cues['whoosh']:
    w = whoosh(b - a); place(sfx, w, a, .35)
place(sfx, pop(), cues['pop_fin'], 1.0)

music = pad()
# ducking : la nappe baisse de ~8 dB sous la voix
venv = lp(np.abs(vo), 8); duck = 1 - .6 * np.clip(venv / .05, 0, 1)
mix = vo + .55 * sfx + music * duck * .9
mix *= .9 / np.abs(mix).max()
tmp = OUT + '.raw.wav'
pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', tmp], input=pcm.tobytes(), check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), '-ac', '2', OUT], check=True)
os.remove(tmp)
# pistes séparées pour la vérification
np.save(OUT + '.stems.npy', np.stack([vo, sfx, music * duck]))
print('ok', OUT)
