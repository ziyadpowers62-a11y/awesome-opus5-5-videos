// « Le Toit d'Abidjan » — timeline: voice lines, shots, cameras. Everything is timed to the voice (audio/vo, Piper).
export const FPS = 30;
export const TOTAL = 1650; // 55 s
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 3;

// voice lines: [start s, duration s, text]  (durations measured on audio/vo/lineNN.wav)
export const LINES: [number, number, string][] = [
  [0.3, 4.38, "À Abidjan, un gamin rappait si fort sur son toit… que Paris a fini par lui donner une flamme."],
  [5.3, 5.38, "Chaque soir, au bord de la lagune, il montait là-haut avec un vieux téléphone et un beat de drill."],
  [11.05, 2.48, "D'abord, le voisin d'en face a tapé du pied."],
  [13.85, 2.03, "Puis tout le quartier est monté sur les toits."],
  [16.2, 3.71, "Il rappait en nouchi, la langue de la rue, et les mots sautaient de toit en toit."],
  [20.4, 1.66, "Un soir, quelqu'un a filmé."],
  [22.5, 3.29, "La vidéo a traversé la ville. Puis la mer."],
  [26.2, 3.73, "Heureusement, tout le monde a adoré. Malheureusement, le coq aussi."],
  [30.6, 5.52, "Une chanson, c'est comme un ballon sur la plage : un seul bon tir, et tout le monde court derrière."],
  [36.6, 7.62, "Le vingt-trois avril deux mille vingt-six, à Paris, son titre Nambeur Wane gagne une Flamme. Une première pour un artiste africain."],
  [44.7, 4.4, "Cette fable s'inspire de Himra. Et le coq ? Il chante toujours en rythme."],
  [49.6, 4.03, "Abonne-toi. Ça ne prend que deux secondes, et ça donne de la force."],
];
/** time a word is said (approx.: letters-proportional inside the line; punctuation adds a pause) */
export const W = (i: number, word: string, nth = 0) => {
  const [s, d, text] = LINES[i - 1];
  const toks = text.split(" "), wts = toks.map((w) => w.length + 1 + (/[.,:?…]$/.test(w) ? 5 : 0));
  const tot = wts.reduce((a, b) => a + b, 0);
  let acc = 0, seen = 0;
  for (let k = 0; k < toks.length; k++) {
    if (toks[k].toLowerCase().replace(/[^a-zà-ÿ'-]/g, "").startsWith(word.toLowerCase())) { if (seen++ === nth) return s + (d * acc) / tot; }
    acc += wts[k];
  }
  throw new Error("word not found: " + word);
};
export const L = (i: number) => LINES[i - 1][0];
export const E = (i: number) => LINES[i - 1][0] + LINES[i - 1][1];

export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light; set: "abj" | "beach" | "paris" | "sea" };
const F = (s: number) => Math.round(s * FPS);
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: F(5.0), light: "golden", set: "abj" },        // hook: from the lagoon to the kid on his roof
  { id: 2, a: F(5.0), b: F(11.0), light: "golden", set: "abj" },  // the kid, phone, lagoon behind
  { id: 3, a: F(11.0), b: F(13.85), light: "golden", set: "abj" },// the neighbour stomps
  { id: 4, a: F(13.85), b: F(16.2), light: "golden", set: "abj" },// everyone on the roofs
  { id: 5, a: F(16.2), b: F(20.33), light: "golden", set: "abj" },// nouchi words hop roof to roof
  { id: 6, a: F(20.33), b: F(22.5), light: "golden", set: "abj" },// someone films
  { id: 7, a: F(22.5), b: F(26.2), light: "golden", set: "sea" }, // the phone flies over the city, then the sea
  { id: 8, a: F(26.2), b: F(30.45), light: "golden", set: "abj" },// everybody loves it... the rooster too
  { id: 9, a: F(30.45), b: F(36.45), light: "day", set: "beach" },// the ball on the beach
  { id: 10, a: F(36.45), b: F(44.55), light: "day", set: "paris" },// Paris: the Flame
  { id: 11, a: F(44.55), b: F(49.45), light: "golden", set: "abj" },// back on the roof with the flame + rooster
  { id: 12, a: F(49.45), b: TOTAL, light: "golden", set: "abj" },  // subscribe
];
export const FLASH_AT = F(5.0);
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

// ---------------- places ----------------
export const ROOF0 = 6;                 // kid's roof top (m)
export const KID: V3 = [0, ROOF0, 1.5];
export const NB: V3 = [15, 7.2, 3];      // neighbour across the street
export const PARIS: V3 = [1200, 0, 0];   // the Paris set
export const STAGE_H = 1.4;

