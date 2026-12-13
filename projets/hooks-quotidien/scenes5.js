// Series 5: "Ce que j'aurais voulu savoir à 20 ans" (v18..v23). Needs engine.js + scenes.js..scenes4.js primitives.
const A5 = (t, d, k) => F(t, k * d, k * d + .35); // reveal at fraction k of the line
const TAG = (t, n) => pill(`CE QUE J'AURAIS VOULU SAVOIR · N°${n}`, CX, 290, F(t, .35, .75), 30);
function battery(x, y, w, p, alpha = 1) {
  const h = w * .5, red = p < .3; ctx.save(); ctx.globalAlpha *= alpha; glow(22, red ? REDG : undefined); ctx.strokeStyle = red ? RED : '#fff'; ctx.fillStyle = red ? RED : '#fff'; ctx.lineWidth = w * .035; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, w * .07); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(x + w / 2 + w * .015, y - h * .18, w * .05, h * .36, 6); ctx.fill();
  const iw = (w - w * .1) * Math.max(0, p); if (iw > 2) { ctx.beginPath(); ctx.roundRect(x - w / 2 + w * .05, y - h / 2 + w * .05, iw, h - w * .1, w * .03); ctx.fill(); } ctx.restore();
}
function coin(x, y, r, alpha = 1) { ctx.save(); ctx.globalAlpha *= alpha; glow(18); ctx.strokeStyle = '#fff'; ctx.lineWidth = r * .14; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); text('€', x, y + 2, r * 1.15, { blur: 8 }); ctx.restore(); }
function coins(x, yb, n, s, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha; glow(16); ctx.strokeStyle = '#fff'; ctx.fillStyle = '#0a0a0a'; ctx.lineWidth = s * .06;
  for (let i = 0; i < n; i++) { const y = yb - i * s * .2; ctx.beginPath(); ctx.ellipse(x, y, s * .5, s * .16, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - s * .5, y); ctx.lineTo(x - s * .5, y + s * .1); ctx.moveTo(x + s * .5, y); ctx.lineTo(x + s * .5, y + s * .1); ctx.stroke(); }
  ctx.restore();
}
function growth(x, y, w, h, p, alpha = 1) { // exponential curve, bottom-left origin at (x-w/2, y+h/2)
  const x0 = x - w / 2, y0 = y + h / 2; line(x0, y0, x0 + w, y0, { alpha: alpha * .4, lw: 5 }); line(x0, y0, x0, y0 - h, { alpha: alpha * .4, lw: 5 });
  ctx.save(); ctx.globalAlpha *= alpha; glow(20); ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); let lx, ly;
  for (let i = 0; i <= 60 * p; i++) { const u = i / 60; lx = x0 + u * w; ly = y0 - (Math.exp(3.2 * u) - 1) / (Math.exp(3.2) - 1) * h; i ? ctx.lineTo(lx, ly) : ctx.moveTo(lx, ly); } ctx.stroke();
  if (p > .02) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(lx, ly, 16, 0, 7); ctx.fill(); } ctx.restore();
}
function door(x, y, s, open, alpha = 1) { // simple door, open 0..1
  ctx.save(); ctx.globalAlpha *= alpha; glow(20); ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.lineJoin = 'round';
  const w = s * .6, h = s;
  ctx.fillStyle = `rgba(255,255,255,${.12 + .3 * open})`; ctx.beginPath(); ctx.rect(x - w / 2, y - h / 2, w, h); ctx.fill(); ctx.stroke();
  const pw = w * (1 - open * .8); ctx.fillStyle = 'rgba(20,20,20,.95)'; ctx.beginPath(); ctx.moveTo(x - w / 2, y - h / 2); ctx.lineTo(x - w / 2 + pw, y - h / 2 + open * 40); ctx.lineTo(x - w / 2 + pw, y + h / 2 - open * 40); ctx.lineTo(x - w / 2, y + h / 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - w / 2 + pw - 28, y + 10, 9, 0, 7); ctx.fill(); ctx.restore();
}
function ladder(x, y, w, h, n, p, alpha = 1) {
  line(x - w / 2, y, x - w / 2, y - h * p, { alpha, lw: 9 }); line(x + w / 2, y, x + w / 2, y - h * p, { alpha, lw: 9 });
  for (let i = 1; i <= n; i++) { const ry = y - h * i / n; if (h * p >= y - ry) line(x - w / 2, ry, x + w / 2, ry, { alpha, lw: 7 }); }
}
const lines3 = (arr, y0, gap, size, t, d, opts = {}) => arr.forEach((s, i) => text(s, CX, y0 + i * gap, size, Object.assign({ alpha: A5(t, d, (opts.k0 ?? .1) + i * (opts.dk ?? .22)), maxW: 960 }, (opts.colors && opts.colors[i]) ? { color: opts.colors[i], glowColor: REDG } : {})));
const S5 = {};

