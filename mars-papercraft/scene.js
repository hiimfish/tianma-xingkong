// 紙模型火星穹頂 · ARES-7 base, a pop-up papercraft diorama with a rover that pops out of its garage.
//
// PAPER SPEC
// BRIEF    a Mars dome base made as a paper model; a rover that can pop out (deploy) on demand. Daytime, calm, toy-like.
// SUBJECT  a big riveted habitat dome, a greenhouse dome, and a garage whose door drops into a ramp: the rover rolls out,
//          then its camera mast, solar wings and high-gain dish spring up. The eye goes to the garage door and rover.
// STOCK    smooth cardstock for machines, a dusty regolith sheet with quiet fibre for the ground.
// PALETTE  ground light #d8b48e, ground dark #c39670, lead rust #c4552e / oxide #a8432a / apricot #dd8a52,
//          dome cream #efe2c6, accent teal #3f8a8c, accent mustard #e0a63a, panel navy #34476a, ink #3b1f14,
//          shadow tint #8a3a24, haze #d9aa86
// LIGHT    warm butterscotch key from the upper left (az ~-55, el ~48), lilac fill at ~0.3, rust-brown shadows
// LENS     fov 26, pitch 48, sharp band ~40 %, blur 14 px, big blurred boulders over the bottom edge
// GROUND   regolith: washes of ochre and rust, torn darker drifts, printed craters, the rover's tread track
//          (leading line) from the garage to the bottom-right, a pale plate walkway between the domes
// LAYOUT   main dome left-centre, garage right-centre facing the camera, greenhouse far left, landing pad and lander
//          upper right, solar arrays and tanks behind, mesas along the far edge, rock groups and dunes as fill
// MOTION   world rises in flat-stack order; the rover sequence: door flap (spring), drive out on the clock, parts pop
//          up staggered 0.12 s with ~12 % overshoot; stow is the exact reverse
// LIFE     drifting dust motes, a hovering scout drone, steam curls from vents, dust-cloud shadows, wandering astronauts
// TYPES    dome slices, prism folds (garage, airlock, tanks), crosses (dish, tower, lander, weather mast, drill),
//          V-folds (dunes), half crosses (boulders), stacks (mesas), facing cards (crates, beacons, astronauts)
// SOUND    the harness's soft paper flaps only
// BANNED   gloss, grey shadows, a horizon/sky, stamped clones, saturated red everywhere
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, crossCard, prismFold, clusterLayout } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness, MOODS } from './harness.js';

// ---- 1. palette -----------------------------------------------------------------------------------------------------
const C = {
  ground: '#d6b18b', groundD: '#c39670', groundL: '#e2c3a0', drift: '#b9805a', track: '#a9704c',
  rust: '#c4552e', oxide: '#a8432a', apricot: '#dd8a52', sand: '#e8c49a',
  cream: '#efe2c6', creamD: '#ddcaa6', teal: '#3f8a8c', tealD: '#2f6c70', mustard: '#e0a63a', navy: '#34476a',
  ink: '#3b1f14', glass: '#ffc46a', steel: '#9aa3a6', white: '#f4ecdc', foil: '#d9a440', tyre: '#4a3a32', sage: '#9fb08a',
};

const H = createHarness({
  ground: C.ground, stock: '#f6eee0',
  view: { pitch: 48, dist: 60, target: [1, 1.5, -6] },
  bounds: { x0: -66, x1: 66, z0: -64, z1: 40 },
  light: { key: '#ffd8a8', keyIntensity: 3.15, keyDir: [-0.78, 0.92, 0.5], fill: '#d9c6da', fillIntensity: 0.95, sky: '#f6d6b4', ground: '#a8724e', skyIntensity: 0.42, leak: '#8a3a24' },
  lens: { haze: '#d9aa86', aoTint: '#6a2a16', shadowTint: '#4a1c0e' },
  moods: { ...MOODS, dusk: { ...MOODS.dusk, fill: '#7d86c8', sky: '#8f9ad0', post: { ...MOODS.dusk.post, haze: '#9a86b0' } } },
  focus: [5, 1, -4],
});
const { flags } = H;
const D = P2.draw2;
let rnd = P2.rng(7);
const between = (a, b) => a + rnd() * (b - a);
const popup = (pts, paint, o = {}) => H.popup(pts, paint, o);

// placements
const DOME = { x: -7, z: -11, r: 8.2, h: 7.2 };
const GREEN = { x: -19, z: -4, r: 4.4, h: 3.9 };
const GAR = { x: 6.5, z: -8, yaw: 0.36, w: 6.8, d: 7.6, h: 3.9 };
const RS = 1.3;   // the rover's scale
const PAD = { x: 19, z: -15, r: 5.2 };
const gw = (lx, lz) => [GAR.x + lx * Math.cos(GAR.yaw) + lz * Math.sin(GAR.yaw), GAR.z - lx * Math.sin(GAR.yaw) + lz * Math.cos(GAR.yaw)];

// the rover's drive path (world x, z) and the tread track that continues it to the bottom-right edge
const ROVER_CTRL = [gw(0, -4.0), gw(0, -0.8), gw(0, 3.2), [11.4, 0.6], [14.6, 1.0]];
const ROUTE = P2.pathLine(ROVER_CTRL, { step: 0.25 });
const TRACK = P2.pathLine([gw(0, 0.4), gw(0, 3.2), [11.4, 0.6], [14.6, 1.0], [18.6, 3.2], [22.5, 8.5], [27, 15]], { step: 0.4 });
const TRACK2 = P2.pathLine([[16.2, 1.8], [17.5, -3], [18.5, -9.5], [PAD.x, PAD.z + PAD.r * 0.6]], { step: 0.4 });
const WALK = P2.pathLine([[-7, -2.2], [-9.5, 0.2], [-14, 0.6], [-17.5, -0.5]], { step: 0.4 });
const WALK2 = P2.pathLine([[-2.6, -5.5], [0.5, -3.6], [3.4, -4.1]], { step: 0.4 });

