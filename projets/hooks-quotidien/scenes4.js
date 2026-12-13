// Series 4: comment-driven videos (v14..v17), each ends with a "S'ABONNER" outro. Needs scenes.js/scenes2.js/scenes3.js primitives.
function bell(x, y, s, ang = 0, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y - s * .5); ctx.rotate(ang); ctx.translate(0, s * .5); glow(24); ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.moveTo(-s * .55, s * .35); ctx.quadraticCurveTo(-s * .5, -s * .1, -s * .3, -s * .35); ctx.quadraticCurveTo(0, -s * .75, s * .3, -s * .35); ctx.quadraticCurveTo(s * .5, -s * .1, s * .55, s * .35); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(0, s * .5, s * .13, 0, 7); ctx.fill(); ctx.restore();
}
function cursor(x, y, s, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); glow(18); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, s * .9); ctx.lineTo(s * .24, s * .7); ctx.lineTo(s * .42, s * 1.05); ctx.lineTo(s * .56, s * .98); ctx.lineTo(s * .38, s * .63); ctx.lineTo(s * .66, s * .6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
}
function subscribe(t, d) {
  G('ABONNE-TOI.', 520, 150, t);
  const bx = CX, by = 980, w = 720, h = 190, tapAt = 1.7, done = t > tapAt;
  const press = 1 - .06 * (seg(t, tapAt - .12, tapAt) - seg(t, tapAt, tapAt + .15));
  ctx.save(); ctx.translate(bx, by); ctx.scale(press, press); ctx.translate(-bx, -by);
  glow(done ? 26 : 36, done ? 'rgba(255,255,255,.8)' : REDG); ctx.fillStyle = done ? '#fff' : RED;
  ctx.beginPath(); ctx.roundRect(bx - w / 2, by - h / 2, w, h, h / 2); ctx.fill(); noGlow();
  ctx.fillStyle = done ? '#000' : '#fff'; ctx.font = `900 ${done ? 76 : 80}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '3px';
  ctx.fillText(done ? 'ABONNÉ' : 'S\'ABONNER', bx - (done ? 40 : 0), by + 4);
  if (done) check(bx + 230, by + 4, 62, seg(t, tapAt, tapAt + .3), 1, '#000');
  ctx.restore();
  const k = E.io(seg(t, .5, tapAt)); cursor(lerp(bx + 460, bx + 130, k), lerp(by + 420, by + 20, k), 90, F(t, .3, .6));
  if (done) { const r = seg(t, tapAt, tapAt + .6); ctx.save(); ctx.globalAlpha = (1 - r) * .7; glow(20); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(bx - w / 2 - r * 90, by - h / 2 - r * 90, w + r * 180, h + r * 180, h / 2 + r * 90); ctx.stroke(); ctx.restore(); flash(t, tapAt, .1, .25); bell(CX, 1195, 120, Math.sin((t - tapAt) * 18) * .35 * (1 - seg(t, tapAt, tapAt + 1.6)), F(t, tapAt + .1, tapAt + .4)); }
  pill('2 SECONDES. ÇA DONNE DE LA FORCE.', CX, 1345, F(t, 2.2, 2.6), 34);
  const fo = seg(t, d - .6, d); if (fo > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}
function cta(t, o) { // comment call-to-action card
  headline(o.title, 400, o.size ?? 74, t, { colors: o.colors });
  const rows = o.rows || [];
  rows.forEach((r, i) => {
    const t0 = (o.delays ? o.delays[i] : .6 + i * 1.6), a = F(t, t0, t0 + .3), y = 760 + i * 200, sc = lerp(1.15, 1, E.out(seg(t, t0, t0 + .3)));
    ctx.save(); ctx.translate(CX, y); ctx.scale(sc, sc); ctx.translate(-CX, -y); rbox(CX, y, 820, 160, a); ctx.restore();
    text(r[0], CX - 310, y, 110, { alpha: a, color: r[2] ? RED : '#fff', glowColor: r[2] ? REDG : undefined }); text(r[1], CX - 170, y, 56, { align: 'left', alpha: a, maxW: 560 });
  });
  if (o.foot) text(o.foot, CX, o.footY ?? 1270, o.footSize ?? 56, { alpha: F(t, o.footAt ?? 2.0, (o.footAt ?? 2.0) + .4), color: o.footRed ? RED : '#fff', glowColor: o.footRed ? REDG : undefined, maxW: 960 });
  const b = .5 + .5 * Math.sin(t * 5); arrow(CX, 1300, CX, 1350, { alpha: .5 + .4 * b, lw: 8, head: 30 });
}
function slots(x, y, n, t, o = {}) {
  const gap = o.gap ?? 150, w = o.w ?? 110;
  for (let i = 0; i < n; i++) { const a = (o.alpha ?? 1) * (o.lit != null ? (i < o.lit ? 1 : .35) : .55 + .45 * Math.sin(t * 4 + i)); ctx.save(); ctx.globalAlpha *= a; glow(14, o.red ? REDG : undefined); ctx.strokeStyle = o.red ? RED : '#fff'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + (i - (n - 1) / 2) * gap - w / 2, y); ctx.lineTo(x + (i - (n - 1) / 2) * gap + w / 2, y); ctx.stroke(); ctx.restore(); }
}
function shield(x, y, s, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha; glow(24); ctx.strokeStyle = '#fff'; ctx.lineWidth = s * .08; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(x, y - s * .6); ctx.lineTo(x + s * .5, y - s * .4); ctx.quadraticCurveTo(x + s * .5, y + s * .3, x, y + s * .65); ctx.quadraticCurveTo(x - s * .5, y + s * .3, x - s * .5, y - s * .4); ctx.closePath(); ctx.stroke(); ctx.restore();
}
function noSign(x, y, r, p, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha; glow(26, REDG); ctx.strokeStyle = RED; ctx.lineWidth = r * .16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2 * p); ctx.stroke();
  if (p > .6) { const q = seg(p, .6, 1); ctx.beginPath(); ctx.moveTo(x - r * .7, y + r * .7); ctx.lineTo(lerp(x - r * .7, x + r * .7, q), lerp(y + r * .7, y - r * .7, q)); ctx.stroke(); } ctx.restore();
}
function crackedHeart(x, y, s, t, alpha = 1) {
  heart(x, y, s * (1 + .06 * Math.sin(t * 8)), alpha, RED);
  line(x - 4, y - s * .35, x + 18, y - s * .05, { color: '#000', lw: 10, blur: 0, alpha }); line(x + 18, y - s * .05, x - 12, y + s * .2, { color: '#000', lw: 10, blur: 0, alpha });
}
const S4 = {};

// =============== V14 : CELUI QUI PART / CELUI QUI RESTE ===============
S4.v14 = [
  (t, d) => { // 0 hook
    hookIn(t);
    G('DEUX TYPES', 470, 150, t); G('DE PERSONNES.', 630, 120, t, { delay: .15, color: RED, glowColor: REDG });
    const leave = E.in(seg(t, 3.3, 5.2));
    person(CX - 230 - leave * 360, 1240, 380, { alpha: F(t, .4, .8) * (1 - leave), label: '1' });
    person(CX + 230, 1240, 380, { alpha: F(t, .4, .8), label: '2' });
    if (t > 3.3) text('CELUI QUI PART.', CX, 840, 70, { alpha: F(t, 3.3, 3.6) * (1 - seg(t, 5.0, 5.3)) });
    if (t > 5.0) text('CELUI QUI RESTE.', CX, 840, 70, { alpha: F(t, 5.0, 5.3), color: RED, glowColor: REDG });
  },
  (t, d) => { // 1 tu sais déjà
    headline(['TU SAIS DÉJÀ', 'LEQUEL TU ES.'], 430, 90, t);
    person(CX - 230, 1300, 340); person(CX + 230, 1300, 340); text('?', CX - 230, 880, 200, { alpha: .5 + .5 * Math.sin(t * 6) }); text('?', CX + 230, 880, 200, { alpha: .5 + .5 * Math.cos(t * 6) });
  },
  (t, d) => { // 2 jamais dit
    headline(['JAMAIS DIT', 'À VOIX HAUTE.'], 430, 90, t);
    bubble(CX, 900, 360, 150, '…', F(t, .3, .6), { size: 80 }); lock(CX, 1200, 150, 0, F(t, .8, 1.2));
  },
  retain,
  (t, d) => { // 4 celui qui part
    headline(['CELUI QUI PART.'], 420, 90, t);
    const g = E.in(seg(t, 2.8, 4.6)); person(CX - g * 300, 1230, 360, { alpha: 1 - g }); shield(CX - g * 300, 1140, 230, 1 - g);
    pill('IL APPELLE ÇA : SE PROTÉGER', CX, 1330, F(t, 1.8, 2.2), 38);
  },
  (t, d) => { // 5 disparaît
    headline('IL DISPARAÎT DOUCEMENT.', 420, 66, t);
    phone(CX, 1000, 420, 720, { blur: 20 }); text('LUI / ELLE', CX, 760, 34, { weight: 800, alpha: .7, ls: 5 });
    msg(CX + 60, 900, 260, 80, 'ÇA VA ?', true, F(t, .6, 1.0)); text('VU À 22:14', CX + 90, 960, 26, { weight: 800, alpha: .6 * F(t, 1.4, 1.8) });
    dots(CX - 100, 1080, t, F(t, 2.2, 2.6) * (1 - seg(t, 4.0, 4.4)), 9);
    ctx.save(); ctx.globalAlpha *= seg(t, 4.6, 6.4) * .85; ctx.fillStyle = '#000'; ctx.fillRect(CX - 240, 700, 480, 620); ctx.restore();
    text('PUIS PLUS RIEN.', CX, 1250, 54, { alpha: F(t, 5.6, 6.0), color: RED, glowColor: REDG });
  },
  (t, d) => { // 6 celui qui reste
    headline(['CELUI QUI RESTE.'], 420, 90, t);
    person(CX, 1250, 360); heart(CX, 960, 70 * (1 + .1 * Math.sin(t * 7)), 1, RED); clockF(CX + 320, 1100, 90, t * 5, F(t, 1, 1.4));
    pill('IL APPELLE ÇA : AIMER', CX, 1330, F(t, 1.8, 2.2), 38);
  },
  (t, d) => { // 7 pardonne attend
    headline(['IL PARDONNE TOUT.', 'IL ATTEND.'], 420, 78, t);
    person(CX, 1300, 360, { alpha: 1 - .65 * seg(t, 1, 5) }); hourglass(CX + 300, 1100, 110, seg(t, .5, 5.5), F(t, .5, .9));
    text('IL S\'USE EN SILENCE.', CX, 800, 52, { alpha: F(t, 3.6, 4.0), color: RED, glowColor: REDG });
  },
  (t, d) => { // 8 la même peur
    headline(['LES DEUX ONT PEUR', 'DE LA MÊME CHOSE.'], 420, 70, t);
    person(CX - 300, 1300, 320); person(CX + 300, 1300, 320); crackedHeart(CX, 1000, 110, t, F(t, 1, 1.5));
  },
  retain2,
  (t, d) => { // 10 l'un avant l'autre attend
    headline(['D\'ÊTRE ABANDONNÉS.'], 420, 76, t, { colors: [RED] });
    person(CX - 300, 1200, 320); person(CX + 300, 1200, 320); arrow(CX - 300, 900, CX - 560, 900, { alpha: F(t, 1, 1.4), lw: 8 }); clockF(CX + 300, 900, 80, t * 3, F(t, 2.4, 2.8));
    text('L\'UN LE FAIT AVANT.', CX - 250, 1340, 30, { weight: 800, alpha: F(t, 1, 1.4), maxW: 440 }); text('L\'AUTRE L\'ATTEND.', CX + 250, 1340, 30, { weight: 800, alpha: F(t, 2.4, 2.8), maxW: 440 });
  },
  (t, d) => { // 11 aucun n'a raison
    G('AUCUN', 560, 150, t); G('N\'A RAISON.', 730, 140, t, { delay: .15 });
    person(CX - 260, 1300, 330); person(CX + 260, 1300, 330); line(CX - 60, 1100, CX + 60, 1100, { lw: 10, alpha: F(t, .6, 1) }); line(CX - 60, 1140, CX + 60, 1140, { lw: 10, alpha: F(t, .8, 1.2) });
  },
  (t, d) => { // 12 un souffre plus longtemps
    headline(['UN DES DEUX', 'SOUFFRE PLUS', 'LONGTEMPS.'], 400, 76, t, { colors: ['#fff', '#fff', RED] });
    hourglass(CX, 1080, 190, (t * .25) % 1); person(CX + 330, 1330, 220, { alpha: .5 });
  },
  (t, d) => cta(t, { title: ['DIS-LE EN COMMENTAIRE.'], rows: [['1', 'JE PARS'], ['2', 'JE RESTE']], delays: [.9, 3.3], foot: null }),
  (t, d) => cta(t, { title: ['ET SI TU ES LES DEUX ?'], rows: [['3', 'LES DEUX', true]], delays: [.7], foot: 'COMBIEN ON EST ?', footAt: 3.0, footSize: 64, footY: 1210 }),
  subscribe,
];

// =============== V15 : PARDONNER ===============
S4.v15 = [
  (t, d) => { // 0 hook
    hookIn(t);
    G('PARDONNER SANS', 450, 100, t); G('EXCUSES ?', 580, 130, t, { delay: .15 });
    text('CE N\'EST PAS DE LA BONTÉ.', CX, 810, 56, { alpha: F(t, 2.0, 2.3) * (1 - seg(t, 4.2, 4.4)), maxW: 960 });
    if (t > 4.2) G('C\'EST DE LA PEUR.', 810, 84, t - 4.2, { color: RED, glowColor: REDG });
    person(CX - 280, 1300, 380); person(CX + 280, 1300, 380, { alpha: .8 }); bubble(CX + 280, 940, 280, 90, 'DÉSOLÉ', F(t, .8, 1.2), { size: 40 }); cross(CX + 280, 940, 120, seg(t, 1.4, 1.9), 1);
  },
  (t, d) => { // 1 je sais
    G('JE SAIS.', 560, 170, t); G('ÇA FAIT MAL.', 740, 110, t, { delay: .5, color: RED, glowColor: REDG });
    crackedHeart(CX, 1150, 190, t, F(t, .8, 1.2));
  },
  (t, d) => { // 2 regarde ta vie
    headline(['REGARDE TA VIE', 'HONNÊTEMENT.'], 430, 84, t);
    eye(CX, 1000, 200, .2 + .8 * E.back(seg(t, .2, .8)), 1); person(CX, 1330, 260, { alpha: F(t, 1, 1.4) });
  },
  retain,
  (t, d) => { // 4 jamais dit non
    headline('« J\'AI PARDONNÉ. »', 420, 80, t);
    person(CX, 1330, 360); bubble(CX, 930, 520, 120, '', F(t, .3, .6)); text('PARDONNÉ', CX, 930, 56, { alpha: F(t, .6, 1) });
    noSign(CX, 1130, 100, seg(t, 3.0, 3.8), 1); text('JAMAIS DIT NON.', CX, 1270, 52, { alpha: F(t, 3.4, 3.8), color: RED, glowColor: REDG });
  },
  (t, d) => { // 5 maturité évitement
    text('MATURITÉ', CX, 700, 120, { alpha: F(t, .2, .5) }); strike(CX, 700, 560, F(t, 1.4, 1.9), 1);
    G('ÉVITEMENT.', 960, 140, t - 1.9, { color: RED, glowColor: REDG, alpha: F(t, 1.9, 2.1), delay: 0 });
    person(CX, 1330, 260, { alpha: .9 });
  },
  (t, d) => { // 6 ils reviennent
    headline(['COMME SI', 'DE RIEN N\'ÉTAIT.'], 420, 80, t);
    const k = E.out(seg(t, 1, 2.6)); person(CX - 250, 1300, 340); person(lerp(CX + 700, CX + 250, k), 1300, 340, { alpha: F(t, .8, 1.2) });
    bubble(CX + 250, 900, 280, 100, 'COUCOU !', F(t, 2.6, 3.0), { size: 44 });
  },
  (t, d) => { // 7 tu as souri
    headline('ET TOI, TU AS SOURI.', 430, 76, t);
    mask(CX, 1010, 210, F(t, .3, .7), 0); bubble(CX, 1380 - 130, 500, 100, '« C\'EST DU PASSÉ »', F(t, 2.2, 2.6), { size: 40 });
  },
  (t, d) => { // 8 ça se joue encore
    headline(['ÇA SE JOUE ENCORE,', 'DANS TA TÊTE.'], 420, 70, t, { colors: ['#fff', RED] });
    person(CX, 1250, 280); ctx.save(); glow(14); ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.lineCap = 'round'; const a0 = t * 4; ctx.beginPath(); ctx.arc(CX, 1030, 300, a0, a0 + 4.6); ctx.stroke(); ctx.restore();
  },
  retain2,
  (t, d) => { // 10 la porte
    headline(['PARDONNER, CE N\'EST PAS', 'ROUVRIR LA PORTE.'], 400, 58, t);
    const open = 1 - E.out(seg(t, 1.2, 2.2)); rbox(CX, 1030, 380, 640, 1, { lw: 6 }); ctx.save(); ctx.globalAlpha *= .6 + .4 * open; rbox(CX - open * 140, 1030, 380 - open * 160, 640, 1, { fill: 'rgba(255,255,255,.12)' }); ctx.restore();
    lock(CX, 1030, 110, open, F(t, .3, .6));
  },
  (t, d) => { // 11 non
    G('NON.', 720, 340, t, { color: RED, glowColor: REDG }); text('PAS TOI. PLUS JAMAIS.', CX, 1050, 64, { alpha: F(t, 1.4, 1.8), maxW: 960 });
  },
  (t, d) => { // 12 ils vont me détester
    headline(['CERTAINS VONT', 'ME DÉTESTER.'], 420, 90, t);
    for (let i = 0; i < 5; i++) person(CX - 360 + i * 180, 1300, 230, { alpha: F(t, .3 + i * .15, .6 + i * .15), color: i % 2 === 1 && t > 2.4 + i * .1 ? RED : '#fff' });
  },
  (t, d) => cta(t, { title: ['TU ES D\'ACCORD ?'], rows: [['OUI', 'JE PENSE PAREIL'], ['NON', 'PAS DU TOUT', true]], delays: [2.0, 3.4], foot: null }),
  (t, d) => { // 14 explique pourquoi
    headline('EXPLIQUE POURQUOI.', 400, 84, t);
    person(CX - 300, 1280, 300); person(CX + 300, 1280, 300); bubble(CX - 300, 900, 230, 100, 'OUI', F(t, .6, 1), { size: 54 }); bubble(CX + 300, 900, 230, 100, 'NON', F(t, 1.2, 1.6), { size: 54, dir: -1 });
    text('LES DEUX CAMPS.', CX, 1010, 52, { alpha: F(t, 2.0, 2.4), color: RED, glowColor: REDG });
  },
  subscribe,
];

// =============== V16 : LE PRÉNOM ===============
S4.v16 = [
  (t, d) => { // 0 hook
    hookIn(t);
    G('UN PRÉNOM.', 480, 190, t); G('JAMAIS OUBLIÉ.', 680, 110, t, { delay: .2, color: RED, glowColor: REDG });
    rbox(CX, 1100, 700, 300, F(t, .6, 1.0)); text('PRÉNOM :', CX, 1040, 44, { weight: 800, ls: 6, alpha: F(t, 1, 1.4) }); slots(CX, 1160, 5, t, { gap: 120, w: 80, alpha: F(t, 1.2, 1.6) });
  },
  (t, d) => { // 1 traversé l'esprit
    headline(['IL VIENT DE TE', 'TRAVERSER L\'ESPRIT.'], 430, 76, t);
    person(CX, 1300, 360); bubble(CX, 930, 300, 120, '…', F(t, .4, .8), { size: 80 }); flash(t, 1.2, .2, .45); star(CX + 190, 880, 36 * E.back(seg(t, 1.2, 1.6)), F(t, 1.2, 1.5), t * 2);
  },
  (t, d) => { // 2 années
    headline('MÊME APRÈS DES ANNÉES.', 420, 66, t);
    const yr = Math.min(9, 1 + Math.floor(t * 1.2)); ring(CX, 1000, 300, (t * 1.2) % 1, { lw: 16 }); text(yr + ' ANS', CX, 1000, 120);
  },
  retain,
  (t, d) => { // 4 pas détesté
    headline(['PAS FORCÉMENT', 'QUELQU\'UN QUE', 'TU DÉTESTES.'], 400, 70, t);
    pill('HAINE', CX, 1000, F(t, .4, .8), 70); cross(CX, 1000, 150, seg(t, 1.2, 1.7), 1);
  },
  (t, d) => { // 5 pas aimé
    headline(['NI QUELQU\'UN QUE', 'TU AIMES ENCORE.'], 420, 70, t);
    heart(CX, 1010, 140, .5, '#fff'); cross(CX, 1010, 220, seg(t, 1.2, 1.8), 1);
  },
  (t, d) => { // 6 trace
    headline(['UNE TRACE QUE', 'RIEN N\'A EFFACÉE.'], 420, 70, t);
    ctx.save(); glow(18); ctx.strokeStyle = '#fff'; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.globalAlpha *= .55 + .45 * (1 - seg(t, 1.2, 3.5) * .0); ctx.beginPath(); ctx.moveTo(CX - 330, 1050); ctx.bezierCurveTo(CX - 120, 950, CX + 100, 1150, CX + 330, 1040); ctx.stroke(); ctx.restore();
    const e = E.io(seg(t, 1.0, 3.5)); rbox(lerp(CX - 380, CX + 380, e), 1060, 110, 220, F(t, .6, 1), { fill: 'rgba(255,255,255,.2)', r: 20 });
  },
  (t, d) => { // 7 d'autres gens
    headline(['TU AS RENCONTRÉ', 'D\'AUTRES GENS.'], 420, 76, t);
    for (let i = 0; i < 4; i++) person(CX - 330 + i * 220, 1290, 250, { alpha: F(t, 1 + i * .5, 1.4 + i * .5) }); text('TU AS RI.', CX, 940, 70, { alpha: F(t, 3.6, 4.0) });
  },
  (t, d) => { // 8 le soir
    G('LE SOIR.', 520, 170, t); moonF(CX + 280, 880, 120, F(t, .3, .7)); person(CX, 1300, 360); bubble(CX - 40, 980, 240, 100, '?', F(t, 1.4, 1.8), { size: 70 });
    clockF(CX - 330, 1100, 100, 0, F(t, .8, 1.2)); text('22:14', CX - 330, 1250, 46, { weight: 800, alpha: F(t, .8, 1.2) });
  },
  retain2,
  (t, d) => { // 10 jamais dit
    headline(['JAMAIS DIT', 'À VOIX HAUTE.'], 430, 84, t);
    bubble(CX, 950, 420, 160, '', F(t, .3, .6)); bars(CX, 950, t, 7, 14, 90, .15 + .0); lock(CX, 1220, 140, 0, F(t, .8, 1.2));
  },
  (t, d) => { // 11 jamais écrit
    headline(['JAMAIS ÉCRIT', 'NULLE PART.'], 430, 84, t);
    phone(CX, 1050, 420, 640, { blur: 20 }); inputBar(CX, 1180, 340, '', t);
  },
  (t, d) => { // 12 anonymement
    G('ANONYMEMENT.', 560, 120, t); mask(CX, 1060, 240, F(t, .3, .7), 0);
  },
  (t, d) => { // 13 cta lettre
    headline('LA PREMIÈRE LETTRE.', 400, 80, t); const L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'; const li = Math.floor(t * 12) % 26;
    rbox(CX, 960, 360, 360, 1, { lw: 6 }); text(L[li], CX, 960, 260, { alpha: .9 }); text('EN COMMENTAIRE.', CX, 1270, 56, { alpha: F(t, 1.4, 1.8) });
    arrow(CX, 1300, CX, 1350, { alpha: .5 + .4 * Math.sin(t * 5), lw: 8, head: 30 });
  },
  (t, d) => { // 14 combien même lettre
    headline(['COMBIEN ONT LA', 'MÊME LETTRE ?'], 400, 78, t);
    for (let i = 0; i < 14; i++) { const x = CX - 330 + (i * 197 % 660), y = 700 + (i * 131 % 600), a = F(t, 1 + i * .3, 1.3 + i * .3); bubble(x, y, 100, 80, 'ABCDEFGHJKLMNST'[i], a, { size: 46 }); }
  },
  subscribe,
];

// =============== V17 : LA PHRASE ===============
S4.v17 = [
  (t, d) => { // 0 hook
    hookIn(t);
    G('UNE PHRASE.', 480, 190, t); G('QUI RUINE TA VIE.', 680, 100, t, { delay: .2, color: RED, glowColor: REDG });
    slots(CX, 1100, 5, t, { gap: 160, w: 120, red: true }); text('? ? ? ? ?', CX, 1010, 70, { alpha: .6 * F(t, 1, 1.4) });
  },
  (t, d) => { // 1 tu ne l'entends plus
    headline(['TU NE L\'ENTENDS', 'PLUS.'], 430, 90, t);
    bars(CX, 1100, t, 9, 22, 280, 1 - .9 * seg(t, .5, 3.0)); text('…', CX, 1380, 100, { alpha: F(t, 2.4, 2.8) });
  },
  (t, d) => { // 2 trois indices
    headline('TROIS INDICES.', 420, 96, t);
    ['INDICE 1', 'INDICE 2', 'INDICE 3'].forEach((s, i) => pill(s, CX, 760 + i * 170, F(t, 1.0 + i * .5, 1.3 + i * .5), 54)); text('DEVINE.', CX, 1330, 80, { alpha: F(t, 2.6, 2.9), color: RED, glowColor: REDG });
  },
  retain,
  (t, d) => { // 4 travail
    pill('INDICE 1', CX, 400, F(t, 0, .3), 48); headline('AU TRAVAIL.', 520, 100, t);
    rbox(CX, 1060, 420, 280, F(t, .4, .8)); rbox(CX, 890, 160, 70, F(t, .4, .8), { r: 20 }); bubble(CX + 200, 760, 360, 100, '', F(t, 1.4, 1.8)); slots(CX + 200, 760, 3, t, { gap: 90, w: 60 });
    person(CX - 300, 1330, 260, { alpha: F(t, .6, 1) });
  },
  (t, d) => { // 5 amis
    pill('INDICE 2', CX, 400, F(t, 0, .3), 48); headline('AVEC TES AMIS.', 520, 90, t);
    for (let i = 0; i < 3; i++) person(CX - 300 + i * 150, 1320, 240, { alpha: F(t, .4 + i * .2, .8 + i * .2) });
    bubble(CX - 200, 900, 360, 100, 'ON SORT ?', F(t, 1.4, 1.8), { size: 44 }); person(CX + 320, 1320, 300, { alpha: F(t, 1, 1.4) }); bubble(CX + 300, 940, 300, 100, '', F(t, 2.4, 2.8), { dir: -1 }); slots(CX + 300, 940, 3, t, { gap: 90, w: 60 });
  },
  (t, d) => { // 6 toi-même
    pill('INDICE 3', CX, 400, F(t, 0, .3), 48); headline('À TOI-MÊME.', 520, 100, t);
    person(CX, 1320, 340); star(CX, 880, 70, .4 + .6 * (1 - seg(t, 2.0, 4.5)), t); bubble(CX + 240, 1000, 300, 100, '', F(t, 3.0, 3.4)); slots(CX + 240, 1000, 3, t, { gap: 90, w: 60 });
  },
  (t, d) => { // 7 rassure
    headline(['ELLE TE RASSURE.', 'ELLE TE DONNE', 'UNE EXCUSE.'], 400, 74, t, { colors: ['#fff', RED, RED] });
    shield(CX, 1120, 300, F(t, .5, .9)); check(CX, 1120, 130, seg(t, 1.2, 1.8), 1);
  },
  (t, d) => { // 8 vole
    headline(['ELLE TE VOLE TOUT,', 'EN SILENCE.'], 420, 76, t, { colors: ['#fff', RED] });
    gridDots(CX, 1120, 9, 5, 100, 20, (i, j, n) => .9 * (1 - seg(t, .6 + (n * 7 % 45) * .04, 1.0 + (n * 7 % 45) * .04)));
  },
  retain2,
  (t, d) => { // 10 pas une insulte
    headline('PAS UNE INSULTE.', 420, 84, t); strike(CX, 420, 800, F(t, 1.2, 1.7), 1); text('PAS UN GROS MOT.', CX, 640, 72, { alpha: F(t, 1.6, 1.9) }); strike(CX, 640, 760, F(t, 2.4, 2.9), 1);
    bubble(CX, 1100, 440, 130, '…', F(t, 3.0, 3.4), { size: 80 });
  },
  (t, d) => { // 11 innocente
    headline(['L\'AIR', 'INNOCENTE.'], 430, 100, t);
    person(CX, 1330, 340); ctx.save(); glow(22); ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(CX, 1330 - .98 * 340 - 60, 90, 24, 0, 0, 7); ctx.stroke(); ctx.restore();
    bubble(CX + 260, 980, 300, 100, '', F(t, 1, 1.4)); slots(CX + 260, 980, 3, t, { gap: 90, w: 60 });
  },
  (t, d) => { // 12 cinq mots
    G('CINQ MOTS.', 560, 170, t);
    slots(CX, 1050, 5, t, { gap: 160, w: 120, lit: Math.floor(seg(t, .6, 1.9) * 5.99) + 1 });
    for (let i = 0; i < 5; i++) text(String(i + 1), CX + (i - 2) * 160, 1130, 54, { alpha: F(t, .6 + i * .26, .9 + i * .26), weight: 800 });
  },
  (t, d) => { // 13 cta
    headline('ÉCRIS TA RÉPONSE.', 400, 80, t);
    slots(CX, 850, 5, t, { gap: 160, w: 120, red: true }); inputBar(CX, 1100, 700, typed('???', t, 1.0, 3), t);
    text('EN COMMENTAIRE.', CX, 1270, 56, { alpha: F(t, 1.6, 2.0) }); arrow(CX, 1310, CX, 1360, { alpha: .5 + .4 * Math.sin(t * 5), lw: 8, head: 30 });
  },
  (t, d) => { // 14 combien de fois
    headline(['COMBIEN DE FOIS', 'AUJOURD\'HUI ?'], 420, 80, t);
    text(String(Math.floor(lerp(0, 9, E.out(seg(t, .6, 3.0))))), CX, 1050, 380, { alpha: F(t, .4, .8) }); text('FOIS ?', CX, 1300, 64, { alpha: F(t, 1.5, 1.9), color: RED, glowColor: REDG });
  },
  subscribe,
];
Object.assign(window.SCENES, S4);
