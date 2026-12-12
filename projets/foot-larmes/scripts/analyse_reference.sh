#!/usr/bin/env bash
# Analyse d'une vidéo de référence TikTok : coupes, durées des plans, BPM, couleurs.
# Usage : ./analyse_reference.sh reference.mp4 [dossier_sortie]
set -euo pipefail
IN="$1"; OUT="${2:-analyse}"; mkdir -p "$OUT/frames"
ffprobe -v error -show_entries format=duration:stream=codec_type,width,height,r_frame_rate -of json "$IN" > "$OUT/infos.json"
# 1) Détection des coupes (seuil 0.3) -> timecodes
ffmpeg -hide_banner -i "$IN" -an -vf "scale=180:-2,select='gt(scene\,0.12)',showinfo" -f null - 2>&1 \
  | grep -o 'pts_time:[0-9.]*' | cut -d: -f2 > "$OUT/coupes.txt" || true
# 2) Durée de chaque plan
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
awk -v d="$DUR" 'BEGIN{p=0}{printf "%.2f -> %.2f : %.2fs\n",p,$1,$1-p; p=$1}END{printf "%.2f -> %.2f : %.2fs\n",p,d,d-p}' "$OUT/coupes.txt" > "$OUT/plans.txt"
# 3) Une image par plan (planche contact) pour lire zooms / étalonnage
ffmpeg -hide_banner -loglevel error -i "$IN" -vf "select='eq(n,0)+gt(scene,0.3)',scale=270:-1,tile=6x4" -frames:v 1 "$OUT/planche.jpg"
# 4) Couleur moyenne / luminosité par seconde (signature d'étalonnage)
ffmpeg -hide_banner -i "$IN" -vf "fps=1,signalstats,metadata=print:key=lavfi.signalstats.YAVG:key=lavfi.signalstats.SATAVG" -an -f null - 2>&1 \
  | grep -E 'YAVG|SATAVG' > "$OUT/couleurs.txt" || true
# 5) Audio extrait + attaques (pour BPM / temps forts, via librosa si dispo)
ffmpeg -hide_banner -loglevel error -y -i "$IN" -vn -ac 1 -ar 22050 "$OUT/audio.wav"
python3 - "$OUT/audio.wav" "$OUT" <<'PY' || echo "librosa absent : pip install librosa"
import sys, librosa, numpy as np
y, sr = librosa.load(sys.argv[1]); tempo, beats = librosa.beat.beat_track(y=y, sr=sr)
t = librosa.frames_to_time(beats, sr=sr); rms = librosa.feature.rms(y=y)[0]
open(sys.argv[2]+"/beats.txt","w").write("BPM %.1f\n" % float(np.atleast_1d(tempo)[0]) + "\n".join("%.2f" % x for x in t))
print("BPM", float(np.atleast_1d(tempo)[0]), "-", len(t), "temps")
PY
echo "Analyse terminée dans $OUT/ (plans.txt, planche.jpg, couleurs.txt, beats.txt)"