// ---- 2. the printed ground: regolith -------------------------------------------------------------------------------
H.printGround(({ g, ppu, X, Z, rnd: r, washes, torn, bandOf, line, drifts }) => {
  washes([C.ground, C.groundD, C.groundL, '#cfa07a', '#d9b894']);
  // torn drifts of darker, redder dust
  for (let k = 0; k < 26; k++) {
    const cx = -60 + r() * 120, cz = -58 + r() * 92, rx = 3 + r() * 7, rz = 1.5 + r() * 3.5, a = r() * 3;
    const pts = Array.from({ length: 22 }, (_, i) => { const t = i / 22 * 6.283, w = 1 + 0.18 * Math.sin(t * 3 + k) + 0.1 * Math.sin(t * 5 + 2 * k); return [cx + Math.cos(t) * rx * w * Math.cos(a) - Math.sin(t) * rz * w * Math.sin(a), cz + Math.cos(t) * rx * w * Math.sin(a) + Math.sin(t) * rz * w * Math.cos(a)]; });
    torn(pts, P2.rgba(k % 3 ? C.drift : '#c98a62', 0.28), 'rgba(250,232,205,0.35)');
  }
  // craters: a pale raised rim, a darker bowl, a shadowed inner wall on the far side, a lit crescent near
  const crater = (cx, cz, R) => {
    const ring = (k, wob = 0.06) => Array.from({ length: 36 }, (_, i) => { const t = i / 36 * 6.283, w = 1 + wob * Math.sin(t * 4 + cx) + wob * 0.6 * Math.sin(t * 7 + cz); return [cx + Math.cos(t) * R * k * w, cz + Math.sin(t) * R * k * 0.78 * w]; });
    torn(ring(1.22), P2.rgba('#ecd2b0', 0.85));
    torn(ring(1.0), P2.rgba('#b87c56', 0.9), 'rgba(250,232,205,0.5)');
    torn(ring(0.78, 0.04).map(([x, z]) => [x + R * 0.08, z + R * 0.06]), P2.rgba('#9c5a3c', 0.55), 'rgba(0,0,0,0)');
    g.strokeStyle = P2.rgba('#f2dcbc', 0.7); g.lineWidth = R * 0.12 * ppu; g.lineCap = 'round';
    g.beginPath(); g.ellipse(X(cx), Z(cz), R * 0.86 * ppu, R * 0.67 * ppu, 0, 0.3, 2.4); g.stroke();
    for (let k = 0; k < 7; k++) { const t = r() * 6.283, d = R * (1.3 + r() * 0.5); g.fillStyle = P2.rgba(k % 2 ? '#a4643f' : '#f0d8b8', 0.7); g.beginPath(); g.ellipse(X(cx + Math.cos(t) * d), Z(cz + Math.sin(t) * d * 0.78), 0.18 * ppu, 0.13 * ppu, t, 0, 7); g.fill(); }
  };
  for (const [cx, cz, R] of [[-23, 8, 3.2], [13, 11, 2.2], [27, -4, 3.6], [-1, 12, 1.6], [-30, -20, 4.2], [33, -26, 3.0], [-14, -26, 2.0], [6, 20, 3.4], [-38, 4, 2.6]]) crater(cx, cz, R);
  // the landing pad: a printed disc of hex plates with a ring and a mustard H-mark
  {
    const { x, z, r: R } = PAD, circ = (k) => Array.from({ length: 40 }, (_, i) => { const t = i / 40 * 6.283; return [x + Math.cos(t) * R * k, z + Math.sin(t) * R * k]; });
    torn(circ(1.12), P2.rgba('#ead6b6', 0.9)); torn(circ(1.0), '#b9a28a', 'rgba(250,240,220,0.5)');
    g.save(); g.beginPath(); circ(0.98).forEach(([px, pz], i) => (i ? g.lineTo(X(px), Z(pz)) : g.moveTo(X(px), Z(pz)))); g.clip();
    g.strokeStyle = P2.rgba('#7a6050', 0.45); g.lineWidth = 0.07 * ppu;
    for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { const hx = x + i * 1.3 + (j % 2) * 0.65, hz = z + j * 1.12; g.beginPath(); for (let s = 0; s <= 6; s++) { const t = s / 6 * 6.283 + 0.52; (s ? g.lineTo : g.moveTo).call(g, X(hx + Math.cos(t) * 0.72), Z(hz + Math.sin(t) * 0.72)); } g.stroke(); }
    g.restore();
    g.strokeStyle = P2.rgba(C.mustard, 0.9); g.lineWidth = 0.32 * ppu; g.beginPath(); g.ellipse(X(x), Z(z), R * 0.78 * ppu, R * 0.78 * ppu, 0, 0, 7); g.stroke();
    g.fillStyle = P2.rgba(C.mustard, 0.9); for (const dx of [-1.3, 1.0]) g.fillRect(X(x + dx), Z(z - 1.6), 0.36 * ppu, 3.2 * ppu); g.fillRect(X(x - 1.3), Z(z - 0.18), 2.66 * ppu, 0.36 * ppu);
  }
  // pale plate walkways between the domes and the garage
  for (const W of [WALK, WALK2]) {
    torn(bandOf(W.pts, 1.25), P2.rgba('#ecd6b4', 0.95));
    g.strokeStyle = P2.rgba('#9a6a4a', 0.4); g.lineWidth = 0.06 * ppu;
    for (let i = 2; i < W.pts.length - 1; i += 3) { const [ax, az] = W.pts[i - 1], [bx, bz] = W.pts[i + 1], tx = bx - ax, tz = bz - az, n = Math.hypot(tx, tz) || 1, nx = -tz / n * 1.15, nz = tx / n * 1.15, [px, pz] = W.pts[i]; g.beginPath(); g.moveTo(X(px - nx), Z(pz - nz)); g.lineTo(X(px + nx), Z(pz + nz)); g.stroke(); }
  }
  // the rover's tread track (the leading line): a compacted darker band, two tread ribbons of chevron cleats
  for (const T of [TRACK, TRACK2]) {
    torn(bandOf(T.pts, 1.75), P2.rgba('#bf8c66', 0.55), 'rgba(250,232,205,0.4)');
    for (const side of [-1, 1]) {
      const off = T.pts.map(([x, z], i) => { const [ax, az] = T.pts[Math.max(0, i - 1)], [bx, bz] = T.pts[Math.min(T.pts.length - 1, i + 1)], tx = bx - ax, tz = bz - az, n = Math.hypot(tx, tz) || 1; return [x - tz / n * side * 1.1, z + tx / n * side * 1.1, tx / n, tz / n]; });
      line(off.map(([x, z]) => [x, z]), 0.5, P2.rgba(C.track, 0.5));
      g.strokeStyle = P2.rgba('#7f4a30', 0.55); g.lineWidth = 0.09 * ppu;
      for (let i = 0; i < off.length; i += 1) { const [x, z, tx, tz] = off[i], nx = -tz, nz = tx; g.beginPath(); g.moveTo(X(x - nx * 0.22 - tx * 0.12), Z(z - nz * 0.22 - tz * 0.12)); g.lineTo(X(x), Z(z)); g.lineTo(X(x + nx * 0.22 - tx * 0.12), Z(z + nz * 0.22 - tz * 0.12)); g.stroke(); }
    }
  }
  // pebbles and dust ripples gathered in drifts
  drifts((x, y) => {
    if (r() < 0.55) { g.fillStyle = P2.rgba(r() < 0.5 ? '#9a5838' : '#f0d6b4', 0.7); g.beginPath(); g.ellipse(x, y, 2 + r() * 3, 1.5 + r() * 2, r() * 3, 0, 7); g.fill(); }
    else { g.strokeStyle = P2.rgba('#a86a48', 0.5); g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - 6, y); g.quadraticCurveTo(x, y - 3, x + 6, y); g.stroke(); }
  });
});

// ---- 3. prints ------------------------------------------------------------------------------------------------------
const sh = P2.shade;
// a riveted machine plate: 2-tone base, glued panels, a band, rivets
const platePrint = (base, { band = C.rust, rivet = C.ink, panels = true, stripes = null } = {}) => (P) => {
  const { box } = P;
  P.gradient(sh(base, 0.1), sh(base, -0.1), 0.5); P.felt(0.35);
  if (panels) P.marks('panel', { color: sh(base, -0.35), alpha: 0.45, size: 0.32, width: 1.4 });
  if (band) P.layer((g) => { g.fillRect(box.x0 - 1, box.y0 + box.h * 0.08, box.w + 2, box.h * 0.12); }, band, { lip: 0.8 });
  if (stripes) P.marks('stripe', { color: stripes, alpha: 0.75, size: 0.08, region: { ...box, y1: box.y0 + box.h * 0.2 } });
  P.marks('rivet', { color: rivet, alpha: 0.55, size: 0.12, density: 0.5, region: { ...box, y0: box.y0 + box.h * 0.2 } });
  P.innerShade(sh(base, -0.6), { alpha: 0.35, blurPx: 8 });
};
// a regolith rock: lit face, a darker facet turned from the key, a dusty cap, speckle
const rockPrint = (col) => (P) => {
  const { box } = P;
  P.gradient(sh(col, 0.14), sh(col, -0.1), 0.5); P.felt(0.5);
  P.layer((g) => { g.beginPath(); g.moveTo(box.x0 + box.w * 0.55, box.y0 - 0.1); g.lineTo(box.x1 + 0.1, box.y0 + box.h * 0.75); g.lineTo(box.x1 + 0.1, box.y0 - 0.1); g.closePath(); g.fill(); }, sh(col, -0.22), { lip: 0.6 });
  P.layer((g) => { g.beginPath(); g.ellipse(box.x0 + box.w * 0.38, box.y1, box.w * 0.34, box.h * 0.2, 0, 0, 7); g.fill(); }, P2.mix(col, C.sand, 0.55), { lip: 1 });
  P.marks('dot', { color: sh(col, -0.45), alpha: 0.45, size: 0.05, density: 0.5 });
  P.marks('dot', { color: '#f4dcbc', alpha: 0.4, size: 0.04, density: 0.3 });
  P.innerShade(sh(col, -0.6), { alpha: 0.4, blurPx: 8 });
};

// ---- 4. pieces ------------------------------------------------------------------------------------------------------
const mound = (w, h, lobes = 5, depth = 0.14) => P2.roughen(P2.shape.mound(rnd, { w, h, lobes, depth }), rnd);
const peak = (w, h, lean = 0.15) => { const p = [[w / 2, 0]]; for (let i = 1; i < 28; i++) { const t = i / 28, x = w / 2 - t * w, k = Math.min(1, Math.abs(x / (w / 2) - lean)); p.push([x, h * (1 - Math.pow(k, 1.6)) * (0.95 + 0.05 * Math.sin(t * 9))]); } p.push([-w / 2, 0]); return p; };
const mesaPts = (w, h) => { const p = [[w / 2, 0]]; const top = 0.32 + rnd() * 0.12; for (let i = 1; i < 30; i++) { const t = i / 30, x = w / 2 - t * w, ax = Math.abs(x) / (w / 2); const y = ax < top ? h * (0.96 + 0.04 * Math.sin(t * 13)) : h * Math.max(0, 1 - Math.pow((ax - top) / (1 - top), 0.8)) * (0.9 + 0.1 * Math.sin(t * 17)); p.push([x, y]); } p.push([-w / 2, 0]); return p; };

