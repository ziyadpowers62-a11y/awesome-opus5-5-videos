"""Final audio for "First Paycheck": clean Kokoro dialogue (fp32), room tone without hiss,
checkout SFX, bed ducked under dialogue, soft original piano at the end. No saturation.
usage: python3 build_audio.py <outDir> <timeline.json> <kokoroDir>
Writes dialogue.wav, bed.wav, mix.wav (24 kHz mono, peak <= -3 dBFS) and lines.json."""
import json, sys, wave
from pathlib import Path
import numpy as np

OUT, TLP, KDIR = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
OUT.mkdir(parents=True, exist_ok=True)
TL = json.loads(TLP.read_text())
SR, FPS, DUR = 24000, TL["fps"], TL["duration"]
N = int(DUR * SR)
rng = np.random.default_rng(7)

def write(p, a):
    with wave.open(str(p), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes())

def fft_filter(x, lo=None, hi=None):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    g = np.ones_like(f)
    if lo: g *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** 4)   # 2nd-order-like high-pass
    if hi: g *= 1 / np.sqrt(1 + (f / hi) ** 4)                       # 2nd-order-like low-pass
    return np.fft.irfft(X * g, len(x)).astype(np.float32)

def noise(n): return rng.standard_normal(n).astype(np.float32)
def fade(a, i=0.01, o=0.03):
    a = a.copy(); ni, no = int(i * SR), int(o * SR)
    a[:ni] *= np.linspace(0, 1, ni); a[-no:] *= np.linspace(1, 0, no); return a
def tone(freq, dur, amp):
    t = np.arange(int(dur * SR)) / SR
    return fade(np.sin(2 * np.pi * freq * t).astype(np.float32) * amp, 0.004, 0.02)
def db(x): return 10 ** (x / 20)

# ---------- dialogue ----------
from kokoro_onnx import Kokoro
K = Kokoro(str(KDIR / "kokoro-v1.0.onnx"), str(KDIR / "voices-v1.0.bin"))
dia = np.zeros(N, np.float32)
lines_out = []
prev_end = 0.0
for ln in TL["lines"]:
    if "t" not in ln: ln["t"] = round(prev_end + ln.get("gap", 0.35), 3)   # chain lines: no dead air
    cfg = TL["voices"][ln["who"]]
    a, sr = K.create(ln["text"], voice=cfg["voice"], speed=cfg["speed"], lang="en-us")
    assert sr == SR, sr
    a = np.asarray(a, np.float32)
    nz = np.where(np.abs(a) > 0.008)[0]
    a = a[max(nz[0] - int(0.01 * SR), 0): nz[-1] + int(0.06 * SR)]
    a = fft_filter(a, lo=75)
    # loudness-normalise each line on its voiced RMS (consistent level line to line)
    fr = int(0.02 * SR); r = np.array([np.sqrt(np.mean(a[i:i + fr] ** 2)) for i in range(0, len(a) - fr, fr)])
    voiced = r[r > r.max() * 0.25]
    target = db(-21 if ln.get("soft") else -18)
    a = a * (target / (np.sqrt(np.mean(voiced ** 2)) + 1e-9))
    pk = np.abs(a).max()
    if pk > db(-4): a *= db(-4) / pk            # gain only, never clipped or saturated
    a = fade(a)
    i = int(ln["t"] * SR); dia[i:i + len(a)] += a[: N - i]
    hop = SR // FPS
    e = [float(np.sqrt(np.mean(a[k:k + hop] ** 2))) for k in range(0, len(a), hop)]
    m = max(e) or 1
    lines_out.append({**ln, "dur": round(len(a) / SR, 3), "end": round(ln["t"] + len(a) / SR, 3),
                      "env": [round(min(1, x / m * 1.4), 3) for x in e]})
    prev_end = ln["t"] + len(a) / SR
    print(f"{ln['id']} {ln['who']:7s} {ln['t']:5.2f}-{ln['t'] + len(a) / SR:5.2f}  {ln['text']}")
for a_, b_ in zip(lines_out, lines_out[1:]):
    if a_["end"] > b_["t"] - 0.12: print("WARN overlap", a_["id"], a_["end"], "->", b_["id"], b_["t"])

# ---------- SFX ----------
def sfx(kind):
    if kind == "scan": return tone(2350, 0.09, db(-24))
    if kind == "scan_far": return tone(2600, 0.08, db(-36))
    if kind == "void": return np.concatenate([tone(880, 0.12, db(-26)), np.zeros(int(0.05 * SR), np.float32), tone(660, 0.18, db(-26))])
    if kind == "slide": n = int(0.45 * SR); return fft_filter(noise(n), 250, 2200) * db(-34) * np.hanning(n).astype(np.float32)
    if kind == "coins":
        out = np.zeros(int(0.9 * SR), np.float32)
        for _ in range(6):
            s = int(rng.uniform(0, 0.55) * SR); f = rng.uniform(3000, 5200); n = int(0.25 * SR)
            c = (tone(f, 0.25, db(-32)) + tone(f * 1.47, 0.25, db(-38))) * np.exp(-np.arange(n) / SR * 14).astype(np.float32)
            out[s:s + n] += c[: len(out) - s]
        return out
    if kind == "lock": n = int(0.05 * SR); return fft_filter(noise(n), 1200, 5000) * db(-30) * np.hanning(n).astype(np.float32)
    if kind == "tap": return np.concatenate([tone(1320, 0.11, db(-24)), np.zeros(int(0.04 * SR), np.float32), tone(1760, 0.22, db(-24))])
    if kind == "rustle":
        n = int(1.4 * SR); x = fft_filter(noise(n), 900, 6000)
        am = np.abs(fft_filter(noise(n), None, 14)); am /= am.max()
        return x * am * db(-28) * np.hanning(n).astype(np.float32)
    if kind == "printer":
        n = int(1.8 * SR); t = np.arange(n) / SR
        x = fft_filter(noise(n), 500, 2500) * (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 36 * t))).astype(np.float32)
        return fade(x * db(-34) + tone(220, 1.8, db(-44)), 0.05, 0.1)
    if kind == "tear": n = int(0.22 * SR); return fft_filter(noise(n), 1500, 6000) * db(-32) * np.linspace(1, 0, n).astype(np.float32)
    raise ValueError(kind)

