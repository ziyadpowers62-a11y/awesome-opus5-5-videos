# Musique du documentaire: pad sombre + cloches, la drill entre à l'ascension (ligne 7). Tout synthétisé.
import sys; sys.path.insert(0, '../../_outils'); from synth import *
BPM = 140; BAR = 240 / BPM
m = drill_track(BPM, 31, intro_bars=14, breaks=tuple(range(25, 31)), drops=(14, 22), key=45)
write('score.wav', m[:int(51.0 * SR)])
