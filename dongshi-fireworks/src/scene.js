// 東石港・那晚的煙火：a 60 s pop-up papercraft memory film. Dongshi harbour (Chiayi) on National Day night: the harbour
// rises from the page at dusk, two paper figures sit on the sea wall, paper fireworks bloom over the sea, the giant
// finale fills the sky-page, and then everything folds away until only the sea and the harbour are left.
//
// PAPER SPEC
// BRIEF    嘉義東石港國慶夜晚，海上氣勢磅礡的煙火秀加超大煙火；回憶和她那晚的感覺，給自己留念：懷念、安靜的收尾。
//          Real place: the fishing harbour, oyster racks (蚵棚) on the sea, a concrete sea wall with tetrapods, the
//          港口宮 temple, shophouses, casuarina windbreaks, wind turbines along the far Chiayi/Yunlin coast.
// SUBJECT  the couple seen from behind on the sea wall, the fireworks blooming over the dark sea in front of them.
// STOCK    cardstock with quiet fibre; kraft backs; the fireworks are thin cream card lit from inside (emissive).
// PALETTE  sea #2c4a5e / deep #1d3446 / ripple #8fb0b8, wall concrete #a7a39a / dark #6f6c66, asphalt #4a4f5a,
//          temple red #b8432e, roof tile #c8643a, lantern amber #f0b450, cream #efe6d2, casuarina #3f5f52,
//          oyster float #e8e2d0, bamboo #b39a68, ink #1e1820; sky-page navy #18234a / cloud #2a3866.
//          Fireworks: gold #ffc86a, rose #ff8a9a, white #fff1d6, jade #8fe6c4, violet #b8a6ff, red #ff6a52.
// LIGHT    dusk -> night: low warm key turning to a pale moon key from the left, navy shadows, lamps along the
//          promenade, and the bursts themselves: point lights that flash the sea, the wall and the couple.
// LENS     fov 26, pitch 45 in the opening, 10-20 deg in the firework shots, where the sky-page backdrop closes the
//          top of the frame; sharp band on the couple / the bursts.
// FORMAT   1920x1080, 30 fps, 60 s, score + booms (+ soft paper flaps).
// GROUND   printed sea (navy-teal washes, ripple dashes, oyster-float rows) and the harbour road (asphalt, kerbs,
//          painted lines, a plaza) on one sheet; the sea wall is built (platform segments).
// LAYOUT   the sea wall curves across the page; land and town toward the camera, sea, oyster racks and barges away.
// MOTION   the world rises in flat-stack order at 0.5 s; fireworks: comets rise, petals bloom about their hinges
//          (fold out from lying back), sway, glow fades, fold closed; sparks fall into the sea.
// LIFE     bobbing rafts, flags in the wind, turning wind turbines, gulls at dusk, falling sparks.
// TYPES    platform (sea wall, pier), box folds (shophouses), parallel cards (temple), crosses (casuarinas,
//          tetrapods, lamp posts, turbines), facing cards (people, carts, boats), backdrop flats (sky, clouds, coast).
// SOUND    felt piano (D major, 72 bpm, 18 bars), firework booms and crackle, paper flaps 18 dB under.
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { platform, boxFold, makeCard } from 'papercraft/lib/paperkit-3d.js';
import { checkContinuity } from 'papercraft/lib/paper-motion.js';
import { renderScoreOffline } from 'papercraft/lib/paper-music.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness, MOODS } from './harness.js';
import { expandShow, createSparks } from './fw-sparks.js';
const FWMODE = new URLSearchParams(location.search).get('fw') || 'sparks';

// ---- 1. palette, moods, harness --------------------------------------------------------------------------------------
const C = {
  sea: '#2c4a5e', seaD: '#1d3446', seaL: '#4f7282', ripple: '#8fb0b8', foam: '#c9d6d2',
  wall: '#a7a39a', wallD: '#6f6c66', wallL: '#c4c0b4', asphalt: '#4a4f5a', asphaltL: '#6a6e76', kerb: '#b9b2a2', paint: '#e8dcb8',
  red: '#b8432e', redD: '#7e2a1e', tile: '#c8643a', amber: '#f0b450', gold: '#d9a441', cream: '#efe6d2', creamD: '#d6ccb4',
  leaf: '#3f5f52', leafL: '#6f8f6a', bamboo: '#b39a68', float: '#e8e2d0', wood: '#7a5a46', woodD: '#4e3a30',
  ink: '#1e1820', skin: '#e8c8a8', hair: '#1f1a1e', teal: '#2f6a6a', blue: '#3f5a8a', navy: '#18234a', cloud: '#2a3866',
  glow: '#ffd27a',
};
const FW = { gold: '#ffc86a', rose: '#ff8a9a', white: '#fff1d6', jade: '#8fe6c4', violet: '#b8a6ff', red: '#ff6a52', blue: '#8fc0ff' };
const FONT = '"Noto Serif TC", "Noto Sans TC", "WenQuanYi Zen Hei", "PingFang TC", "Microsoft JhengHei", serif';

const DUSK = { ...MOODS.dusk, key: '#ffb08a', ki: 3.0, dir: [-0.9, 0.35, 0.3], fill: '#6a5c9c', fi: 1.1, sky: '#9a88c8', skyG: '#4a3c68', si: 0.9, leak: '#5a3a7a', glow: 0.9, lamp: 2.5,
  post: { ...(MOODS.dusk.post || {}), haze: '#4a3a6a', hazeStart: 60, hazeEnd: 220, hazeAmount: 0.5, exposure: 1.05 } };
const NIGHT = { ...MOODS.night, key: '#b8c6f0', ki: 1.35, dir: [-0.8, 0.6, 0.2], fill: '#4a5a98', fi: 0.55, sky: '#2a3a80', skyG: '#141a34', si: 0.6, leak: '#1a2466', glow: 1.6, lamp: 10,
  post: { ...(MOODS.night.post || {}), exposure: 1.08, saturation: 1.04, haze: '#0a1636', hazeStart: 70, hazeEnd: 260, hazeAmount: 0.7, vignette: 0.22, vignetteColor: '#050a1e', shadowTint: '#0e1640', greenDesat: 0.05 } };

const H = createHarness({
  ground: C.sea, stock: '#f1eee6',
  view: { pitch: 42, dist: 120, target: [0, 2, -12], fov: 26 },
  bounds: { x0: -150, x1: 150, z0: -150, z1: 80 },
  mood: 'dusk', moods: { ...MOODS, dusk: DUSK, night: NIGHT },
  lens: { greenDesat: 0.06 },
  autoOpen: false, roam: true, crossTurn: 40,
  light: { shadowExtent: 90, distance: 160 },
});
const { flags } = H;
const D = P2.draw2;
let rnd = P2.rng(10);
const between = (a, b) => a + rnd() * (b - a);
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
const popup = (pts, paint, o = {}) => H.popup(pts, paint, o);

// ---- 2. the plan: the sea wall line, the couple, the barges -------------------------------------------------------------
const wallZ = (x) => 1.3 * Math.sin(x / 19) - 0.022 * x;   // centre line of the sea wall (it bends twice in frame)
const WALL_W = 3.4, WALL_H = 2.6;
const COUPLE_X = 4;
const BARGES = [-46, -23, 0, 23, 46].map((x, i) => [x, -60 + (i % 2) * 4]);
const PIER_X = -38;

// ---- 3. the printed page: sea and harbour ------------------------------------------------------------------------------
H.printGround(({ g, ppu, X, Z, rnd: r, washes, torn, line }) => {
  washes([C.sea, C.seaD, C.seaL, P2.mix(C.sea, C.seaD, 0.5)]);
  // deeper torn channels out at sea
  for (const [x, z, rx, rz] of [[-60, -70, 50, 9], [40, -90, 60, 10], [0, -40, 30, 5], [-90, -30, 30, 6], [80, -40, 26, 6]]) {
    const pts = []; for (let i = 0; i < 40; i++) { const t = i / 40 * 6.283, w = 1 + 0.12 * Math.sin(t * 3 + x); pts.push([x + Math.cos(t) * rx * w, z + Math.sin(t) * rz * w]); }
    torn(pts, P2.rgba(C.seaD, 0.6), 'rgba(0,0,0,0)');
  }
  // ripple dashes in two inks, gathered in drifts
  for (let k = 0; k < 9000; k++) {
    const x = -150 + r() * 300, z = -150 + r() * 230;
    if (z > wallZ(x) - 1) continue;
    if (Math.sin(x * 0.11 + z * 0.07) + Math.sin(x * 0.05 - z * 0.13) < -0.3 && r() < 0.75) continue;
    const l = (0.6 + r() * 1.4) * ppu, pale = r() < 0.65;
    g.strokeStyle = pale ? P2.rgba(C.ripple, 0.5) : P2.rgba(C.seaD, 0.7); g.lineWidth = (pale ? 0.12 : 0.1) * ppu; g.lineCap = 'round';
    g.beginPath(); g.moveTo(X(x) - l / 2, Z(z)); g.quadraticCurveTo(X(x), Z(z) - 0.14 * ppu, X(x) + l / 2, Z(z)); g.stroke();
  }
  // oyster-float rows printed between the standing racks
  for (const [x0, z0, n, rows] of [[-80, -18, 30, 4], [-70, -32, 26, 3], [30, -20, 28, 4], [50, -36, 24, 3], [-110, -46, 30, 3], [86, -52, 26, 3]]) {
    for (let row = 0; row < rows; row++) for (let i = 0; i < n; i++) {
      const x = x0 + i * 1.3, z = z0 - row * 2.2 + Math.sin(i * 0.4) * 0.3;
      g.fillStyle = P2.rgba(C.float, 0.7); g.beginPath(); g.ellipse(X(x), Z(z), 0.22 * ppu, 0.16 * ppu, 0, 0, 7); g.fill();
    }
  }
  // the land: a torn edge just behind the wall, asphalt promenade, plaza tiles, kerbs and painted lines
  const land = []; for (let x = -152; x <= 152; x += 2) land.push([x, wallZ(x) + 1.2]); land.push([152, 82], [-152, 82]);
  torn(land, C.asphalt, 'rgba(230,224,206,0.55)');
  line(Array.from({ length: 153 }, (_, i) => [-152 + i * 2, wallZ(-152 + i * 2) + 9.5]), 0.5, C.kerb);
  g.setLineDash([2 * ppu, 1.6 * ppu]);
  line(Array.from({ length: 153 }, (_, i) => [-152 + i * 2, wallZ(-152 + i * 2) + 14]), 0.22, P2.rgba(C.paint, 0.8));
  g.setLineDash([]);
  line(Array.from({ length: 153 }, (_, i) => [-152 + i * 2, wallZ(-152 + i * 2) + 18.5]), 0.5, C.kerb);
  // the plaza by the temple: pale tiles in a grid, torn edge
  const plaza = []; for (let i = 0; i < 36; i++) { const t = i / 36 * 6.283, w = 1 + 0.06 * Math.sin(t * 4); plaza.push([-30 + Math.cos(t) * 16 * w, 24 + Math.sin(t) * 6 * w]); }
  torn(plaza, '#8a857a', 'rgba(240,232,212,0.6)');
  g.strokeStyle = P2.rgba('#6a665e', 0.6); g.lineWidth = 0.06 * ppu;
  for (let x = -46; x < -14; x += 1.6) { g.beginPath(); g.moveTo(X(x), Z(18)); g.lineTo(X(x), Z(30)); g.stroke(); }
  for (let z = 18; z < 30; z += 1.6) { g.beginPath(); g.moveTo(X(-46), Z(z)); g.lineTo(X(-14), Z(z)); g.stroke(); }
  // printed lamp pools along the promenade and on the plaza
  for (let x = -140; x <= 140; x += 14) { const gr = g.createRadialGradient(X(x), Z(wallZ(x) + 6), 0, X(x), Z(wallZ(x) + 6), 4 * ppu); gr.addColorStop(0, 'rgba(255,210,140,0.28)'); gr.addColorStop(1, 'rgba(255,210,140,0)'); g.fillStyle = gr; g.fillRect(X(x - 5), Z(wallZ(x) + 1), 10 * ppu, 10 * ppu); }
  // drifted litter of oyster shells by the carts (tiny pale marks)
  for (let k = 0; k < 600; k++) { const x = -100 + r() * 200, z = wallZ(x) + 3 + r() * 30; if (r() < 0.6) continue; g.fillStyle = P2.rgba(C.cream, 0.35); g.beginPath(); g.ellipse(X(x), Z(z), 0.12 * ppu, 0.08 * ppu, r() * 3, 0, 7); g.fill(); }
});

