// « 42 plis jusqu'à la Lune » : motion design 1080×1920, rendu image par image.
// Tout le timing vient de cues.json (injecté dans window.CUES) : la même source sert au mixage audio.
'use strict';
const W = 1080, H = 1920;
const C = {
  bg1: '#101843', bg2: '#060920', space: '#020309', paper: '#F5F1E8', ink: '#0B0F26',
  moon: '#FFC15A', blue: '#6E8BFF', dim: 'rgba(245,241,232,0.55)'
};
const FONT = '"Inter Display", Inter, sans-serif';

// ---------- outils ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, p) => a + (b - a) * p;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const E = {
  inQuad: p => p * p,
  inCubic: p => p * p * p,
  inExpo: p => (p <= 0 ? 0 : Math.pow(2, 10 * p - 10)),
  outCubic: p => 1 - Math.pow(1 - p, 3),
  outQuint: p => 1 - Math.pow(1 - p, 5),
  outExpo: p => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p)),
  inOutCubic: p => (p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
  inOutQuint: p => (p < .5 ? 16 * Math.pow(p, 5) : 1 - Math.pow(-2 * p + 2, 5) / 2),
  outBack: p => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); }
};
// pseudo-aléatoire stable (même image à chaque rendu)
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function text(ctx, s, x, y, size, o = {}) {
  ctx.save();
  ctx.font = `${o.weight || 800} ${size}px ${FONT}`;
  ctx.textAlign = o.align || 'center';
  ctx.textBaseline = 'middle';
  ctx.globalAlpha *= o.alpha == null ? 1 : o.alpha;
  ctx.fillStyle = o.color || C.paper;
  if (o.track) ctx.letterSpacing = o.track + 'px';
  ctx.fillText(s, x, y);
  ctx.restore();
}
// flou de mouvement directionnel : copies décalées le long de la vitesse (px/image)
function smear(ctx, vx, vy, fn) {
  const sp = Math.hypot(vx, vy);
  if (sp < 6) { fn(); return; }
  const n = Math.min(10, Math.ceil(sp / 8));
  ctx.save();
  for (let i = n - 1; i >= 0; i--) {
    const k = i / n;
    ctx.save();
    ctx.translate(-vx * k, -vy * k);
    ctx.globalAlpha *= i === 0 ? 1 : 0.22 * (1 - k);
    fn();
    ctx.restore();
  }
  ctx.restore();
}
// valeur animée + sa vitesse (pour décider du flou)
function anim(f, t, fps) { return { v: f(t), d: (f(t) - f(t - 1 / fps)) }; }

