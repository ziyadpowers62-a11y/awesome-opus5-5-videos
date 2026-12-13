// « Apple 1997 : 2 % de batterie » : motion design 1080×1920, rendu image par image.
// Timing : window.CUES (cues.json), partagé avec le mixage. Grille musicale : 100 BPM, 1 temps = 0,6 s.
// Aucun logo ni élément de marque : seulement des noms, du texte et des formes.
'use strict';
const W = 1080, H = 1920;
const C = {
  bg1: '#0D0F14', bg2: '#05060A', white: '#F4F5F7', dim: 'rgba(244,245,247,0.55)',
  red: '#FF453A', amber: '#FFB020', green: '#30D158', blue: '#4C8DFF'
};
const FONT = '"Inter Display", Inter, sans-serif';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, p) => a + (b - a) * p;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const E = {
  inQuad: p => p * p, inCubic: p => p * p * p,
  inExpo: p => (p <= 0 ? 0 : Math.pow(2, 10 * p - 10)),
  outCubic: p => 1 - Math.pow(1 - p, 3), outQuint: p => 1 - Math.pow(1 - p, 5),
  outExpo: p => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p)),
  inOutCubic: p => (p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
  inOutQuint: p => (p < .5 ? 16 * Math.pow(p, 5) : 1 - Math.pow(-2 * p + 2, 5) / 2),
  outBack: p => { const c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); }
};
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mixHex = (a, b, p) => {
  const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], p))).join(',')})`;
};
const levelColor = l => l < .25 ? mixHex(C.red, C.amber, seg(l, .12, .25)) : mixHex(C.amber, C.green, seg(l, .45, .8));

function text(ctx, s, x, y, size, o = {}) {
  ctx.save();
  ctx.font = `${o.weight || 800} ${size}px ${FONT}`;
  ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
  ctx.globalAlpha *= o.alpha == null ? 1 : o.alpha;
  ctx.fillStyle = o.color || C.white;
  if (o.track) ctx.letterSpacing = o.track + 'px';
  ctx.fillText(s, x, y);
  ctx.restore();
}
// flou de mouvement directionnel (copies décalées) : seulement quand ça va vite
function smear(ctx, vx, vy, fn) {
  const sp = Math.hypot(vx, vy);
  if (sp < 6) { fn(); return; }
  const n = Math.min(10, Math.ceil(sp / 8));
  for (let i = n - 1; i >= 0; i--) {
    const k = i / n;
    ctx.save(); ctx.translate(-vx * k, -vy * k);
    ctx.globalAlpha *= i === 0 ? 1 : 0.22 * (1 - k);
    fn(); ctx.restore();
  }
}
function rrect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
const hitAge = (t, ti) => t - ti;   // âge depuis un impact
const pulse = (t, ti, dur) => { const d = t - ti; return d >= 0 && d < dur ? 1 - d / dur : 0; };

// ---------- la batterie ----------
const BX = 490, BY = 1080, BW = 700, BH = 320;
function battery(ctx, level, t, o = {}) {
  let col = o.color || levelColor(level); if (col[0] === '#') col = mixHex(col, col, 0);
  ctx.save();
  // halo
  if (o.glow) {
    const g = ctx.createRadialGradient(BX, BY, 50, BX, BY, 650);
    g.addColorStop(0, col.replace('rgb', 'rgba').replace(')', `,${.25 * o.glow})`)); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(BX - 700, BY - 700, 1400, 1400);
  }
  ctx.lineWidth = 16; ctx.strokeStyle = C.white;
  rrect(ctx, BX - BW / 2, BY - BH / 2, BW, BH, 56); ctx.stroke();
  rrect(ctx, BX + BW / 2 + 14, BY - 62, 34, 124, 14); ctx.fillStyle = C.white; ctx.fill();
  // remplissage
  const pad = 26, iw = BW - 2 * pad, ih = BH - 2 * pad;
  const fw = Math.max(0, iw * clamp(level));
  if (fw > 0) {
    ctx.save(); rrect(ctx, BX - BW / 2 + pad, BY - BH / 2 + pad, iw, ih, 34); ctx.clip();
    ctx.globalAlpha *= o.blink == null ? 1 : o.blink;
    ctx.fillStyle = col; ctx.fillRect(BX - BW / 2 + pad, BY - BH / 2 + pad, fw, ih);
    // reflet qui balaie pendant la charge
    if (o.sheen) {
      const x = BX - BW / 2 + pad + ((t * 900) % (iw + 300)) - 150;
      const g = ctx.createLinearGradient(x - 80, 0, x + 80, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.fillRect(BX - BW / 2 + pad, BY - BH / 2 + pad, Math.min(fw, iw), ih);
    }
    ctx.restore();
  }
  // éclair de charge
  if (o.bolt) {
    ctx.save(); ctx.globalAlpha *= o.bolt; ctx.translate(BX, BY); ctx.scale(1.25, 1.25);
    ctx.fillStyle = C.white; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(18, -95); ctx.lineTo(-52, 12); ctx.lineTo(-4, 12); ctx.lineTo(-22, 95); ctx.lineTo(52, -14); ctx.lineTo(4, -14); ctx.closePath();
    ctx.stroke(); ctx.fill(); ctx.restore();
  }
  ctx.restore();
}
// prise « Microsoft » au bout d'un câble venant de la droite
function plug(ctx, px, label) {
  ctx.save();
  ctx.fillStyle = '#2A2E37'; ctx.fillRect(px + 150, BY - 16, W + 200 - px, 32);  // câble
  rrect(ctx, px + 40, BY - 70, 120, 140, 26); ctx.fillStyle = '#E9EBEF'; ctx.fill();   // corps
  ctx.fillStyle = '#9AA0AA'; ctx.fillRect(px, BY - 36, 44, 18); ctx.fillRect(px, BY + 18, 44, 18);  // broches
  if (label) text(ctx, 'MICROSOFT', W - 40, BY + 200, 56, { weight: 900, color: C.white, track: 4, alpha: label, align: 'right' });
  ctx.restore();
}
// icônes produits (formes simples, pas de dessin de marque)
function icon(ctx, kind, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = C.white; ctx.fillStyle = C.white; ctx.lineWidth = 10;
  if (kind === 'imac') {
    rrect(ctx, -90, -80, 180, 130, 22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-25, 50); ctx.lineTo(-35, 95); ctx.lineTo(35, 95); ctx.lineTo(25, 50); ctx.stroke();
  } else if (kind === 'ipod') {
    rrect(ctx, -60, -100, 120, 200, 22); ctx.stroke();
    rrect(ctx, -40, -80, 80, 60, 8); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 45, 34, 0, 7); ctx.stroke();
  } else {
    rrect(ctx, -58, -110, 116, 220, 26); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 88, 10, 0, 7); ctx.stroke();
    ctx.fillRect(-18, -96, 36, 6);
  }
  ctx.restore();
}

// ---------- caméra ----------
function camZoom(t) {   // poussée dans la batterie pendant le break, jusqu'à la remplir l'écran
  if (t < 14.4 || t >= 16.8) return 1;
  return lerp(1, 1.35, E.inOutCubic(seg(t, 14.4, 16.2))) * lerp(1, 7, E.inExpo(seg(t, 16.2, 16.8)));
}
function level(t) {
  const I = CUES.impacts;
  if (t < I.charge_150M) return .02;
  if (t < I.imac) return lerp(.02, .15, E.outExpo(seg(t, I.charge_150M, I.charge_150M + .25)));
  if (t < I.ipod) return lerp(.15, .35, E.outExpo(seg(t, I.imac, I.imac + .25)));
  if (t < I.iphone) return lerp(.35, .55, E.outExpo(seg(t, I.ipod, I.ipod + .25)));
  if (t < 14.4) return lerp(.55, .8, E.outExpo(seg(t, I.iphone, I.iphone + .25)));
  if (t < I.drop_3000_milliards) return lerp(.8, 1, E.inCubic(seg(t, 14.4, 16.6)));
  return 1;
}

function draw(ctx, f, fps) {
  const t = f / fps, I = CUES.impacts, beat = 60 / CUES.bpm;
  ctx.save();
  let sh = 0;
  [[I.batterie_arrive, 8], [I.branchement_microsoft, 26], [I.charge_150M, 10], [I.imac, 8], [I.ipod, 8], [I.iphone, 10], [I.drop_3000_milliards, 34], [I.fin_100, 18]]
    .forEach(([ti, a]) => { const d = t - ti; if (d >= 0 && d < .4) sh += a * Math.exp(-d * 13); });
  if (t > 15.0 && t < 16.8) sh += 7 * seg(t, 15, 16.8);   // tension montante du break
  ctx.translate(Math.sin(f * 2.3) * sh, Math.cos(f * 1.7) * sh);

  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, C.bg1); g.addColorStop(1, C.bg2);
  ctx.fillStyle = g; ctx.fillRect(-60, -60, W + 120, H + 120);

  if (t < 16.8) sceneBattery(ctx, t, fps);
  if (t >= 16.8 && t < 24.0) sceneValue(ctx, t, fps);
  if (t >= 24.0) sceneEnd(ctx, t, fps);

  // flash sur les gros impacts
  [[I.branchement_microsoft, .55], [I.drop_3000_milliards, .9], [I.fin_100, .5]].forEach(([ti, a]) => {
    const d = t - ti; if (d >= 0 && d < .4) { ctx.fillStyle = `rgba(255,255,255,${a * Math.exp(-d * 11)})`; ctx.fillRect(-60, -60, W + 120, H + 120); }
  });
  ctx.restore();
  const fo = seg(t, CUES.total - .4, CUES.total);
  if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); }
}

// A–E : batterie (0 – 16,8 s)
function sceneBattery(ctx, t, fps) {
  const I = CUES.impacts, beat = 60 / CUES.bpm;
  const z = camZoom(t), zPrev = camZoom(t - 1 / fps);
  // arrivée de la batterie : zoom 3 → 1 avec flou, posée à 0,25 s
  const inS = t < I.batterie_arrive ? lerp(3.2, 1, E.inQuad(seg(t, 0, I.batterie_arrive))) : 1;
  const land = pulse(t, I.batterie_arrive, .3);
  const lv = level(t);
  const charging = t >= I.branchement_microsoft;
  const blink = charging ? 1 : (Math.floor(t / beat) % 2 === 0 ? 1 : .25);   // clignote au temps
  const zoomFocusX = lerp(BX, BX - BW / 2 + 26 + (BW - 52) * .9, seg(t, 16.2, 16.6));

  ctx.save();
  ctx.translate(zoomFocusX, BY); ctx.scale(z * inS * (1 + .04 * land), z * inS * (1 - .03 * land)); ctx.translate(-zoomFocusX, -BY);
  if (inS > 1.02) ctx.filter = `blur(${(inS - 1) * 6}px)`;   // flou réservé à l'arrivée rapide
  battery(ctx, lv, t, {
    blink, glow: charging ? .6 + .4 * pulse(t, I.charge_150M, .6) : .4,
    color: charging ? levelColor(Math.max(lv, .14)) : C.red,
    sheen: charging && t > I.charge_150M, bolt: charging ? E.outBack(seg(t, I.branchement_microsoft, I.branchement_microsoft + .25)) : 0
  });
  ctx.filter = 'none';
  // prise Microsoft : arrive en accélérant, s'arrête net sur le temps (6,0 s)
  if (t >= 3.9) {
    const pxF = tt => lerp(W + 80, BX + BW / 2 + 48, E.inExpo(seg(tt, 4.8, I.branchement_microsoft))) + (tt < 4.8 ? lerp(160, 0, E.outCubic(seg(tt, 3.9, 4.8))) : 0);
    const px = pxF(t), v = px - pxF(t - 1 / fps);
    const out = seg(t, 14.4, 14.9);
    ctx.save(); ctx.translate(E.inCubic(out) * 900, 0);
    smear(ctx, v * .8, 0, () => plug(ctx, px, seg(t, 4.3, 4.6) * (1 - out)));
    ctx.restore();
    // étincelles au branchement
    const d = t - I.branchement_microsoft;
    if (d >= 0 && d < .5) {
      ctx.strokeStyle = `rgba(255,220,120,${1 - d / .5})`; ctx.lineWidth = 6;
      for (let i = 0; i < 12; i++) {
        const a = rnd(i) * Math.PI * 2, r0 = 30 + 240 * E.outCubic(d / .5), r1 = r0 + 50 * (1 - d / .5);
        const cx = BX + BW / 2 + 48, cy = BY;
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.stroke();
      }
    }
  }
  ctx.restore();

  // pourcentage au-dessus de la batterie
  const pct = Math.round(lv * 100);
  const pPop = 1 + .22 * Math.max(pulse(t, I.charge_150M, .25), pulse(t, I.imac, .25), pulse(t, I.ipod, .25), pulse(t, I.iphone, .25));
  const pctAlpha = (t < 14.4 ? 1 : 1 - seg(t, 16.3, 16.6)) * seg(t, .2, .35);
  ctx.save(); ctx.globalAlpha = pctAlpha; ctx.translate(BX + 20, 790); ctx.scale(pPop, pPop);
  text(ctx, pct + ' %', 0, 0, 170, { weight: 900, color: charging ? levelColor(Math.max(lv, .14)) : C.red, alpha: charging ? 1 : .55 + .45 * blink });
  ctx.restore();

  // Hook (0 – 3,9 s) : APPLE · 1997, « presque en faillite »
  const hOut = E.inCubic(seg(t, 3.75, 4.05)), hOutPrev = E.inCubic(seg(t - 1 / fps, 3.75, 4.05));
  if (t < 4.1) {
    ctx.save(); ctx.translate(-hOut * 1100, 0);
    smear(ctx, -(hOut - hOutPrev) * 1100, 0, () => {
      const a = E.outBack(seg(t, .05, .4));
      ctx.save(); ctx.translate(540, 330); ctx.scale(a, a);
      text(ctx, 'APPLE', 0, -95, 64, { weight: 700, color: C.dim, track: 14 });
      // 1997 : les chiffres tombent un par un sur les croches
      '1997'.split('').forEach((ch, i) => {
        const p = E.outBack(seg(t, .15 + i * .1, .4 + i * .1));
        text(ctx, ch, -195 + i * 130, 40 - (1 - p) * 80, 230, { weight: 900, alpha: p });
      });
      ctx.restore();
      const fp = E.outQuint(seg(t, 2.3, 2.6));
      text(ctx, 'presque en faillite', 540, 1400 + (1 - fp) * 50, 84, { weight: 800, color: C.red, alpha: fp });
    });
    ctx.restore();
  }
  // B (3,9 – 6 s) : « son pire rival… » puis MICROSOFT claque sur le temps
  if (t >= 3.9 && t < 9.0) {
    const a = E.outQuint(seg(t, 4.0, 4.35)), o = seg(t, 5.7, 5.85);
    text(ctx, 'son pire rival…', 540 + (1 - a) * 300, 1400, 84, { weight: 800, alpha: a * (1 - o) });
    if (t >= I.branchement_microsoft) {
      const s = E.outBack(seg(t, I.branchement_microsoft, I.branchement_microsoft + .3)), oo = E.inCubic(seg(t, 8.6, 8.9));
      ctx.save(); ctx.translate(540, 1420); ctx.scale(s, s); ctx.globalAlpha = 1 - oo;
      text(ctx, 'le sauve.', 0, 0, 96, { weight: 900, color: C.white });
      ctx.restore();
    }
  }
  // C (6 – 9,6 s) : 150 M$ qui monte, puis le chiffre plonge dans la batterie (raccord)
  if (t >= 6.4 && t < I.charge_150M + .05) {
    const cnt = Math.round(150 * E.outCubic(seg(t, 6.5, 8.1)));
    const r = seg(t, 9.0, I.charge_150M), rE = E.inExpo(r), rPrev = E.inExpo(seg(t - 1 / fps, 9.0, I.charge_150M));
    const x0 = 540, y0 = 560, x1 = BX - BW / 2 + 26 + 50, y1 = BY;
    const x = lerp(x0, x1, rE), y = lerp(y0, y1, rE), s = lerp(1, .15, rE);
    const vx = (x1 - x0) * (rE - rPrev), vy = (y1 - y0) * (rE - rPrev);
    const a = E.outQuint(seg(t, 6.4, 6.7));
    smear(ctx, vx, vy, () => {
      ctx.save(); ctx.translate(x, y); ctx.scale(s * (1 + .05 * pulse(t, 8.1, .3)), s);
      text(ctx, '+' + cnt + ' M$', 0, 0, 190, { weight: 900, color: C.green, alpha: a });
      ctx.restore();
    });
  }
  // D (10,8 / 12 / 13,2 s) : iMac, iPod, iPhone claquent sur les temps
  [['imac', 'iMac', '1998', I.imac, 250], ['ipod', 'iPod', '2001', I.ipod, 540], ['iphone', 'iPhone', '2007', I.iphone, 830]].forEach(([k, name, yr, ti, x]) => {
    if (t < ti - .2) return;
    const yF = tt => tt < ti ? lerp(-300, 500, E.inQuad(seg(tt, ti - .2, ti))) : 500;
    const y = yF(t), v = y - yF(t - 1 / fps);
    const sq = pulse(t, ti, .25);
    const out = E.inCubic(seg(t, 14.4, 14.75)), outP = E.inCubic(seg(t - 1 / fps, 14.4, 14.75));
    ctx.save(); ctx.translate(0, -out * 900);
    smear(ctx, 0, v - (out - outP) * 900, () => {
      ctx.save(); ctx.translate(x, y); ctx.scale(1 + .08 * sq, 1 - .08 * sq);
      rrect(ctx, -125, -170, 250, 340, 36); ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 3; ctx.stroke();
      icon(ctx, k, 0, -40, .9);
      text(ctx, name, 0, 95, 50, { weight: 800 });
      text(ctx, yr, 0, 145, 36, { weight: 600, color: C.dim });
      ctx.restore();
    });
    ctx.restore();
  });
  // E (14,4 – 16,8 s) : « 2022 » qui arrive pendant la montée
  if (t >= 14.4) {
    const a = E.outQuint(seg(t, 14.45, 14.8)), o = seg(t, 16.3, 16.55);
    ctx.save(); ctx.globalAlpha = a * (1 - o);
    text(ctx, 'et en', 540, 300, 64, { weight: 700, color: C.dim });
    text(ctx, '2022', 540, 430, 220, { weight: 900 });
    ctx.restore();
  }
}

// F–G : la valeur (16,8 – 24 s). Le vert de la batterie pleine devient le fond.
function sceneValue(ctx, t, fps) {
  const I = CUES.impacts;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  const k = E.outCubic(seg(t, 16.8, 17.6));
  g.addColorStop(0, mixHex('#30D158', '#0B3D22', k)); g.addColorStop(1, mixHex('#30D158', '#04140B', k));
  ctx.fillStyle = g; ctx.fillRect(-60, -60, W + 120, H + 120);
  // anneaux sur le drop
  const d = t - I.drop_3000_milliards;
  if (d < 1) for (let i = 0; i < 3; i++) {
    const p = E.outCubic(clamp((d - i * .08) / .9));
    ctx.strokeStyle = `rgba(255,255,255,${.5 * (1 - p)})`; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(540, 900, 100 + 900 * p, 0, 7); ctx.stroke();
  }
  const out = E.inCubic(seg(t, 20.9, 21.2)), outP = E.inCubic(seg(t - 1 / fps, 20.9, 21.2));
  ctx.save(); ctx.translate(0, -out * 1600); ctx.globalAlpha = 1 - seg(t, 21.05, 21.2);
  smear(ctx, 0, -(out - outP) * 1600, () => {
    const s = E.outBack(seg(t, 16.8, 17.15));
    ctx.save(); ctx.translate(540, 820); ctx.scale(s, s);
    text(ctx, '100 %', 0, -250, 90, { weight: 800, color: 'rgba(255,255,255,.7)' });
    text(ctx, '3 000', 0, -40, 300, { weight: 900 });
    text(ctx, 'milliards $', 0, 150, 120, { weight: 900 });
    ctx.restore();
    const a = E.outQuint(seg(t, 18.4, 18.8));
    text(ctx, '1ʳᵉ entreprise au monde', 540, 1260 + (1 - a) * 40, 70, { weight: 700, alpha: a, color: 'rgba(255,255,255,.85)' });
  });
  ctx.restore();
  // G (21 – 24 s) : × 20 000
  if (t >= 21.0) {
    const a = E.outBack(seg(t, 21.05, 21.4)), o = seg(t, 23.75, 23.95);
    ctx.save(); ctx.globalAlpha = 1 - o;
    ctx.save(); ctx.translate(540, 700); ctx.scale(a, a);
    text(ctx, '× 20 000', 0, 0, 230, { weight: 900 });
    ctx.restore();
    const b = E.outQuint(seg(t, 21.6, 22.0));
    ctx.globalAlpha *= b;
    text(ctx, '150 M$', 540, 1000, 100, { weight: 800, color: 'rgba(255,255,255,.75)' });
    text(ctx, 'la mise de Microsoft', 540, 1085, 46, { weight: 600, color: 'rgba(255,255,255,.6)' });
    text(ctx, '↓', 540, 1190, 90, { weight: 800 });
    text(ctx, '3 000 Md$', 540, 1310, 120, { weight: 900 });
    text(ctx, 'Apple en 2022', 540, 1400, 46, { weight: 600, color: 'rgba(255,255,255,.6)' });
    ctx.restore();
  }
}

// H : fin (24 – 26,4 s) : même mise en page que le hook, réponse : 1997 2 % → 2022 100 %
function sceneEnd(ctx, t, fps) {
  const I = CUES.impacts;
  const inS = t < I.fin_100 + .001 ? 3.2 : 1;
  const land = pulse(t, I.fin_100, .3);
  ctx.save();
  ctx.translate(BX, BY); ctx.scale(1 + .04 * land, 1 - .03 * land); ctx.translate(-BX, -BY);
  battery(ctx, 1, t, { color: C.green, glow: 1, sheen: true });
  ctx.restore();
  ctx.save(); ctx.translate(BX + 20, 790);
  text(ctx, '100 %', 0, 0, 170, { weight: 900, color: C.green });
  ctx.restore();
  ctx.save(); ctx.translate(540, 330);
  text(ctx, 'APPLE', 0, -95, 64, { weight: 700, color: C.dim, track: 14 });
  // 1997 barré → 2022
  const p = E.outQuint(seg(t, 24.3, 24.7));
  // même place que « 1997 » dans le hook ; 1997 barré glisse en dessous
  const q = E.outBack(seg(t, I.fin_100, I.fin_100 + .3));
  ctx.save(); ctx.translate(0, 40); ctx.scale(q, q); text(ctx, '2022', 0, 0, 230, { weight: 900 }); ctx.restore();
  text(ctx, '1997', 0, 200, 90, { weight: 800, color: C.red, alpha: .9 * p });
  ctx.strokeStyle = C.red; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-120, 200); ctx.lineTo(-120 + 240 * p, 200); ctx.stroke();
  ctx.restore();
  const a = E.outQuint(seg(t, 24.6, 25.0));
  text(ctx, 'sauvée par son rival', 540, 1400 + (1 - a) * 40, 76, { weight: 800, color: C.white, alpha: a });
}

window.ENG = {
  W, H,
  setup() { const c = document.getElementById('c'); c.width = W; c.height = H; this.ctx = c.getContext('2d'); },
  renderFrame(f) { const ctx = this.ctx; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); draw(ctx, f, CUES.fps); }
};