// ===== V18 — Ton énergie vaut plus que ton temps =====
S5.v18 = [
  (t, d) => { hookIn(t); TAG(t, 1); G('TON ÉNERGIE', 500, 130, t); G('VAUT PLUS', 650, 140, t, { delay: .15 }); G('QUE TON TEMPS.', 800, 100, t, { delay: .3, color: RED, glowColor: REDG }); battery(CX, 1130, 560, 1 - .85 * seg(t, 1.2, 4)); },
  (t, d) => { headline(['5 HEURES', 'PAR NUIT.'], 430, 92, t); moonF(CX, 960, 150, F(t, .4, .8)); zzz(CX + 200, 1100, t, F(t, 1, 1.4)); pill('« DE LA DISCIPLINE »', CX, 1250, A5(t, d, .5), 44); },
  (t, d) => { G('UNE DETTE.', 540, 150, t); text('−21 H', CX, 980, 280, { alpha: F(t, .8, 1.2), color: RED, glowColor: REDG }); text('DE SOMMEIL PAR SEMAINE', CX, 1190, 50, { alpha: A5(t, d, .5), maxW: 940 }); },
  retain,
  (t, d) => { headline(['UN HOMME FATIGUÉ', 'DEVIENT :'], 430, 76, t); lines3(['PLUS LENT', 'PLUS IRRITABLE', 'PLUS SEUL'], 780, 170, 110, t, d, { k0: .25, dk: .22, colors: [null, null, RED] }); },
  (t, d) => { headline(['IL APPELLE ÇA', 'ÊTRE OCCUPÉ.'], 430, 84, t, { colors: ['#fff', RED] }); person(CX - 250, 1280, 340); person(CX + 250, 1280, 340); bubble(CX - 250, 860, 200, 110, '!!', A5(t, d, .15), { size: 60 }); bubble(CX + 250, 860, 200, 110, '??', A5(t, d, .35), { size: 60 }); },
  (t, d) => { text('TEMPS ?', CX, 640, 160, { alpha: F(t, .2, .5) }); strike(CX, 640, 560, seg(t, .9, 1.4), 1); text('ÉNERGIE.', CX, 880, 170, { alpha: F(t, 1.5, 1.9), color: RED, glowColor: REDG }); battery(CX, 1150, 460, .5 + .5 * seg(t, 1.8, 3.5), F(t, 1.6, 2)); },
  (t, d) => { text('10 H', CX, 640, 200, { alpha: F(t, .2, .5) }); gridDots(CX, 920, 5, 2, 150, 36, (i, j, k) => k < 10 ? [F(t, .5 + k * .1, .8 + k * .1) * (1 - .75 * seg(t, 2.4, 3.2)), false] : 0); text('ET RIEN FAIT.', CX, 1180, 64, { alpha: A5(t, d, .55), color: RED, glowColor: REDG }); },
  (t, d) => { text('1 H', CX, 640, 330, { alpha: F(t, .2, .6) }); battery(CX, 1000, 560, seg(t, .5, 2.0), F(t, .4, .8)); check(CX, 1250, 120, seg(t, 1.8, 2.3), 1); },
  retain2,
  (t, d) => { lines3(['DORS.', 'MARCHE.', 'MANGE MIEUX.'], 640, 200, 140, t, d, { k0: .05, dk: .25 }); pill('CE N\'EST PAS DE LA PARESSE', CX, 1270, A5(t, d, .8), 40); },
  (t, d) => { headline(['LA BASE DE', 'TOUT LE RESTE.'], 430, 84, t); battery(CX, 940, 600, 1, F(t, .3, .7)); ring(CX, 940, 360 + 20 * Math.sin(t * 4), 1, { alpha: .3 }); },
  (t, d) => { headline(['UN ESPRIT FATIGUÉ', 'TE MENT.'], 430, 72, t, { colors: ['#fff', RED] }); person(CX, 1280, 380); bubble(CX, 790, 700, 130, '« TU N\'ES PAS CAPABLE »', A5(t, d, .3), { size: 40 }); },
  (t, d) => { headline(['UNE HEURE', 'PLUS TÔT.'], 430, 100, t); clockF(CX - 250, 960, 150, t * 2, F(t, .3, .6), '#888'); text('23 H', CX - 250, 1180, 70, { alpha: .45 * F(t, .3, .6) }); clockF(CX + 250, 960, 150, -t * 2, A5(t, d, .4)); text('22 H', CX + 250, 1180, 70, { alpha: A5(t, d, .4) }); arrow(CX - 100, 960, CX + 100, 960, { alpha: A5(t, d, .35), lw: 10 }); },
  (t, d) => cta(t, { title: ['TA LEÇON,', 'À TOI ?'], rows: [['?', 'ÉCRIS-LA ICI']], delays: [.8], foot: null }),
  subscribe,
];

