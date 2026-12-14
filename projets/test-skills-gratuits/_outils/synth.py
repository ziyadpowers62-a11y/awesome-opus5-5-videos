"""synth.py — musique et bruitages 100 % synthétisés (numpy), aucun sample, aucun crédit.

Utilisation (en module):
    from synth import *
    write('out.wav', drill_track(bpm=142, bars=18, sections={...}))
    write('whoosh.wav', whoosh(0.6))
"""
import numpy as np, wave

SR = 48000
rng = np.random.default_rng(7)


def write(path, x, sr=SR):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    peak = np.max(np.abs(x)) or 1
    x = x / peak * 0.89
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes((x * 32767).astype('<i2').tobytes())


def t_(d):
    return np.arange(int(d * SR)) / SR


def env(n, a=0.002, r=None, curve=4.0):
    e = np.ones(n)
    na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    if r is not None:
        e *= np.exp(-curve * np.arange(n) / (r * SR))
    return e


def lowpass(x, cut):
    """one-pole lowpass, cut can be array (per-sample)"""
    cut = np.broadcast_to(np.asarray(cut, float), x.shape)
    a = 1 - np.exp(-2 * np.pi * cut / SR)
    y = np.empty_like(x); s = 0.0
    for i in range(len(x)):
        s += a[i] * (x[i] - s); y[i] = s
    return y


def lp_fast(x, cut):
    # fixed cutoff, vectorised via scipy-free IIR using cumulative trick (2 passes one-pole)
    from numpy.lib.stride_tricks import sliding_window_view  # noqa
    a = 1 - np.exp(-2 * np.pi * cut / SR)
    y = np.empty_like(x); s = 0.0
    for i in range(len(x)):
        s += a * (x[i] - s); y[i] = s
    return y


def hp(x, cut):
    return x - lp_fast(x, cut)


def noise(d):
    return rng.standard_normal(int(d * SR))


# ---------------- drums ----------------

def kick(d=0.45):
    t = t_(d); f = 45 + 120 * np.exp(-t * 35)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * np.exp(-t * 7)
    x[:200] += noise(200 / SR) * np.linspace(.6, 0, 200)
    return np.tanh(x * 2.2)


def snare(d=0.32):
    t = t_(d)
    body = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 28)
    n = hp(noise(d), 1200) * np.exp(-t * 14)
    return np.tanh((body * .6 + n * .9) * 1.8)


def clap(d=0.3):
    t = t_(d); n = hp(noise(d), 900)
    e = np.zeros_like(t)
    for o in (0, .011, .022):
        m = t >= o; e[m] += np.exp(-(t[m] - o) * 60)
    e += np.exp(-t * 12) * .5
    return n * e


def hat(d=0.06, open_=False):
    d = 0.3 if open_ else d
    t = t_(d); n = hp(noise(d), 7000)
    return n * np.exp(-t * (10 if open_ else 70)) * .5


def bass808(d, f0, f1=None, slide=0.08, drive=1.6):
    t = t_(d)
    f = np.full_like(t, f0)
    if f1:
        k = np.clip((t - (d - slide - 0.05)) / slide, 0, 1)
        f = f0 * (f1 / f0) ** k
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + .25 * np.sin(2 * ph)
    e = env(len(t), .003) * np.clip(1.2 - t / (d + .3), 0, 1)
    e[-300:] *= np.linspace(1, 0, 300)
    return np.tanh(x * e * drive) * .9


def bell(d, f, bright=1.0):
    t = t_(d)
    x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k)
            for a, r, k in [(1, 1, 3), (.5 * bright, 2.76, 6), (.3 * bright, 5.4, 9), (.2, 2, 4)])
    return x * env(len(t), .002)


def pad(d, freqs, cut=900):
    t = t_(d); x = np.zeros_like(t)
    for f in freqs:
        for det in (-0.12, 0, 0.11):
            ph = rng.random() * 6.28
            x += ((2 * ((f * (1 + det / 100) * t + ph) % 1) - 1))
    x = lp_fast(x / (len(freqs) * 3), cut)
    a = min(1.0, d / 3)
    return x * env(len(t), a) * np.clip((d - t) / .4, 0, 1)


def note(n):  # midi -> Hz
    return 440 * 2 ** ((n - 69) / 12)


def place(buf, clip, t, gain=1.0):
    i = int(t * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(clip))
    buf[i:j] += clip[:j - i] * gain


# --------------- SFX ---------------

def whoosh(d=0.6, up=True):
    t = t_(d); n = noise(d)
    cut = (300 + 5000 * (t / d) ** 2) if up else (5000 - 4700 * (t / d) ** .5)
    x = lowpass(n, cut)
    e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5
    return x * e


def riser(d=2.0):
    t = t_(d); n = noise(d)
    x = lowpass(n, 200 + 8000 * (t / d) ** 2) * (t / d) ** 2
    tone = np.sin(2 * np.pi * np.cumsum(200 + 600 * (t / d) ** 2) / SR) * (t / d) ** 3 * .3
    return x + tone