const K = {
  boulder: () => { const w = between(2.2, 3.8), v = rnd(); return [v < 0.4 ? P2.roughen(peak(w, w * between(0.6, 0.85), between(-0.3, 0.3)), rnd) : mound(w, w * between(0.5, 0.75), 2 + Math.floor(rnd() * 4), between(0.06, 0.22)), rockPrint([C.rust, C.oxide, '#b86a44', '#a65a3a'][Math.floor(rnd() * 4)])]; },
  pebbles: () => { const w = between(1.6, 2.2); return [P2.fromDrawing((g) => { D.ell(g, -0.35, 0.26, 0.32, 0.24); D.ell(g, 0.2, 0.34, 0.42, 0.32); D.ell(g, 0.62, 0.16, 0.2, 0.14); D.rect(g, -0.6, 0, 1.4, 0.18); }, { w: 1.7, h: 0.72, name: 'pebbles' }).map(([x, y]) => [x * w, y * w]), rockPrint('#b5603a')]; },
  spire: () => { const h = between(2.8, 4.2); return [P2.roughen(peak(h * 0.55, h, 0.3), rnd), rockPrint('#a84a2c')]; },
  crate: () => { const w = between(1.4, 1.9), stack = rnd() < 0.4; return [P2.fromDrawing((g) => { D.rect(g, -0.5, 0, 1, 0.8, 0.04); if (stack) D.rect(g, -0.38, 0.78, 0.7, 0.55, 0.04); }, { w: 1.1, h: 1.4, name: 'crate' }).map(([x, y]) => [x * w, y * w]),
    (P) => { const { box } = P; platePrint(rnd() < 0.5 ? C.cream : C.mustard, { band: C.teal, panels: true })(P); P.layer((g) => { g.fillRect(box.x0 + box.w * 0.15, box.y0 + box.h * 0.32, box.w * 0.22, box.h * 0.12); }, C.ink, { lip: 0.5 }); }]; },
  beacon: () => [P2.fromDrawing((g) => { D.rect(g, -0.07, 0, 0.14, 2.3); D.rect(g, -0.25, 0, 0.5, 0.16); D.ell(g, 0, 2.42, 0.2, 0.24); D.rect(g, -0.22, 2.1, 0.44, 0.12); }, { w: 0.6, h: 2.8, name: 'beacon' }),
    (P) => { const { box, g } = P; P.fill(C.steel); P.marks('stripe', { color: C.rust, alpha: 0.8, size: 0.6, region: { ...box, y1: box.y0 + box.h * 0.6 } }); P.draw(() => { g.fillStyle = '#ff9a4a'; g.beginPath(); g.ellipse(0, 2.42, 0.17, 0.2, 0, 0, 7); g.fill(); }); P.glow((gc) => { gc.beginPath(); gc.ellipse(0, 2.42, 0.15, 0.18, 0, 0, 7); gc.fill(); }); P.innerShade('#2a1608', { alpha: 0.35, blurPx: 4 }); }],
  vent: () => [P2.fromDrawing((g) => { D.rect(g, -0.5, 0, 1.0, 0.7, 0.08); D.rect(g, -0.18, 0.6, 0.36, 0.9, 0.05); D.rect(g, -0.3, 1.45, 0.6, 0.16, 0.04); }, { w: 1.1, h: 1.7, name: 'vent' }).map(([x, y]) => [x * 1.4, y * 1.4]), platePrint(C.steel, { band: C.mustard })],
  astronaut: (suit = C.white, trim = C.apricot) => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#c9b9a0'); D.rect(g, -0.42, 0.9, 0.84, 0.95, 0.12);                      // backpack
    g.fillStyle = ink(suit); D.rect(g, -0.2, 0, 0.17, 0.95, 0.06); D.rect(g, 0.03, 0, 0.17, 0.95, 0.06); // legs
    g.fillStyle = ink(sh(suit, -0.15), 'print'); D.rect(g, -0.22, 0, 0.44, 0.14, 0.05);
    g.fillStyle = ink(suit); D.rect(g, -0.34, 0.82, 0.68, 0.95, 0.18);                           // torso
    g.fillStyle = ink(trim, 'print'); D.rect(g, -0.34, 1.15, 0.68, 0.09); D.rect(g, -0.12, 1.36, 0.24, 0.2, 0.04);
    g.fillStyle = ink(suit); D.rect(g, -0.52, 0.95, 0.17, 0.72, 0.08); D.rect(g, 0.35, 1.2, 0.17, 0.6, 0.08); D.rect(g, 0.38, 1.66, 0.14, 0.42, 0.07); // arms, one waving
    g.fillStyle = ink(suit); D.ell(g, 0, 2.08, 0.36, 0.36);                                     // helmet
    g.fillStyle = ink(C.foil); D.ell(g, 0.03, 2.06, 0.25, 0.21);                                 // gold visor
    g.fillStyle = ink('#fff4d8', 'print'); D.ell(g, -0.06, 2.12, 0.07, 0.05);
  }, { w: 1.2, h: 2.5, name: 'astronaut' }),
};

// a crossed machine: dish antenna on a mast
const dishPiece = (s = 1) => [P2.fromDrawing((g) => {
  D.rect(g, -0.12, 0, 0.24, 2.6); D.rect(g, -0.6, 0, 1.2, 0.25, 0.05);
  g.beginPath(); g.ellipse(0, 3.3, 1.5, 1.0, -0.35, 0, Math.PI * 2); g.fill();
  D.rect(g, -0.06, 3.0, 0.12, 1.2); D.ell(g, 0.2, 4.25, 0.16, 0.16);
}, { w: 3.4, h: 4.6, name: 'dish' }).map(([x, y]) => [x * s, y * s]),
(P) => { const { box, g } = P; P.fill(C.creamD); P.layer((gg) => { gg.beginPath(); gg.ellipse(0, 3.3 * s, 1.4 * s, 0.9 * s, -0.35, 0, 7); gg.fill(); }, C.cream, { lip: 1 });
  P.layer((gg) => { gg.beginPath(); gg.ellipse(0, 3.3 * s, 0.8 * s, 0.5 * s, -0.35, 0, 7); gg.fill(); }, sh(C.cream, -0.08), { lip: 0.8 });
  P.layer((gg) => { gg.fillRect(-0.12 * s, 0, 0.24 * s, 2.6 * s); }, C.steel, { lip: 0.6 }); P.marks('stripe', { color: C.rust, alpha: 0.7, size: 0.1, region: { ...box, y1: box.y0 + 0.6 * s } });
  P.draw(() => { g.fillStyle = C.rust; g.beginPath(); g.ellipse(0.2 * s, 4.25 * s, 0.16 * s, 0.16 * s, 0, 0, 7); g.fill(); }); P.innerShade(C.ink, { alpha: 0.3, blurPx: 8 }); }];

// a lattice comm tower
const towerPiece = () => { const h = 9; return [P2.fromDrawing((g) => { D.poly(g, [[-1.1, 0], [1.1, 0], [0.25, h], [-0.25, h]]); D.rect(g, -0.04, h - 0.1, 0.08, 1.4); D.rect(g, -0.6, h * 0.62, 1.2, 0.5, 0.1); }, { w: 2.4, h: h + 1.5, name: 'tower' }),
  (P) => { const { box, g } = P; P.fill(sh(C.cream, -0.05)); P.felt(0.3);
    P.layer((gg) => { gg.lineWidth = 0.14; for (let y = 0.2; y < h - 0.5; y += 1.1) { const w0 = 1.1 - y / h * 0.85, w1 = 1.1 - (y + 1.1) / h * 0.85; gg.beginPath(); gg.moveTo(-w0, y); gg.lineTo(w1, y + 1.1); gg.lineTo(w1 - 0.14, y + 1.1); gg.lineTo(-w0 + 0.1, y + 0.05); gg.fill(); gg.beginPath(); gg.moveTo(w0, y); gg.lineTo(-w1, y + 1.1); gg.lineTo(-w1 + 0.14, y + 1.1); gg.lineTo(w0 - 0.1, y + 0.05); gg.fill(); } }, C.rust, { lip: 0.7 });
    P.layer((gg) => { gg.fillRect(-0.6, h * 0.62, 1.2, 0.5); }, C.teal, { lip: 1 });
    P.draw(() => { g.fillStyle = '#ff7a3a'; g.beginPath(); g.ellipse(0, h + 1.3, 0.14, 0.14, 0, 0, 7); g.fill(); });
    P.glow((gc) => { gc.beginPath(); gc.ellipse(0, h + 1.3, 0.13, 0.13, 0, 0, 7); gc.fill(); }); P.innerShade(C.ink, { alpha: 0.3, blurPx: 8 }); }]; };

// the lander on the pad: legs + a capsule + a nose
const landerPiece = () => [P2.fromDrawing((g) => {
  D.poly(g, [[-2.2, 0], [-1.9, 0], [-0.9, 1.6], [-1.2, 1.6]]); D.poly(g, [[2.2, 0], [1.9, 0], [0.9, 1.6], [1.2, 1.6]]);
  D.rect(g, -2.4, 0, 0.8, 0.14); D.rect(g, 1.6, 0, 0.8, 0.14);
  D.poly(g, [[-1.4, 1.2], [1.4, 1.2], [1.0, 4.4], [-1.0, 4.4]]); D.poly(g, [[-1.0, 4.3], [1.0, 4.3], [0.0, 6.2]]); D.rect(g, -0.8, 0.8, 1.6, 0.5, 0.08);
}, { w: 5, h: 6.4, name: 'lander' }),
(P) => { const { box, g } = P; P.fill(C.steel); P.felt(0.3);
  P.layer((gg) => { gg.beginPath(); gg.moveTo(-1.4, 1.2); gg.lineTo(1.4, 1.2); gg.lineTo(1.0, 4.4); gg.lineTo(-1.0, 4.4); gg.fill(); }, C.white, { lip: 1 });
  P.layer((gg) => { gg.beginPath(); gg.moveTo(-1.0, 4.3); gg.lineTo(1.0, 4.3); gg.lineTo(0, 6.2); gg.fill(); }, C.rust, { lip: 1 });
  P.layer((gg) => { gg.fillRect(-1.3, 2.0, 2.6, 0.35); }, C.navy, { lip: 0.8 });
  P.layer((gg) => { gg.beginPath(); gg.ellipse(0, 3.4, 0.42, 0.42, 0, 0, 7); gg.fill(); }, C.tealD, { lip: 1 });
  P.draw(() => { g.fillStyle = C.glass; g.beginPath(); g.ellipse(0, 3.4, 0.28, 0.28, 0, 0, 7); g.fill(); });
  P.glow((gc) => { gc.beginPath(); gc.ellipse(0, 3.4, 0.26, 0.26, 0, 0, 7); gc.fill(); });
  P.marks('rivet', { color: C.ink, alpha: 0.5, size: 0.08, density: 0.5, region: { ...box, y0: box.y0 + 1.3, y1: box.y0 + 4.3 } });
  P.marks('stripe', { color: C.mustard, alpha: 0.7, size: 0.12, region: { ...box, y0: box.y0 + 0.8, y1: box.y0 + 1.3 } }); P.innerShade(C.ink, { alpha: 0.35, blurPx: 8 }); }];

