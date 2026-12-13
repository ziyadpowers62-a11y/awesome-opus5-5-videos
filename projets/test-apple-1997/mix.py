"""Musique + sound design + voix, tout généré ici (numpy / scipy / pedalboard), calé sur cues.json.
Musique : 100 BPM, la mineur, accords Am – F – C – G (1 mesure = 2,4 s).
Les coupes de l'image tombent sur la grille : drop à 6,0 s, produits sur les temps 10,8 / 12,0 / 13,2,
deuxième drop à 16,8 s, coup final à 24,0 s.
Usage : python3 mix.py <dossier_voix> <sortie.wav>
"""
import json, os, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt
from pedalboard import Pedalboard, Reverb, Compressor, Limiter, Distortion, HighpassFilter, LowShelfFilter, PeakFilter, Delay

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
cues = json.load(open(os.path.join(HERE, 'cues.json')))
VO_DIR, OUT = sys.argv[1], sys.argv[2]
TOTAL = cues['total'] + 1.0   # +1 s de queue de réverbération, coupée au fondu
N = int(TOTAL * SR)
BEAT = 60 / cues['bpm']; BAR = 4 * BEAT; S16 = BEAT / 4
I = cues['impacts']
rng = np.random.default_rng(7)
T = np.arange(N) / SR


def filt(x, kind, f, order=2):
    if kind == 'bp':
        sos = butter(order, [f[0] / (SR / 2), f[1] / (SR / 2)], 'band', output='sos')
    else:
        sos = butter(order, f / (SR / 2), kind, output='sos')
    return sosfilt(sos, x)


def tt(d): return np.arange(int(d * SR)) / SR
def env(t, a, d): return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def noise(d): return rng.standard_normal(int(d * SR))
def fx(x, board): return board(x.astype(np.float32)[None, :], SR)[0].astype(np.float64)


def cut(clip, d, fade=.12):  # raccourcit un son : fondu jusqu'à d secondes
    n = int(d * SR); c = clip[:n].copy(); f = int(fade * SR); c[-f:] *= np.linspace(1, 0, f); return c


def place(buf, clip, t, g=1.0):
    i = int(round(t * SR)); j, k = max(0, i), min(len(buf), i + len(clip))
    if k > j: buf[j:k] += clip[j - i:k - i] * g


def in_sec(t, name):
    a, b = cues['sections'][name]; return a <= t < b


def midi(n): return 440 * 2 ** ((n - 69) / 12)


# ---------------- instruments ----------------
def kick(big=False):
    t = tt(.6 if big else .35)
    f = 45 + 140 * np.exp(-t * 32); ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * env(t, .001, .32 if big else .16)
    click = filt(noise(len(t) / SR), 'high', 3000) * env(t, .0003, .004) * .5
    return np.tanh(1.6 * (body + click))


def clap():
    t = tt(.35); n = noise(.35)
    burst = sum(env(np.maximum(t - o, 0), .0005, .006) * (t >= o) for o in (0, .011, .022))
    tail = env(t, .001, .09)
    x = filt(n, 'bp', (900, 5000)) * (burst * .9 + tail * .5) + np.sin(2 * np.pi * 190 * t) * env(t, .001, .04) * .4
    return x


def hat(open_=False):
    d = .18 if open_ else .04
    t = tt(d); return filt(noise(d), 'high', 7000) * env(t, .0005, .06 if open_ else .012) * .5


def saw(f, d, det=0.0):
    t = tt(d); ph = (f * (1 + det)) * t
    return 2 * (ph - np.floor(ph + .5))


def supersaw(f, d):
    return sum(saw(f, d, k) for k in (-.012, -.005, 0, .005, .012)) / 5


def pluck(f, d=.25):
    t = tt(d); x = supersaw(f, d) * env(t, .002, .07)
    return filt(x, 'low', 2600)


def bass_note(f, d):
    t = tt(d); x = np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * 2 * f * t)
    return np.tanh(1.8 * x) * np.minimum(1, t / .004) * np.minimum(1, (d - t) / .02)


