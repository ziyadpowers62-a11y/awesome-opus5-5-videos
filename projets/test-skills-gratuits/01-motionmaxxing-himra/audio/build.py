# Bande-son du test 1 : beat drill original + bruitages, tout synthétisé (aucun crédit).
import sys, json; sys.path.insert(0, '../../_outils'); from synth import *
BPM = 142; BAR = 240 / BPM
# drums from bar 3 (5.07 s); break bar 8 (riser into the drop at bar 10 = 16.9 s); outro from bar 14 (23.66)
mus = drill_track(BPM, 18, intro_bars=3, breaks=(9, 14, 15, 16, 17), drops=(3, 10))
mus[:, :] *= 1.0
write('music.wav', mus[:int(29.6 * SR)])
S = {'whoosh': whoosh(.7), 'whoosh_dn': whoosh(.6, up=False), 'riser': riser(1.7), 'impact': impact(1.8), 'click': click(),
     'pop': pop(), 'ding': ding(), 'crackle': crackle(2.5), 'buzz': None, 'tape': tape_stop(.5), 'scratch': scratch()}
# neon buzz/flicker
t = t_(0.5); S['buzz'] = (np.sign(np.sin(2*np.pi*100*t)) * .3 + hp(noise(.5), 3000) * .2) * env(len(t), .005, .3)
for k, v in S.items(): write(f'sfx/{k}.wav', v)
ev = [  # t, sfx, gain dB
 (0.25,'buzz',-10),(0.45,'buzz',-14),(0.62,'buzz',-12),(1.55,'pop',-12),(4.35,'riser',-10),(5.07,'impact',-6),
 (5.6,'whoosh',-14),(7.2,'whoosh_dn',-16),(8.3,'impact',-8),(9.6,'riser',-14),(10.2,'whoosh',-10),(10.85,'impact',-9),
 (12.35,'pop',-10),(12.78,'pop',-10),(13.2,'pop',-10),(13.62,'pop',-10),(14.0,'pop',-10),(14.05,'whoosh_dn',-12),
 (14.4,'scratch',-12),(14.75,'pop',-8),(15.2,'riser',-8),(16.9,'impact',-4),(18.3,'tape',-10),(18.59,'whoosh',-10),
 (19.2,'crackle',-12),(19.25,'impact',-10),(21.2,'crackle',-14),(22.75,'impact',-5),(23.66,'whoosh_dn',-12),
 (24.0,'pop',-8),(24.8,'whoosh',-16),(26.25,'click',-4),(26.6,'ding',-6)]
json.dump([{'t': a, 'sfx': f'sfx/{b}.wav', 'gain': c} for a, b, c in ev], open('events.json', 'w'), indent=0)