// ---- 4. prints -----------------------------------------------------------------------------------------------------------
const concrete = (col = C.wall) => (P) => {
  const { box } = P;
  P.gradient(P2.shade(col, 0.06), P2.shade(col, -0.1), 0.3); P.felt(0.35);
  P.layer((g) => { g.fillStyle = P2.shade(col, -0.05); for (let x = box.x0; x < box.x1; x += 3.2) g.fillRect(x + 0.08, box.y0 - 1, 3.0, box.h + 2); }, col, { depth: 0.5 });
  P.marks('dot', { color: P2.shade(col, -0.45), alpha: 0.35, size: 0.02, density: 0.6 });
  P.draw((g) => { g.fillStyle = P2.rgba(C.wallD, 0.5); g.fillRect(box.x0 - 1, box.y1 - 0.22, box.w + 2, 0.22); });
  P.innerShade(P2.shade(col, -0.6), { alpha: 0.3, blurPx: 8 });
};

// people seen from behind (everyone faces the sea)
const SHIRTS = ['#3f5a8a', '#b8432e', '#e8dcb8', '#2f6a6a', '#d9a441', '#7a5a8a', '#6f8f6a', '#c86a5a', '#efe6d2', '#4a4f6a'];
const backPerson = ({ shirt, pants = '#2e3442', hairLong = false, kid = false, phone = false, cap = false, seat = false, flag = false, seed = 1 }) => {
  const s = kid ? 0.68 : 1;
  return P2.drawnPiece((g, ink) => {
    const legH = seat ? 0 : 1.25 * s, torsoY = legH;
    if (!seat) { g.fillStyle = ink(pants); D.rect(g, -0.27 * s, 0, 0.24 * s, legH + 0.1, 0.06); D.rect(g, 0.03 * s, 0, 0.24 * s, legH + 0.1, 0.06); }
    else { g.fillStyle = ink(pants); D.rect(g, -0.42, 0, 0.84, 0.32, 0.1); }
    g.fillStyle = ink(shirt); D.rect(g, -0.38 * s, torsoY + 0.05, 0.76 * s, 0.98 * s, 0.16);
    g.fillStyle = ink(P2.shade(shirt, -0.14)); D.rect(g, -0.5 * s, torsoY + 0.2 * s, 0.16 * s, 0.78 * s, 0.07); D.rect(g, 0.34 * s, torsoY + 0.2 * s, 0.16 * s, 0.78 * s, 0.07);
    const hy = torsoY + 1.3 * s;
    g.fillStyle = ink(C.skin); D.rect(g, -0.08 * s, torsoY + 0.95 * s, 0.16 * s, 0.2 * s); D.ell(g, -0.3 * s, hy, 0.06 * s, 0.09 * s); D.ell(g, 0.3 * s, hy, 0.06 * s, 0.09 * s);
    g.fillStyle = ink(C.hair); D.ell(g, 0, hy, 0.3 * s, 0.34 * s);
    if (hairLong) D.rect(g, -0.31 * s, torsoY + 0.62 * s, 0.62 * s, 0.7 * s, 0.22);
    if (cap) { g.fillStyle = ink(pick(['#b8432e', '#efe6d2', '#3f5a8a'])); D.ell(g, 0, hy + 0.12 * s, 0.32 * s, 0.24 * s); }
    g.fillStyle = ink(P2.shade(shirt, 0.22), 'print'); D.rect(g, -0.38 * s, torsoY + 0.5 * s, 0.76 * s, 0.07);
    if (phone) { g.fillStyle = ink(C.skin); D.rect(g, 0.32 * s, torsoY + 0.9 * s, 0.14, 0.75 * s, 0.06); g.fillStyle = ink('#22262e'); D.rect(g, 0.24 * s, torsoY + 1.6 * s, 0.32, 0.44, 0.05); }
    if (flag) { g.fillStyle = ink('#3a3026'); D.rect(g, -0.5 * s, torsoY + 0.9 * s, 0.05, 1.1 * s); g.fillStyle = ink(C.red); D.rect(g, -0.45 * s, torsoY + 1.55 * s, 0.5, 0.36, 0.03); }
  }, { w: 1.6, h: seat ? 2.2 : 3.6 * s + 0.2, name: 'person' });
};
const phoneGlow = (P) => {}; // phones are lit through H.glowing below (the screen print)

// the couple: one card, both seen from behind on the wall's edge; her head on his shoulder
const couplePiece = () => {
  // him in a black short-sleeve tee and black trousers with short hair, her in a white dress with long straight hair
  const PANTS = '#1c1a20', TEE = '#2a2830', TEE_D = '#211f26', WHITE_D = '#f2ece0', HAIR = '#121016';
  const draw = (g, ink) => {
    g.fillStyle = ink(PANTS); D.rect(g, -1.1, 0, 0.95, 0.4, 0.12);                       // his black trousers
    g.fillStyle = ink(TEE); D.rect(g, -1.12, 0.34, 0.98, 1.0, 0.2);                       // his white tee
    g.fillStyle = ink(C.skin); D.rect(g, -1.25, 0.42, 0.17, 0.62, 0.07);                  // his bare forearm
    g.fillStyle = ink(TEE_D); D.rect(g, -1.28, 0.96, 0.24, 0.34, 0.08);                  // his short sleeve
    g.fillStyle = ink(C.skin); D.rect(g, -0.7, 1.24, 0.18, 0.2); D.ell(g, -0.98, 1.6, 0.06, 0.09); D.ell(g, -0.38, 1.6, 0.06, 0.09);
    g.fillStyle = ink(HAIR); D.ell(g, -0.66, 1.64, 0.3, 0.32);                           // his short hair, neat at the nape
    g.fillStyle = ink('#e6dfd0'); D.rect(g, -0.04, 0, 1.08, 0.38, 0.16);                // her white dress, the skirt
    g.fillStyle = ink(WHITE_D); D.rect(g, 0.04, 0.2, 0.86, 1.0, 0.2);                    // her white dress, the bodice
    g.fillStyle = ink(C.skin); D.rect(g, 0.92, 0.32, 0.14, 0.72, 0.06);                 // her far arm
    // her hair: long and straight, a clean straight cut at the waist, the head tilted onto his shoulder
    g.fillStyle = ink(HAIR); D.poly(g, [[0.14,0.66],[0.1,1.38],[0.09,1.44],[0.099,1.518],[0.126,1.59],[0.169,1.652],[0.225,1.7],[0.29,1.73],[0.36,1.74],[0.43,1.73],[0.495,1.7],[0.551,1.652],[0.594,1.59],[0.621,1.518],[0.63,1.44],[0.62,1.38],[0.58,0.66],[0.36,0.6]]);  // long straight hair as one cut
    // his near arm across her back, hand on her far shoulder
    g.fillStyle = ink(C.skin); D.poly(g, [[-0.1, 0.98], [0.6, 1.06], [0.62, 0.88], [-0.08, 0.82]]);
    g.fillStyle = ink(TEE_D); D.poly(g, [[-0.34, 1.02], [-0.02, 1.04], [0.0, 0.8], [-0.32, 0.76]]);   // short sleeve
    g.fillStyle = ink(C.skin); D.ell(g, 0.68, 0.98, 0.12, 0.1);
    // printed details: the sheen down her straight hair, his collar and seam, her top's hem
    g.fillStyle = ink('#2a2630', 'print'); D.rect(g, 0.29, 0.6, 0.03, 0.8);
    g.fillStyle = ink('#45424e', 'print'); D.rect(g, -1.1, 0.38, 0.94, 0.04); D.rect(g, -0.8, 1.26, 0.38, 0.05);
    g.fillStyle = ink('#3a3742', 'print'); D.rect(g, -0.64, 0.02, 0.03, 0.3);
    g.fillStyle = ink('#c8c0b0', 'print'); D.rect(g, 0.0, 0.24, 0.94, 0.04); for (let k = 0; k < 4; k++) D.rect(g, 0.08 + k * 0.26, 0.02, 0.03, 0.2);
    g.fillStyle = ink('#3a3542', 'print'); D.ell(g, -0.7, 1.75, 0.18, 0.05);
  };
  return P2.drawnPiece(draw, { w: 2.8, h: 2.1, name: 'couple' });
};

// casuarina (木麻黃): a tall columnar windbreak tree, crossed
const casuarina = (h) => {
  const w = h * 0.36;
  const draw = (g) => {
    D.rect(g, -0.14, 0, 0.28, h * 0.4);
    for (let i = 0; i < 6; i++) { const y = h * (0.3 + i * 0.11), ww = w * (0.55 + 0.45 * Math.sin((i + 1) / 7 * Math.PI)); D.ell(g, (i % 2 ? 0.15 : -0.15) * w, y, ww / 2, h * 0.1); }
  };
  const pts = P2.fromDrawing(draw, { w: w * 1.2, h: h * 1.02, res: 50, name: 'casuarina' });
  const paint = (P) => {
    P.fill(C.woodD);
    P.layer((g) => { g.fillStyle = C.leaf; for (let i = 0; i < 6; i++) { const y = h * (0.3 + i * 0.11), ww = w * (0.55 + 0.45 * Math.sin((i + 1) / 7 * Math.PI)); D.ell(g, (i % 2 ? 0.15 : -0.15) * w, y, ww / 2, h * 0.1); } }, C.leaf);
    P.layer((g) => { g.fillStyle = C.leafL; for (let i = 0; i < 20; i++) P2.fillLeaf(g, (P.r() - 0.5) * w * 0.7, h * (0.32 + P.r() * 0.6), w * 0.2, -1.57 + (P.r() - 0.5) * 0.6, 0.2); }, C.leafL, { depth: 0.6 });
    P.marks('tick', { color: P2.shade(C.leaf, -0.4), alpha: 0.45, size: 0.06 });
    P.innerShade('#0e1a14', { alpha: 0.4, blurPx: 8 });
  };
  return [pts, paint];
};

// tetrapod (消波塊): a four-legged concrete block, crossed, piled in front of the wall
const tetrapodPts = P2.fromDrawing((g) => {
  D.poly(g, [[-0.25, 0.9], [0.25, 0.9], [1.05, 0.05], [0.7, -0.02], [0, 0.6], [-0.7, -0.02], [-1.05, 0.05]]);
  D.poly(g, [[-0.22, 0.8], [0.22, 0.8], [0.18, 1.8], [-0.18, 1.8]]);
  D.ell(g, 0, 0.82, 0.42, 0.34);
}, { w: 2.3, h: 1.9, name: 'tetrapod' });
const tetrapodPaint = (P) => { concrete('#9a978f')(P); P.marks('dab', { color: '#6a675f', alpha: 0.4, size: 0.08, density: 0.5 }); P.draw((g) => { g.fillStyle = P2.rgba('#1d3446', 0.55); g.fillRect(P.box.x0 - 1, P.box.y0 - 1, P.box.w + 2, 0.28); }); };

// lamp post: a curved arm with a warm lantern
const lampPts = P2.fromDrawing((g) => { D.rect(g, -0.1, 0, 0.2, 5.4); D.rect(g, -0.1, 5.2, 1.0, 0.16); D.rect(g, 0.62, 4.7, 0.5, 0.55, 0.12); D.rect(g, -0.25, 0, 0.5, 0.4, 0.08); }, { w: 1.6, h: 5.6, name: 'lamp' });
const lampPaint = (P) => {
  P.fill('#3a3c44'); P.marks('hatch', { color: '#22242a', alpha: 0.4, size: 0.06, angle: 1.5 });
  P.layer((g) => { g.fillStyle = C.glow; D.rect(g, 0.66, 4.74, 0.42, 0.42, 0.1); }, C.amber);
  P.glow((g) => D.rect(g, 0.66, 4.74, 0.42, 0.42, 0.1));
};

// a hanging banner between two poles: the event's title
const bannerPiece = (text, w = 9) => {
  const pts = P2.fromDrawing((g) => { D.rect(g, -w / 2, 0, 0.22, 4.6); D.rect(g, w / 2 - 0.22, 0, 0.22, 4.6); D.rect(g, -w / 2 + 0.1, 3.0, w - 0.2, 1.45, 0.08); }, { w: w + 0.2, h: 4.8, res: 60, name: 'banner' });
  const paint = (P) => {
    const { g } = P;
    P.fill('#5a4636');
    P.layer((gg) => { gg.fillStyle = C.red; D.rect(gg, -w / 2 + 0.1, 3.0, w - 0.2, 1.45, 0.08); }, C.red, { rim: 0.5 });
    P.layer((gg) => { gg.fillStyle = P2.shade(C.red, 0.12); D.rect(gg, -w / 2 + 0.35, 3.15, w - 0.7, 1.15, 0.05); }, C.red, { depth: 0.5 });
    P.layer((gg) => { gg.fillStyle = C.gold; for (let x = -w / 2 + 0.5; x < w / 2 - 0.3; x += 0.6) D.ell(gg, x, 2.98, 0.16, 0.12); }, C.gold, { depth: 0.4 });
    P.draw(() => { g.save(); g.scale(1, -1); g.fillStyle = C.cream; g.textAlign = 'center'; g.textBaseline = 'middle'; const fs = Math.min(0.82, (w - 1.2) / text.length); g.font = `700 ${fs}px ${FONT}`; g.fillText(text, 0, -3.72); g.restore(); });
    P.glow((gg) => { gg.globalAlpha = 0.25; D.rect(gg, -w / 2 + 0.1, 3.0, w - 0.2, 1.45, 0.08); });
    P.innerShade('#1a0e06', { alpha: 0.3, blurPx: 6 });
  };
  return [pts, paint];
};