// a weather mast with cups and a vane
const weatherPiece = () => [P2.fromDrawing((g) => { D.rect(g, -0.08, 0, 0.16, 3.6); D.rect(g, -0.4, 0, 0.8, 0.2); D.rect(g, -0.9, 3.5, 1.8, 0.1); D.ell(g, -0.9, 3.55, 0.22, 0.18); D.ell(g, 0.9, 3.55, 0.22, 0.18); D.poly(g, [[-0.05, 2.6], [1.1, 2.75], [1.1, 3.0], [-0.05, 2.9]]); D.rect(g, -0.4, 1.4, 0.8, 0.55, 0.05); }, { w: 2.4, h: 3.9, name: 'weather' }),
  (P) => { P.fill(C.steel); P.layer((g) => { g.fillRect(-0.4, 1.4, 0.8, 0.55); }, C.cream, { lip: 1 }); P.layer((g) => { g.beginPath(); g.ellipse(-0.9, 3.55, 0.22, 0.18, 0, 0, 7); g.ellipse(0.9, 3.55, 0.22, 0.18, 0, 0, 7); g.fill(); }, C.mustard, { lip: 1 }); P.layer((g) => { g.beginPath(); g.moveTo(-0.05, 2.6); g.lineTo(1.1, 2.75); g.lineTo(1.1, 3.0); g.lineTo(-0.05, 2.9); g.fill(); }, C.rust, { lip: 0.8 }); P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 }); }];

// a solar panel on a strut, tilted toward the sun
const solarPiece = () => [P2.fromDrawing((g) => { D.rect(g, -0.12, 0, 0.24, 1.3); D.rect(g, -0.6, 0, 1.2, 0.18); D.poly(g, [[-2.4, 1.1], [2.4, 1.4], [2.4, 3.2], [-2.4, 2.9]]); }, { w: 5, h: 3.3, name: 'solar' }),
  (P) => { const { g } = P; P.fill(C.steel);
    P.layer((gg) => { gg.beginPath(); gg.moveTo(-2.4, 1.1); gg.lineTo(2.4, 1.4); gg.lineTo(2.4, 3.2); gg.lineTo(-2.4, 2.9); gg.fill(); }, C.navy, { lip: 1 });
    P.draw(() => { g.strokeStyle = P2.rgba('#c9d4e8', 0.6); g.lineWidth = 0.05; for (let i = 1; i < 8; i++) { const x = -2.4 + i * 0.6; g.beginPath(); g.moveTo(x, 1.1 + 0.3 * i / 8 + 0.02); g.lineTo(x, 2.9 + 0.3 * i / 8 - 0.02); g.stroke(); } for (let j = 1; j < 3; j++) { g.beginPath(); g.moveTo(-2.4, 1.1 + j * 0.6); g.lineTo(2.4, 1.4 + j * 0.6); g.stroke(); } });
    P.layer((gg) => { gg.beginPath(); gg.moveTo(-2.4, 2.75); gg.lineTo(2.4, 3.05); gg.lineTo(2.4, 3.2); gg.lineTo(-2.4, 2.9); gg.fill(); }, C.mustard, { lip: 0.7 }); P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 }); }];

// a drill rig: an A-frame with a bit, a hazard band
const drillPiece = () => [P2.fromDrawing((g) => { D.poly(g, [[-1.4, 0], [-1.0, 0], [0.1, 5.2], [-0.2, 5.2]]); D.poly(g, [[1.4, 0], [1.0, 0], [-0.1, 5.2], [0.2, 5.2]]); D.rect(g, -0.5, 4.6, 1.0, 0.9, 0.1); D.rect(g, -0.1, 0, 0.2, 4.7); D.rect(g, -1.5, 0, 3, 0.25); D.rect(g, -0.9, 1.6, 1.8, 0.2); }, { w: 3.1, h: 5.6, name: 'drill' }),
  (P) => { const { box } = P; P.fill(C.mustard); P.felt(0.3); P.layer((g) => { g.fillRect(-0.5, 4.6, 1.0, 0.9); }, C.rust, { lip: 1 }); P.layer((g) => { g.fillRect(-0.1, 0, 0.2, 4.6); }, C.steel, { lip: 0.6 }); P.marks('stripe', { color: C.ink, alpha: 0.7, size: 0.1, angle: 0.5, region: { ...box, y1: box.y0 + 0.25 } }); P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 }); }];

// ---- 5. keep-outs, groups -------------------------------------------------------------------------------------------
const keep = []; const mark = (x, z, r) => keep.push([x, z, r]);
const free = (x, z, m = 0) => TRACK.dist(x, z) > 2.4 + m && TRACK2.dist(x, z) > 2.2 + m && ROUTE.dist(x, z) > 2.6 + m && WALK.dist(x, z) > 1.6 + m && WALK2.dist(x, z) > 1.6 + m && keep.every(([kx, kz, r]) => Math.hypot(x - kx, z - kz) > r + m);
const LIFE = { vents: [], walkers: [], drone: [] };
const BACK_TO_FRONT = ['spire', 'boulder', 'vent', 'crate', 'beacon', 'pebbles', 'astronaut'];
function group(x, z, kinds, size = 1) {
  const rank = (k) => BACK_TO_FRONT.indexOf(k);
  kinds = kinds.slice().sort((a, b) => rank(a) - rank(b));
  clusterLayout(x, z, { n: kinds.length, size: size * 5, seed: Math.round(x * 13 + z * 7) & 1023 }).forEach((c, i) => {
    if (!free(c.x, c.z, 0.1)) return;
    const k = kinds[i];
    if (k === 'boulder' && rnd() < 0.5) { popup(...K.boulder(), { x: c.x, z: c.z, cross: 'half', scale: c.scale * size, solid: 1 }); return; }
    const h = popup(...K[k](), { x: c.x, z: c.z, yaw: c.yaw, scale: c.scale * size * (k === 'astronaut' ? 1 : 1) });
    if (k === 'astronaut') LIFE.walkers.push(h);
  });
}
// nested dunes (a V-fold ridge) and outcrops of slanted spires
function dune(x, z, w = 6, h = 1.8, col = '#d39a6e') {
  const pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20, xx = -w / 2 + t * w; pts.push([xx, h * Math.pow(Math.sin(Math.PI * t), 0.85) * (0.96 + 0.04 * Math.sin(t * 9))]); }
  pts.reverse();
  return popup(pts, (P) => { const { box } = P; P.gradient(sh(col, 0.12), sh(col, -0.1), 0.4); P.felt(0.4); P.layer((g) => { g.beginPath(); g.ellipse(0, box.y1 * 0.98, box.w * 0.36, box.h * 0.22, 0, 0, 7); g.fill(); }, sh(col, 0.16), { lip: 1 }); P.marks('wave', { color: sh(col, -0.3), alpha: 0.4, size: 0.12, density: 0.6 }); P.innerShade(sh(col, -0.6), { alpha: 0.35, blurPx: 8 }); },
    { x, z, cross: 'quarter', angle: 126 });
}
function outcrop(x, z, n = 4, scale = 1) {
  for (let k = 0; k < n; k++) { const h = between(2.6, 4.4) * scale * (k === 1 ? 1.3 : 1), w = h * between(0.4, 0.55); popup(P2.roughen(peak(w, h, 0.3 + rnd() * 0.2), rnd), rockPrint(sh('#a8482c', (rnd() - 0.5) * 0.14)), { x: x + (k - (n - 1) / 2) * w * 0.55, z: z + (k % 2) * 0.6 - k * 0.15, yaw: (rnd() - 0.5) * 0.5 }); }
}

// ---- 6. landmarks ---------------------------------------------------------------------------------------------------
// the habitat dome: n parallel slices, the back one darkest; riveted cream gores, rust bands, lit portholes, an airlock
const domePrint = (i, n, { base = C.cream, band = C.rust, door = false, ports = true, plants = false } = {}) => (P) => {
  const { box, g } = P, k = i / (n - 1), col = sh(base, -0.2 + k * 0.2), cx = (box.x0 + box.x1) / 2, R = box.w / 2;
  P.gradient(sh(col, 0.08), sh(col, -0.08), 0.6); P.felt(0.35);
  // meridian ribs: lens-shaped gores meeting at the crown
  P.layer((gg) => { for (let m = -3; m <= 3; m++) { const xm = cx + m * R / 3.6; gg.beginPath(); gg.moveTo(xm - 0.09, box.y0); gg.quadraticCurveTo(xm * 0.55 + cx * 0.45 - 0.05, box.y1 * 0.7, cx - 0.04, box.y1 + 0.2); gg.lineTo(cx + 0.04, box.y1 + 0.2); gg.quadraticCurveTo(xm * 0.55 + cx * 0.45 + 0.05, box.y1 * 0.7, xm + 0.09, box.y0); gg.fill(); } }, sh(col, -0.18), { lip: 0.6, shadow: 0.6 });
  // a rust band at the base and a thinner one higher up
  P.layer((gg) => { gg.fillRect(box.x0 - 1, box.y0, box.w + 2, box.h * 0.13); gg.fillRect(box.x0 - 1, box.y0 + box.h * 0.5, box.w + 2, box.h * 0.045); }, plants ? C.tealD : band, { lip: 1 });
  P.marks('rivet', { color: C.ink, alpha: 0.5, size: 0.05, density: 0.55, region: { ...box, y0: box.y0 + box.h * 0.02, y1: box.y0 + box.h * 0.12 } });
  if (plants) {   // the greenhouse: glazed panes with plants printed behind
    P.layer((gg) => { for (let m = -4; m <= 4; m++) { const x = cx + m * R / 4.6; gg.beginPath(); gg.ellipse(x, box.y0 + box.h * 0.2, R / 7, box.h * (0.16 + 0.05 * Math.abs(Math.sin(m * 1.7))), 0, 0, 7); gg.fill(); } }, '#6f8f5a', { lip: 0.8 });
    P.marks('leaf', { color: '#4f7046', alpha: 0.7, size: 0.1, region: { ...box, y0: box.y0 + box.h * 0.13, y1: box.y0 + box.h * 0.42 } });
    P.marks('dot', { color: '#e8603a', alpha: 0.85, size: 0.07, density: 0.25, region: { ...box, y0: box.y0 + box.h * 0.18, y1: box.y0 + box.h * 0.4 } });
  }
  if (ports && !door) {
    const row = Math.max(2, Math.round(box.w / 2.6)), y = box.y0 + box.h * 0.3;
    P.parts((gg, ink) => { for (let q = 0; q < row; q++) { const x = box.x0 + box.w * (q + 0.5) / row; gg.fillStyle = ink(C.teal); D.ell(gg, x, y, 0.42, 0.42); gg.fillStyle = ink(C.glass); D.ell(gg, x, y, 0.27, 0.27); } });
    P.glow((gc) => { for (let q = 0; q < row; q++) { const x = box.x0 + box.w * (q + 0.5) / row; gc.beginPath(); gc.ellipse(x, y, 0.22, 0.22, 0, 0, 7); gc.fill(); } });
  }
  if (door) {     // the airlock door on the front slice
    P.parts((gg, ink) => { gg.fillStyle = ink(C.teal); D.rect(gg, cx - 1.3, box.y0, 2.6, 3.0, 0.9); gg.fillStyle = ink(sh(C.cream, -0.05)); D.rect(gg, cx - 0.95, box.y0, 1.9, 2.55, 0.7); gg.fillStyle = ink(C.mustard); D.rect(gg, cx - 0.95, box.y0 + 1.2, 1.9, 0.22); gg.fillStyle = ink(C.glass); D.ell(gg, cx, box.y0 + 1.95, 0.32, 0.32); });
    P.glow((gc) => { gc.beginPath(); gc.ellipse(cx, box.y0 + 1.95, 0.26, 0.26, 0, 0, 7); gc.fill(); });
    P.draw(() => { g.fillStyle = C.ink; g.font = 'bold 0.42px sans-serif'; g.save(); g.scale(1, -1); g.textAlign = 'center'; g.fillText('ARES-7', cx, -(box.y0 + box.h * 0.62)); g.restore(); });
  }
  P.innerShade(sh(col, -0.6), { alpha: 0.35, blurPx: 10 });
};
const domeHandles = (d, n, o) => H.dome(d.x, d.z, { r: d.r, h: d.h, n, yaw: 0.06, paint: Array.from({ length: n }, (_, i) => domePrint(i, n, { ...o, door: o.door && i === n - 1 })) });

