// Motion-design engine: black bg, white glowing pictograms, deterministic per-frame render.
const W = 1080, H = 1920;
const RED = '#ff3b3b';
const FONT = '"Inter Display", "Inter", sans-serif';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const E = {
  out: t => 1 - Math.pow(1 - t, 3),
  in: t => t * t * t,
  io: t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  back: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  elastic: t => t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * (2 * Math.PI / 3)) + 1,
};
function rnd(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

let ctx, canvas, grain = [];
function setup() {
  canvas = document.getElementById('c');
  ctx = canvas.getContext('2d');
  for (let g = 0; g < 6; g++) {
    const c = document.createElement('canvas'); c.width = 540; c.height = 960;
    const x = c.getContext('2d'); const im = x.createImageData(540, 960);
    for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 14; }
    x.putImageData(im, 0, 0); grain.push(c);
  }
}

// ---------- primitives ----------
function glow(blur = 28, color = 'rgba(255,255,255,0.9)') { ctx.shadowBlur = blur; ctx.shadowColor = color; }
function noGlow() { ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; }

function bg(f) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W / 2, H * .45, 50, W / 2, H * .45, 1150);
  g.addColorStop(0, '#1b1b1b'); g.addColorStop(1, '#000');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function post(f) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); noGlow(); ctx.globalAlpha = 1;
  ctx.drawImage(grain[f % grain.length], 0, 0, W, H);
  const v = ctx.createRadialGradient(W / 2, H / 2, 600, W / 2, H / 2, 1250);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.75)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}

