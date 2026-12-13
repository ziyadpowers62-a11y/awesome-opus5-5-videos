// Scenes for the 3 videos. Each fn(t, d, f): t = local seconds, d = scene duration.
const CX = 540;
const S = {};

// ================= VIDEO 1 : LE TÉLÉPHONE =================
S.v1 = [
  // 0 HOOK — STOP.
  (t, d) => {
    const [sx, sy] = shake(t, 0, .45, 28); ctx.translate(sx, sy);
    text('STOP.', CX, 470, 190, { scale: lerp(2.2, 1, E.out(seg(t, 0, .18))), blur: 50 });
    headline(['TON TÉLÉPHONE', 'TE VOLE TA VIE'], 640, 74, t, { delay: .55, colors: ['#fff', RED] });
    // phone sucking the person in
    const k = E.io(seg(t, 1.2, d - .2));
    phone(CX + 150, 1110, 190, 340, { lit: .25 + .5 * k });
    const px = lerp(CX - 170, CX + 150, k), ps = lerp(230, 40, k);
    person(px, lerp(1240, 1140, k), ps, { alpha: 1 - k * .9, label: k < .2 ? 'TOI' : null });
    for (let i = 0; i < 6; i++) { const a = seg(t, 1.2 + i * .12, 2 + i * .12); if (a > 0 && a < 1) line(CX + 150 - 260 * (1 - a), 1000 + i * 40, CX + 150 - 210 * (1 - a), 1000 + i * 40, { alpha: .6 * (1 - a), lw: 3 }); }
    flash(t, 0, .2, .9);
  },
  // 1 Chaque matin — réflexe
  (t, d) => {
    pill('CHAQUE MATIN', CX, 430, E.out(seg(t, 0, .3)));
    headline('LE PREMIER RÉFLEXE', 540, 80, t, { delay: .1 });
    // bed
    const by = 1180;
    line(CX - 330, by, CX + 330, by, { lw: 8 }); line(CX - 330, by - 60, CX - 330, by + 60, { lw: 8 }); line(CX + 330, by - 10, CX + 330, by + 60, { lw: 8 });
    person(CX - 120, by - 22, 200, { rot: -Math.PI / 2 });
    // alarm
    const ring_ = Math.sin(t * 40) * .08 * (1 - seg(t, 0, 1.2));
    ctx.save(); ctx.translate(CX - 230, 780); ctx.rotate(ring_); text('07:00', 0, 0, 64, { weight: 800 }); ctx.restore();
    // hand/arrow reaching phone
    const k = E.out(seg(t, 1.2, 2.6));
    phone(CX + 230, 1080, 90, 160, { lit: seg(t, 2.3, 2.6), rot: .15 });
    if (k > 0) { ctx.save(); ctx.setLineDash([14, 14]); arrow(CX - 40, 1110, lerp(CX - 40, CX + 160, k), lerp(1110, 1070, k), { lw: 5, alpha: .9 }); ctx.restore(); }
    if (t > 2.3) { const a = E.back(seg(t, 2.3, 2.6)); ctx.save(); ctx.globalAlpha = a; glow(30, 'rgba(255,59,59,.9)'); ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(CX + 268, 1000, 20 * a, 0, 7); ctx.fill(); ctx.restore(); }
    text('AVANT MÊME D\'OUVRIR LES YEUX', CX, 1300, 34, { weight: 700, alpha: .7 * seg(t, .6, 1), blur: 8, glow: false });
  },
  // 2 Tout le monde
  (t, d) => {
    headline(['T\'ES PAS LE SEUL.'], 450, 82, t);
    pill('TOUT LE MONDE', CX, 560, seg(t, .3, .5));
    const cols = 5, rows = 4;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = r * cols + c, me = (r === 1 && c === 2);
      const a = E.out(seg(t, .15 + i * .05, .45 + i * .05));
      const x = CX - 360 + c * 180, y = 800 + r * 175;
      person(x, y + (1 - a) * 40, 110, { alpha: a * (me ? 1 : .55), color: me ? '#fff' : '#bbb', glow: me });
      phone(x + 30, y - 30, 22, 38, { alpha: a, lit: .6 + .4 * Math.sin(t * 6 + i), blur: 30 });
    }
    text('TOI', CX, 1045, 26, { weight: 800, ls: 4, alpha: seg(t, 1, 1.3) });
  },
  // 3 4 heures par jour
  (t, d) => {
    pill('EN MOYENNE', CX, 430, seg(t, 0, .3));
    const p = E.io(seg(t, .3, 1.8)) * (4 / 24);
    ring(CX, 920, 250, p, { lw: 22, color: RED });
    for (let h = 0; h < 24; h++) { const a = h / 24 * Math.PI * 2 - Math.PI / 2; line(CX + Math.cos(a) * 295, 920 + Math.sin(a) * 295, CX + Math.cos(a) * 310, 920 + Math.sin(a) * 310, { lw: 3, alpha: .4, blur: 0 }); }
    counter(p * 24, CX, 900, 170, { fmt: v => '+' + v.toFixed(0) + 'H' });
    text('PAR JOUR', CX, 1020, 48, { weight: 800, ls: 6 });
    text('SUR TON ÉCRAN', CX, 1240, 40, { weight: 700, alpha: .7 * seg(t, 1, 1.4), blur: 10 });
  },
  // 4 60 jours par an
  (t, d) => {
    headline('= 60 JOURS / AN', 440, 92, t);
    const n = 365, cols = 19; const p = E.io(seg(t, .2, d - .5));
    for (let i = 0; i < n; i++) {
      const c = i % cols, r = Math.floor(i / cols); const x = CX - 9 * 46 + c * 46, y = 640 + r * 40;
      const lost = i < 60 && i < p * 60;
      ctx.save(); ctx.globalAlpha = lost ? 1 : .22; ctx.fillStyle = lost ? RED : '#fff'; if (lost) glow(16, 'rgba(255,59,59,.9)');
      ctx.beginPath(); ctx.arc(x, y, lost ? 13 : 9, 0, 7); ctx.fill(); ctx.restore();
    }
    pill(Math.round(p * 60) + ' JOURS PERDUS', CX, 1460 - 160, seg(t, .3, .5));
  },
  // 5 10 ans d'une vie
  (t, d) => {
    pill('SUR UNE VIE', CX, 420, seg(t, 0, .3));
    const yrs = 80, cols = 10; const p = E.io(seg(t, .4, d - .4));
    for (let i = 0; i < yrs; i++) {
      const c = i % cols, r = Math.floor(i / cols); const x = CX - 4.5 * 74 + c * 74, y = 600 + r * 74;
      const lost = i >= 70 - 0 && false;
      const k = (i >= 15 && i < 75) ? 1 : 0; const red = (i - 15) < p * 60 && k && ((i - 15) % 6 === 0); // ~10 of 60 years
      ctx.save(); ctx.globalAlpha = red ? 1 : .25; ctx.fillStyle = red ? RED : '#fff'; if (red) glow(20, 'rgba(255,59,59,.9)');
      ctx.beginPath(); ctx.roundRect(x - 27, y - 27, 54, 54, 9); ctx.fill(); ctx.restore();
    }
    counter(p * 10, CX, 1300, 140, { fmt: v => '≈ ' + Math.round(v) + (Math.round(v) < 2 ? ' AN' : ' ANS'), color: '#fff' });
    text('LES YEUX SUR UN ÉCRAN', CX, 1170, 34, { weight: 700, alpha: .75 * seg(t, .8, 1.2), blur: 8 });
  },
  // 6 Dix ans pour tes rêves
  (t, d) => {
    headline(['10 ANS', 'POUR TES RÊVES'], 440, 86, t);
    const gy = 1120; line(120, gy, 960, gy, { lw: 4, alpha: .7 });
    const k = E.io(seg(t, .2, d - .3));
    const px = lerp(170, 760, k);
    const bob = Math.abs(Math.sin(t * 10)) * 10;
    person(px, gy - bob, 160, { label: 'TOI' });
    star(880, gy - 170, 60 * (.8 + .2 * Math.sin(t * 4)), 1, t * .6);
    text('TES RÊVES', 880, gy - 70, 28, { weight: 800, ls: 4 });
    for (let i = 0; i < 6; i++) { const on = k > (i + 1) / 7; ctx.save(); ctx.globalAlpha = on ? 1 : .3; if (on) glow(16); ctx.strokeStyle = '#fff'; ctx.fillStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(190 + i * 120, gy + 60, 100, 26, 8); on ? ctx.fill() : ctx.stroke(); ctx.restore(); }
  },
  // 7 Outro — respire
  (t, d) => {
    const pk = E.out(seg(t, 0, .8));
    phone(CX, 900, 170, 300, { alpha: 1 - seg(t, 1.0, 1.8), lit: .1 });
    if (t > .6) line(CX - 160, 1060, CX + 160, 740, { color: RED, lw: 12, alpha: 1 - seg(t, 1.0, 1.8), blur: 30 });
    const s2 = seg(t, 1.6, 2.4);
    spotlight(CX, 560, 1180, 420, s2);
    person(CX, 1170, 230, { alpha: s2, label: 'TOI' });
    pill('RESPIRE', CX, 430, pk * (1 - seg(t, 2.2, 2.4)));
    headline(['TA JOURNÉE', 'T\'APPARTIENT.'], 420, 88, t, { delay: 2.4 });
    flash(t, 2.4, .25, .35);
  },
];