bed = np.zeros(N, np.float32)
# room tone: low, warm, no hiss (everything above ~450 Hz rolled off)
room = fft_filter(noise(N), 50, 450); room *= db(-46) / np.sqrt(np.mean(room ** 2))
bed += room + tone(120, DUR, db(-60))[:N]
for t in np.arange(1.8, DUR - 8, 4.3):            # occasional distant scanner from other lanes
    s = int((t + rng.uniform(-0.9, 0.9)) * SR); b = sfx("scan_far"); bed[s:s + len(b)] += b[: N - s]
for s in TL["sfx"]:
    for t in s["t"]:
        a = sfx(s["kind"]); i = int(t * SR); bed[i:i + len(a)] += a[: N - i]

# piano (original, sparse) under the final held reaction only
if "music" in TL:
    m0, m1 = TL["music"]["start"], TL["music"]["end"]
    nt = lambda k: 440.0 * 2 ** (k / 12)
    def piano(freq, dur, amp):
        n = int(dur * SR); t = np.arange(n) / SR
        x = sum(np.sin(2 * np.pi * freq * h * t) * (0.55 ** (h - 1)) * np.exp(-t * (1.4 + h * 0.8)) for h in range(1, 6))
        return fade((x * amp).astype(np.float32), 0.006, 0.3)
    chords = [[-16, -4, 0, 3], [-12, -5, 0, 3], [-19, -7, -3, 0], [-23, -11, -7, -2]]
    t0, ci = m0, 0
    while t0 < m1 - 1.5:
        for j, k in enumerate(chords[ci % 4]):
            p = piano(nt(k), 3.4, db(-30 if j == 0 else -33)); i = int((t0 + j * 0.3) * SR)
            bed[i:i + len(p)] += p[: max(0, N - i)]
        t0 += 2.4; ci += 1

# underscore: warm sustained pad (original), low under the dialogue
if "pad" in TL:
    p0, p1 = TL["pad"]["start"], TL["pad"]["end"]; lvl = db(TL["pad"].get("db", -36))
    nt = lambda k: 440.0 * 2 ** (k / 12)
    prog = [[-28, -16, -12, -9], [-24, -12, -9, -5], [-31, -19, -15, -12], [-35, -23, -19, -14]]  # F, Am, Dm, Bb
    seg = 4.0; t0 = p0; ci = 0
    while t0 < p1:
        n = int((seg + 1.5) * SR); t = np.arange(n) / SR
        x = sum(np.sin(2 * np.pi * nt(k) * t + j) * (1.0 if j else 1.3) for j, k in enumerate(prog[ci % 4]))
        x += 0.25 * sum(np.sin(2 * np.pi * 2 * nt(k) * t * 1.002) for k in prog[ci % 4][1:])
        env = np.minimum(1, t / 1.2) * np.minimum(1, (seg + 1.5 - t) / 1.5)
        x = fft_filter((x * env).astype(np.float32), 60, 1800)
        x *= lvl / (np.sqrt(np.mean(x ** 2)) + 1e-9)
        # swell toward the end of the scene
        sw = 1 + 0.8 * np.clip((t0 - p0) / max(1, p1 - p0), 0, 1)
        i = int(t0 * SR); bed[i:i + n] += (x * sw)[: max(0, N - i)]
        t0 += seg; ci += 1
    fi = int(p0 * SR); fl = int(2.5 * SR); bed[fi:fi + fl] *= 1  # pad has its own 1.2 s attack

# duck bed 5 dB under dialogue (smooth)
act = np.zeros(N, np.float32)
for l in lines_out: act[int(l["t"] * SR): int(l["end"] * SR)] = 1
k = int(0.15 * SR); act = np.convolve(act, np.ones(k) / k, mode="same")
bed *= (1 - act * (1 - db(-5)))
fo = int((DUR - 1.0) * SR); bed[fo:] *= np.linspace(1, 0, N - fo)

mix = dia + bed
pk = np.abs(mix).max()
if pk > db(-3): mix *= db(-3) / pk
print("mix peak dBFS %.1f" % (20 * np.log10(np.abs(mix).max())))
write(OUT / "dialogue.wav", dia); write(OUT / "bed.wav", bed); write(OUT / "mix.wav", mix)
(OUT / "lines.json").write_text(json.dumps(lines_out))
