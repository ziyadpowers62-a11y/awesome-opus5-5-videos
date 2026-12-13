#!/usr/bin/env python3
"""First Paycheck: final renderer.

Repo usage: python3 src/final/render_final.py src/final/timeline.json assets assets/audio out/first-paycheck_final_9x16.mp4

usage: python3 render_final.py <timeline.json> <imgDir> <audioDir> <out.mp4> [--from S --to E] [--stills DIR]

imgDir holds shots/*.png|jpg and patch/*.png (full-size RGBA from make_patch.py, or
cropped with patch/offsets.json as stored in assets/).
audioDir holds mix.wav and lines.json from build_audio.py.
Frames are composited at source resolution (1536x2752): base image, then the
timed face patches (mouth driven by each line's per-frame loudness envelope,
blinks, expression changes). A slow camera move with a little handheld drift
is then applied, followed by captions, the title and fades. Raw frames go to
ffmpeg (H.264 High, 1 s GOP, faststart) with compressed, limited audio (about -15 LUFS).
"""
import json, math, os, subprocess, sys
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

OW, OH, FPS = 1080, 1920, 24
FONT_B = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"
FONT_I = "/usr/share/fonts/opentype/inter/Inter-SemiBoldItalic.otf"
FONT_T = "/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf"

args = sys.argv[1:]
opt = {}
for k in ("--from", "--to", "--stills"):
    if k in args:
        i = args.index(k); opt[k] = args[i + 1]; del args[i:i + 2]
TL, IMG, AUD, OUT = args
tl = json.load(open(TL))
lines = json.load(open(os.path.join(AUD, "lines.json")))
DUR = tl["duration"]
NF = int(round(DUR * FPS))

def smooth(x):
    x = min(1.0, max(0.0, x)); return x * x * (3 - 2 * x)

# ---------- assets
def load_base(n):
    f = os.path.join(IMG, "shots", n + ".png")
    im = cv2.imread(f if os.path.exists(f) else f[:-4] + ".jpg")
    return cv2.GaussianBlur(im, (0, 0), 0.55)  # pre-filter: we downscale ~0.7x

class Patch:
    def __init__(self, n):
        p = cv2.imread(os.path.join(IMG, "patch", n + ".png"), cv2.IMREAD_UNCHANGED)
        if n in OFFS:  # cropped patch (repo format): offset of its top-left corner
            ox, oy = OFFS[n]; p_full = None
            self.x0, self.y0 = ox, oy; self.y1, self.x1 = oy + p.shape[0], ox + p.shape[1]
            c = p.astype(np.float32)
        else:          # full-size patch straight from make_patch.py
            ys, xs = np.where(p[..., 3] > 2)
            self.y0, self.y1, self.x0, self.x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
            c = p[self.y0:self.y1, self.x0:self.x1].astype(np.float32)
        c[..., :3] = cv2.GaussianBlur(c[..., :3], (0, 0), 0.55)
        self.rgb = c[..., :3]; self.a = c[..., 3:] / 255.0
    def apply(self, img, w):
        if w <= 0.01: return
        r = img[self.y0:self.y1, self.x0:self.x1].astype(np.float32)
        a = self.a * min(1.0, w)
        img[self.y0:self.y1, self.x0:self.x1] = (r * (1 - a) + self.rgb * a + 0.5).astype(np.uint8)

_offf = os.path.join(IMG, "patch", "offsets.json")
OFFS = json.load(open(_offf)) if os.path.exists(_offf) else {}
bases = {n: load_base(n) for n in ["s1", "s2", "s3", "s4", "s5", "s6", "s7ui", "s9b", "s10"]}
P = {n[:-4]: Patch(n[:-4]) for n in os.listdir(os.path.join(IMG, "patch")) if n.endswith(".png")}
SH, SW = bases["s1"].shape[:2]

# ---------- mouth envelopes
def mouth(who, f):
    """0..1 mouth openness for speaker at frame f (0 if not speaking)."""
    for L in lines:
        if L["who"] != who: continue
        f0 = int(round(L["t"] * FPS)); env = L["env"]
        if f0 <= f < f0 + len(env):
            e = env[f - f0]
            return smooth((e - 0.22) / 0.45)
    return 0.0

