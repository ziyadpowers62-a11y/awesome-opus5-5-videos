"""Pièce originale pour piano, la mineur, 78 BPM, 22 mesures (~67,7 s).
Grille alignée sur le montage : coupes sur les temps forts, pause à 38,46 s,
rafale de croches mesure 17, fin en fondu."""
import sys, random, pretty_midi as pm
random.seed(7)
BPM = 78; BEAT = 60 / BPM; BAR = 4 * BEAT
m = pm.PrettyMIDI(initial_tempo=BPM)
pno = pm.Instrument(program=0, name="Piano")
N = pm.note_name_to_number
def note(p, t, d, v):
    v = max(1, min(127, int(v + random.uniform(-4, 4))))
    t += random.uniform(0, 0.012)
    pno.notes.append(pm.Note(velocity=v, pitch=N(p) if isinstance(p, str) else p, start=t, end=t + d))
def pedal(t0, t1):
    pno.control_changes += [pm.ControlChange(64, 100, t0 + 0.02), pm.ControlChange(64, 0, t1 - 0.03)]

CH = {"Am": ("A2", ["A3", "C4", "E4"]), "F": ("F2", ["F3", "A3", "C4"]),
      "C": ("C3", ["G3", "C4", "E4"]), "G": ("G2", ["G3", "B3", "D4"]),
      "E": ("E2", ["E3", "G#3", "B3"]), "Dm": ("D2", ["D3", "F3", "A3"])}
prog = ["Am", "F", "C", "G"] * 3 + ["E"] + ["Am", "F", "C", "G", "Am"] + ["F", "E", "Am", "Am"]
# dynamique par mesure (1..22)
dyn = [38, 40, 42, 44, 50, 52, 54, 56, 60, 64, 68, 72, 66, 92, 96, 100, 104, 84, 70, 58, 48, 40]
# mélodie : mesure -> [(temps, note, durée en temps)]
mel = {
 5: [(0, "E5", 2), (2, "D5", 1), (3, "C5", 1)], 6: [(0, "C5", 2), (2, "B4", 1), (3, "A4", 1)],
 7: [(0, "G4", 1.5), (1.5, "A4", .5), (2, "B4", 1), (3, "C5", 1)], 8: [(0, "B4", 3), (3, "G4", 1)],
 9: [(0, "A4", 1), (1, "C5", 1), (2, "E5", 1.5), (3.5, "D5", .5)], 10: [(0, "C5", 2), (2, "A4", 1), (3, "F5", 1)],
 11: [(0, "E5", 1.5), (1.5, "D5", .5), (2, "C5", 1), (3, "E5", 1)], 12: [(0, "D5", 2), (2, "B4", 2)],
 13: [(0, "G#4", 2)],
 14: [(0, "A5", 2), (2, "G5", 1), (3, "E5", 1)], 15: [(0, "F5", 2), (2, "E5", 1), (3, "C5", 1)],
 16: [(0, "E5", 1.5), (1.5, "G5", .5), (2, "C6", 1), (3, "B5", 1)],
 18: [(0, "A5", 3), (3, "E5", 1)], 19: [(0, "F5", 2), (2, "E5", 1), (3, "D5", 1)],
 20: [(0, "C5", 2), (2, "B4", 2)], 21: [(0, "A4", 4)],
}
for i, name in enumerate(prog):
    b = i + 1; t0 = i * BAR; v = dyn[i]; bass, tri = CH[name]
    if b == 13:   # accord tenu puis silence (passage au noir)
        note(bass, t0, 2 * BEAT, v); note(N(bass) - 12, t0, 2 * BEAT, v - 10)
        for p in tri: note(p, t0, 2 * BEAT, v - 12)
        pedal(t0, t0 + 2 * BEAT)
        for t, p, d in mel[13]: note(p, t0 + t * BEAT, d * BEAT, v + 6)
        continue
    end = t0 + (2 * BAR if b == 22 else BAR)
    pedal(t0, end)
    note(bass, t0, BAR * (2 if b >= 21 else 1), v + 4)
    if b >= 14: note(N(bass) - 12, t0, BAR, v - 6)          # octave grave au climax
    if b <= 4:      # intro : arpège lent en noires
        for k, p in enumerate(tri + [tri[1]]): note(p, t0 + k * BEAT, 1.5 * BEAT, v - 8)
    elif b == 17:   # rafale : accords en croches (8 coups = 8 coupes)
        for k in range(8):
            for p in tri: note(N(p) + 12, t0 + k * BEAT / 2, BEAT / 2 * .9, v - 4 + (k % 2 == 0) * 8)
            note(N(tri[0]) + 24, t0 + k * BEAT / 2, BEAT / 2 * .9, v)
    elif b >= 21:   # coda : accord tenu, puis note seule
        if b == 21:
            for p in tri: note(p, t0, 2 * BAR, v - 6)
        else:
            note("E5", t0 + BEAT, 2 * BEAT, v - 8); note("A4", t0 + 2 * BEAT, 4 * BEAT, v - 10)
    else:           # arpège en croches
        pat = tri + [N(tri[0]) + 12, tri[2], tri[1], tri[2], N(tri[0]) + 12]
        for k, p in enumerate(pat): note(p, t0 + k * BEAT / 2, BEAT * .9, v - 12 - (k % 2) * 4)
    for t, p, d in mel.get(b, []):
        note(p, t0 + t * BEAT, d * BEAT * .98, v + 10)
        if b >= 14: note(N(p) - 12, t0 + t * BEAT, d * BEAT * .98, v)   # mélodie en octaves
m.instruments.append(pno)
m.write(sys.argv[1])
print("durée", round(22 * BAR + 2, 2), "s ; mesure", round(BAR, 4), "s ; temps", round(BEAT, 4), "s")
