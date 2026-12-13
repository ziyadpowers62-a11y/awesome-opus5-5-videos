// Series 2: 6 emotional "you" videos. Needs engine.js + scenes.js (CX, primitives).
// ---------- extra primitives ----------
function gtext(str, x, y, size, t, o = {}) {
  const k = Math.max(0, 1 - t * 2.2), f = Math.floor(t * 30);
  const dx = (rnd(f) - .5) * 44 * k;
  if (k > .02) text(str, x + dx + 9, y, size, Object.assign({}, o, { color: RED, glowColor: 'rgba(255,59,59,.9)', alpha: .85 * k * (o.alpha ?? 1) }));
  text(str, x - dx * .3, y, size, o);
}
function msg(x, y, w, h, str, sent, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha; glow(14);
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, h * .45);
  if (sent) { ctx.fillStyle = '#fff'; ctx.fill(); noGlow(); ctx.fillStyle = '#000'; }
  else { ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); noGlow(); ctx.fillStyle = '#fff'; }
  ctx.font = `800 ${h * .4}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '1px';
  ctx.fillText(str, x, y + 1); ctx.restore();
}
function dots(x, y, t, alpha = 1, r = 11) {
  ctx.save(); ctx.fillStyle = '#fff'; glow(12);
  for (let i = 0; i < 3; i++) { ctx.globalAlpha = alpha * (.3 + .7 * Math.max(0, Math.sin(t * 8 - i * .9))); ctx.beginPath(); ctx.arc(x + (i - 1) * r * 2.6, y, r, 0, 7); ctx.fill(); }
  ctx.restore();
}
function heart(x, y, s, alpha = 1, color = '#fff') {
  ctx.save(); ctx.globalAlpha *= alpha; glow(34, color === RED ? 'rgba(255,59,59,.95)' : 'rgba(255,255,255,.9)'); ctx.fillStyle = color;
  ctx.translate(x, y); ctx.scale(s / 100, s / 100);
  ctx.beginPath(); ctx.moveTo(0, 40); ctx.bezierCurveTo(-110, -30, -50, -100, 0, -45); ctx.bezierCurveTo(50, -100, 110, -30, 0, 40); ctx.fill(); ctx.restore();
}
function mask(x, y, r, alpha = 1, off = 0) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y - off); ctx.rotate(off * .004);
  glow(18); ctx.strokeStyle = '#fff'; ctx.fillStyle = '#000'; ctx.lineWidth = r * .09;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-r * .35, -r * .2, r * .09, 0, 7); ctx.arc(r * .35, -r * .2, r * .09, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(0, r * .05, r * .5, .15 * Math.PI, .85 * Math.PI); ctx.stroke(); ctx.restore();
}
function bars(x, y, t, n, w, h, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha; glow(20); ctx.fillStyle = '#fff';
  for (let i = 0; i < n; i++) { const a = .25 + .75 * Math.abs(Math.sin(t * 6 + i * .9) * Math.cos(t * 3.1 + i * .37)); const bh = h * a; ctx.beginPath(); ctx.roundRect(x + (i - (n - 1) / 2) * w * 1.7 - w / 2, y - bh / 2, w, bh, w / 2); ctx.fill(); }
  ctx.restore();
}
function typed(str, t, t0, speed) { return str.slice(0, Math.max(0, Math.min(str.length, Math.floor((t - t0) * speed)))); }
function inputBar(x, y, w, str, t, alpha = 1, sendLit = 0) {
  ctx.save(); ctx.globalAlpha *= alpha; glow(10); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 38, w, 76, 38); ctx.stroke(); noGlow();
  ctx.fillStyle = '#fff'; ctx.font = `700 34px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '1px';
  ctx.fillText(str + (Math.floor(t * 2.5) % 2 === 0 && sendLit < .5 ? '|' : ''), x - w / 2 + 30, y + 2);
  ctx.globalAlpha *= (.35 + .65 * sendLit); glow(sendLit * 30); ctx.beginPath(); ctx.arc(x + w / 2 - 44, y, 26, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); noGlow();
  ctx.strokeStyle = '#000'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + w / 2 - 44, y + 10); ctx.lineTo(x + w / 2 - 44, y - 10); ctx.moveTo(x + w / 2 - 54, y - 1); ctx.lineTo(x + w / 2 - 44, y - 11); ctx.lineTo(x + w / 2 - 34, y - 1); ctx.stroke();
  ctx.restore();
}
function bigPhone(alpha = 1, who) {
  phone(CX, 900, 520, 900, { alpha, blur: 22 });
  if (who) text(who, CX, 520, 34, { weight: 800, ls: 6, alpha: alpha * .8, blur: 8 });
}
function retain(t, d) {
  const a = E.out(seg(t, 0, .3));
  for (let i = 0; i < 3; i++) { const k = (t * .8 + i / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - k) * .45 * a; glow(20); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(CX, 780, 120 + k * 330, 0, 7); ctx.stroke(); ctx.restore(); }
  eye(CX, 780, 160, .15 + .85 * E.back(seg(t, 0, .5)), a);
  pill('SI T\'ES ENCORE LÀ', CX, 1130, seg(t, .3, .55), 46);
  headline('C\'EST QUE ÇA TE PARLE.', 1245, 56, t, { delay: .75 });
  flash(t, 0, .12, .25);
}
function hookIn(t) { // quick black-silence + impact feel at the very start of every hook
  const [sx, sy] = shake(t, 0, .45, 30); ctx.translate(sx, sy); flash(t, 0, .22, .95);
}
const hold = (t, d, k = .25) => 1 - seg(t, d - k, d);
function arcLine(x1, y1, x2, y2, bend, o = {}) {
  ctx.save(); ctx.globalAlpha *= (o.alpha ?? 1); glow(o.blur ?? 12); ctx.strokeStyle = o.color ?? '#fff'; ctx.lineWidth = o.lw ?? 4; ctx.lineCap = 'round'; if (o.dash) ctx.setLineDash(o.dash);
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 - bend, x2, y2); ctx.stroke(); ctx.restore();
}