// ================= VIDEO 2 : PERSONNE NE TE REGARDE =================
S.v2 = [
  // 0 HOOK
  (t, d) => {
    const [sx, sy] = shake(t, 0, .4, 24); ctx.translate(sx, sy);
    text('PERSONNE', CX, 450, 150, { scale: lerp(2, 1, E.out(seg(t, 0, .18))), blur: 50 });
    headline(['NE TE REGARDE.'], 600, 96, t, { delay: .35, colors: [RED] });
    person(CX, 1230, 260, { label: 'TOI' });
    const close = E.io(seg(t, 1.4, 2.2));
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + .2; const x = CX + Math.cos(a) * 340, y = 1080 + Math.sin(a) * 300; eye(x, y, 46, 1 - close, E.out(seg(t, .1 + i * .06, .4 + i * .06))); if (close > .9) line(x - 46, y, x + 46, y, { lw: 5, alpha: .8 }); }
    flash(t, 0, .2, .9);
  },
  // 1 tu crois que tout le monde a remarqué
  (t, d) => {
    headline(['TU CROIS QUE', 'TOUT LE MONDE A VU'], 420, 74, t);
    spotlight(CX, 640, 1240, 380, E.out(seg(t, 0, .4)));
    person(CX, 1230, 230);
    const tags = [['TON ERREUR', -240, 760, .6], ['TA TENUE', 250, 860, 1.6], ['CE QUE T\'AS DIT', -200, 1060, 2.6]];
    tags.forEach(([s, dx, y, at]) => { const a = E.back(seg(t, at, at + .3)); if (a > 0) { pill(s, CX + dx, y, clamp(a), 32); arrow(CX + dx * .55, y + 30, CX + dx * .2, y + 90, { lw: 3, alpha: .6 * clamp(a), head: 14 }); } });
    for (let i = 0; i < 6; i++) { const x = 120 + i * 168; eye(x, 1400 - 80 + 0 * i, 26, 1, .55 * seg(t, .3 + i * .1, .6 + i * .1)); }
  },
  // 2 étude : 2x
  (t, d) => {
    pill('ÉTUDE · CORNELL', CX, 420, seg(t, 0, .3));
    headline(['ON SE CROIT', '2× PLUS REGARDÉ'], 540, 74, t, { delay: .1, colors: ['#fff', RED] });
    const base = 1290, k = E.out(seg(t, .7, 2));
    const bars = [['CE QUE TU CROIS', 50, -190, '#fff'], ['LA RÉALITÉ', 25, 190, RED]];
    bars.forEach(([lab, v, dx, col], i) => {
      const h = v * 10 * E.out(seg(t, .7 + i * .5, 2 + i * .5));
      ctx.save(); ctx.fillStyle = col; glow(30, col === RED ? 'rgba(255,59,59,.9)' : 'rgba(255,255,255,.8)'); ctx.beginPath(); ctx.roundRect(CX + dx - 95, base - h, 190, h, 16); ctx.fill(); ctx.restore();
      counter(h / 10, CX + dx, base - h - 50, 64, { fmt: x => '~' + Math.round(x) + '%', alpha: seg(t, .8 + i * .5, 1 + i * .5) });
      text(lab, CX + dx, base + 50, 30, { weight: 800, ls: 2, blur: 8 });
    });
    text('Gilovich et al., 2000', CX, 1395 - 0 + 0, 22, { weight: 500, alpha: .45, glow: false });
  },
  // 3 chacun pense à soi
  (t, d) => {
    headline(['CHACUN EST OCCUPÉ', 'PAR LUI-MÊME'], 430, 72, t);
    for (let i = 0; i < 4; i++) {
      const x = 180 + i * 240, a = E.out(seg(t, .2 + i * .2, .6 + i * .2));
      spotlight(x, 700, 1220, 200, a * .9);
      person(x, 1215, 140, { alpha: a, label: i === 1 ? 'TOI' : null });
      const b = E.back(seg(t, .6 + i * .25, .9 + i * .25));
      if (b > 0) bubble(x, 900 - 20, 150, 64, 'ET MOI ?', clamp(b), { size: 24 });
    }
  },
  // 4 celui qui te fait peur
  (t, d) => {
    headline(['CELUI QUI', 'TE FAIT PEUR ?'], 430, 82, t);
    person(CX - 220, 1250, 200, { label: 'TOI' });
    person(CX + 200, 1250, 290, { color: '#ddd' });
    // thought bubble: himself ashamed
    const b = E.back(seg(t, 1.2, 1.6));
    if (b > 0) {
      ctx.save(); ctx.globalAlpha = clamp(b); glow(18); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.fillStyle = 'rgba(0,0,0,.5)';
      ctx.beginPath(); ctx.ellipse(CX + 230, 760, 190 * b, 130 * b, 0, 0, 7); ctx.fill(); ctx.stroke();
      [[CX + 220, 920, 18], [CX + 210, 965, 11]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); });
      ctx.restore();
      person(CX + 230, 820, 120 * clamp(b), { color: '#fff' });
    }
    pill('IL PENSE À SA PROPRE HONTE', CX, 1340 - 0 + 0, seg(t, 1.8, 2.1));
  },
  // 5 ce projet que t'oses pas
  (t, d) => {
    headline(['CE QUE', 'T\'OSES PAS'], 430, 92, t);
    person(CX - 170, 1250, 220, { label: 'TOI' });
    ctx.save(); glow(24); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(CX + 60, 950, 280, 220, 20); ctx.stroke(); ctx.restore();
    text('TON PROJET', CX + 200, 1210 - 0, 26, { weight: 800, ls: 3 });
    lock(CX + 200, 1060, 70 + 6 * Math.sin(t * 5));
    const b = E.back(seg(t, 1.6, 1.9)); if (b > 0) bubble(CX - 150, 880, 120, 90, '?', clamp(b), { size: 54 });
  },
  // 6 outro LANCE-TOI
  (t, d) => {
    const k = E.out(seg(t, .2, .7));
    const [sx, sy] = shake(t, .2, .3, 14); ctx.translate(sx, sy);
    lock(CX, 1120, 90, k, 1 - seg(t, .8, 1.2));
    const up = E.in(seg(t, .9, 2.2));
    person(CX, 1250 - up * 220, 230, { label: up < .1 ? 'TOI' : null });
    for (let i = 0; i < 3; i++) line(CX - 50 + i * 50, 1270 - up * 220, CX - 50 + i * 50, 1270 - up * 220 + up * 160, { alpha: .45 * up, lw: 3 });
    text('LANCE-TOI.', CX, 470, 150, { scale: lerp(1.8, 1, E.out(seg(t, 0, .2))), blur: 50 });
    headline(['PERSONNE NE REGARDE.', 'C\'EST TA CHANCE.'], 610, 58, t, { delay: 1.6, colors: ['#fff', RED] });
    flash(t, .2, .25, .5);
  },
];