const GARAGE = {};
function buildLandmarks() {
  // main habitat dome and its steam vent
  domeHandles(DOME, 6, { door: true }); mark(DOME.x, DOME.z, DOME.r + 0.6);
  // greenhouse
  domeHandles(GREEN, 4, { base: '#e4e8d4', plants: true, ports: false }); mark(GREEN.x, GREEN.z, GREEN.r + 0.6);
  { const v = popup(...K.vent(), { x: DOME.x + 6.2, z: DOME.z - 3.5 }); LIFE.vents.push({ object: v.pivot, offset: [0, 2.6, 0] }); }
  { const v = popup(...K.vent(), { x: GREEN.x - 3.6, z: GREEN.z - 2.5, scale: 0.8 }); LIFE.vents.push({ object: v.pivot, offset: [0, 2.0, 0] }); }
  // airlock tunnel between the dome and the garage: a low prism with a lit window band
  {
    const x = -0.2, z = -9.2;
    const node = prismFold([[-2.2, 0], [2.2, 0], [2.2, -2.4], [-2.2, -2.4]], { h: 2.1, paper: H.paper, seed: 41, print: H.cardOpts(x, z), center: true,
      paints: { wall: [(P) => { platePrint(C.creamD, { band: C.rust })(P); const { box } = P; P.parts((g, ink) => { g.fillStyle = ink(C.teal); D.rect(g, box.x0 + box.w * 0.2, box.y0 + box.h * 0.4, box.w * 0.6, box.h * 0.3, 0.1); }); P.glow((gc) => { for (let q = 0; q < 4; q++) gc.fillRect(box.x0 + box.w * (0.24 + q * 0.14), box.y0 + box.h * 0.45, box.w * 0.1, box.h * 0.2); }); }, platePrint(C.creamD)], roof: platePrint(sh(C.creamD, 0.04), { band: null }) } });
    popup(null, null, { node, height: 2.1, x, z, yaw: 0.1, solid: 2.2 }); mark(x, z, 3);
  }
  // the garage: a prism with a door hole; the door is a flap hinged at its foot that drops into a ramp
  {
    const { x, z, yaw, w, d, h } = GAR, DW = 4.5, DH = 3.1, SILL = 0.1;
    const hole = [[w / 2 - DW / 2, SILL], [w / 2 + DW / 2, SILL], [w / 2 + DW / 2, SILL + DH], [w / 2 - DW / 2, SILL + DH]];
    const front = (P) => { const { box } = P; platePrint(C.cream, { band: C.rust, stripes: null })(P);
      P.parts((g, ink) => { g.fillStyle = ink(C.mustard); D.rect(g, box.w / 2 - DW / 2 - 0.35, 0, 0.3, DH + 0.4); D.rect(g, box.w / 2 + DW / 2 + 0.05, 0, 0.3, DH + 0.4); D.rect(g, box.w / 2 - DW / 2 - 0.35, DH + 0.1, DW + 0.7, 0.3); });
      P.marks('stripe', { color: C.ink, alpha: 0.7, size: 0.05, angle: 0.6, region: { x0: box.w / 2 - DW / 2 - 0.35, x1: box.w / 2 + DW / 2 + 0.35, y0: DH + 0.12, y1: DH + 0.38 } });
      P.parts((g, ink) => { g.fillStyle = ink(C.teal); D.rect(g, box.w - 0.75, h - 1.0, 0.5, 0.5, 0.1); g.fillStyle = ink('#ff7a3a'); D.ell(g, box.w - 0.5, h - 0.75, 0.13, 0.13); });
      P.glow((gc) => { gc.beginPath(); gc.ellipse(box.w - 0.5, h - 0.75, 0.12, 0.12, 0, 0, 7); gc.fill(); }); };
    const side = (P) => { const { box, g } = P; platePrint(sh(C.cream, -0.06), { band: C.rust })(P);
      P.draw(() => { g.fillStyle = P2.rgba(C.oxide, 0.85); g.font = 'bold 0.9px sans-serif'; g.save(); g.scale(1, -1); g.fillText('R-7', box.x0 + box.w * 0.18, -(box.y0 + box.h * 0.45)); g.restore(); }); };
    const node = prismFold([[-w / 2, 0], [w / 2, 0], [w / 2, -d], [-w / 2, -d]], { h, paper: H.paper, seed: 61, print: H.cardOpts(x, z), holes: { 0: [hole] },
      paints: { wall: [front, side, platePrint(sh(C.cream, -0.1)), side], roof: (P) => { platePrint(sh(C.cream, -0.02), { band: null })(P); P.layer((g) => { g.fillRect(-0.5, -0.4, 1.0, 0.8); }, C.navy, { lip: 1 }); } } });
    // the interior: a dark back so the opening reads as depth
    const inside = makeCard(P2.shape.rect(w - 0.4, h - 0.2), { paper: H.paper, seed: 66, paint: (P) => { P.gradient('#5a3426', '#3b2016', 0); P.marks('panel', { color: '#2a140c', alpha: 0.5, size: 0.3 }); }, back: 'kraft' });
    inside.position.set(0, 0.02, -d + 0.25); node.add(inside);
    // the door flap: its foot on a hinge at the sill, it falls forward (+z) into a ramp
    const doorPivot = new H.THREE.Group(); doorPivot.position.set(0, SILL, 0.1); node.add(doorPivot);
    const doorPaint = (P) => { const { box } = P; P.gradient(sh(C.rust, 0.08), sh(C.rust, -0.1), 0.5); P.felt(0.35); P.marks('panel', { color: sh(C.rust, -0.4), alpha: 0.5, size: 0.3, width: 1.4 });
      P.marks('stripe', { color: C.mustard, alpha: 0.8, size: 0.06, angle: 0.6, region: { ...box, y0: box.y1 - 0.45 } });
      P.layer((g) => { g.fillRect(-0.8, box.y0 + box.h * 0.45, 1.6, 0.35); }, C.cream, { lip: 1 }); P.marks('rivet', { color: C.ink, alpha: 0.5, size: 0.08, density: 0.5 }); P.innerShade(C.ink, { alpha: 0.3, blurPx: 8 }); };
    const rampPaint = (P) => { P.gradient('#8a8478', '#6e685e', 0); P.marks('hatch', { color: '#4a4038', alpha: 0.55, size: 0.08, angle: 0 }); P.marks('rivet', { color: '#2a1e18', alpha: 0.4, size: 0.08, density: 0.4 }); };
    const door = makeCard(P2.shape.rect(DW - 0.08, DH - 0.06), { paper: H.paper, seed: 67, paint: doorPaint, back: rampPaint, folds: ['bottom'] });
    door.name = 'garage door'; doorPivot.add(door);
    const gh = popup(null, null, { node, height: h, x, z, yaw, solid: 0 });
    Object.assign(GARAGE, { handle: gh, doorPivot });
    mark(...gw(0, -d / 2), 5.4);
    // beside the garage: crates, a beacon, a fuel cart
    { const [bx, bz] = gw(-w / 2 - 0.9, 0.6); popup(...K.beacon(), { x: bx, z: bz, scale: 1.1 }); mark(bx, bz, 0.8); H.lamp(bx, 3, bz + 0.3, 0.7, 8); }
    { const [bx, bz] = gw(w / 2 + 0.9, 0.6); popup(...K.beacon(), { x: bx, z: bz, scale: 1.1 }); mark(bx, bz, 0.8); H.lamp(bx, 3, bz + 0.3, 0.7, 8); }
    { const [cx, cz] = gw(w / 2 + 2.6, -2.4); group(cx, cz, ['crate', 'crate', 'vent', 'pebbles'], 0.7); mark(cx, cz, 2.6); }
  }
  // tanks behind the airlock (10-sided prisms with a low cone lid)
  for (const [x, z, r, hh, col] of [[1.5, -15, 1.3, 3.6, C.cream], [4.6, -16.2, 1.0, 2.8, C.mustard], [-1.4, -17.2, 0.9, 2.4, C.cream]]) {
    const node = prismFold(P2.shape.ngon ? P2.shape.ngon(10, r) : Array.from({ length: 10 }, (_, i) => [Math.cos(i / 10 * 6.283) * r, Math.sin(i / 10 * 6.283) * r]), { h: hh, roof: 'pyramid', roofH: r * 0.5, center: true, paper: H.paper, seed: Math.round(x * 7 + 300), print: H.cardOpts(x, z),
      paints: { wall: platePrint(col, { band: col === C.cream ? C.rust : C.teal }), roof: platePrint(sh(col, -0.08), { band: null, panels: false }) } });
    popup(null, null, { node, height: hh, x, z, solid: r }); mark(x, z, r + 0.8);
  }
  // solar arrays
  for (const [x, z] of [[-24, -15], [-18.5, -16.5], [-13, -18], [-27, -9.5]]) { popup(...solarPiece(), { x, z, cross: 'half-front', second: { pts: P2.shape.rect(1.1, 1.3), ymax: 1.3 } }); mark(x, z, 2.8); }
  // comm tower and dish
  popup(...towerPiece(), { x: 12, z: -21, cross: true }); mark(12, -21, 2.2);
  popup(...dishPiece(1.05), { x: 6.5, z: -19.5, cross: 'half-front', second: { pts: P2.shape.rect(1.2, 2.4), ymax: 2.4 } }); mark(6.5, -19.5, 2.4);
  // the lander on its pad, a weather mast, a drill rig at a crater
  popup(...landerPiece(), { x: PAD.x, z: PAD.z, cross: true }); mark(PAD.x, PAD.z, PAD.r + 0.6);
  popup(...weatherPiece(), { x: -11.5, z: 3.2, cross: true }); mark(-11.5, 3.2, 1.5);
  popup(...drillPiece(), { x: 24.5, z: -2.5, cross: true }); mark(24.5, -2.5, 2);
  { const h = popup(...K.astronaut(C.white, C.apricot), { x: 22.8, z: -0.8 }); LIFE.walkers.push(h); }
  // astronauts at work
  for (const [x, z, suit, trim] of [[2.2, -2.8, C.white, C.teal], [-10.5, -0.3, '#f2e8d4', C.apricot], [-16, -11.5, C.white, C.mustard]]) { const h = popup(...K.astronaut(suit, trim), { x, z }); LIFE.walkers.push(h); mark(x, z, 1); }
  // mesas along the far edge (stacks of sails) and dunes in the mid-ground
  for (const [mx, mz, w, hh] of [[-30, -34, 20, 8], [2, -38, 26, 10], [32, -33, 18, 7.5]]) {
    H.stack(mx, mz, [0, 1, 2, 3].map((k) => ({ pts: P2.roughen(mesaPts(w * (1 - k * 0.12), hh * (1 - k * 0.2)), rnd), d: k * 1.4, dx: (k - 1.5) * 1.2,
      paint: (P) => { const { box } = P, col = sh('#b4603c', -0.12 + k * 0.1); P.gradient(sh(col, 0.08), sh(col, -0.1), 0.4); P.felt(0.5); P.layer((g) => { for (let s = 1; s < 4; s++) g.fillRect(box.x0 - 1, box.y0 + box.h * s * 0.22, box.w + 2, box.h * 0.05); }, sh(col, -0.15), { lip: 0.6 }); P.layer((g) => { g.fillRect(box.x0 - 1, box.y1 - box.h * 0.1, box.w + 2, box.h * 0.12); }, P2.mix(col, C.sand, 0.45), { lip: 1 }); P.innerShade(sh(col, -0.6), { alpha: 0.35, blurPx: 10 }); } })));
    mark(mx, mz + 2, w * 0.5);
  }
  for (const [x, z, w, hh] of [[-26, -3, 7, 1.9], [27, -12, 6.5, 1.7], [-31, -24, 8, 2.2], [20, -26, 7, 2.0], [-4, -26, 6, 1.6]]) { if (free(x, z)) { dune(x, z, w, hh); dune(x + 0.9, z + 1.2, w * 0.75, hh * 0.7, '#dfae80'); mark(x, z, w * 0.55); } }
  outcrop(-21, 9.5, 4, 1); mark(-21, 9.5, 3.5);
  outcrop(30, 1, 3, 1.1); mark(30, 1, 3);
}

