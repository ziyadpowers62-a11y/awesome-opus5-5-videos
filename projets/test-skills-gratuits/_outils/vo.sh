#!/bin/bash
# vo.sh <lines.txt> <outdir> [length_scale]  -> line01.wav ... (Piper, voix fr-siwis, hors ligne, gratuit)
T=/tmp/claude-0/s/837435459203/scratchpad/tts
LS=${3:-1.0}; mkdir -p "$2"; i=0
while IFS= read -r l; do [ -z "$l" ] && continue; i=$((i+1)); n=$(printf "%02d" $i)
  echo "$l" | $T/piper/piper -m $T/fr/fr-siwis-medium.onnx --length_scale $LS -f "$2/raw$n.wav" >/dev/null 2>&1
  # trim silence at both ends, 48k mono
  ffmpeg -nostdin -v error -y -i "$2/raw$n.wav" -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,aresample=48000" "$2/line$n.wav"; rm "$2/raw$n.wav"
  printf "line%s %.2f  %s\n" $n $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$2/line$n.wav") "$l"
done < "$1"