const S2 = {};

// =============== V4 : LE MESSAGE JAMAIS ENVOYÉ ===============
S2.v4 = [
  // 0 HOOK
  (t, d) => {
    hookIn(t);
    pill('CETTE CONVERSATION', CX, 470, E.out(seg(t, .05, .3)), 40);
    const n = t < .6 ? 0 : Math.min(4, 1 + Math.floor((t - .6) / .6));
    const tc = .6 + (n - 1) * .6, pop = 1 + .22 * (1 - E.out(seg(t, tc, tc + .18)));
    if (n > 0) gtext(String(n), CX, 830, 440, t - tc, { scale: pop, blur: 60 });
    text('FOIS', CX, 1075, 120, { color: RED, glowColor: 'rgba(255,59,59,.9)', alpha: seg(t, .6, .8) });
    headline('ET RIEN ÉCRIT.', 1235, 88, t, { delay: 3.1 });
    phone(CX - 330, 1090, 70, 120, { alpha: .35 * seg(t, 0, .3), lit: .2 });
  },
  // 1 taper / effacer / reposer
  (t, d) => {
    const lower = E.in(seg(t, 3.0, 4.0));
    ctx.save(); ctx.translate(0, lower * 700); ctx.globalAlpha *= 1 - lower;
    bigPhone(1, 'MESSAGES');
    msg(CX - 70, 640, 280, 70, 'ÇA FAIT LONGTEMPS', false, .35); msg(CX + 90, 740, 200, 70, 'OUI…', true, .35);
    const full = 'Salut, ça fait longtemps…';
    const s = t < 1.5 ? typed(full, t, .3, 18) : full.slice(0, Math.max(0, full.length - Math.floor((t - 1.7) * 32)));
    inputBar(CX, 1180, 440, s, t);
    ctx.restore();
    text('TU L\'EFFACES.', CX, 340, 70, { alpha: E.out(seg(t, 1.6, 1.9)) * (1 - seg(t, 2.8, 3.0)), color: RED, glowColor: 'rgba(255,59,59,.9)' });
  },
  // 2 pas maintenant
  (t, d) => {
    gtext('“PAS', CX, 520, 140, t, { alpha: E.out(seg(t, 0, .2)) }); gtext('MAINTENANT.”', CX, 680, 120, t - .15, { alpha: E.out(seg(t, .15, .35)), maxW: 940 });
    phone(CX, 1330, 200, 110, { rot: .08, alpha: .45, blur: 6 });
    person(CX - 190, 1200, 230, { label: 'TOI' });
    const b = E.back(seg(t, .7, 1.0)); if (b > 0) bubble(CX - 190, 880, 130, 80, '', clamp(b)); dots(CX - 190, 880, t, clamp(b) * .9, 9);
  },
  retain,
  // 4 de l'autre côté
  (t, d) => {
    pill('DE L\'AUTRE CÔTÉ', CX, 440, E.out(seg(t, 0, .3)), 42);
    person(CX - 300, 1260, 250, { label: 'TOI' });
    const r = E.out(seg(t, .5, 1.1));
    person(CX + 300, 1260, 250, { alpha: r, label: 'QUELQU\'UN' });
    arcLine(CX - 230, 980, CX + 230, 980, 150, { dash: [14, 14], alpha: .6 * r });
    const k = (t * .6) % 1; if (r > .5) { ctx.save(); glow(24); ctx.fillStyle = '#fff'; const px = lerp(CX - 230, CX + 230, k); ctx.beginPath(); ctx.arc(px, 980 - 150 * 4 * k * (1 - k) * .5 * 1.0, 11, 0, 7); ctx.fill(); ctx.restore(); }
    phone(CX - 300, 1010, 70, 120, { lit: .3, rot: -.1 }); phone(CX + 300, 1010, 70, 120, { lit: .3, rot: .1, alpha: r });
    dots(CX - 300, 850, t, E.out(seg(t, 1.2, 1.5))); dots(CX + 300, 850, t, r * E.out(seg(t, 1.2, 1.5)));
    text('EXACTEMENT LA MÊME CHOSE', CX, 600, 40, { weight: 800, alpha: E.out(seg(t, 2.2, 2.6)), ls: 3 });
  },
  // 5 ouvre / tape / efface
  (t, d) => {
    const w = ['ELLE OUVRE.', 'ELLE TAPE.', 'ELLE EFFACE.'], i = Math.min(2, Math.floor(t / 1.25)), lt = t - i * 1.25;
    gtext(w[i], CX, 340, 90, lt, { color: i === 2 ? RED : '#fff', glowColor: i === 2 ? 'rgba(255,59,59,.9)' : undefined });
    bigPhone(1, 'CETTE PERSONNE');
    msg(CX - 50, 640, 300, 70, 'DERNIER MESSAGE : TOI', false, .35);
    const full = 'Hey, tu me manques…';
    const s = i === 0 ? '' : i === 1 ? typed(full, lt, .1, 16) : full.slice(0, Math.max(0, full.length - Math.floor(lt * 30)));
    inputBar(CX, 1180, 440, s, t);
    if (i === 0) dots(CX, 900, t, 0);
  },
  // 6 vous attendez
  (t, d) => {
    headline(['QUI ÉCRIRA', 'EN PREMIER ?'], 440, 88, t);
    person(CX - 330, 1230, 220, { label: 'TOI' }); person(CX + 330, 1230, 220);
    phone(CX - 330, 1000, 70, 120, { lit: .3 }); phone(CX + 330, 1000, 70, 120, { lit: .3 });
    hourglass(CX, 1010, 110, (t * .35) % 1);
    dots(CX - 330, 860, t, 1, 9); dots(CX + 330, 860, t + .5, 1, 9);
  },
  // 7 outro
  (t, d) => {
    gtext('ÉCRIS-LUI.', CX, 340, 130, t, { scale: lerp(1.7, 1, E.out(seg(t, 0, .2))), blur: 50 });
    bigPhone(1);
    const sendAt = 2.1, sent = t > sendAt;
    const full = 'Salut.';
    const s = sent ? '' : typed(full, t, 1.0, 7);
    inputBar(CX, 1180, 440, s, t, 1, E.out(seg(t, 1.6, sendAt)) * (sent ? 0 : 1));
    if (!sent && t > 1.0) { }
    const k = E.io(seg(t, sendAt, sendAt + .5));
    if (sent) msg(CX + 110, lerp(1180, 760, k), 190, 74, 'Salut.', true, 1);
    const rep = E.back(seg(t, 3.0, 3.3));
    if (rep > 0) { dots(CX - 110, 880, t, clamp(rep), 10); }
    if (t > 4.0) { const h = E.back(seg(t, 4.0, 4.5)); heart(CX, 1010, 90 * clamp(h) + 10 * Math.sin(t * 6), clamp(h), RED); }
    flash(t, sendAt, .2, .3);
  },
];

