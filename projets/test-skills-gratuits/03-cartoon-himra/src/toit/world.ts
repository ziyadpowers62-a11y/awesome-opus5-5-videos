// « Le Toit d'Abidjan »: one three.js world posed per frame. Abidjan rooftops at sunset by the lagoon (golden),
// a beach on the lagoon shore and a Paris square with a stage (day). Flat 2D cast drawn with toon.ts, lit by
// cardShade(); effects (notes, words, phone, ball, flame) are unlit cards. All cards live on the NOINK layer.
import * as THREE from "three";
import { Pen, bodyFront, Outfit, Expr, fxNote, fxBurst, fxContact, INK } from "./toon";
import { ctex, facadeHD, rng } from "./paint";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { cardShade, CARD_K } from "./cardshade";
import { LIGHTS, LOOK } from "./lights";
import { NOINK } from "./ink";
import { FPS, SHOTS, KID, NB, PARIS, STAGE_H, ROOF0, V3, W, L, E, camAt, smooth, clamp01, easeOut } from "./story";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const mats = new Map<string, THREE.MeshLambertMaterial>();
const lam = (key: string, p: () => THREE.MeshLambertMaterialParameters) => {
  let m = mats.get(key);
  if (!m) { m = twoTone(new THREE.MeshLambertMaterial(p())); mats.set(key, m); }
  return m;
};
const BEAT = 60 / 140;                    // the drill score runs at 140 BPM
const beatPhase = (t: number) => ((t / BEAT) % 1 + 1) % 1;

