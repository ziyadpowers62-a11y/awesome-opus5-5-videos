# revoice.py <texts.txt> <old_dir> <name_fmt> : regénère chaque ligne (Piper fr-siwis, réglages plus vivants),
# l'ajuste à la durée EXACTE de l'ancienne prise (atempo) pour garder image/sous-titres synchronisés.
# Les anciennes prises sont sauvées dans <old_dir>_v1/.
import sys, subprocess as sp, shutil, os, wave
T = '/tmp/claude-0/s/837435459203/scratchpad/tts'
txt, d, fmt = sys.argv[1], sys.argv[2], sys.argv[3]
bk = d.rstrip('/') + '_v1'
if not os.path.isdir(bk): shutil.copytree(d, bk)
dur = lambda p: float(sp.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]))
info = lambda p: sp.check_output(['ffprobe', '-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=sample_rate,channels', '-of', 'csv=p=0', p]).decode().strip().split(',')
lines = [l.strip() for l in open(txt, encoding='utf-8') if l.strip()]
for i, l in enumerate(lines, 1):
    old = os.path.join(bk, fmt % i); out = os.path.join(d, fmt % i); raw = '/tmp/claude-0/s/837435459203/scratchpad/rv_raw.wav'
    sp.run([f'{T}/piper/piper', '-m', f'{T}/fr/fr-siwis-medium.onnx', '--length_scale', '1.08', '--noise_scale', '0.75',
            '--noise_w', '0.9', '--sentence_silence', '0.25', '-f', raw], input=l.encode(), stdout=sp.DEVNULL, stderr=sp.DEVNULL, check=True)
    trim = '/tmp/claude-0/s/837435459203/scratchpad/rv_trim.wav'
    sp.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', raw, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse', trim], check=True)
    do, dn = dur(old), dur(trim)
    # où la parole commençait dans l'ancienne prise
    log = sp.run(['ffmpeg', '-nostdin', '-i', old, '-af', 'silencedetect=n=-40dB:d=0.05', '-f', 'null', '-'], capture_output=True, text=True).stderr
    on = 0.0; st = [float(x.split('silence_start:')[1]) for x in log.splitlines() if 'silence_start:' in x]
    en = [float(x.split('silence_end:')[1].split('|')[0]) for x in log.splitlines() if 'silence_end:' in x]
    if st and en and st[0] < 0.02 and en[0] < 1.5: on = en[0]
    mx = float(sys.argv[4].split(',')[i - 1]) if len(sys.argv) > 4 else do
    room = mx - on - 0.05; r = max(1.0, dn / room)   # on n'accélère que si ça ne rentre pas, jamais de ralenti
    sr, ch = info(old)
    sp.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', trim, '-af', f'atempo={r:.4f},adelay={int(on*1000)}:all=1,aresample={sr},apad', '-ac', ch, '-t', f'{max(do, min(mx, on + dn / r + 0.05)):.4f}', out], check=True)
    print(f'{fmt % i}: ancien {do:.2f}s (parole à {on:.2f}s), nouveau {dn:.2f}s, tempo x{r:.2f}' + ('  <-- accéléré' if r > 1.12 else ''))