// ===== V19 — Personne ne gère ta carrière =====
S5.v19 = [
  (t, d) => { hookIn(t); TAG(t, 2); G('PERSONNE NE', 520, 110, t); G('S\'OCCUPE DE', 660, 110, t, { delay: .15 }); G('TA CARRIÈRE.', 810, 120, t, { delay: .3, color: RED, glowColor: REDG }); ladder(CX, 1300, 280, 340, 5, seg(t, .6, 2.2), F(t, .5, .8)); },
  (t, d) => { headline(['TRAVAILLER DUR,', 'ET QUELQU\'UN', 'VA REMARQUER.'], 420, 70, t); person(CX, 1280, 380); eye(CX, 960, 130, 1 - seg(t, 2.0, 3.4), F(t, .6, 1)); },
  (t, d) => { headline(['PERSONNE', 'NE REMARQUE.'], 430, 90, t, { colors: ['#fff', RED] }); for (let i = 0; i < 5; i++) { person(CX - 360 + i * 180, 1280, 230, { alpha: F(t, .3 + i * .1, .6 + i * .1) }); bubble(CX - 360 + i * 180, 1030, 150, 80, 'MOI', A5(t, d, .2 + i * .12), { size: 36 }); } },
  retain,
  (t, d) => { headline(['TON PATRON', 'A SES OBJECTIFS.'], 430, 78, t); rbox(CX, 780, 760, 120, A5(t, d, .15)); text('SES OBJECTIFS', CX, 780, 54, { alpha: A5(t, d, .15) }); rbox(CX, 930, 760, 120, A5(t, d, .3)); text('SES RÉSULTATS', CX, 930, 54, { alpha: A5(t, d, .3) }); rbox(CX, 1080, 760, 120, A5(t, d, .5)); text('TON NOM', CX, 1080, 54, { alpha: A5(t, d, .5) }); cross(CX + 250, 1080, 70, seg(t, .7 * d, .7 * d + .5), A5(t, d, .65)); },
  (t, d) => { headline(['IL T\'OUBLIE.', 'PAS PAR MÉCHANCETÉ.'], 430, 70, t); person(CX, 1280, 380); bubble(CX, 900, 220, 120, '…', A5(t, d, .3), { size: 90 }); text('TU ES SILENCIEUX.', CX, 740, 56, { alpha: A5(t, d, .6), color: RED, glowColor: REDG }); },
  (t, d) => { text('DEMANDER', CX - 250, 640, 64, { alpha: F(t, .2, .5) }); text('ATTENDRE', CX + 250, 640, 64, { alpha: F(t, .2, .5) }); person(CX - 250, 1280, 300); person(CX + 250, 1280, 300, { alpha: .8 }); check(CX - 250, 860, 150, seg(t, .6, 1.2), A5(t, d, .15)); hourglass(CX + 250, 860, 170, (t * .3) % 1, A5(t, d, .45)); },
  (t, d) => { headline(['LES PROMOTIONS', 'VONT À CEUX', 'QUI DEMANDENT.'], 420, 72, t); person(CX - 250, 1280, 320, { alpha: .6, label: 'MÉRITE' }); person(CX + 250, 1280, 320, { label: 'DEMANDE' }); star(lerp(CX, CX + 250, E.io(seg(t, .45 * d, .75 * d))), 960, 70, A5(t, d, .4), t * 2); },
  (t, d) => { G('INJUSTE.', 600, 190, t, { color: RED, glowColor: REDG }); text('MAIS C\'EST COMME ÇA', CX, 900, 60, { alpha: A5(t, d, .3) }); text('QUE ÇA MARCHE.', CX, 990, 60, { alpha: A5(t, d, .5) }); person(CX, 1280, 300, { alpha: .8 }); },
  retain2,
  (t, d) => { headline(['MONTRE', 'CE QUE TU FAIS.'], 430, 84, t); check(CX - 380, 800, 70, seg(t, .5, 1.0), 1); text('TES RÉSULTATS', CX - 280, 800, 56, { align: 'left', alpha: A5(t, d, .15) }); check(CX - 380, 960, 70, seg(t, .5 * d, .5 * d + .5), A5(t, d, .45)); text('NOTÉS. PRÉSENTÉS.', CX - 280, 960, 56, { align: 'left', alpha: A5(t, d, .45), maxW: 650 }); },
  (t, d) => { headline(['DIS CE QUE', 'TU VEUX.'], 430, 92, t); person(CX - 250, 1280, 360); person(CX + 250, 1280, 360, { alpha: .8 }); bubble(CX - 250, 790, 360, 120, 'JE VEUX…', A5(t, d, .25), { size: 46 }); arrow(CX - 60, 1000, CX + 100, 1000, { alpha: A5(t, d, .55), lw: 9 }); },
  (t, d) => { text('NON', CX, 700, 280, { alpha: F(t, .2, .6), color: RED, glowColor: REDG }); text('= UNE RÉPONSE', CX, 1000, 76, { alpha: A5(t, d, .3) }); text('= UNE DIRECTION', CX, 1130, 76, { alpha: A5(t, d, .6) }); },
  (t, d) => { headline(['TA CARRIÈRE,', 'C\'EST TON PROJET.'], 430, 76, t); rbox(CX, 940, 620, 380, F(t, .3, .7)); text('TOI', CX, 940, 260, { alpha: F(t, .5, .9) }); pill('PAS CELUI DE TON PATRON', CX, 1260, A5(t, d, .6), 40); },
  (t, d) => cta(t, { title: ['TU AS DÉJÀ DEMANDÉ', 'CE QUE TU MÉRITES ?'], size: 62, rows: [['1', 'OUI, J\'AI DEMANDÉ'], ['2', 'NON, JAMAIS OSÉ']], delays: [.9, 2.6], foot: null }),
  subscribe,
];