def blink_track(t0, t1, seed):
    rng = np.random.default_rng(seed); out = []; t = t0 + rng.uniform(0.9, 2.0)
    while t < t1 - 0.4:
        out.append(t); t += rng.uniform(2.8, 4.5)
    return out

def blink_w(t, track):
    for b in track:
        d = (t - b) * FPS
        if 0 <= d < 5: return [0.5, 1, 1, 0.6, 0.25][int(d)]
    return 0.0

# ---------- shots: base, camera (z, cx, cy) start->end, face layers
shots = {s["id"]: s for s in tl["shots"]}
CAM = {
    1:  ("s1",  (1.00, 768, 1376), (1.07, 790, 1350)),
    2:  ("s2",  (1.06, 800, 1300), (1.16, 820, 1230)),
    3:  ("s3",  (1.02, 900, 1280), (1.14, 960, 1160)),
    4:  ("s4",  (1.00, 768, 1376), (1.10, 820, 1460)),
    5:  ("s5",  (1.00, 768, 1376), (1.06, 700, 1340)),
    6:  ("s6",  (1.42, 975, 1160), (1.50, 960, 1140)),
    7:  ("s7ui", (1.00, 784, 1300), (1.10, 784, 1200)),
    8:  ("s6",  (1.62, 930, 1150), (1.72, 920, 1130)),
    9:  ("s9b", (1.02, 900, 1290), (1.16, 930, 1150)),
    10: ("s10", (1.00, 768, 1376), (1.05, 745, 1376)),
}
BL = {sid: {} for sid in shots}
def bl(sid, key, seed):
    s = shots[sid]; BL[sid][key] = blink_track(s["start"], s["end"], seed)
bl(2, "r", 2); bl(3, "m", 3); bl(5, "m", 51); bl(5, "w", 52); bl(6, "w", 6)
bl(8, "w", 8); bl(9, "m", 9); bl(10, "w", 10)

def faces(sid, img, f, t):
    B = BL[sid]
    if sid == 1:
        P["s1_mom_mouth"].apply(img, mouth("mom", f)); P["s1_ruth_mouth"].apply(img, mouth("ruth", f))
    elif sid == 2:
        P["s2_blink"].apply(img, blink_w(t, B["r"])); P["s2_mouth"].apply(img, mouth("ruth", f))
    elif sid == 3:
        P["s3_blink"].apply(img, blink_w(t, B["m"]))
    elif sid == 5:
        P["s5_mar_blink"].apply(img, blink_w(t, B["m"])); P["s5_mom_blink"].apply(img, blink_w(t, B["w"]))
        P["s5_mar_mouth"].apply(img, mouth("marcus", f)); P["s5_mom_mouth"].apply(img, mouth("mom", f))
    elif sid == 6:
        P["s6_blink"].apply(img, blink_w(t, B["w"])); P["s6_mouth"].apply(img, mouth("mom", f))
    elif sid == 8:
        P["s8_eyes"].apply(img, 1.0)  # eyes up from the phone to her son
        P["s6_blink"].apply(img, blink_w(t, B["w"])); P["s6_mouth"].apply(img, mouth("mom", f))
    elif sid == 9:
        up = smooth((t - 55.3) / 0.45)  # looks at the cart, then up at Mom
        P["s9_eyes"].apply(img, up); P["s9_smile"].apply(img, up * smooth((t - 55.6) / 0.6))
        P["s9_mouth"].apply(img, mouth("marcus", f))
        P["s9_blink"].apply(img, blink_w(t, B["m"]))
    elif sid == 10:
        P["s10_smile"].apply(img, smooth((t - 67.6) / 1.4))
        P["s10_blink"].apply(img, blink_w(t, B["w"]))

