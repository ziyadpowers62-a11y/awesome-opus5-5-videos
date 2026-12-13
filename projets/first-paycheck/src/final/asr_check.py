"""Intelligibility check: transcribe each dialogue line out of the final mix with Whisper (sherpa-onnx)
and compare with the script. usage: python3 asr_check.py <audioDir> <whisperDir> [mix.wav]"""
import json, re, sys, wave
from pathlib import Path
import numpy as np, sherpa_onnx

A, WD = Path(sys.argv[1]), Path(sys.argv[2])
mixp = Path(sys.argv[3]) if len(sys.argv) > 3 else A / "mix.wav"
rec = sherpa_onnx.OfflineRecognizer.from_whisper(
    encoder=str(WD / "base.en-encoder.onnx"), decoder=str(WD / "base.en-decoder.onnx"),
    tokens=str(WD / "base.en-tokens.txt"), language="en", task="transcribe", num_threads=4)
with wave.open(str(mixp)) as w:
    sr = w.getframerate(); ch = w.getnchannels()
    x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    if ch > 1: x = x.reshape(-1, ch).mean(1)
norm = lambda s: re.sub(r"[^a-z0-9 ]", "", s.lower().replace("'em", "them").replace("-", " ")).split()
NUM = {"52": ["fifty", "two"], "1": ["one"]}
def wer(ref, hyp):
    r, h = norm(ref), norm(hyp)
    d = np.arange(len(h) + 1)
    for i, rw in enumerate(r, 1):
        prev, d[0] = d.copy(), i
        for j, hw in enumerate(h, 1):
            d[j] = min(prev[j] + 1, d[j - 1] + 1, prev[j - 1] + (rw != hw))
    return d[len(h)] / max(1, len(r))
bad = 0
for l in json.loads((A / "lines.json").read_text()):
    s = rec.create_stream(); a, b = int((l["t"] - 0.15) * sr), int((l["end"] + 0.2) * sr)
    s.accept_waveform(sr, x[a:b]); rec.decode_stream(s)
    hyp = s.result.text.strip(); e = wer(l["text"], hyp)
    flag = "OK " if e <= 0.25 else "CHK"; bad += e > 0.25
    print(f"{flag} {l['id']} WER {e:4.2f} | script: {l['text']}\n               heard: {hyp}")
print("lines needing a listen:", bad)