// ===== V20 — Certains amis sont des habitudes =====
S5.v20 = [
  (t, d) => { hookIn(t); TAG(t, 3); G('CERTAINS AMIS', 520, 100, t); G('SONT DES', 650, 120, t, { delay: .15 }); G('HABITUDES.', 800, 150, t, { delay: .3, color: RED, glowColor: REDG }); for (let i = 0; i < 4; i++) person(CX - 390 + i * 260, 1260, 260, { alpha: F(t, .6 + i * .15, .9 + i * .15), color: i === 3 && t > 3 ? RED : '#fff' }); },
  (t, d) => { headline(['TU LES VOIS', 'PAR HABITUDE.'], 430, 84, t, { colors: ['#fff', RED] }); ring(CX, 1000, 230, (t * .35) % 1, { alpha: .8 }); person(CX, 1090, 220, { alpha: F(t, .4, .8) }); },
  (t, d) => { headline(['ARRÊTE D\'ÉCRIRE', 'EN PREMIER.'], 430, 80, t, { colors: ['#fff', RED] }); phone(CX, 1010, 420, 700, { blur: 20 }); msg(CX + 60, 900, 260, 80, 'SALUT ?', true, F(t, .6, 1)); cross(CX, 1010, 190, seg(t, 2.2, 2.9), F(t, 2.1, 2.3)); text('ET REGARDE QUI RESTE.', CX, 1380 - 60, 40, { alpha: A5(t, d, .7), maxW: 900 }); },
  retain,
  (t, d) => { headline(['TU ORGANISES.', 'TU RELANCES.'], 430, 84, t); phone(CX, 1040, 420, 640, { blur: 20 }); msg(CX + 60, 840, 260, 80, 'ON SE VOIT ?', true, A5(t, d, .15)); msg(CX + 60, 950, 260, 80, 'TU ES LÀ ?', true, A5(t, d, .4)); msg(CX + 60, 1060, 260, 80, 'OK ??', true, A5(t, d, .65)); },
  (t, d) => { headline(['UN JOUR,', 'TU ARRÊTES.'], 430, 90, t); phone(CX, 1040, 420, 640, { blur: 20 }); text('0', CX, 980, 380, { alpha: A5(t, d, .3) }); text('MESSAGE', CX, 1190, 50, { alpha: A5(t, d, .55) }); },
  (t, d) => { headline(['ÇA FAIT MAL.', 'ET ÇA T\'APPREND.'], 430, 84, t, { colors: [RED, '#fff'] }); crackedHeart(CX, 1050, 280, t, F(t, .4, .8)); },
  (t, d) => { headline(['UN VRAI AMI', 'FAIT UN EFFORT.'], 430, 80, t); person(CX - 300, 1280, 340); person(CX + 300, 1280, 340); line(CX - 130, 1000, CX + 130, 1000, { alpha: A5(t, d, .3), lw: 8 }); heart(CX, 1000, 70 * (1 + .08 * Math.sin(t * 7)), A5(t, d, .5), RED); },
  (t, d) => { headline(['IL PREND DE', 'TES NOUVELLES.', 'SANS RAISON.'], 410, 70, t); phone(CX, 1040, 420, 640, { blur: 20 }); msg(CX - 60, 900, 300, 80, 'ÇA VA ?', false, A5(t, d, .3)); heart(CX, 1060, 60, A5(t, d, .6), RED); },
  retain2,
  (t, d) => { headline(['LES AUTRES,', 'TU PEUX LES AIMER.'], 430, 76, t); rbox(CX, 980, 560, 380, F(t, .3, .7)); text('TA PLACE', CX, 840, 64, { alpha: F(t, .5, .9) }); lock(CX, 1090, 130, 1 - seg(t, .55 * d, .55 * d + .5), F(t, .5, .9)); },
  (t, d) => { headline(['GARDE LA PORTE', 'OUVERTE.'], 430, 80, t); door(CX, 960, 520, E.out(seg(t, .5, 1.6)), F(t, .3, .6)); pill('SANS T\'ÉPUISER À LA TENIR', CX, 1290, A5(t, d, .6), 36); },
  (t, d) => { headline(['DONNE TON TEMPS', 'À CEUX QUI', 'TE LE RENDENT.'], 410, 66, t); hourglass(CX, 1020, 250, (t * .22) % 1, F(t, .3, .7)); },
  (t, d) => { headline(['QUALITÉ', '> QUANTITÉ.'], 430, 90, t); text('3', CX - 250, 900, 420, { alpha: F(t, .3, .7) }); text('>', CX, 900, 220, { alpha: A5(t, d, .3) }); text('30', CX + 250, 900, 420, { alpha: .35 * A5(t, d, .45) }); text('VRAIS AMIS', CX - 250, 1150, 46, { alpha: F(t, .6, 1) }); text('CONTACTS', CX + 250, 1150, 46, { alpha: .5 * A5(t, d, .5) }); },
  (t, d) => cta(t, { title: ['COMBIEN DE', 'VRAIS AMIS ?'], rows: [['1', 'UN SEUL'], ['3', 'TROIS'], ['5', 'CINQ OU PLUS']], delays: [.7, 1.5, 2.3], foot: null }),
  subscribe,
];

