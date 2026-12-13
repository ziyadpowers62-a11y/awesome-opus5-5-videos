// "First Paycheck" animatic — flat-illustration SVG scenes, one function per shot.
// Every frame is a pure function of global time t (seconds).
'use strict';
const W = 1080, H = 1920;

// ---------- helpers ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = k => k * k * (3 - 2 * k);
// piecewise smooth keyframes: [[t,v],...]
function key(t, ks) {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) {
    if (t <= ks[i][0]) {
      const [t0, v0] = ks[i - 1], [t1, v1] = ks[i];
      return lerp(v0, v1, smooth((t - t0) / (t1 - t0)));
    }
  }
  return ks[ks.length - 1][1];
}
let UID = 0;
const uid = p => `${p}${UID++}`;
function rand(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/'/g, '&#39;');

// ---------- cast ----------
const MOM = { name: 'mom', skin: '#7b4a2f', skinDark: '#5f3520', skinLight: '#8f5a3b', lip: '#5b2a20',
  hair: '#1c1411', style: 'bun', top: '#2f4b7a', topDark: '#253c63', cardigan: '#8e8983', cardDark: '#77726c',
  earrings: true, badge: true, seed: 1 };
const MARCUS = { name: 'marcus', skin: '#6c3f26', skinDark: '#52301c', skinLight: '#82513a', lip: '#4b2419',
  hair: '#140f0d', style: 'short', top: '#2f6b46', topDark: '#245638', tag: 'MARCUS', teen: true, seed: 2 };
const RUTH = { name: 'ruth', skin: '#efc5a4', skinDark: '#d9a383', skinLight: '#f6d6bc', lip: '#b0675b',
  hair: '#d9d5cf', style: 'curly', top: '#2f6b46', topDark: '#245638', tag: 'RUTH', glasses: true, seed: 3 };

// ---------- audio-driven state ----------
let LINES = [], FPS = 24;
function setLines(l, fps) { LINES = l; FPS = fps; }
function mouthOf(who, t) {
  for (const l of LINES) {
    if (l.who === who && t >= l.t && t < l.end) {
      const v = l.env[Math.floor((t - l.t) * FPS)] || 0;
      return v < 0.18 ? 0 : v < 0.55 ? 0.45 : 0.9; // limited-animation mouth positions
    }
  }
  return 0;
}
function blinkOf(seed, t) {
  const period = 3.1 + seed * 0.83, ph = (t + seed * 1.37) % period;
  return ph < 0.06 ? ph / 0.06 : ph < 0.13 ? 1 - (ph - 0.06) / 0.07 : 0;
}

// ---------- person ----------
function person(P, o) {
  const L = o.look ?? 0, cx = L * 8, fx = cx + L * 26;
  const gx = o.gx ?? L * 0.6, gy = o.gy ?? 0;
  const blink = Math.max(blinkOf(P.seed, o.t ?? 0), o.blink ?? 0);
  const lid = clamp(Math.max(o.lid ?? 0.12, blink));
  const s = [];
  s.push(body(P, o, L));
  // neck
  s.push(`<path d="M${cx - 40} 70 L${cx - 44} 172 Q${cx} 196 ${cx + 44} 172 L${cx + 40} 70 Z" fill="${P.skinDark}"/>`);
  s.push(hairBack(P, cx, L));
  // ears
  if (L < 0.55) s.push(`<ellipse cx="${cx - 92 + L * 12}" cy="12" rx="15" ry="25" fill="${P.skinDark}"/>`);
  if (L > -0.55) s.push(`<ellipse cx="${cx + 92 + L * 12}" cy="12" rx="15" ry="25" fill="${P.skinDark}"/>`);
  if (P.earrings) {
    if (L < 0.55) s.push(`<circle cx="${cx - 92 + L * 12}" cy="44" r="7" fill="none" stroke="#d8b25a" stroke-width="4"/>`);
    if (L > -0.55) s.push(`<circle cx="${cx + 92 + L * 12}" cy="44" r="7" fill="none" stroke="#d8b25a" stroke-width="4"/>`);
  }
  // head
  const jw = P.teen ? 40 : 46;
  s.push(`<path d="M${cx - 93} -10 C${cx - 97} -122 ${cx + 97} -122 ${cx + 93} -10 C${cx + 91} 58 ${cx + jw} 112 ${cx + L * 10} 118 C${cx - jw} 112 ${cx - 91} 58 ${cx - 93} -10 Z" fill="${P.skin}"/>`);
  // soft shading on far side
  const sh = L >= 0 ? -1 : 1;
  s.push(`<path d="M${cx + sh * 93} -10 C${cx + sh * 91} 58 ${cx + sh * jw} 112 ${cx + L * 10} 118 C${cx + sh * 60} 96 ${cx + sh * 80} 40 ${cx + sh * 78} -20 Z" fill="${P.skinDark}" opacity="0.35"/>`);
  // cheeks
  s.push(`<ellipse cx="${fx - 52}" cy="48" rx="22" ry="12" fill="#c0604f" opacity="${P.name === 'ruth' ? 0.18 : 0.08}"/>`);
  s.push(`<ellipse cx="${fx + 52}" cy="48" rx="22" ry="12" fill="#c0604f" opacity="${P.name === 'ruth' ? 0.18 : 0.08}"/>`);
  // eyes
  for (const side of [-1, 1]) {
    const far = (L > 0 && side < 0) || (L < 0 && side > 0);
    const k = far ? 1 - 0.35 * Math.abs(L) : 1;
    const ex = fx + side * 38 * (far ? 1 - 0.25 * Math.abs(L) : 1), ey = -2;
    const rx = 19 * k, ry = 12;
    const id = uid('e');
    s.push(`<clipPath id="${id}"><ellipse cx="${ex}" cy="${ey}" rx="${rx}" ry="${ry}"/></clipPath>`);
    s.push(`<ellipse cx="${ex}" cy="${ey}" rx="${rx}" ry="${ry}" fill="#f4ece2"/>`);
    s.push(`<g clip-path="url(#${id})">` +
      `<circle cx="${ex + gx * 9 * k}" cy="${ey + gy * 5}" r="9.5" fill="#2b1a12"/>` +
      `<circle cx="${ex + gx * 9 * k + 3}" cy="${ey + gy * 5 - 3.5}" r="2.8" fill="#fff"/>` +
      (o.wet ? `<rect x="${ex - rx}" y="${ey + ry - 4 * o.wet}" width="${rx * 2}" height="6" fill="#bcd6e6" opacity="${0.8 * o.wet}"/>` +
        `<circle cx="${ex + gx * 9 * k - 4}" cy="${ey + gy * 5 + 3}" r="${2.2 * o.wet}" fill="#fff" opacity="0.9"/>` : '') +
      `<rect x="${ex - rx - 2}" y="${ey - ry - 2}" width="${rx * 2 + 4}" height="${(ry * 2 + 2) * lid + 1}" fill="${P.skin}"/>` +
      `</g>`);
    const ly = ey - ry + (ry * 2) * lid;
    s.push(`<path d="M${ex - rx - 3} ${ly + 3} Q${ex} ${ly - 3} ${ex + rx + 3} ${ly + 2}" stroke="#1c120d" stroke-width="3.6" fill="none" stroke-linecap="round"/>`);
    if (P.name === 'mom') s.push(`<path d="M${ex - rx + 2} ${ey + ry + 7} Q${ex} ${ey + ry + 11} ${ex + rx - 2} ${ey + ry + 6}" stroke="${P.skinDark}" stroke-width="2.5" fill="none" opacity="0.8"/>`);
    // brows
    const bi = o.browIn ?? 0, bo = o.browOut ?? 0;
    const inner = ex - side * 14, outer = ex + side * 24;
    s.push(`<path d="M${outer} ${-34 - bo} Q${ex} ${-44 - (bi + bo) / 2 - 3} ${inner} ${-38 - bi}" stroke="${P.style === 'curly' ? '#a89f96' : P.hair}" stroke-width="8" fill="none" stroke-linecap="round"/>`);
    if (P.glasses) s.push(`<rect x="${ex - 28 * k}" y="${ey - 21}" width="${56 * k}" height="40" rx="14" fill="#ffffff" fill-opacity="0.07" stroke="#6b4a3a" stroke-width="4"/>`);
  }
  if (P.glasses) s.push(`<path d="M${fx - 10} -4 Q${fx} -10 ${fx + 10} -4" stroke="#6b4a3a" stroke-width="4" fill="none"/>`);
  // nose
  const nx = fx + L * 10;
  s.push(`<path d="M${nx - 3 + L * 6} 6 Q${nx + L * 14} 32 ${nx + L * 6} 44" stroke="${P.skinDark}" stroke-width="3" fill="none" opacity="0.6"/>`);
  s.push(`<path d="M${nx - 15} 42 Q${nx} 54 ${nx + 15} 42" stroke="${P.skinDark}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`);
  // mouth
  const mx = fx + L * 6, my = 78, m = o.mouth ?? 0, sm = o.smile ?? 0;
  if (m > 0.1) {
    const h = 8 + 22 * m, id = uid('m');
    const d = `M${mx - 23} ${my - sm * 4} Q${mx} ${my - 6} ${mx + 23} ${my - sm * 4} Q${mx} ${my + h} ${mx - 23} ${my - sm * 4} Z`;
    s.push(`<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="#3a1713"/>` +
      `<g clip-path="url(#${id})"><rect x="${mx - 20}" y="${my - 8}" width="40" height="8" fill="#efe8de"/><ellipse cx="${mx}" cy="${my + h}" rx="14" ry="8" fill="#a5544c"/></g>`);
    s.push(`<path d="${d}" fill="none" stroke="${P.lip}" stroke-width="3"/>`);
  } else {
    const pr = o.press ?? 0;
    s.push(`<path d="M${mx - 23 + pr * 3} ${my - sm * 6} Q${mx} ${my + 5 + sm * 7 - pr * 4} ${mx + 23 - pr * 3} ${my - sm * 6}" stroke="${P.lip}" stroke-width="${5.5 - pr * 2}" fill="none" stroke-linecap="round"/>`);
    s.push(`<path d="M${mx - 10} ${my + 13} Q${mx} ${my + 16} ${mx + 10} ${my + 13}" stroke="${P.skinDark}" stroke-width="3" fill="none" opacity="${0.7 - pr * 0.3}"/>`);
  }
  if (P.name === 'ruth') {
    s.push(`<path d="M${mx - 40} 52 Q${mx - 44} 76 ${mx - 34} 94" stroke="${P.skinDark}" stroke-width="3" fill="none" opacity="0.7"/>`);
    s.push(`<path d="M${mx + 40} 52 Q${mx + 44} 76 ${mx + 34} 94" stroke="${P.skinDark}" stroke-width="3" fill="none" opacity="0.7"/>`);
  }
  s.push(hairFront(P, cx, L));
  if (false && o.glow) s.push(`<ellipse cx="${cx}" cy="95" rx="90" ry="45" fill="#4f78b8" opacity="${0.35 * o.glow}" style="mix-blend-mode:screen" filter="url(#bl14)"/>`);
  if (o.tear) s.push(`<path d="M${fx - 40 * (L < 0 ? 0.75 : 1) - 6} ${14 + o.tear * 70} q-5 10 0 16 q5 -6 0 -16Z" fill="#cfe4f2" opacity="${Math.min(1, o.tear * 3) * 0.9}"/><path d="M${fx - 46} 14 L${fx - 46} ${14 + o.tear * 70}" stroke="#cfe4f2" stroke-width="2.5" opacity="0.45"/>`);
  const tx = o.x ?? 0, ty = (o.y ?? 0) + (o.nod ?? 0) * 10, sc = o.s ?? 1, rot = o.tilt ?? 0;
  return `<g transform="translate(${tx} ${ty}) scale(${sc}) rotate(${rot})">${s.join('')}</g>`;
}

function hairBack(P, cx, L) {
  if (P.style === 'bun') return `<circle cx="${cx - L * 72}" cy="-104" r="50" fill="${P.hair}"/><circle cx="${cx - L * 72 - 10}" cy="-116" r="16" fill="#3a2a22" opacity="0.5"/>`;
  if (P.style === 'curly') {
    let s = '';
    for (let a = 150; a <= 390; a += 20) {
      const r = (a * Math.PI) / 180;
      s += `<circle cx="${cx + Math.cos(r) * 100}" cy="${-22 + Math.sin(r) * 98}" r="30" fill="#c9c4be"/>`;
    }
    return s;
  }
  return '';
}
function hairFront(P, cx, L) {
  if (P.style === 'bun')
    return `<path d="M${cx - 96} -4 C${cx - 104} -134 ${cx + 104} -134 ${cx + 96} -4 C${cx + 86} -66 ${cx + 40} -84 ${cx + L * 26} -90 C${cx - 40} -84 ${cx - 86} -66 ${cx - 96} -4 Z" fill="${P.hair}"/>` +
      `<path d="M${cx - 78} -60 Q${cx - 92} -10 ${cx - 80} 30" stroke="${P.hair}" stroke-width="3" fill="none"/>`;
  if (P.style === 'short')
    return `<path d="M${cx - 94} -6 C${cx - 106} -138 ${cx + 106} -138 ${cx + 94} -6 L${cx + 88} -44 C${cx + 70} -70 ${cx + 30} -76 ${cx + L * 10} -76 C${cx - 30} -76 ${cx - 70} -70 ${cx - 88} -44 Z" fill="${P.hair}"/>` +
      `<path d="M${cx - 70} -100 Q${cx} -126 ${cx + 70} -100" stroke="#2c2420" stroke-width="6" fill="none" stroke-dasharray="3 9" opacity="0.8"/>`;
  if (P.style === 'curly') {
    let s = `<path d="M${cx - 96} -10 C${cx - 100} -126 ${cx + 100} -126 ${cx + 96} -10 C${cx + 80} -60 ${cx - 80} -60 ${cx - 96} -10Z" fill="${P.hair}"/>`;
    for (let a = 190; a <= 350; a += 18) {
      const r = (a * Math.PI) / 180;
      s += `<circle cx="${cx + Math.cos(r) * 86}" cy="${-30 + Math.sin(r) * 78}" r="24" fill="${P.hair}"/>`;
      s += `<path d="M${cx + Math.cos(r) * 86 - 10} ${-30 + Math.sin(r) * 78} q8 -8 16 0" stroke="#b9b3ac" stroke-width="3" fill="none"/>`;
    }
    return s;
  }
  return '';
}

function body(P, o, L) {
  const bx = L * 14, s = [];
  const torso = `M${bx - 58} 150 C${bx - 150} 160 ${bx - 205} 185 ${bx - 222} 270 L${bx - 245} 1100 L${bx + 245} 1100 L${bx + 222} 270 C${bx + 205} 185 ${bx + 150} 160 ${bx + 58} 150 Z`;
  s.push(`<path d="${torso}" fill="${P.top}"/>`);
  if (P.style === 'bun') {
    // scrubs V-neck + open cardigan + lanyard badge
    s.push(`<path d="M${bx - 58} 150 L${bx} 262 L${bx + 58} 150 Z" fill="${P.skinDark}"/>`);
    s.push(`<path d="M${bx - 58} 150 L${bx} 262 L${bx + 58} 150" stroke="${P.topDark}" stroke-width="10" fill="none"/>`);
    s.push(`<path d="M${bx - 80} 158 C${bx - 120} 300 ${bx - 96} 700 ${bx - 112} 1100 L${bx - 245} 1100 L${bx - 222} 270 C${bx - 205} 185 ${bx - 150} 160 ${bx - 80} 158 Z" fill="${P.cardigan}"/>`);
    s.push(`<path d="M${bx + 80} 158 C${bx + 120} 300 ${bx + 96} 700 ${bx + 112} 1100 L${bx + 245} 1100 L${bx + 222} 270 C${bx + 205} 185 ${bx + 150} 160 ${bx + 80} 158 Z" fill="${P.cardigan}"/>`);
    s.push(`<path d="M${bx - 112} 1100 C${bx - 96} 700 ${bx - 120} 300 ${bx - 80} 158" stroke="${P.cardDark}" stroke-width="6" fill="none"/>`);
    s.push(`<path d="M${bx + 112} 1100 C${bx + 96} 700 ${bx + 120} 300 ${bx + 80} 158" stroke="${P.cardDark}" stroke-width="6" fill="none"/>`);
    if (P.badge) s.push(`<path d="M${bx - 44} 160 L${bx - 30} 400 M${bx + 44} 160 L${bx - 8} 400" stroke="#2a2a2a" stroke-width="5"/><rect x="${bx - 52}" y="398" width="56" height="78" rx="6" fill="#f1f1ee"/><rect x="${bx - 44}" y="408" width="40" height="30" fill="#9db6cf"/><rect x="${bx - 44}" y="446" width="40" height="5" fill="#777"/><rect x="${bx - 44}" y="456" width="28" height="5" fill="#777"/>`);
  } else {
    // polo: placket, collar, name tag, sleeves
    s.push(`<path d="M${bx - 58} 150 L${bx - 18} 172 L${bx - 14} 300 L${bx + 14} 300 L${bx + 18} 172 L${bx + 58} 150 Z" fill="${P.topDark}"/>`);
    s.push(`<path d="M${bx - 62} 146 L${bx - 4} 192 L${bx - 30} 230 L${bx - 92} 176 Z" fill="${P.top}" stroke="${P.topDark}" stroke-width="4"/>`);
    s.push(`<path d="M${bx + 62} 146 L${bx + 4} 192 L${bx + 30} 230 L${bx + 92} 176 Z" fill="${P.top}" stroke="${P.topDark}" stroke-width="4"/>`);
    s.push(`<circle cx="${bx}" cy="235" r="5" fill="#e8e4d8"/><circle cx="${bx}" cy="272" r="5" fill="#e8e4d8"/>`);
    s.push(`<rect x="${bx + 62}" y="292" width="118" height="44" rx="8" fill="#f6f3ea"/><text x="${bx + 121}" y="322" font-family="Inter" font-weight="800" font-size="21" fill="#245638" text-anchor="middle">${P.tag}</text>`);
    s.push(`<text x="${bx - 120}" y="310" font-family="Inter" font-weight="800" font-size="17" fill="#e9e2c9" text-anchor="middle" opacity="0.9">HARTLEY'S</text>`);
    if (P.name === 'ruth') s.push(`<path d="M${bx - 150} 168 C${bx - 200} 400 ${bx - 220} 800 ${bx - 245} 1100 L${bx - 245} 1100 L${bx - 222} 270 Z" fill="#b8a98f"/><path d="M${bx + 150} 168 C${bx + 200} 400 ${bx + 220} 800 ${bx + 245} 1100 L${bx + 222} 270 Z" fill="#b8a98f"/>`);
  }
  // arm creases
  s.push(`<path d="M${bx - 196} 330 C${bx - 186} 520 ${bx - 190} 760 ${bx - 196} 1100" stroke="rgba(0,0,0,0.18)" stroke-width="8" fill="none"/>`);
  s.push(`<path d="M${bx + 196} 330 C${bx + 186} 520 ${bx + 190} 760 ${bx + 196} 1100" stroke="rgba(0,0,0,0.18)" stroke-width="8" fill="none"/>`);
  if (P.style === 'short' && o.backpack) s.push(`<path d="M${bx + 175} 185 C${bx + 196} 400 ${bx + 205} 700 ${bx + 210} 1100" stroke="#2b2f3a" stroke-width="30" fill="none"/>`);
  return s.join('');
}

// ---------- props ----------
function phone(x, y, sc, screen, rot = 0, extra = '') {
  // screen: 'notif' | 'shoe' | 'off' ; 360x740 local
  let sc_ = '';
  const bg = `<rect x="14" y="14" width="332" height="712" rx="34" fill="#0d0f14"/>`;
  if (screen === 'off') sc_ = bg;
  else {
    sc_ = `<rect x="14" y="14" width="332" height="712" rx="34" fill="#f4f4f2"/>` +
      `<text x="40" y="58" font-family="Inter" font-weight="600" font-size="18" fill="#111">4:52</text>` +
      `<rect x="292" y="44" width="30" height="14" rx="3" fill="none" stroke="#111" stroke-width="2"/><rect x="295" y="47" width="16" height="8" fill="#111"/>`;
    sc_ += `<text x="36" y="112" font-family="Inter" font-weight="800" font-size="24" fill="#111">Your Bag (1)</text>`;
    sc_ += `<rect x="36" y="134" width="288" height="230" rx="16" fill="#e7e5df"/>` + sneaker(180, 262, 1.0);
    sc_ += `<text x="36" y="404" font-family="Inter" font-weight="800" font-size="22" fill="#111">Retro Court High</text>` +
      `<text x="36" y="434" font-family="Inter" font-weight="500" font-size="17" fill="#666">White / Varsity Red · Size 10.5</text>` +
      `<text x="36" y="490" font-family="Inter" font-weight="800" font-size="30" fill="#111">$139.99</text>` +
      `<line x1="36" y1="520" x2="324" y2="520" stroke="#ddd" stroke-width="2"/>` +
      `<text x="36" y="556" font-family="Inter" font-weight="500" font-size="16" fill="#666">Saved: $140 goal</text>` +
      `<rect x="36" y="572" width="288" height="10" rx="5" fill="#ddd"/><rect x="36" y="572" width="288" height="10" rx="5" fill="#2f9e5b"/>` +
      `<rect x="36" y="618" width="288" height="66" rx="33" fill="#111"/><text x="180" y="660" font-family="Inter" font-weight="800" font-size="22" fill="#fff" text-anchor="middle">Place Order</text>`;
    if (screen === 'notif')
      sc_ += `<rect x="26" y="70" width="308" height="96" rx="20" fill="#ffffff" stroke="#ddd" stroke-width="2"/>` +
        `<rect x="42" y="88" width="36" height="36" rx="9" fill="#1f6feb"/><text x="60" y="114" font-family="Inter" font-weight="900" font-size="20" fill="#fff" text-anchor="middle">$</text>` +
        `<text x="90" y="104" font-family="Inter" font-weight="800" font-size="17" fill="#111">Direct deposit</text>` +
        `<text x="90" y="130" font-family="Inter" font-weight="500" font-size="16" fill="#333">+$187.42 · Hartley's Market</text>` +
        `<text x="90" y="152" font-family="Inter" font-weight="500" font-size="13" fill="#888">now</text>`;
  }
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc}) translate(-180 -370)">` +
    `<rect x="0" y="0" width="360" height="740" rx="46" fill="#23262d"/>` + sc_ +
    `<rect x="140" y="26" width="80" height="22" rx="11" fill="#0d0f14"/>` + extra + `</g>`;
}
function sneaker(x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})">` +
    `<path d="M-120 40 L-118 -30 C-110 -80 -60 -90 -40 -70 L0 -20 C30 -5 90 0 120 20 L124 40 Z" fill="#fbfbfb" stroke="#222" stroke-width="3"/>` +
    `<path d="M-118 -30 C-110 -80 -60 -90 -40 -70 L-30 -58 C-60 -60 -90 -40 -100 0 L-118 0Z" fill="#c8262e"/>` +
    `<path d="M-60 -10 C-20 -30 30 -10 70 10" stroke="#c8262e" stroke-width="12" fill="none" stroke-linecap="round"/>` +
    `<rect x="-124" y="36" width="252" height="16" rx="6" fill="#e9e2d2" stroke="#222" stroke-width="3"/>` +
    `<path d="M-30 -50 l20 10 M-20 -60 l20 10 M-10 -40 l20 10" stroke="#222" stroke-width="3"/></g>`;
}
function chickenPack(x, y, s, r = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">` +
    `<rect x="-110" y="-70" width="220" height="140" rx="18" fill="#2c2c2c"/>` +
    `<rect x="-100" y="-60" width="200" height="120" rx="14" fill="#f3eeee" opacity="0.6"/>` +
    `<ellipse cx="-45" cy="-5" rx="42" ry="30" fill="#e7a7a0"/><ellipse cx="35" cy="-12" rx="44" ry="30" fill="#e39b93"/><ellipse cx="0" cy="28" rx="46" ry="24" fill="#eab1aa"/>` +
    `<rect x="-20" y="14" width="118" height="50" rx="4" fill="#fffef4"/>` +
    `<text x="39" y="34" font-family="Inter" font-weight="800" font-size="13" fill="#222" text-anchor="middle">CHICKEN THIGHS</text>` +
    `<text x="39" y="56" font-family="Inter" font-weight="900" font-size="18" fill="#b42318" text-anchor="middle">$9.48</text></g>`;
}
function detergent(x, y, s, r = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">` +
    `<path d="M-70 -110 L30 -110 L30 -140 L70 -140 L70 -100 C80 -90 80 -70 80 -60 L80 110 Q80 120 70 120 L-70 120 Q-80 120 -80 110 L-80 -100 Q-80 -110 -70 -110Z" fill="#f08a24"/>` +
    `<rect x="28" y="-160" width="46" height="26" rx="5" fill="#2b5fb4"/>` +
    `<path d="M-40 -100 L-40 -40 Q-40 -20 -10 -20 L10 -20" stroke="#d26d10" stroke-width="16" fill="none"/>` +
    `<rect x="-62" y="0" width="124" height="80" rx="10" fill="#fff"/><text x="0" y="34" font-family="Inter" font-weight="900" font-size="22" fill="#2b5fb4" text-anchor="middle">FRESH</text><text x="0" y="64" font-family="Inter" font-weight="800" font-size="17" fill="#b42318" text-anchor="middle">$11.99</text></g>`;
}
function bread(x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-120" y="-55" width="240" height="110" rx="40" fill="#e7c07c"/><rect x="-120" y="-55" width="240" height="110" rx="40" fill="#f6efe1" opacity="0.5"/><rect x="-50" y="-30" width="100" height="40" rx="8" fill="#2f7bd1"/><text x="0" y="-4" font-family="Inter" font-weight="800" font-size="16" fill="#fff" text-anchor="middle">WHEAT</text></g>`;
}
function milk(x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-55" y="-120" width="110" height="200" rx="16" fill="#f8f8f6"/><rect x="-55" y="-30" width="110" height="60" fill="#d63b3b"/><rect x="-20" y="-150" width="40" height="34" rx="6" fill="#d63b3b"/><path d="M50 -80 q40 10 30 60" stroke="#f8f8f6" stroke-width="14" fill="none"/></g>`;
}
function cereal(x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-80" y="-120" width="160" height="240" rx="6" fill="#f2c230"/><circle cx="0" cy="10" r="46" fill="#e86b2c"/><text x="0" y="-70" font-family="Inter" font-weight="900" font-size="26" fill="#7a2c0c" text-anchor="middle">OAT O'S</text></g>`;
}
function eggs(x, y, s) {
  let e = '';
  for (let i = 0; i < 6; i++) e += `<ellipse cx="${-75 + i * 30}" cy="-6" rx="13" ry="16" fill="#f4e3c9"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-95" y="-30" width="190" height="56" rx="10" fill="#c9bba4"/>${e}</g>`;
}
function hand(x, y, s, r, skin, sleeve) {
  // simple flat hand pointing up (local), wrist at bottom; sleeve colored band
  return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">` +
    `<rect x="-58" y="40" width="116" height="400" rx="40" fill="${skin}"/>` +
    (sleeve ? `<rect x="-70" y="230" width="140" height="260" rx="20" fill="${sleeve}"/>` : '') +
    `<path d="M-58 60 L-58 -40 Q-58 -70 -40 -72 L40 -72 Q58 -70 58 -40 L58 60 Z" fill="${skin}"/>` +
    `<rect x="-58" y="-122" width="27" height="80" rx="13" fill="${skin}"/><rect x="-29" y="-138" width="27" height="96" rx="13" fill="${skin}"/>` +
    `<rect x="0" y="-132" width="27" height="90" rx="13" fill="${skin}"/><rect x="29" y="-112" width="25" height="72" rx="12" fill="${skin}"/>` +
    `<rect x="48" y="-30" width="30" height="78" rx="15" fill="${skin}" transform="rotate(30 60 20)"/></g>`;
}
function bill(x, y, r, label) {
  return `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-130" y="-56" width="260" height="112" rx="6" fill="#cfd8c0" stroke="#8ea07a" stroke-width="3"/><ellipse cx="0" cy="0" rx="34" ry="40" fill="#b5c3a3"/><text x="-104" y="-22" font-family="Inter" font-weight="900" font-size="26" fill="#5c6f4a">${label}</text><text x="104" y="44" font-family="Inter" font-weight="900" font-size="26" fill="#5c6f4a" text-anchor="end">${label}</text></g>`;
}