def camera(sid, t):
    s = shots[sid]; _, a, b = CAM[sid]
    u = smooth((t - s["start"]) / (s["end"] - s["start"]))
    z, cx, cy = [a[i] + (b[i] - a[i]) * u for i in range(3)]
    amp = 7.0 if sid == 7 else 3.5  # handheld drift, output px
    dx = amp * (math.sin(2 * math.pi * 0.13 * t + sid) + 0.6 * math.sin(2 * math.pi * 0.29 * t + 2 * sid))
    dy = amp * (math.sin(2 * math.pi * 0.11 * t + 3 * sid) + 0.6 * math.sin(2 * math.pi * 0.23 * t + sid))
    w = SW / z; h = w * OH / OW; k = OW / w
    cx += dx / k; cy += dy / k
    cx = min(SW - w / 2, max(w / 2, cx)); cy = min(SH - h / 2, max(h / 2, cy))
    return np.float32([[k, 0, -(cx - w / 2) * k], [0, k, -(cy - h / 2) * k]])

# ---------- text
def text_img(txt, font, size, fill, stroke=6, maxw=860, shadow=False):
    fnt = ImageFont.truetype(font, size)
    words, rows, cur = txt.split(), [], ""
    for w_ in words:
        cand = (cur + " " + w_).strip()
        if fnt.getlength(cand) > maxw and cur: rows.append(cur); cur = w_
        else: cur = cand
    rows.append(cur)
    lh = int(size * 1.22); W = int(max(fnt.getlength(r) for r in rows)) + 4 * stroke + 40
    Hh = lh * len(rows) + 4 * stroke + 30
    im = Image.new("RGBA", (W, Hh), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for i, r in enumerate(rows):
        x = (W - fnt.getlength(r)) / 2; y = 2 * stroke + 10 + i * lh
        d.text((x, y), r, font=fnt, fill=fill, stroke_width=stroke, stroke_fill=(0, 0, 0, 255))
    a = np.array(im).astype(np.float32)
    if shadow:
        sh = cv2.GaussianBlur(a[..., 3], (0, 0), 14) * 0.75
        base = np.zeros_like(a); base[..., 3] = sh
        al = a[..., 3:] / 255
        a[..., :3] = a[..., :3]; a[..., 3] = np.maximum(a[..., 3], sh)
    rgb = a[..., [2, 1, 0]]; alpha = a[..., 3:] / 255.0
    return rgb, alpha

def blit(frame, ti, cx, top, op=1.0):
    rgb, al = ti; h, w = al.shape[:2]; x0 = int(cx - w / 2); y0 = int(top)
    xa, ya = max(0, x0), max(0, y0); xb, yb = min(OW, x0 + w), min(OH, y0 + h)
    if xb <= xa or yb <= ya: return
    r = frame[ya:yb, xa:xb].astype(np.float32)
    a = al[ya - y0:yb - y0, xa - x0:xb - x0] * op; c = rgb[ya - y0:yb - y0, xa - x0:xb - x0]
    frame[ya:yb, xa:xb] = (r * (1 - a) + c * a + 0.5).astype(np.uint8)

# caption windows: line start -> end + 0.35, never overlapping the next line
caps = []
for i, L in enumerate(lines):
    end = L["end"] + 0.35
    if i + 1 < len(lines): end = min(end, lines[i + 1]["t"] - 0.04)
    caps.append((L["t"], end, L["text"]))
sfx = [(c["t"], c["end"], c["text"]) for c in tl["sfx_captions"]]
CAPI = {c[2]: text_img(c[2], FONT_B, 60, (255, 255, 255, 255)) for c in caps}
SFXI = {c[2]: text_img(c[2], FONT_I, 46, (255, 222, 89, 255), stroke=5) for c in sfx}
TITLE = text_img("First Paycheck", FONT_T, 128, (255, 255, 255, 255), stroke=4, maxw=1000, shadow=True)
CAP_BOTTOM = 1450

def srt_time(x):
    ms = int(round(x * 1000)); return "%02d:%02d:%02d,%03d" % (ms // 3600000, ms // 60000 % 60, ms // 1000 % 60, ms % 1000)

def write_srt(path):
    ev = sorted(caps + sfx + [(70.0, 74.0, "FIRST PAYCHECK")])
    with open(path, "w") as fh:
        for i, (a, b, s) in enumerate(ev, 1):
            fh.write(f"{i}\n{srt_time(a)} --> {srt_time(b)}\n{s}\n\n")

vign = None
def vignette():
    yy, xx = np.mgrid[0:OH, 0:OW].astype(np.float32)
    r = np.sqrt(((xx - OW / 2) / (OW * 0.62)) ** 2 + ((yy - OH / 2) / (OH * 0.62)) ** 2)
    return (1 - 0.22 * np.clip(r - 0.55, 0, 1) ** 1.5)[..., None]

def frame_at(f):
    global vign
    if vign is None: vign = vignette()
    t = f / FPS
    sid = max(s["id"] for s in tl["shots"] if s["start"] <= t + 1e-6)
    img = bases[CAM[sid][0]].copy()
    faces(sid, img, f, t)
    fr = cv2.warpAffine(img, camera(sid, t), (OW, OH), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    fr = (fr.astype(np.float32) * vign).astype(np.uint8)
    # captions
    dtop = None
    for a, b, s in caps:
        if a <= t < b:
            ti = CAPI[s]; dtop = CAP_BOTTOM - ti[1].shape[0]
            blit(fr, ti, OW / 2, dtop, smooth((t - a) / 0.08))
    for a, b, s in sfx:
        if a <= t < b:
            ti = SFXI[s]; top = (dtop - ti[1].shape[0] + 10) if dtop is not None else CAP_BOTTOM - ti[1].shape[0]
            blit(fr, ti, OW / 2, top, smooth((t - a) / 0.08) * (1 - smooth((t - b + 0.15) / 0.15)))
    if t >= 70.0:
        blit(fr, TITLE, OW / 2, 360, smooth((t - 70.0) / 0.8))
    fade = 1 - smooth((t - (DUR - 0.9)) / 0.9)
    if fade < 1: fr = (fr.astype(np.float32) * fade).astype(np.uint8)
    return fr

if __name__ == "__main__":
    if "--stills" in opt:
        d = opt["--stills"]; os.makedirs(d, exist_ok=True)
        for s in tl["shots"]:
            for tag, tt in (("first", s["start"]), ("last", s["end"] - 1 / FPS)):
                cv2.imwrite(os.path.join(d, f"shot{s['id']:02d}_{tag}.jpg"), frame_at(int(round(tt * FPS))), [cv2.IMWRITE_JPEG_QUALITY, 88])
        sys.exit(0)
    fa = int(float(opt.get("--from", 0)) * FPS); fb = int(float(opt.get("--to", DUR)) * FPS)
    write_srt(os.path.splitext(OUT)[0] + ".en.srt")
    # loudness: compress the dialogue stem only (+15 dB), add the bed (+10 dB)
    # so voices stay ~22 dB above room tone, then a peak limiter at -2 dBFS.
    # Result about -15 LUFS integrated, true peak about -3 dB.
    norm = os.path.join(AUD, "mix_norm48k.wav")
    fc = ("[0:a]acompressor=threshold=-24dB:ratio=2.5:attack=8:release=150:knee=6:makeup=1,volume=15dB[d];"
          "[1:a]volume=10dB[b];[d][b]amix=inputs=2:normalize=0,"
          "alimiter=limit=0.79:attack=4:release=60:level=false:asc=1,aresample=48000")
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", os.path.join(AUD, "dialogue.wav"),
                    "-i", os.path.join(AUD, "bed.wav"), "-filter_complex", fc, "-ar", "48000", "-ac", "2", norm], check=True)
    cmd = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
           "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{OW}x{OH}", "-r", str(FPS), "-i", "-",
           "-ss", str(fa / FPS), "-t", str((fb - fa) / FPS), "-i", norm,
           "-map", "0:v", "-map", "1:a",
           "-c:v", "libx264", "-profile:v", "high", "-level", "4.1", "-preset", "slow", "-crf", "18",
           "-g", "24", "-keyint_min", "24", "-sc_threshold", "0", "-pix_fmt", "yuv420p",
           "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
           "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
           "-movflags", "+faststart", "-shortest", OUT]
    pr = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for f in range(fa, fb):
        pr.stdin.write(frame_at(f).tobytes())
        if f % 240 == 0: print("frame", f, "/", fb, flush=True)
    pr.stdin.close(); sys.exit(pr.wait())