function text(str, x, y, size, o = {}) {
  ctx.save();
  ctx.globalAlpha *= (o.alpha ?? 1);
  ctx.font = `${o.weight ?? 900} ${size}px ${FONT}`;
  ctx.textAlign = o.align ?? 'center'; ctx.textBaseline = 'middle';
  ctx.letterSpacing = (o.ls ?? 2) + 'px';
  let s = o.scale ?? 1;
  if (o.maxW) { const w = ctx.measureText(str).width; if (w * s > o.maxW) s = o.maxW / w; }
  ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = o.color ?? '#fff';
  if (o.glow !== false) { glow(o.blur ?? 34, o.glowColor ?? 'rgba(255,255,255,0.85)'); ctx.fillText(str, 0, 0); }
  glow(o.blur2 ?? 10, o.glowColor ?? 'rgba(255,255,255,0.9)');
  ctx.fillText(str, 0, 0);
  ctx.restore();
}
// Headline that pops in (scale+blur) and optionally out
function headline(lines, y, size, t, o = {}) {
  const inT = o.delay ?? 0;
  const a = E.out(seg(t, inT, inT + .25));
  const sc = lerp(1.35, 1, E.back(seg(t, inT, inT + .35)));
  const out = o.end != null ? 1 - seg(t, o.end - .2, o.end) : 1;
  const L = Array.isArray(lines) ? lines : [lines];
  L.forEach((ln, i) => {
    const col = (o.colors && o.colors[i]) || '#fff';
    const gc = col === RED ? 'rgba(255,59,59,0.9)' : undefined;
    text(ln, W / 2, y + i * size * 1.08, size, { alpha: a * out, scale: sc, maxW: 960, color: col, glowColor: gc });
  });
}
function pill(str, x, y, alpha = 1, size = 40) {
  ctx.save(); ctx.globalAlpha *= alpha;
  ctx.font = `800 ${size}px ${FONT}`; ctx.letterSpacing = '2px';
  const w = ctx.measureText(str).width + size * 1.3, h = size * 1.7;
  glow(20); ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, h / 2); ctx.fill();
  noGlow(); ctx.fillStyle = '#000'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y + 1);
  ctx.restore();
}
// pictogram person, (x,y) = feet center, s = height unit
function person(x, y, s, o = {}) {
  ctx.save(); ctx.globalAlpha *= (o.alpha ?? 1);
  const col = o.color ?? '#fff';
  ctx.fillStyle = col;
  if (o.glow !== false) glow(o.blur ?? 22, col === RED ? 'rgba(255,59,59,.9)' : 'rgba(255,255,255,.8)');
  ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot);
  const bw = s * .62, bh = s * .5;
  ctx.beginPath(); ctx.arc(0, -s * .78, s * .2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-bw / 2, -bh, bw, bh, [bw * .45, bw * .45, s * .05, s * .05]); ctx.fill();
  ctx.restore();
  if (o.label) text(o.label, x, y + s * .22, Math.max(18, s * .16), { weight: 800, ls: 4, blur: 12, alpha: o.alpha ?? 1 });
}
function phone(x, y, w, h, o = {}) {
  ctx.save(); ctx.globalAlpha *= (o.alpha ?? 1);
  ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot);
  glow(o.blur ?? 26); ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(3, w * .05);
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, w * .16); ctx.stroke();
  if (o.lit) { ctx.globalAlpha *= o.lit; ctx.fillStyle = '#fff'; glow(60); ctx.beginPath(); ctx.roundRect(-w / 2 + w * .1, -h / 2 + w * .14, w * .8, h - w * .28, w * .08); ctx.fill(); }
  ctx.restore();
}
function ring(x, y, r, p, o = {}) {
  ctx.save(); ctx.globalAlpha *= (o.alpha ?? 1);
  ctx.lineWidth = o.lw ?? 10; ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255,255,255,.15)'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = o.color ?? '#fff'; glow(30, o.color === RED ? 'rgba(255,59,59,.9)' : 'rgba(255,255,255,.9)');
  ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p); ctx.stroke();
  ctx.restore();
}
function bubble(x, y, w, h, str, alpha = 1, o = {}) {
  ctx.save(); ctx.globalAlpha *= alpha; glow(16);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.fillStyle = 'rgba(0,0,0,.6)';
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, h * .45); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 10, y + h / 2); ctx.lineTo(x - 22 * (o.dir ?? 1), y + h / 2 + 18); ctx.lineTo(x + 8, y + h / 2); ctx.stroke();
  ctx.restore();
  if (str) text(str, x, y + 1, o.size ?? h * .38, { weight: 800, alpha, blur: 8, ls: 1, maxW: w - 20 });
}
function eye(x, y, s, open = 1, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha; glow(18); ctx.strokeStyle = '#fff'; ctx.fillStyle = '#fff'; ctx.lineWidth = s * .09;
  const h = s * .5 * open;
  ctx.beginPath(); ctx.moveTo(x - s, y); ctx.quadraticCurveTo(x, y - h * 1.6, x + s, y); ctx.quadraticCurveTo(x, y + h * 1.6, x - s, y); ctx.stroke();
  if (open > .25) { ctx.beginPath(); ctx.arc(x, y, s * .32 * open, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
function spotlight(x, topY, botY, w, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha;
  const g = ctx.createLinearGradient(0, topY, 0, botY);
  g.addColorStop(0, 'rgba(255,255,255,.04)'); g.addColorStop(1, 'rgba(255,255,255,.28)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 40, topY); ctx.lineTo(x + 40, topY); ctx.lineTo(x + w / 2, botY); ctx.lineTo(x - w / 2, botY); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.35)'; glow(40);
  ctx.beginPath(); ctx.ellipse(x, botY, w / 2, w * .09, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function lock(x, y, s, open = 0, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha; glow(24); ctx.strokeStyle = '#fff'; ctx.fillStyle = '#fff'; ctx.lineWidth = s * .12;
  ctx.beginPath(); ctx.arc(x, y - s * .55 - open * s * .4, s * .38, Math.PI, 0); ctx.lineTo(x + s * .38, y - s * .2 - open * s * .4); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(x - s * .6, y - s * .25, s * 1.2, s * .95, s * .12); ctx.fill();
  ctx.restore();
}
function hourglass(x, y, s, p, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha; glow(20); ctx.strokeStyle = '#fff'; ctx.fillStyle = '#fff'; ctx.lineWidth = s * .07;
  ctx.beginPath(); ctx.moveTo(x - s * .5, y - s); ctx.lineTo(x + s * .5, y - s); ctx.lineTo(x, y); ctx.lineTo(x + s * .5, y + s); ctx.lineTo(x - s * .5, y + s); ctx.lineTo(x, y); ctx.closePath(); ctx.stroke();
  const top = 1 - p; ctx.beginPath(); ctx.moveTo(x - s * .5 * top, y - s * top); ctx.lineTo(x + s * .5 * top, y - s * top); ctx.lineTo(x, y); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - s * .5 * p, y + s - s * p * 0 ); ctx.lineTo(x + s * .5 * p, y + s); ctx.lineTo(x, y + s - s * p); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - s * .5 * p, y + s); ctx.lineTo(x + s * .5 * p, y + s); ctx.lineTo(x, y + s - s * p); ctx.fill();
  ctx.restore();
}
function star(x, y, r, alpha = 1, rot = 0) {
  ctx.save(); ctx.globalAlpha *= alpha; glow(40); ctx.fillStyle = '#fff'; ctx.translate(x, y); ctx.rotate(rot);
  ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill();
  ctx.restore();
}
function line(x1, y1, x2, y2, o = {}) {
  ctx.save(); ctx.globalAlpha *= (o.alpha ?? 1); glow(o.blur ?? 14); ctx.strokeStyle = o.color ?? '#fff'; ctx.lineWidth = o.lw ?? 4; ctx.lineCap = 'round';
  if (o.dash) ctx.setLineDash(o.dash);
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
}
function arrow(x1, y1, x2, y2, o = {}) {
  line(x1, y1, x2, y2, o);
  const a = Math.atan2(y2 - y1, x2 - x1), L = o.head ?? 26;
  line(x2, y2, x2 - Math.cos(a - .5) * L, y2 - Math.sin(a - .5) * L, o);
  line(x2, y2, x2 - Math.cos(a + .5) * L, y2 - Math.sin(a + .5) * L, o);
}
function counter(val, x, y, size, o = {}) { text(o.fmt ? o.fmt(val) : String(Math.round(val)), x, y, size, o); }
const fmtK = v => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
function flash(t, at, dur = .18, a = .8) { const k = seg(t, at, at + dur); if (k > 0 && k < 1) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(255,255,255,${a * (1 - k)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); } }
function shake(t, at, dur = .35, amp = 22) { const k = seg(t, at, at + dur); if (k <= 0 || k >= 1) return [0, 0]; const d = (1 - k) * amp; return [Math.sin(t * 93) * d, Math.cos(t * 71) * d]; }

// ---------- captions (word timings) ----------
function captions(words, t) {
  // words: [[w, start, end]] absolute times. Show chunk of up to 4 words containing current.
  if (!words || !words.length) return;
  let idx = -1;
  for (let i = 0; i < words.length; i++) if (t >= words[i][1] - .05) idx = i;
  if (idx < 0) return;
  if (t > words[idx][2] + .6) return;
  const ln = words[idx][3]; let ls = idx; while (ls > 0 && words[ls - 1][3] === ln) ls--;
  const start = ls + Math.floor((idx - ls) / 3) * 3; let chunk = words.slice(start, start + 3).filter(w => w[3] === ln);
  ctx.save(); ctx.font = `900 54px ${FONT}`; ctx.letterSpacing = '1px';
  const parts = chunk.map(w => w[0].toUpperCase());
  const sp = 24, widths = parts.map(p => ctx.measureText(p).width);
  let total = widths.reduce((a, b) => a + b, 0) + sp * (parts.length - 1);
  const sc = Math.min(1, 940 / total);
  let x = W / 2 - total * sc / 2; const y = 1455;
  parts.forEach((p, i) => {
    const wi = start + i, active = wi === idx, said = wi <= idx;
    const pop = active ? 1 + .07 * (1 - E.out(seg(t, words[wi][1], words[wi][1] + .15))) : 1;
    ctx.save(); ctx.translate(x + widths[i] * sc / 2, y); ctx.scale(sc * pop, sc * pop);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(0,0,0,.85)'; ctx.lineJoin = 'round'; ctx.strokeText(p, 0, 0);
    ctx.fillStyle = active ? '#fff' : (said ? 'rgba(255,255,255,.75)' : 'rgba(255,255,255,.35)');
    if (active) glow(18);
    ctx.fillText(p, 0, 0); ctx.restore();
    x += (widths[i] + sp) * sc;
  });
  ctx.restore();
}

// ---------- timeline ----------
let TL = null;
function buildTimeline(spec) {
  // spec: {scenes:[fn], durs:[voice durations], words:[[...]] per line, pad}
  let t = 0; const sc = [];
  const lead = spec.lead || 0;
  spec.durs.forEach((d, i) => { const dur = d + (spec.pads?.[i] ?? .3) + (i === 0 ? lead : 0); sc.push({ start: t, dur, fn: spec.scenes[i], i }); t += dur; });
  const tail = spec.tail ?? 1.2; sc[sc.length - 1].dur += tail; t += tail;
  const words = [];
  spec.words.forEach((ws, i) => ws.forEach(w => words.push([w[0], w[1] + sc[i].start + spec.voOffset + (i === 0 ? lead : 0), w[2] + sc[i].start + spec.voOffset + (i === 0 ? lead : 0), i])));
  TL = { scenes: sc, total: t, words, voOffset: spec.voOffset };
  return { total: t, starts: sc.map(s => s.start), lead };
}
function renderFrame(f, fps) {
  const t = f / fps;
  bg(f);
  let s = TL.scenes.find(s => t >= s.start && t < s.start + s.dur) || TL.scenes[TL.scenes.length - 1];
  const lt = t - s.start;
  // scene transition: quick zoom-in punch + fade
  const tin = E.out(seg(lt, 0, .22));
  const zoom = lerp(1.08, 1, tin) * (1 + lt * .008);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.translate(W / 2, H / 2); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -H / 2);
  ctx.globalAlpha = s.i === 0 ? 1 : tin;
  s.fn(lt, s.dur, f);
  ctx.restore();
  ctx.globalAlpha = 1; ctx.setTransform(1, 0, 0, 1, 0, 0); noGlow();
  captions(TL.words, t);
  post(f);
}
window.ENG = { setup, buildTimeline, renderFrame };