// =============== V5 : ÇA VA ===============
S2.v5 = [
  // 0 HOOK
  (t, d) => {
    hookIn(t);
    pill('AUJOURD\'HUI', CX, 460, E.out(seg(t, .05, .3)), 40);
    gtext('7', CX, 770, 460, t, { scale: lerp(1.5, 1, E.out(seg(t, 0, .2))), blur: 60 });
    gtext('MENSONGES.', CX, 1040, 112, t - .1, { color: RED, glowColor: 'rgba(255,59,59,.9)', alpha: E.out(seg(t, .1, .3)) });
    for (let i = 0; i < 7; i++) { const a = E.back(seg(t, .9 + i * .3, 1.15 + i * .3)); if (a > 0) { const c = i % 4, r = Math.floor(i / 4); bubble(CX - 300 + c * 200 + (r ? 100 : 0), 1215 + r * 110, 170, 74, 'ÇA VA', clamp(a), { size: 28 }); } }
  },
  // 1 ça va x3
  (t, d) => {
    person(CX, 1300, 320);
    mask(CX, 1300 - 320 * .78, 78, 1);
    [[CX - 250, 640, .1], [CX + 240, 800, .9], [CX - 160, 960, 1.7]].forEach(([x, y, at]) => { const b = E.back(seg(t, at, at + .25)); if (b > 0) bubble(x, y, 250, 100, 'ÇA VA', clamp(b), { size: 44 }); });
  },
  // 2 le mot le plus faux
  (t, d) => {
    headline(['LE MOT', 'LE PLUS FAUX'], 430, 84, t, { colors: ['#fff', RED] });
    text('ÇA VA', CX, 930, 260, { alpha: E.out(seg(t, .3, .6)) });
    const k = E.out(seg(t, 1.0, 1.5)); line(CX - 340, 940 + 40, CX - 340 + 680 * k, 940 - 40, { color: RED, lw: 18, blur: 30 });
    flash(t, 1.0, .15, .3);
  },
  retain,
  // 4 derrière chaque ça va
  (t, d) => {
    const crack = seg(t, .5, 1.0);
    ctx.save(); ctx.translate(0, -crack * 40); bubble(CX, 640, 440, 160, 'ÇA VA', 1, { size: 80 }); ctx.restore();
    if (crack > 0) { ctx.save(); glow(14); ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.globalAlpha = crack; ctx.beginPath(); ctx.moveTo(CX - 40, 570 - crack * 40); ctx.lineTo(CX - 5, 620); ctx.lineTo(CX - 60, 650); ctx.lineTo(CX, 710); ctx.stroke(); ctx.restore(); }
    ['J\'EN PEUX PLUS', 'J\'AI PEUR', 'JE ME SENS SEUL'].forEach((s, i) => text(s, CX, 900 + i * 120, 58, { alpha: E.out(seg(t, 1.0 + i * .55, 1.4 + i * .55)) * .85, weight: 800, blur: 14, ls: 3 }));
  },
  // 5 quelqu'un autour de toi
  (t, d) => {
    pill('QUELQU\'UN AUTOUR DE TOI', CX, 450, E.out(seg(t, 0, .3)), 38);
    for (let i = 0; i < 5; i++) { const x = 140 + i * 200, hi = (i === 0 || i === 3); person(x, 1230, 170, { alpha: hi ? 1 : .35, glow: hi, label: i === 0 ? 'TOI' : null }); }
    [[140, .5], [740, 1.6]].forEach(([x, at]) => { const b = E.back(seg(t, at, at + .25)); if (b > 0) bubble(x, 1010, 170, 80, 'ÇA VA', clamp(b), { size: 30 }); });
    arcLine(140, 880, 740, 880, 120, { dash: [10, 14], alpha: .7 * seg(t, 1.9, 2.3) });
    text('PAREIL', CX - 0, 760, 56, { alpha: E.out(seg(t, 2.2, 2.6)), color: RED, glowColor: 'rgba(255,59,59,.9)' });
  },
  // 6 attend qu'on lui demande deux fois
  (t, d) => {
    person(CX, 1280, 330);
    const slip = E.in(seg(t, 1.9, 3.0));
    mask(CX, 1280 - 330 * .78, 80, 1 - slip, slip * 140);
    const b = E.back(seg(t, .3, .6)); if (b > 0) bubble(CX - 200, 690, 250, 100, 'ÇA VA', clamp(b), { size: 44 });
    const c = E.back(seg(t, 1.2, 1.5)); if (c > 0) msg(CX + 170, 860, 330, 90, 'VRAIMENT ?', true, clamp(c));
    if (t > 2.4) heart(CX, 1000, 70 * E.back(seg(t, 2.4, 2.8)), 1, RED);
  },
  // 7 outro
  (t, d) => {
    gtext('DEMANDE-LUI', CX, 440, 108, t, { scale: lerp(1.5, 1, E.out(seg(t, 0, .2))) }); gtext('DEUX FOIS.', CX, 570, 128, t - .1, { color: RED, glowColor: 'rgba(255,59,59,.9)' });
    const m1 = E.back(seg(t, .8, 1.1)), m2 = E.back(seg(t, 1.7, 2.0));
    if (m1 > 0) msg(CX - 160, 800, 330, 90, 'ÇA VA ?', true, clamp(m1)); if (m2 > 0) msg(CX - 160, 920, 330, 90, 'VRAIMENT, ÇA VA ?', true, clamp(m2));
    person(CX + 220, 1300, 300);
    const un = E.in(seg(t, 2.6, 3.3)); mask(CX + 220, 1300 - 300 * .78, 74, 1 - un, un * 150);
    if (t > 3.3) heart(CX + 220, 1000, 90 * E.back(seg(t, 3.3, 3.8)), 1, RED);
  },
];