// ---------- backgrounds ----------
function storeBG(off = 0, blur = 7, tint = 0) {
  const r = rand(11);
  const pal = ['#d64545', '#e8a33c', '#3c7bd6', '#f1d24a', '#5aa86b', '#e46f9b', '#f7f3ea', '#8a5a3c', '#6e57c9', '#e2763a'];
  let prod = '';
  for (let row = 0; row < 6; row++) {
    const y = 520 + row * 150;
    prod += `<rect x="-400" y="${y + 120}" width="1900" height="18" fill="#b7b9b5"/>`;
    let x = -400 + off;
    while (x < 1500) {
      const w = 30 + r() * 60, h = 60 + r() * 55;
      prod += `<rect x="${x}" y="${y + 120 - h}" width="${w}" height="${h}" rx="4" fill="${pal[Math.floor(r() * pal.length)]}"/>`;
      x += w + 6;
    }
  }
  let lights = '';
  for (let i = 0; i < 4; i++) lights += `<rect x="${-200 + i * 420 + off * 0.5}" y="${70 + (i % 2) * 30}" width="300" height="46" rx="8" fill="#fbfcf6"/><rect x="${-220 + i * 420 + off * 0.5}" y="${50 + (i % 2) * 30}" width="340" height="86" rx="20" fill="#fff" opacity="0.25"/>`;
  return `<g filter="url(#bl${blur})">` +
    `<rect x="-400" y="-200" width="1900" height="2400" fill="#ddd6c4"/>` +
    `<rect x="-400" y="-200" width="1900" height="380" fill="#e7e4dc"/>` + lights +
    `<rect x="${-100 + off * 0.8}" y="300" width="560" height="90" rx="45" fill="#2f6b46"/><text x="${180 + off * 0.8}" y="362" font-family="Inter" font-weight="900" font-size="54" fill="#f2ead2" text-anchor="middle">HARTLEY'S</text>` +
    `<rect x="${640 + off * 0.8}" y="300" width="360" height="90" rx="12" fill="#b8492f"/><text x="${820 + off * 0.8}" y="360" font-family="Inter" font-weight="800" font-size="44" fill="#fff" text-anchor="middle">PRODUCE</text>` +
    prod + `<rect x="-400" y="1420" width="1900" height="800" fill="#cbc6b8"/>` +
    `<rect x="-400" y="${1420}" width="1900" height="8" fill="#b4ae9f"/>` +
    `</g>` + (tint ? `<rect width="${W}" height="${H}" fill="#203040" opacity="${tint}"/>` : '');
}
function laneLight(x, y, s, n = '3') {
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-8" y="0" width="16" height="700" fill="#9ea2a6"/><rect x="-70" y="-120" width="140" height="130" rx="14" fill="#f7f7f2" stroke="#9ea2a6" stroke-width="6"/><text x="0" y="-22" font-family="Inter" font-weight="900" font-size="96" fill="#c8262e" text-anchor="middle">${n}</text></g>`;
}
function counterFG(y, opts = {}) {
  // steel checkout counter + black belt across the bottom of frame
  return `<g><rect x="-200" y="${y}" width="1500" height="${H - y + 400}" fill="#a7adb3"/>` +
    `<rect x="-200" y="${y}" width="1500" height="22" fill="#cfd4d8"/>` +
    `<rect x="-200" y="${y + 22}" width="1500" height="${opts.belt ?? 160}" fill="#26282b"/>` +
    `<rect x="-200" y="${y + 22 + (opts.belt ?? 160)}" width="1500" height="14" fill="#8d9399"/></g>`;
}
function aisleBG() {
  const r = rand(5);
  const pal = ['#d64545', '#e8a33c', '#3c7bd6', '#f1d24a', '#5aa86b', '#f7f3ea', '#8a5a3c', '#e2763a', '#c9a227'];
  let s = `<rect width="${W}" height="${H}" fill="#e4dfd2"/>`;
  s += `<polygon points="0,1500 1080,1500 1080,1920 0,1920" fill="#d6d0c2"/>`;
  for (let i = 0; i < 9; i++) s += `<line x1="${540 + (i - 4) * 40}" y1="1060" x2="${540 + (i - 4) * 420}" y2="1920" stroke="#c6c0b2" stroke-width="3"/>`;
  // shelves left & right converging to (540, 1000)
  for (const side of [-1, 1]) {
    const xo = side < 0 ? 0 : 1080, xi = 540 + side * 170;
    s += `<polygon points="${xo},150 ${xi},780 ${xi},1150 ${xo},1720" fill="#bfc2c3"/>`;
    for (let k = 0; k < 6; k++) {
      const t0 = k / 6, t1 = (k + 0.85) / 6;
      const yo0 = 150 + 1570 * t0, yo1 = 150 + 1570 * t1, yi0 = 780 + 370 * t0, yi1 = 780 + 370 * t1;
      // product band split into slices
      const n = 9;
      for (let j = 0; j < n; j++) {
        const a = j / n, b = (j + 0.8) / n;
        const X = q => xo + (xi - xo) * q, Y0 = q => yo0 + (yi0 - yo0) * q, Y1 = q => yo1 + (yi1 - yo1) * q;
        s += `<polygon points="${X(a)},${Y0(a)} ${X(b)},${Y0(b)} ${X(b)},${Y1(b)} ${X(a)},${Y1(a)}" fill="${pal[Math.floor(r() * pal.length)]}"/>`;
      }
      s += `<line x1="${xo}" y1="${yo1 + 22}" x2="${xi}" y2="${yi1 + 6}" stroke="#9ea2a4" stroke-width="10"/>`;
    }
  }
  s += `<rect x="370" y="760" width="340" height="400" fill="#efe9da"/>`;
  s += `<rect x="330" y="130" width="420" height="150" rx="14" fill="#2f6b46"/><text x="540" y="200" font-family="Inter" font-weight="900" font-size="64" fill="#f2ead2" text-anchor="middle">6</text><text x="540" y="252" font-family="Inter" font-weight="700" font-size="28" fill="#f2ead2" text-anchor="middle">CEREAL · COFFEE · BAKING</text>`;
  s += `<rect x="0" y="0" width="1080" height="60" fill="#f4f3ee"/>`;
  return s;
}