function pill(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, r); ctx.fillStyle = fill; ctx.fill();
}
function moon(ctx, x, y, r, glow = 1) {
  ctx.save();
  const g = ctx.createRadialGradient(x, y, r * .6, x, y, r * 2.2);
  g.addColorStop(0, `rgba(255,193,90,${.35 * glow})`); g.addColorStop(1, 'rgba(255,193,90,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.2, 0, 7); ctx.fill();
  const b = ctx.createRadialGradient(x - r * .35, y - r * .35, r * .1, x, y, r);
  b.addColorStop(0, '#FFE2A6'); b.addColorStop(1, C.moon);
  ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(176,110,20,0.28)';
  [[-.3, -.2, .18], [.28, .12, .24], [-.05, .42, .13], [.35, -.38, .1]].forEach(([a, b2, s]) => {
    ctx.beginPath(); ctx.arc(x + a * r, y + b2 * r, s * r, 0, 7); ctx.fill();
  });
  ctx.restore();
}
function background(ctx, spaceMix) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, C.bg1); g.addColorStop(1, C.bg2);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (spaceMix > 0) {
    ctx.globalAlpha = spaceMix; ctx.fillStyle = C.space; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
  }
  // grille de points très discrète (profondeur)
  ctx.fillStyle = `rgba(255,255,255,${0.05 * (1 - spaceMix)})`;
  for (let y = 60; y < H; y += 90) for (let x = 60; x < W; x += 90) ctx.fillRect(x, y, 3, 3);
}
function stars(ctx, alpha, scrollY, streak) {
  if (alpha <= 0) return;
  ctx.save(); ctx.globalAlpha = alpha;
  for (let i = 0; i < 140; i++) {
    const x = rnd(i) * W, s = 1.5 + rnd(i + 9) * 3;
    const y = ((rnd(i + 3) * H * 1.2 + scrollY * (0.4 + rnd(i + 5))) % (H * 1.2)) - H * .1;
    ctx.fillStyle = `rgba(255,255,255,${0.35 + rnd(i + 7) * .6})`;
    ctx.fillRect(x, y - streak * (0.4 + rnd(i + 5)), s, s + streak * (0.4 + rnd(i + 5)));
  }
  ctx.restore();
}
// compteur de plis, coin haut gauche, présent de la scène des plis jusqu'au contact
function hud(ctx, n, alpha, popT) {
  if (alpha <= 0) return;
  const s = 1 + 0.18 * Math.max(0, 1 - popT / 0.18);
  ctx.save(); ctx.globalAlpha = alpha;
  text(ctx, 'PLIS', 90, 170, 34, { align: 'left', weight: 600, color: C.dim, track: 6 });
  ctx.translate(90, 250); ctx.scale(s, s);
  text(ctx, String(Math.round(n)).padStart(2, '0'), 0, 0, 120, { align: 'left', weight: 900, color: C.moon });
  ctx.restore();
}
// le titre du hook et de la fin : même mise en page pour que la fin réponde au début
function hookTitle(ctx, t0, t, answer, ansP) {
  const words = ['42', 'plis', '='];
  const xs = [235, 470, 680];
  words.forEach((w, i) => {
    const p = E.outBack(seg(t, t0 + i * 0.07, t0 + i * 0.07 + 0.32));
    if (p <= 0) return;
    ctx.save(); ctx.translate(xs[i], 360); ctx.scale(p, p);
    text(ctx, w, 0, 0, w === '42' ? 170 : 110, { weight: 900, color: w === '42' ? C.moon : C.paper });
    ctx.restore();
  });
  // le cercle « ? » : il deviendra la Lune
  const p = E.outBack(seg(t, t0 + .25, t0 + .6));
  if (p > 0) {
    const cx = 880, cy = 360;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(p, p);
    if (answer && ansP > 0) {   // la Lune s'est posée dans le cercle : petit rebond
      moon(ctx, 0, 0, 95 * (1 + .14 * Math.sin(Math.PI * ansP)), 1);
      ctx.restore(); return;
    }
    ctx.setLineDash([14, 12]); ctx.lineDashOffset = -t * 30;
    ctx.strokeStyle = C.moon; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, 0, 95, 0, 7); ctx.stroke();
    text(ctx, '?', 0, 6, 120, { weight: 900, color: C.moon });
    ctx.restore();
  }
}

// ---------- scènes ----------
const PPF = 170;         // pixels par pli sur l'échelle d'altitude (échelle logarithmique)
const TOPY = 1180;       // hauteur écran du sommet de la colonne
const MARKS = [          // n = log2(altitude / 0,1 mm)
  { n: 14.14, a: '1,8 m', l: 'Toi' },
  { n: 20, a: '105 m', l: 'Un immeuble' },
  { n: 26.4, a: '8,8 km', l: 'Everest' },
  { n: 29.9, a: '100 km', l: 'Espace', line: true },
];
// pli « caméra » (scènes E–F)
function camN(t) {
  if (t < 10.2) return 10;
  if (t < 11.2) return lerp(10, 20, E.inOutCubic(seg(t, 10.2, 11.2)));
  if (t < 12.6) return 20;
  if (t < 13.3) return lerp(20, 30, E.inOutCubic(seg(t, 12.6, 13.3)));
  if (t < 15.0) return 30;
  return lerp(30, 42, E.inCubic(seg(t, 15.0, 16.8)));  // accélère jusqu'au contact
}

function draw(ctx, f, fps) {
  const t = f / fps;
  const I = CUES.impacts;
  ctx.save();
  // tremblement court sur chaque impact, amorti
  let sh = 0;
  [[I.chute_feuille, 14], [I.raccord_colonne, 10], [I.contact_lune, 30]].forEach(([ti, a]) => {
    const d = t - ti; if (d >= 0 && d < .35) sh += a * Math.exp(-d * 14);
  });
  ctx.translate(Math.sin(f * 2.3) * sh, Math.cos(f * 1.7) * sh);

  const spaceMix = clamp(seg(t, 12.7, 13.4)) * (t < 19.9 ? 1 : 1 - seg(t, 19.9, 20.4));
  background(ctx, spaceMix);

  if (t < 3.05) sceneHook(ctx, t, fps);
  if (t >= 2.55 && t < 5.45) sceneThin(ctx, t, fps);
  if (t >= 5.2 && t < 10.0) sceneFolds(ctx, t, fps);
  if (t >= 10.0 && t < 20.5) sceneClimb(ctx, t, fps);
  if (t >= 19.9) sceneEnd(ctx, t, fps);

  // flash blanc du contact avec la Lune
  const fl = t - I.contact_lune;
  if (fl >= 0 && fl < .5) { ctx.fillStyle = `rgba(255,236,200,${0.85 * Math.exp(-fl * 9)})`; ctx.fillRect(-50, -50, W + 100, H + 100); }
  ctx.restore();
  // fondu de sortie
  const fo = seg(t, CUES.total - .45, CUES.total);
  if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); }
}