// =============== V6 : TES PARENTS ===============
S2.v6 = [
  // 0 HOOK
  (t, d) => {
    hookIn(t);
    gtext('COMBIEN DE FOIS', CX, 520, 96, t, { scale: lerp(1.5, 1, E.out(seg(t, 0, .2))), blur: 50 });
    headline(['TU VAS ENCORE VOIR', 'TES PARENTS ?'], 690, 70, t, { delay: 1.0 });
    person(CX - 130, 1330, 340, { color: '#ddd', alpha: E.out(seg(t, .6, 1.2)) }); person(CX + 130, 1330, 300, { color: '#ddd', alpha: E.out(seg(t, .8, 1.4)) });
    if (t > 3.7) gtext('COMPTE.', CX, 880, 150, t - 3.7, { color: RED, glowColor: 'rgba(255,59,59,.9)', scale: lerp(1.6, 1, E.out(seg(t, 3.7, 3.9))) });
  },
  // 1 10 x 20 = 200
  (t, d) => {
    text('10', CX - 190, 560, 190, { alpha: E.out(seg(t, .1, .35)) }); text('FOIS PAR AN', CX + 140, 585, 52, { alpha: E.out(seg(t, .1, .35)), weight: 800 });
    text('×', CX, 730, 90, { alpha: E.out(seg(t, .7, .9)) });
    text('20', CX - 190, 900, 190, { alpha: E.out(seg(t, .9, 1.15)) }); text('ANS', CX + 80, 925, 52, { alpha: E.out(seg(t, .9, 1.15)), weight: 800 });
    line(CX - 340, 1040, CX + 340, 1040, { alpha: seg(t, 1.5, 1.7), lw: 6 });
    if (t > 1.7) counter(200 * E.out(seg(t, 1.7, 2.6)), CX, 1220, 300, { color: RED, glowColor: 'rgba(255,59,59,.9)', fmt: v => Math.round(v) });
  },
  // 2 200 pas 2000
  (t, d) => {
    const cols = 50, rows = 40, sp = 18, x0 = CX - (cols - 1) * sp / 2, y0 = 620;
    const lit = E.io(seg(t, .9, 1.8));
    for (let i = 0; i < cols * rows; i++) {
      const c = i % cols, r = Math.floor(i / cols), on = i < 200 * lit; ctx.save();
      ctx.globalAlpha = on ? 1 : .2 * E.out(seg(t, 0, .6)); ctx.fillStyle = on ? RED : '#fff'; if (on) glow(10, 'rgba(255,59,59,.9)');
      ctx.beginPath(); ctx.arc(x0 + c * sp, y0 + r * sp, on ? 6 : 3.5, 0, 7); ctx.fill(); ctx.restore();
    }
    text('200', CX, 460, 150, { color: RED, glowColor: 'rgba(255,59,59,.9)', alpha: E.out(seg(t, 1.9, 2.2)), scale: lerp(1.5, 1, E.out(seg(t, 1.9, 2.2))) });
    text('PAS 2 000', CX, 1370 - 20, 56, { alpha: E.out(seg(t, .5, .9)) * .7, weight: 800 });
  },
  retain,
  // 4 tu en perds une
  (t, d) => {
    headline(['“JE PASSERAI', 'LE MOIS PROCHAIN”'], 440, 62, t);
    const cols = 20, rows = 10, sp = 46, x0 = CX - (cols - 1) * sp / 2, y0 = 760;
    const lost = Math.floor(seg(t, .9, 3.2) * 9);
    for (let i = 0; i < 200; i++) {
      const c = i % cols, r = Math.floor(i / cols), gone = i < lost; let y = y0 + r * sp, a = 1, col = '#fff';
      if (gone) { const k = seg(t, .9 + i * (2.3 / 9), 1.4 + i * (2.3 / 9)); col = RED; y += k * k * 260; a = 1 - k; if (a <= 0) continue; }
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col; glow(gone ? 14 : 4, gone ? 'rgba(255,59,59,.9)' : 'rgba(255,255,255,.5)'); ctx.beginPath(); ctx.arc(x0 + c * sp, y, 10, 0, 7); ctx.fill(); ctx.restore();
    }
    text('-' + lost, CX, 1330, 110, { color: RED, glowColor: 'rgba(255,59,59,.9)', alpha: seg(t, 1.0, 1.2) });
  },
  // 5 ils comptent aussi
  (t, d) => {
    headline(['ILS COMPTENT', 'AUSSI.'], 440, 90, t, { colors: ['#fff', RED] });
    hourglass(CX, 880, 150, E.io(seg(t, .2, 3.3)) * .85);
    person(CX - 210, 1330, 330, { color: '#ddd' }); person(CX + 210, 1330, 300, { color: '#ddd' });
  },
  // 6 appelle-les
  (t, d) => {
    const rg = Math.sin(t * 38) * .03 * (1 - seg(t, 2.2, 2.6));
    for (let i = 0; i < 3; i++) { const k = (t * .9 + i / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - k) * .5; glow(18); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(CX, 880, 230 + k * 280, 0, 7); ctx.stroke(); ctx.restore(); }
    ctx.save(); ctx.translate(CX, 880); ctx.rotate(rg); ctx.translate(-CX, -880);
    phone(CX, 880, 400, 700, { lit: .1 });
    text('MAMAN', CX, 800, 96, { alpha: E.out(seg(t, .2, .5)) }); text('PAPA', CX, 930, 60, { alpha: .6 * E.out(seg(t, .4, .7)), weight: 800 });
    heart(CX, 1060, 70, E.out(seg(t, .6, .9)), RED);
    ctx.restore();
    pill('APPELLE-LES CE SOIR', CX, 470, E.out(seg(t, .1, .4)), 44);
  },
  // 7 outro
  (t, d) => {
    headline(['JUSTE POUR', 'ENTENDRE', 'LEUR VOIX.'], 480, 100, t, { colors: ['#fff', '#fff', RED] });
    bars(CX, 1010, t, 15, 20, 280, E.out(seg(t, .4, .8)));
    heart(CX, 1010, 70 + 8 * Math.sin(t * 5), E.out(seg(t, 1.0, 1.4)) * .9, RED);
  },
];

