# Bande-son du dessin animé : beat drill original + bruitages synthétisés (aucun crédit, aucun sample).
import sys, json, re; sys.path.insert(0, '../../_outils'); from synth import *
LINES = [(0.3,4.38,"À Abidjan, un gamin rappait si fort sur son toit… que Paris a fini par lui donner une flamme."),
 (5.3,5.38,"Chaque soir, au bord de la lagune, il montait là-haut avec un vieux téléphone et un beat de drill."),
 (11.05,2.48,"D'abord, le voisin d'en face a tapé du pied."),(13.85,2.03,"Puis tout le quartier est monté sur les toits."),
 (16.2,3.71,"Il rappait en nouchi, la langue de la rue, et les mots sautaient de toit en toit."),(20.4,1.66,"Un soir, quelqu'un a filmé."),
 (22.5,3.29,"La vidéo a traversé la ville. Puis la mer."),(26.2,3.73,"Heureusement, tout le monde a adoré. Malheureusement, le coq aussi."),
 (30.6,5.52,"Une chanson, c'est comme un ballon sur la plage : un seul bon tir, et tout le monde court derrière."),
 (36.6,7.62,"Le vingt-trois avril deux mille vingt-six, à Paris, son titre Nambeur Wane gagne une Flamme. Une première pour un artiste africain."),
 (44.7,4.4,"Cette fable s'inspire de Himra. Et le coq ? Il chante toujours en rythme."),
 (49.6,4.03,"Abonne-toi. Ça ne prend que deux secondes, et ça donne de la force.")]
def W(i, word, nth=0):  # same rule as story.ts
    s, d, text = LINES[i-1]; toks = text.split(" ")
    wts = [len(w) + 1 + (5 if re.search(r'[.,:?…]$', w) else 0) for w in toks]; tot = sum(wts); acc = 0; seen = 0
    for k, w in enumerate(toks):
        if re.sub(r"[^a-zà-ÿ'-]", "", w.lower()).startswith(word.lower()):
            if seen == nth: return s + d * acc / tot
            seen += 1
        acc += wts[k]
    raise KeyError(word)
DUR = 55.0; BPM = 140; BAR = 240 / BPM
OFF = 3 * BAR - 5.0           # shift so drums + first drop land on the white flash at 5.0 s
bar_of = lambda t: int((t + OFF) // BAR)
FL = W(10, "flamme"); COQ = W(8, "coq")
drop2 = bar_of(FL)
mus = drill_track(BPM, 36, intro_bars=3, breaks=(bar_of(COQ - .9), drop2 - 1), drops=(3, drop2), stop_at=None, key=45)
mus = mus[int(OFF * SR):int((OFF + DUR) * SR)]
write('music.wav', mus)
# rooster crow: rising then falling formant sweep
t = t_(1.1); f = np.interp(t, [0, .15, .55, 1.1], [500, 900, 820, 380]); ph = 2 * np.pi * np.cumsum(f) / SR
crow = sum(np.sin(h * ph) / h for h in range(1, 7)) * (1 + .4 * np.sin(2 * np.pi * 28 * t)) * env(len(t), .03, .5)
stomp = lowpass(kick(.3), 300) * 1.4
S = {'whoosh': whoosh(.7), 'whoosh_dn': whoosh(.6, up=False), 'riser': riser(1.8), 'impact': impact(1.8), 'click': click(),
     'pop': pop(), 'ding': ding(), 'crackle': crackle(2.5), 'crow': crow * .6, 'stomp': stomp, 'scratch': scratch()}
for k, v in S.items(): write(f'sfx/{k}.wav', v)
ev = [(3.2, 'riser', -9), (5.0, 'impact', -5), (5.05, 'whoosh', -14)]
ev += [(W(3, "tapé") + k * .32, 'stomp', -4) for k in range(3)]
ev += [(L0 - .05, 'whoosh_dn', -14) for L0 in (13.85, 22.5, 30.45, 36.45, 44.55)]
ev += [(W(4, "monté"), 'scratch', -12)]
t0 = W(5, "nouchi") - .1
for k in range(5): ev += [(t0 + k * .62, 'pop', -10), (t0 + k * .62 + 1.0, 'pop', -13)]
ev += [(W(6, "filmé"), 'click', -4), (W(6, "filmé") + .12, 'click', -8)]
ev += [(W(7, "ville"), 'whoosh', -10), (W(7, "mer"), 'whoosh', -10)]
ev += [(COQ - .05, 'crow', -4)]
ev += [(W(9, "ballon"), 'pop', -8), (W(9, "tir"), 'impact', -12), (W(9, "court"), 'whoosh', -14)]
ev += [(FL - 1.8, 'riser', -8), (FL, 'impact', -4), (FL + .05, 'crackle', -12), (W(10, "première"), 'ding', -10)]
ev += [(W(11, "coq"), 'crow', -8)]
ev += [(W(12, "abonne") - .05, 'pop', -8), (W(12, "secondes"), 'click', -3), (W(12, "secondes") + .35, 'ding', -7)]
json.dump([{'t': round(a, 3), 'sfx': f'sfx/{b}.wav', 'gain': c} for a, b, c in ev], open('events.json', 'w'), indent=0)
vo = [f'vo/line{i+1:02d}.wav@{s:.2f}' for i, (s, _, _) in enumerate(LINES)]
open('vo_args.txt', 'w').write(' '.join('--vo ' + v for v in vo))
print('flame', round(FL, 2), 'coq', round(COQ, 2), 'drop2 bar', drop2, 'at', round(drop2 * BAR - OFF, 2))