// ---------- shots ----------
const SHOTS = {
  // 1. MCU Mom at the register, Ruth's hand slides the chicken off.
  mom_register(t, lt) {
    const look = 0.35, s = [];
    s.push(storeBG(-60, 9));
    s.push(laneLight(900, 640, 1.2, '3'));
    s.push(person(MOM, { t, x: 470, y: 760, s: 1.95, look, gx: 0.9, gy: key(t, [[0, 0.5], [0.4, 0.1]]),
      mouth: mouthOf('mom', t), browIn: key(t, [[0, 7], [4, 11]]), browOut: -3, lid: 0.14,
      smile: key(t, [[2.6, 0], [3.0, 0.15], [4.0, 0]]) }));
    s.push(counterFG(1500, { belt: 200 }));
    const cxk = key(t, [[2.9, 560], [3.6, 1300]]);
    s.push(bread(170, 1600, 0.9), milk(380, 1560, 0.8), detergent(820 + (t > 6 ? key(t, [[6.0, 0], [6.7, 500]]) : 0), 1580, 0.8, -4));
    s.push(chickenPack(cxk, 1640, 1.15, -6));
    if (t > 2.7 && t < 3.9) s.push(hand(cxk + 170, 1640, 0.9, -80, RUTH.skin, RUTH.top));
    if (t > 5.8 && t < 7.0) s.push(hand(key(t, [[6.0, 980], [6.7, 1480]]), 1560, 0.9, -80, RUTH.skin, RUTH.top));
    // register screen back edge, out of focus, foreground right
    s.push(`<g filter="url(#bl12)"><rect x="960" y="1050" width="220" height="380" rx="18" fill="#3a3d42"/><rect x="1060" y="1420" width="30" height="300" fill="#55595e"/></g>`);
    return { svg: s.join(''), cam: { z: key(lt, [[0, 1.0], [7.2, 1.06]]), x: 540, y: 900 } };
  },
  // 2. Marcus at the end of aisle 6, deposit lands, then he hears her.
  marcus_aisle(t, lt) {
    const s = [aisleBG()];
    const look = key(t, [[9.9, -0.05], [10.5, 0.45]]);
    const scr = t < 9.0 ? 'notif' : 'shoe';
    const up = t > 10.1;
    s.push(person(MARCUS, { t, x: 540, y: 820, s: 1.55, look, backpack: true,
      gx: up ? 1 : -0.1, gy: up ? key(t, [[10.1, 0.6], [10.6, -0.1]]) : 0.95, lid: up ? 0.1 : 0.42,
      smile: key(t, [[7.9, 0], [8.4, 0.75], [10.0, 0.75], [10.6, 0]]),
      browIn: key(t, [[10.0, 0], [10.8, 9]]), browOut: key(t, [[10.0, 0], [10.8, -2]]),
      glow: up ? 0.4 : 1 }));
    // forearm + phone (screen cheated toward camera)
    const py = key(t, [[10.2, 1500], [11.0, 1600]]);
    s.push(`<path d="M300 1920 Q330 ${py + 120} 470 ${py + 80}" stroke="${MARCUS.skin}" stroke-width="95" fill="none" stroke-linecap="round"/>`);
    s.push(phone(560, py, 0.62, scr, -4, ''));
    s.push(`<ellipse cx="455" cy="${py + 120}" rx="56" ry="70" fill="${MARCUS.skin}"/>`);
    if (t > 7.6 && t < 8.3) s.push(`<g opacity="0.7"><path d="M720 ${py - 240} l26 -14 M724 ${py - 200} l30 0 M720 ${py - 160} l26 14" stroke="#333" stroke-width="5"/></g>`);
    return { svg: s.join(''), cam: { z: key(lt, [[0, 1.0], [6.4, 1.1]]), x: 540, y: 1000 } };
  },
  // 3. Top-down insert: items slid off, display updates, Mom counts bills.
  counter_insert(t, lt) {
    const s = [`<rect width="${W}" height="${H}" fill="#9fa6ad"/>`, `<rect x="120" y="0" width="420" height="${H}" fill="#24262a"/>`];
    for (let i = 0; i < 14; i++) s.push(`<rect x="120" y="${((i * 150 - lt * 30) % 2100) - 100}" width="420" height="4" fill="#33363b"/>`);
    s.push(`<rect x="540" y="0" width="16" height="${H}" fill="#cfd4d8"/>`);
    s.push(cereal(330, 360, 0.9), eggs(330, 640, 1.2));
    const chx = key(t, [[13.8, 330], [14.5, 860]]), chy = key(t, [[13.8, 900], [14.5, 300]]);
    const dx = key(t, [[14.7, 330], [15.4, 860]]), dy = key(t, [[14.7, 1180], [15.4, 620]]);
    s.push(chickenPack(chx, chy, 1.15, key(t, [[13.8, 4], [14.5, -10]])));
    s.push(detergent(dx, dy, 0.95, key(t, [[14.7, 0], [15.4, 8]])));
    if (t < 14.7) s.push(hand(chx + 60, chy - 150, 1.05, 160, RUTH.skin, RUTH.top));
    else if (t < 15.6) s.push(hand(dx + 60, dy - 190, 1.05, 160, RUTH.skin, RUTH.top));
    // customer display
    const tot = t < 14.4 ? '73.65' : t < 15.3 ? '64.17' : '52.18';
    s.push(`<g transform="translate(800 1020)"><rect x="-200" y="-90" width="400" height="180" rx="16" fill="#1c1f24"/><rect x="-180" y="-70" width="360" height="140" rx="8" fill="#0f2a1c"/><text x="-160" y="-28" font-family="Inter" font-weight="700" font-size="28" fill="#6fd39a">TOTAL</text><text x="160" y="44" font-family="DejaVu Sans Mono" font-weight="700" font-size="62" fill="#9cf0c0" text-anchor="end">$${tot}</text></g>`);
    // bills laid down by Mom's hands from the bottom
    const bills = [[14.6, '20', 760, 1480, -8], [15.3, '20', 790, 1500, 6], [15.9, '10', 760, 1520, -3], [16.3, '1', 800, 1540, 10], [16.6, '1', 770, 1556, -12]];
    let hx = 820, hy = 1760;
    for (const [bt, lab, bx, by, br] of bills) {
      if (t > bt) s.push(bill(bx, by + key(t, [[bt, 120], [bt + 0.25, 0]]), br, lab));
      if (t > bt - 0.3 && t < bt + 0.3) { hx = bx + 40; hy = by + 260 + key(t, [[bt - 0.3, 60], [bt, 0], [bt + 0.3, 60]]); }
    }
    if (t > 16.6) for (let i = 0; i < 5; i++) s.push(`<circle cx="${700 + i * 34}" cy="${1630 + (i % 2) * 20}" r="${18 - (i % 3) * 2}" fill="#c9cbcf" stroke="#8f9298" stroke-width="3"/>`);
    s.push(hand(hx, hy, 1.1, -10, MOM.skin, MOM.cardigan));
    if (t > 16.5) s.push(hand(520, 1820, 1.0, 35, MOM.skin, MOM.cardigan));
    return { svg: s.join(''), cam: { z: key(lt, [[0, 1.08], [6.8, 1.0]]), x: 600, y: 1000 } };
  },
  // 4. Two-shot over Ruth's shoulder: Marcus steps in.
  two_shot(t, lt) {
    const s = [storeBG(80, 8)];
    s.push(laneLight(140, 560, 1.0, '3'));
    const mx = key(t, [[20.4, -260], [21.1, 300]]);
    const momLook = key(t, [[20.95, 0.25], [21.35, -0.6], [23.9, -0.6], [24.2, -0.35], [27.2, -0.35], [27.4, -0.6]]);
    const marLook = key(t, [[23.9, 0.55], [24.3, 0.2], [25.8, 0.2], [26.1, 0.55]]);
    s.push(person(MOM, { t, x: 700, y: 930, s: 1.15, look: momLook, gx: momLook < -0.3 ? -1 : 0.5, gy: 0.05, mouth: mouthOf('mom', t),
      browIn: key(t, [[21.0, 6], [21.5, 10], [23.4, 4], [24.4, 10], [27.4, 12]]), browOut: -3, lid: 0.1,
      smile: key(t, [[21.5, 0], [21.8, 0.3], [23.2, 0.2], [23.6, 0]]),
      tilt: key(t, [[27.6, 0], [28.0, -3], [28.4, 3], [28.8, -2], [29.2, 0]]) }));
    s.push(person(MARCUS, { t, x: mx, y: 900, s: 1.2, look: marLook, backpack: true,
      gx: marLook > 0.4 ? 1 : 0.6, mouth: mouthOf('marcus', t), browIn: 3, browOut: 0, lid: 0.1,
      smile: key(t, [[25.0, 0], [25.6, 0.25]]) }));
    s.push(counterFG(1390, { belt: 190 }));
    s.push(eggs(250, 1490, 0.9), cereal(480, 1440, 0.55), bread(700, 1500, 0.7));
    // Ruth's shoulder + hair, big and soft in foreground right
    s.push(`<g filter="url(#bl14)"><path d="M820 1920 C840 1500 960 1330 1200 1290 L1300 1920Z" fill="${RUTH.top}"/>` +
      `<circle cx="1110" cy="1080" r="200" fill="#cfcac4"/><path d="M930 1110 C 940 1240 1010 1300 1080 1320" stroke="${RUTH.skin}" stroke-width="60" fill="none"/></g>`);
    return { svg: s.join(''), cam: { z: key(lt, [[0, 1.0], [10, 1.07]]), x: 520, y: 1000 } };
  },
  // 5. Insert: his phone, the cart. Thumb hovering.
  phone_insert(t, lt) {
    const s = [`<g filter="url(#bl10)"><rect width="${W}" height="${H}" fill="#2a2c30"/><rect x="0" y="0" width="1080" height="900" fill="#cfc8b8"/><rect x="0" y="880" width="1080" height="40" fill="#a7adb3"/></g>`];
    s.push(`<g filter="url(#bl10)"><path d="M0 1500 C300 1400 800 1500 1080 1900 L0 1920Z" fill="${MARCUS.top}"/></g>`);
    s.push(`<path d="M-60 1920 Q140 1500 430 1350" stroke="${MARCUS.skin}" stroke-width="200" fill="none" stroke-linecap="round"/>`);
    s.push(phone(560, 940, 1.55, 'shoe', -6));
    s.push(`<ellipse cx="330" cy="1290" rx="150" ry="190" fill="${MARCUS.skin}" transform="rotate(-20 330 1290)"/>`);
    const th = key(lt, [[0, 0], [1.6, 30]]);
    s.push(`<rect x="${560 + th}" y="${1260 - th}" width="86" height="230" rx="43" fill="${MARCUS.skin}" transform="rotate(-35 ${600 + th} ${1360 - th})"/>`);
    return { svg: s.join(''), cam: { z: key(lt, [[0, 1.0], [2.4, 1.12]]), x: 560, y: 1000 } };
  },
  // 6. CU Mom: "You've been saving for those."
  mom_cu(t, lt) {
    const s = [storeBG(-200, 12, 0.05)];
    s.push(`<g filter="url(#bl12)">${laneLight(860, 520, 1.4, '3')}</g>`);
    s.push(person(MOM, { t, x: 560, y: 820, s: 2.6, look: -0.35, gx: key(t, [[33.2, -0.3], [33.5, -0.9]]), gy: key(t, [[33.2, 0.9], [33.5, 0]]),
      lid: key(t, [[33.2, 0.4], [33.5, 0.12]]), mouth: mouthOf('mom', t), browIn: 11, browOut: -3,
      smile: key(t, [[35.4, 0], [36.4, 0.2]]), wet: key(t, [[35.0, 0], [37.4, 0.35]]) }));
    return { svg: s.join(''), cam: { z: key(lt, [[0, 1.0], [4.6, 1.08]]), x: 560, y: 900 } };
  },
  // 7. CU Marcus: looks at the cart, locks the phone, "I can wait till next Friday", taps card.
  marcus_cu(t, lt) {
    const s = [aisleBG(), `<rect width="${W}" height="${H}" fill="#ddd6c4" opacity="0.35" filter="url(#bl12)"/>`];
    const look = key(t, [[37.9, 0.4], [38.4, 0.25], [40.6, 0.25], [40.9, 0.45], [43.0, 0.45], [43.4, 0.1]]);
    const down = t > 37.9 && t < 40.6;
    s.push(`<g filter="url(#bl10)">${s.splice(0).join('')}</g>`);
    s.push(person(MARCUS, { t, x: 520, y: 840, s: 2.5, look, backpack: true,
      gx: down ? 0.7 : t > 43.2 ? 0.3 : 1, gy: down ? 0.95 : t > 43.2 ? 0.5 : 0,
      lid: down ? 0.45 : 0.12, mouth: mouthOf('marcus', t),
      browIn: key(t, [[37.4, 7], [40.6, 7], [41.0, 2]]), browOut: 0,
      smile: key(t, [[40.8, 0], [41.2, 0.3], [43.2, 0.3]]), glow: key(t, [[40.15, 0.8], [40.3, 0]]) }));
    if (t > 42.9) {
      const hx = key(t, [[42.9, 1250], [43.4, 860]]);
      s.push(hand(hx, 1700, 1.2, -70, MARCUS.skin, MARCUS.top));
      s.push(`<g transform="translate(${hx - 150} 1540) rotate(-70)"><rect x="-80" y="-50" width="160" height="100" rx="10" fill="#2a5db0"/><rect x="-60" y="-20" width="34" height="26" rx="4" fill="#d8b25a"/></g>`);
    }
    return { svg: s.join(''), cam: { z: key(lt, [[0, 1.0], [8.4, 1.1]]), x: 520, y: 880 } };
  },
  // 8. Final: Mom's reaction; Ruth bags the chicken behind her, out of focus.
  mom_final(t, lt) {
    const s = [storeBG(260, 10)];
    // Ruth in background (soft) at the register, bagging
    const ck = key(t, [[46.3, 0], [47.6, 1]]), dt = key(t, [[48.0, 0], [48.9, 1]]);
    let bg = person(RUTH, { t, x: 860, y: 900, s: 0.95, look: -0.3, gx: -0.4, gy: 0.9, lid: 0.35 });
    bg += `<rect x="520" y="1330" width="700" height="700" fill="#a7adb3"/><rect x="520" y="1330" width="700" height="18" fill="#cfd4d8"/>`;
    bg += `<path d="M700 1300 L690 1060 L900 1060 L890 1300Z" fill="#c9a77a"/><path d="M690 1060 L700 1030 L890 1030 L900 1060Z" fill="#b38f62"/>`;
    bg += chickenPack(lerp(1010, 795, ck), lerp(1260, 1110, ck) + Math.sin(ck * Math.PI) * -120, 0.6, lerp(-6, 0, ck));
    bg += detergent(lerp(1120, 800, dt), lerp(1240, 1060, dt) + Math.sin(dt * Math.PI) * -100, 0.45, 0);
    bg += `<path d="M700 1300 L695 1130 L895 1130 L890 1300Z" fill="#c9a77a"/>`;
    if (t > 46.1 && t < 49.0) bg += hand(lerp(1080, 840, t < 47.6 ? ck : dt), 1150, 0.55, -90, RUTH.skin, RUTH.top);
    if (t > 49.4) bg += `<rect x="1010" y="${1240 - key(t, [[49.4, 0], [51.2, 140]])}" width="60" height="${key(t, [[49.4, 0], [51.2, 140]])}" fill="#fafafa"/>`;
    s.push(`<g filter="url(#bl9)">${bg}</g>`);
    const nod = key(t, [[51.6, 0], [51.9, 1], [52.3, 0], [52.6, 0.6], [52.9, 0]]);
    s.push(person(MOM, { t, x: 330, y: 880, s: 2.3, look: -0.42, gx: -0.9, gy: 0.05, tear: key(t, [[51.0, 0], [53.6, 1]]),
      mouth: t < 46.6 ? 0.3 : 0, press: key(t, [[46.6, 0], [47.2, 1], [52.3, 1], [52.8, 0.3]]),
      browIn: key(t, [[45.8, 8], [48, 14]]), browOut: -5, lid: key(t, [[45.8, 0.1], [50, 0.22]]),
      wet: key(t, [[46.5, 0.35], [50.5, 1]]), smile: key(t, [[52.4, 0], [53.4, 0.35]]), nod,
      blink: key(t, [[50.6, 0], [50.75, 1], [50.95, 0]]) }));
    const fade = key(t, [[54.7, 0], [55.4, 1]]);
    if (fade > 0) s.push(`<rect width="${W}" height="${H}" fill="#000" opacity="${fade}"/>`);
    return { svg: s.join(''), cam: { z: key(lt, [[0, 1.0], [9.6, 1.1]]), x: 480, y: 900 } };
  },
  title(t, lt) {
    const a = key(lt, [[0.2, 0], [0.9, 1], [2.0, 1], [2.4, 0]]);
    return { svg: `<rect width="${W}" height="${H}" fill="#000"/><text x="540" y="930" font-family="DejaVu Serif" font-size="78" fill="#f2ead2" text-anchor="middle" opacity="${a}">First Paycheck</text>`, cam: { z: 1, x: 540, y: 960 } };
  },
};