// =============== V7 : QUELQU'UN TE REGARDE ===============
S2.v7 = [
  // 0 HOOK
  (t, d) => {
    hookIn(t);
    const open = E.back(seg(t, .05, .5));
    for (let i = 0; i < 3; i++) { const k = (t * .8 + i / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - k) * .4; glow(20); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(CX, 780, 200 + k * 360, 0, 7); ctx.stroke(); ctx.restore(); }
    eye(CX + Math.sin(t * 1.2) * 14, 780, 270, clamp(open), 1);
    gtext('QUELQU\'UN TE REGARDE', CX, 440, 70, t, { maxW: 960 });
    gtext('EN CE MOMENT', CX, 1130, 104, t - .2, { color: RED, glowColor: 'rgba(255,59,59,.9)', alpha: E.out(seg(t, .5, .8)) });
    headline('ET VOUDRAIT AVOIR TA VIE.', 1260, 50, t, { delay: 2.4 });
  },
  // 1 tu ne le sais pas
  (t, d) => {
    headline(['TU NE LE SAIS PAS.'], 440, 80, t);
    spotlight(CX - 180, 640, 1240, 340, E.out(seg(t, 0, .4)));
    person(CX - 180, 1230, 230, { label: 'TOI' });
    const a = E.out(seg(t, .6, 1.2));
    person(CX + 290, 1180, 120, { alpha: .55 * a, glow: false }); eye(CX + 290, 940, 44, 1, a);
    const b = E.back(seg(t, 1.4, 1.8)); if (b > 0) { bubble(CX + 250, 800, 260, 130, '', clamp(b)); person(CX + 250, 850, 60, { alpha: clamp(b) }); star(CX + 300, 780, 26 * clamp(b), clamp(b)); }
  },
  retain,
  // 3 toi aussi tu regardes
  (t, d) => {
    person(CX - 300, 1230, 200, { label: 'TOI' });
    const r = E.out(seg(t, .5, 1.0)); spotlight(CX + 250, 700, 1240, 300, r); person(CX + 250, 1230, 250, { alpha: r }); star(CX + 250, 720, 50 * r, r, t);
    eye(CX - 300, 960, 46, 1, 1); arrow(CX - 240, 990, CX + 130, 1060, { lw: 4, alpha: .8 * seg(t, .7, 1.1), dash: undefined });
    const b = E.back(seg(t, 1.4, 1.8)); if (b > 0) bubble(CX - 90, 680, 600, 120, 'LUI, IL A DE LA CHANCE', clamp(b), { size: 38 });
  },
  // 4 coulisses vs meilleurs moments
  (t, d) => {
    const L = E.out(seg(t, 0, .5)), R = E.out(seg(t, .9, 1.4));
    pill('TES COULISSES', CX - 250, 520, L, 34); pill('SES MEILLEURS MOMENTS', CX + 250, 520, R, 26);
    ctx.save(); ctx.globalAlpha = L; glow(8); ctx.strokeStyle = '#999'; ctx.lineWidth = 4; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(CX - 400 + rnd(i) * 300, 700 + rnd(i + 9) * 380); ctx.lineTo(CX - 400 + rnd(i + 3) * 300, 700 + rnd(i + 12) * 380); ctx.stroke(); } ctx.restore();
    person(CX - 250, 1180, 160, { alpha: L * .7, color: '#aaa', glow: false });
    spotlight(CX + 250, 700, 1240, 300, R); person(CX + 250, 1180, 160, { alpha: R }); star(CX + 250, 740, 46 * R, R, t);
    text('VS', CX, 900, 70, { alpha: R, color: RED, glowColor: 'rgba(255,59,59,.9)' });
  },
  // 5 lui fait pareil
  (t, d) => {
    headline('LUI AUSSI.', 440, 100, t);
    for (let i = 0; i < 6; i++) { const x = 90 + i * 180, a = E.out(seg(t, .2 + i * .2, .5 + i * .2)); person(x, 1180, 130, { alpha: a * (i === 0 ? 1 : .8), label: i === 0 ? 'LUI' : null, glow: i === 0 }); if (i < 5) { eye(x + 90, 1000, 26, 1, a); arrow(x + 40, 1040, x + 130, 1040, { lw: 3, head: 14, alpha: a * .8 }); } }
  },
  // 6 tout le monde envie tout le monde
  (t, d) => {
    headline(['TOUT LE MONDE ENVIE', 'TOUT LE MONDE.'], 440, 64, t);
    const n = 7, R = 300, cy = 940;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + t * .5 - Math.PI / 2, x = CX + Math.cos(a) * R, y = cy + Math.sin(a) * R; person(x, y + 40, 100, { alpha: E.out(seg(t, i * .1, i * .1 + .3)) }); const b = a + Math.PI * 2 / n * .5; arcLine(CX + Math.cos(a + .18) * R, cy + Math.sin(a + .18) * R, CX + Math.cos(a + Math.PI * 2 / n - .22) * R, cy + Math.sin(a + Math.PI * 2 / n - .22) * R, -30, { lw: 3, alpha: .6 * seg(t, .8, 1.2), blur: 6 }); }
    eye(CX, cy, 60, 1, seg(t, .6, 1));
  },
  // 7 outro
  (t, d) => {
    headline('CE QUE TU AS LÀ', 430, 66, t);
    for (let i = 0; i < 3; i++) { const k = (t * .7 + i / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - k) * .5; glow(20); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(CX, 900, 100 + k * 330, 0, 7); ctx.stroke(); ctx.restore(); }
    spotlight(CX, 560, 1240, 420, E.out(seg(t, 0, .5)));
    person(CX, 1230, 280, { label: 'TOI' }); star(CX, 800, 80 + 6 * Math.sin(t * 4), E.out(seg(t, .6, 1.0)), t * .5);
    text('QUELQU\'UN PRIE POUR L\'AVOIR.', CX, 620, 44, { alpha: E.out(seg(t, 1.0, 1.4)), weight: 800 });
    gtext('REGARDE-LE.', CX, 1330 - 0, 1, t, { alpha: 0 });
    if (t > 2.6) { gtext('REGARDE-LE.', CX, 1360, 120, t - 2.6, { scale: lerp(1.4, 1, E.out(seg(t, 2.6, 2.85))), color: '#fff' }); flash(t, 2.6, .2, .4); }
  },
];