// ===== V21 — L'argent que tu mets de côté =====
S5.v21 = [
  (t, d) => { hookIn(t); TAG(t, 4); G('L\'ARGENT QUE', 500, 100, t); G('TU METS DE CÔTÉ', 630, 100, t, { delay: .15 }); G('TRAVAILLE POUR TOI.', 770, 80, t, { delay: .3, color: RED, glowColor: REDG }); coins(CX, 1320, 1 + Math.floor(9 * E.out(seg(t, .8, 4.5))), 250, F(t, .5, .9)); },
  (t, d) => { headline(['« JE SUIS JEUNE,', 'JE PROFITE. »'], 430, 76, t); person(CX, 1280, 380); for (let i = 0; i < 5; i++) { const k = (t * .6 + i * .2) % 1; coin(CX - 200 + i * 100, 980 + k * 260, 34, (1 - k) * F(t, .5, .8)); } },
  (t, d) => { headline(['CE N\'EST PAS', 'PROFITER.'], 430, 86, t); text('C\'EST ACHETER', CX, 790, 70, { alpha: A5(t, d, .2) }); text('DE LA FATIGUE', CX, 900, 100, { alpha: A5(t, d, .4), color: RED, glowColor: REDG }); battery(CX, 1150, 420, .15, A5(t, d, .55)); },
  retain,
  (t, d) => { headline(['PETITES', 'DÉPENSES.'], 430, 90, t); [['ABONNEMENT', '−12 €'], ['LIVRAISON', '−8 €'], ['CAFÉ', '−4 €']].forEach((r, i) => { const a = A5(t, d, .15 + i * .22), y = 780 + i * 160; rbox(CX, y, 800, 120, a); text(r[0], CX - 330, y, 54, { align: 'left', alpha: a }); text(r[1], CX + 330, y, 54, { align: 'right', alpha: a, color: RED, glowColor: REDG }); }); },
  (t, d) => { text('PAS GRAND-CHOSE.', CX, 700, 90, { alpha: F(t, .2, .6), maxW: 960 }); text('C\'EST ÇA,', CX, 900, 120, { alpha: A5(t, d, .3) }); text('LE PIÈGE.', CX, 1040, 160, { alpha: A5(t, d, .5), color: RED, glowColor: REDG }); },
  (t, d) => { text('100 € PAR MOIS', CX, 560, 72, { alpha: F(t, .2, .6) }); text('PENDANT 20 ANS', CX, 670, 72, { alpha: F(t, .5, .9) }); text((Math.round(24000 * E.out(seg(t, 1.2, 4.6))) + '').replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' €', CX, 960, 190, { alpha: F(t, 1, 1.4), maxW: 960 }); text('AVANT LES INTÉRÊTS.', CX, 1180, 56, { alpha: A5(t, d, .75), color: RED, glowColor: REDG }); },
  (t, d) => { headline(['AVEC LES INTÉRÊTS,', 'BEAUCOUP PLUS.'], 430, 72, t); growth(CX, 960, 760, 520, E.out(seg(t, .3, d - .3)), F(t, .3, .6)); },
  (t, d) => { headline(['LE TEMPS', 'TRAVAILLE POUR TOI.'], 430, 74, t); clockF(CX, 960, 220, t * 5, F(t, .3, .7)); pill('SI TU LE LAISSES FAIRE', CX, 1290, A5(t, d, .55), 40); },
  retain2,
  (t, d) => { text('RICHE ?', CX, 640, 170, { alpha: F(t, .2, .5) }); strike(CX, 640, 520, seg(t, .6, 1.1), 1); text('COMMENCER.', CX, 880, 150, { alpha: F(t, 1.2, 1.6), maxW: 960 }); person(CX, 1280, 300, { alpha: A5(t, d, .55) }); arrow(CX, 1010, CX, 1110, { alpha: A5(t, d, .5), lw: 9 }); },
  (t, d) => { ring(CX, 940, 300, 1, { alpha: .25 }); ring(CX, 940, 300, .1 * E.out(seg(t, .4, 1.6)), { alpha: 1 }); text('10 %', CX, 940, 190, { alpha: F(t, .3, .7) }); text('DÈS LE PREMIER JOUR.', CX, 1290, 54, { alpha: A5(t, d, .6), maxW: 960 }); },
  (t, d) => { rbox(CX, 760, 760, 150, F(t, .2, .5)); text('1 · MIS DE CÔTÉ', CX, 760, 54, { alpha: F(t, .2, .5) }); check(CX + 320, 760, 60, seg(t, .5, 1), F(t, .3, .6)); arrow(CX, 870, CX, 960, { alpha: A5(t, d, .4), lw: 9 }); rbox(CX, 1070, 760, 150, A5(t, d, .5)); text('2 · DÉPENSES', CX, 1070, 54, { alpha: A5(t, d, .5) }); text('AVANT, PAS APRÈS.', CX, 1260, 56, { alpha: A5(t, d, .7), color: RED, glowColor: REDG }); },
  (t, d) => { person(CX, 1280, 380); bubble(CX, 880, 560, 130, t < .55 * d ? 'MERCI.' : '« POURQUOI ? »', F(t, .3, .6), { size: 54 }); },
  (t, d) => cta(t, { title: ['TU METS COMBIEN', 'DE CÔTÉ ?'], rows: [['0', 'RIEN'], ['5', '5 % OU MOINS'], ['10', '10 % OU PLUS']], delays: [.7, 1.5, 2.3], foot: null }),
  subscribe,
];