// ---- 7. the rover: a small 3D paper model with spinning wheels and parts that spring up ---------------------------
const ROVER = { parts: {}, wheels: [] };
function buildRover() {
  const T = H.THREE, g = new T.Group(), body = new T.Group(); g.add(body);
  const card = (pts, paint, seed, { pos = [0, 0, 0], rot = [0, 0, 0], parent = body, back = 'mirror', folds = [], name = '' } = {}) => {
    const m = makeCard(pts, { paint, paper: H.paper, thickness: 0.06, edgeWidth: 0.035, pxPerUnit: 72, seed, back, folds, contact: { amount: 0, height: 0.01 } });
    m.position.set(...pos); m.rotation.set(...rot); m.name = name; parent.add(m); return m;
  };
  const BW = 1.9, BL = 4.0, BY = 0.78, BH = 0.86, TOP = BY + BH;
  // the body: two side cards, a nose, a tail, a deck lying on top
  const sidePaint = (P) => { const { box, g: gg } = P; P.gradient(sh(C.white, 0.06), sh(C.white, -0.1), 0.5); P.felt(0.3);
    P.layer((q) => { q.fillRect(box.x0 - 1, box.y0, box.w + 2, box.h * 0.3); }, C.foil, { lip: 1 });
    P.marks('hatch', { color: sh(C.foil, -0.35), alpha: 0.5, size: 0.05, angle: 0.15, region: { ...box, y1: box.y0 + box.h * 0.3 } });
    P.parts((q, ink) => { q.fillStyle = ink(C.rust); D.rect(q, box.x0 + box.w * 0.08, box.y0 + box.h * 0.45, box.w * 0.84, box.h * 0.14, 0.04); q.fillStyle = ink(C.teal); D.rect(q, box.x0 + box.w * 0.62, box.y0 + box.h * 0.66, box.w * 0.22, box.h * 0.22, 0.05); });
    P.marks('rivet', { color: C.ink, alpha: 0.55, size: 0.18, density: 0.45, region: { ...box, y0: box.y0 + box.h * 0.62 } });
    P.draw(() => { gg.fillStyle = C.ink; gg.font = 'bold 0.3px sans-serif'; gg.save(); gg.scale(1, -1); gg.fillText('探路者', box.x0 + box.w * 0.1, -(box.y0 + box.h * 0.66)); gg.restore(); });
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 }); };
  const sideOutline = [[-BL / 2, 0], [BL / 2, 0], [BL / 2 + 0.15, BH * 0.55], [BL / 2 - 0.1, BH], [-BL / 2 + 0.1, BH], [-BL / 2, BH * 0.7]];
  for (const s of [-1, 1]) card(sideOutline, sidePaint, 500 + s, { pos: [s * BW / 2, BY, 0], rot: [0, s * Math.PI / 2, 0], name: `side ${s}` });
  const endPaint = (front) => (P) => { const { box } = P; P.gradient(sh(C.white, 0.04), sh(C.white, -0.12), 0.5); P.felt(0.3);
    P.layer((q) => { q.fillRect(box.x0 - 1, box.y0, box.w + 2, box.h * 0.3); }, C.foil, { lip: 1 });
    if (front) { P.parts((q, ink) => { for (const sx of [-0.55, 0.55]) { q.fillStyle = ink(C.ink); D.ell(q, sx, box.y0 + box.h * 0.62, 0.2, 0.15); q.fillStyle = ink(C.glass); D.ell(q, sx, box.y0 + box.h * 0.62, 0.13, 0.09); } q.fillStyle = ink(C.rust); D.rect(q, -0.3, box.y0 + box.h * 0.4, 0.6, 0.1); }); P.glow((gc) => { for (const sx of [-0.55, 0.55]) { gc.beginPath(); gc.ellipse(sx, box.y0 + box.h * 0.62, 0.12, 0.08, 0, 0, 7); gc.fill(); } }); }
    else P.marks('panel', { color: sh(C.white, -0.35), alpha: 0.5, size: 0.4 });
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 }); };
  card(P2.shape.rect(BW - 0.08, BH * 0.9), endPaint(true), 503, { pos: [0, BY, BL / 2 + 0.02], name: 'nose' });
  card(P2.shape.rect(BW - 0.08, BH * 0.85), endPaint(false), 504, { pos: [0, BY, -BL / 2 + 0.02], name: 'tail' });
  const deckPaint = (P) => { const { box } = P; P.gradient('#6d6a66', '#575450', 0.3); P.felt(0.3);
    P.parts((q, ink) => { q.fillStyle = ink(C.cream); D.rect(q, box.x0 + 0.15, box.y0 + 0.2, 0.7, 1.0, 0.06); q.fillStyle = ink(C.teal); D.rect(q, box.x0 + 1.0, box.y0 + 0.3, 0.6, 0.6, 0.06); q.fillStyle = ink(C.mustard); D.rect(q, box.x0 + 0.2, box.y0 + 2.3, 1.3, 0.5, 0.05); q.fillStyle = ink(C.rust); D.ell(q, box.x0 + 1.3, box.y0 + 1.6, 0.24, 0.24); });
    P.marks('rivet', { color: '#2a201a', alpha: 0.5, size: 0.12, density: 0.4 }); };
  card(P2.shape.rect(BW, BL).map(([x, y]) => [x, y - BL / 2]), deckPaint, 505, { pos: [0, TOP, 0], rot: [-Math.PI / 2, 0, 0], back: 'kraft', name: 'deck' });
  // six wheels on rocker-bogies
  const WR = 0.44, WX = 1.24, WZ = [-1.45, 0, 1.45];
  const wheelPts = Array.from({ length: 28 }, (_, i) => { const a = i / 28 * 6.283, r = WR * (i % 2 ? 0.93 : 1); return [Math.cos(a) * r, Math.sin(a) * r]; });
  const wheelPaint = (P) => { P.fill(C.tyre); P.layer((q) => { q.beginPath(); q.ellipse(0, 0, WR * 0.7, WR * 0.7, 0, 0, 7); q.fill(); }, '#6e5a4c', { lip: 1 });
    P.parts((q, ink) => { q.fillStyle = ink(C.cream); D.ell(q, 0, 0, WR * 0.28, WR * 0.28); q.fillStyle = ink(C.rust, 'print'); for (let s = 0; s < 6; s++) { const a = s / 6 * 6.283; D.rect(q, Math.cos(a) * WR * 0.45 - 0.03, Math.sin(a) * WR * 0.45 - 0.03, 0.06, 0.06); } });
    P.marks('dot', { color: '#2a1a12', alpha: 0.3, size: 0.06, density: 0.5 }); };
  for (const s of [-1, 1]) for (const wz of WZ) {
    const hub = new T.Group(); hub.position.set(s * WX, WR, wz); hub.rotation.y = Math.PI / 2; body.add(hub);
    const w = card(wheelPts, wheelPaint, 520 + ROVER.wheels.length, { parent: hub, name: `wheel ${ROVER.wheels.length}` });
    ROVER.wheels.push(w);
  }
  const rockerPaint = (P) => { P.fill(sh(C.steel, -0.1)); P.layer((q) => { const { box } = P; q.fillRect(box.x0 - 1, box.y0 + box.h * 0.4, box.w + 2, box.h * 0.2); }, C.mustard, { lip: 0.7 }); P.innerShade(C.ink, { alpha: 0.3, blurPx: 4 }); };
  const rocker = P2.fromDrawing((q) => { D.poly(q, [[-1.55, 0.3], [-1.35, 0.3], [0, 0.95], [1.35, 0.3], [1.55, 0.3], [1.55, 0.58], [0.15, 1.15], [-0.15, 1.15], [-1.55, 0.58]]); D.ell(q, -1.45, 0.44, 0.17, 0.17); D.ell(q, 1.45, 0.44, 0.17, 0.17); D.ell(q, 0, 1.0, 0.2, 0.2); }, { w: 3.5, h: 1.3, name: 'rocker' });
  for (const s of [-1, 1]) card(rocker.map(([x, y]) => [x, y]), rockerPaint, 540 + s, { pos: [s * (WX + 0.12), 0, 0], rot: [0, Math.PI / 2, 0], name: `rocker ${s}` });
  // springing parts: each sits on its own pivot; p = 0 stowed (folded flat), 1 deployed
  const part = (name, pivot, apply) => { ROVER.parts[name] = { pivot, apply, x: 0, v: 0, target: 0 }; apply(pivot, 0); };
  // camera mast: a slotted cross (pole + head), folded back along the deck
  {
    const pv = new T.Group(); pv.position.set(-0.5, TOP + 0.04, 1.35); body.add(pv);
    const mastPts = P2.fromDrawing((q) => { D.rect(q, -0.11, 0, 0.22, 2.2); D.rect(q, -0.55, 2.05, 1.1, 0.62, 0.12); D.rect(q, -0.22, 2.62, 0.44, 0.16); }, { w: 1.2, h: 2.85, name: 'mast' });
    const mast = crossCard(mastPts, { paper: H.paper, seed: 560, thickness: 0.05, edgeWidth: 0.03, pxPerUnit: 80, contact: { amount: 0, height: 0.01 },
      paint: (P) => { P.fill(C.white); P.layer((q) => { q.fillRect(-0.11, 0, 0.22, 2.1); }, C.steel, { lip: 0.6 }); P.marks('stripe', { color: C.rust, alpha: 0.7, size: 0.04, region: { x0: -0.2, x1: 0.2, y0: 0.9, y1: 1.3 } }); P.layer((q) => { q.fillRect(-0.55, 2.05, 1.1, 0.62); }, C.cream, { lip: 1 });
        P.parts((q, ink) => { q.fillStyle = ink(C.ink); D.ell(q, -0.24, 2.36, 0.17, 0.17); D.ell(q, 0.24, 2.36, 0.17, 0.17); q.fillStyle = ink(C.teal, 'print'); D.ell(q, -0.24, 2.36, 0.09, 0.09); D.ell(q, 0.24, 2.36, 0.09, 0.09); q.fillStyle = ink(C.rust); D.rect(q, -0.22, 2.62, 0.44, 0.16); }); } });
    mast.rotation.y = 0.35; pv.add(mast);
    part('mast', pv, (p, k) => { p.rotation.x = -Math.PI / 2 * (1 - k); });
  }
  // solar wings: hinged at the deck's long edges, folded over the deck, they swing out
  for (const s of [-1, 1]) {
    const pv = new T.Group(); pv.position.set(s * BW / 2, TOP + (s > 0 ? 0.24 : 0.3), -0.2); body.add(pv);
    const WL = 3.0, WW = 1.05;
    const panel = card(P2.shape.rect(WW, WL).map(([x, y]) => [x + s * 0 + WW / 2, y - WL / 2]).map(([x, y]) => [s > 0 ? x : -x, y]).reverse(),
      (P) => { const { box, g: gg } = P; P.fill(C.navy); P.draw(() => { gg.strokeStyle = P2.rgba('#c9d4e8', 0.55); gg.lineWidth = 0.035; for (let i = 1; i < 3; i++) { const x = box.x0 + box.w * i / 3; gg.beginPath(); gg.moveTo(x, box.y0); gg.lineTo(x, box.y1); gg.stroke(); } for (let j = 1; j < 8; j++) { const y = box.y0 + box.h * j / 8; gg.beginPath(); gg.moveTo(box.x0, y); gg.lineTo(box.x1, y); gg.stroke(); } });
        P.layer((q) => { q.fillRect(box.x0 - 1, box.y0, box.w + 2, 0.1); q.fillRect(box.x0 - 1, box.y1 - 0.1, box.w + 2, 0.1); }, C.foil, { lip: 0.7 }); },
      570 + s, { parent: pv, rot: [-Math.PI / 2, 0, 0], back: (P) => { P.fill(C.foil); P.marks('hatch', { color: sh(C.foil, -0.35), alpha: 0.5, size: 0.06, angle: 0.3 }); }, name: `wing ${s}` });
    part(s > 0 ? 'wingR' : 'wingL', pv, (p, k) => { p.rotation.z = s * (Math.PI - 0.02) * (1 - k) + s * 0.14 * k; });
  }
  // high-gain dish at the tail, folded flat backward
  {
    const pv = new T.Group(); pv.position.set(0.5, TOP + 0.12, -1.6); body.add(pv);
    const spin = new T.Group(); pv.add(spin);
    const dishPts = P2.fromDrawing((q) => { D.rect(q, -0.09, 0, 0.18, 0.9); q.beginPath(); q.ellipse(0, 1.35, 0.72, 0.55, 0, 0, Math.PI * 2); q.fill(); D.rect(q, -0.04, 1.3, 0.08, 0.62); D.ell(q, 0, 1.92, 0.1, 0.1); }, { w: 1.6, h: 2.1, name: 'hga' });
    const dish = crossCard(dishPts, { paper: H.paper, seed: 580, thickness: 0.05, edgeWidth: 0.03, pxPerUnit: 80, halves: 'back', second: { scale: 0.7 }, contact: { amount: 0, height: 0.01 },
      paint: (P) => { P.fill(C.steel); P.layer((q) => { q.beginPath(); q.ellipse(0, 1.35, 0.66, 0.5, 0, 0, 7); q.fill(); }, C.cream, { lip: 1 }); P.layer((q) => { q.beginPath(); q.ellipse(0, 1.35, 0.36, 0.27, 0, 0, 7); q.fill(); }, sh(C.cream, -0.1), { lip: 0.7 }); P.marks('rivet', { color: C.ink, alpha: 0.4, size: 0.1, density: 0.5, region: { x0: -0.6, x1: 0.6, y0: 0.9, y1: 1.8 } }); P.draw((q) => { q.fillStyle = C.rust; q.beginPath(); q.ellipse(0, 1.92, 0.1, 0.1, 0, 0, 7); q.fill(); }); } });
    spin.add(dish);
    part('dish', pv, (p, k) => { p.rotation.x = Math.PI / 2 * (1 - k); });
    ROVER.dishSpin = spin;
  }
  g.userData.body = body; ROVER.body = body;
  return g;
}