// =============== V8 : LA VOIX DANS TA TÊTE ===============
S2.v8 = [
  // 0 HOOK
  (t, d) => {
    hookIn(t);
    gtext('UNE PERSONNE', CX, 450, 104, t, { scale: lerp(1.5, 1, E.out(seg(t, 0, .2))), blur: 50 });
    headline(['TU LUI PARLES', 'DURement'.toUpperCase()], 600, 74, t, { delay: .9, colors: ['#fff', RED] });
    person(CX, 1250, 330, { color: '#555', glow: false });
    text('?', CX, 1250 - 330 * .78, 150, { alpha: E.out(seg(t, .5, .8)) });
    ['NUL', 'IDIOT', 'PAS ASSEZ', 'RATÉ'].forEach((s, i) => { const a = E.back(seg(t, 1.3 + i * .35, 1.55 + i * .35)); if (a > 0) text(s, [CX - 260, CX + 250, CX - 230, CX + 240][i], [1010, 1070, 1230, 1290][i], 52, { color: RED, glowColor: 'rgba(255,59,59,.9)', alpha: clamp(a), scale: clamp(a) }); });
  },
  // 1 c'est toi
  (t, d) => {
    const k = E.out(seg(t, 0, .4));
    ctx.save(); glow(26); ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.globalAlpha = k; ctx.beginPath(); ctx.roundRect(CX - 230, 640, 460, 700, 230); ctx.stroke(); ctx.restore();
    person(CX, 1250, 330, { alpha: k * .9 });
    ctx.save(); ctx.globalAlpha = k * .22; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(CX - 230, 700); ctx.lineTo(CX - 100, 700); ctx.lineTo(CX - 230, 900); ctx.fill(); ctx.restore();
    gtext('C\'EST TOI.', CX, 480, 140, t - .1, { scale: lerp(1.6, 1, E.out(seg(t, .1, .3))) });
  },
  // 2 nul / en retard / pas assez
  (t, d) => {
    const words = [['NUL.', .3, 560], ['EN RETARD.', 2.2, 740], ['PAS ASSEZ.', 4.1, 920]];
    let n = 0; words.forEach(([w, at]) => { if (t > at) n++; });
    person(CX, 1330 + n * 6, 300, { rot: 0 });
    words.forEach(([w, at, y]) => { const k = seg(t, at, at + .18); if (k <= 0) return; const yy = lerp(y - 260, y, E.in(k)); gtext(w, CX, yy, 118, t - at, { color: RED, glowColor: 'rgba(255,59,59,.9)', maxW: 940 }); if (k >= 1 && t - at < .25) { const [sx, sy] = shake(t, at + .18, .25, 14); } });
    flash(t, .48, .1, .2); flash(t, 2.4, .1, .2); flash(t, 4.3, .1, .2);
  },
  retain,
  // 4 un ami te dit ça
  (t, d) => {
    pill('IMAGINE', CX, 440, E.out(seg(t, 0, .3)), 42);
    person(CX - 260, 1280, 290, { label: 'UN AMI' }); person(CX + 270, 1280, 260, { label: 'TOI' });
    const b = E.back(seg(t, .5, .8)); if (b > 0) bubble(CX - 160, 860, 420, 130, 'T\'ES NUL.', clamp(b), { size: 56 });
    const c = E.back(seg(t, 1.3, 1.6)); if (c > 0) bubble(CX - 130, 1010, 400, 100, 'T\'ES EN RETARD.', clamp(c), { size: 36 });
  },
  // 5 tu partirais
  (t, d) => {
    const bye = E.io(seg(t, .3, 2.0));
    person(CX - 260, 1280, 290, { label: 'UN AMI' });
    person(CX + 270 + bye * 420, 1280, 260, { alpha: 1 - bye * .9, label: bye < .1 ? 'TOI' : null });
    const x = E.back(seg(t, 1.3, 1.6)); if (x > 0) { ctx.save(); ctx.globalAlpha = clamp(x); glow(20, 'rgba(255,59,59,.9)'); ctx.strokeStyle = RED; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(CX - 260, 880, 90, 0, 7); ctx.moveTo(CX - 322, 818); ctx.lineTo(CX - 198, 942); ctx.stroke(); ctx.restore(); }
    text('PLUS JAMAIS.', CX, 480, 100, { alpha: E.out(seg(t, 1.5, 1.9)), color: RED, glowColor: 'rgba(255,59,59,.9)' });
  },
  // 6 toute la journée
  (t, d) => {
    headline(['ET POURTANT,', 'TOUTE LA JOURNÉE.'], 430, 74, t);
    ring(CX, 960, 250, E.io(seg(t, .3, 2.6)), { lw: 22, color: RED });
    for (let h = 0; h < 24; h++) { const a = h / 24 * Math.PI * 2 - Math.PI / 2; line(CX + Math.cos(a) * 285, 960 + Math.sin(a) * 285, CX + Math.cos(a) * 300, 960 + Math.sin(a) * 300, { lw: 3, alpha: .4, blur: 0 }); }
    person(CX, 1060, 190, { label: null });
    ['NUL', 'PAS ASSEZ', 'EN RETARD'].forEach((s, i) => { const k = ((t * .8 + i / 3) % 1); text(s, CX + (i - 1) * 90, 880 - k * 120, 34, { color: RED, glowColor: 'rgba(255,59,59,.9)', alpha: (1 - k) * seg(t, .2, .6) }); });
  },
  // 7 outro
  (t, d) => {
    const ph = E.out(seg(t, 0, .8));
    headline(['PARLE-TOI COMME', 'À QUELQU\'UN', 'QUE TU AIMES.'], 430, 74, t, { colors: ['#fff', '#fff', '#fff'] });
    for (let i = 0; i < 3; i++) { const k = (t * .6 + i / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - k) * .45 * ph; glow(20); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(CX, 1000, 90 + k * 340, 0, 7); ctx.stroke(); ctx.restore(); }
    spotlight(CX, 800, 1330, 420, ph);
    person(CX, 1300, 320, { label: 'TOI' });
    heart(CX, 1300 - 320 * .3, 70 * E.back(seg(t, 1.0, 1.5)) + 6 * Math.sin(t * 5), 1, RED);
  },
];

