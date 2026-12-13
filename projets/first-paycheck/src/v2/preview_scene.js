// No-credit preview of the v2 opening (shots 1-3), drawn with the animatic's SVG kit.
// Judges structure/pacing/sound against the CFL reference, not final image quality.
'use strict';
const { H: K } = require('../scene.js');
const { W, H, key, MOM, MARCUS, RUTH, mouthOf, person, phone, chickenPack, detergent, bread, milk, cereal, eggs, hand,
  storeBG, laneLight, aisleBG, captions, defs } = K;

function register(x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-12" y="-40" width="24" height="200" fill="#55595e"/>` +
    `<rect x="-130" y="-200" width="260" height="170" rx="14" fill="#2a2d33"/><rect x="-116" y="-188" width="232" height="146" rx="8" fill="#123a28"/>` +
    `<text x="0" y="-104" font-family="DejaVu Sans Mono" font-weight="700" font-size="40" fill="#9cf0c0" text-anchor="middle">LANE 3</text></g>`;
}

const SHOTS = {
  wide_open(t, lt) {
    const s = [storeBG(0, 6)];
    // Marcus, small, deep in the background, walking up from aisle 6
    const mz = key(lt, [[0, 0.3], [9, 0.36]]);
    s.push(`<g filter="url(#bl7)">${person(MARCUS, { t, x: key(lt, [[0, 520], [9, 600]]), y: 820, s: mz, look: 0.2, gx: 0.3, gy: 0.9, lid: 0.4, smile: 0.5, backpack: true })}</g>`);
    s.push(laneLight(540, 520, 0.8, '3'));
    const momLook = -0.55, ruthLook = 0.55;
    s.push(person(RUTH, { t, x: 250, y: 860, s: 1.12, look: ruthLook, gx: 1, gy: key(lt, [[3.6, 0], [3.9, 0.8], [5.0, 0.8], [5.4, 0]]),
      mouth: mouthOf('ruth', t), browIn: 5, browOut: 0, lid: 0.15 }));
    s.push(person(MOM, { t, x: 830, y: 850, s: 1.18, look: momLook, gx: -1, gy: key(lt, [[0, 0.6], [0.5, 0.2], [7.8, 0.2], [8.2, 0.7]]),
      mouth: mouthOf('mom', t), browIn: 10, browOut: -3, lid: 0.12 }));
    // counter across the frame
    s.push(`<rect x="-100" y="1250" width="1300" height="900" fill="#a7adb3"/><rect x="-100" y="1250" width="1300" height="22" fill="#cfd4d8"/><rect x="470" y="1272" width="700" height="130" fill="#26282b"/>`);
    s.push(register(540, 1330, 0.7));
    s.push(`<path d="M120 1250 L110 1060 L330 1060 L320 1250Z" fill="#c9a77a"/>`);
    // items: chicken + detergent get slid to Ruth's side
    const ck = key(lt, [[3.9, 0], [4.6, 1]]), dg = key(lt, [[8.0, 0], [8.7, 1]]);
    s.push(bread(640, 1330, 0.55), milk(1000, 1300, 0.5), eggs(780, 1350, 0.6));
    s.push(chickenPack(K.lerp(900, 440, ck), K.lerp(1345, 1300, ck), 0.6, -5));
    s.push(detergent(K.lerp(1080, 360, dg), K.lerp(1310, 1250, dg), 0.5, 0));
    if (lt > 3.6 && lt < 4.8) s.push(hand(K.lerp(860, 400, ck), 1320, 0.45, -80, RUTH.skin, RUTH.top));
    if (lt > 7.7 && lt < 8.9) s.push(hand(K.lerp(1040, 320, dg), 1300, 0.45, -80, RUTH.skin, RUTH.top));
    return { svg: s.join(''), cam: { z: key(lt, [[0, 1.0], [9, 1.03]]), x: 540, y: 1000 } };
  },
  ruth_mcu(t, lt) {
    const s = [storeBG(-150, 11)];
    s.push(person(RUTH, { t, x: 470, y: 840, s: 2.3, look: 0.35, gx: key(lt, [[0, 0.3], [1.6, 0.3], [2.0, 1]]), gy: key(lt, [[0, 0.9], [1.6, 0.9], [2.0, 0]]),
      lid: key(lt, [[1.6, 0.4], [2.0, 0.12]]), mouth: mouthOf('ruth', t), browIn: key(lt, [[1.8, 2], [2.4, 8]]), browOut: -1,
      smile: key(lt, [[3.0, 0], [3.6, 0.15]]) }));
    s.push(`<g filter="url(#bl10)"><rect x="900" y="1250" width="520" height="380" rx="20" fill="#2a2d33"/><rect x="920" y="1270" width="480" height="340" rx="10" fill="#123a28"/></g>`);
    if (lt < 1.7) s.push(hand(key(lt, [[0, 760], [0.6, 700], [1.2, 760]]), 1560, 0.9, -40, RUTH.skin, RUTH.top));
    return { svg: s.join(''), cam: { z: key(lt, [[0, 1.0], [4.4, 1.05]]), x: 520, y: 900 } };
  },
  marcus_aisle(t, lt) {
    const s = [aisleBG()];
    const up = lt > 0.6;
    const look = key(lt, [[0.5, -0.05], [1.0, 0.45]]);
    s.push(person(MARCUS, { t, x: 540, y: 820, s: 1.55, look, backpack: true,
      gx: up ? 1 : -0.1, gy: up ? key(lt, [[0.6, 0.6], [1.1, -0.1]]) : 0.95, lid: up ? 0.1 : 0.42,
      smile: key(lt, [[0, 0.7], [0.7, 0.7], [1.5, 0]]), browIn: key(lt, [[0.7, 0], [1.6, 9]]), browOut: key(lt, [[0.7, 0], [1.6, -2]]),
      press: key(lt, [[4.0, 0], [4.6, 0.8]]) }));
    const py = key(lt, [[5.0, 1500], [6.0, 1640]]);
    s.push(`<path d="M300 1920 Q330 ${py + 120} 470 ${py + 80}" stroke="${MARCUS.skin}" stroke-width="95" fill="none" stroke-linecap="round"/>`);
    s.push(phone(560, py, 0.62, 'shoe', -4));
    s.push(`<ellipse cx="455" cy="${py + 120}" rx="56" ry="70" fill="${MARCUS.skin}"/>`);
    return { svg: s.join(''), cam: { z: key(lt, [[0, 1.0], [7.6, 1.12]]), x: 540, y: 950 } };
  },
};

function frame(t, TL) {
  K.resetUID();
  const shot = TL.shots.find(s => t >= s.start && t < s.end);
  const { svg, cam } = SHOTS[shot.name](t, t - shot.start);
  const z = cam.z;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${defs()}<rect width="${W}" height="${H}" fill="#000"/>` +
    `<g transform="translate(${cam.x - cam.x * z} ${cam.y - cam.y * z}) scale(${z})">${svg}</g>` +
    `<rect width="${W}" height="${H}" fill="url(#vig)"/>` + captions(t, TL) +
    `<text x="40" y="210" font-family="Inter" font-weight="700" font-size="24" fill="#fff" opacity="0.55">NO-CREDIT PREVIEW · pacing &amp; sound · shot ${shot.id}/10</text></svg>`;
}
module.exports = { frame, setLines: K.setLines || require('../scene.js').setLines, SHOTS };