// ================= VIDEO 3 : 4000 SEMAINES =================
function weekGrid(t, litUntil, burnUntil, o = {}) {
  const cols = 52, rows = 80, sp = 17, x0 = CX - (cols - 1) * sp / 2, y0 = o.y0 ?? 560;
  ctx.save();
  for (let i = 0; i < cols * rows; i++) {
    if (i > litUntil) break;
    const c = i % cols, r = Math.floor(i / cols);
    const burned = i < burnUntil;
    ctx.fillStyle = burned ? RED : 'rgba(255,255,255,.55)';
    ctx.fillRect(x0 + c * sp - 5, y0 + r * 10.5 - 4, 10, 8);
  }
  ctx.restore();
}
S.v3 = [
  // 0 HOOK
  (t, d) => {
    const [sx, sy] = shake(t, 0, .4, 24); ctx.translate(sx, sy);
    pill('IL TE RESTE MOINS DE', CX, 520, E.out(seg(t, 0, .2)), 34);
    const v = 4000 - 700 * E.io(seg(t, .6, d));
    counter(v, CX, 760, 230, { fmt: fmtK, scale: lerp(2, 1, E.out(seg(t, 0, .2))), blur: 60, color: t > .6 ? '#fff' : '#fff' });
    headline('SEMAINES', 930, 96, t, { delay: .2, colors: [RED] });
    hourglass(CX, 1230, 110, seg(t, 0, d));
    flash(t, 0, .2, .9);
  },
  // 1 80 ans = 4000 semaines
  (t, d) => {
    headline('80 ANS ≈ 4 160 SEMAINES', 410, 64, t);
    const n = Math.floor(4160 * E.io(seg(t, .2, d - .8)));
    weekGrid(t, n, 0, { y0: 560 });
    pill('1 CARRÉ = 1 SEMAINE', CX, 510, seg(t, .8, 1.1), 30);
  },
  // 2 dimanche soir, tout le monde
  (t, d) => {
    pill('DIMANCHE · 22:47', CX, 420, seg(t, 0, .3));
    headline('COMME TOUT LE MONDE', 540, 70, t, { delay: .1 });
    // moon
    ctx.save(); glow(40); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(CX + 300, 700, 50, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'destination-out'; noGlow(); ctx.beginPath(); ctx.arc(CX + 322, 685, 46, 0, 7); ctx.fill(); ctx.restore();
    for (let i = 0; i < 5; i++) { const x = 150 + i * 195, a = E.out(seg(t, .2 + i * .1, .5 + i * .1)); person(x, 1230, 140, { alpha: a * (i === 2 ? 1 : .6), label: i === 2 ? 'TOI' : null, glow: i === 2 }); const b = E.back(seg(t, .9 + i * .12, 1.2 + i * .12)); if (b > 0) bubble(x, 960, 150, 60, 'LUNDI…', clamp(b), { size: 24 }); }
  },
  // 3 je commencerai lundi
  (t, d) => {
    text('“JE COMMENCERAI', CX, 470, 78, { alpha: E.out(seg(t, 0, .25)) });
    text('LUNDI.”', CX, 570, 110, { alpha: E.out(seg(t, .25, .5)), scale: lerp(1.4, 1, E.out(seg(t, .25, .5))) });
    const k = E.back(seg(t, .2, .6));
    ctx.save(); ctx.translate(CX, 1000); ctx.scale(k, k); glow(30); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(-190, -210, 380, 420, 28); ctx.fill(); noGlow(); ctx.fillStyle = '#000'; ctx.fillRect(-190, -120, 380, 6);
    ctx.font = `900 44px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('LUNDI', 0, -165); ctx.font = `900 190px ${FONT}`; ctx.fillText('?', 0, 50); ctx.restore();
  },
  // 4 lundi -> semaine prochaine -> année prochaine
  (t, d) => {
    const words = ['LUNDI', 'SEMAINE PRO', 'MOIS PRO', 'ANNÉE PRO', 'UN JOUR…'];
    const step = (d - .4) / words.length; const i = Math.min(words.length - 1, Math.floor(t / step)); const lt = t - i * step;
    const fl = E.out(seg(lt, 0, .18));
    ctx.save(); ctx.translate(CX, 950); ctx.scale(1, lerp(.2, 1, fl)); glow(30); ctx.fillStyle = i === words.length - 1 ? RED : '#fff'; ctx.beginPath(); ctx.roundRect(-300, -220, 600, 440, 30); ctx.fill(); noGlow(); ctx.fillStyle = '#000';
    ctx.font = `900 ${words[i].length > 8 ? 76 : 100}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(words[i], 0, 10); ctx.restore();
    headline('ÇA DEVIENT…', 450, 80, t);
    hourglass(CX, 1340 - 0 + 0, 60, seg(t, 0, d), .8);
  },
  // 5 20 ans -> 1040 brûlées
  (t, d) => {
    headline(['20 ANS =', '1 040 SEMAINES BRÛLÉES'], 420, 64, t, { colors: ['#fff', RED] });
    const b = Math.floor(1040 * E.io(seg(t, .3, d - .3)));
    weekGrid(t, 4160, b, { y0: 590 });
  },
  // 6 outro aujourd'hui
  (t, d) => {
    const k = E.out(seg(t, 0, .5));
    weekGrid(t, 4160, 1040, { y0: 590 });
    ctx.save(); ctx.fillStyle = `rgba(0,0,0,${.85 * k})`; ctx.fillRect(0, 0, W, H); ctx.restore();
    headline(['PAS DE LUNDI', 'PARFAIT.'], 470, 96, t, { delay: .1 });
    const p = E.back(seg(t, 1.3, 1.8));
    if (p > 0) { ctx.save(); ctx.translate(CX, 1000); ctx.scale(p, p); glow(60); ctx.fillStyle = '#fff'; ctx.fillRect(-60, -60, 120, 120); ctx.restore(); }
    headline('AUJOURD\'HUI.', 1220, 110, t, { delay: 1.6 });
    flash(t, 1.6, .25, .4);
  },
];
window.SCENES = S;