// =============== V9 : ELLE PENSE À TOI ===============
S2.v9 = [
  // 0 HOOK
  (t, d) => {
    hookIn(t);
    pill('TU CROIS QU\'ELLE T\'A OUBLIÉ', CX, 440, E.out(seg(t, .05, .3)), 34);
    gtext('ELLE PENSE', CX, 640, 130, t, { scale: lerp(1.5, 1, E.out(seg(t, 0, .2))), blur: 50 });
    gtext('À TOI.', CX, 800, 170, t - .15, { color: RED, glowColor: 'rgba(255,59,59,.9)', alpha: E.out(seg(t, .15, .4)) });
    person(CX - 330, 1290, 230, { label: 'TOI' }); person(CX + 330, 1290, 230);
    arcLine(CX - 250, 1100, CX + 250, 1100, 190, { dash: [12, 14], alpha: .6 });
    const k = (t * .5) % 1, px = lerp(CX - 250, CX + 250, k); heart(px, 1100 - 190 * 2 * k * (1 - k) * 1.0, 40, seg(t, 1.2, 1.6), RED);
  },
  // 1 plus de nouvelles
  (t, d) => {
    bigPhone(1, 'ELLE');
    msg(CX + 50, 700, 300, 70, 'À BIENTÔT !', true, .4);
    pill('IL Y A 8 MOIS', CX, 850, E.out(seg(t, .3, .6)), 34);
    text('AUCUN NOUVEAU MESSAGE', CX, 1010, 28, { weight: 800, alpha: .6 * E.out(seg(t, .9, 1.3)), ls: 1, blur: 8 });
    headline('PLUS DE NOUVELLES.', 340, 70, t, { delay: .1 });
  },
  // 2 elle a vu ta photo
  (t, d) => {
    headline(['ELLE A VU TA PHOTO.'], 340, 66, t);
    bigPhone(1);
    ctx.save(); glow(14); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(CX - 190, 640, 380, 330, 24); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(CX + 90, 730, 28, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(CX - 190, 960); ctx.lineTo(CX - 60, 800); ctx.lineTo(CX + 20, 890); ctx.lineTo(CX + 90, 840); ctx.lineTo(CX + 190, 960); ctx.fill(); ctx.restore();
    heart(CX + 150, 1010, 56 * E.back(seg(t, .6, .9)), 1, RED);
    const dA = seg(t, 1.2, 1.5) * (1 - seg(t, 2.1, 2.4)); dots(CX - 110, 1130, t, dA, 10);
    text('ELLE A FAILLI T\'ÉCRIRE.', CX, 1250 - 0, 36, { weight: 800, alpha: E.out(seg(t, 1.9, 2.3)), color: RED, glowColor: 'rgba(255,59,59,.9)', maxW: 520 });
  },
  retain,
  // 4 pudeur
  (t, d) => {
    text('INDIFFÉRENCE', CX, 640, 100, { alpha: E.out(seg(t, 0, .3)) * (1 - .6 * seg(t, 1.3, 1.6)), maxW: 940 });
    line(CX - 410, 640, CX - 410 + 820 * E.out(seg(t, .9, 1.3)), 640, { color: RED, lw: 14, blur: 26 });
    gtext('PUDEUR.', CX, 1000, 190, t - 1.7, { alpha: E.out(seg(t, 1.7, 2.0)), scale: lerp(1.5, 1, E.out(seg(t, 1.7, 2.0))), blur: 50 });
    heart(CX, 1190, 70 * E.back(seg(t, 2.3, 2.8)), 1, RED);
  },
  // 5 chacun sa vie
  (t, d) => {
    spotlight(CX - 300, 640, 1240, 300, E.out(seg(t, 0, .4))); spotlight(CX + 300, 640, 1240, 300, E.out(seg(t, 0, .4)));
    person(CX - 300, 1230, 220, { label: 'TOI' }); person(CX + 300, 1230, 220);
    const b1 = E.back(seg(t, .4, .7)), b2 = E.back(seg(t, 1.6, 1.9));
    if (b1 > 0) bubble(CX - 300, 900, 330, 100, 'ELLE A SA VIE.', clamp(b1), { size: 32 });
    if (b2 > 0) bubble(CX + 300, 900, 330, 100, 'TU AS TA VIE.', clamp(b2), { size: 32 });
    text('SA VIE', CX, 480, 80, { alpha: 0 });
  },
  // 6 vous attendez
  (t, d) => {
    headline(['VOUS ATTENDEZ', 'TOUS LES DEUX.'], 440, 74, t);
    const s = Math.sin(t * 3) * 12;
    person(CX - 330 + s, 1230, 220, { label: 'TOI' }); person(CX + 330 - s, 1230, 220);
    hourglass(CX, 960, 110, (t * .3) % 1);
    arrow(CX - 200, 1130, CX - 100, 1130, { lw: 4, alpha: .5 + .5 * Math.sin(t * 6) }); arrow(CX + 200, 1130, CX + 100, 1130, { lw: 4, alpha: .5 + .5 * Math.sin(t * 6 + 3) });
  },
  // 7 outro
  (t, d) => {
    gtext('SOIS LE', CX, 450, 120, t, { scale: lerp(1.5, 1, E.out(seg(t, 0, .2))) }); gtext('PREMIER.', CX, 600, 150, t - .1, { color: RED, glowColor: 'rgba(255,59,59,.9)' });
    const st = E.io(seg(t, .8, 2.2));
    person(CX - 330 + st * 250, 1230, 230, { label: st < .1 ? 'TOI' : null }); person(CX + 330 - st * 20, 1230, 230);
    arcLine(CX - 330 + st * 250 + 60, 1090, CX + 310, 1090, 90, { alpha: st, lw: 5 });
    if (t > 2.3) heart(CX - 40 + 0, 1000 - (t - 2.3) * 40, 70 * E.back(seg(t, 2.3, 2.7)), 1 - seg(t, 3.4, 4.2), RED);
    text('IL NE FAUT QU\'UNE PHRASE.', CX, 800, 44, { weight: 800, alpha: E.out(seg(t, 1.0, 1.4)) });
    flash(t, 2.2, .2, .3);
  },
];

Object.assign(window.SCENES, S2);