def impact(d=1.6):
    t = t_(d)
    boom = np.sin(2 * np.pi * np.cumsum(30 + 70 * np.exp(-t * 8)) / SR) * np.exp(-t * 2.5)
    crack = hp(noise(d), 2000) * np.exp(-t * 25)
    tail = lowpass(noise(d), 600) * np.exp(-t * 3) * .4
    return np.tanh((boom * 1.4 + crack * .5 + tail) * 1.5)


def click(d=0.05):
    t = t_(d)
    return (np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 300) + hp(noise(d), 3000) * np.exp(-t * 400) * .5)


def pop(d=0.12):
    t = t_(d)
    return np.sin(2 * np.pi * np.cumsum(900 - 500 * t / d) / SR) * np.exp(-t * 40)


def ding(d=1.4):
    return bell(d, 1568, .8) * .6 + bell(d, 2349, .5) * .3


def crackle(d=1.5, dens=60):
    x = np.zeros(int(d * SR))
    for _ in range(int(dens * d)):
        i = rng.integers(0, len(x) - 400)
        x[i:i + 400] += hp(noise(400 / SR), 2500) * np.exp(-np.arange(400) / 40) * rng.random()
    x += lowpass(noise(d), 400) * .15
    return x * np.clip(np.minimum(t_(d) / .2, (d - t_(d)) / .4), 0, 1)


def tape_stop(d=0.5):
    t = t_(d); f = 220 * (1 - t / d) ** 2
    return np.tanh(np.sin(2 * np.pi * np.cumsum(f) / SR) * 2) * (1 - t / d) * .6


def scratch(d=0.35):
    t = t_(d)
    f = 800 + 700 * np.sin(2 * np.pi * 6 * t)
    return lowpass(noise(d), f) * np.sin(np.pi * t / d) * 3


# --------------- drill track ---------------

def drill_track(bpm, bars, intro_bars=3, breaks=(), drops=(), stop_at=None, key=49, seed=1):
    """UK/Ivoire-drill style: half-time snare on 3, sliding 808s, triplet hats, dark bell melody, minor key.
    breaks: list of bar indices with no drums; drops: bar indices with a crash+impact; stop_at: seconds where all stops."""
    beat = 60 / bpm; bar = 4 * beat
    total = bars * bar + 2
    L = np.zeros(int(total * SR)); R = np.zeros_like(L)
    mono = np.zeros_like(L)
    root = key  # C#3 = 49
    # chord progression (minor): i - VI - iv - v
    prog = [0, -4, 5, -2]
    for b in range(bars):
        t0 = b * bar
        deg = prog[b % 4]
        # pad
        p = pad(bar, [note(root + 12 + deg), note(root + 15 + deg), note(root + 19 + deg)], cut=700 if b < intro_bars else 1100)
        place(mono, p, t0, .25)
        # bell melody (eighth notes pattern)
        mel = [0, 3, 7, 3, 10, 7, 3, 2] if b % 2 == 0 else [0, 3, 7, 12, 10, 7, 5, 3]
        for k, m in enumerate(mel):
            if k in (3, 6) and b % 4 == 3:
                continue
            place(L if k % 2 else R, bell(beat * 1.5, note(root + 24 + deg + m)), t0 + k * beat / 2, .14)
        drums = b >= intro_bars and b not in breaks
        if not drums:
            continue
        # hats: 16ths with triplet rolls
        for k in range(16):
            tt = t0 + k * beat / 4
            if (k in (6, 14)) and (b % 2):
                for r in range(3):
                    place(mono, hat(), tt + r * beat / 6, .5)
            elif k % 2 == 0 or (k in (3, 11)):
                place(mono, hat(), tt, .55 if k % 4 == 0 else .38)
        place(mono, hat(open_=True), t0 + 3.5 * beat, .25)
        # snare/clap on beat 3 (half time) + ghost
        place(mono, snare(), t0 + 2 * beat, .8)
        place(mono, clap(), t0 + 2 * beat, .5)
        if b % 2:
            place(mono, snare(), t0 + 3.75 * beat, .35)
        # kicks + 808 (drill syncopation)
        kpos = [0, 1.5, 2.75] if b % 2 == 0 else [0, 0.75, 2.5, 3.25]
        for kp in kpos:
            place(mono, kick(), t0 + kp * beat, .9)
        bl = [(0, 1.5, 0), (1.5, 1.25, 0), (2.75, 1.25, 7)] if b % 2 == 0 else [(0, .75, 0), (.75, 1.75, 0), (2.5, 1.5, -2)]
        for (s, dlen, iv) in bl:
            f0 = note(root - 12 + deg + iv)
            f1 = note(root - 12 + deg + iv + (5 if s > 2 else 0)) if s > 2 else None
            place(mono, bass808(dlen * beat, f0, f1), t0 + s * beat, .75)
    for b in drops:
        place(mono, impact(2.0), b * bar, .7)
        place(mono, hp(noise(1.5), 4000) * np.exp(-t_(1.5) * 3), b * bar, .25)
    out = np.stack([mono + L, mono + R], 1)
    if stop_at:
        i = int(stop_at * SR); out[i:] *= 0
    return out
