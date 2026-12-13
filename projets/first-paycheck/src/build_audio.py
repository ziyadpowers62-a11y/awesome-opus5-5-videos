"""Scratch audio for the First Paycheck animatic: free TTS (espeak-ng + MBROLA),
synthesized checkout SFX, store ambience. Writes mix.wav + lines.json (durations,
per-frame mouth envelopes)."""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np

SRC = Path(__file__).resolve().parent
OUT = Path(sys.argv[1])
OUT.mkdir(parents=True, exist_ok=True)
SR = 22050
TL = json.loads((SRC / "timeline.json").read_text())
FPS, DUR = TL["fps"], TL["duration"]
N = int(DUR * SR)
rng = np.random.default_rng(7)

# voice: (mbrola voice, speed wpm, pitch 0-99, pitch range, resample factor)
VOICES = {
    "mom":    ("mb-us1", 148, 38, 40, 1.00),
    "ruth":   ("mb-us1", 150, 22, 60, 0.94),
    "marcus": ("mb-us3", 160, 58, 45, 1.00),
}

def read_wav(p):
    with wave.open(str(p)) as w:
        sr = w.getframerate()
        a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    if sr != SR:
        a = np.interp(np.arange(0, len(a), sr / SR), np.arange(len(a)), a)
    return a

def tts(line):
    v, spd, pitch, rng_, fac = VOICES[line["who"]]
    raw = OUT / f"{line['id']}_raw.wav"
    subprocess.run(["espeak-ng", "-v", v, "-s", str(spd), "-p", str(pitch), "-g", "4",
                    "-w", str(raw), line["text"]], check=True, capture_output=True)
    a = read_wav(raw)
    if fac != 1.0:  # lower pitch + slightly slower for an older voice
        a = np.interp(np.arange(0, len(a), fac), np.arange(len(a)), a)
    nz = np.where(np.abs(a) > 0.01)[0]
    a = a[max(nz[0] - 200, 0): nz[-1] + 400] if len(nz) else a
    a = a / (np.abs(a).max() + 1e-6) * (0.45 if line.get("soft") else 0.8)
    if line.get("offscreen"):  # a bit roomier / duller
        k = np.ones(6) / 6
        a = np.convolve(a, k, mode="same") * 0.75
        a = a + 0.18 * np.concatenate([np.zeros(1800), a[:-1800]])
    return a

def env(a, n):
    t = np.linspace(0, 1, n)
    return np.exp(-t * 3)

def noise(n): return rng.standard_normal(n).astype(np.float32)

def bandpass(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, len(x)).astype(np.float32)

def tone(freq, dur, amp=0.3):
    n = int(dur * SR); t = np.arange(n) / SR
    a = np.sin(2 * np.pi * freq * t) * amp
    fade = np.minimum(1, np.minimum(t / 0.005, (dur - t) / 0.01))
    return (a * fade).astype(np.float32)

def sfx(kind):
    if kind in ("scan", "scan_far"):
        a = tone(2350, 0.09, 0.22 if kind == "scan" else 0.08)
        return a
    if kind == "void":
        return np.concatenate([tone(880, 0.12, 0.18), np.zeros(int(0.05 * SR)), tone(660, 0.18, 0.18)])
    if kind == "buzz":
        out = []
        for _ in range(2):
            n = int(0.28 * SR); t = np.arange(n) / SR
            b = np.sign(np.sin(2 * np.pi * 165 * t)) * 0.10 * np.minimum(1, (0.28 - t) / 0.03)
            out += [bandpass(b.astype(np.float32), 80, 900), np.zeros(int(0.12 * SR), np.float32)]
        return np.concatenate(out)
    if kind == "slide":
        n = int(0.5 * SR); return bandpass(noise(n), 300, 2500) * 0.05 * np.hanning(n)
    if kind == "coins":
        out = np.zeros(int(0.9 * SR), np.float32)
        for k in range(6):
            s = int(rng.uniform(0, 0.6) * SR); f = rng.uniform(3500, 6500)
            c = tone(f, 0.25, 0.07) * env(None, int(0.25 * SR)) + tone(f * 1.47, 0.25, 0.04) * env(None, int(0.25 * SR))
            out[s:s + len(c)] += c[: len(out) - s]
        return out
    if kind == "lock":
        n = int(0.04 * SR); return bandpass(noise(n), 1500, 6000) * 0.15 * np.hanning(n)
    if kind == "tap":
        return np.concatenate([tone(1320, 0.11, 0.2), np.zeros(int(0.04 * SR)), tone(1760, 0.22, 0.2)])
    if kind == "rustle":
        n = int(1.6 * SR); x = bandpass(noise(n), 1200, 7000)
        am = np.abs(bandpass(noise(n), 3, 18)); am /= am.max()
        return x * am * 0.09 * np.hanning(n)
    if kind == "printer":
        n = int(1.8 * SR); t = np.arange(n) / SR
        x = bandpass(noise(n), 600, 3000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 38 * t)))
        x += tone(240, 1.8, 0.03)
        return x * 0.06 * np.minimum(1, np.minimum(t / 0.05, (1.8 - t) / 0.1))
    if kind == "tear":
        n = int(0.25 * SR); return bandpass(noise(n), 2000, 8000) * 0.08 * np.linspace(1, 0, n)
    raise ValueError(kind)

mix = np.zeros(N, np.float32)
# store ambience: low room tone + fluorescent hum + distant soft activity
amb = bandpass(noise(N), 60, 500) * 0.020 + tone(120, DUR, 0.006)[:N] + bandpass(noise(N), 800, 3000) * 0.004
amb[int(TL["shots"][-1]["start"] * SR):] *= np.linspace(1, 0, N - int(TL["shots"][-1]["start"] * SR))
mix += amb
# distant scanner beeps from other lanes
for t in np.arange(1.5, 52, 3.7):
    s = int((t + rng.uniform(-0.8, 0.8)) * SR); b = tone(2600, 0.08, 0.025)
    mix[s:s + len(b)] += b

for s in TL["sfx"]:
    for t in s["t"]:
        a = sfx(s["kind"]); i = int(t * SR)
        mix[i:i + len(a)] += a[: N - i]

lines_out = []
nframes = int(DUR * FPS)
for ln in TL["lines"]:
    a = tts(ln); i = int(ln["t"] * SR)
    mix[i:i + len(a)] += a[: N - i]
    d = len(a) / SR
    # mouth envelope per frame
    hop = SR // FPS
    e = [float(np.sqrt(np.mean(a[k:k + hop] ** 2))) for k in range(0, len(a), hop)]
    m = max(e) or 1
    e = [min(1, x / m * 1.4) for x in e]
    lines_out.append({**ln, "dur": round(d, 3), "end": round(ln["t"] + d, 3),
                      "env_start_frame": int(round(ln["t"] * FPS)), "env": [round(x, 3) for x in e]})
    print(f"{ln['id']} {ln['who']:7s} {ln['t']:5.1f}–{ln['t'] + d:5.1f}  ({d:.2f}s) {ln['text']}")

# overlap check
for a, b in zip(lines_out, lines_out[1:]):
    if a["end"] > b["t"] - 0.15:
        print("WARN overlap", a["id"], a["end"], "->", b["id"], b["t"])

mix = np.tanh(mix * 1.1) * 0.95
with wave.open(str(OUT / "mix.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
(OUT / "lines.json").write_text(json.dumps(lines_out))
print("wrote", OUT / "mix.wav")