// ---------------- cast outfits (our own characters) ----------------
const SK = ["#7a4a30", "#8d5a3b", "#a06a48", "#5e3a26", "#b07a52"];
const HERO: Outfit = { jacket: "#f2c230", pants: "#2b3550", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", skin: SK[0] };
const NEIGH: Outfit = { jacket: "#3f8f6a", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#1e1410", skin: SK[3] };
const FILMER: Outfit = { jacket: "#c25a7a", pants: "#2b2f45", boots: "#f4f1ea", hat: "hair", hair: "#1e1410", skin: SK[2], dress: "#e07a3a" };
const folk = (v: number): Outfit => {
  const coats = ["#3f6fb5", "#e2453c", "#5d7a3a", "#f08a2c", "#2f5f6a", "#7b5ac9", "#d9a441"];
  return { jacket: coats[v % 7], pants: ["#3b3f52", "#2b3550", "#5a3b2a"][v % 3], boots: "#4a3426", skin: SK[v % 5], hat: v % 3 === 0 ? "cap" : "hair", cap: "#f4f1ea", hair: "#1e1410",
    ...(v % 2 ? { dress: ["#d9a441", "#c25a7a", "#5a8fc2", "#3aa66a"][v % 4] } : {}), build: v % 4 === 3 ? "kid" : undefined };
};

// ---------------- texture cache for drawings ----------------
const texCache = new Map<string, THREE.CanvasTexture>();
const drawTex = (key: string, w: number, h: number, k: number, draw: (p: Pen) => void) => {
  let t = texCache.get(key);
  if (!t) {
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const g = cv.getContext("2d")!; g.setTransform(k, 0, 0, k, 0, 0); draw(new Pen(g));
    t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    texCache.set(key, t);
    if (texCache.size > 900) { const first = texCache.keys().next().value!; texCache.get(first)!.dispose(); texCache.delete(first); }
  }
  return t;
};

// effect drawings (our own)
const fxWord = (word: string, col: string) => (p: Pen) => {
  const g = p.g; g.font = "900 150px Arial Black, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineJoin = "round"; g.lineWidth = 26; g.strokeStyle = INK; g.strokeText(word, 512, 128); g.fillStyle = col; g.fillText(word, 512, 128);
};
const fxPhone = (screen: "kid" | "play") => (p: Pen) => {
  const g = p.g;
  p.poly([[40, 20], [260, 20], [260, 480], [40, 480]], "#1c1c24", 14);
  g.fillStyle = "#ffb85c"; g.fillRect(62, 60, 176, 380);
  // tiny kid silhouette on the screen + a play triangle
  g.fillStyle = "#2b1a12"; g.beginPath(); g.arc(150, 200, 36, 0, 7); g.fill(); g.fillRect(118, 236, 64, 120);
  g.fillStyle = "#e2453c"; g.fillRect(112, 160, 76, 22);
  if (screen === "play") { g.fillStyle = "rgba(255,255,255,.9)"; g.beginPath(); g.moveTo(120, 380); g.lineTo(120, 430); g.lineTo(165, 405); g.closePath(); g.fill(); }
  g.fillStyle = "#e2453c"; g.beginPath(); g.arc(225, 75, 10, 0, 7); g.fill();
};
const fxBall = (p: Pen) => {
  p.ell(128, 128, 110, 110, "#f7f5ef", 12);
  for (const [x, y] of [[128, 128], [60, 80], [196, 80], [80, 200], [176, 200]]) p.poly([0, 1, 2, 3, 4].map((i) => [x + 26 * Math.cos(i * 1.2566 - 1.57), y + 26 * Math.sin(i * 1.2566 - 1.57)] as [number, number]), "#2a2230", 0);
};
const fxFlame = (t: number) => (p: Pen) => {
  const g = p.g;
  const tongue = (ww: number, hh: number, col: string, ph: number) => {
    g.fillStyle = col; g.beginPath(); g.moveTo(256 - ww / 2, 440);
    for (let i = 0; i <= 20; i++) { const s = i / 20; g.lineTo(256 - (ww / 2) * (1 - s) ** 0.8 + Math.sin(s * 8 - t * 10 + ph) * 16 * s, 440 - hh * s); }
    for (let i = 20; i >= 0; i--) { const s = i / 20; g.lineTo(256 + (ww / 2) * (1 - s) ** 0.8 + Math.sin(s * 8 - t * 10 + ph) * 16 * s, 440 - hh * s); }
    g.closePath(); g.fill();
  };
  tongue(300, 420, "#ff5a10", 0); tongue(230, 340, "#ff9a24", 1); tongue(150, 250, "#ffd75a", 2); tongue(80, 150, "#fff6d6", 3);
  g.lineWidth = 12; g.strokeStyle = INK; g.fillStyle = "#e8b23a"; g.beginPath(); g.rect(176, 440, 160, 50); g.fill(); g.stroke();
};
const fxRooster = (crow: boolean, blink: boolean) => (p: Pen) => {
  // 600 x 600: side view, facing left
  p.poly([[380, 300], [520, 170], [560, 230], [540, 330], [470, 380]], "#2f6b4a", 10);          // tail
  p.poly([[420, 250], [540, 120], [520, 260]], "#d94a2a", 10);
  p.ell(330, 360, 150, 120, "#f7f1e4", 12);                                                     // body
  p.ell(360, 370, 80, 60, "#e9d7b8", 0);
  p.stroke([[300, 470], [290, 560]], 12, "#e8a02a"); p.stroke([[350, 470], [360, 560]], 12, "#e8a02a");
  p.stroke([[260, 560], [320, 560]], 12, "#e8a02a"); p.stroke([[330, 560], [390, 560]], 12, "#e8a02a");
  p.ell(220, 250, 80, 90, "#f7f1e4", 12);                                                      // head
  p.poly([[180, 160], [200, 110], [225, 150], [250, 105], [265, 160]], "#e2453c", 10);         // comb
  p.ell(200, 330, 22, 34, "#e2453c", 8);                                                       // wattle
  if (crow) { p.poly([[150, 240], [80, 215], [148, 250]], "#f0b030", 8); p.poly([[150, 262], [85, 290], [152, 270]], "#f0b030", 8); }
  else p.poly([[150, 240], [85, 255], [150, 268]], "#f0b030", 8);
  if (blink) p.stroke([[190, 230], [214, 230]], 8); else p.dot(202, 228, 10);
};
const fxPalm = (p: Pen) => {
  const g = p.g;
  g.lineCap = "round"; g.strokeStyle = INK; g.lineWidth = 46; g.beginPath(); g.moveTo(300, 1000); g.quadraticCurveTo(250, 600, 320, 260); g.stroke();
  g.strokeStyle = "#8a5a3c"; g.lineWidth = 32; g.stroke();
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI + (i / 6) * Math.PI, ex = 320 + Math.cos(a) * 260, ey = 260 + Math.sin(a) * 120 + 90;
    p.poly([[320, 250], [(320 + ex) / 2 + Math.sin(a) * 30, (250 + ey) / 2 - 70], [ex, ey], [(320 + ex) / 2, (250 + ey) / 2 - 10]], i % 2 ? "#3f8f3a" : "#56a447", 10);
  }
};

// ---------------- card meshes ----------------
const SU = 0.00216;
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const UNIT = (() => { const g = new THREE.PlaneGeometry(1, 1); g.translate(0, 0.5, 0); return g; })();
const blank = new THREE.CanvasTexture(document.createElement("canvas"));
class Card {
  mesh: THREE.Mesh; lit: THREE.MeshLambertMaterial; flat: THREE.MeshBasicMaterial;
  constructor(parent: THREE.Object3D) {
    this.lit = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.flat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(BODY, this.lit);
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.layers.set(NOINK); this.mesh.visible = false; this.mesh.renderOrder = 1; this.mesh.rotation.order = "YXZ";
    parent.add(this.mesh);
  }
}
type Put = { tex: THREE.Texture; pos: V3; w?: number; h?: number; body?: boolean; lit?: boolean; glow?: number; mirror?: boolean; flat?: boolean; rot?: number };

// ---------------- the world ----------------
type House = { x: number; z: number; w: number; d: number; h: number };
export class World {
  root = new THREE.Group();
  houses: House[] = [];
  private cards: Card[] = [];
  private sun = new THREE.DirectionalLight("#fff0d6", 2.6);
  private hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
  private fog = new THREE.Fog("#efb489", 50, 380);
  private skyMat: THREE.ShaderMaterial; private sky: THREE.Mesh;
  private sunDisc: THREE.Sprite;
  private water: THREE.MeshBasicMaterial;
  private sunCache = new Map<number, THREE.Vector3>();
  private puts: Put[] = [];

  constructor() {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el)); c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el)); c = mix(c, c4, smoothstep(e.z, e.w, el)); gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK); R.add(this.sky);
    const disc = ctex("sunDisc", 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "#fff"); gr.addColorStop(0.7, "#fff"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: disc, color: new THREE.Color(6, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunDisc.layers.set(NOINK); this.sunDisc.frustumCulled = false; R.add(this.sunDisc);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    R.add(this.hemi, this.sun, this.sun.target);
    for (let i = 0; i < 60; i++) this.cards.push(new Card(R));

    // ---- Abidjan: ground, streets, houses with flat roofs, water tanks ----
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 160), lam("dust", () => ({ color: "#c9a27a" })));
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, 50); ground.receiveShadow = true; R.add(ground);
    const sand = new THREE.Mesh(new THREE.PlaneGeometry(400, 10), lam("sand", () => ({ color: "#e8cf98" })));
    sand.rotation.x = -Math.PI / 2; sand.position.set(0, 0.02, -25); sand.receiveShadow = true; R.add(sand);
    this.water = new THREE.MeshBasicMaterial({ color: "#355f96", fog: true });
    const lagoon = new THREE.Mesh(new THREE.PlaneGeometry(3000, 1200), this.water);
    lagoon.rotation.x = -Math.PI / 2; lagoon.position.set(0, -0.15, -630); R.add(lagoon);
    const r = rng(11);
    const walls = ["#e9c48a", "#e59a6a", "#f1dcb0", "#9cc7c0", "#e7b0a0", "#f3e2c0", "#d9a35e", "#b9d4a2"];
    const add = (h: House, wall: string, i: number) => {
      const tex = facadeHD("abj" + i, Math.max(h.w, h.d), h.h, { wall, shutter: ["#2f6b8a", "#3f8f6a", "#8c3b4a", "#c27a2a"][i % 4], door: i % 3 === 0 });
      const side = lam("abjW" + i, () => ({ map: tex }));
      const top = lam("roofTop", () => ({ color: "#bdb4a6" }));
      const m = new THREE.Mesh(new THREE.BoxGeometry(h.w, h.h, h.d), [side, side, top, top, side, side]);
      m.position.set(h.x, h.h / 2, h.z); m.castShadow = m.receiveShadow = true; R.add(m);
      // parapet
      const par = lam("parapet", () => ({ color: "#d8cdbb" }));
      for (const [px, pz, pw, pd] of [[0, h.d / 2, h.w, 0.2], [0, -h.d / 2, h.w, 0.2], [h.w / 2, 0, 0.2, h.d], [-h.w / 2, 0, 0.2, h.d]]) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.5, pd), par); p.position.set(h.x + px, h.h + 0.25, h.z + pz); p.castShadow = p.receiveShadow = true; R.add(p);
      }
      this.houses.push(h);
    };
    add({ x: 0, z: 0, w: 10, d: 9, h: ROOF0 }, "#e9c48a", 0);                // the kid's house
    add({ x: NB[0], z: NB[2], w: 9, d: 9, h: NB[1] }, "#9cc7c0", 1);        // neighbour across the street
    add({ x: -11, z: -1, w: 8, d: 8, h: 6.6 }, "#e7b0a0", 2);                // the filmer's house
    let i = 3;
    for (let gx = -70; gx <= 70; gx += 12.5) for (let gz = -14; gz <= 70; gz += 12) {
      if (Math.abs(gx) < 20 && gz < 12) continue;
      const h = 4 + Math.floor(r() * 4) * 1.6;
      add({ x: gx + (r() - 0.5) * 2, z: gz + (r() - 0.5) * 2, w: 8 + r() * 2.5, d: 8 + r() * 2.5, h }, walls[i % walls.length], i); i++;
    }
    // water tanks + dishes
    const tankM = lam("tank", () => ({ color: "#2f74b5" })), legM = lam("leg", () => ({ color: "#5a5a62" }));
    const tank = (x: number, y: number, z: number) => {
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 1.4, 20), tankM); t.position.set(x, y + 0.7, z); t.castShadow = t.receiveShadow = true; R.add(t);
    };
    tank(-3.3, ROOF0, -1.8); tank(NB[0] + 2.5, NB[1], NB[2] - 2.5); tank(-11 + 2, 6.6, -3);
    this.houses.slice(3).forEach((h, k) => { if (k % 3 === 0) tank(h.x + 2, h.h, h.z - 2); });
    // Plateau towers across the lagoon
    for (let k = 0; k < 16; k++) {
      const tw = 14 + r() * 16, th = 40 + r() * 90;
      const m = new THREE.Mesh(new THREE.BoxGeometry(tw, th, 14), lam("tower" + (k % 3), () => ({ color: ["#9aa6c0", "#b7b9c9", "#c9b9a9"][k % 3] })));
      m.position.set(-170 + k * 22 + r() * 6, th / 2, -330 - r() * 40); R.add(m);
    }
    // bridge over the lagoon (a long low deck)
    const deck = new THREE.Mesh(new THREE.BoxGeometry(600, 1.2, 6), lam("deck", () => ({ color: "#d8cdbb" }))); deck.position.set(80, 5, -180); R.add(deck);

    // ---- Paris set: square with cream buildings and a stage ----
    const cream = (k: number) => lam("par" + k, () => ({ map: facadeHD("paris" + k, 14, 18, { wall: ["#efe4cf", "#e6d9bf", "#f2e9d6"][k % 3], shutter: "#5a6a7a", door: true }) }));
    const zinc = lam("zinc", () => ({ color: "#7f8a99" }));
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI * 0.95 + (k / 9) * Math.PI * 0.9, rr = 34;
      const bx = PARIS[0] + Math.cos(a) * rr, bz = Math.sin(a) * rr - 4;
      const m = new THREE.Mesh(new THREE.BoxGeometry(14, 18, 12), [cream(k), cream(k), zinc, zinc, cream(k), cream(k)]);
      m.position.set(bx, 9, bz); m.lookAt(PARIS[0], 9, 0); m.castShadow = m.receiveShadow = true; R.add(m);
      const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 8.5, 4, 4, 1), zinc); roof.position.set(bx, 20, bz); roof.rotation.y = Math.PI / 4 + a; R.add(roof);
    }
    const plaza = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), lam("pave", () => ({ color: "#cfc6b8" })));
    plaza.rotation.x = -Math.PI / 2; plaza.position.set(PARIS[0], 0.01, 0); plaza.receiveShadow = true; R.add(plaza);
    const stage = new THREE.Mesh(new THREE.BoxGeometry(12, STAGE_H, 6), lam("stage", () => ({ color: "#2a2a36" })));
    stage.position.set(PARIS[0], STAGE_H / 2, 0); stage.castShadow = stage.receiveShadow = true; R.add(stage);
    const back = new THREE.Mesh(new THREE.BoxGeometry(12, 6, 0.4), lam("back", () => ({ color: "#d0392b" })));
    back.position.set(PARIS[0], STAGE_H + 3, -3); back.castShadow = back.receiveShadow = true; R.add(back);
    for (const sx of [-5.6, 5.6]) {
      const pole = new THREE.Mesh(new THREE.BoxGeometry(0.25, 7, 0.25), legM); pole.position.set(PARIS[0] + sx, STAGE_H + 3.5, -2.6); R.add(pole);
    }
  }

  private sunFor(id: number) {
    let v = this.sunCache.get(id);
    if (v) return v;
    const s = SHOTS[id - 1], Lp = LIGHTS[s.light];
    const c = camAt(id, s.a), fx0 = c.look[0] - c.pos[0], fz0 = c.look[2] - c.pos[2], n = Math.hypot(fx0, fz0) || 1;
    const fx = fx0 / n, fz = fz0 / n;
    const az = THREE.MathUtils.degToRad(s.light === "golden" ? 18 : Lp.az), el = THREE.MathUtils.degToRad(s.light === "golden" ? 9 : Lp.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = V(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  // ---- placements ----
  private person(o: Outfit, key: string, pos: V3, opts: { expr?: Expr; mode?: "stand" | "march" | "stroll"; phase?: number; wave?: number; seed: number; blink?: boolean; look?: number; scale?: number }) {
    const q = (v?: number) => (v === undefined ? "u" : (Math.round(v * 8) / 8).toFixed(3));
    const k = `${key}|${opts.expr}|${opts.mode}|${q(opts.phase)}|${q(opts.wave)}|${opts.blink ? 1 : 0}|${q(opts.look)}`;
    const tex = drawTex(k, 900, 1500, 1.5, (p) => bodyFront(p, o, { mode: opts.mode ?? "stand", expr: opts.expr ?? "grin", phase: opts.phase ?? 0,
      wave: opts.wave, seed: opts.seed, blink: opts.blink, look: opts.look ?? 0 }));
    this.puts.push({ tex, pos, body: true, lit: true, w: opts.scale ?? 1 });
  }
  private fx(key: string, cw: number, ch: number, draw: (p: Pen) => void, pos: V3, w: number, h: number, glow = 0, rot = 0) {
    this.puts.push({ tex: drawTex(key, cw, ch, 1, draw), pos, w, h, glow, rot });
  }
  private blink(t: number, seed: number) { const f = Math.round(t * FPS) + seed * 17; return f % 61 < 4; }

  private stage(id: number, t: number) {
    const bp = beatPhase(t), onBeat = (k: number) => Math.floor(t / BEAT) % k === 0;
    const rap = { expr: (Math.floor(t / BEAT) % 2 ? "laugh" : "grin") as Expr, wave: 0.5 + 0.5 * Math.sin(bp * Math.PI * 2), mode: "stand" as const };
    const kidOn = id <= 6 || id === 8 || id >= 11;
    if (kidOn) {
      this.person(HERO, "hero", KID, { ...rap, seed: 3, blink: this.blink(t, 1), look: -0.2 });
      if (id < 11) this.fx("phone_kid", 300, 500, fxPhone("kid"), [KID[0] + 0.75, KID[1] + 1.55 + 0.05 * Math.sin(bp * 6.28), KID[2] + 0.05], 0.32, 0.53);
      if (id <= 5 || id === 8) for (let n = 0; n < 3; n++) {      // notes rising from the phone, one per beat
        const life = ((t / BEAT + n / 3) % 1);
        this.fx("note" + (n % 2), 256, 256, (p) => fxNote(p, n % 2, "#1f2a44"), [KID[0] + 1 + life * 1.2, KID[1] + 1.9 + life * 2.2, KID[2]], 0.5 * (1 - life * 0.4), 0.5 * (1 - life * 0.4));
      }
    }
    // neighbour across the street stomps from line 3 on
    if (id >= 3 && id !== 7 && id !== 9 && id !== 10) {
      const stomp = t >= L(3) - 0.1;
      this.person(NEIGH, "neigh", NB, { expr: stomp ? "grin" : "neutral", mode: stomp ? "march" : "stand", phase: stomp ? (t / (2 * BEAT)) % 1 : 0, seed: 5, blink: this.blink(t, 2) });
    }
    // the whole neighbourhood pops up on the roofs (line 4), staggered on beats
    if (id >= 4 && id !== 7 && id !== 9 && id !== 10) {
      this.houses.slice(3).forEach((h, k) => {
        if (k % 2 || Math.abs(h.x) > 45 || h.z > 40) return;
        const at = L(4) + 0.15 + (k % 9) * BEAT * 0.5;
        if (t < at) return;
        const pop = easeOut((t - at) / 0.25);
        const dance = id === 8 || t > W(4, "toits");
        this.person(folk(k), "folk" + (k % 7), [h.x + ((k * 7) % 3) - 1, h.h - 2.2 * (1 - pop), h.z + 1.5], { expr: dance ? "laugh" : "grin", mode: dance ? "march" : "stand",
          phase: ((t / (2 * BEAT)) + k * 0.13) % 1, seed: (k % 7) + 1, blink: this.blink(t, k) });
      });
    }
    // nouchi words hop roof to roof (line 5)
    if (id === 5) {
      const words: [string, string][] = [["ON DIT QUOI ?", "#ffd23f"], ["MÔGÔ", "#ffffff"], ["S'ENJAILLER", "#ffd23f"], ["C'EST GÂTÉ", "#ffffff"], ["DJA", "#ffd23f"]];
      const t0 = W(5, "nouchi") - 0.1;
      words.forEach(([w, c], k) => {
        const a = t0 + k * 0.62, u = (t - a) / 1.0;
        if (u < 0 || u > 1.25) return;
        const uu = Math.min(1, u);
        const from: V3 = [KID[0] + 1, KID[1] + 2.5, KID[2]], to: V3 = [NB[0] - 6 + k * 3, NB[1] + 3.2 + (k % 2) * 1.2, NB[2] - 4 + k];
        const x = from[0] + (to[0] - from[0]) * uu, z = from[2] + (to[2] - from[2]) * uu, y = from[1] + (to[1] - from[1]) * uu + Math.sin(Math.PI * uu) * 3 - (k % 2) * 1.1;
        this.fx("word" + k, 1024, 256, fxWord(w, c), [x, y, z], 3.2, 0.8);
      });
    }
    // someone films (line 6)
    if (id === 6) {
      this.person(FILMER, "filmer", [-9, 6.6, -1], { expr: "smile", mode: "stand", wave: 1, seed: 6, blink: this.blink(t, 4) });
      this.fx("phone_rec", 300, 500, fxPhone("kid"), [-8.25, 6.6 + 1.85, -0.9], 0.34, 0.57);
      if (Math.floor(t * 2) % 2) this.fx("rec", 64, 64, (p) => p.dot(32, 32, 26, "#e2453c"), [-8.1, 6.6 + 2.2, -0.85], 0.08, 0.08, 2);
    }
    // the video flies over the city, then the sea
    if (id === 7) {
      const u = clamp01((t - L(7)) / 3.6);
      const path = (k: number): V3 => k < 0.45 ? [-4 + 2 * (k / 0.45), 13 + 9 * (k / 0.45), -10 - 120 * (k / 0.45)] : [-2 + 2 * ((k - 0.45) / 0.55), 22 - 4 * ((k - 0.45) / 0.55), -130 - 300 * ((k - 0.45) / 0.55)];
      const pp = path(u);
      this.fx("phone_play", 300, 500, fxPhone("play"), pp, 2.2 + u * 6, (2.2 + u * 6) * 1.67, 1.2, Math.sin(t * 3) * 0.15);
    }
    // the rooster on the water tank
    if (id === 8 || id >= 11) {
      const crow = (id === 8 ? t > W(8, "coq") - 0.1 : true) && bp < 0.45;
      this.fx(`rooster${crow ? 1 : 0}${this.blink(t, 9) ? 1 : 0}`, 600, 600, fxRooster(crow, this.blink(t, 9)), [-3.3, ROOF0 + 1.4, -1.8], 1.3, 1.3);
      if (crow) this.fx("noteR", 256, 256, (p) => fxNote(p, 1, "#e2453c"), [-4.3 - bp, ROOF0 + 2.6 + bp * 1.5, -1.8], 0.45, 0.45);
    }
    // the beach: one good kick and everybody runs after the ball (line 9)
    if (id === 9) {
      const kick = W(9, "tir");
      const kx = 30;
      const runU = Math.max(0, t - kick);
      this.person(HERO, "heroB", [kx, 0, -27], { expr: t > kick ? "laugh" : "grin", mode: t > kick ? "stroll" : "stand", phase: (runU * 1.4) % 1, seed: 3, blink: this.blink(t, 1) });
      const bx = t < kick ? kx - 0.9 : kx - 0.9 - runU * 7, by = t < kick ? 0 : Math.max(0, 6 * Math.sin(Math.PI * Math.min(1, runU / 1.6)));
      this.fx("ball", 256, 256, fxBall, [bx, by + 0.02, -27.2], 0.45, 0.45, 0, -runU * 6);
      for (let k = 0; k < 5; k++) {
        const startX = kx + 3 + k * 2.3, run = t > kick + 0.25 + k * 0.12;
        const x = run ? startX - (t - kick - 0.25 - k * 0.12) * (5.2 + k * 0.3) : startX;
        this.person(folk(k + 2), "beach" + k, [x, 0, -26 + (k % 2) * 1.4], { expr: run ? "laugh" : "grin", mode: run ? "stroll" : "stand", phase: ((t - kick) * 1.6 + k * 0.2) % 1, seed: k + 2, blink: this.blink(t, k + 3) });
      }
    }
    // Paris: the kid on stage, the Flame (line 10)
    if (id === 10) {
      const fT = W(10, "flamme");
      this.person(HERO, "heroP", [PARIS[0], STAGE_H, 0.5], { expr: t > fT ? "relief_open" : "smile", mode: "stand", wave: t > fT ? 1 : undefined, seed: 3, blink: this.blink(t, 1) });
      if (t > fT - 0.05) {
        const g = easeOut((t - fT) / 0.35);
        this.fx("flame" + Math.round(t * 15) % 12, 512, 512, fxFlame(Math.round(t * 15) / 15), [PARIS[0] + 0.85, STAGE_H + 2.0, 0.6], 0.9 * g, 0.9 * g, 1.6);
        const b = clamp01((t - fT) / 0.5);
        if (b < 1) this.fx("burst" + Math.round(b * 8), 500, 500, (p) => fxBurst(p, Math.round(b * 8) / 8), [PARIS[0] + 0.85, STAGE_H + 2.3, 0.7], 3, 3, 1.4);
        for (let k = 0; k < 24; k++) {         // confetti
          const ct = t - fT, x = PARIS[0] + ((k * 0.618) % 1 - 0.5) * 12, y = 9 - ((ct * (1.4 + (k % 5) * 0.2)) % 9), z = 2 + (k % 4);
          this.fx("conf" + (k % 4), 32, 32, (p) => p.poly([[0, 0], [32, 0], [32, 18], [0, 18]], ["#e2453c", "#ffd23f", "#3f8f6a", "#2f74b5"][k % 4], 0), [x, y, z], 0.18, 0.12, 0, ct * 4 + k);
        }
      }
      for (let k = 0; k < 10; k++) {          // the crowd at both sides of the stage
        const side = k % 2 ? 1 : -1, x = PARIS[0] + side * (7.5 + (k >> 1) * 1.3), z = 2.5 + (k % 3) * 1.6;
        const cheer = t > fT;
        this.person(folk(k + 4), "paris" + k, [x, 0, z], { expr: cheer ? "laugh" : "smile", mode: cheer ? "march" : "stand", phase: (t * 1.8 + k * 0.3) % 1, seed: k + 1, blink: this.blink(t, k + 7) });
      }
    }
    // back home with the Flame
    if (id >= 11) {
      this.fx("flameH" + Math.round(t * 15) % 12, 512, 512, fxFlame(Math.round(t * 15) / 15), [KID[0] + 0.85, KID[1] + 2.0, KID[2] + 0.1], 0.85, 0.85, 1.5);
    }
    // palms on the lagoon shore (every Abidjan / beach shot)
    if (SHOTS[id - 1].set !== "paris") for (let k = 0; k < 9; k++)
      this.fx("palm", 640, 1000, fxPalm, [-48 + k * 12 + (k % 2) * 3, 0, -23.5 - (k % 3)], 4.8, 7.5);
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], Lp = LIGHTS[s.light], K = LOOK[s.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const focus = V(...c.look), sunDir = this.sunFor(id);
    this.hemi.color.set(Lp.sky); this.hemi.groundColor.set(Lp.ground); this.hemi.intensity = Lp.hemiI;
    this.sun.color.set(Lp.sunCol); this.sun.intensity = Lp.sunI;
    const Rr = THREE.MathUtils.clamp(cam.position.distanceTo(focus) * 1.2 + 10, 16, 80);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = Lp.bias; this.sun.shadow.normalBias = Lp.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...Lp.lit); TONE.uShadeCol.value.set(...Lp.shade); TONE.uShadeLift.value.set(...Lp.lift);
    TONE.uLambert.value = Lp.lambert; TONE.uSideK.value = Lp.sideK; TONE.uTerm.value = Lp.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...Lp.charTint); CHAR.uCharShade.value = Lp.charShade; CHAR.uGrad.value = Lp.charGrad; CHAR.uBodyGrad.value = Lp.bodyGrad; CHAR.uSideTint.value.set(...Lp.sideTint);
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((d) => THREE.MathUtils.degToRad(d)); su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(Lp.fog, this.fog.color); this.fog.near = Lp.fogNear; this.fog.far = Lp.fogFar + (s.set === "sea" ? 300 : 0);
    scene.fog = this.fog; scene.background = null;
    untone(K.water.mid, this.water.color);
    this.sunDisc.visible = s.light === "golden";
    this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900); this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(2.2)));
    (this.sunDisc.material as THREE.SpriteMaterial).color.set(Lp.sunDisc).multiplyScalar(3.5);

    // ---- cast + effects ----
    this.puts = [];
    this.stage(id, t);
    const right = V(1, 0, 0).applyQuaternion(cam.quaternion);
    this.cards.forEach((cd) => (cd.mesh.visible = false));
    while (this.cards.length < this.puts.length) this.cards.push(new Card(this.root));
    this.puts.forEach((p, i) => {
      const cd = this.cards[i], m = cd.mesh;
      m.visible = true;
      if (p.body) { m.geometry = BODY; m.material = cd.lit; cd.lit.map = p.tex; m.scale.setScalar(p.w ?? 1); m.castShadow = s.light === "golden"; }
      else {
        m.geometry = UNIT; m.material = cd.flat; cd.flat.map = p.tex;
        cd.flat.color.setScalar(1 + (p.glow ?? 0)); cd.flat.toneMapped = true;
        m.scale.set(p.w ?? 1, p.h ?? 1, 1); m.castShadow = false;
      }
      m.position.set(...p.pos);
      if (p.flat) { m.rotation.set(-Math.PI / 2, 0, 0); m.position.y += 0.0; m.geometry = UNIT; m.position.z += (p.h ?? 1) / 2; }
      else { m.rotation.set(0, Math.atan2(cam.position.x - p.pos[0], cam.position.z - p.pos[2]), p.rot ?? 0); }
      m.renderOrder = p.flat ? 0.5 : 1;
    });
    void right;
    return focus;
  }
}