// food carts (蚵嗲, 烤香腸, 剉冰): a cart front with a lit sign and an umbrella
const cartPiece = (name, col) => {
  const pts = P2.fromDrawing((g) => { D.rect(g, -1.5, 0.3, 3.0, 1.5, 0.08); D.ell(g, -1.1, 0.3, 0.3, 0.3); D.ell(g, 1.1, 0.3, 0.3, 0.3); D.rect(g, -0.06, 1.7, 0.12, 1.6); D.poly(g, [[-2.0, 3.0], [2.0, 3.0], [0, 3.9]]); D.rect(g, -1.3, 1.75, 2.6, 0.7, 0.06); }, { w: 4.2, h: 4.0, res: 60, name: 'cart' });
  const paint = (P) => {
    const { g } = P;
    P.fill(C.creamD);
    P.layer((gg) => { gg.fillStyle = col; gg.beginPath(); gg.moveTo(-2.0, 3.0); gg.lineTo(2.0, 3.0); gg.lineTo(0, 3.9); gg.fill(); }, col, { rim: 0.5 });
    P.layer((gg) => { gg.fillStyle = C.cream; for (let i = 0; i < 4; i += 2) { gg.beginPath(); gg.moveTo(-2 + i, 3.0); gg.lineTo(-1 + i, 3.0); gg.lineTo(0, 3.9); gg.fill(); } }, C.cream, { depth: 0.5 });
    P.layer((gg) => { gg.fillStyle = '#7a8a8e'; D.rect(gg, -1.5, 0.3, 3.0, 1.5, 0.08); }, '#7a8a8e');
    P.layer((gg) => { gg.fillStyle = '#2a2c32'; D.ell(gg, -1.1, 0.3, 0.3, 0.3); D.ell(gg, 1.1, 0.3, 0.3, 0.3); }, '#2a2c32');
    P.layer((gg) => { gg.fillStyle = C.glow; D.rect(gg, -1.3, 1.75, 2.6, 0.7, 0.06); }, C.amber);
    P.draw(() => { g.save(); g.scale(1, -1); g.fillStyle = C.redD; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${Math.min(0.5, 2.3 / name.length)}px ${FONT}`; g.fillText(name, 0, -2.1); g.restore(); });
    P.parts((gg, ink) => { for (let i = 0; i < 5; i++) { gg.fillStyle = ink(['#d9a441', '#c86a3a', '#efe6d2'][i % 3]); D.ell(gg, -1.1 + i * 0.55, 1.05, 0.2, 0.16); } }, { depth: 0.4 });
    P.glow((gg) => D.rect(gg, -1.3, 1.75, 2.6, 0.7, 0.06));
    P.innerShade('#1a0e06', { alpha: 0.3, blurPx: 6 });
  };
  return [pts, paint];
};
const scooterPiece = (col) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#2a2c32'); D.ell(g, -0.75, 0.3, 0.3, 0.3); D.ell(g, 0.8, 0.3, 0.3, 0.3);
  g.fillStyle = ink(col); D.poly(g, [[-1.0, 0.45], [0.3, 0.45], [0.55, 0.9], [0.9, 1.4], [0.75, 1.5], [0.3, 0.95], [-0.9, 0.95]]);
  g.fillStyle = ink('#22242a'); D.rect(g, -0.85, 0.95, 0.8, 0.16, 0.06); D.rect(g, 0.7, 1.45, 0.4, 0.08);
  g.fillStyle = ink(C.cream, 'print'); D.ell(g, 0.95, 1.2, 0.07, 0.07);
}, { w: 2.4, h: 1.7, name: 'scooter' });
const shellPile = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#d8d0bc'); D.ell(g, 0, 0.1, 1.2, 0.75);
  g.fillStyle = ink('#efe8d8'); for (let i = 0; i < 9; i++) D.ell(g, -0.9 + (i % 5) * 0.45, 0.25 + Math.floor(i / 5) * 0.35, 0.22, 0.13, (i - 4) * 0.3);
  g.fillStyle = ink('#9a9282', 'print'); for (let i = 0; i < 6; i++) D.ell(g, -0.7 + i * 0.28, 0.2 + (i % 2) * 0.3, 0.05, 0.03);
}, { w: 2.6, h: 1.0, name: 'shells' });
const basketStack = () => P2.drawnPiece((g, ink) => {
  for (let i = 0; i < 3; i++) { g.fillStyle = ink(i % 2 ? '#3f7a8a' : '#d9a441'); D.rect(g, -0.55 + (i % 2) * 0.08, i * 0.42, 1.1, 0.4, 0.06); }
  g.fillStyle = ink('#2a2c32', 'print'); for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) D.rect(g, -0.42 + k * 0.26, i * 0.42 + 0.1, 0.12, 0.2);
}, { w: 1.4, h: 1.3, name: 'baskets' });

// oyster rack (蚵棚): bamboo poles, two rails, a row of white floats and hanging shell strings
const rackPiece = (w) => [P2.fromDrawing((g) => { const n = Math.round(w / 1.1); for (let i = 0; i <= n; i++) D.rect(g, -w / 2 + i * (w - 0.14) / n, 0, 0.14, 1.9 + (i % 2) * 0.25); D.rect(g, -w / 2, 1.1, w, 0.12); D.rect(g, -w / 2, 1.65, w, 0.12); for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * (w - 0.14) / n; D.ell(g, x, 0.55, 0.22, 0.26); D.rect(g, x - 0.04, 0.55, 0.08, 0.6); } }, { w: w + 0.1, h: 2.3, name: 'oyster rack' }),
  (P) => { P.fill(C.bamboo); P.marks('hatch', { color: P2.shade(C.bamboo, -0.35), alpha: 0.4, size: 0.12, angle: 0 }); P.layer((g) => { const n = Math.round(w / 1.1); g.fillStyle = C.float; for (let i = 0; i < n; i++) D.ell(g, -w / 2 + (i + 0.5) * (w - 0.14) / n, 0.55, 0.22, 0.26); }, C.float); P.draw((g) => { g.fillStyle = P2.rgba(C.seaD, 0.6); g.fillRect(P.box.x0 - 1, P.box.y0 - 1, P.box.w + 2, 0.32); }); P.innerShade('#1a1006', { alpha: 0.3, blurPx: 5 }); }];

// a fishing raft (膠筏): flat hull, an engine, a frame with a lamp; and the fireworks barge
const raftPiece = (w, col) => {
  const pts = P2.fromDrawing((g) => { D.poly(g, [[-w / 2, 0.6], [w / 2 + 0.5, 0.9], [w / 2, 0], [-w / 2 + 0.3, 0]]); D.rect(g, -w * 0.1, 0.55, 0.12, 2.2); D.rect(g, -w * 0.1, 2.5, w * 0.35, 0.12); D.ell(g, w * 0.22, 2.25, 0.22, 0.26); D.rect(g, -w / 2 + 0.2, 0.55, 0.8, 0.7, 0.1); }, { w: w + 1.0, h: 2.9, res: 60, name: 'raft' });
  const paint = (P) => {
    P.fill(C.woodD);
    P.layer((g) => { g.fillStyle = col; D.poly(g, [[-w / 2, 0.6], [w / 2 + 0.5, 0.9], [w / 2, 0], [-w / 2 + 0.3, 0]]); }, col);
    P.layer((g) => { g.fillStyle = C.cream; D.rect(g, -w / 2 + 0.3, 0.3, w - 0.3, 0.12); }, C.cream, { depth: 0.5 });
    P.layer((g) => { g.fillStyle = '#3a3c44'; D.rect(g, -w / 2 + 0.2, 0.55, 0.8, 0.7, 0.1); }, '#3a3c44');
    P.layer((g) => { g.fillStyle = C.glow; D.ell(g, w * 0.22, 2.25, 0.22, 0.26); }, C.amber);
    P.glow((g) => D.ell(g, w * 0.22, 2.25, 0.22, 0.26));
    P.draw((g) => { g.fillStyle = P2.rgba(C.seaD, 0.6); g.fillRect(P.box.x0 - 1, P.box.y0 - 1, P.box.w + 2, 0.2); });
    P.innerShade('#1a0e06', { alpha: 0.3, blurPx: 6 });
  };
  return [pts, paint];
};
const bargePiece = (w) => {
  const pts = P2.fromDrawing((g) => { D.rect(g, -w / 2, 0, w, 0.8, 0.1); for (let i = 0; i < 7; i++) D.rect(g, -w / 2 + 0.6 + i * (w - 1.2) / 6 - 0.18, 0.7, 0.36, 0.9 + (i % 3) * 0.25, 0.05); D.rect(g, w / 2 - 0.5, 0.7, 0.1, 2.0); D.ell(g, w / 2 - 0.45, 2.75, 0.18, 0.18); }, { w: w + 0.4, h: 3.0, res: 50, name: 'barge' });
  const paint = (P) => {
    P.fill('#4a4c54');
    P.layer((g) => { g.fillStyle = '#5c5e66'; D.rect(g, -w / 2, 0, w, 0.8, 0.1); }, '#5c5e66');
    P.layer((g) => { g.fillStyle = C.red; D.rect(g, -w / 2 + 0.2, 0.35, w - 0.4, 0.14); }, C.red, { depth: 0.5 });
    P.parts((g, ink) => { for (let i = 0; i < 7; i++) { g.fillStyle = ink(i % 2 ? '#2a2c34' : '#3a3240'); D.rect(g, -w / 2 + 0.6 + i * (w - 1.2) / 6 - 0.18, 0.7, 0.36, 0.9 + (i % 3) * 0.25, 0.05); } }, { depth: 0.5 });
    P.layer((g) => { g.fillStyle = '#ff6a52'; D.ell(g, w / 2 - 0.45, 2.75, 0.18, 0.18); }, '#ff6a52');
    P.glow((g) => D.ell(g, w / 2 - 0.45, 2.75, 0.18, 0.18));
    P.draw((g) => { g.fillStyle = P2.rgba(C.seaD, 0.6); g.fillRect(P.box.x0 - 1, P.box.y0 - 1, P.box.w + 2, 0.25); });
  };
  return [pts, paint];
};
const buoyPiece = (col) => P2.drawnPiece((g, ink) => { g.fillStyle = ink(col); D.ell(g, 0, 0.35, 0.36, 0.42); g.fillStyle = ink(C.cream, 'print'); D.rect(g, -0.34, 0.32, 0.68, 0.1); g.fillStyle = ink('#3a3c44'); D.rect(g, -0.04, 0.7, 0.08, 0.5); }, { w: 0.9, h: 1.3, name: 'buoy' });

// the temple 港口宮: a façade card (swallowtail roof ridges, doors, door gods, plaque, lanterns) and a box behind
const templeFacade = () => {
  const w = 12, h = 9.4;
  const roof = (g, y, ww, hh, curl) => { g.beginPath(); g.moveTo(-ww / 2, y); g.quadraticCurveTo(-ww / 2 - 0.4, y + hh * 0.9, -ww / 2 - curl, y + hh * 1.4); g.quadraticCurveTo(-ww * 0.3, y + hh * 0.9, 0, y + hh); g.quadraticCurveTo(ww * 0.3, y + hh * 0.9, ww / 2 + curl, y + hh * 1.4); g.quadraticCurveTo(ww / 2 + 0.4, y + hh * 0.9, ww / 2, y); g.closePath(); g.fill(); };
  const draw = (g) => { D.rect(g, -w / 2, 0, w, 5.2); roof(g, 5.0, w + 1.6, 1.5, 1.4); D.rect(g, -w * 0.32, 6.3, w * 0.64, 1.4); roof(g, 7.4, w * 0.8, 1.2, 1.2); D.ell(g, 0, 9.0, 0.5, 0.45); };
  const pts = P2.fromDrawing(draw, { w: w + 5, h: h + 0.6, res: 50, name: 'temple' });
  const paint = (P) => {
    const { g } = P;
    P.fill('#d8c8a8'); P.felt(0.4);
    P.layer((gg) => { gg.fillStyle = '#e6d6b6'; D.rect(gg, -w / 2, 0, w, 5.2); }, '#e6d6b6');
    P.marks('hatch', { color: '#a89878', alpha: 0.3, size: 0.03, angle: 0, region: { x0: -w / 2, x1: w / 2, y0: 0, y1: 5 } });
    // three red doors with gold studs and door gods (simplified panels)
    P.layer((gg) => { gg.fillStyle = C.red; D.rect(gg, -1.4, 0, 2.8, 3.6, 0.1); D.rect(gg, -4.6, 0, 2.0, 3.0, 0.1); D.rect(gg, 2.6, 0, 2.0, 3.0, 0.1); }, C.red, { rim: 0.5 });
    P.layer((gg) => { gg.fillStyle = '#e0b050'; D.ell(gg, -0.7, 1.9, 0.5, 0.7); D.ell(gg, 0.7, 1.9, 0.5, 0.7); }, '#e0b050', { depth: 0.5 });
    P.layer((gg) => { gg.fillStyle = '#3f6a8a'; D.ell(gg, -0.7, 2.0, 0.3, 0.4); D.ell(gg, 0.7, 2.0, 0.3, 0.4); }, '#3f6a8a', { depth: 0.4 });
    P.marks('rivet', { color: '#e0b050', alpha: 0.9, size: 0.12, units: true, region: { x0: -4.5, x1: -2.7, y0: 0.4, y1: 2.8 } });
    P.marks('rivet', { color: '#e0b050', alpha: 0.9, size: 0.12, units: true, region: { x0: 2.7, x1: 4.5, y0: 0.4, y1: 2.8 } });
    // plaque
    P.layer((gg) => { gg.fillStyle = '#2a3a5a'; D.rect(gg, -1.6, 3.9, 3.2, 0.95, 0.06); }, '#2a3a5a', { rim: 0.5 });
    P.draw(() => { g.save(); g.scale(1, -1); g.fillStyle = '#e8c060'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 0.66px ${FONT}`; g.fillText('港口宮', 0, -4.38); g.restore(); });
    // roofs: orange tile with ridge lines, a green-glazed ridge band and dragon-ish curls (scallops)
    P.layer((gg) => { gg.fillStyle = C.tile; roof(gg, 5.0, w + 1.6, 1.5, 1.4); roof(gg, 7.4, w * 0.8, 1.2, 1.2); }, C.tile);
    P.marks('hatch', { color: P2.shade(C.tile, -0.35), alpha: 0.5, size: 0.04, angle: 1.5708, region: { x0: -w / 2 - 1, x1: w / 2 + 1, y0: 5.0, y1: 9.2 } });
    P.layer((gg) => { gg.fillStyle = '#3f8a6a'; D.rect(gg, -w * 0.5, 6.3, w, 0.22); D.rect(gg, -w * 0.38, 8.5, w * 0.76, 0.2); }, '#3f8a6a', { depth: 0.6 });
    P.layer((gg) => { gg.fillStyle = '#e8c060'; D.ell(gg, 0, 9.0, 0.5, 0.45); }, '#e8c060');
    P.layer((gg) => { gg.fillStyle = '#d8c8a8'; D.rect(gg, -w * 0.32, 6.5, w * 0.64, 1.0); }, '#d8c8a8', { depth: 0.5 });
    P.parts((gg, ink) => { for (let i = 0; i < 7; i++) { gg.fillStyle = ink(['#3f8a6a', '#c8503a', '#e8c060', '#3f6a8a'][i % 4]); D.ell(gg, -3 + i, 6.95, 0.32, 0.26); } }, { depth: 0.4 });
    // red lanterns under the eaves (lit)
    const lan = (gg) => { for (const x of [-5.2, -2.1, 2.1, 5.2]) D.ell(gg, x, 4.4, 0.42, 0.5); };
    P.layer((gg) => { gg.fillStyle = '#d84a32'; lan(gg); }, '#d84a32');
    P.draw((gg) => { gg.fillStyle = '#2a1a10'; for (const x of [-5.2, -2.1, 2.1, 5.2]) { D.rect(gg, x - 0.25, 4.85, 0.5, 0.1); D.rect(gg, x - 0.25, 3.85, 0.5, 0.1); } });
    P.glow((gg) => { lan(gg); gg.globalAlpha = 0.5; D.rect(gg, -1.4, 0, 2.8, 3.6); });
    P.innerShade('#1a0e06', { alpha: 0.35, blurPx: 10 });
  };
  return [pts, paint];
};
// shophouse fronts (a box fold each)
const SIGNS = ['海產', '蚵仔煎', '冰店', '雜貨', '民宿', '魚丸湯', '鮮蚵', '茶'];
function shophouse(x, z, w, i) {
  const wall = [C.creamD, '#c9b8a0', '#b8c0bc', '#d8c0a0', '#a8b4b8'][i % 5], sign = [C.red, C.teal, C.blue, '#7a5a8a', C.gold][i % 5];
  const node = boxFold({ w, d: 4.5, wallH: 5.6 + (i % 3) * 1.2, roofH: 1.2, paper: H.paper, seed: 300 + i, print: H.cardOpts(x, z),
    paints: {
      front: (P) => {
        const { box, g } = P;
        P.gradient(P2.shade(wall, 0.06), P2.shade(wall, -0.08), 0.3); P.felt(0.35);
        const win = (gg) => { for (let k = 0; k < 2; k++) D.rect(gg, box.x0 + box.w * (0.14 + k * 0.46), box.h * 0.6, box.w * 0.3, box.h * 0.2, 0.05); D.rect(gg, box.x0 + box.w * 0.12, 0, box.w * 0.76, box.h * 0.34, 0.04); };
        P.layer((gg) => { gg.fillStyle = '#3a3438'; for (let k = 0; k < 2; k++) D.rect(gg, box.x0 + box.w * (0.12 + k * 0.46), box.h * 0.58, box.w * 0.34, box.h * 0.24, 0.05); D.rect(gg, box.x0 + box.w * 0.1, 0, box.w * 0.8, box.h * 0.37, 0.04); }, '#3a3438');
        P.draw((gg) => { gg.fillStyle = C.glow; win(gg); }); P.glow(win);
        P.marks('stripe', { color: '#c8a060', alpha: 0.5, size: 0.06, region: { x0: box.x0 + box.w * 0.12, x1: box.x0 + box.w * 0.88, y0: 0, y1: box.h * 0.34 } });
        P.layer((gg) => { gg.fillStyle = sign; D.rect(gg, box.x0 + box.w * 0.18, box.h * 0.4, box.w * 0.64, box.h * 0.14, 0.04); }, sign, { rim: 0.5 });
        P.draw(() => { const t = SIGNS[i % SIGNS.length]; g.save(); g.scale(1, -1); g.fillStyle = C.cream; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${Math.min(box.h * 0.1, box.w * 0.5 / t.length)}px ${FONT}`; g.fillText(t, (box.x0 + box.x1) / 2, -box.h * 0.47); g.restore(); });
        P.glow((gg) => { gg.globalAlpha = 0.35; D.rect(gg, box.x0 + box.w * 0.18, box.h * 0.4, box.w * 0.64, box.h * 0.14, 0.04); });
        P.layer((gg) => { gg.fillStyle = P2.shade(wall, -0.25); gg.fillRect(box.x0, box.h * 0.88, box.w, box.h * 0.05); }, wall, { depth: 0.4 });
        P.innerShade(P2.shade(wall, -0.6), { alpha: 0.35, blurPx: 10 });
      },
      gable: (P) => { P.gradient(P2.shade(wall, 0.0), P2.shade(wall, -0.15), 0.3); P.felt(0.35); P.marks('window', { color: '#3a3438', alpha: 0.9, size: 0.18, lit: 0.5, dark: '#2a262a' }); },
      roof: (P) => { P.gradient('#6a6e76', '#4a4e56', 0.3); P.marks('hatch', { color: '#30343a', alpha: 0.5, size: 0.04, angle: 1.5708 }); },
    } });
  H.glowing(node);
  popup(null, null, { node, height: 7, x, z, yaw: 0, level: true });
}

// wind turbine on the far coast: tower + three blades (the blades turn)
const turbineTower = P2.fromDrawing((g) => { D.poly(g, [[-0.35, 0], [0.35, 0], [0.16, 14], [-0.16, 14]]); D.rect(g, -0.5, 13.6, 1.0, 0.7, 0.2); }, { w: 1.2, h: 14.5, name: 'tower' });
const turbineBlades = P2.fromDrawing((g) => { for (let k = 0; k < 3; k++) { const a = k * 2.094 + 1.57; D.poly(g, [[Math.cos(a + 0.12) * 0.4, Math.sin(a + 0.12) * 0.4 + 7], [Math.cos(a) * 6.5, Math.sin(a) * 6.5 + 7], [Math.cos(a - 0.12) * 0.4, Math.sin(a - 0.12) * 0.4 + 7]]); } D.ell(g, 0, 7, 0.5, 0.5); }, { w: 14, h: 14, name: 'blades' });
const pale = (col) => (P) => { P.gradient(P2.shade(col, 0.05), P2.shade(col, -0.12), 0.3); P.marks('hatch', { color: P2.shade(col, -0.3), alpha: 0.25, size: 0.04, angle: 1.5 }); };

// ---- 5. the backdrop: the sky-page, cloud bank and the far coast -----------------------------------------------------------
function backdrop() {
  const W = 640, Hs = 120;
  const sky = (P) => {
    const { box } = P;
    P.gradient('#2a3a72', C.navy, 1.5708); P.felt(0.3);
    P.layer((g) => { g.fillStyle = '#1f2c5c'; for (let i = 0; i < 5; i++) { const y = 26 + i * 17; g.beginPath(); g.moveTo(-W / 2, y); for (let x = -W / 2; x <= W / 2; x += 8) g.lineTo(x, y + Math.sin(x * 0.03 + i) * 3 + Math.sin(x * 0.011 + i * 2) * 4); g.lineTo(W / 2, y + 8); g.lineTo(-W / 2, y + 8); g.fill(); } }, '#1f2c5c', { depth: 3 });
    const stars = []; const rr = P2.rng(77); for (let i = 0; i < 520; i++) stars.push([(rr() - 0.5) * W, 18 + rr() * (Hs - 22), 0.12 + rr() * 0.3]);
    P.draw((g) => { g.fillStyle = '#f1e8cf'; for (const [x, y, s] of stars) { D.poly(g, [[x, y + s * 2], [x + s * 0.5, y + s * 0.5], [x + s * 2, y], [x + s * 0.5, y - s * 0.5], [x, y - s * 2], [x - s * 0.5, y - s * 0.5], [x - s * 2, y], [x - s * 0.5, y + s * 0.5]]); } });
    // a crescent moon, high and to the left
    P.layer((g) => { g.fillStyle = '#f4e6c0'; g.beginPath(); g.arc(-70, 96, 5, 0, 7); g.fill(); }, '#f4e6c0');
    P.layer((g) => { g.fillStyle = '#26346a'; g.beginPath(); g.arc(-67.4, 97.6, 4.6, 0, 7); g.fill(); }, '#26346a', { depth: 1 });
    P.glow((g) => { g.globalAlpha = 0.7; for (const [x, y, s] of stars) D.ell(g, x, y, s * 0.8, s * 0.8); g.globalAlpha = 0.9; g.beginPath(); g.arc(-70, 96, 5, 0, 7); g.fill(); });
  };
  const skyPts = [[-W / 2, 0], [W / 2, 0], [W / 2, Hs], [-W / 2, Hs]];
  const sh = popup(skyPts, sky, { x: 0, z: -138, yaw: 0, res: 0.08, edge: 0.4, effects: 1 });
  H.glowing(sh.group);
  // cloud bank: lobed top
  const cl = []; for (let x = -W / 2; x <= W / 2; x += 4) cl.push([x, 20 + Math.sin(x * 0.05) * 5 + Math.sin(x * 0.13) * 3 + (Math.abs(Math.sin(x * 0.21)) * 4)]); cl.push([W / 2, 0], [-W / 2, 0]);
  const cloudPaint = (P) => { P.gradient('#34447a', '#222e5a', 1.5708); P.felt(0.3); P.layer((g) => { g.fillStyle = '#3c4c84'; for (let i = 0; i < 40; i++) D.ell(g, -W / 2 + i * 16 + 6, 16 + Math.sin(i) * 3, 9, 4); }, '#3c4c84', { depth: 2 }); };
  popup(cl.reverse(), cloudPaint, { x: 0, z: -132, yaw: 0, res: 0.1, edge: 0.3, effects: 1 });
  // the far coast: a low dark strip with tiny lights
  const co = []; for (let x = -W / 2; x <= W / 2; x += 6) co.push([x, 3 + Math.sin(x * 0.04) * 1.2 + (Math.sin(x * 0.17) > 0.7 ? 1.4 : 0)]); co.push([W / 2, 0], [-W / 2, 0]);
  const coastPaint = (P) => { P.fill('#1c2440'); P.layer((g) => { g.fillStyle = '#242e50'; g.fillRect(-W / 2, 0, W, 2.2); }, '#242e50', { depth: 1 }); const rr = P2.rng(5); const L = []; for (let i = 0; i < 160; i++) L.push([(rr() - 0.5) * W, 0.6 + rr() * 2]); P.draw((g) => { g.fillStyle = '#ffd890'; for (const [x, y] of L) D.ell(g, x, y, 0.22, 0.22); }); P.glow((g) => { for (const [x, y] of L) D.ell(g, x, y, 0.22, 0.22); }); };
  const ch = popup(co.reverse(), coastPaint, { x: 0, z: -124, yaw: 0, res: 0.15, edge: 0.2, effects: 1 });
  H.glowing(ch.group);
  // wind turbines on the coast (crosses would turn edge-on: a single card facing the camera, the blades a second card)
  const blades = [];
  for (let i = 0; i < 9; i++) {
    const x = -150 + i * 38 + (i % 2) * 6, z = -121, s = 0.8 + (i % 3) * 0.12;
    popup(turbineTower, pale('#c8ccd4'), { x, z, yaw: 0, scale: s, res: 0.5 });
    const m = makeCard(turbineBlades.map(([px, py]) => [px, py - 7]), { paint: pale('#d8dce2'), paper: H.paper, ...H.cardOpts(x, z, s, null, 0.5) });
    m.scale.setScalar(s); const hub = new THREE.Group(); hub.position.set(x, 14 * s, z + 0.3); hub.add(m); H.scene.add(hub); blades.push([hub, i]);
  }
  return blades;
}

// ---- 6. build the world --------------------------------------------------------------------------------------------------
const LIFE = { floaters: [], flags: [] };
let coupleHinge = null;
function buildWorld() {
  // the sea wall: platform segments along its line (face toward the land and the camera)
  const segs = [];
  for (let x = -150; x < 150; x += 12) segs.push([x, x + 12]);
  segs.forEach(([a, b], i) => {
    const za = wallZ(a), zb = wallZ(b), cx = (a + b) / 2, cz = (za + zb) / 2, L = Math.hypot(b - a, zb - za) + 0.12;
    const yaw = Math.atan2(-(zb - za), b - a);
    const ox = cx + Math.sin(yaw) * WALL_W / 2, oz = cz + Math.cos(yaw) * WALL_W / 2;
    const node = platform({ w: L, d: WALL_W, h: WALL_H, paper: H.paper, seed: 20 + i,
      paints: { face: concrete(C.wall), deck: concrete(C.wallL), support: concrete(C.wallD) }, print: H.cardOpts(ox, oz) });
    const hd = popup(null, null, { node, height: WALL_H, x: ox, z: oz, yaw, level: true });
    // who sits on this stretch of wall: the couple at COUPLE_X, small groups of spectators elsewhere
    const deck = node.userData.deck;
    if (COUPLE_X >= a && COUPLE_X < b) {
      coupleHinge = popup(...couplePiece(), { parent: deck, x: COUPLE_X - cx, z: -WALL_W + 0.55, yaw: -yaw, order: hd.order + 0.5 });
    } else if (Math.abs(cx - COUPLE_X) < 70 && i % 2 === 0) {
      rnd = P2.rng(400 + i);
      const n = 1 + Math.floor(rnd() * 3);
      for (let k = 0; k < n; k++) popup(...backPerson({ shirt: pick(SHIRTS), hairLong: rnd() < 0.4, seat: true, kid: false }), { parent: deck, x: (k - (n - 1) / 2) * 1.5 + (rnd() - 0.5) * 2, z: -WALL_W + 0.55, yaw: -yaw, order: hd.order + 0.5 + k * 0.1 });
    }
  });
  // tetrapods piled along the sea side of the wall
  rnd = P2.rng(31);
  for (let x = -148; x < 148; x += 2.6) {
    if (Math.abs(x - PIER_X) < 4) continue;
    const z = wallZ(x) - WALL_W / 2 - 1.2 - rnd() * 2.2;
    popup(tetrapodPts, tetrapodPaint, { x: x + (rnd() - 0.5), z, cross: true, scale: 0.9 + rnd() * 0.35 });
  }
  // the pier out to sea with rafts moored along it
  {
    const len = 22, cx = PIER_X, cz = wallZ(PIER_X) - WALL_W / 2 - len / 2;
    const posts = (w, h) => P2.fromDrawing((g) => { D.rect(g, -w / 2, h - 0.3, w, 0.3); const n = Math.max(1, Math.round(w / 1.4)); for (let i = 0; i <= n; i++) D.rect(g, -w / 2 + i * (w - 0.24) / n, 0, 0.24, h); }, { w: w + 0.2, h: h + 0.05, name: 'pier posts' });
    const node = platform({ w: 4.2, d: len, h: 1.8, paper: H.paper, seed: 90, facePts: posts(4.2, 1.8), supportPts: posts(3.8, 1.8).map(([x, y]) => [x, y - 1.8]),
      paints: { face: (P) => P.fill(C.woodD), deck: (P) => { P.fill(C.wood); P.marks('stripe', { color: C.woodD, alpha: 0.5, size: 0.04 }); }, support: (P) => P.fill(C.woodD) }, print: H.cardOpts(cx, cz) });
    popup(null, null, { node, height: 1.8, x: cx, z: cz + len / 2, yaw: 0, level: true });
    for (let k = 0; k < 4; k++) { const h = popup(...raftPiece(5 + (k % 2), [C.teal, C.blue, '#8a5a3a', C.red][k]), { x: cx + (k % 2 ? 5.2 : -5.4), z: cz + len / 2 - 4 - k * 4.8, yaw: k % 2 ? 0.1 : -0.1, sway: 0.2 }); LIFE.floaters.push(h); H.lamp(cx + (k % 2 ? 5.2 : -5.4), 2.5, cz + len / 2 - 4 - k * 4.8, 0.3, 6); }
  }
  // oyster racks in rows on the sea (both sides; the middle stays open for the fireworks' light on the water)
  rnd = P2.rng(41);
  for (const [x0, z0, n, rows] of [[-80, -18, 30, 4], [-70, -32, 26, 3], [30, -20, 28, 4], [50, -36, 24, 3], [-110, -46, 30, 3], [86, -52, 26, 3]]) {
    for (let row = 0; row < rows; row += 1) { const w = n * 1.3; popup(...rackPiece(w * 0.48), { x: x0 + w * 0.25 + (row % 2) * 3, z: z0 - row * 2.2 + 0.2, yaw: (rnd() - 0.5) * 0.1 }); popup(...rackPiece(w * 0.44), { x: x0 + w * 0.76 - (row % 2) * 2, z: z0 - row * 2.2 + 0.2, yaw: (rnd() - 0.5) * 0.1 }); }
  }
  // rafts out at sea and buoys
  for (const [x, z, c] of [[-14, -16, C.teal], [16, -26, C.blue], [-56, -10, C.red], [66, -14, '#8a5a3a'], [-24, -38, C.blue], [34, -44, C.teal], [-90, -24, C.red]]) { const h = popup(...raftPiece(5.2, c), { x, z, yaw: (rnd() - 0.5) * 0.5, sway: 0.2 }); LIFE.floaters.push(h); H.lamp(x, 2.5, z, 0.25, 7); }
  for (const [x, z] of [[-6, -9], [9, -12], [-30, -14], [24, -9], [0, -30], [-44, -28], [44, -24]]) { const h = popup(...buoyPiece(rnd() < 0.5 ? C.red : '#e8c060'), { x, z }); LIFE.floaters.push(h); }
  // the fireworks barges
  for (const [x, z] of BARGES) popup(...bargePiece(8), { x, z, yaw: 0 });

  // the harbour land: lamps, title banner, carts, scooters, people, shells, baskets, casuarinas, temple, shophouses
  for (let x = -140; x <= 140; x += 14) { popup(lampPts, lampPaint, { x, z: wallZ(x) + 5.2, yaw: 0 }); H.lamp(x + 0.8, 4.9, wallZ(x) + 5.6, 1.0, 12); }
  const ban = popup(...bannerPiece('東石港・那晚的煙火', 11), { x: -16, z: wallZ(-16) + 7.5, yaw: 0.05 }); H.glowing(ban.group);
  const carts = [['蚵嗲', C.red, -22], ['烤香腸', C.teal, 26], ['剉冰', C.blue, 40], ['蚵仔煎', C.gold, -48], ['烤玉米', C.red, 52]];
  for (const [n, c, x] of carts) { const h = popup(...cartPiece(n, c), { x, z: wallZ(x) + 12.5, yaw: (x % 2) * 0.05 }); H.glowing(h.group); H.lamp(x, 3.2, wallZ(x) + 13.5, 0.7, 9); }
  rnd = P2.rng(77);
  for (let x = -120; x <= 120; x += 7) {
    if (rnd() < 0.25) continue;
    const z = wallZ(x) + 2.6 + rnd() * 4.5, n = 1 + Math.floor(rnd() * 3);
    for (let k = 0; k < n; k++) { const ph = rnd() < 0.3; const h = popup(...backPerson({ shirt: pick(SHIRTS), pants: pick(['#2e3442', '#4a3c34', '#3a4a5a']), hairLong: rnd() < 0.45, kid: rnd() < 0.18, phone: ph, cap: rnd() < 0.2, flag: rnd() < 0.15 }), { x: x + k * 1.3 + (rnd() - 0.5), z: z + (rnd() - 0.5) * 1.2, yaw: (rnd() - 0.5) * 0.25 }); }
  }
  for (let x = -110; x <= 110; x += 9) { const z = wallZ(x) + 15 + rnd() * 3; if (rnd() < 0.5) popup(...scooterPiece(pick([C.red, C.cream, C.blue, '#6f8f6a', '#d9a441'])), { x, z, yaw: 0.3 + (rnd() - 0.5) * 0.3 }); else popup(...(rnd() < 0.5 ? shellPile() : basketStack()), { x, z }); }
  for (let x = -140; x <= 140; x += 6.5) { if (x > -48 && x < 26) continue; const z = wallZ(x) + 21 + rnd() * 2.5; popup(...casuarina(between(7, 10)), { x: x + (rnd() - 0.5) * 2, z, cross: true, sway: 0.25 }); }
  // temple 港口宮 on its plaza, lanterns, an incense burner
  const tp = popup(...templeFacade(), { x: -30, z: 22, yaw: 0 }); H.glowing(tp.group); H.lamp(-30, 4.5, 24.5, 1.4, 16);
  { const node = boxFold({ w: 11.5, d: 8, wallH: 5.0, roofH: 2.4, paper: H.paper, seed: 600, print: H.cardOpts(-30, 18),
      paints: { front: (P) => { P.fill('#d8c8a8'); }, gable: (P) => { P.fill('#d0c0a0'); P.marks('stripe', { color: '#b8a888', alpha: 0.4, size: 0.04 }); }, roof: (P) => { P.gradient(C.tile, P2.shade(C.tile, -0.2), 0.3); P.marks('hatch', { color: P2.shade(C.tile, -0.4), alpha: 0.5, size: 0.04, angle: 1.5708 }); } } });
    popup(null, null, { node, height: 7, x: -30, z: 21.5, yaw: 0, level: true }); }
  for (let i = 0; i < 12; i++) { const x = -150 + i * 26 + (i % 3) * 3; if (x > -48 && x < -12) continue; shophouse(x, 33 + (i % 2) * 2, 9 + (i % 3) * 1.5, i); }
  for (let i = 0; i < 12; i++) { const x = -144 + i * 26; if (x > -50 && x < -10) continue; shophouse(x, 44, 10, i + 5); }
  return backdrop();
}
let BLADES = [];
if (!flags.TEST) BLADES = buildWorld();
else {
  // the material test: a wall stretch, the couple, a tetrapod, a lamp
  const node = platform({ w: 12, d: WALL_W, h: WALL_H, paper: H.paper, seed: 1, paints: { face: concrete(C.wall), deck: concrete(C.wallL), support: concrete(C.wallD) }, print: H.cardOpts(0, -4) });
  const hd = popup(null, null, { node, height: WALL_H, x: 0, z: -4 + WALL_W / 2, yaw: 0, level: true });
  coupleHinge = popup(...couplePiece(), { parent: node.userData.deck, x: 0, z: -WALL_W + 0.55, yaw: 0, order: hd.order + 0.5 });
  popup(tetrapodPts, tetrapodPaint, { x: 4, z: -8, cross: true });
  popup(lampPts, lampPaint, { x: -4, z: 0, yaw: 0 });
}

// ---- 7. the fireworks ---------------------------------------------------------------------------------------------------
// Each burst is a rig of paper petals hinged at its centre: they lie folded back (pointing away from the camera) and
// bloom forward about their hinges with an overshoot; their printed cream card is lit from inside in the burst's
// colour (emissive), a point light flashes the sea and the wall, then the glow fades and the petals fold closed.
const petalDesign = (len, w, kind) => {
  const pts = [];
  if (kind === 'dot') {  // a stalk with a round head (a "peony" star)
    for (let i = 0; i <= 18; i++) { const a = -Math.PI / 2 + i / 18 * Math.PI * 2; pts.push([Math.cos(a) * w * 0.5, len - w * 0.5 + Math.sin(a) * w * 0.5]); }
    pts.splice(0, 0, [w * 0.08, 0]); pts.push([-w * 0.08, 0]);
    // order: from base right, round head, back to base left
    const head = []; for (let i = 0; i <= 20; i++) { const a = -Math.PI / 2 + 0.35 + i / 20 * (Math.PI * 2 - 0.7); head.push([Math.cos(a) * w * 0.5, len - w * 0.5 + Math.sin(a) * w * 0.5]); }
    return [[w * 0.08, 0], ...head, [-w * 0.08, 0]];
  }
  // a comet trail: thin at the hinge, a fat rounded head
  const out = [];
  for (let i = 0; i <= 10; i++) { const t = i / 10; out.push([w * (0.06 + 0.32 * t * t), len * 0.78 * t]); }
  for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI; out.push([Math.cos(a) * w * 0.4, len * 0.78 + Math.sin(a) * len * 0.22]); }
  for (let i = 10; i >= 0; i--) { const t = i / 10; out.push([-w * (0.06 + 0.32 * t * t), len * 0.78 * t]); }
  return out;
};
const petalPaint = (len, w, kind) => (P) => {
  P.fill('#f6ecd6'); P.felt(0.25);
  if (kind === 'dot') {
    P.layer((g) => { g.fillStyle = '#fff8e6'; D.ell(g, 0, len - w * 0.5, w * 0.42, w * 0.42); }, '#fff8e6', { depth: 0.4 });
    P.draw((g) => { g.fillStyle = '#e8d8b0'; D.ell(g, 0, len - w * 0.5, w * 0.16, w * 0.16); });
    P.glow((g) => { g.globalAlpha = 0.45; D.rect(g, -w * 0.1, 0, w * 0.2, len); g.globalAlpha = 1; D.ell(g, 0, len - w * 0.5, w * 0.5, w * 0.5); });
    return;
  }
  P.layer((g) => { g.fillStyle = '#fffaf0'; g.beginPath(); g.moveTo(0, len * 0.2); g.quadraticCurveTo(w * 0.22, len * 0.7, 0, len * 0.97); g.quadraticCurveTo(-w * 0.22, len * 0.7, 0, len * 0.2); g.fill(); }, '#fffaf0', { depth: 0.4 });
  P.draw((g) => { g.fillStyle = '#e6d2a6'; for (let i = 0; i < 5; i++) { const y = len * (0.28 + i * 0.12), r = w * (0.05 + i * 0.016); D.ell(g, 0, y, r, r); } });
  P.glow((g) => {
    const gr = g.createLinearGradient(0, 0, 0, len); gr.addColorStop(0, 'rgba(255,255,255,0.05)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, '#fff');
    g.fillStyle = gr; g.beginPath(); P2.tracePath(g, petalDesign(len, w, kind)); g.fill();
  });
};
const PETAL_LEN = 7;
const DESIGNS = {};
function design(name, len, w, kind) {
  if (DESIGNS[name]) return DESIGNS[name];
  const pts = petalDesign(len, w, kind);
  const m = makeCard(pts, { paint: petalPaint(len, w, kind), paper: H.paper, thickness: 0.06, edgeWidth: 0.05, pxPerUnit: 36, effects: 1, back: false, seed: 900 + Object.keys(DESIGNS).length, glow: 0, contact: null });
  DESIGNS[name] = m;
  return m;
}
const KINDS = {   // rings: [design, count, len scale, colour slot]
  peony:  [['trail', 22, 1, 0], ['short', 12, 0.55, 1]],
  dots:   [['dot', 18, 1, 0], ['dot', 10, 0.55, 1]],
  willow: [['trail', 26, 1.15, 0], ['short', 10, 0.45, 1]],
  ring:   [['dot', 16, 1, 0]],
  small:  [['dot', 10, 1, 0]],
  giant:  [['gtrail', 40, 1, 0], ['gtrail', 28, 0.68, 1], ['gdot', 18, 0.4, 2]],
};
function makeRig(kind) {
  const group = new THREE.Group(); group.visible = false; H.scene.add(group);
  const rings = [];
  const spec = KINDS[kind];
  spec.forEach(([dn, n, ls, slot], ri) => {
    const base = dn === 'trail' ? design('trail', PETAL_LEN, 1.0, 'trail') : dn === 'short' ? design('short', PETAL_LEN * 0.6, 0.9, 'trail') : dn === 'dot' ? design('dot', PETAL_LEN, 1.0, 'dot')
      : dn === 'gtrail' ? design('gtrail', 24, 2.4, 'trail') : design('gdot', 24, 3.2, 'dot');
    const mats = base.material.map((m) => m.clone());
    const petals = [];
    for (let i = 0; i < n; i++) {
      const th = (i / n) * Math.PI * 2 + (ri % 2) * Math.PI / n;
      const a = new THREE.Group(); a.rotation.z = th; const b = new THREE.Group(); a.add(b);
      const mesh = new THREE.Mesh(base.geometry, mats); mesh.scale.setScalar(ls); mesh.castShadow = false; mesh.receiveShadow = false;
      mesh.position.z = ri * 0.12 - (i % 2) * 0.04;   // rings stacked a hair apart, alternate petals too: no flicker
      b.add(mesh); group.add(a); petals.push({ a, b, th });
    }
    rings.push({ mats, petals, slot });
  });
  // the comet that carries the shell up, and its little trail
  const comet = design('dot', PETAL_LEN, 1.0, 'dot');
  const cmats = comet.material.map((m) => m.clone());
  const trail = [];
  for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(comet.geometry, cmats); m.scale.setScalar(0.12 - k * 0.02); m.visible = false; m.castShadow = false; H.scene.add(m); trail.push(m); }
  // its reflection printed on the water: a flat streak of dashes lit in the burst colour
  const refl = new THREE.Mesh(REFL_GEO, REFL_MAT.clone()); refl.rotation.x = -Math.PI / 2; refl.visible = false; H.scene.add(refl);
  return { kind, group, rings, cmats, trail, refl, busyUntil: -1 };
}
// the reflection streak texture
const REFL_GEO = new THREE.PlaneGeometry(1, 1);
const REFL_MAT = (() => {
  const c = document.createElement('canvas'); c.width = 64; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 64, 512); const r = P2.rng(3);
  for (let y = 6; y < 506; y += 9) { const w = 10 + r() * 40 * (1 - y / 600), a = 0.35 + 0.65 * (1 - y / 512); g.fillStyle = `rgba(255,255,255,${a})`; g.fillRect(32 - w / 2 + (r() - 0.5) * 8, y, w, 4); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({ map: t, color: '#000000', blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
})();

// the show: a seeded schedule of bursts { t (burst time), x, y, z, kind, cols, r (scale), rise }
const SHOW = [];
{
  const R = P2.rng(2025);
  const pal = [[FW.gold, FW.white], [FW.rose, FW.gold], [FW.jade, FW.white], [FW.violet, FW.rose], [FW.red, FW.gold], [FW.white, FW.blue], [FW.blue, FW.jade]];
  const add = (t, x, y, kind, cols, r, z = -60) => SHOW.push({ t, x, y, z, kind, cols, r, rise: 1.0 + y / 60 });
  // the first, alone; then a slow call and answer
  add(18.0, 0, 17, 'peony', pal[0], 1.0);
  add(20.0, -23, 15, 'dots', pal[1], 0.9);
  add(21.7, 23, 16, 'peony', pal[2], 0.95);
  add(23.3, -10, 20, 'willow', [FW.white, FW.gold], 1.1);
  add(23.7, 14, 14, 'dots', pal[3], 0.8);
  add(25.0, 0, 21, 'peony', pal[4], 1.25);
  add(25.6, -34, 14, 'ring', pal[5], 0.8);
  add(26.2, 34, 15, 'dots', pal[1], 0.85);
  // the build: faster, more of them, higher, a flurry at the end
  let t = 27.0;
  while (t < 36.2) {
    const k = R(), kind = k < 0.35 ? 'peony' : k < 0.6 ? 'dots' : k < 0.8 ? 'willow' : 'ring';
    add(t, (R() - 0.5) * 96, 13 + R() * 13, kind, pal[Math.floor(R() * pal.length)], 0.75 + R() * 0.5, -58 - R() * 10);
    t += t < 33 ? 0.55 + R() * 0.35 : 0.3 + R() * 0.2;
  }
  // the finale: a breath, then the giant (and its ring), then a second giant willow and a crackle of small stars
  add(40.0, 0, 26, 'giant', [FW.gold, FW.rose, FW.white], 1.0, -66);
  add(40.25, -34, 18, 'peony', pal[2], 1.0); add(40.25, 34, 18, 'peony', pal[3], 1.0);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3; add(41.2 + i * 0.22, Math.cos(a) * 34, 24 + Math.sin(a) * 15, 'dots', pal[(i + 1) % pal.length], 0.7, -64); }
  add(43.4, 6, 22, 'giant', [FW.white, FW.gold, FW.jade], 0.85, -62);
  for (let i = 0; i < 14; i++) add(44.2 + i * 0.16, (R() - 0.5) * 80, 10 + R() * 22, 'small', [pick2(R, [FW.white, FW.gold, FW.rose])], 0.5, -56 - R() * 6);
}
// the paper-star show (FWMODE 'sparks'): real shell types and a real programme: an opening shell with a pistil,
// mirrored pairs on the beat, a low fan of peonies racing along the barges (star mine), senrin and rings, then the
// shakudama giant with a double pistil and a hanging gold kamuro curtain, glitter crackling as it falls.
const SHOW_A = [];
{
  const R = P2.rng(7);
  const B = 60 / 72;   // a beat
  const RD = { kiku: 12, botan: 10, kamuro: 13, ring: 10, palm: 12, glitter: 8, senrin: 12 };
  const A = (t, x, y, type, cols, o = {}) => SHOW_A.push({ t, x, y, z: -60, type, R: RD[type], cols, rise: 1.0 + y / 50, ...o });
  A(18.0, 0, 20, 'kiku', [FW.gold, FW.white], { pistil: FW.rose, n: 120 });
  A(18.0 + 3 * B, -22, 16, 'botan', [FW.jade]); A(18.0 + 3 * B, 22, 16, 'botan', [FW.jade]);
  A(18.0 + 5 * B, -12, 22, 'kiku', [FW.violet, FW.white]); A(18.0 + 5 * B, 12, 22, 'kiku', [FW.violet, FW.white]);
  A(18.0 + 7 * B, 0, 24, 'kamuro', [FW.gold]);
  A(18.0 + 8.5 * B, -30, 18, 'ring', [FW.rose, FW.gold], { tilt: 0.9, yaw: 0.4 }); A(18.0 + 9 * B, 30, 18, 'ring', [FW.blue, FW.white], { tilt: 0.9, yaw: -0.4 });
  A(18.0 + 10 * B, 0, 19, 'senrin', [FW.gold, FW.rose, FW.jade], { R: 12 });
  // star mine: a fan of small peonies racing along the barges, out and back
  let t = 27.0;
  for (let i = 0; i < 9; i++) A(t + i * 0.18, -46 + i * 11.5, 9 + (i % 2) * 2, 'botan', [[FW.red, FW.gold, FW.white][i % 3]], { R: 6, n: 60 });
  for (let i = 0; i < 9; i++) A(t + 2.2 + i * 0.18, 46 - i * 11.5, 11 + (i % 2) * 2, 'botan', [[FW.jade, FW.blue, FW.violet][i % 3]], { R: 6, n: 60 });
  A(29.6, -20, 24, 'kiku', [FW.rose, FW.gold], { pistil: FW.white }); A(30.0, 20, 24, 'kiku', [FW.jade, FW.gold], { pistil: FW.white });
  A(31.0, 0, 26, 'palm', [FW.gold], { R: 14 });
  A(31.8, -34, 20, 'senrin', [FW.white, FW.rose], { R: 11 }); A(32.2, 34, 20, 'senrin', [FW.white, FW.jade], { R: 11 });
  t = 33.0;
  while (t < 36.6) { const k = R(); const type = k < 0.35 ? 'kiku' : k < 0.6 ? 'botan' : k < 0.75 ? 'glitter' : k < 0.88 ? 'ring' : 'kamuro';
    const pal = [[FW.gold, FW.white], [FW.rose, FW.gold], [FW.jade, FW.white], [FW.violet, FW.rose], [FW.red, FW.gold], [FW.blue, FW.jade]][Math.floor(R() * 6)];
    A(t, (R() - 0.5) * 90, 14 + R() * 14, type, pal, { R: 8 + R() * 6, z: -58 - R() * 10, tilt: 0.6 + R() * 0.6, yaw: (R() - 0.5), pistil: type === 'kiku' && R() < 0.5 ? FW.white : undefined }); t += 0.3 + R() * 0.25; }
  // the finale: the giant (shakudama) with a double pistil, its colour changing gold to rose
  A(40.0, 0, 30, 'kiku', [FW.gold, FW.rose], { R: 34, n: 300, pistil: FW.white, pistil2: FW.jade, z: -66, rise: 1.9 });
  A(40.35, -38, 20, 'kamuro', [FW.gold], { R: 16 }); A(40.35, 38, 20, 'kamuro', [FW.gold], { R: 16 });
  for (let i = 0; i < 7; i++) A(41.4 + Math.abs(i - 3) * 0.2, -48 + i * 16, 26, 'kamuro', [FW.gold], { R: 13, n: 90 });   // the gold curtain, from the middle out
  A(43.6, 4, 28, 'kamuro', [FW.gold], { R: 30, n: 240, z: -64, rise: 1.7 });
  for (let i = 0; i < 10; i++) A(44.3 + i * 0.17, (R() - 0.5) * 84, 12 + R() * 22, 'glitter', [FW.white], { R: 7 + R() * 4 });
}
const STARS_A = expandShow(SHOW_A);
const OLD = FWMODE === 'petals';
if (!OLD) { SHOW.length = 0; for (const b of SHOW_A) SHOW.push({ t: b.t, x: b.x, y: b.y, z: b.z, rise: b.rise, cols: b.cols, r: b.R / 9, kind: b.R > 25 ? 'giant' : (b.type === 'kamuro' || b.type === 'glitter' || b.type === 'senrin') ? 'willow' : b.R < 7 ? 'small' : 'peony' }); }
function pick2(R, a) { return a[Math.floor(R() * a.length)]; }
const LIFE_T = 5.6;   // seconds a rig stays busy after its burst
// rig pools, assigned statically (first free rig of the kind), so any time t can be posed directly
const RIGS = { giant: [], other: {} };
for (const b of (OLD ? SHOW : [])) {
  const poolKey = b.kind;
  RIGS.other[poolKey] = RIGS.other[poolKey] || [];
  const pool = RIGS.other[poolKey];
  let rig = pool.find((r) => r.busyUntil < b.t - b.rise - 0.1);
  if (!rig) { rig = makeRig(b.kind); pool.push(rig); rig.shows = []; }
  rig.busyUntil = b.t + LIFE_T; rig.shows.push(b); b.rig = rig;
}
// point lights: a fixed pool (the light count must not change after the first compile)
const FLASH = [];
for (let i = 0; i < 8; i++) { const L = new THREE.PointLight('#ffffff', 0, 150, 1.1); L.position.set(0, 20, -60); H.scene.add(L); FLASH.push(L); }

// sparks: little star cards that drift down from each burst and sink into the sea
const SPARK_GEO = (() => { const s = 0.5; const pts = [[0, s * 2], [s * 0.4, s * 0.4], [s * 2, 0], [s * 0.4, -s * 0.4], [0, -s * 2], [-s * 0.4, -s * 0.4], [-s * 2, 0], [-s * 0.4, s * 0.4]]; return pts; })();
const sparkBase = makeCard(SPARK_GEO, { paint: (P) => { P.fill('#fff6e0'); P.glow((g) => { g.beginPath(); P2.tracePath(g, SPARK_GEO); g.fill(); }); }, paper: H.paper, thickness: 0.04, edgeWidth: 0.02, pxPerUnit: 30, effects: 0, back: false, glow: 0, contact: null });
const SPARK_MATS = {};
const sparkMat = (col) => { if (!SPARK_MATS[col]) { const ms = sparkBase.material.map((m) => m.clone()); ms[0].emissive.set(col); ms[0].emissiveIntensity = 1.6; ms[0].color.set(col); SPARK_MATS[col] = ms; } return SPARK_MATS[col]; };
const SPARKS = [];
{
  const R = P2.rng(99);
  for (const b of (OLD ? SHOW : [])) {
    const n = b.kind === 'giant' ? 26 : b.kind === 'small' ? 3 : 8;
    for (let k = 0; k < n; k++) {
      const a = R() * Math.PI * 2, rr = (0.5 + R() * 0.5) * PETAL_LEN * b.r * (b.kind === 'giant' ? 3.4 : 1);
      SPARKS.push({ t0: b.t + 0.35 + R() * 0.5, x: b.x + Math.cos(a) * rr, y: b.y + Math.sin(a) * rr, z: b.z + 2 + R() * 3, vx: (R() - 0.5) * 1.2, vy: -0.8 - R() * 1.4, spin: (R() - 0.5) * 4, col: b.cols[k % b.cols.length], s: 0.35 + R() * 0.35 });
    }
  }
  // meshes from a pool, assigned by time
  const pool = [];
  for (const sp of SPARKS) {
    const tEnd = sp.t0 + fallTime(sp);
    let m = pool.find((p) => p.until < sp.t0 && p.col === sp.col);
    if (!m) { m = { mesh: new THREE.Mesh(sparkBase.geometry, sparkMat(sp.col)), until: 0, col: sp.col, list: [] }; m.mesh.castShadow = false; m.mesh.visible = false; H.scene.add(m.mesh); pool.push(m); }
    m.until = tEnd; m.list.push(sp); sp.slot = m;
  }
  SPARKS.pool = pool;
}
function fallTime(sp) { // y(s) = y + vy s - 0.6 s^2 hits 0.1
  const a = 0.6, b = -sp.vy, c = -(sp.y - 0.1); return (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a);
}

const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const bloom = (s) => (s <= 0 ? 0 : 1 - Math.exp(-s * 6.5) * Math.cos(s * 10.5));   // rises fast, ~12 % overshoot, settles by ~0.9 s
const _col = new THREE.Color(), WHITE = new THREE.Color('#ffffff');
const SPK = OLD ? null : createSparks(H.scene, { look: new URLSearchParams(location.search).get('look') || 'glow' });
const REFLS = OLD ? [] : Array.from({ length: 10 }, () => { const m = new THREE.Mesh(REFL_GEO, REFL_MAT.clone()); m.rotation.x = -Math.PI / 2; m.visible = false; H.scene.add(m); return m; });
function poseA(t) {
  SPK.pose(STARS_A, SHOW_A, t, H.camera);
  const load = [];
  for (const b of SHOW_A) { const s = t - b.t; if (s < 0 || s > 3.5) continue; const g = (s < 0.05 ? s / 0.05 : Math.exp(-(s - 0.05) / (b.type === 'kamuro' ? 1.6 : 0.9))) * (b.R / 12) ** 1.2; load.push([g, b]); }
  load.sort((a, b) => b[0] - a[0]);
  FLASH.forEach((L, i) => { const e = load[i]; if (!e || e[0] < 0.01) { L.intensity = 0; return; } L.color.set(e[1].cols[0]); L.position.set(e[1].x, e[1].y, e[1].z + 6); L.intensity = e[0] * 30; });
  REFLS.forEach((m, i) => { const e = load[i]; m.visible = !!e && e[0] > 0.03; if (!m.visible) return; const b = e[1]; m.position.set(b.x, 0.06, b.z + 16 + b.R * 0.5); m.scale.set(0.5 * b.R, 30 + b.R, 1); _col.set(b.cols[0]).multiplyScalar(Math.min(1, e[0] * 0.25)); m.material.color.copy(_col); });
}
function poseFireworks(t) {
  if (!OLD) { poseA(t); return; }
  const lightLoad = [];
  for (const pool of Object.values(RIGS.other)) for (const rig of pool) {
    // the rig's current show: the latest whose launch has started
    let b = null; for (const s of rig.shows) if (t >= s.t - s.rise) b = s;
    const s = b ? t - b.t : -99;
    const alive = b && s < LIFE_T;
    // comet
    if (alive && s < 0) {
      const u = 1 - Math.pow(-s / b.rise, 1.6);   // decelerating climb
      rig.trail.forEach((m, k) => { const uu = Math.max(0, u - k * 0.035); m.visible = true; m.position.set(b.x + Math.sin(uu * 3 + k) * 0.15, 1.2 + (b.y - 1.2) * uu, b.z); m.lookAt(H.camera.position); });
      rig.cmats[0].emissive.set(b.cols[0]); rig.cmats[0].emissiveIntensity = 2.2; rig.cmats[0].color.set(b.cols[0]);
    } else rig.trail.forEach((m) => { m.visible = false; });
    if (!alive || s < 0) { rig.group.visible = false; rig.refl.visible = false; continue; }
    rig.group.visible = true;
    rig.group.position.set(b.x, b.y, b.z);
    rig.group.rotation.set(0, Math.atan2(H.camera.position.x - b.x, H.camera.position.z - b.z), 0);
    rig.group.scale.setScalar(b.r);
    // bloom open, hold, droop (willow), fold closed
    const open = bloom(s), close = ease((s - 3.7) / 0.6);
    if (close >= 0.99) { rig.group.visible = false; rig.refl.visible = false; continue; }
    const phi = (-Math.PI / 2) * (1 - open) + (-Math.PI / 2 + 0.05) * close * open;
    const droop = (b.kind === 'willow' || b.kind === 'giant' ? 0.5 : 0.15) * ease((s - 0.5) / 3);
    const glow = s < 0.06 ? 2.6 * s / 0.06 : 2.6 * Math.exp(-(s - 0.06) / 1.25) * (1 - ease((s - 2.7) / 1.1));
    for (const ring of rig.rings) {
      const col = b.cols[ring.slot % b.cols.length];
      ring.mats[0].emissive.set(col); ring.mats[0].emissiveIntensity = glow * (ring.slot ? 0.9 : 1);
      _col.set(col).lerp(WHITE, 0.2); ring.mats[0].color.copy(_col);
      for (const p of ring.petals) {
        // the droop pulls each petal toward pointing down (theta = PI)
        let d = Math.PI - (p.th % (Math.PI * 2)); if (d > Math.PI) d -= Math.PI * 2;
        p.a.rotation.z = p.th + d * droop;
        p.b.rotation.x = phi;
      }
    }
    // reflection on the water
    rig.refl.visible = glow > 0.04;
    if (rig.refl.visible) { rig.refl.position.set(b.x, 0.06, b.z + 18 + b.r * 4); rig.refl.scale.set(5 * b.r, 34 + b.r * 10, 1); _col.set(b.cols[0]).multiplyScalar(Math.min(1, glow * 0.22)); rig.refl.material.color.copy(_col); }
    lightLoad.push([glow * (b.kind === 'giant' ? 2.2 : 1) * b.r, b]);
  }
  lightLoad.sort((a, b) => b[0] - a[0]);
  FLASH.forEach((L, i) => { const e = lightLoad[i]; if (!e || e[0] < 0.01) { L.intensity = 0; return; } L.color.set(e[1].cols[0]); L.position.set(e[1].x, e[1].y, e[1].z + 6); L.intensity = e[0] * 26; });
  // sparks
  for (const slot of SPARKS.pool) {
    let sp = null; for (const q of slot.list) if (t >= q.t0) sp = q;
    const s = sp ? t - sp.t0 : -1;
    if (!sp || s < 0 || s > fallTime(sp)) { slot.mesh.visible = false; continue; }
    slot.mesh.visible = true;
    slot.mesh.position.set(sp.x + sp.vx * s + Math.sin(s * 1.7 + sp.x) * 0.4, sp.y + sp.vy * s - 0.6 * s * s, sp.z);
    slot.mesh.rotation.set(0, Math.atan2(H.camera.position.x - sp.x, H.camera.position.z - sp.z), sp.spin * s);
    slot.mesh.scale.setScalar(sp.s);
  }
}

// ---- 8. the camera: six shots, cut on the bars of the score (72 bpm: a bar is 3.333 s) -------------------------------------
const BAR = 60 / 72 * 4;
const SHOTS = [
  { t0: 0, t1: 3 * BAR, from: { pos: [18, 72, 82], tgt: [-10, 0, 6] }, to: { pos: [8, 46, 58], tgt: [-4, 2, 0] } },
  { t0: 3 * BAR, t1: 5 * BAR, from: { pos: [-17, 8, 14], tgt: [-3, 3.4, -1] }, to: { pos: [-7, 6.8, 11.5], tgt: [4.5, 3.6, -1.5] } },
  { t0: 5 * BAR, t1: 8 * BAR, from: { pos: [11, 9.5, 26], tgt: [2, 8, -55] }, to: { pos: [8.5, 8.8, 19], tgt: [1, 8.6, -56] } },
  { t0: 8 * BAR, t1: 11 * BAR, from: { pos: [-8, 13, 40], tgt: [0, 10, -50] }, to: { pos: [5, 30, 78], tgt: [0, 9, -46] } },
  { t0: 11 * BAR, t1: 14 * BAR, from: { pos: [2.5, 7.4, 31], tgt: [0, 12.5, -60] }, to: { pos: [3.2, 6.6, 22.5], tgt: [0, 13.5, -60] } },
  { t0: 14 * BAR, t1: 60.01, from: { pos: [3.2, 6.6, 22.5], tgt: [0, 13.5, -60] }, to: { pos: [10, 30, 70], tgt: [-2, 2, -14] } },
];
const DUR = 60;
const lerp3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const easeIO = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
function camAt(t) {
  const S = SHOTS.find((s) => t < s.t1) || SHOTS[SHOTS.length - 1];
  const raw = Math.min(1, Math.max(0, (t - S.t0) / (S.t1 - S.t0)));
  const k = S === SHOTS[5] ? easeIO(raw) : 0.15 + 0.85 * raw * (0.5 + 0.5 * raw) * 0 + raw;   // steady drift within a shot
  const kk = S === SHOTS[5] ? k : raw * raw * (3 - 2 * raw) * 0.6 + raw * 0.4;
  const pos = lerp3(S.from.pos, S.to.pos, kk), tgt = lerp3(S.from.tgt, S.to.tgt, kk);
  // a little hand-held drift
  pos[0] += Math.sin(t * 0.37) * 0.15; pos[1] += Math.sin(t * 0.29 + 1) * 0.1;
  const dx = tgt[0] - pos[0], dz = tgt[2] - pos[2];
  return { pos, tgt, yaw: Math.atan2(dx, dz), dist: Math.hypot(dx, tgt[1] - pos[1], dz), pitchDeg: Math.atan2(pos[1] - tgt[1], Math.hypot(dx, dz)) * 57.3 };
}
const cuts = SHOTS.slice(1, 5).map((s) => s.t0);
const cont = checkContinuity(camAt, { duration: DUR, fps: 30, cuts });
if (!cont.ok) console.warn('camera path jumps', JSON.stringify(cont.issues).slice(0, 400));
// the focus per shot: the couple in 2-3, the bursts in 3-5, the wide in 1 and 6
const focusAt = (t) => {
  if (t < SHOTS[1].t0) return { f: [0, 2, -8], band: 0.4, maxBlur: 12 };
  if (t < SHOTS[2].t0) return { f: [COUPLE_X, 3.6, wallZ(COUPLE_X)], band: 0.32, maxBlur: 16 };
  if (t < SHOTS[3].t0) return { f: [1, 12, -58], band: 0.55, maxBlur: 10 };
  if (t < SHOTS[4].t0) return { f: [0, 12, -55], band: 0.6, maxBlur: 9 };
  if (t < SHOTS[5].t0) return { f: [0, 18, -62], band: 0.7, maxBlur: 8 };
  return { f: [0, 4, -30], band: 0.5, maxBlur: 10 };
};
H.setCameraController((t, dt, ctx) => {
  const c = camAt(t);
  ctx.camera.position.set(...c.pos); ctx.target.set(...c.tgt); ctx.camera.lookAt(ctx.target);
  const F = focusAt(t);
  ctx.setFocus(...F.f);
  ctx.post.o.focusBand = F.band; ctx.post.o.maxBlur = F.maxBlur; ctx.post.apply();
  ctx.fitShadow(ctx.lights, new THREE.Vector3(c.tgt[0] * 0.3 + c.pos[0] * 0.7, 0, Math.max(-40, Math.min(20, c.tgt[2] * 0.3 + c.pos[2] * 0.4))));
});

// ---- 9. cues: the rise, the light, the life --------------------------------------------------------------------------------
H.cue(0.4, () => H.setOpen(true));
const life = flags.TEST ? null : createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 23, wind: [0.9, 0.3] });
if (life) {
  life.flock({ size: 5, height: 9, colors: ['#e8e2d4', '#c8c2b4'], every: 9, day: 1, night: 0 });
  for (const h of LIFE.floaters) life.critter(h.group, { behaviour: 'float', roam: 0.25 });
  life.reset(H.target);
}
H.onStep((t, dt) => {
  // dusk to night between 4 s and 15 s, eased; after the show a touch darker
  const k = ease((t - 4) / 11);
  H.mixMood('dusk', 'night', k);
  for (const [hub, i] of BLADES) hub.rotation.z = -t * (0.35 + (i % 3) * 0.06) - i;
  poseFireworks(t);
  if (life) { life.setNight(k); life.update(dt, H.target); }
});
H.onRestart(() => { if (life) life.reset(H.target); poseFireworks(0); });

// ---- 10. the score: felt piano in D major, 72 bpm, 18 bars, with booms and crackle under the bursts ------------------------
const CH = {
  D: [38, 45, 50, 54], Ac: [37, 45, 49, 52], Bm: [35, 42, 47, 50], G: [31, 43, 47, 50], Gm7: [31, 43, 47, 54], A: [33, 45, 49, 52], Fm: [30, 42, 45, 49], Em: [28, 40, 43, 47],
};
const PROG = ['D', 'Ac', 'Bm', 'G', 'D', 'Ac', 'Bm', 'Gm7', 'G', 'A', 'Fm', 'Bm', 'G', 'A', 'D', 'Ac', 'G', 'D'];
const MEL = [
  [], [], [[2, 66], [3, 64]], [[0, 62], [2, 59]],
  [[0, 66], [1, 69], [2.5, 66]], [[0, 64], [2, 61], [3, 64]], [[0, 62], [1, 66], [2, 64]], [[0, 59], [2, 62]],
  [[0, 67], [1.5, 66], [2, 64], [3, 62]], [[0, 64], [2, 69]], [[0, 69], [1, 66], [2, 61]], [[0, 62], [1.5, 64], [2, 66], [3, 69]],
  [[0, 71], [1, 69], [2, 67], [3, 66]], [[0, 69], [1, 64], [2, 61], [3, 64]], [[0, 66], [2, 62]], [[0, 64], [2, 61]], [[0, 62], [2, 59]], [[0, 62]],
];
function scoreNotes() {
  const notes = [], beat = BAR / 4, R = P2.rng(4);
  const dyn = (i) => (i < 4 ? 0.75 : i < 8 ? 0.9 : i < 11 ? 1.0 : i < 14 ? 1.15 : i < 17 ? 0.8 : 0.65);
  PROG.forEach((name, i) => {
    const t0 = 0.1 + i * BAR, ch = CH[name], d = dyn(i);
    const last = i === PROG.length - 1;
    const pattern = last ? [[0, 0], [0.5, 1], [1, 2], [1.5, 3]] : [[0, 0], [0.5, 1], [1, 2], [1.5, 3], [2.5, 2], [3.5, 1]];
    for (const [b, idx] of pattern) notes.push({ t: t0 + b * beat * (1 + (i % 8 === 7 ? 0.03 * b / 4 : 0)) + (R() - 0.5) * 0.02, midi: ch[idx], vel: (idx ? 0.16 : 0.3) * d * (0.92 + R() * 0.16), pan: -0.25 + idx * 0.12 });
    for (const [b, m] of MEL[i]) notes.push({ t: t0 + b * beat + 0.015 + (R() - 0.5) * 0.02, midi: m, vel: 0.26 * d * (0.85 + R() * 0.2), pan: 0.12 });
    if (i >= 11 && i <= 13) notes.push({ t: t0, midi: ch[0] - 12 > 20 ? ch[0] - 12 : ch[0], vel: 0.22, pan: -0.1 });   // a deeper bass under the finale
  });
  return notes;
}
const SCORE = { bpm: 72, bars: [], notes: scoreNotes(), bells: [{ t: 40.0, midi: 74, vel: 0.12, dur: 3.2 }, { t: 43.4, midi: 78, vel: 0.08, dur: 3 }],
  flourishes: [{ t: 0.5, notes: [62, 66, 69, 74], step: 0.11, vel: 0.1 }], gain: 0.37, wet: 0.36, reverbDuration: 3.2, fadeIn: 0.2, fadeOut: 2.5, startOffset: 0 };
// booms: a low round thump (distance: the sound arrives a little after the flash), a hiss on launch, crackle for willows
function addBooms(buf, sr) {
  const L = buf.getChannelData(0), Rr = buf.getChannelData(1), N = L.length;
  let seed = 12345; const noise = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return ((seed >>> 0) / 4294967296) * 2 - 1; };
  for (const b of SHOW) {
    const big = 0.18 * (b.kind === 'giant' ? 1.7 : b.kind === 'small' ? 0.35 : 0.75 + b.r * 0.3);
    const pan = Math.max(-0.8, Math.min(0.8, b.x / 60)), gl = Math.cos((pan + 1) * Math.PI / 4), gr = Math.sin((pan + 1) * Math.PI / 4);
    // launch: a soft thud and a short rising hiss
    const tl = b.t - b.rise;
    { const n0 = Math.round(tl * sr), n = Math.round(0.5 * sr); let lp = 0;
      for (let i = 0; i < n && n0 + i < N; i++) { if (n0 + i < 0) continue; const s = i / sr; const thud = Math.sin(2 * Math.PI * 70 * s) * Math.exp(-s * 18) * 0.12; lp += (noise() - lp) * 0.08; const hiss = lp * 0.05 * Math.exp(-s * 4) * Math.min(1, s * 20); const v = (thud + hiss) * Math.min(1, big); L[n0 + i] += v * gl; Rr[n0 + i] += v * gr; } }
    // the boom, 0.12 s after the flash
    { const n0 = Math.round((b.t + 0.12) * sr), n = Math.round(2.6 * sr); let lp = 0, lp2 = 0;
      for (let i = 0; i < n && n0 + i < N; i++) { const s = i / sr; const f = 52 + 30 * Math.exp(-s * 6); const body = Math.sin(2 * Math.PI * f * s + Math.sin(s * 9) * 0.3) * Math.exp(-s * 2.6) * 0.42;
        lp += (noise() - lp) * 0.035; lp2 += (lp - lp2) * 0.2; const rumble = lp2 * Math.exp(-s * 4) * 1.2;
        const att = Math.min(1, s / 0.006); const v = (body + rumble) * att * big; L[n0 + i] += v * gl; Rr[n0 + i] += v * gr; } }
    // crackle: willows and the giants
    if (false) {   // crackle removed: it read as electronic static
      const n0 = Math.round((b.t + 0.6) * sr), dur = b.kind === 'giant' ? 2.8 : 1.6, R = P2.rng(Math.round(b.t * 100));
      const count = Math.round(dur * (b.kind === 'giant' ? 90 : 40));
      for (let c = 0; c < count; c++) { const at = n0 + Math.round(R() * dur * sr), amp = 0.05 * (0.4 + R()) * Math.min(1.2, big); const p2 = R() * 1.6 - 0.8, cl = Math.cos((p2 + 1) * Math.PI / 4), cr = Math.sin((p2 + 1) * Math.PI / 4); let lp = 0;
        for (let i = 0; i < 240 && at + i < N; i++) { lp += (noise() - lp) * 0.5; const v = lp * amp * Math.exp(-i / 40); L[at + i] += v * cl; Rr[at + i] += v * cr; } }
    }
  }
  // (no constant sea wash: it read as a low rumble)
}
H.setMusicRenderer(async (sec, sr, from) => {
  const full = await renderScoreOffline(SCORE, from + sec, { sampleRate: sr, from: 0 });
  addBooms(full, sr);
  // a gentle soft-clip so the giant boom never clips
  for (let c = 0; c < full.numberOfChannels; c++) { const d = full.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] * 1.1) / 1.1; }
  if (from <= 0) return full;
  const n0 = Math.round(from * sr), out = new AudioBuffer({ numberOfChannels: 2, length: full.length - n0, sampleRate: sr });
  for (let c = 0; c < 2; c++) out.getChannelData(c).set(full.getChannelData(c).subarray(n0));
  return out;
});

H.start();