// A. Hook (0 – 3 s) : la feuille tombe et claque, « 42 plis = ? »
function sceneHook(ctx, t, fps) {
  const land = CUES.impacts.chute_feuille;
  const yF = tt => tt < land ? lerp(-260, 1120, E.inQuad(seg(tt, 0, land))) : 1120;
  const y = anim(yF, t, fps);
  // sortie vers le scène B : la feuille se met de profil (devient une ligne)
  const q = E.inOutQuint(seg(t, 2.55, 3.0));
  const w = lerp(500, 860, q), h = lerp(707, 14, q);
  // écrasement à l'atterrissage
  const d = t - land; const sq = d >= 0 && d < .3 ? Math.sin(d / .3 * Math.PI) * 0.06 * (1 - d / .3) : 0;
  const rot = lerp(-0.12, -0.04, E.outCubic(seg(t, 0, land))) * (1 - q);
  ctx.save();
  smear(ctx, 0, y.d * 0.9, () => {
    ctx.save(); ctx.translate(540, lerp(y.v, 1000, q)); ctx.rotate(rot); ctx.scale(1 + sq, 1 - sq);
    ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20;
    pill(ctx, 0, 0, w, h, 8, C.paper);
    ctx.shadowColor = 'transparent';
    if (q < .5) {   // ligne de pli pointillée + « × 42 »
      ctx.globalAlpha = 1 - q * 2;
      ctx.setLineDash([18, 14]); ctx.strokeStyle = 'rgba(11,15,38,.35)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, -h / 2 + 40); ctx.lineTo(0, h / 2 - 40); ctx.stroke();
      text(ctx, '× 42', 0, h / 2 - 80, 56, { color: 'rgba(11,15,38,.5)', weight: 800 });
      // coin qui se soulève (invite au pli)
      const c = Math.max(0, Math.sin((t - .9) * 3.2)) * 70 * seg(t, .9, 1.2);
      ctx.fillStyle = '#D9D3C4';
      ctx.beginPath(); ctx.moveTo(w / 2, -h / 2 + c); ctx.lineTo(w / 2 - c, -h / 2); ctx.lineTo(w / 2 - c * .8, -h / 2 + c * .8); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  });
  ctx.restore();
  // onde de choc à l'impact
  if (d >= 0 && d < .6) {
    const p = E.outCubic(d / .6);
    ctx.strokeStyle = `rgba(245,241,232,${0.5 * (1 - p)})`; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(540, 1120 + 360, 300 + 260 * p, 40 + 40 * p, 0, 0, 7); ctx.stroke();
  }
  // titre (part vers le haut avec flou au passage à B)
  const out = E.inCubic(seg(t, 2.55, 2.95));
  ctx.save(); ctx.translate(0, -out * 700);
  smear(ctx, 0, -out * 60, () => hookTitle(ctx, land + .03, t, false, 0));
  ctx.restore();
}

// B. Épaisseur (2,55 – 5,45 s) : la feuille de profil, 0,1 mm
function sceneThin(ctx, t, fps) {
  const inP = seg(t, 2.95, 3.0);
  if (inP <= 0) return;
  const outP = E.inOutCubic(seg(t, 5.2, 5.45));
  ctx.save(); ctx.globalAlpha = 1;
  pill(ctx, 540, lerp(1000, 1293, outP), 860, 14, 4, C.paper);  // glisse vers la base de la pile
  // accolade de mesure + label (posés, stables 3,25 – 5,2 s)
  const p = E.outQuint(seg(t, 3.0, 3.45));
  ctx.globalAlpha = p * (1 - outP);
  ctx.strokeStyle = C.moon; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(1000, 1000 - 7 - 40 * p); ctx.lineTo(1000, 993); ctx.moveTo(1000, 1007); ctx.lineTo(1000, 1007 + 40 * p); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(985, 993); ctx.lineTo(1015, 993); ctx.moveTo(985, 1007); ctx.lineTo(1015, 1007); ctx.stroke();
  ctx.translate(0, (1 - p) * 60);
  text(ctx, '0,1 mm', 540, 700, 190, { weight: 900, color: C.paper });
  text(ctx, "l'épaisseur d'une feuille", 540, 830, 54, { weight: 600, color: C.dim });
  ctx.restore();
}

// C + D. Les plis (5,2 – 10,25 s), puis 10 plis = 10 cm, puis le raccord vers la colonne
function sceneFolds(ctx, t, fps) {
  const folds = CUES.folds;  // atterrissages des 4 premiers plis
  // nombre de plis continu
  let n = 0, flip = -1, flipP = 0;
  folds.forEach((ft, i) => {
    const s = ft - .35;
    if (t >= ft) n = i + 1;
    else if (t >= s) { flip = i; flipP = seg(t, s, ft); }
  });
  const grow = E.inOutCubic(seg(t, 7.45, 8.0));       // 4 → 10 plis
  const nShown = t < 7.45 ? n : Math.round(lerp(4, 10, grow));
  // géométrie de la pile : largeur ×0,72 par pli, couches de 9 px puis remplissage
  const layers = Math.pow(2, n);
  let pw = 860 * Math.pow(0.72, n), ph = Math.max(14, layers * 9);
  if (t >= 7.45) { pw = lerp(860 * Math.pow(.72, 4), 520, grow); ph = lerp(144, 560, grow); }
  const baseY = 1300;
  // raccord (9,75 – 10 s) : la pile s'affine en colonne de 120 px et file vers le haut ;
  // à 10 s elle occupe toute la hauteur, exactement comme la colonne de la scène suivante.
  const R = tt => seg(tt, 9.75, 10.0);
  const r = R(t);
  const rw = lerp(pw, 120, E.inOutCubic(r));
  const topOf = tt => { const q = R(tt); return lerp(1300, 2000, E.inExpo(q)) - (ph + E.inExpo(q) * 2700); };
  const top = topOf(t), vTop = top - topOf(t - 1 / fps);   // px/image (négatif = monte)
  const baseNow = lerp(1300, 2000, E.inExpo(r));

  const fade = seg(t, 5.43, 5.45);
  ctx.save(); ctx.globalAlpha = fade;
  // pile (avant le raccord : couches visibles)
  {
    ctx.fillStyle = C.paper;
    ctx.beginPath(); ctx.roundRect(540 - rw / 2, top, rw, baseNow - top, 6); ctx.fill();
    if (vTop < -6) {   // flou de mouvement : traînée devant le bord qui file vers le haut
      const L = Math.min(500, -vTop * 1.2);
      const g = ctx.createLinearGradient(0, top - L, 0, top);
      g.addColorStop(0, 'rgba(245,241,232,0)'); g.addColorStop(1, 'rgba(245,241,232,.7)');
      ctx.fillStyle = g; ctx.fillRect(540 - rw / 2, top - L, rw, L);
    }
    if (r === 0) {
      ctx.strokeStyle = 'rgba(11,15,38,.25)'; ctx.lineWidth = 2;
      const nl = Math.min(64, Math.round(ph / 9));
      for (let i = 1; i < nl; i++) { const y = baseY - ph * i / nl; ctx.beginPath(); ctx.moveTo(540 - rw / 2, y); ctx.lineTo(540 + rw / 2, y); ctx.stroke(); }
    }
  }
  // moitié droite qui se rabat (pli en cours) : rotation 3D simulée par scaleX
  if (flip >= 0 && t < 7.45) {
    const k = E.inOutCubic(flipP);
    const cw = 860 * Math.pow(.72, flip), ch = Math.max(14, Math.pow(2, flip) * 9);
    const half = cw / 2;
    ctx.save(); ctx.translate(540, 0);
    const sx = Math.cos(k * Math.PI);           // 1 → -1
    const lift = Math.sin(k * Math.PI) * 120;   // la moitié passe au-dessus
    ctx.fillStyle = sx > 0 ? C.paper : '#DCD5C5';
    ctx.fillRect(0, baseY - ch - lift - ch * (k > .5 ? 1 : 0), half * sx, ch);
    ctx.restore();
  }
  ctx.restore();

  // textes
  const tIn = E.outQuint(seg(t, 5.3, 5.65)), tOut = E.inCubic(seg(t, 7.35, 7.55));
  if (t < 7.6) {
    ctx.save(); ctx.globalAlpha = tIn * (1 - tOut); ctx.translate(0, (1 - tIn) * 50 - tOut * 40);
    text(ctx, 'épaisseur', 540, 640, 80, { weight: 700, color: C.dim });
    // « × 2 » qui pulse à chaque pli
    let pop = 0; folds.forEach(ft => { const d = t - ft; if (d >= 0 && d < .25) pop = Math.max(pop, 1 - d / .25); });
    ctx.translate(540, 790); ctx.scale(1 + .25 * pop, 1 + .25 * pop);
    text(ctx, '× 2', 0, 0, 220, { weight: 900, color: C.moon });
    ctx.restore();
  }
  const dIn = E.outBack(seg(t, 7.95, 8.3)), dOut = seg(t, 9.7, 9.85);
  if (t >= 7.95 && t < 9.85) {
    ctx.save(); ctx.globalAlpha = 1 - dOut;
    ctx.translate(540, 520); ctx.scale(dIn, dIn);
    text(ctx, '10 cm', 0, 0, 200, { weight: 900 });
    ctx.restore();
    // règle à gauche de la pile
    ctx.save(); ctx.globalAlpha = E.outCubic(seg(t, 8.0, 8.3)) * (1 - dOut);
    ctx.strokeStyle = C.moon; ctx.lineWidth = 5;
    const x = 540 - 260 - 50;
    ctx.beginPath(); ctx.moveTo(x, baseY); ctx.lineTo(x, baseY - 560); ctx.stroke();
    for (let i = 0; i <= 10; i++) { const y = baseY - 56 * i; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - (i % 5 ? 18 : 34), y); ctx.stroke(); }
    ctx.restore();
  }
  // compteur
  let popT = 9; folds.forEach(ft => { if (t >= ft) popT = Math.min(popT, t - ft); });
  if (t >= 7.95) popT = Math.min(popT, t - 7.95);
  hud(ctx, nShown, seg(t, 5.3, 5.5) * (t < 10.2 ? 1 : 0), popT);
}