// ---------------- cameras ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Key = { f: number; pos: V3; look: V3; fov?: number; roll?: number };
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const kid = (dy = 1.3): V3 => [KID[0], KID[1] + dy, KID[2]];
const S = (s: number) => Math.round(s * FPS);
export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, pos: [-6, 16, 48], look: [0, 9, -40], fov: 40, roll: -2 },
      { f: S(2.6), pos: [-3, 9.5, 14], look: kid(1.0), fov: 38, roll: -1 },
      { f: S(4.95), pos: [-1.2, 8.1, 6.6], look: kid(1.25), fov: 36, roll: 0 }],
  2: [{ f: S(5.0), pos: [3.2, 7.4, 6.8], look: add(kid(1.0), [-1, 0, -2]), fov: 34, roll: 3 },
      { f: S(11.0), pos: [2.4, 7.5, 5.6], look: add(kid(1.1), [-1, 0, -2]), fov: 32, roll: 4 }],
  3: [{ f: S(11.0), pos: [9.5, 8.6, 9.5], look: [NB[0], NB[1] + 1.0, NB[2]], fov: 34, roll: -3 },
      { f: S(13.85), pos: [10.4, 8.5, 8.3], look: [NB[0], NB[1] + 0.9, NB[2]], fov: 32, roll: -4 }],
  4: [{ f: S(13.85), pos: [6, 22, 34], look: [4, 6, -4], fov: 42, roll: 0 },
      { f: S(16.2), pos: [5, 19, 29], look: [4, 6, -4], fov: 41, roll: 1.5 }],
  5: [{ f: S(16.2), pos: [-4, 11, 15], look: [2, 8.5, 0], fov: 44, roll: 2 },
      { f: S(20.3), pos: [8, 12, 14], look: [14, 9.5, -2], fov: 44, roll: -2 }],
  6: [{ f: S(20.33), pos: [-12.5, 8.6, 6.2], look: [-9, 7.8, -1], fov: 34, roll: -3 },
      { f: S(22.5), pos: [-12.0, 8.5, 5.0], look: [-9, 7.9, -1], fov: 31, roll: -4 }],
  7: [{ f: S(22.5), pos: [-6, 14, 8], look: [-4, 13, -10], fov: 44, roll: 0 },
      { f: S(24.2), pos: [-4, 32, -60], look: [-2, 22, -140], fov: 46, roll: 3 },
      { f: S(26.2), pos: [0, 24, -230], look: [0, 18, -420], fov: 48, roll: 4 }],
  8: [{ f: S(26.2), pos: [6, 13, 20], look: [2, 7.5, 0], fov: 42, roll: 2 },
      { f: S(28.1), pos: [5, 12.5, 18], look: [2, 7.5, 0], fov: 41, roll: 2 },
      { f: S(28.15), cut: true, pos: [-4.2, 9.6, 2.2], look: [-3.3, 9.0, -1.8], fov: 32, roll: -4 } as Key,
      { f: S(30.45), pos: [-4.0, 9.5, 1.7], look: [-3.3, 9.0, -1.8], fov: 29, roll: -4.5 }],
  9: [{ f: S(30.45), pos: [44, 2.2, -14], look: [30, 1.2, -27], fov: 40, roll: -2 },
      { f: S(33.6), pos: [40, 2.6, -15], look: [22, 2.4, -27], fov: 42, roll: 1 },
      { f: S(36.45), pos: [34, 2.4, -16], look: [14, 1.4, -27], fov: 42, roll: 3 }],
  10: [{ f: S(36.45), pos: [PARIS[0] - 4, 9, 34], look: [PARIS[0], 6, -10], fov: 42, roll: 0 },
       { f: S(39.8), pos: [PARIS[0] - 2, 4.8, 13], look: [PARIS[0], STAGE_H + 1.4, 0], fov: 36, roll: -1 },
       { f: S(41.6), pos: [PARIS[0] - 0.6, 3.6, 6.2], look: [PARIS[0], STAGE_H + 1.5, 0], fov: 34, roll: 0 },
       { f: S(44.55), pos: [PARIS[0] + 1.5, 4.4, 9.5], look: [PARIS[0], STAGE_H + 1.6, 0], fov: 38, roll: 2 }],
  11: [{ f: S(44.55), pos: [-3.5, 8.2, 7.6], look: add(kid(1.0), [-1.6, 0, 0]), fov: 38, roll: -2 },
       { f: S(49.45), pos: [-3.0, 8.0, 6.2], look: add(kid(1.1), [-1.6, 0, 0]), fov: 35, roll: -3 }],
  12: [{ f: S(49.45), pos: [-1, 9.5, 11], look: add(kid(1.6), [-1, 0, 0]), fov: 40, roll: 0 },
       { f: TOTAL, pos: [-1, 9.0, 9.3], look: add(kid(1.6), [-1, 0, 0]), fov: 38, roll: 1 }],
};
/** impact flip-shakes [frame, amplitude deg] decaying over 7 f */
export const KICKS: [number, number][] = [[S(W(1, "flamme")), 1.2], [S(W(10, "flamme")), 1.6], [S(W(8, "coq")), 1.0]];

export const camAt = (id: number, f: number): Cam => {
  const ks = CAMS[id] as (Key & { cut?: boolean })[];
  let i = 0;
  while (i < ks.length - 1 && f >= ks[i + 1].f) i++;
  const a = ks[i], b = ks[Math.min(i + 1, ks.length - 1)];
  const u = b === a || ks[i + 1]?.cut ? 0 : (f - a.f) / Math.max(1, b.f - a.f);
  const k = glide(u);
  let roll = (a.roll ?? 0) + ((b.roll ?? 0) - (a.roll ?? 0)) * k;
  for (const [kf, amp] of KICKS) { const d = f - kf; if (d >= 0 && d < 7) roll += amp * (d % 2 ? -1 : 1) * (1 - d / 7); }
  return { pos: lerp3(a.pos, b.pos, k), look: lerp3(a.look, b.look, k), fov: (a.fov ?? 40) + ((b.fov ?? 40) - (a.fov ?? 40)) * k, roll: (roll * Math.PI) / 180 };
};