// ===== V22 — Les trois personnes qui te disent la vérité =====
S5.v22 = [
  (t, d) => { hookIn(t); TAG(t, 5); G('PAS BESOIN DE', 520, 100, t); G('L\'AVIS DE', 650, 110, t, { delay: .15 }); G('TOUT LE MONDE.', 790, 110, t, { delay: .3, color: RED, glowColor: REDG }); for (let i = 0; i < 9; i++) person(CX - 440 + i * 110, 1240, 170, { alpha: F(t, .4 + i * .08, .7 + i * .08) * .6 }); },
  (t, d) => { G('TROIS.', 560, 190, t); [-300, 0, 300].forEach((dx, i) => person(CX + dx, 1250, 320, { alpha: F(t, .5 + i * .3, .8 + i * .3), label: String(i + 1) })); text('QUI TE DISENT LA VÉRITÉ.', CX, 800, 50, { alpha: A5(t, d, .55), maxW: 960 }); },
  (t, d) => { headline(['PAS CEUX QUI', 'TE DISENT CE QUE', 'TU VEUX ENTENDRE.'], 420, 66, t, { colors: ['#fff', '#fff', RED] }); person(CX, 1280, 320); bubble(CX, 930, 560, 120, '« TU ES PARFAIT »', A5(t, d, .25), { size: 44 }); cross(CX, 930, 110, seg(t, .6 * d, .6 * d + .5), A5(t, d, .55)); },
  retain,
  (t, d) => { person(CX, 1290, 340); [[-300, 760, 'OUI'], [300, 800, 'NON'], [-330, 960, 'PEUT-ÊTRE'], [320, 1000, 'ATTENDS']].forEach((b, i) => bubble(CX + b[0], b[1], 300, 100, b[2], A5(t, d, .12 + i * .2), { size: 40 })); headline(['L\'AVIS DE', 'TOUT LE MONDE.'], 430, 76, t); },
  (t, d) => { headline(['TU REÇOIS :'], 430, 70, t); text('10', CX - 230, 860, 380, { alpha: F(t, .3, .7) }); text('AVIS', CX - 230, 1090, 70, { alpha: F(t, .5, .9) }); text('0', CX + 230, 860, 380, { alpha: A5(t, d, .5), color: RED, glowColor: REDG }); text('DÉCISION', CX + 230, 1090, 70, { alpha: A5(t, d, .55) }); },
  (t, d) => { headline(['ILS TE CONSEILLENT', 'SELON LEUR PEUR.'], 430, 70, t, { colors: ['#fff', RED] }); person(CX, 1290, 300); bubble(CX - 230, 780, 360, 100, '« DANGEREUX »', A5(t, d, .25), { size: 38 }); bubble(CX + 230, 910, 360, 100, '« TROP TARD »', A5(t, d, .5), { size: 38 }); },
  (t, d) => { headline(['CELUI QUI N\'A', 'JAMAIS OSÉ…'], 430, 80, t); person(CX, 1280, 360, { alpha: .7 }); lock(CX, 850, 130, 0, F(t, .4, .8)); bubble(CX, 690, 560, 110, '« TROP RISQUÉ »', A5(t, d, .4), { size: 44 }); },
  (t, d) => { headline(['CELUI QUI', 'T\'AIME TROP…'], 430, 80, t); person(CX, 1280, 360); heart(CX, 1010, 90 * (1 + .06 * Math.sin(t * 7)), F(t, .4, .8), RED); bubble(CX, 770, 560, 110, '« TOUT VA BIEN. »', A5(t, d, .4), { size: 44 }); },
  retain2,
  (t, d) => { headline(['CEUX QUI T\'ONT VU', 'ÉCHOUER.', 'ET SONT RESTÉS.'], 410, 68, t, { colors: ['#fff', '#fff', RED] }); person(CX - 250, 1280, 340); person(CX + 250, 1280, 340); heart(CX, 1050, 80 * (1 + .07 * Math.sin(t * 7)), A5(t, d, .55), RED); },
  (t, d) => { text('NON.', CX, 700, 300, { alpha: F(t, .2, .6), color: RED, glowColor: REDG }); text('MAIS SANS TE COUPER', CX, 1000, 54, { alpha: A5(t, d, .35) }); text('LES AILES.', CX, 1110, 110, { alpha: A5(t, d, .6) }); },
  (t, d) => { headline(['GARDE-LES', 'TOUTE TA VIE.'], 430, 86, t); [-300, 0, 300].forEach((dx, i) => { person(CX + dx, 1280, 300, { alpha: F(t, .3 + i * .25, .6 + i * .25) }); heart(CX + dx, 960, 50 * (1 + .08 * Math.sin(t * 7 + i)), F(t, .8 + i * .25, 1.1 + i * .25), RED); }); },
  (t, d) => { headline(['LE RESTE ?', 'AUCUNE RÉPONSE.'], 430, 80, t, { colors: ['#fff', RED] }); phone(CX, 960, 420, 620, { blur: 20 }); [0, 1, 2].forEach(i => msg(CX - 40, 800 + i * 110, 300, 80, ['TU FAIS QUOI ?', 'TU DEVRAIS…', 'À TON AVIS ?'][i], false, A5(t, d, .1 + i * .2))); },
  (t, d) => cta(t, { title: ['QUI SONT', 'TES TROIS ?'], rows: [['?', 'DIS CE QU\'ELLES FONT']], delays: [.8], foot: null }),
  subscribe,
];