def boom():
    t = tt(2.5)
    f = 30 + 90 * np.exp(-t * 6); sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(t, .002, .6)
    air = filt(noise(2.5), 'low', 1200) * env(t, .002, .25)
    return np.tanh(1.4 * (sub + .6 * air))


def crash():
    t = tt(2.2); n = noise(2.2)
    return (filt(n, 'high', 4000) * env(t, .002, .7) + filt(n, 'bp', (2500, 8000)) * env(t, .001, .2) * .5) * .6


def reverse_cymbal(d):
    c = crash()[:int(d * SR)][::-1]; return c * np.linspace(0, 1, len(c)) ** 2


def riser(d, f0=200, f1=2400):
    t = tt(d); p = t / d
    n = noise(d); out = np.zeros_like(n)
    # bande de bruit qui monte (par blocs de 20 ms)
    blk = int(.02 * SR)
    for i in range(0, len(n), blk):
        fc = f0 * (f1 / f0) ** p[i]
        out[i:i + blk] = filt(n[max(0, i - 2000):i + blk], 'bp', (fc * .7, min(fc * 1.4, 20000)), 1)[-len(n[i:i + blk]):]
    pitch = 2 * np.pi * np.cumsum(110 * 2 ** (3 * p)) / SR
    return (out * .8 + .12 * np.sin(pitch)) * p ** 1.6


def whoosh(d):
    t = tt(d); p = t / d; n = noise(d)
    lo = filt(n, 'bp', (300, 1800)) * (np.sin(np.pi * p) ** 1.5)
    hi = filt(n, 'high', 3000) * p ** 3 * .4
    return lo + hi


def pop():
    t = tt(.09); f = 1600 * np.exp(-t * 40) + 500
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(t, .001, .025) * .6


def tick():
    t = tt(.02); return np.sin(2 * np.pi * 3200 * t) * env(t, .0003, .004)


def beep(f):
    t = tt(.12); return np.sign(np.sin(2 * np.pi * f * t)) * .25 * env(t, .002, .05)


def chime(f):
    t = tt(1.4); x = sum(a * np.sin(2 * np.pi * f * m * t) * env(t, .001, dd) for m, a, dd in ((1, 1, .5), (2.01, .4, .25), (3.02, .2, .12), (4.1, .1, .08)))
    return x * .5


def zap():
    t = tt(.45); f = 2000 * np.exp(-t * 9) + 80
    sq = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR + 3 * np.sin(2 * np.pi * 37 * t)))
    crackle = filt(noise(.45), 'high', 2000) * (rng.random(len(t)) > .93) * 2
    return (sq * .35 + crackle * .4) * env(t, .001, .12)


def heartbeat():
    return kick() * .55


# ---------------- musique ----------------
music = np.zeros(N); drums = np.zeros(N); kicks = []
CH = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]      # Am F C G (midi)
ROOT = [45, 41, 36, 43]


