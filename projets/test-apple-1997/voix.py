# Voix off locale gratuite : Piper (voix fr-siwis-medium), une prise par ligne.
import json, subprocess, sys, os
MODEL = sys.argv[1]; OUT = sys.argv[2]
os.makedirs(OUT, exist_ok=True)
lines = json.load(open(os.path.join(os.path.dirname(__file__), 'script.json')))
durs = []
for i, t in enumerate(lines):
    raw = f'{OUT}/raw{i}.wav'; wav = f'{OUT}/l{i}.wav'
    subprocess.run([sys.executable, '-m', 'piper', '-m', MODEL, '--length-scale', '0.97', '-f', raw], input=t.encode(), check=True, capture_output=True)
    # coupe les silences de début/fin, 48 kHz mono
    subprocess.run(['ffmpeg','-v','error','-y','-i',raw,'-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,aresample=48000','-ac','1',wav], check=True)
    d = float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',wav]))
    durs.append(round(d, 3)); print(i, d, t)
json.dump(durs, open(os.path.join(os.path.dirname(__file__), 'durs.json'), 'w'))