// ===== V23 — Le moment parfait n'existe pas =====
S5.v23 = [
  (t, d) => { hookIn(t); TAG(t, 6); G('LE MOMENT', 520, 130, t); G('PARFAIT', 670, 170, t, { delay: .15 }); G('N\'EXISTE PAS.', 830, 110, t, { delay: .3, color: RED, glowColor: REDG }); clockF(CX, 1140, 170, t * 3, F(t, .6, 1)); cross(CX, 1140, 220, seg(t, 2.2, 2.8), F(t, 2.2, 2.4)); },
  (t, d) => { headline(['J\'AI ATTENDU', 'D\'ÊTRE PRÊT.'], 430, 80, t); text('3 ANS.', CX, 760, 200, { alpha: F(t, .3, .7) }); gridDots(CX, 1060, 12, 3, 74, 14, (i, j, k) => F(t, .6 + k * .06, .8 + k * .06) * .9); text('JAMAIS PRÊT.', CX, 1250, 60, { alpha: A5(t, d, .65), color: RED, glowColor: REDG }); },
  (t, d) => { headline(['LE COURAGE ?', 'IL VIENT APRÈS.'], 430, 80, t, { colors: ['#fff', RED] }); text('L\'ACTION', CX, 860, 130, { alpha: A5(t, d, .25) }); arrow(CX, 960, CX, 1080, { alpha: A5(t, d, .45), lw: 10 }); text('LE COURAGE', CX, 1190, 130, { alpha: A5(t, d, .55) }); },
  retain,
  (t, d) => { headline(['TU ATTENDS :'], 430, 76, t); lines3(['PLUS D\'ARGENT', 'PLUS DE TEMPS', 'PLUS DE CONFIANCE'], 760, 160, 80, t, d, { k0: .1, dk: .25 }); },
  (t, d) => { text('D\'ABORD,', CX, 700, 100, { alpha: F(t, .2, .6) }); text('L\'ACTION.', CX, 840, 150, { alpha: F(t, .5, .9), color: RED, glowColor: REDG }); arrow(CX, 960, CX, 1070, { alpha: A5(t, d, .45), lw: 10 }); text('PUIS TOUT LE RESTE.', CX, 1190, 66, { alpha: A5(t, d, .6), maxW: 960 }); },
  (t, d) => { headline(['CHAQUE JOUR', 'D\'ATTENTE…'], 430, 84, t); text(String(Math.floor(365 * E.io(seg(t, .4, 3)))), CX, 900, 360, { alpha: F(t, .3, .7) }); text('JOURS PERDUS', CX, 1150, 70, { alpha: A5(t, d, .55), color: RED, glowColor: REDG }); },
  (t, d) => { text('ESSAYÉ', CX - 250, 760, 80, { alpha: F(t, .2, .6) }); check(CX - 250, 960, 130, seg(t, .6, 1.2), F(t, .4, .8)); text('HÉSITÉ', CX + 250, 760, 80, { alpha: A5(t, d, .35), color: RED, glowColor: REDG }); hourglass(CX + 250, 960, 130, (t * .25) % 1, A5(t, d, .4)); text('DES ANNÉES.', CX + 250, 1150, 50, { alpha: A5(t, d, .6), color: RED, glowColor: REDG, maxW: 440 }); text('PAS DE REGRET.', CX - 250, 1150, 50, { alpha: A5(t, d, .5), maxW: 440 }); },
  (t, d) => { headline(['PERSONNE NE SE', 'SENT PRÊT.'], 430, 82, t); for (let i = 0; i < 5; i++) { person(CX - 380 + i * 190, 1270, 230, { alpha: F(t, .3 + i * .1, .6 + i * .1) }); bubble(CX - 380 + i * 190, 1020, 110, 90, '?', A5(t, d, .15 + i * .1), { size: 56 }); } star(CX + 380, 880, 40 * E.back(seg(t, .6 * d, .6 * d + .4)), A5(t, d, .6), t * 2); },
  retain2,
  (t, d) => { headline(['ILS ONT JUSTE', 'COMMENCÉ.', 'EN TREMBLANT.'], 410, 76, t, { colors: ['#fff', '#fff', RED] }); person(CX + Math.sin(t * 38) * 5, 1270, 380); },
  (t, d) => { headline(['UNE CHOSE QUE', 'TU REPOUSSES', 'DEPUIS DES MOIS.'], 410, 66, t); gridDots(CX, 1060, 6, 1, 130, 34, (i, j, k) => F(t, .5 + i * .3, .8 + i * .3)); text('?', CX, 1250, 150, { alpha: A5(t, d, .6) }); },
  (t, d) => { headline(['LA PLUS PETITE', 'VERSION.'], 430, 86, t); ring(CX, 1010, 250, E.out(seg(t, .5, 4.5)), { alpha: 1 }); text('10 MIN', CX, 1010, 130, { alpha: F(t, .4, .8) }); },
  (t, d) => { text('DEMAIN', CX, 760, 150, { alpha: F(t, .2, .5) * .6 }); strike(CX, 760, 520, seg(t, .5, 1.0), 1); G('AUJOURD\'HUI.', 1010, 118, t - .9, { color: RED, glowColor: REDG, alpha: F(t, .9, 1.1) }); },
  (t, d) => cta(t, { title: ['CE QUE TU', 'REPOUSSES ?'], rows: [['1', 'ÉCRIS-LE ICI'], ['2', 'COMMENCE AUJOURD\'HUI']], delays: [.9, 2.8], foot: null }),
  subscribe,
];
Object.assign(window.SCENES, S5);