// ---------- captions & frame ----------
function wrap(text, n = 24) {
  const out = []; let cur = '';
  for (const w of text.split(' ')) { if ((cur + ' ' + w).trim().length > n) { out.push(cur.trim()); cur = w; } else cur += ' ' + w; }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
function captions(t, TL) {
  let s = '';
  for (const l of LINES) {
    if (t >= l.t - 0.05 && t < Math.max(l.end + 0.25, l.t + 1.0)) {
      const lines = wrap(l.text);
      lines.forEach((ln, i) => {
        const y = 1340 + i * 72;
        s += `<text x="540" y="${y}" font-family="Inter" font-weight="800" font-size="60" text-anchor="middle" fill="#fff" stroke="#000" stroke-width="12" stroke-linejoin="round" paint-order="stroke">${esc(ln)}</text>`;
      });
    }
  }
  for (const c of TL.sfx_captions) if (t >= c.t && t < c.end)
    s += `<text x="540" y="1250" font-family="Inter" font-style="italic" font-weight="600" font-size="40" text-anchor="middle" fill="#ffe9a8" stroke="#000" stroke-width="9" stroke-linejoin="round" paint-order="stroke">${esc(c.text)}</text>`;
  return s;
}
function defs() {
  let d = '<defs>';
  for (const b of [7, 8, 9, 10, 12, 14]) d += `<filter id="bl${b}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${b}"/></filter>`;
  d += `<radialGradient id="vig" cx="50%" cy="45%" r="75%"><stop offset="60%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="0.45"/></radialGradient>`;
  return d + '</defs>';
}
function frame(t, TL) {
  UID = 0;
  const shot = TL.shots.find(s => t >= s.start && t < s.end) || TL.shots[TL.shots.length - 1];
  const { svg, cam } = SHOTS[shot.name](t, t - shot.start);
  const z = cam.z;
  const tr = `translate(${540} ${960}) scale(${z}) translate(${-cam.x} ${-cam.y + (960 - cam.y) / z * 0})`;
  const shotNum = shot.id <= 8 ? `SHOT ${shot.id}/8` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${defs()}` +
    `<rect width="${W}" height="${H}" fill="#000"/>` +
    `<g transform="translate(${540 - cam.x * z + (cam.x - 540) * 0} ${960 - cam.y * z + (cam.y - 960)}) scale(${z})">${svg}</g>` +
    (shot.name !== 'title' ? `<rect width="${W}" height="${H}" fill="url(#vig)"/><rect width="${W}" height="${H}" fill="#3a6a5a" opacity="0.06"/>` : '') +
    captions(t, TL) +
    `<text x="40" y="210" font-family="Inter" font-weight="700" font-size="24" fill="#fff" opacity="0.55">ANIMATIC · scratch voices · ${shotNum}</text>` +
    `</svg>`;
}
module.exports = { frame, setLines, H: { W, H, clamp, lerp, smooth, key, uid, rand, esc, MOM, MARCUS, RUTH, mouthOf, person, phone, sneaker, chickenPack, detergent, bread, milk, cereal, eggs, hand, bill, storeBG, laneLight, counterFG, aisleBG, captions, defs, wrap, resetUID: () => { UID = 0; } } };
