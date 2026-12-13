// Series 3: four ~1-minute "shock hook" videos (v10..v13). Needs engine.js, scenes.js, scenes2.js primitives.
const F = (t, a, b) => E.out(seg(t, a, b));
function G(str, y, size, t, o = {}) { // giant glitch slam text
  const d = o.delay || 0;
  gtext(str, CX, y, size, t - d, Object.assign({ scale: lerp(1.5, 1, E.out(seg(t, d, d + .22))), alpha: E.out(seg(t, d, d + .1)), maxW: 960, blur: 50 }, o));
}
const REDG = 'rgba(255,59,59,.9)';
function gridDots(cx, cy, cols, rows, gap, r, fn) {
  const base = ctx.globalAlpha; ctx.save(); const x0 = cx - (cols - 1) * gap / 2, y0 = cy - (rows - 1) * gap / 2;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const q = fn(i, j, j * cols + i); if (!q) continue; const a = Array.isArray(q) ? q[0] : q; if (a <= .01) continue;
    const red = Array.isArray(q) && q[1]; ctx.globalAlpha = base * a; ctx.fillStyle = red ? RED : '#fff'; glow(a > .6 ? 10 : 0, red ? REDG : 'rgba(255,255,255,.8)');
    ctx.beginPath(); ctx.arc(x0 + i * gap, y0 + j * gap, r, 0, 7); ctx.fill();
  }
  ctx.restore();
}
function clockF(x, y, r, ang, alpha = 1, col = '#fff') {
  ctx.save(); ctx.globalAlpha *= alpha; glow(22, col === RED ? REDG : undefined); ctx.strokeStyle = col; ctx.lineWidth = r * .07;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * .86, y + Math.sin(a) * r * .86); ctx.lineTo(x + Math.cos(a) * r * .96, y + Math.sin(a) * r * .96); ctx.stroke(); }
  ctx.lineCap = 'round'; ctx.lineWidth = r * .08;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ang - Math.PI / 2) * r * .72, y + Math.sin(ang - Math.PI / 2) * r * .72); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ang / 12 - Math.PI / 2) * r * .45, y + Math.sin(ang / 12 - Math.PI / 2) * r * .45); ctx.stroke();
  ctx.restore();
}
function moonF(x, y, r, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha; glow(40);
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(x + r * .42, y - r * .12, r * .86, 0, 7); ctx.clip('evenodd');
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore();
}
function check(x, y, s, p, alpha = 1, col = '#fff') {
  ctx.save(); ctx.globalAlpha *= alpha; glow(24, col === RED ? REDG : undefined); ctx.strokeStyle = col; ctx.lineWidth = s * .16; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const pts = [[x - s * .5, y], [x - s * .12, y + s * .4], [x + s * .55, y - s * .4]]; const L1 = .4, a = Math.min(1, p / L1), b = clamp((p - L1) / (1 - L1));
  ctx.beginPath(); ctx.moveTo(...pts[0]); ctx.lineTo(lerp(pts[0][0], pts[1][0], a), lerp(pts[0][1], pts[1][1], a)); if (b > 0) ctx.lineTo(lerp(pts[1][0], pts[2][0], b), lerp(pts[1][1], pts[2][1], b)); ctx.stroke(); ctx.restore();
}
function cross(x, y, s, p, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha; glow(24, REDG); ctx.strokeStyle = RED; ctx.lineWidth = s * .16; ctx.lineCap = 'round';
  const a = Math.min(1, p * 2), b = clamp(p * 2 - 1);
  ctx.beginPath(); ctx.moveTo(x - s / 2, y - s / 2); ctx.lineTo(lerp(x - s / 2, x + s / 2, a), lerp(y - s / 2, y + s / 2, a)); ctx.stroke();
  if (b > 0) { ctx.beginPath(); ctx.moveTo(x + s / 2, y - s / 2); ctx.lineTo(lerp(x + s / 2, x - s / 2, b), lerp(y - s / 2, y + s / 2, b)); ctx.stroke(); }
  ctx.restore();
}
function rbox(x, y, w, h, alpha = 1, o = {}) {
  ctx.save(); ctx.globalAlpha *= alpha; glow(o.blur ?? 16); ctx.strokeStyle = o.color ?? '#fff'; ctx.lineWidth = o.lw ?? 4; ctx.fillStyle = o.fill ?? 'rgba(0,0,0,.5)';
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, o.r ?? 24); ctx.fill(); ctx.stroke(); ctx.restore();
}
function strike(x, y, w, p, alpha = 1) { line(x - w / 2, y, x - w / 2 + w * p, y, { color: RED, lw: 10, blur: 22, alpha }); }
function zzz(x, y, t, alpha = 1) { for (let i = 0; i < 3; i++) { const k = (t * .5 + i / 3) % 1; text('Z', x + k * 70 + i * 14, y - k * 150, 40 + i * 14, { alpha: alpha * Math.sin(k * Math.PI), ls: 0 }); } }
function lying(x, y, s, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha; glow(22); ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(x - s * .52, y - s * .2, s * .17, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.roundRect(x - s * .3, y - s * .34, s * .85, s * .3, [s * .12, s * .06, s * .06, s * .12]); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 4; glow(8); ctx.beginPath(); ctx.roundRect(x - s * .75, y - s * .02, s * 1.6, s * .1, 10); ctx.stroke(); ctx.restore();
}
function retain2(t) {
  const a = F(t, 0, .3);
  for (let i = 0; i < 3; i++) { const k = (t * .8 + i / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - k) * .45 * a; glow(20); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(CX, 780, 120 + k * 330, 0, 7); ctx.stroke(); ctx.restore(); }
  ctx.save(); ctx.translate(0, 0); eye(CX, 780, 160, .15 + .85 * E.back(seg(t, 0, .5)), a); ctx.restore();
  pill('NE PARS PAS', CX, 1130, seg(t, .3, .55), 50);
  headline('LA SUITE EST POUR TOI.', 1245, 58, t, { delay: .6 });
  flash(t, 0, .12, .3);
}
function fadeRow(t, n, x0, gap, y, s, starts, dur = .5, labels) { // persons that vanish one by one
  for (let i = 0; i < n; i++) {
    const vis = F(t, .2 + i * .1, .5 + i * .1) * (1 - seg(t, starts[i], starts[i] + dur));
    person(x0 + i * gap, y, s, { alpha: vis, label: labels && labels[i] });
  }
}
const S3 = {};

// =============== V10 : LE DERNIER ===============
S3.v10 = [
  (t, d) => { // 0 hook
    hookIn(t);
    G('LA DERNIÈRE FOIS', 470, 112, t); G('QUE TU L\'AS SERRÉ', 610, 74, t, { delay: .12 }); G('DANS TES BRAS.', 700, 74, t, { delay: .2, color: RED, glowColor: REDG });
    const k = E.io(seg(t, .3, 1.7)); const fade = 1 - seg(t, 2.8, 4.0);
    person(CX - 90, 1330, 400, { alpha: 1 }); person(CX + lerp(520, 150, k), 1330, 340, { alpha: fade });
    if (t > 1.7) heart(CX, 1000, 70 * E.back(seg(t, 1.7, 2.1)) * (1 + .08 * Math.sin(t * 9)), fade);
    if (t > 4.0) text('TU NE SAVAIS PAS.', CX, 880, 62, { alpha: F(t, 4.0, 4.4), color: RED, glowColor: REDG });
  },
  (t, d) => { // 1 pas de musique
    headline(['PAS DE MUSIQUE.', 'PAS DE RALENTI.'], 430, 84, t);
    const p = seg(t, .5, d - .3); line(CX - 400, 1150, CX + 400, 1150, { alpha: .4, lw: 6 });
    line(CX - 400, 1150, CX - 400 + 800 * p, 1150, { lw: 8 });
    ctx.save(); glow(22); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(CX - 400 + 800 * p, 1100); ctx.lineTo(CX - 400 + 800 * p, 1200); ctx.lineWidth = 8; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore();
    person(CX - 400 + 800 * p, 1060, 170);
    text('00:00:0' + Math.min(9, Math.floor(t * 2)), CX, 1300, 50, { weight: 800, ls: 6, alpha: .7 });
  },
  (t, d) => { // 2 journée normale
    headline('UNE JOURNÉE NORMALE.', 440, 78, t);
    const p = seg(t, .3, d - .9); ring(CX, 1000, 250, p, { lw: 20 });
    clockF(CX, 1000, 150, t * 2.4, 1);
    if (t > d - .9) { const k = seg(t, d - .9, d - .5); ring(CX, 1000, 250, 1, { color: RED, lw: 20, alpha: k }); text('LA DERNIÈRE.', CX, 1310, 84, { color: RED, glowColor: REDG, alpha: k }); flash(t, d - .9, .2, .4); }
  },
  retain,
  (t, d) => { // 4 enfant
    headline(['LA DERNIÈRE FOIS', 'QUE TU AS JOUÉ DEHORS.'], 430, 66, t);
    const x = CX - 100 + Math.sin(t * 3) * 30; const fade = 1 - seg(t, 2.8, 4.2);
    person(x, 1290, 260, { alpha: fade });
    ctx.save(); ctx.globalAlpha *= fade; glow(20); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x + 190, 1290 - Math.abs(Math.sin(t * 4)) * 150 - 40, 40, 0, 7); ctx.stroke(); ctx.restore();
    pill('TU NE T\'EN SOUVIENS MÊME PAS', CX, 1000, F(t, 3.1, 3.5), 34);
  },
  (t, d) => { // 5 maman / ami
    headline('LA DERNIÈRE FOIS…', 430, 78, t);
    fadeRow(t, 2, CX - 220, 440, 1290, 330, [3.2, 4.6], .6, ['MAMAN', 'TON MEILLEUR AMI']);
    bubble(CX - 220, 900, 250, 80, 'ALLEZ, VIENS', F(t, 1, 1.4) * (1 - seg(t, 3.2, 3.8)), { size: 32 });
    bubble(CX + 220, 900, 250, 80, 'ON JOUE ?', F(t, 2.4, 2.8) * (1 - seg(t, 4.6, 5.2)), { size: 32 });
  },
  (t, d) => { // 6 tout ça est arrivé
    headline(['PERSONNE N\'A DIT :'], 430, 70, t);
    gtext('C\'ÉTAIT LA DERNIÈRE.', CX, 640, 84, t - 1.2, { alpha: F(t, 1.2, 1.4), color: RED, glowColor: REDG, maxW: 960 });
    fadeRow(t, 5, CX - 360, 180, 1250, 200, [1.8, 2.6, 3.4, 4.2, 5.0], .5);
  },
  (t, d) => { // 7 ce soir
    G('CE SOIR.', 700, 190, t);
    clockF(CX, 1150, 190, t * 3, F(t, .3, .6));
  },
  (t, d) => { // 8 appel ignoré
    headline(['CET APPEL IGNORÉ.', 'CE DÎNER ANNULÉ.'], 400, 74, t);
    phone(CX, 1080, 380, 640, { blur: 20 });
    text('MAMAN', CX, 930, 56, { alpha: F(t, .3, .6) }); text('APPEL MANQUÉ', CX, 1010, 34, { weight: 800, color: RED, glowColor: REDG, alpha: F(t, .6, .9) * (.5 + .5 * Math.sin(t * 8)), ls: 4 });
    bubble(CX, 1160, 300, 80, '« À BIENTÔT »', F(t, 3.2, 3.6), { size: 36 });
    cross(CX, 1160, 120, seg(t, 4.2, 4.6), 1);
  },
  retain2,
  (t, d) => { // 10 dernier jour
    headline(['UN DERNIER JOUR', 'AVEC CEUX QUE TU AIMES.'], 400, 64, t);
    const lit = Math.floor(t * 6) % 28;
    gridDots(CX, 1050, 7, 4, 120, 22, (i, j, n) => { const a = F(t, n * .02, n * .02 + .3); return n === 17 + Math.min(0, 0) ? [a * (.4 + .6 * Math.abs(Math.sin(t * 5))), true] : a * .7; });
    text('LEQUEL ?', CX, 1330, 76, { color: RED, glowColor: REDG, alpha: F(t, 2.6, 3.0) });
  },
  (t, d) => { // 11 plus tard
    headline('« ON FAIT ÇA PLUS TARD. »', 430, 70, t);
    person(CX, 1330, 330);
    bubble(CX, 860, 520, 120, '« PLUS TARD »', F(t, .5, .9), { size: 52 });
    hourglass(CX + 310, 1110, 100, (t * .3) % 1, F(t, 1, 1.4));
  },
  (t, d) => { // 12 plus tard jamais
    headline(['DES PLUS TARD', 'QUI N\'ARRIVENT JAMAIS.'], 430, 74, t, { colors: ['#fff', RED] });
    const p = seg(t, .3, d - .4);
    hourglass(CX, 1020, 230, p);
    if (t > d - .6) flash(t, d - .6, .2, .5);
  },
  (t, d) => { // 13 regarde-les
    headline('REGARDE-LES. VRAIMENT.', 430, 74, t);
    eye(CX, 760, 150, .2 + .8 * E.back(seg(t, 0, .5)), 1);
    for (let i = 0; i < 3; i++) person(CX - 300 + i * 300, 1230, 300, { alpha: F(t, .6 + i * .35, 1.0 + i * .35), label: ['PAPA', 'MAMAN', 'TON AMI'][i] });
  },
  (t, d) => { // 14 serre-les
    G('SERRE-LES', 640, 130, t); G('PLUS FORT.', 790, 130, t, { delay: .15, color: RED, glowColor: REDG });
    const k = E.io(seg(t, .3, 1.2)); person(CX - lerp(260, 70, k), 1330, 380); person(CX + lerp(260, 70, k), 1330, 380);
    if (k > .95) heart(CX, 1080, 90 * (1 + .1 * Math.sin(t * 10)), 1, RED);
  },
  (t, d) => { // 15 outro
    gtext('PEUT-ÊTRE', CX, 560, 120, t, { scale: lerp(1.4, 1, E.out(seg(t, 0, .2))), alpha: F(t, 0, .15) });
    gtext('LA DERNIÈRE.', CX, 700, 130, t - .2, { color: RED, glowColor: REDG, alpha: F(t, .5, .7), maxW: 960 });
    person(CX - 80, 1330, 400); person(CX + 100, 1330, 360);
    heart(CX, 1010, 90 * (1 + .12 * Math.sin(t * 6)), F(t, 1, 1.4), RED);
    const fo = seg(t, d - .6, d); if (fo > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  },
];

// =============== V11 : CE MARDI ===============
S3.v11 = [
  (t, d) => { // 0 hook
    hookIn(t);
    G('DANS 10 ANS,', 460, 100, t); G('TU AURAS TOUT', 600, 100, t, { delay: .12 }); G('OUBLIÉ.', 750, 150, t, { delay: .22, color: RED, glowColor: REDG });
    gridDots(CX, 1130, 20, 8, 46, 9, (i, j, n) => { const f = seg(t, 1.2 + (n * 7 % 160) * .015, 1.5 + (n * 7 % 160) * .015); return .9 * F(t, 0, .4) * (1 - f) + (f > 0 && f < .5 ? .5 : 0) * 0; });
    text('CHAQUE POINT : UN JOUR', CX, 1330, 34, { weight: 800, ls: 4, alpha: .6 * F(t, .4, .8) });
  },
  (t, d) => { // 1 c'est ça ta vie
    headline(['POURTANT,', 'C\'EST EXACTEMENT ÇA.'], 430, 78, t);
    gridDots(CX, 1090, 14, 6, 62, 12, (i, j, n) => [.45, false]);
    const k = F(t, .8, 1.2); gridDots(CX, 1090, 14, 6, 62, 12, (i, j, n) => n === 36 ? [k, false] : 0);
    ring(CX + (36 % 14 - 6.5) * 62, 1090 + (Math.floor(36 / 14) - 2.5) * 62, 30, 1, { alpha: k, lw: 6 });
    text('AUJOURD\'HUI', CX, 1320, 54, { alpha: F(t, 1.2, 1.6) });
  },
  (t, d) => { // 2 mardis
    G('LES MARDIS.', 560, 150, t);
    rbox(CX, 1100, 560, 560, 1); ctx.save(); ctx.fillStyle = '#fff'; glow(16); ctx.beginPath(); ctx.roundRect(CX - 280, 820, 560, 110, [24, 24, 0, 0]); ctx.fill(); ctx.restore();
    text('MARDI', CX, 878, 64, { color: '#000', glow: false });
    text('14', CX, 1090, 260, { alpha: F(t, .4, .8) }); text('PAS DE VACANCES. PAS DE FÊTE.', CX, 1330, 28, { weight: 800, ls: 3, alpha: .7 * F(t, 1, 1.5) });
  },
  retain,
  (t, d) => { // 4 28000
    const v = lerp(0, 28000, E.out(seg(t, 0, 2.2)));
    text(fmtK(v), CX, 560, 200, { alpha: F(t, 0, .2) }); text('JOURS', CX, 700, 80, { color: RED, glowColor: REDG, alpha: F(t, .6, .9) });
    headline('ET ILS SE RESSEMBLENT TOUS.', 860, 54, t, { delay: 2.4 });
    gridDots(CX, 1250, 22, 6, 40, 8, (i, j, n) => .75 * F(t, 2.4 + n * .01, 2.8 + n * .01));
  },
  (t, d) => { // 5 reveil trajet ecran
    headline('TOUS LES JOURS.', 400, 90, t, { delay: 3.3 });
    const rows = ['LE MÊME RÉVEIL.', 'LE MÊME TRAJET.', 'LE MÊME ÉCRAN.'];
    rows.forEach((str, i) => {
      const t0 = .2 + i * 1.0, a = F(t, t0, t0 + .3), y = 680 + i * 250;
      if (i === 0) clockF(CX - 290, y, 90, t * 4, a);
      if (i === 1) { for (let k = 0; k < 3; k++) line(CX - 360 + k * 48, y, CX - 335 + k * 48, y, { lw: 10, alpha: a }); arrow(CX - 360, y, CX - 200, y, { alpha: a, lw: 6 }); }
      if (i === 2) phone(CX - 290, y, 100, 170, { alpha: a, lit: .4 + .3 * Math.sin(t * 8) });
      text(str, CX - 110, y, 58, { align: 'left', alpha: a, maxW: 560 });
    });
  },
  (t, d) => { // 6 vie qui passe en silence
    headline(['TA VIE PASSE', 'EN SILENCE.'], 430, 90, t);
    const x = lerp(CX - 380, CX + 380, seg(t, .5, d)); person(CX, 1250, 330, { alpha: .9 });
    ctx.save(); ctx.globalAlpha = .55; line(CX - 420, 1280, CX + 420, 1280, { alpha: .5 }); ctx.restore();
    for (let i = 0; i < 6; i++) { const k = (t * .35 + i / 6) % 1; text('·', CX - 420 + k * 840, 760 + Math.sin(i) * 50, 90, { alpha: .35 * Math.sin(k * Math.PI) }); }
  },
  (t, d) => { // 7 week-end vacances
    headline('TU ATTENDS…', 430, 90, t);
    const items = ['LE WEEK-END', 'LES VACANCES', 'LE BON MOMENT'];
    items.forEach((s, i) => { const a = F(t, .5 + i * 1.0, .8 + i * 1.0); pill(s, CX, 760 + i * 150, a, 50); });
    ring(CX, 1330, 110, seg(t, 3.0, d), { lw: 14, alpha: F(t, 3, 3.3) }); text('…', CX, 1330, 120, { alpha: F(t, 3, 3.3) });
  },
  (t, d) => { // 8 5 jours vendus
    headline(['5 JOURS VENDUS', 'POUR EN VIVRE 2.'], 430, 82, t, { colors: ['#fff', RED] });
    for (let i = 0; i < 7; i++) {
      const x = CX - 3 * 135 + i * 135, a = F(t, .6 + i * .18, .9 + i * .18), work = i < 5;
      rbox(x, 1120, 112, 220, a, { color: work ? '#777' : '#fff', fill: work ? 'rgba(80,80,80,.35)' : 'rgba(255,255,255,.9)', lw: 4, blur: work ? 4 : 24 });
      if (work) cross(x, 1120, 70, seg(t, 2.0 + i * .12, 2.3 + i * .12), 1);
    }
    text('LUN → VEN', CX - 270, 1290, 30, { weight: 800, alpha: .6 }); text('WE', CX + 405, 1290, 30, { weight: 800, alpha: .8 });
  },
  retain2,
  (t, d) => { // 10 habitues
    headline('ET LE PIRE…', 430, 90, t); G('TU T\'Y HABITUES.', 600, 84, t, { delay: .5, color: RED, glowColor: REDG });
    person(CX, 1250, 300, { alpha: 1 - .6 * seg(t, 0, d) });
  },
  (t, d) => { // 11 rien ne change
    headline(['PAS TROP DE TRAVAIL.', 'RIEN NE CHANGE.'], 430, 74, t, { colors: ['#fff', RED] });
    person(CX, 1230, 300);
    for (let i = 0; i < 2; i++) { ctx.save(); glow(14); ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); const r = 260 + i * 30, a0 = t * 2 + i * 3.14; ctx.arc(CX, 1050, r, a0, a0 + 1.9); ctx.stroke(); ctx.restore(); }
  },
  (t, d) => { // 12 une seule chose
    headline('CHANGE UNE SEULE CHOSE.', 430, 70, t);
    text('1', CX, 900, 460, { alpha: F(t, .3, .7), scale: 1 + .06 * Math.sin(t * 5) });
    arrow(CX - 300, 1330, CX + 300, 1330, { alpha: .4 }); arrow(CX, 1330, CX + 250, 1180, { alpha: F(t, 1.5, 2.0), lw: 8 });
  },
  (t, d) => { // 13 chemin, appel, risque
        ['UN CHEMIN DIFFÉRENT', 'UN APPEL', 'UN RISQUE MINUSCULE'].forEach((s, i) => pill(s, CX, 780 + i * 160, F(t, .3 + i * 1.2, .6 + i * 1.2), 46));
    line(CX - 300, 1400, CX, 1330, {}); line(CX, 1330, CX + 300, 1260, { alpha: F(t, 3.6, 4.0) });
  },
  (t, d) => { // 14 souvenir
    G('DANS 10 ANS,', 480, 100, t); G('TU T\'EN SOUVIENDRAS.', 620, 74, t, { delay: .5 });
    gridDots(CX, 1150, 18, 6, 50, 9, (i, j, n) => n === 50 ? 0 : .35);
    star(CX + (50 % 18 - 8.5) * 50, 1150 + (Math.floor(50 / 18) - 2.5) * 50, 20 + 28 * E.back(seg(t, 1.0, 1.6)), F(t, 1, 1.3), t);
    ring(CX + (50 % 18 - 8.5) * 50, 1150 + (Math.floor(50 / 18) - 2.5) * 50, 62, seg(t, 1.2, 2.2), { lw: 5 });
  },
  (t, d) => { // 15 outro
    G('C\'EST LUI,', 600, 110, t); G('TA VIE.', 760, 160, t, { delay: .2, color: RED, glowColor: REDG });
    star(CX, 1200, 130 * (1 + .06 * Math.sin(t * 5)), F(t, .6, 1.0), t * .5);
    const fo = seg(t, d - .6, d); if (fo > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  },
];

// =============== V12 : ELLE DORT BIEN ===============
S3.v12 = [
  (t, d) => { // 0 hook
    hookIn(t);
    G('ELLE DORT', 470, 150, t); G('TRÈS BIEN.', 640, 150, t, { delay: .15, color: RED, glowColor: REDG });
    moonF(CX + 300, 980, 110, F(t, .5, .9)); lying(CX - 120, 1300, 340, F(t, .5, .9)); zzz(CX + 60, 1180, t, F(t, 1, 1.4));
        text('PENDANT QUE TOI…', CX, 840, 60, { alpha: F(t, 2.6, 3.0) });
  },
  (t, d) => { // 1 toi tu rejoues
    headline(['TOI, TU REJOUES', 'LA SCÈNE.'], 430, 80, t);
    person(CX, 1330, 330); eye(CX, 930, 110, 1, F(t, .3, .6));
    ctx.save(); glow(14); ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.lineCap = 'round'; const a0 = t * 4; ctx.beginPath(); ctx.arc(CX, 1020, 330, a0, a0 + 4.6); ctx.stroke();
    const ea = a0 + 4.6; ctx.beginPath(); ctx.moveTo(CX + Math.cos(ea) * 330, 1020 + Math.sin(ea) * 330); ctx.lineTo(CX + Math.cos(ea - .12) * 360, 1020 + Math.sin(ea - .12) * 360); ctx.stroke(); ctx.restore();
    counter(Math.floor(lerp(1, 1000, E.out(seg(t, 1.5, 4.5)))), CX, 740, 80, { fmt: v => v + ' FOIS', color: RED, glowColor: REDG });
  },
  (t, d) => { // 2 elle a oublié
    headline('ELLE, ELLE A OUBLIÉ.', 430, 74, t, { delay: 2.2 });
    bubble(CX - 250, 800, 400, 280, '', F(t, .2, .5)); text('CE QUE', CX - 250, 740, 36, { weight: 800, alpha: F(t, .5, .9) }); text('J\'AURAIS DÛ', CX - 250, 800, 36, { weight: 800, alpha: F(t, .7, 1.1) }); text('DIRE…', CX - 250, 860, 36, { weight: 800, alpha: F(t, .9, 1.3) });
    person(CX - 250, 1330, 300, { alpha: F(t, 0, .4) }); person(CX + 250, 1330, 300, { alpha: .4 * F(t, 1.4, 1.8) });
    text('?', CX + 250, 880, 200, { alpha: .35 * F(t, 2.2, 2.6) });
  },
  retain,
  (t, d) => { // 4 poison
    headline(['LA RANCUNE,', 'C\'EST BOIRE DU POISON…'], 400, 70, t, { colors: ['#fff', RED] });
    ctx.save(); glow(18); ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(CX - 180, 900); ctx.lineTo(CX + 180, 900); ctx.lineTo(CX + 110, 1250); ctx.lineTo(CX - 110, 1250); ctx.closePath(); ctx.stroke();
    const lv = 1 - .75 * seg(t, 1, 4); ctx.fillStyle = RED; glow(20, REDG); ctx.beginPath(); const yTop = lerp(1250, 900, lv); ctx.moveTo(CX - lerp(110, 180, lv), yTop + 0); ctx.lineTo(CX + lerp(110, 180, lv), yTop); ctx.lineTo(CX + 110, 1250); ctx.lineTo(CX - 110, 1250); ctx.closePath(); ctx.fill(); ctx.restore();
    person(CX + 330, 1300, 230, { alpha: F(t, 2, 2.5) });
    text('…EN ATTENDANT QUE L\'AUTRE MEURE.', CX, 1340, 34, { weight: 800, alpha: F(t, 3, 3.5), ls: 3, maxW: 960 });
  },
  (t, d) => { // 5 minute
    headline(['CHAQUE MINUTE', 'DANS TA TÊTE…'], 430, 80, t);
    clockF(CX, 1050, 220, t * 10, 1);
    ring(CX, 1050, 270, 1 - seg(t, .5, d), { color: RED, lw: 14 });
    pill('ELLE TE LA PREND GRATUITEMENT', CX, 1370, F(t, 2.4, 2.8), 34);
  },
  (t, d) => { // 6 1 fois vs tous les jours
    headline(['ELLE T\'A BLESSÉ 1 FOIS.', 'TOI : TOUS LES JOURS.'], 420, 66, t, { colors: ['#fff', RED] });
    text('1', CX - 250, 1050, 300, { alpha: F(t, .3, .7) });
    const n = Math.floor(lerp(0, 365, E.out(seg(t, 1.0, 3.2)))); text(String(n), CX + 220, 1050, 220, { color: RED, glowColor: REDG, alpha: F(t, 1, 1.3) });
    text('FOIS', CX - 250, 1230, 44, { weight: 800 }); text('PAR AN', CX + 220, 1230, 44, { weight: 800 });
  },
  (t, d) => { // 7 pardonner = raison
    headline(['« PARDONNER,', 'C\'EST LUI DONNER RAISON. »'], 430, 62, t);
    person(CX - 260, 1300, 300); person(CX + 260, 1300, 300);
    bubble(CX + 260, 940, 280, 90, 'J\'AVAIS RAISON', F(t, 1, 1.4), { size: 30 });
    text('?', CX - 260, 940, 180, { alpha: F(t, 1.6, 2.0) });
  },
  (t, d) => { // 8 reprendre tes nuits
    headline(['PARDONNER,', 'C\'EST REPRENDRE TES NUITS.'], 430, 62, t);
    const k = E.io(seg(t, .6, 2.0)); moonF(lerp(CX + 280, CX - 280, k), 960 - Math.sin(k * Math.PI) * 140, 110, 1);
    person(CX + 280, 1330, 280, { alpha: .45 }); lying(CX - 280, 1330, 280, F(t, 1.8, 2.3));
    zzz(CX - 230, 1180, t, F(t, 2.2, 2.6));
  },
  retain2,
  (t, d) => { // 10 pas besoin de lui parler
    headline(['PAS BESOIN DE', 'LUI PARLER.'], 430, 84, t);
    phone(CX, 950, 330, 560, { blur: 20, alpha: .9 }); cross(CX, 950, 280, seg(t, .9, 1.6), 1);
    text('NI DE LA REVOIR.', CX, 1320, 52, { alpha: F(t, 2.0, 2.4) });
  },
  (t, d) => { // 11 pas besoin d'oublier
    headline('PAS BESOIN D\'OUBLIER.', 430, 78, t);
    bubble(CX, 920, 420, 120, '(le souvenir reste)', F(t, .4, .8), { size: 34 });
    check(CX, 1230, 220, seg(t, 1.0, 1.6), 1);
  },
  (t, d) => { // 12 pose ce poids
    headline('POSE CE POIDS.', 430, 96, t);
    const drop = E.in(seg(t, 2.4, 3.0)); const y = lerp(1000, 1450, drop);
    person(CX, 1330, 340, { alpha: 1 });
    ctx.save(); ctx.globalAlpha *= 1 - seg(t, 3.0, 3.4); glow(20); rbox(CX, y, 360, 190, 1, { r: 16, fill: 'rgba(60,60,60,.85)' }); text('RANCUNE', CX, y, 52, { color: RED, glowColor: REDG }); ctx.restore();
    text('LÀ. MAINTENANT.', CX, 700, 60, { alpha: F(t, 3.2, 3.6) });
  },
  (t, d) => { // 13 respire
    G('RESPIRE.', 560, 170, t);
    const b = .5 + .5 * Math.sin(t * 2.2 - 1.2); ctx.save(); ctx.globalAlpha *= .5; glow(30); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(CX, 1050, 150 + b * 90, 0, 7); ctx.stroke(); ctx.restore();
    person(CX, 1200, 230);
    text(Math.sin(t * 2.2 - 1.2) > Math.sin(t * 2.2 - 1.2 - .1) ? 'INSPIRE' : 'EXPIRE', CX, 800, 50, { weight: 800, ls: 8, alpha: .7 });
  },
  (t, d) => { // 14 sauf celui
    headline(['SAUF CELUI QUE', 'TOI, TU LUI LAISSES.'], 430, 66, t, { colors: ['#fff', RED] });
    person(CX - 320, 1330, 300); person(CX + 320, 1330, 300);
    const br = seg(t, 2.2, 2.6);
    line(CX - 200, 1120, CX - 20 - br * 20, 1120, { lw: 8 }); line(CX + 200, 1120, CX + 20 + br * 20, 1120, { lw: 8, alpha: 1 });
    if (br === 0) line(CX - 20, 1120, CX + 20, 1120, { lw: 8 });
    else { line(CX - 20 - br * 20, 1120, CX - 20 - br * 20 + 30 * br, 1120 + 20 * br, { color: RED, lw: 6 }); }
    flash(t, 2.2, .15, .3);
  },
  (t, d) => { // 15 outro
    G('DORS BIEN,', 560, 120, t); G('TOI AUSSI.', 710, 150, t, { delay: .25, color: RED, glowColor: REDG });
    moonF(CX + 280, 1020, 110, F(t, .5, .9)); lying(CX - 100, 1300, 340, F(t, .5, .9)); zzz(CX + 80, 1180, t, F(t, 1, 1.4));
    for (let i = 0; i < 6; i++) star(CX - 300 + i * 120, 900 + (i % 2) * 110, 9, .4 + .4 * Math.sin(t * 3 + i), 0);
    const fo = seg(t, d - .6, d); if (fo > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  },
];

// =============== V13 : PLUS TARD ===============
S3.v13 = [
  (t, d) => { // 0 hook
    hookIn(t);
    G('TU TE MENS.', 500, 190, t, { color: '#fff' }); G('DEPUIS DES ANNÉES.', 690, 82, t, { delay: .2, color: RED, glowColor: REDG });
    mask(CX, 1150, 240, F(t, .4, .8), 0);
    text('ET TU LE SAIS.', CX, 1480, 64, { alpha: F(t, 2.2, 2.6) });
  },
  (t, d) => { // 1 un jour
    headline('« UN JOUR, JE LE FERAI. »', 430, 68, t);
    rbox(CX, 1100, 520, 540); ctx.save(); ctx.fillStyle = '#fff'; glow(14); ctx.beginPath(); ctx.roundRect(CX - 260, 830, 520, 90, [24, 24, 0, 0]); ctx.fill(); ctx.restore();
    text('UN JOUR', CX, 876, 54, { color: '#000', glow: false });
    const day = 1 + Math.floor(t * 9) % 31; text(String(day), CX, 1100, 250);
  },
  (t, d) => { // 2 aucun calendrier
    headline(['CE JOUR N\'EST DANS', 'AUCUN CALENDRIER.'], 420, 68, t, { colors: ['#fff', RED] });
    const cur = Math.floor(t * 12) % 35;
    gridDots(CX, 1100, 7, 5, 120, 24, (i, j, n) => n === cur ? [1, false] : .35);
    text('?', CX, 1100, 360, { alpha: .22 * F(t, 1.2, 1.6), color: RED, glowColor: REDG });
  },
  retain,
  (t, d) => { // 4 liste
    ['CE PROJET.', 'CETTE PERSONNE.', 'CE VOYAGE.', 'CE CHANGEMENT.'].forEach((s, i) => { const a = F(t, .2 + i * 1.0, .5 + i * 1.0) * (1 - .55 * seg(t, 4.6, 5.4)); text(s, CX, 560 + i * 190, 82, { alpha: a, scale: lerp(1.25, 1, E.out(seg(t, .2 + i * 1.0, .5 + i * 1.0))), maxW: 960 }); });
    text('…', CX, 1250, 140, { alpha: F(t, 4.6, 5.0) });
  },
  (t, d) => { // 5 année prochaine
    headline('« L\'ANNÉE PROCHAINE. »', 430, 74, t);
    const yr = 1 + Math.floor(t * 1.4); text('ANNÉE ' + Math.min(yr, 9), CX, 1000, 130, { color: '#fff' });
    ring(CX, 1000, 320, (t * 1.4) % 1, { lw: 14 });
    pill('RIEN N\'A CHANGÉ', CX, 1330, F(t, 1.8, 2.2), 44);
  },
  (t, d) => { // 6 n'essaie plus
    headline(['TU DEVIENS', 'QUELQU\'UN QUI', 'N\'ESSAIE PLUS.'], 400, 70, t);
    const a = 1 - .75 * seg(t, .5, d); person(CX, 1330, 340 - 60 * seg(t, .5, d), { alpha: a, color: '#ccc' });
    text('ESSAIS : 0', CX, 780, 60, { alpha: F(t, 2.2, 2.6), color: RED, glowColor: REDG });
  },
  (t, d) => { // 7 la peur
    headline('CE N\'EST PAS LE TEMPS.', 430, 70, t, { end: 1.5 });
    G('C\'EST LA PEUR.', 640, 120, t, { delay: 1.5, color: RED, glowColor: REDG });
    const sh = Math.sin(t * 60) * 5 * F(t, 1.5, 2); person(CX + sh, 1300, 340); if (t > 1.5) for (let i = 0; i < 6; i++) { const a = i * 1.05 + t; line(CX + Math.cos(a) * 210, 1050 + Math.sin(a) * 100, CX + Math.cos(a) * 250, 1050 + Math.sin(a) * 120, { alpha: .6, lw: 5 }); }
  },
  (t, d) => { // 8 ne jamais essayer
    headline(['TU CHOISIS DE', 'NE JAMAIS ESSAYER.'], 430, 74, t, { colors: ['#fff', RED] });
    lock(CX + 220, 1130, 190, 0, 1); person(CX - 260, 1330, 330);
    arrow(CX - 130, 1140, CX + 40, 1140, { alpha: F(t, .8, 1.2) }); cross(CX + 220, 1130, 130, seg(t, 2.2, 2.7), 1);
  },
  retain2,
  (t, d) => { // 10 regrets
    headline(['À LA FIN, ON REGRETTE', 'CE QU\'ON N\'A PAS OSÉ.'], 400, 58, t);
    const h1 = 90 * F(t, .5, 1.5), h2 = 520 * E.out(seg(t, 1.5, 3.8));
    rbox(CX - 200, 1260 - h1 / 2, 190, h1, 1, { fill: 'rgba(120,120,120,.5)', color: '#777', blur: 4 }); rbox(CX + 200, 1260 - h2 / 2, 190, Math.max(1, h2), 1, { fill: 'rgba(255,255,255,.9)', blur: 24 });
    text('RATÉ', CX - 200, 1315, 36, { weight: 800, alpha: .6 }); text('PAS OSÉ', CX + 200, 1315, 36, { weight: 800 });
  },
  (t, d) => { // 11 pas ce qui a raté
    G('PAS CE QUI', 640, 110, t); G('A RATÉ.', 790, 150, t, { delay: .15 });
    strike(CX, 790, 460, F(t, .8, 1.2), 1);
  },
  (t, d) => { // 12 alors voilà
    G('ALORS,', 560, 130, t); G('VOILÀ.', 720, 150, t, { delay: .2, color: RED, glowColor: REDG });
    arrow(CX, 900, CX, 1180, { lw: 12, alpha: F(t, .8, 1.2), head: 50 });
  },
  (t, d) => { // 13 écris-le
    headline('ÉCRIS-LE.', 360, 100, t);
    phone(CX, 900, 520, 900, { blur: 22 });
    msg(CX, 660, 400, 80, 'MES NOTES', false, F(t, .3, .6));
    inputBar(CX, 1150, 440, typed('Ce que je repousse…', t, .8, 14), t);
  },
  (t, d) => { // 14 une minute
    headline('LA PREMIÈRE MINUTE.', 400, 72, t);
    const p = seg(t, .6, d - .2); ring(CX, 940, 270, p, { lw: 22 });
    const sec = Math.max(0, 60 - Math.floor(p * 60)); text('00:' + String(sec).padStart(2, '0'), CX, 940, 150);
    text('MAINTENANT.', CX, 1290, 76, { color: RED, glowColor: REDG, alpha: F(t, 1.6, 2.0) });
  },
  (t, d) => { // 15 outro
    G('CE SOIR,', 520, 130, t); G('TU AURAS COMMENCÉ.', 680, 86, t, { delay: .25, maxW: 960 });
    check(CX, 1040, 220, seg(t, 1.0, 1.7), F(t, 1, 1.2)); ring(CX, 1040, 260, seg(t, .8, 2.2), { lw: 12 });
    const fo = seg(t, d - .7, d); if (fo > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  },
];
Object.assign(window.SCENES, S3);