// ---- 8. the rover's choreography -----------------------------------------------------------------------------------
// route arc length
const RL = (() => { const P = ROUTE.pts, cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { P, cum, len: cum[cum.length - 1] }; })();
const routeAt = (s) => {
  const { P, cum } = RL; s = Math.max(0, Math.min(RL.len, s));
  let i = 1; while (i < P.length - 1 && cum[i] < s) i++;
  const t = (s - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]), x = P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, z = P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t;
  const a = P[Math.max(0, i - 3)], b = P[Math.min(P.length - 1, i + 2)];
  return { x, z, yaw: Math.atan2(b[0] - a[0], b[1] - a[1]) };
};
const ease = (u) => u * u * (3 - 2 * u);
const STATE = { want: false, prog: 0, door: { x: 0, v: 0, target: 0 }, t: 0 };
const PART_ORDER = ['mast', 'wingL', 'wingR', 'dish'];
const spring = (s, dt, k = 170, c = 13) => { s.v += (k * (s.target - s.x) - c * s.v) * dt; s.x += s.v * dt; };
let roverHandle = null, worldUp = () => true;
function setRover(want) { STATE.want = want; updateButton(); }
function stepRover(t, dt) {
  if (!roverHandle) return;
  STATE.t = t;
  const want = STATE.want && worldUp();
  const parts = PART_ORDER.map((n) => ROVER.parts[n]);
  const doorOpen = STATE.door.x > 0.9, partsDown = parts.every((p) => p.x < 0.06 && Math.abs(p.v) < 0.6);
  if (!GARAGE.doorPivot) { STATE.door.x = 1; } else {
  // door
  STATE.door.target = want || STATE.prog > 0.001 || !partsDown ? 1 : 0;
  if (want && STATE.prog < 1 && !doorOpen) STATE.door.target = 1;
  spring(STATE.door, dt, 110, 12);
  if (STATE.door.x > 1.03) { STATE.door.x = 1.03; STATE.door.v = -Math.abs(STATE.door.v) * 0.35; }   // a small slap on the ground
  GARAGE.doorPivot.rotation.x = (Math.PI / 2 - 0.035) * Math.max(0, STATE.door.x); }
  // drive: out once the door is down, back once every part is folded
  const rate = dt / 4.2;
  if (want && doorOpen) STATE.prog = Math.min(1, STATE.prog + rate);
  if (!want && partsDown) STATE.prog = Math.max(0, STATE.prog - rate * 1.2);
  const s = ease(STATE.prog) * RL.len, at = routeAt(s);
  roverHandle.group.position.x = at.x; roverHandle.group.position.z = at.z; roverHandle.group.rotation.y = at.yaw;
  // a tiny tilt as it goes down the ramp
  const onRamp = Math.max(0, 1 - Math.abs(s - 5.4) / 1.8);
  ROVER.body.rotation.x = 0.08 * onRamp * Math.sign(STATE.want ? 1 : -1);
  for (const w of ROVER.wheels) w.rotation.z = s / (0.44 * RS);
  // parts: pop up in order when parked, fold in reverse before driving back
  const parked = STATE.prog >= 1;
  parts.forEach((p, i) => {
    const delay = i * 0.14;
    if (want && parked) { p.armed ??= t + delay; if (t >= p.armed) p.target = 1; }
    else { p.armed = undefined; if (!want) { const j = parts.length - 1 - i; p.foldAt ??= t + j * 0.1; if (t >= p.foldAt) p.target = 0; } }
    if (want) p.foldAt = undefined;
    spring(p, dt);
    p.apply(p.pivot, Math.max(-0.05, Math.min(1.15, p.x)));
  });
  if (ROVER.dishSpin) ROVER.dishSpin.rotation.y = ROVER.parts.dish.x > 0.9 ? Math.sin((t - (ROVER.parts.dish.armed || 0)) * 0.6) * 0.7 : ROVER.dishSpin.rotation.y * 0.92;
}
function resetRover() { STATE.want = !!flags.DEPLOYED; STATE.prog = STATE.want ? 1 : 0; STATE.door = { x: STATE.want ? 1 : 0, v: 0, target: 0 }; for (const p of Object.values(ROVER.parts)) { p.x = STATE.want ? 1 : 0; p.v = 0; p.target = p.x; p.armed = undefined; p.foldAt = undefined; } updateButton(); }