// E + F. L'ascension (10 – 20,5 s) : la colonne de papier, l'échelle d'altitude, la Lune
function sceneClimb(ctx, t, fps) {
  const I = CUES.impacts;
  const n = camN(t), nPrev = camN(t - 1 / fps);
  const vel = (n - nPrev) * PPF;                    // px par image
  const enter = seg(t, 10.0, CUES.impacts.raccord_colonne);
  // la caméra rattrape le sommet : descente qui accélère, arrêt net à l'impact (10,2 s)
  const enterHf = tt => tt < CUES.impacts.raccord_colonne ? lerp(2400, 0, E.inQuad(seg(tt, 10.0, CUES.impacts.raccord_colonne))) : 0;
  const enterH = enterHf(t), vEnter = enterH - enterHf(t - 1 / fps);
  const leave = E.inOutQuint(seg(t, 19.9, 20.45)); // sortie vers la fin
  ctx.save();
  ctx.globalAlpha = 1 - leave;
  stars(ctx, seg(t, 12.7, 13.3), n * PPF * .35, Math.min(160, vel * 1.4));

  // échelle (graduations par pli) qui défile : on monte, donc elle descend
  const scroll = vel - vEnter;
  ctx.save(); ctx.translate(0, -enterH); ctx.globalAlpha *= 0.3 + 0.7 * enter;
  smear(ctx, 0, scroll * .9, () => {
    ctx.strokeStyle = 'rgba(245,241,232,.35)'; ctx.lineWidth = 3;
    const n0 = Math.floor(n - 8), n1 = Math.ceil(n + 8);
    for (let k = n0; k <= n1; k++) {
      const y = TOPY - (k - n) * PPF; if (y < -50 || y > H + 50) continue;
      ctx.beginPath(); ctx.moveTo(900, y); ctx.lineTo(k % 5 === 0 ? 980 : 950, y); ctx.stroke();
      if (k % 5 === 0 && k > 0) text(ctx, String(k), 1010, y, 34, { weight: 600, color: C.dim, align: 'left' });
    }
    MARKS.forEach(m => {
      const y = TOPY - (m.n - n) * PPF; if (y < -80 || y > H + 80) return;
      if (m.line) {
        ctx.save(); ctx.setLineDash([16, 14]); ctx.strokeStyle = C.blue; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(60, y); ctx.lineTo(1020, y); ctx.stroke(); ctx.restore();
      }
      text(ctx, m.l, 880, y - 30, 54, { weight: 800, align: 'right', color: m.line ? C.blue : C.paper });
      text(ctx, m.a, 880, y + 28, 44, { weight: 600, align: 'right', color: C.dim });
    });
  });

  // la colonne de papier (même objet que la pile de la scène D)
  ctx.restore();
  smear(ctx, 0, scroll * .5, () => {
    ctx.fillStyle = C.paper;
    ctx.fillRect(540 - 60, TOPY - enterH, 120, H - TOPY + 200 + enterH);
    // rayures qui défilent = la pile qui grandit
    ctx.fillStyle = 'rgba(11,15,38,.18)';
    const off = (n * PPF) % 40;
    for (let y = TOPY + off; y < H + 40; y += 40) ctx.fillRect(480, y, 120, 3);
  });

  // la Lune : son bas touche le sommet à n = 42
  const my = TOPY - (42 - n) * PPF - 330;
  if (my > -800) {
    const hit = t - I.contact_lune;
    const wob = hit > 0 ? Math.sin(hit * 30) * 10 * Math.exp(-hit * 5) : 0;
    // à la fin, la Lune file se loger dans le cercle « ? » du titre (2e raccord)
    const mv = E.inOutCubic(seg(t, 19.9, CUES.pop_fin)), mvP = E.inOutCubic(seg(t - 1 / fps, 19.9, CUES.pop_fin));
    const mx = lerp(540, 880, mv), mY = lerp(my + wob, 780, mv), mr = lerp(330, 95, mv);
    const vx = (mv - mvP) * 340, vy = (mv - mvP) * (780 - my);
    ctx.save(); ctx.globalAlpha = 1;
    smear(ctx, vx * .8, vel * .6 + vy * .8, () => moon(ctx, mx, mY, mr, 1));
    ctx.restore();
    if (hit >= 0 && hit < .9) {      // anneaux de contact
      const p = E.outCubic(hit / .9);
      ctx.strokeStyle = `rgba(255,193,90,${1 - p})`; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.ellipse(540, TOPY, 80 + 500 * p, 20 + 90 * p, 0, 0, 7); ctx.stroke();
    }
  }

  // légendes stables : 20 plis / 30 plis / contact
  const lab = (a, b, big, small, y = 1560) => {
    const p = E.outBack(seg(t, a, a + .3)), o = seg(t, b - .15, b);
    if (t < a || t > b) return;
    ctx.save(); ctx.globalAlpha *= (1 - o); ctx.translate(540, y); ctx.scale(p, p);
    pill(ctx, 0, 0, 820, 230, 40, 'rgba(6,9,32,.78)');
    text(ctx, big, 0, -30, 110, { weight: 900, color: C.paper });
    text(ctx, small, 0, 62, 48, { weight: 600, color: C.moon });
    ctx.restore();
  };
  lab(10.95, 12.55, '20 plis', '105 m de haut');
  lab(13.15, 14.9, '30 plis', "107 km : l'espace");
  lab(17.05, 19.9, '42 plis', '≈ 440 000 km');
  ctx.restore();

  // compteur (continu)
  let popT = 9; [11.2, 13.3, I.contact_lune].forEach(x => { if (t >= x) popT = Math.min(popT, t - x); });
  hud(ctx, t < 10.2 ? 10 : n, (1 - leave), popT);
}

// G. Fin (19,9 – 25 s) : le titre du début revient, le « ? » devient la Lune
function sceneEnd(ctx, t, fps) {
  const a = seg(t, 20.0, 20.25);
  ctx.save(); ctx.globalAlpha = a;
  ctx.translate(0, 420);                         // centré verticalement cette fois
  hookTitle(ctx, 20.0, t, true, E.outCubic(seg(t, CUES.pop_fin, CUES.pop_fin + .45)));
  ctx.restore();
  const s = E.outQuint(seg(t, 21.0, 21.5));
  ctx.save(); ctx.globalAlpha = s; ctx.translate(0, (1 - s) * 40);
  text(ctx, 'une feuille → la Lune', 540, 1060, 64, { weight: 800 });
  text(ctx, 'En théorie. Record réel : 12 plis.', 540, 1180, 52, { weight: 500, color: C.dim });
  ctx.restore();
}

window.ENG = {
  W, H,
  setup() { const c = document.getElementById('c'); c.width = W; c.height = H; this.ctx = c.getContext('2d'); },
  renderFrame(f) { const ctx = this.ctx; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); draw(ctx, f, CUES.fps); }
};