def chord_at(t): return int((t // BAR) % 4)


# pad : trois versions (sombre / moyenne / ouverte) croisées selon les sections
pad_raw = np.zeros(N)
for b in range(int(TOTAL / BAR) + 1):
    t0 = b * BAR; d = BAR + .3
    for n in CH[b % 4]:
        x = supersaw(midi(n - 12), d) * .5 + supersaw(midi(n), d) * .3
        w = np.minimum(1, tt(d) / .25) * np.minimum(1, (d - tt(d)) / .3)
        place(pad_raw, x * w, t0)
pad_dark, pad_mid, pad_open = filt(pad_raw, 'low', 450), filt(pad_raw, 'low', 1400), filt(pad_raw, 'low', 5000)
# automation d'ouverture : intro sombre, montée qui s'ouvre, grooves moyens, break qui s'ouvre, drop 2 ouvert
op = np.interp(T, [0, 4.8, 5.9, 6.0, 14.4, 16.7, 16.8, 24.0, 25.4], [0, 0, .9, .45, .45, 1, .75, .75, .2])
pad = np.where(op < .5, pad_dark * (1 - op * 2) + pad_mid * op * 2, pad_mid * (2 - op * 2) + pad_open * (op * 2 - 1))
pad *= np.interp(T, [0, .3, 23.9, 24.0, 26.4], [.6, 1, 1, 1.2, 0])
pad[(T > 5.86) & (T < 6.0)] *= .05; pad[(T > 16.68) & (T < 16.8)] *= .05   # respiration avant les drops

# batterie et basse par double-croche
nsteps = int(cues['total'] / S16)
for s in range(nsteps):
    t = s * S16; st = s % 16; b = chord_at(t)
    g1, brk, g2 = in_sec(t, 'groove1'), in_sec(t, 'break'), in_sec(t, 'groove2')
    if in_sec(t, 'intro') and st in (0, 8):                       # cœur qui bat (batterie à 2 %)
        place(drums, heartbeat(), t, .7); place(drums, heartbeat(), t + .16, .45)
    if g1 or g2:
        if st in (0, 6, 8, 11) or (g2 and st == 14):                # grosse caisse
            place(drums, kick(), t, 1.0); kicks.append(t)
        if st in (4, 12): place(drums, clap(), t, .8)               # clap sur 2 et 4
        if st % 2 == 0: place(drums, hat(), t, .5 if st % 4 else .35)
        elif g2 or st in (7, 15): place(drums, hat(), t, .25)
        if st == 14 and g2: place(drums, hat(True), t, .4)
        # basse : croches sur la fondamentale, octave sur le contretemps du drop 2
        if st % 2 == 0:
            f = midi(ROOT[b] - 12 + (12 if (g2 and st % 4 == 2) else 0))
            place(music, bass_note(f, S16 * 1.8), t, .55)
        # arpège en doubles (plus discret sous la voix)
        n = CH[b][[0, 1, 2, 1][st % 4]] + (12 if st >= 8 else 0)
        place(music, pluck(midi(n)), t, .22 if g1 else .3)
    if brk:                                                         # break : arpège seul, filtré
        n = CH[b][[0, 1, 2, 1][st % 4]] + 12
        place(music, filt(pluck(midi(n)), 'low', 900 + 3000 * (t - 14.4) / 2.4), t, .2)
# roulements de caisse claire avant chaque drop (croches → doubles → triples)
for a, b in ((4.8, 5.85), (15.6, 16.68)):
    t = a
    while t < b:
        p = (t - a) / (b - a); place(drums, clap()[:int(.12 * SR)], t, .15 + .5 * p)
        t += S16 * (2 if p < .4 else 1 if p < .8 else .5)
music += pad * .32
# pompe sidechain sur la musique (sauf batterie)
sc = np.ones(N)
for k in kicks:
    i = int(k * SR); L = int(.3 * SR); seg_ = 1 - .55 * np.exp(-np.arange(L) / SR / .09)
    sc[i:i + L] = np.minimum(sc[i:i + L], seg_[:len(sc[i:i + L])])
music *= sc

# ---------------- sound design ----------------
sfx = np.zeros(N)
place(sfx, cut(boom(), .9), I['batterie_arrive'], .7); place(sfx, kick(True), I['batterie_arrive'], .9); place(sfx, cut(crash(), .5), I['batterie_arrive'], .35)  # la batterie tombe dans le cadre
place(sfx, whoosh(.25), 0.0, .6)
for t in (1.2, 2.4, 3.6): place(sfx, beep(880), t, .2); place(sfx, beep(660), t + .13, .2)  # alerte batterie faible
place(sfx, riser(1.15), 4.7, .55); place(sfx, reverse_cymbal(1.0), 5.0, .5)
place(sfx, whoosh(1.2), 4.8, .35)                                          # la prise arrive en accélérant
place(sfx, boom(), I['branchement_microsoft'], 1.0); place(sfx, zap(), I['branchement_microsoft'], .8); place(sfx, crash(), I['branchement_microsoft'], .6)
a, b = cues['compteur']                                                    # compteur 0 → 150 M$
last_v, last_t = -1, -1.0   # un tic à chaque changement de chiffre (au plus un tous les 30 ms) : ralentit avec le compteur
for t in np.arange(a, b, .005):
    v = round(150 * (1 - (1 - (t - a) / (b - a)) ** 3))
    if v != last_v and t - last_t > .03: place(sfx, tick(), t, .35); last_t = t
    last_v = v
place(sfx, chime(midi(81)), 8.1, .35)
place(sfx, zap(), I['charge_150M'], .6); place(sfx, chime(midi(69)), I['charge_150M'], .5); place(sfx, kick(True), I['charge_150M'], .5)
for k, n in (('imac', 72), ('ipod', 76), ('iphone', 81)):                 # chaque produit : coup + note qui monte
    place(sfx, kick(True), I[k], .55); place(sfx, chime(midi(n)), I[k], .3); place(sfx, crash()[:int(.6 * SR)], I[k], .12)
place(sfx, riser(2.3, 150, 4000), 14.45, .6); place(sfx, reverse_cymbal(1.6), 15.2, .55)
place(sfx, cut(boom(), .38, .1), I['drop_3000_milliards'], 1.1); place(sfx, cut(crash(), .4, .15), I['drop_3000_milliards'], .8)  # queue courte : la voix entre à 17,1 s
for c in (midi(81), midi(85), midi(88)): place(sfx, cut(chime(c), .4), I['drop_3000_milliards'], .25)   # scintillement « valeur »
place(sfx, boom(), I['fin_100'], 1.0); place(sfx, crash(), I['fin_100'], .7)
for n in CH[0]: place(sfx, supersaw(midi(n), 2.0) * env(tt(2.0), .005, .7), I['fin_100'], .12)  # accord final
for a, b in cues['souffles']: place(sfx, whoosh(b - a), a, .45)
for t in cues['pops']: place(sfx, pop(), t, .45)

# ---------------- voix ----------------
vo = np.zeros(N)
for i, t0 in enumerate(cues['vo']):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', os.path.join(VO_DIR, f'l{i}.wav'), '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'])
    place(vo, np.frombuffer(raw, dtype=np.int16).astype(float) / 32768, t0)
vo = fx(vo, Pedalboard([HighpassFilter(90), LowShelfFilter(200, 2), PeakFilter(3500, 3, .8), Compressor(-20, 3.5, 5, 80), Reverb(.12, .6, .08, .92)]))
vo /= np.abs(vo).max() / .85

# ---------------- bus et mixage ----------------
drums = fx(drums, Pedalboard([Compressor(-14, 3, 2, 60), Distortion(4)]))
music = fx(music, Pedalboard([Reverb(.45, .5, .18, .82), Compressor(-18, 2.5, 10, 120)]))
sfx = fx(sfx, Pedalboard([Reverb(.55, .4, .14, .86)]))
# ducking : musique et batterie baissent de ~9 dB pendant la voix
ve = np.abs(vo); k = int(.03 * SR); ve = np.convolve(ve, np.ones(k) / k, 'same')
vmask = np.clip(ve / .04, 0, 1)
vmask = np.maximum(vmask, np.roll(vmask, -int(.06 * SR)))   # anticipation de 60 ms : la musique baisse avant le premier mot
sm = lambda x: np.convolve(x, np.ones(int(.08 * SR)) / int(.08 * SR), 'same')
duck = sm(1 - .9 * vmask)          # musique + batterie : environ -20 dB sous la voix
duck_sfx = sm(1 - .85 * vmask)      # bruitages : leurs attaques tombent dans les blancs, leurs queues sont baissées sous la voix
bed = (music * .55 + drums * .6) * duck
# la batterie reste forte sur les impacts même si la voix démarre juste après
sfx = sfx * duck_sfx
mix = vo * 1.0 + bed + sfx * .5
mix *= np.interp(T, [0, cues['total'] - .4, cues['total'], TOTAL], [1, 1, 0, 0])
mix = mix[:int(cues['total'] * SR)]
mix = fx(mix / np.abs(mix).max() * .9, Pedalboard([Limiter(-1.5, 80)]))
tmp = OUT + '.tmp.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', tmp],
               input=(np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes(), check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), '-ac', '2', OUT], check=True)
os.remove(tmp)
L = int(cues['total'] * SR)
np.save(OUT + '.stems.npy', np.stack([vo[:L], (bed)[:L], (sfx * .5)[:L]]))
print('ok', OUT)