// ---- 9. build -------------------------------------------------------------------------------------------------------
const params = new URLSearchParams(location.search);
flags.DEPLOYED = params.has('deployed');
if (flags.TEST) {
  domeHandles({ x: -4, z: -9, r: 5, h: 4.5 }, 4, { door: true });
  popup(...K.boulder(), { x: 0, z: -3 }); popup(...K.astronaut(), { x: 3, z: -4 });
  const node = buildRover(); roverHandle = popup(null, null, { node, height: 2.2, x: 7, z: -4 });
} else {
  buildLandmarks(); 
  // the rover, parked in the garage
  { const node = buildRover(), at = routeAt(0); roverHandle = popup(null, null, { node, height: 2.0, x: at.x, z: at.z, yaw: at.yaw, sight: false, scale: RS }); }
  // fill: rock groups, outcrops and pebbles where the noise is rocky, clearings elsewhere
  rnd = P2.rng(202);
  const ph = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
  const rocky = (x, z) => 0.5 + 0.28 * Math.sin(x * 0.13 + ph[0]) * Math.sin(z * 0.16 + ph[1]) + 0.18 * Math.sin(x * 0.22 + z * 0.17 + ph[2]);
  const placed = [];
  const KINDS = ['boulder', 'boulder', 'pebbles', 'spire', 'crate', 'beacon', 'pebbles', 'vent', 'astronaut'];
  const CAP = { crate: 3, beacon: 3, vent: 2, astronaut: 1, spire: 4 }, used = {};
  const kindsFor = (n) => { const out = []; let guard = 0; while (out.length < n && guard++ < 60) { const k = KINDS[Math.floor(rnd() * KINDS.length)]; if ((out.includes(k) && k !== 'boulder' && k !== 'pebbles') || (used[k] || 0) >= (CAP[k] ?? 99)) continue; out.push(k); used[k] = (used[k] || 0) + 1; } return out; };
  const fill = (see, res) => { for (let gz = -40; gz <= 22; gz += 3.4) for (let gx = -48; gx <= 48; gx += 3.4) {
    rnd = P2.rng((Math.imul(Math.round(gx * 10), 73856093) ^ Math.imul(Math.round(gz * 10), 19349663)) >>> 0);
    const x = gx + (rnd() - 0.5) * 2.6, z = gz + (rnd() - 0.5) * 2.6, l = rocky(x, z);
    if (!see(x, z, 0.12, 3) || l < 0.38 || !free(x, z, 1.2) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 4.2)) continue;
    placed.push([x, z]);
    if (l > 0.78 && rnd() < 0.5) outcrop(x, z, 3, 0.9);
    else group(x, z, kindsFor(3 + Math.floor(rnd() * 3)), 0.95);
  } };
  fill(H.inFrame);
  // single pebbles and small rocks between the groups
  for (let gz = -30; gz <= 16; gz += 2.2) for (let gx = -40; gx <= 40; gx += 2.2) {
    rnd = P2.rng((Math.imul(Math.round(gx * 10), 83492791) ^ Math.imul(Math.round(gz * 10), 19349663)) >>> 0);
    const x = gx + (rnd() - 0.5) * 1.8, z = gz + (rnd() - 0.5) * 1.8;
    if (!H.inFrame(x, z, 0.05, 1) || rocky(x, z) < 0.45 || !free(x, z, 0.5) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 2.2)) continue;
    placed.push([x, z]);
    popup(...(rnd() < 0.6 ? K.pebbles() : K.boulder()), { x, z, scale: 0.55 + rnd() * 0.3 });
  }
  // big blurred boulders across the bottom edge sell the miniature scale
  rnd = P2.rng(303);
  for (const [sx, dz, s] of [[-0.95, 5, 2.4], [-0.3, 7, 1.7], [0.62, 6, 2.1], [1.08, 4.5, 2.6]]) {
    const p = H.groundAt(sx, -1); if (!p) continue;
    popup(...K.boulder(), { x: p.x, z: p.z + dz, scale: s, cross: 'half' });
  }
  // a back ring for the drift of the camera
  fill((x, z, m, y) => H.inReach(x, z, 0.02, y) && !H.inFrame(x, z, m, y));
}

// ---- 10. a living world -------------------------------------------------------------------------------------------
if (!flags.TEST) {
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 17, wind: [0.9, 0.42] });
  life.motes({ count: 70, colors: ['#e9c39a', '#c98a62', '#f2dcbc'], size: [0.05, 0.09], speed: [0.35, 0.8], height: [0.2, 2.2] });
  if (0) life.flyers({ count: 2, colors: ['#e8e2d6', '#d8d0c2'], cut: 'confetti', size: 0.5, roam: 2.4, height: [1.4, 2.2], flap: 3, anchors: [[1, -2], [14, -8]] });
  life.puffs({ at: LIFE.vents, perEmitter: 3, life: 5, rise: 0.4, size: [0.25, 0.5], colors: ['#f3e6d2', '#eadcc6'], cut: 'curl' });
  life.cloudShadows({ count: 3, color: '#4a1a0c', alpha: 0.1, speed: 0.4 });
  for (const h of LIFE.walkers) life.critter(h.group, { behaviour: 'graze', roam: 0.7, speed: 0.35, solid: 0 });
  life.setNight({ night: 1, dusk: 0.5 }[flags.MOOD] ?? 0);
  life.reset(H.target);
  H.onStep((t, dt) => life.update(dt, H.target));
  H.onRestart(() => life.reset(H.target));
}

H.onStep((t, dt) => stepRover(t, dt));
H.onRestart(() => resetRover());

// ---- 11. controls ---------------------------------------------------------------------------------------------------
const btn = document.getElementById('deploy');
function updateButton() { if (btn) btn.textContent = STATE.want ? '◀ 收回探測車' : '▶ 彈出探測車'; }
btn?.addEventListener('click', (e) => { e.stopPropagation(); setRover(!STATE.want); btn.blur(); });
btn?.addEventListener('pointerdown', (e) => e.stopPropagation());
addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); setRover(!STATE.want); } });
if (params.has('deploy')) H.cue(3.6, () => setRover(true));
window.__rover = { deploy: () => setRover(true), stow: () => setRover(false), state: STATE };

H.start();
// the world counts as "up" while the garage's hinge is open: folding the world flat stows the rover
worldUp = () => GARAGE.handle ? GARAGE.handle.open > 0.5 : true;
resetRover();
