// 火星穹頂・剖面探勘 · HOPE dome cutaway and a drivable pop-out rover, a pop-up papercraft diorama at Mars dusk.
//
// PAPER SPEC
// BRIEF    a Mars dome made as a paper model, and a Mars rover that can pop out. This version (the second in the
//          gallery) makes both interactive: the dome's front shell folds open like the pages of a pop-up book to show
//          two floors inside, and the rover is folded up inside a landing pod whose four petals fall open; then the
//          player drives it (WASD / arrows / on-screen stick) to four survey sites, each pops a flag when reached.
// SUBJECT  the cutaway dome (the eye goes there first), the petal pod beside it, the rover's tread tracks as the
//          leading lines out to the survey sites. Twist: Mars dusk is BLUE around the sun, so the shadows are violet.
// STOCK    smooth cardstock for machines and the dome, a dusty rose regolith sheet with quiet fibre for the ground.
// PALETTE  ground light #d8a98e, ground dark #c08a72, drift #a8664f, lead brick #b4492e / oxide #8f3a2a,
//          dome cream #f0e2c8, glass blue #9fb8d2, accent teal #2f7f82, accent mustard #e2a73c, dusk blue #6d86c4,
//          ink #3a1d1a, shadow tint #5e3a64 (violet), haze #b99aae
// LIGHT    a low peach key from the upper left (az ~-55, el ~38), a cool blue fill at ~0.3, violet shadows; lit panes
// LENS     fov 26, pitch 47, sharp band ~40 %, blur 14 px, big blurred boulders over the bottom edge
// GROUND   regolith washes, torn drifts, craters, a hex-plate plaza in front of the dome, the pod's pad, survey rings,
//          tread tracks from the pod to the survey sites
// LAYOUT   dome left of centre, pod right-centre, tracks fanning out to four sites, mesas along the far edge
// MOTION   world rises on a cue; petals spring open staggered 0.12 s; rover parts pop up staggered; the dome's three
//          front slices fold forward outermost first (0.22 s stagger), close in reverse; flags pop at the sites
// LIFE     dust motes, steam from vents, cloud shadows, astronauts pottering inside and out, dust bursts at sites
// TYPES    stacked dome slices + hinged shell slices, layered interior wall, a horizontal deck on posts, petal flaps
//          (triangles on hinges), crosses (dish, mast, beacon, flag), V-folds (dunes), stacks (mesas), facing cards
// SOUND    the harness's soft paper flaps only
// BANNED   gloss, grey shadows, a horizon/sky, stamped clones, coloured fog
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, crossCard, clusterLayout } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness, MOODS } from './harness.js';

// ---- 1. palette -----------------------------------------------------------------------------------------------------
const C = {
  ground: '#d6a78d', groundD: '#c08a72', groundL: '#e3bfa6', drift: '#a8664f', track: '#9c6450',
  brick: '#b4492e', oxide: '#8f3a2a', apricot: '#d9845a', sand: '#e9c6aa',
  cream: '#f0e2c8', creamD: '#dccbb0', glass: '#9fb8d2', glassD: '#7d98ba', teal: '#2f7f82', tealD: '#245f66',
  mustard: '#e2a73c', dusk: '#6d86c4', navy: '#33406a', ink: '#3a1d1a', lamp: '#ffc46a', steel: '#a2a2aa',
  white: '#f5ecdc', foil: '#d8a442', tyre: '#4a3634', leaf: '#7f9a62', leafD: '#5a7a4c', berry: '#e0603a',
};

const DUSK = { key: '#ffc6a0', ki: 3.25, dir: [-0.85, 0.66, 0.52], fill: '#a3b4e2', fi: 1.05, sky: '#c2c0e2', skyG: '#7a5466', si: 0.55, leak: '#5e3a64', glow: 0.95, lamp: 5,
  post: { exposure: 0.97, tint: [1.0, 0.985, 1.015], saturation: 1.0, haze: '#b99aae', hazeStart: 34, hazeEnd: 95, hazeAmount: 0.28, vignette: 0.1, vignetteColor: '#2a1a30', shadowTint: '#3a2450' } };

// placements
const DOME = { x: -8, z: -14, r: 11, h: 9.4 };
const POD = { x: 11, z: -3, s: 7.2, ht: 5.6 };
const SITES = [
  { x: 25, z: -22, name: '冰層岩芯' }, { x: -30, z: 4, name: '古河床' }, { x: 1, z: -35, name: '隕石坑' }, { x: 31, z: 6, name: '紅色沙丘' },
];

const H = createHarness({
  ground: C.ground, stock: '#f4ebe2', play: true, heroHeight: 3.6, autoOpen: false,
  view: { pitch: 47, dist: 62, target: [0, 1.5, -9], closer: 1.0 },
  bounds: { x0: -84, x1: 84, z0: -88, z1: 44 },
  walkArea: { x0: -38, x1: 38, z0: -38, z1: 10 }, subject: [1, -9],
  light: { key: DUSK.key, keyIntensity: DUSK.ki, keyDir: DUSK.dir, fill: DUSK.fill, fillIntensity: DUSK.fi, sky: DUSK.sky, ground: DUSK.skyG, skyIntensity: DUSK.si, leak: DUSK.leak },
  lens: { haze: '#b99aae', aoTint: '#4a2438', shadowTint: '#3a2450' },
  moods: { ...MOODS, dusk: DUSK }, mood: 'dusk',
  focus: [DOME.x + 4, 2, DOME.z + 6],
});
const { flags, walk } = H;
const D = P2.draw2;
const sh = P2.shade;
let rnd = P2.rng(11);
const between = (a, b) => a + rnd() * (b - a);
// the camera follows the rover across the whole page and never swings far, so every piece faces straight down the
// page (+z) with a small turn, instead of turning toward the overview camera (seen from above, far pieces went edge-on)
let yawR = P2.rng(77);
const faceYaw = (cross) => { const j = (yawR() - 0.5); if (!cross) return j * 0.45; if (cross === 'quarter') return -0.47 + j * 0.3; return (yawR() < 0.5 ? -1 : 1) * (0.42 + j * 0.2); };
const popup = (pts, paint, o = {}) => H.popup(pts, paint, (o.yaw == null && !o.node) ? { ...o, yaw: faceYaw(o.cross) } : o);

// leading lines: the rover's tread tracks out of the pod, and a dusty footpath to the dome
const pl = (pts, step = 0.4) => P2.pathLine(pts, { step });
const TRACKS = [
  pl([[28, 30], [22, 16], [16, 6], [POD.x + 1, POD.z + 4]]),
  pl([[POD.x, POD.z - 3], [13, -12], [18, -19], [SITES[0].x - 2, SITES[0].z + 1]]),
  pl([[POD.x - 3, POD.z + 1], [3, 3.5], [-8, 5.5], [-20, 6], [SITES[1].x + 2.5, SITES[1].z]]),
  pl([[16, 2], [24, 5], [SITES[3].x - 2.5, SITES[3].z]]),
  pl([[SITES[0].x - 3, SITES[0].z - 2], [16, -30], [8, -34], [SITES[2].x + 2.5, SITES[2].z]]),
];
const PLAZA = { x: DOME.x, z: DOME.z + 6.5, rx: 13.5, rz: 10 };

// ---- 2. the printed ground: rose regolith ---------------------------------------------------------------------------
H.printGround(({ g, ppu, X, Z, rnd: r, washes, torn, bandOf, line, drifts }) => {
  washes([C.ground, C.groundD, C.groundL, '#cf9c84', '#dcb39c']);
  for (let k = 0; k < 30; k++) {
    const cx = -76 + r() * 152, cz = -80 + r() * 118, rx = 3 + r() * 7, rz = 1.5 + r() * 3.5, a = r() * 3;
    const pts = Array.from({ length: 22 }, (_, i) => { const t = i / 22 * 6.283, w = 1 + 0.18 * Math.sin(t * 3 + k) + 0.1 * Math.sin(t * 5 + 2 * k); return [cx + Math.cos(t) * rx * w * Math.cos(a) - Math.sin(t) * rz * w * Math.sin(a), cz + Math.cos(t) * rx * w * Math.sin(a) + Math.sin(t) * rz * w * Math.cos(a)]; });
    torn(pts, P2.rgba(k % 3 ? C.drift : '#b97760', 0.26), 'rgba(250,232,215,0.35)');
  }
  const crater = (cx, cz, R) => {
    const ring = (k, wob = 0.06) => Array.from({ length: 36 }, (_, i) => { const t = i / 36 * 6.283, w = 1 + wob * Math.sin(t * 4 + cx) + wob * 0.6 * Math.sin(t * 7 + cz); return [cx + Math.cos(t) * R * k * w, cz + Math.sin(t) * R * k * 0.8 * w]; });
    torn(ring(1.22), P2.rgba('#eccdb8', 0.85));
    torn(ring(1.0), P2.rgba('#b07862', 0.9), 'rgba(250,232,215,0.5)');
    torn(ring(0.78, 0.04).map(([x, z]) => [x + R * 0.08, z + R * 0.06]), P2.rgba('#8f5048', 0.5), 'rgba(0,0,0,0)');
    g.strokeStyle = P2.rgba('#f3dccb', 0.7); g.lineWidth = R * 0.12 * ppu; g.lineCap = 'round';
    g.beginPath(); g.ellipse(X(cx), Z(cz), R * 0.86 * ppu, R * 0.68 * ppu, 0, 0.3, 2.4); g.stroke();
  };
  for (const [cx, cz, R] of [[-22, -32, 3.4], [14, 14, 2.2], [36, -12, 3.6], [-2, 13, 1.7], [-40, -18, 4.2], [40, -34, 3.0], [-14, 18, 2.4], [-44, 12, 2.6], [22, -40, 2.4]]) crater(cx, cz, R);
  // the plaza in front of the dome: pale hex plates in a half-oval, a mustard guide arc
  {
    const { x, z, rx, rz } = PLAZA, oval = (k) => Array.from({ length: 44 }, (_, i) => { const t = Math.PI + i / 43 * Math.PI; return [x + Math.cos(t) * rx * k, z - Math.sin(t) * rz * k * 1.0 - 6.5 * (1 - k)]; });
    const shape = (k) => [...oval(k), [x - rx * k, z - 7], [x + rx * k, z - 7]].reverse();
    torn(oval(1.06).concat([[x - rx * 1.06, z - 8], [x + rx * 1.06, z - 8]]), P2.rgba('#ecd2c0', 0.9));
    torn(oval(1.0).concat([[x - rx, z - 8], [x + rx, z - 8]]), '#cdb3a3', 'rgba(250,240,230,0.5)');
    g.save(); g.beginPath(); oval(0.98).concat([[x - rx, z - 8], [x + rx, z - 8]]).forEach(([px, pz], i) => (i ? g.lineTo(X(px), Z(pz)) : g.moveTo(X(px), Z(pz)))); g.closePath(); g.clip();
    g.strokeStyle = P2.rgba('#8a6a60', 0.4); g.lineWidth = 0.07 * ppu;
    for (let i = -12; i <= 12; i++) for (let j = -9; j <= 9; j++) { const hx = x + i * 1.4 + (j % 2) * 0.7, hz = z - 4 + j * 1.2; g.beginPath(); for (let s = 0; s <= 6; s++) { const t = s / 6 * 6.283 + 0.52; (s ? g.lineTo : g.moveTo).call(g, X(hx + Math.cos(t) * 0.78), Z(hz + Math.sin(t) * 0.78)); } g.stroke(); }
    g.restore(); void shape;
    g.strokeStyle = P2.rgba(C.mustard, 0.85); g.lineWidth = 0.34 * ppu; g.setLineDash([1.2 * ppu, 0.8 * ppu]);
    g.beginPath(); g.ellipse(X(x), Z(z - 6.5), rx * 0.9 * ppu, (rz + 6.5) * 0.9 * ppu, 0, 0.12, Math.PI - 0.12); g.stroke(); g.setLineDash([]);
  }
  // the dome's floor, seen once the shell is open: warm boards in a teal ring
  {
    const circ = (k) => Array.from({ length: 48 }, (_, i) => { const t = i / 48 * 6.283; return [DOME.x + Math.cos(t) * DOME.r * k, DOME.z + Math.sin(t) * DOME.r * k]; });
    torn(circ(1.02), C.teal); torn(circ(0.96), '#d9bf9c', 'rgba(255,245,225,0.5)');
    g.save(); g.beginPath(); circ(0.95).forEach(([px, pz], i) => (i ? g.lineTo(X(px), Z(pz)) : g.moveTo(X(px), Z(pz)))); g.closePath(); g.clip();
    g.strokeStyle = P2.rgba('#8a6a50', 0.45); g.lineWidth = 0.08 * ppu;
    for (let i = -12; i <= 12; i++) { g.beginPath(); g.moveTo(X(DOME.x + i * 0.9), Z(DOME.z - 12)); g.lineTo(X(DOME.x + i * 0.9), Z(DOME.z + 12)); g.stroke(); }
    g.fillStyle = P2.rgba(C.mustard, 0.8); g.beginPath(); g.ellipse(X(DOME.x - 1), Z(DOME.z + 1.6), 2.4 * ppu, 0.9 * ppu, 0, 0, 7); g.fill();
    g.restore();
  }
  // the pod's pad: a square of plates with a teal border and corner chevrons
  {
    const { x, z, s } = POD, q = s / 2 + 1.2, sq = (k) => [[x - q * k, z - q * k], [x + q * k, z - q * k], [x + q * k, z + q * k], [x - q * k, z + q * k]];
    torn(sq(1.08), P2.rgba('#ecd2c0', 0.9)); torn(sq(1.0), '#b9a6a0', 'rgba(250,240,230,0.5)');
    g.strokeStyle = P2.rgba(C.teal, 0.85); g.lineWidth = 0.32 * ppu; g.strokeRect(X(x - q * 0.9), Z(z - q * 0.9), q * 1.8 * ppu, q * 1.8 * ppu);
    g.strokeStyle = P2.rgba('#6a5050', 0.35); g.lineWidth = 0.06 * ppu;
    for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(X(x + i * q * 0.2), Z(z - q * 0.9)); g.lineTo(X(x + i * q * 0.2), Z(z + q * 0.9)); g.stroke(); g.beginPath(); g.moveTo(X(x - q * 0.9), Z(z + i * q * 0.2)); g.lineTo(X(x + q * 0.9), Z(z + i * q * 0.2)); g.stroke(); }
    g.fillStyle = P2.rgba(C.mustard, 0.9);
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.beginPath(); g.moveTo(X(x + sx * q * 0.86), Z(z + sz * q * 0.86)); g.lineTo(X(x + sx * q * 0.86 - sx * 1.4), Z(z + sz * q * 0.86)); g.lineTo(X(x + sx * q * 0.86), Z(z + sz * q * 0.86 - sz * 1.4)); g.fill(); }
  }
  // the tread tracks: a compacted band and two ribbons of chevron cleats
  for (const T of TRACKS) {
    torn(bandOf(T.pts, 1.7), P2.rgba('#b98470', 0.5), 'rgba(250,232,215,0.4)');
    for (const side of [-1, 1]) {
      const off = T.pts.map(([x, z], i) => { const [ax, az] = T.pts[Math.max(0, i - 1)], [bx, bz] = T.pts[Math.min(T.pts.length - 1, i + 1)], tx = bx - ax, tz = bz - az, n = Math.hypot(tx, tz) || 1; return [x - tz / n * side * 1.05, z + tx / n * side * 1.05, tx / n, tz / n]; });
      line(off.map(([x, z]) => [x, z]), 0.48, P2.rgba(C.track, 0.5));
      g.strokeStyle = P2.rgba('#74403a', 0.5); g.lineWidth = 0.09 * ppu;
      for (const [x, z, tx, tz] of off) { const nx = -tz, nz = tx; g.beginPath(); g.moveTo(X(x - nx * 0.22 - tx * 0.12), Z(z - nz * 0.22 - tz * 0.12)); g.lineTo(X(x), Z(z)); g.lineTo(X(x + nx * 0.22 - tx * 0.12), Z(z + nz * 0.22 - tz * 0.12)); g.stroke(); }
    }
  }
  // survey sites: a dug pit with a dashed mustard ring and survey pegs
  for (const S of SITES) {
    const ring = (k) => Array.from({ length: 30 }, (_, i) => { const t = i / 30 * 6.283; return [S.x + Math.cos(t) * k * (1 + 0.05 * Math.sin(t * 5)), S.z + Math.sin(t) * k * 0.82]; });
    torn(ring(2.6), P2.rgba('#e9cbb8', 0.85)); torn(ring(1.7), P2.rgba('#a26a5a', 0.85), 'rgba(250,232,215,0.45)');
    g.strokeStyle = P2.rgba(C.mustard, 0.9); g.lineWidth = 0.22 * ppu; g.setLineDash([0.7 * ppu, 0.5 * ppu]);
    g.beginPath(); g.ellipse(X(S.x), Z(S.z), 3.6 * ppu, 3.0 * ppu, 0, 0, 7); g.stroke(); g.setLineDash([]);
  }
  drifts((x, y) => {
    if (r() < 0.55) { g.fillStyle = P2.rgba(r() < 0.5 ? '#8f5246' : '#f2d8c6', 0.7); g.beginPath(); g.ellipse(x, y, 2 + r() * 3, 1.5 + r() * 2, r() * 3, 0, 7); g.fill(); }
    else { g.strokeStyle = P2.rgba('#a06a5a', 0.5); g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - 6, y); g.quadraticCurveTo(x, y - 3, x + 6, y); g.stroke(); }
  });
});

// ---- 3. prints ------------------------------------------------------------------------------------------------------
const platePrint = (base, { band = C.brick, rivet = C.ink, panels = true, stripes = null } = {}) => (P) => {
  const { box } = P;
  P.gradient(sh(base, 0.1), sh(base, -0.1), 0.5); P.felt(0.35);
  if (panels) P.marks('panel', { color: sh(base, -0.35), alpha: 0.45, size: 0.32, width: 1.4 });
  if (band) P.layer((g) => { g.fillRect(box.x0 - 1, box.y0 + box.h * 0.08, box.w + 2, box.h * 0.12); }, band, { lip: 0.8 });
  if (stripes) P.marks('stripe', { color: stripes, alpha: 0.75, size: 0.08, region: { ...box, y1: box.y0 + box.h * 0.2 } });
  P.marks('rivet', { color: rivet, alpha: 0.55, size: 0.12, density: 0.5, region: { ...box, y0: box.y0 + box.h * 0.2 } });
  P.innerShade(sh(base, -0.6), { alpha: 0.35, blurPx: 8 });
};
const rockPrint = (col) => (P) => {
  const { box } = P;
  P.gradient(sh(col, 0.14), sh(col, -0.1), 0.5); P.felt(0.5);
  P.layer((g) => { g.beginPath(); g.moveTo(box.x0 + box.w * 0.55, box.y0 - 0.1); g.lineTo(box.x1 + 0.1, box.y0 + box.h * 0.75); g.lineTo(box.x1 + 0.1, box.y0 - 0.1); g.closePath(); g.fill(); }, sh(col, -0.22), { lip: 0.6 });
  P.layer((g) => { g.beginPath(); g.ellipse(box.x0 + box.w * 0.38, box.y1, box.w * 0.34, box.h * 0.2, 0, 0, 7); g.fill(); }, P2.mix(col, C.sand, 0.55), { lip: 1 });
  P.marks('dot', { color: sh(col, -0.45), alpha: 0.45, size: 0.05, density: 0.5 });
  P.marks('dot', { color: '#f4dccb', alpha: 0.4, size: 0.04, density: 0.3 });
  P.innerShade(sh(col, -0.6), { alpha: 0.4, blurPx: 8 });
};

// ---- 4. pieces ------------------------------------------------------------------------------------------------------
const mound = (w, h, lobes = 5, depth = 0.14) => P2.roughen(P2.shape.mound(rnd, { w, h, lobes, depth }), rnd);
const peak = (w, h, lean = 0.15) => { const p = [[w / 2, 0]]; for (let i = 1; i < 28; i++) { const t = i / 28, x = w / 2 - t * w, k = Math.min(1, Math.abs(x / (w / 2) - lean)); p.push([x, h * (1 - Math.pow(k, 1.6)) * (0.95 + 0.05 * Math.sin(t * 9))]); } p.push([-w / 2, 0]); return p; };
const mesaPts = (w, h) => { const p = [[w / 2, 0]]; const top = 0.32 + rnd() * 0.12; for (let i = 1; i < 30; i++) { const t = i / 30, x = w / 2 - t * w, ax = Math.abs(x) / (w / 2); const y = ax < top ? h * (0.96 + 0.04 * Math.sin(t * 13)) : h * Math.max(0, 1 - Math.pow((ax - top) / (1 - top), 0.8)) * (0.9 + 0.1 * Math.sin(t * 17)); p.push([x, y]); } p.push([-w / 2, 0]); return p; };
const ROCKS = [C.brick, C.oxide, '#a85a48', '#9a4a3e', '#b8665a'];

const astronaut = (suit = C.white, trim = C.teal, wave = true) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#c9b9a8'); D.rect(g, -0.42, 0.9, 0.84, 0.95, 0.12);
  g.fillStyle = ink(suit); D.rect(g, -0.2, 0, 0.17, 0.95, 0.06); D.rect(g, 0.03, 0, 0.17, 0.95, 0.06);
  g.fillStyle = ink(sh(suit, -0.15), 'print'); D.rect(g, -0.22, 0, 0.44, 0.14, 0.05);
  g.fillStyle = ink(suit); D.rect(g, -0.34, 0.82, 0.68, 0.95, 0.18);
  g.fillStyle = ink(trim, 'print'); D.rect(g, -0.34, 1.15, 0.68, 0.09); D.rect(g, -0.12, 1.36, 0.24, 0.2, 0.04);
  g.fillStyle = ink(suit); D.rect(g, -0.52, 0.95, 0.17, 0.72, 0.08);
  if (wave) { D.rect(g, 0.35, 1.2, 0.17, 0.6, 0.08); D.rect(g, 0.38, 1.66, 0.14, 0.42, 0.07); } else D.rect(g, 0.35, 0.95, 0.17, 0.72, 0.08);
  g.fillStyle = ink(suit); D.ell(g, 0, 2.08, 0.36, 0.36);
  g.fillStyle = ink(C.foil); D.ell(g, 0.03, 2.06, 0.25, 0.21);
  g.fillStyle = ink('#fff4d8', 'print'); D.ell(g, -0.06, 2.12, 0.07, 0.05);
}, { w: 1.2, h: 2.5, name: 'astronaut' });
// a crew member indoors: no helmet, a jumpsuit, a face
const crew = (suit = C.teal, hair = C.ink, pose = 0) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(sh(suit, -0.2)); D.rect(g, -0.19, 0, 0.16, 0.95, 0.06); D.rect(g, 0.03, 0, 0.16, 0.95, 0.06);
  g.fillStyle = ink(suit); D.rect(g, -0.3, 0.85, 0.6, 0.9, 0.16);
  g.fillStyle = ink(C.mustard, 'print'); D.rect(g, -0.3, 1.18, 0.6, 0.08);
  g.fillStyle = ink(suit);
  if (pose === 1) { D.rect(g, -0.48, 1.25, 0.15, 0.6, 0.07); D.rect(g, 0.33, 1.25, 0.15, 0.6, 0.07); } else { D.rect(g, -0.46, 0.95, 0.15, 0.7, 0.07); D.rect(g, 0.31, 0.95, 0.15, 0.7, 0.07); }
  g.fillStyle = ink('#e8b894'); D.ell(g, 0, 2.0, 0.27, 0.3);
  g.fillStyle = ink(hair); D.ell(g, 0, 2.18, 0.29, 0.17);
  g.fillStyle = ink(C.ink, 'print'); D.ell(g, -0.09, 1.98, 0.035, 0.045); D.ell(g, 0.09, 1.98, 0.035, 0.045);
}, { w: 1.0, h: 2.4, name: 'crew' });

const K = {
  boulder: () => { const w = between(2.2, 3.8), v = rnd(); return [v < 0.4 ? P2.roughen(peak(w, w * between(0.6, 0.85), between(-0.3, 0.3)), rnd) : mound(w, w * between(0.5, 0.75), 2 + Math.floor(rnd() * 4), between(0.06, 0.22)), rockPrint(ROCKS[Math.floor(rnd() * ROCKS.length)])]; },
  pebbles: () => { const w = between(1.6, 2.2); return [P2.fromDrawing((g) => { D.ell(g, -0.35, 0.26, 0.32, 0.24); D.ell(g, 0.2, 0.34, 0.42, 0.32); D.ell(g, 0.62, 0.16, 0.2, 0.14); D.rect(g, -0.6, 0, 1.4, 0.18); }, { w: 1.7, h: 0.72, name: 'pebbles' }).map(([x, y]) => [x * w, y * w]), rockPrint('#a85a48')]; },
  spire: () => { const h = between(2.8, 4.2); return [P2.roughen(peak(h * 0.55, h, 0.3), rnd), rockPrint('#9a4432')]; },
  crate: () => { const w = between(1.4, 1.9), stack = rnd() < 0.4; return [P2.fromDrawing((g) => { D.rect(g, -0.5, 0, 1, 0.8, 0.04); if (stack) D.rect(g, -0.38, 0.78, 0.7, 0.55, 0.04); }, { w: 1.1, h: 1.4, name: 'crate' }).map(([x, y]) => [x * w, y * w]),
    (P) => { const { box } = P; platePrint(rnd() < 0.5 ? C.cream : C.glass, { band: C.mustard, panels: true })(P); P.layer((g) => { g.fillRect(box.x0 + box.w * 0.15, box.y0 + box.h * 0.32, box.w * 0.22, box.h * 0.12); }, C.ink, { lip: 0.5 }); }]; },
  beacon: () => [P2.fromDrawing((g) => { D.rect(g, -0.07, 0, 0.14, 2.3); D.rect(g, -0.25, 0, 0.5, 0.16); D.ell(g, 0, 2.42, 0.2, 0.24); D.rect(g, -0.22, 2.1, 0.44, 0.12); }, { w: 0.6, h: 2.8, name: 'beacon' }),
    (P) => { const { box, g } = P; P.fill(C.steel); P.marks('stripe', { color: C.teal, alpha: 0.8, size: 0.6, region: { ...box, y1: box.y0 + box.h * 0.6 } }); P.draw(() => { g.fillStyle = '#ffb04a'; g.beginPath(); g.ellipse(0, 2.42, 0.17, 0.2, 0, 0, 7); g.fill(); }); P.glow((gc) => { gc.beginPath(); gc.ellipse(0, 2.42, 0.15, 0.18, 0, 0, 7); gc.fill(); }); P.innerShade('#2a1608', { alpha: 0.35, blurPx: 4 }); }],
  vent: () => [P2.fromDrawing((g) => { D.rect(g, -0.5, 0, 1.0, 0.7, 0.08); D.rect(g, -0.18, 0.6, 0.36, 0.9, 0.05); D.rect(g, -0.3, 1.45, 0.6, 0.16, 0.04); }, { w: 1.1, h: 1.7, name: 'vent' }).map(([x, y]) => [x * 1.4, y * 1.4]), platePrint(C.steel, { band: C.teal })],
  astronaut: () => astronaut(rnd() < 0.5 ? C.white : '#f2e4d6', [C.teal, C.mustard, C.dusk][Math.floor(rnd() * 3)]),
  // an oxygen cracker: a tank on legs with a teal band and a lit gauge
  cracker: () => [P2.fromDrawing((g) => { D.rect(g, -0.9, 0.5, 1.8, 1.8, 0.7); D.rect(g, -0.85, 0, 0.18, 0.7); D.rect(g, 0.67, 0, 0.18, 0.7); D.rect(g, -0.12, 2.2, 0.24, 0.6); }, { w: 2, h: 2.9, name: 'cracker' }),
    (P) => { const { g } = P; P.fill(C.steel); P.layer((q) => { D.rect(q, -0.9, 0.5, 1.8, 1.8, 0.7); }, C.cream, { lip: 1 }); P.layer((q) => { q.fillRect(-0.9, 1.15, 1.8, 0.3); }, C.teal, { lip: 0.8 });
      P.draw(() => { g.fillStyle = C.ink; g.beginPath(); g.ellipse(0.35, 1.8, 0.24, 0.24, 0, 0, 7); g.fill(); g.fillStyle = C.lamp; g.beginPath(); g.ellipse(0.35, 1.8, 0.16, 0.16, 0, 0, 7); g.fill(); });
      P.glow((gc) => { gc.beginPath(); gc.ellipse(0.35, 1.8, 0.14, 0.14, 0, 0, 7); gc.fill(); }); P.marks('rivet', { color: C.ink, alpha: 0.5, size: 0.1, density: 0.5 }); P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 }); }],
};

const solarPiece = () => [P2.fromDrawing((g) => { D.rect(g, -0.12, 0, 0.24, 1.3); D.rect(g, -0.6, 0, 1.2, 0.18); D.poly(g, [[-2.4, 1.1], [2.4, 1.4], [2.4, 3.2], [-2.4, 2.9]]); }, { w: 5, h: 3.3, name: 'solar' }),
  (P) => { const { g } = P; P.fill(C.steel);
    P.layer((gg) => { gg.beginPath(); gg.moveTo(-2.4, 1.1); gg.lineTo(2.4, 1.4); gg.lineTo(2.4, 3.2); gg.lineTo(-2.4, 2.9); gg.fill(); }, C.navy, { lip: 1 });
    P.draw(() => { g.strokeStyle = P2.rgba('#c9d4e8', 0.6); g.lineWidth = 0.05; for (let i = 1; i < 8; i++) { const x = -2.4 + i * 0.6; g.beginPath(); g.moveTo(x, 1.1 + 0.3 * i / 8 + 0.02); g.lineTo(x, 2.9 + 0.3 * i / 8 - 0.02); g.stroke(); } for (let j = 1; j < 3; j++) { g.beginPath(); g.moveTo(-2.4, 1.1 + j * 0.6); g.lineTo(2.4, 1.4 + j * 0.6); g.stroke(); } });
    P.layer((gg) => { gg.beginPath(); gg.moveTo(-2.4, 2.75); gg.lineTo(2.4, 3.05); gg.lineTo(2.4, 3.2); gg.lineTo(-2.4, 2.9); gg.fill(); }, C.mustard, { lip: 0.7 }); P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 }); }];

const dishPiece = (s = 1) => [P2.fromDrawing((g) => {
  D.rect(g, -0.12, 0, 0.24, 2.6); D.rect(g, -0.6, 0, 1.2, 0.25, 0.05);
  g.beginPath(); g.ellipse(0, 3.3, 1.5, 1.0, -0.35, 0, Math.PI * 2); g.fill();
  D.rect(g, -0.06, 3.0, 0.12, 1.2); D.ell(g, 0.2, 4.25, 0.16, 0.16);
}, { w: 3.4, h: 4.6, name: 'dish' }).map(([x, y]) => [x * s, y * s]),
(P) => { const { box, g } = P; P.fill(C.creamD); P.layer((gg) => { gg.beginPath(); gg.ellipse(0, 3.3 * s, 1.4 * s, 0.9 * s, -0.35, 0, 7); gg.fill(); }, C.cream, { lip: 1 });
  P.layer((gg) => { gg.beginPath(); gg.ellipse(0, 3.3 * s, 0.8 * s, 0.5 * s, -0.35, 0, 7); gg.fill(); }, C.glass, { lip: 0.8 });
  P.layer((gg) => { gg.fillRect(-0.12 * s, 0, 0.24 * s, 2.6 * s); }, C.steel, { lip: 0.6 }); P.marks('stripe', { color: C.brick, alpha: 0.7, size: 0.1, region: { ...box, y1: box.y0 + 0.6 * s } });
  P.draw(() => { g.fillStyle = C.brick; g.beginPath(); g.ellipse(0.2 * s, 4.25 * s, 0.16 * s, 0.16 * s, 0, 0, 7); g.fill(); }); P.innerShade(C.ink, { alpha: 0.3, blurPx: 8 }); }];

// a wind-and-dust weather mast
const weatherPiece = () => [P2.fromDrawing((g) => { D.rect(g, -0.08, 0, 0.16, 3.6); D.rect(g, -0.4, 0, 0.8, 0.2); D.rect(g, -0.9, 3.5, 1.8, 0.1); D.ell(g, -0.9, 3.55, 0.22, 0.18); D.ell(g, 0.9, 3.55, 0.22, 0.18); D.poly(g, [[-0.05, 2.6], [1.1, 2.75], [1.1, 3.0], [-0.05, 2.9]]); D.rect(g, -0.4, 1.4, 0.8, 0.55, 0.05); }, { w: 2.4, h: 3.9, name: 'weather' }),
  (P) => { P.fill(C.steel); P.layer((g) => { g.fillRect(-0.4, 1.4, 0.8, 0.55); }, C.cream, { lip: 1 }); P.layer((g) => { g.beginPath(); g.ellipse(-0.9, 3.55, 0.22, 0.18, 0, 0, 7); g.ellipse(0.9, 3.55, 0.22, 0.18, 0, 0, 7); g.fill(); }, C.mustard, { lip: 1 }); P.layer((g) => { g.beginPath(); g.moveTo(-0.05, 2.6); g.lineTo(1.1, 2.75); g.lineTo(1.1, 3.0); g.lineTo(-0.05, 2.9); g.fill(); }, C.teal, { lip: 0.8 }); P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 }); }];

// ---- 5. keep-outs, groups -------------------------------------------------------------------------------------------
const keep = []; const mark = (x, z, r) => keep.push([x, z, r]);
const inPlaza = (x, z, m = 0) => z > PLAZA.z - 8 && ((x - PLAZA.x) / (PLAZA.rx + m)) ** 2 + ((z - PLAZA.z + 6.5) / (PLAZA.rz + 6.5 + m)) ** 2 < 1;
const free = (x, z, m = 0) => TRACKS.every((T) => T.dist(x, z) > 2.3 + m) && !inPlaza(x, z, 1 + m) && keep.every(([kx, kz, r]) => Math.hypot(x - kx, z - kz) > r + m);
const LIFE = { vents: [], walkers: [] };
const BACK_TO_FRONT = ['spire', 'boulder', 'cracker', 'vent', 'crate', 'beacon', 'pebbles', 'astronaut'];
function group(x, z, kinds, size = 1) {
  const rank = (k) => BACK_TO_FRONT.indexOf(k);
  kinds = kinds.slice().sort((a, b) => rank(a) - rank(b));
  clusterLayout(x, z, { n: kinds.length, size: size * 5, seed: Math.round(x * 13 + z * 7) & 1023 }).forEach((c, i) => {
    if (!free(c.x, c.z, 0.1)) return;
    const k = kinds[i];
    if (k === 'boulder' && rnd() < 0.5) { popup(...K.boulder(), { x: c.x, z: c.z, cross: 'half', scale: c.scale * size, solid: 1 }); return; }
    const h = popup(...K[k](), { x: c.x, z: c.z, yaw: c.yaw, scale: c.scale * size, solid: k === 'pebbles' || k === 'astronaut' ? 0 : 0.6 });
    if (k === 'astronaut') LIFE.walkers.push(h);
  });
}
function dune(x, z, w = 6, h = 1.8, col = '#c98c72') {
  const pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20, xx = -w / 2 + t * w; pts.push([xx, h * Math.pow(Math.sin(Math.PI * t), 0.85) * (0.96 + 0.04 * Math.sin(t * 9))]); }
  pts.reverse();
  return popup(pts, (P) => { const { box } = P; P.gradient(sh(col, 0.12), sh(col, -0.1), 0.4); P.felt(0.4); P.layer((g) => { g.beginPath(); g.ellipse(0, box.y1 * 0.98, box.w * 0.36, box.h * 0.22, 0, 0, 7); g.fill(); }, sh(col, 0.16), { lip: 1 }); P.marks('wave', { color: sh(col, -0.3), alpha: 0.4, size: 0.12, density: 0.6 }); P.innerShade(sh(col, -0.6), { alpha: 0.35, blurPx: 8 }); },
    { x, z, cross: 'quarter', angle: 126, solid: w * 0.3 });
}
function outcrop(x, z, n = 4, scale = 1) {
  for (let k = 0; k < n; k++) { const h = between(2.6, 4.4) * scale * (k === 1 ? 1.3 : 1), w = h * between(0.4, 0.55); popup(P2.roughen(peak(w, h, 0.3 + rnd() * 0.2), rnd), rockPrint(sh('#9a4432', (rnd() - 0.5) * 0.14)), { x: x + (k - (n - 1) / 2) * w * 0.55, z: z + (k % 2) * 0.6 - k * 0.15, yaw: (rnd() - 0.5) * 0.5, solid: w * 0.4 }); }
}

// ---- 6. the HOPE dome: three back slices, an interior, and three front slices that fold open ------------------------
const N = 6;
const slice = (i) => { const d = -DOME.r + (2 * i + 1) * DOME.r / N, k = Math.sqrt(1 - (d / DOME.r) ** 2), w = DOME.r * k, hh = DOME.h * k, pts = []; for (let s = 0; s <= 24; s++) { const a = Math.PI * s / 24; pts.push([Math.cos(a) * w, Math.sin(a) * hh]); } return { d, w, hh, pts }; };
// the outside: a geodesic shell of cream and blue-glass triangles in a teal frame, a brick foot band, lit panes low down
const shellPrint = (i, { front = false } = {}) => (P) => {
  const { box, g } = P, k = i / (N - 1), base = sh(C.cream, -0.14 + k * 0.14), R = box.w / 2, Hh = box.h;
  P.gradient(sh(base, 0.07), sh(base, -0.08), 0.6); P.felt(0.35);
  const rows = 5, tri = [];
  for (let j = 0; j < rows; j++) {
    const y0 = Hh * j / rows, y1 = Hh * (j + 1) / rows, n = 9 - j;
    for (let q = -n; q < n; q++) { const xa = R * q / n, xb = R * (q + 1) / n, up = (q + j) % 2 === 0; tri.push(up ? [[xa, y0], [xb, y0], [(xa + xb) / 2, y1]] : [[(xa + xb) / 2 - R / n, y1], [(xa + xb) / 2 + R / n, y1], [(xa + xb) / 2, y0]]); }
  }
  P.layer((gg) => { tri.forEach((t, n) => { if ((n * 7) % 3 !== 0) return; gg.beginPath(); gg.moveTo(...t[0]); gg.lineTo(...t[1]); gg.lineTo(...t[2]); gg.closePath(); gg.fill(); }); }, sh(C.glass, -0.05 + k * 0.08), { lip: 0.7, shadow: 0.7 });
  P.layer((gg) => { gg.lineWidth = 0.17; tri.forEach((t) => { gg.beginPath(); gg.moveTo(...t[0]); gg.lineTo(...t[1]); gg.lineTo(...t[2]); gg.closePath(); gg.stroke(); }); }, sh(C.teal, -0.05 + k * 0.1), { lip: 0.6, shadow: 0.6 });
  P.layer((gg) => { gg.fillRect(box.x0 - 1, box.y0, box.w + 2, Hh * 0.1); }, C.brick, { lip: 1 });
  P.marks('rivet', { color: C.ink, alpha: 0.5, size: 0.05, density: 0.55, region: { ...box, y0: box.y0 + Hh * 0.01, y1: box.y0 + Hh * 0.09 } });
  if (front) {
    const row = Math.max(3, Math.round(box.w / 3)), y = Hh * 0.2;
    P.parts((gg, ink) => { for (let q = 0; q < row; q++) { const x = box.x0 + box.w * (q + 0.5) / row; gg.fillStyle = ink(C.teal); D.ell(gg, x, y, 0.45, 0.45); gg.fillStyle = ink(C.lamp); D.ell(gg, x, y, 0.29, 0.29); } });
    P.glow((gc) => { for (let q = 0; q < row; q++) { const x = box.x0 + box.w * (q + 0.5) / row; gc.beginPath(); gc.ellipse(x, y, 0.25, 0.25, 0, 0, 7); gc.fill(); } });
    if (i === N - 1) {
      P.parts((gg, ink) => { gg.fillStyle = ink(C.teal); D.rect(gg, -1.4, 0, 2.8, 3.1, 0.9); gg.fillStyle = ink(sh(C.cream, -0.05)); D.rect(gg, -1.05, 0, 2.1, 2.65, 0.7); gg.fillStyle = ink(C.mustard); D.rect(gg, -1.05, 1.25, 2.1, 0.22); gg.fillStyle = ink(C.lamp); D.ell(gg, 0, 2.0, 0.32, 0.32); });
      P.glow((gc) => { gc.beginPath(); gc.ellipse(0, 2.0, 0.26, 0.26, 0, 0, 7); gc.fill(); });
      P.draw(() => { g.fillStyle = C.ink; g.font = 'bold 0.5px sans-serif'; g.save(); g.scale(1, -1); g.textAlign = 'center'; g.fillText('希望穹頂 HOPE', 0, -(Hh * 0.68)); g.restore(); });
    }
  }
  P.innerShade(sh(base, -0.6), { alpha: 0.35, blurPx: 10 });
};
// the inside of a front slice (what faces up once it lies open): quilted insulation, ribs, a stencilled number
const shellInside = (i) => (P) => {
  const { box, g } = P, R = box.w / 2;
  P.gradient('#efe0c4', '#e2cfae', 0.5); P.felt(0.4);
  P.layer((gg) => { for (let m = -4; m <= 4; m++) { const xm = m * R / 4.4; gg.beginPath(); gg.moveTo(xm - 0.12, 0); gg.quadraticCurveTo(xm * 0.5 - 0.06, box.h * 0.7, -0.05, box.h + 0.2); gg.lineTo(0.05, box.h + 0.2); gg.quadraticCurveTo(xm * 0.5 + 0.06, box.h * 0.7, xm + 0.12, 0); gg.fill(); } }, C.creamD, { lip: 0.7 });
  P.marks('hatch', { color: '#b89a78', alpha: 0.35, size: 0.06, angle: 0.8 });
  P.layer((gg) => { gg.fillRect(box.x0 - 1, 0, box.w + 2, box.h * 0.08); }, C.teal, { lip: 1 });
  P.draw(() => { g.fillStyle = P2.rgba(C.brick, 0.8); g.font = 'bold 1.1px sans-serif'; g.save(); g.scale(-1, 1); g.textAlign = 'center'; g.fillText(['', '', '', 'H-1', 'H-2', 'H-3'][i], 0, box.h * 0.42); g.restore(); });
  P.innerShade('#6a4a3a', { alpha: 0.3, blurPx: 10 });
};
// the interior back wall: the ground floor's rooms in cutaway, and above them the inside of the glazed crown, dark
// blue glass on the dusk sky (the band a camera looking down sees over the closed shell, so it reads from both sides)
const BAND = 3.9, FLOOR = 3.9;
const interiorPrint = (P) => {
  const { box, g } = P, R = box.w / 2, Hh = box.h, F = FLOOR;
  const arc = (x) => Hh * Math.sqrt(Math.max(0, 1 - (x / R) ** 2));
  const band = (gg) => { gg.beginPath(); for (let s = 0; s <= 48; s++) { const x = -R + 2 * R * s / 48; s ? gg.lineTo(x, arc(x) + 0.3) : gg.moveTo(x, arc(x) + 0.3); } for (let s = 48; s >= 0; s--) { const x = -R + 2 * R * s / 48; gg.lineTo(x, Math.max(-0.2, arc(x) - BAND)); } gg.closePath(); };
  P.gradient('#f4e4c8', '#e6d0ae', 0.5); P.felt(0.35);
  // the glazed crown seen from inside: deep dusk glass in a teal frame, stars, the small blue Martian sun low on one side
  P.layer((gg) => { band(gg); gg.fill(); }, '#46588f', { lip: 0.8 });
  P.layer((gg) => { band(gg); gg.fillStyle = '#7d94cc'; gg.beginPath(); gg.ellipse(-R * 0.55, arc(-R * 0.55) - BAND + 0.9, 2.6, 1.3, 0, 0, 7); gg.fill(); }, '#6f86c2', { lip: 0.5, shadow: 0.4 });
  P.parts((gg, ink) => { gg.fillStyle = ink('#dfe8ff'); D.ell(gg, -R * 0.55, arc(-R * 0.55) - BAND + 0.75, 0.32, 0.32); gg.fillStyle = ink('#f6e9c8', 'print'); for (const [sx, sy] of [[-0.2, 0.6], [0.15, 0.85], [0.35, 0.7], [0.05, 0.92], [0.55, 0.45], [-0.05, 0.75], [0.25, 0.55], [0.7, 0.25]]) D.ell(gg, sx * R, arc(sx * R) - BAND * (1 - sy) + 0.1, 0.07, 0.07); gg.fillStyle = ink('#8fb0e8', 'print'); D.ell(gg, R * 0.22, arc(R * 0.22) - 1.2, 0.16, 0.16); });
  P.glow((gc) => { gc.beginPath(); gc.ellipse(-R * 0.55, arc(-R * 0.55) - BAND + 0.75, 0.3, 0.3, 0, 0, 7); gc.fill(); });
  P.layer((gg) => { gg.save(); band(gg); gg.clip(); gg.lineWidth = 0.18; const rows = 5; for (let j = 0; j < rows; j++) { const y0 = Hh * j / rows, y1 = Hh * (j + 1) / rows, n = 9 - j; for (let q = -n; q < n; q++) { const xa = R * q / n, xb = R * (q + 1) / n; gg.beginPath(); gg.moveTo(xa, y0); gg.lineTo(xb, y0); gg.lineTo((xa + xb) / 2, y1); gg.closePath(); gg.stroke(); } } gg.restore(); }, C.teal, { lip: 0.6, shadow: 0.6 });
  // the slab of the observation deck and the dome ribs on the ground floor
  P.layer((gg) => { gg.fillRect(box.x0 - 1, F - 0.1, box.w + 2, 0.4); }, C.brick, { lip: 1 });
  P.layer((gg) => { for (const m of [-0.66, -0.33, 0.33, 0.66]) gg.fillRect(m * R - 0.16, 0, 0.32, F); }, C.teal, { lip: 0.8 });
  // left: the greenhouse (shelves of plants under a grow lamp)
  P.parts((gg, ink) => {
    for (const y of [0.5, 1.9]) { gg.fillStyle = ink(C.oxide); D.rect(gg, -R * 0.62, y, R * 0.26, 0.16); gg.fillStyle = ink(C.leafD); for (let q = 0; q < 3; q++) D.ell(gg, -R * 0.58 + q * R * 0.085, y + 0.5, 0.38, 0.44); gg.fillStyle = ink(C.leaf); for (let q = 0; q < 3; q++) D.ell(gg, -R * 0.56 + q * R * 0.085, y + 0.62, 0.24, 0.28); }
    gg.fillStyle = ink(C.berry, 'print'); for (let q = 0; q < 6; q++) D.ell(gg, -R * 0.58 + q * R * 0.045, 1.15 + (q % 2) * 1.4, 0.08, 0.08);
    gg.fillStyle = ink('#f3a0b8'); D.rect(gg, -R * 0.62, 3.25, R * 0.26, 0.18);
  });
  // centre: the galley with a big round window on the blue dusk
  P.parts((gg, ink) => {
    gg.fillStyle = ink(C.teal); D.ell(gg, 0, 2.1, 1.4, 1.4); gg.fillStyle = ink(C.dusk); D.ell(gg, 0, 2.1, 1.1, 1.1);
    gg.fillStyle = ink('#dfe8ff'); D.ell(gg, -0.35, 2.4, 0.28, 0.28);
    gg.fillStyle = ink(C.brick); gg.beginPath(); gg.moveTo(-1.05, 1.6); gg.lineTo(-0.4, 1.95); gg.lineTo(0.2, 1.7); gg.lineTo(0.8, 2.0); gg.lineTo(1.08, 1.85); gg.lineTo(0.95, 1.35); gg.lineTo(-0.95, 1.35); gg.fill();
    gg.fillStyle = ink(C.mustard); D.rect(gg, -2.6, 0, 0.9, 1.6, 0.1); D.rect(gg, 1.7, 0, 0.9, 1.6, 0.1);
    gg.fillStyle = ink(C.cream, 'print'); D.rect(gg, -2.5, 1.0, 0.7, 0.12); D.rect(gg, 1.8, 1.0, 0.7, 0.12);
  });
  // right: the lab (shelves of sample jars, a lit screen)
  P.parts((gg, ink) => {
    for (const y of [0.7, 1.8]) { gg.fillStyle = ink(C.oxide); D.rect(gg, R * 0.38, y, R * 0.26, 0.14); for (let q = 0; q < 4; q++) { gg.fillStyle = ink([C.glass, C.mustard, C.berry, C.leaf][(q + Math.round(y)) % 4]); D.rect(gg, R * 0.4 + q * R * 0.06, y + 0.14, 0.4, 0.55, 0.12); } }
    gg.fillStyle = ink(C.ink); D.rect(gg, R * 0.12, 1.4, 1.5, 1.05, 0.1); gg.fillStyle = ink('#7fd0c8'); D.rect(gg, R * 0.12 + 0.12, 1.52, 1.26, 0.8, 0.06);
  });
  P.glow((gc) => { gc.fillRect(-R * 0.62, 3.25, R * 0.26, 0.18); gc.fillRect(R * 0.12 + 0.12, 1.52, 1.26, 0.8); });
  P.innerShade('#4a2a3a', { alpha: 0.35, blurPx: 12 });
};
const SHELL = { slices: [] };
function buildDome() {
  const T = H.THREE;
  // back slices: exterior prints on the two farthest, the interior wall on the third
  H.stack(DOME.x, DOME.z, [0, 1, 2].map((i) => { const s = slice(i); return { pts: s.pts, d: s.d, paint: i === 2 ? interiorPrint : shellPrint(i) }; }), { yaw: 0 });
  // the interior: a mezzanine deck on posts, a ladder, the crew, plants and a table: one construction
  {
    const node = new T.Group(), sI = slice(2), sF = slice(3), F = FLOOR, z0 = sI.d + 0.18, z1 = sF.d - 0.4, dep = z1 - z0, W = 7.4, DX = 5.0;
    const card = (pts, paint, o = {}) => { const m = makeCard(pts, { ...H.cardOpts(DOME.x, DOME.z), paint, back: o.back ?? 'kraft', folds: o.folds ?? ['bottom'] }); m.position.set(...(o.pos || [0, 0, 0])); m.rotation.set(...(o.rot || [0, 0, 0])); if (o.scale) m.scale.setScalar(o.scale); node.add(m); return m; };
    card(P2.shape.rect(W, dep).map(([x, y]) => [x, y - dep / 2]), (P) => { const { box } = P; P.gradient('#c9b49a', '#b39c82', 0.3); P.felt(0.3); P.marks('panel', { color: '#7a6250', alpha: 0.45, size: 0.25 }); P.layer((g) => { g.fillRect(box.x0, box.y0, box.w, 0.25); }, C.mustard, { lip: 0.8 }); },
      { pos: [DX, F + 0.22, (z0 + z1) / 2], rot: [-Math.PI / 2, 0, 0], folds: [] });
    // the deck's front fascia with a railing
    card(P2.fromDrawing((g) => { D.rect(g, -W / 2, 0, W, 0.4); for (let q = 0; q <= 14; q++) D.rect(g, -W / 2 + q * W / 14 - 0.06, 0.3, 0.12, 0.95); D.rect(g, -W / 2, 1.1, W, 0.16); }, { w: W + 0.2, h: 1.3, name: 'rail' }),
      (P) => { P.fill(C.teal); P.layer((g) => { g.fillRect(-W / 2 - 1, 0, W + 2, 0.4); }, C.brick, { lip: 1 }); P.layer((g) => { g.fillRect(-W / 2 - 1, 1.1, W + 2, 0.16); }, C.mustard, { lip: 0.8 }); P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 }); },
      { pos: [DX, F, z1 + 0.02], folds: [] });
    for (const px of [DX - 3.2, DX + 3.2]) card(P2.shape.rect(0.4, F), (P) => { P.fill(C.teal); P.marks('rivet', { color: C.ink, alpha: 0.5, size: 0.15, density: 0.6 }); P.innerShade(C.ink, { alpha: 0.3, blurPx: 4 }); }, { pos: [px, 0, z1 - 0.1] });
    // a ladder up to the deck
    card(P2.fromDrawing((g) => { D.rect(g, -0.6, 0, 0.16, F + 1.2); D.rect(g, 0.44, 0, 0.16, F + 1.2); for (let q = 0; q < 7; q++) D.rect(g, -0.6, 0.5 + q * 0.7, 1.2, 0.13); }, { w: 1.3, h: F + 1.3, name: 'ladder' }),
      (P) => { P.fill(C.mustard); P.marks('stripe', { color: C.ink, alpha: 0.4, size: 0.05, angle: 0.4 }); P.innerShade(C.ink, { alpha: 0.3, blurPx: 4 }); }, { pos: [DX - 4.3, 0, z0 + 0.6], rot: [-0.06, 0, 0] });
    // the crew: two on the ground floor, two on the deck
    const people = [[crew(C.teal, C.ink, 1), -3.6, 0, z0 + 1.6], [crew(C.dusk, '#6a3a22', 0), -0.4, 0, z0 + 2.3], [crew(C.mustard, C.ink, 0), DX - 1.8, F + 0.3, z0 + 1.2], [crew(C.brick, '#4a2a1a', 1), DX + 1.4, F + 0.3, z0 + 1.0]];
    for (const [pc, x, y, z] of people) { const m = card(pc[0], pc[1], { pos: [x, y, z], scale: 1.1 }); CREW.push(m); }
    // a galley table, potted plants (crossed), a robot helper
    card(P2.fromDrawing((g) => { D.rect(g, -1.1, 1.0, 2.2, 0.18); D.rect(g, -0.1, 0, 0.2, 1.05); D.rect(g, -0.6, 0, 1.2, 0.12); }, { w: 2.3, h: 1.25, name: 'table' }), (P) => { P.fill(C.cream); P.layer((g) => { g.fillRect(-1.2, 1.0, 2.4, 0.18); }, C.brick, { lip: 1 }); }, { pos: [1.3, 0, z0 + 2.2] });
    const plant = P2.fromDrawing((g) => { D.rect(g, -0.35, 0, 0.7, 0.55, 0.08); D.ell(g, 0, 1.0, 0.55, 0.55); D.ell(g, -0.35, 1.35, 0.35, 0.35); D.ell(g, 0.32, 1.4, 0.32, 0.34); }, { w: 1.3, h: 1.8, name: 'plant' });
    const plantPaint = (P) => { P.fill(C.leafD); P.layer((g) => { g.beginPath(); g.ellipse(-0.1, 1.15, 0.45, 0.45, 0, 0, 7); g.fill(); }, C.leaf, { lip: 1 }); P.marks('leaf', { color: '#4e6a40', alpha: 0.6, size: 0.18 }); P.layer((g) => { D.rect(g, -0.35, 0, 0.7, 0.55, 0.08); }, C.oxide, { lip: 1 }); P.marks('dot', { color: C.berry, alpha: 0.9, size: 0.07, density: 0.4, region: { x0: -0.5, x1: 0.5, y0: 0.8, y1: 1.6 } }); };
    for (const [px, pz] of [[-7.5, z0 + 1.6], [-5.8, z0 + 2.4]]) { const m = crossCard(plant, { ...H.cardOpts(DOME.x, DOME.z), paint: plantPaint }); m.position.set(px, 0, pz); m.rotation.y = 0.4; node.add(m); }
    card(P2.fromDrawing((g) => { D.rect(g, -0.45, 0.3, 0.9, 0.75, 0.15); D.ell(g, -0.3, 0.2, 0.2, 0.2); D.ell(g, 0.3, 0.2, 0.2, 0.2); D.rect(g, -0.06, 1.0, 0.12, 0.4); D.ell(g, 0, 1.5, 0.14, 0.14); }, { w: 1.1, h: 1.7, name: 'robot' }),
      (P) => { const { g } = P; P.fill(C.steel); P.layer((q) => { D.rect(q, -0.45, 0.3, 0.9, 0.75, 0.15); }, C.white, { lip: 1 }); P.draw(() => { g.fillStyle = C.ink; g.fillRect(-0.3, 0.6, 0.6, 0.25); g.fillStyle = '#7fd0c8'; g.fillRect(-0.22, 0.66, 0.12, 0.12); g.fillRect(0.1, 0.66, 0.12, 0.12); g.fillStyle = C.brick; g.beginPath(); g.ellipse(0, 1.5, 0.12, 0.12, 0, 0, 7); g.fill(); }); P.glow((gc) => { gc.fillRect(-0.22, 0.66, 0.12, 0.12); gc.fillRect(0.1, 0.66, 0.12, 0.12); }); },
      { pos: [DX + 2.8, F + 0.3, z0 + 1.8], scale: 1.1 });
    H.glowing(node);
    popup(null, null, { node, height: DOME.h, x: DOME.x, z: DOME.z, yaw: 0 });
  }
  // the front shell: three slices, each on its own hinge at the ground, folding forward (toward the camera)
  {
    const node = new T.Group();
    for (const i of [3, 4, 5]) {
      const s = slice(i), pv = new T.Group(); pv.position.set(0, 0.02, s.d); node.add(pv);
      const m = makeCard(s.pts, { ...H.cardOpts(DOME.x, DOME.z), paint: shellPrint(i, { front: true }), back: shellInside(i), folds: ['bottom'] });
      pv.add(m);
      SHELL.slices.push({ pv, i, x: 0, v: 0, target: 0, flat: Math.PI / 2 - [0.075, 0.045, 0.02][i - 3] });
    }
    H.glowing(node);
    SHELL.handle = popup(null, null, { node, height: DOME.h, x: DOME.x, z: DOME.z, yaw: 0 });
  }
  walk.solid(DOME.x, DOME.z, DOME.r + 0.3);
  mark(DOME.x, DOME.z, DOME.r + 1);
  H.lamp(DOME.x, 3, DOME.z + DOME.r * 0.6, 1.2, 14);
  // around the dome: vents, solar wings, an oxygen cracker, a dish, a weather mast
  { const v = popup(...K.vent(), { x: DOME.x + 10.5, z: DOME.z - 6, solid: 0.7 }); LIFE.vents.push({ object: v.pivot, offset: [0, 2.6, 0] }); mark(DOME.x + 10.5, DOME.z - 6, 1.2); }
  { const v = popup(...K.vent(), { x: DOME.x - 11, z: DOME.z - 5, scale: 0.8, solid: 0.6 }); LIFE.vents.push({ object: v.pivot, offset: [0, 2.0, 0] }); mark(DOME.x - 11, DOME.z - 5, 1.2); }
  for (const [x, z] of [[-27, -20], [-22, -25], [-16.5, -28.5], [-30, -13]]) { popup(...solarPiece(), { x, z, cross: 'half-front', second: { pts: P2.shape.rect(1.1, 1.3), ymax: 1.3 }, solid: 1.6 }); mark(x, z, 2.8); }
  popup(...dishPiece(1.1), { x: 6, z: -26, cross: 'half-front', second: { pts: P2.shape.rect(1.2, 2.4), ymax: 2.4 }, solid: 1.2 }); mark(6, -26, 2.6);
  popup(...weatherPiece(), { x: -21, z: -3, cross: true, solid: 0.6 }); mark(-21, -3, 1.6);
  popup(...K.cracker(), { x: 4.5, z: -19, solid: 1 }); mark(4.5, -19, 1.8);
  popup(...K.crate(), { x: 3, z: -16.5, solid: 0.7 }); mark(3, -16.5, 1.2);
  for (const [x, z] of [[-19.5, -0.5], [3.6, -1.2]]) { popup(...K.beacon(), { x, z, scale: 1.1, solid: 0.4 }); H.lamp(x, 3, z + 0.3, 0.7, 8); mark(x, z, 0.9); }
}
const CREW = [];

// ---- 7. the landing pod: four petals around the folded rover --------------------------------------------------------
const PETALS = [];
function buildPod() {
  const T = H.THREE, node = new T.Group(), { s, ht } = POD, closed = Math.asin((s / 2) / ht);
  const petalPaint = (k) => (P) => { const { box, g } = P; P.gradient(sh(C.cream, 0.06), sh(C.cream, -0.1), 0.5); P.felt(0.35);
    P.layer((gg) => { gg.beginPath(); gg.moveTo(-s / 2 + 0.5, 0.35); gg.lineTo(s / 2 - 0.5, 0.35); gg.lineTo(0, ht - 0.7); gg.closePath(); gg.fill(); }, k % 2 ? C.foil : C.brick, { lip: 1 });
    P.layer((gg) => { gg.beginPath(); gg.moveTo(-s / 2 + 1.5, 0.95); gg.lineTo(s / 2 - 1.5, 0.95); gg.lineTo(0, ht - 2.3); gg.closePath(); gg.fill(); }, C.cream, { lip: 0.8 });
    P.marks('hatch', { color: sh(C.foil, -0.35), alpha: 0.35, size: 0.06, angle: 0.3, region: { ...box, y1: box.y0 + box.h * 0.2 } });
    P.marks('rivet', { color: C.ink, alpha: 0.5, size: 0.06, density: 0.5 });
    P.draw(() => { g.fillStyle = C.ink; g.font = 'bold 0.45px sans-serif'; g.save(); g.scale(1, -1); g.textAlign = 'center'; g.fillText(['逐日號', 'ROVER', '火星', 'POD-2'][k], 0, -1.6); g.restore(); });
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 8 }); };
  const innerPaint = (P) => { P.gradient('#c6b49e', '#a8947e', 0.3); P.felt(0.3); P.marks('panel', { color: '#6a5444', alpha: 0.45, size: 0.3 }); P.layer((g) => { g.beginPath(); g.moveTo(-1.2, 0.4); g.lineTo(1.2, 0.4); g.lineTo(0, 2.6); g.closePath(); g.fill(); }, C.teal, { lip: 0.8 }); P.marks('stripe', { color: C.mustard, alpha: 0.6, size: 0.06, angle: 0.6, region: { x0: -3.6, x1: 3.6, y0: 0, y1: 0.35 } }); };
  const tri = [[-s / 2, 0], [s / 2, 0], [0, ht]];
  for (let k = 0; k < 4; k++) {
    const side = new T.Group(); side.rotation.y = k * Math.PI / 2; node.add(side);
    const pv = new T.Group(); pv.position.set(0, 0.03 + k * 0.012, s / 2); side.add(pv);
    const m = makeCard(tri, { ...H.cardOpts(POD.x, POD.z), paint: petalPaint(k), back: innerPaint, folds: ['bottom'] });
    pv.add(m);
    PETALS.push({ pv, k, closed, x: 0, v: 0, target: 0, open: Math.PI / 2 - 0.02 - k * 0.006 });
    pv.rotation.x = -closed;
  }
  H.glowing(node);
  POD.handle = popup(null, null, { node, height: ht, x: POD.x, z: POD.z, yaw: 0 });
}

// ---- 8. the rover: a small 3D paper model, folded inside the pod; its parts spring up when it deploys ---------------
const ROVER = { parts: {}, wheels: [] };
function buildRover() {
  const T = H.THREE, g = new T.Group(), body = new T.Group(); g.add(body);
  const card = (pts, paint, seed, { pos = [0, 0, 0], rot = [0, 0, 0], parent = body, back = 'mirror', folds = [], name = '' } = {}) => {
    const m = makeCard(pts, { paint, paper: H.paper, thickness: 0.06, edgeWidth: 0.035, pxPerUnit: 72, seed, back, folds, contact: { amount: 0, height: 0.01 } });
    m.position.set(...pos); m.rotation.set(...rot); m.name = name; parent.add(m); return m;
  };
  const BW = 1.9, BL = 3.8, BY = 0.78, BH = 0.82, TOP = BY + BH;
  const sidePaint = (P) => { const { box, g: gg } = P; P.gradient(sh(C.white, 0.06), sh(C.white, -0.1), 0.5); P.felt(0.3);
    P.layer((q) => { q.fillRect(box.x0 - 1, box.y0, box.w + 2, box.h * 0.3); }, C.teal, { lip: 1 });
    P.marks('hatch', { color: sh(C.teal, -0.35), alpha: 0.5, size: 0.05, angle: 0.15, region: { ...box, y1: box.y0 + box.h * 0.3 } });
    P.parts((q, ink) => { q.fillStyle = ink(C.mustard); D.rect(q, box.x0 + box.w * 0.08, box.y0 + box.h * 0.45, box.w * 0.84, box.h * 0.14, 0.04); q.fillStyle = ink(C.brick); D.rect(q, box.x0 + box.w * 0.62, box.y0 + box.h * 0.66, box.w * 0.22, box.h * 0.22, 0.05); });
    P.marks('rivet', { color: C.ink, alpha: 0.55, size: 0.18, density: 0.45, region: { ...box, y0: box.y0 + box.h * 0.62 } });
    P.draw(() => { gg.fillStyle = C.ink; gg.font = 'bold 0.3px sans-serif'; gg.save(); gg.scale(1, -1); gg.fillText('逐日號', box.x0 + box.w * 0.1, -(box.y0 + box.h * 0.66)); gg.restore(); });
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 }); };
  const sideOutline = [[-BL / 2, 0], [BL / 2, 0], [BL / 2 + 0.15, BH * 0.55], [BL / 2 - 0.1, BH], [-BL / 2 + 0.1, BH], [-BL / 2, BH * 0.7]];
  for (const s of [-1, 1]) card(sideOutline, sidePaint, 500 + s, { pos: [s * BW / 2, BY, 0], rot: [0, s * Math.PI / 2, 0], name: `side ${s}` });
  const endPaint = (front) => (P) => { const { box } = P; P.gradient(sh(C.white, 0.04), sh(C.white, -0.12), 0.5); P.felt(0.3);
    P.layer((q) => { q.fillRect(box.x0 - 1, box.y0, box.w + 2, box.h * 0.3); }, C.teal, { lip: 1 });
    if (front) { P.parts((q, ink) => { for (const sx of [-0.55, 0.55]) { q.fillStyle = ink(C.ink); D.ell(q, sx, box.y0 + box.h * 0.62, 0.2, 0.15); q.fillStyle = ink(C.lamp); D.ell(q, sx, box.y0 + box.h * 0.62, 0.13, 0.09); } q.fillStyle = ink(C.brick); D.rect(q, -0.3, box.y0 + box.h * 0.4, 0.6, 0.1); }); P.glow((gc) => { for (const sx of [-0.55, 0.55]) { gc.beginPath(); gc.ellipse(sx, box.y0 + box.h * 0.62, 0.12, 0.08, 0, 0, 7); gc.fill(); } }); }
    else P.marks('panel', { color: sh(C.white, -0.35), alpha: 0.5, size: 0.4 });
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 }); };
  card(P2.shape.rect(BW - 0.08, BH * 0.9), endPaint(true), 503, { pos: [0, BY, BL / 2 + 0.02], name: 'nose' });
  card(P2.shape.rect(BW - 0.08, BH * 0.85), endPaint(false), 504, { pos: [0, BY, -BL / 2 + 0.02], name: 'tail' });
  const deckPaint = (P) => { const { box } = P; P.gradient('#6d6668', '#575052', 0.3); P.felt(0.3);
    P.parts((q, ink) => { q.fillStyle = ink(C.cream); D.rect(q, box.x0 + 0.15, box.y0 + 0.2, 0.7, 1.0, 0.06); q.fillStyle = ink(C.brick); D.rect(q, box.x0 + 1.0, box.y0 + 0.3, 0.6, 0.6, 0.06); q.fillStyle = ink(C.mustard); D.rect(q, box.x0 + 0.2, box.y0 + 2.2, 1.3, 0.5, 0.05); q.fillStyle = ink(C.teal); D.ell(q, box.x0 + 1.3, box.y0 + 1.6, 0.24, 0.24); });
    P.marks('rivet', { color: '#2a201a', alpha: 0.5, size: 0.12, density: 0.4 }); };
  card(P2.shape.rect(BW, BL).map(([x, y]) => [x, y - BL / 2]), deckPaint, 505, { pos: [0, TOP, 0], rot: [-Math.PI / 2, 0, 0], back: 'kraft', name: 'deck' });
  const WR = 0.44, WX = 1.24, WZ = [-1.4, 0, 1.4];
  const wheelPts = Array.from({ length: 28 }, (_, i) => { const a = i / 28 * 6.283, r = WR * (i % 2 ? 0.93 : 1); return [Math.cos(a) * r, Math.sin(a) * r]; });
  const wheelPaint = (P) => { P.fill(C.tyre); P.layer((q) => { q.beginPath(); q.ellipse(0, 0, WR * 0.7, WR * 0.7, 0, 0, 7); q.fill(); }, '#6e5654', { lip: 1 });
    P.parts((q, ink) => { q.fillStyle = ink(C.cream); D.ell(q, 0, 0, WR * 0.28, WR * 0.28); q.fillStyle = ink(C.teal, 'print'); for (let s = 0; s < 6; s++) { const a = s / 6 * 6.283; D.rect(q, Math.cos(a) * WR * 0.45 - 0.03, Math.sin(a) * WR * 0.45 - 0.03, 0.06, 0.06); } });
    P.marks('dot', { color: '#2a1a12', alpha: 0.3, size: 0.06, density: 0.5 }); };
  for (const s of [-1, 1]) for (const wz of WZ) {
    const hub = new T.Group(); hub.position.set(s * WX, WR, wz); hub.rotation.y = Math.PI / 2; body.add(hub);
    ROVER.wheels.push(card(wheelPts, wheelPaint, 520 + ROVER.wheels.length, { parent: hub, name: `wheel ${ROVER.wheels.length}` }));
  }
  const rockerPaint = (P) => { P.fill(sh(C.steel, -0.1)); P.layer((q) => { const { box } = P; q.fillRect(box.x0 - 1, box.y0 + box.h * 0.4, box.w + 2, box.h * 0.2); }, C.mustard, { lip: 0.7 }); P.innerShade(C.ink, { alpha: 0.3, blurPx: 4 }); };
  const rocker = P2.fromDrawing((q) => { D.poly(q, [[-1.5, 0.3], [-1.3, 0.3], [0, 0.95], [1.3, 0.3], [1.5, 0.3], [1.5, 0.58], [0.15, 1.15], [-0.15, 1.15], [-1.5, 0.58]]); D.ell(q, -1.4, 0.44, 0.17, 0.17); D.ell(q, 1.4, 0.44, 0.17, 0.17); D.ell(q, 0, 1.0, 0.2, 0.2); }, { w: 3.4, h: 1.3, name: 'rocker' });
  for (const s of [-1, 1]) card(rocker, rockerPaint, 540 + s, { pos: [s * (WX + 0.12), 0, 0], rot: [0, Math.PI / 2, 0], name: `rocker ${s}` });
  const part = (name, pivot, apply) => { ROVER.parts[name] = { pivot, apply, x: 0, v: 0, target: 0 }; apply(pivot, 0); };
  {
    const pv = new T.Group(); pv.position.set(-0.5, TOP + 0.04, 1.3); body.add(pv);
    const mastPts = P2.fromDrawing((q) => { D.rect(q, -0.11, 0, 0.22, 2.0); D.rect(q, -0.55, 1.85, 1.1, 0.62, 0.12); D.rect(q, -0.22, 2.42, 0.44, 0.16); }, { w: 1.2, h: 2.65, name: 'mast' });
    const mast = crossCard(mastPts, { paper: H.paper, seed: 560, thickness: 0.05, edgeWidth: 0.03, pxPerUnit: 80, contact: { amount: 0, height: 0.01 },
      paint: (P) => { P.fill(C.white); P.layer((q) => { q.fillRect(-0.11, 0, 0.22, 1.9); }, C.steel, { lip: 0.6 }); P.layer((q) => { q.fillRect(-0.55, 1.85, 1.1, 0.62); }, C.cream, { lip: 1 });
        P.parts((q, ink) => { q.fillStyle = ink(C.ink); D.ell(q, -0.24, 2.16, 0.17, 0.17); D.ell(q, 0.24, 2.16, 0.17, 0.17); q.fillStyle = ink(C.teal, 'print'); D.ell(q, -0.24, 2.16, 0.09, 0.09); D.ell(q, 0.24, 2.16, 0.09, 0.09); q.fillStyle = ink(C.brick); D.rect(q, -0.22, 2.42, 0.44, 0.16); }); } });
    mast.rotation.y = 0.35; pv.add(mast);
    part('mast', pv, (p, k) => { p.rotation.x = -Math.PI / 2 * (1 - k); });
  }
  for (const s of [-1, 1]) {
    const pv = new T.Group(); pv.position.set(s * BW / 2, TOP + (s > 0 ? 0.24 : 0.3), -0.2); body.add(pv);
    const WL = 2.8, WW = 1.05;
    card(P2.shape.rect(WW, WL).map(([x, y]) => [x + WW / 2, y - WL / 2]).map(([x, y]) => [s > 0 ? x : -x, y]).reverse(),
      (P) => { const { box, g: gg } = P; P.fill(C.navy); P.draw(() => { gg.strokeStyle = P2.rgba('#c9d4e8', 0.55); gg.lineWidth = 0.035; for (let i = 1; i < 3; i++) { const x = box.x0 + box.w * i / 3; gg.beginPath(); gg.moveTo(x, box.y0); gg.lineTo(x, box.y1); gg.stroke(); } for (let j = 1; j < 8; j++) { const y = box.y0 + box.h * j / 8; gg.beginPath(); gg.moveTo(box.x0, y); gg.lineTo(box.x1, y); gg.stroke(); } });
        P.layer((q) => { q.fillRect(box.x0 - 1, box.y0, box.w + 2, 0.1); q.fillRect(box.x0 - 1, box.y1 - 0.1, box.w + 2, 0.1); }, C.foil, { lip: 0.7 }); },
      570 + s, { parent: pv, rot: [-Math.PI / 2, 0, 0], back: (P) => { P.fill(C.foil); P.marks('hatch', { color: sh(C.foil, -0.35), alpha: 0.5, size: 0.06, angle: 0.3 }); }, name: `wing ${s}` });
    part(s > 0 ? 'wingR' : 'wingL', pv, (p, k) => { p.rotation.z = s * (Math.PI - 0.02) * (1 - k) + s * 0.14 * k; });
  }
  {
    const pv = new T.Group(); pv.position.set(0.5, TOP + 0.12, -1.5); body.add(pv);
    const spin = new T.Group(); pv.add(spin);
    const dishPts = P2.fromDrawing((q) => { D.rect(q, -0.09, 0, 0.18, 0.9); q.beginPath(); q.ellipse(0, 1.35, 0.72, 0.55, 0, 0, Math.PI * 2); q.fill(); D.rect(q, -0.04, 1.3, 0.08, 0.62); D.ell(q, 0, 1.92, 0.1, 0.1); }, { w: 1.6, h: 2.1, name: 'hga' });
    const dish = crossCard(dishPts, { paper: H.paper, seed: 580, thickness: 0.05, edgeWidth: 0.03, pxPerUnit: 80, halves: 'back', second: { scale: 0.7 }, contact: { amount: 0, height: 0.01 },
      paint: (P) => { P.fill(C.steel); P.layer((q) => { q.beginPath(); q.ellipse(0, 1.35, 0.66, 0.5, 0, 0, 7); q.fill(); }, C.cream, { lip: 1 }); P.layer((q) => { q.beginPath(); q.ellipse(0, 1.35, 0.36, 0.27, 0, 0, 7); q.fill(); }, C.glass, { lip: 0.7 }); P.draw((q) => { q.fillStyle = C.brick; q.beginPath(); q.ellipse(0, 1.92, 0.1, 0.1, 0, 0, 7); q.fill(); }); } });
    spin.add(dish);
    part('dish', pv, (p, k) => { p.rotation.x = Math.PI / 2 * (1 - k); });
    ROVER.dishSpin = spin;
  }
  ROVER.body = body;
  g.userData.stride = (walked) => { for (const w of ROVER.wheels) w.rotation.z = -walked / WR; };
  return g;
}

// ---- 9. survey sites: a beacon, a sample case, and a flag folded flat that pops up when the rover arrives ----------
function buildSite(S, n) {
  const T = H.THREE, node = new T.Group();
  const opts = H.cardOpts(S.x, S.z);
  const beacon = crossCard(K.beacon()[0], { ...opts, paint: K.beacon()[1] }); beacon.position.set(-2.4, 0, -1.2); node.add(beacon);
  const caseCard = makeCard(P2.shape.rect(1.5, 0.9), { ...opts, paint: (P) => { platePrint(C.mustard, { band: C.teal })(P); P.layer((g) => { g.fillRect(-0.2, 0.55, 0.4, 0.15); }, C.ink, { lip: 0.5 }); } }); caseCard.position.set(2.2, 0, -0.8); caseCard.rotation.y = -0.3; node.add(caseCard);
  const pv = new T.Group(); pv.position.set(0.3, 0.03, -2.2); node.add(pv);
  const flagPts = P2.fromDrawing((g) => { D.rect(g, -0.09, 0, 0.18, 3.6); D.poly(g, [[0.05, 3.55], [2.1, 3.15], [0.05, 2.5]]); D.ell(g, 0, 3.7, 0.16, 0.16); }, { w: 2.3, h: 3.9, name: 'flag' });
  const flag = makeCard(flagPts, { ...opts, paint: (P) => { const { g } = P; P.fill(C.steel); P.layer((q) => { q.beginPath(); q.moveTo(0.05, 3.55); q.lineTo(2.1, 3.15); q.lineTo(0.05, 2.5); q.fill(); }, [C.teal, C.brick, C.mustard, C.dusk][n], { lip: 1 });
    P.draw(() => { g.fillStyle = C.cream; g.font = 'bold 0.42px sans-serif'; g.save(); g.scale(1, -1); g.fillText(String(n + 1), 0.35, -2.9); g.restore(); }); P.innerShade(C.ink, { alpha: 0.3, blurPx: 5 }); }, back: 'mirror' });
  pv.add(flag);
  S.flag = { pv, x: 0, v: 0, target: 0 }; pv.rotation.x = Math.PI / 2 - 0.03;
  S.got = false;
  H.glowing(node);
  popup(null, null, { node, height: 3.9, x: S.x, z: S.z, yaw: 0 });
  mark(S.x, S.z, 4.2);
}

// ---- 10. build ------------------------------------------------------------------------------------------------------
const params = new URLSearchParams(location.search);
let roverHandle = null;
if (flags.TEST) {
  popup(...K.boulder(), { x: 0, z: -3 }); popup(...astronaut(), { x: 3, z: -4 });
  const node = buildRover(); roverHandle = popup(null, null, { node, height: 2.2, x: 7, z: -4 });
} else {
  buildDome(); buildPod();
  SITES.forEach(buildSite);
  mark(POD.x, POD.z, POD.s / 2 + POD.ht + 0.5);
  { const node = buildRover(); roverHandle = popup(null, null, { node, height: 2.0, x: POD.x, z: POD.z, yaw: 0, sight: false }); H.setHero(roverHandle, { stride: node.userData.stride, steps: false }); }
  // astronauts outside
  for (const [x, z, suit, trim] of [[-1.5, 0.5, C.white, C.teal], [-17, 1.5, '#f2e4d6', C.mustard], [20, -16, C.white, C.dusk], [-26, 8, C.white, C.brick]]) { const h = popup(...astronaut(suit, trim), { x, z }); LIFE.walkers.push(h); mark(x, z, 1); }
  // mesas along the far edge, dunes and outcrops
  for (const [mx, mz, w, hh] of [[-40, -56, 22, 9], [-6, -60, 26, 11], [30, -55, 22, 8.5], [56, -46, 18, 7], [-62, -44, 18, 7]]) {
    H.stack(mx, mz, [0, 1, 2, 3].map((k) => ({ pts: P2.roughen(mesaPts(w * (1 - k * 0.12), hh * (1 - k * 0.2)), rnd), d: k * 1.4, dx: (k - 1.5) * 1.2,
      paint: (P) => { const { box } = P, col = sh('#a85440', -0.12 + k * 0.1); P.gradient(sh(col, 0.08), sh(col, -0.1), 0.4); P.felt(0.5); P.layer((g) => { for (let s = 1; s < 4; s++) g.fillRect(box.x0 - 1, box.y0 + box.h * s * 0.22, box.w + 2, box.h * 0.05); }, sh(col, -0.15), { lip: 0.6 }); P.layer((g) => { g.fillRect(box.x0 - 1, box.y1 - box.h * 0.1, box.w + 2, box.h * 0.12); }, P2.mix(col, C.sand, 0.45), { lip: 1 }); P.innerShade(sh(col, -0.6), { alpha: 0.35, blurPx: 10 }); } })), { solid: 2, yaw: 0 });
    mark(mx, mz + 2, w * 0.5);
  }
  for (const [x, z, w, hh] of [[-34, -6, 7, 1.9], [36, -20, 6.5, 1.7], [-38, -30, 8, 2.2], [24, -32, 7, 2.0], [-12, -38, 6, 1.6], [12, 16, 6, 1.6]]) { if (free(x, z)) { dune(x, z, w, hh); dune(x + 0.9, z + 1.2, w * 0.75, hh * 0.7, '#d69e84'); mark(x, z, w * 0.55); } }
  for (const [x, z, n, s] of [[-12, 12, 4, 1], [37, -2, 3, 1.1], [-36, -40, 4, 1.2], [14, -42, 3, 1]]) { if (free(x, z)) { outcrop(x, z, n, s); mark(x, z, 3.5); } }
  // fill: rock groups where the noise is rocky, clearings elsewhere
  rnd = P2.rng(202);
  const ph = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
  const rocky = (x, z) => 0.5 + 0.28 * Math.sin(x * 0.13 + ph[0]) * Math.sin(z * 0.16 + ph[1]) + 0.18 * Math.sin(x * 0.22 + z * 0.17 + ph[2]);
  const placed = [];
  const KINDS = ['boulder', 'boulder', 'pebbles', 'spire', 'crate', 'beacon', 'pebbles', 'vent', 'cracker', 'astronaut'];
  const CAP = { crate: 9, beacon: 7, vent: 5, astronaut: 4, spire: 14, cracker: 4 }, used = {};
  const kindsFor = (n) => { const out = []; let guard = 0; while (out.length < n && guard++ < 60) { const k = KINDS[Math.floor(rnd() * KINDS.length)]; if ((out.includes(k) && k !== 'boulder' && k !== 'pebbles') || (used[k] || 0) >= (CAP[k] ?? 99)) continue; out.push(k); used[k] = (used[k] || 0) + 1; } return out; };
  const fill = (see, step) => { for (let gz = -66; gz <= 32; gz += step) for (let gx = -78; gx <= 78; gx += step) {
    rnd = P2.rng((Math.imul(Math.round(gx * 10), 73856093) ^ Math.imul(Math.round(gz * 10), 19349663)) >>> 0);
    const x = gx + (rnd() - 0.5) * step * 0.75, z = gz + (rnd() - 0.5) * step * 0.75, l = rocky(x, z);
    if (!see(x, z, 0.12, 3) || !free(x, z, 1.2) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 3.5)) continue;
    if (l < 0.4) { if (rnd() < 0.75) { placed.push([x, z]); group(x, z, rnd() < 0.5 ? ['boulder', 'pebbles'] : ['spire', 'boulder', 'pebbles'], 0.8); } continue; }
    placed.push([x, z]);
    if (l > 0.8 && rnd() < 0.5) outcrop(x, z, 3, 0.9);
    else group(x, z, kindsFor(3 + Math.floor(rnd() * 3)), 0.95);
  } };
  fill(H.inFrame, 3.3);
  fill((x, z, m, y) => H.inReach(x, z, 0.02, y) && !H.inFrame(x, z, m, y), 3.6);
  for (let gz = -62; gz <= 30; gz += 2.3) for (let gx = -76; gx <= 76; gx += 2.3) {
    rnd = P2.rng((Math.imul(Math.round(gx * 10), 83492791) ^ Math.imul(Math.round(gz * 10), 19349663)) >>> 0);
    const x = gx + (rnd() - 0.5) * 1.8, z = gz + (rnd() - 0.5) * 1.8;
    if (!H.inReach(x, z, 0.05, 1) || rocky(x, z) < 0.36 || !free(x, z, 0.5) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 2.2)) continue;
    placed.push([x, z]);
    popup(...(rnd() < 0.6 ? K.pebbles() : K.boulder()), { x, z, scale: 0.55 + rnd() * 0.3 });
  }
  rnd = P2.rng(303);
  for (const [sx, dz, s] of [[-0.95, 5, 2.4], [-0.35, 7, 1.7], [0.5, 6.5, 2.0], [1.05, 4.5, 2.6]]) {
    const p = H.groundAt(sx, -1); if (!p) continue;
    popup(...K.boulder(), { x: p.x, z: p.z + dz, scale: s, cross: 'half' });
  }
}

// ---- 11. a living world ---------------------------------------------------------------------------------------------
let life = null;
if (!flags.TEST) {
  life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 23, wind: [0.9, 0.42] });
  life.motes({ count: 70, colors: ['#e9c3b0', '#c98a72', '#f2dccb'], size: [0.05, 0.09], speed: [0.35, 0.8], height: [0.2, 2.2] });
  life.puffs({ at: LIFE.vents, perEmitter: 3, life: 5, rise: 0.4, size: [0.25, 0.5], colors: ['#f3e6d8', '#eadcd0'], cut: 'curl' });
  life.cloudShadows({ count: 3, color: '#3a1a40', alpha: 0.1, speed: 0.4 });
  LIFE.dust = life.bursts({ capacity: 120, cut: 'confetti', colors: ['#e9c3b0', C.mustard, C.cream, '#c98a72'], size: [0.12, 0.2] });
  for (const h of LIFE.walkers) life.critter(h.group, { behaviour: 'graze', roam: 0.7, speed: 0.35, solid: 0 });
  life.setNight(0.35);
  life.reset(H.target);
  H.onStep((t, dt) => life.update(dt, H.target));
  H.onRestart(() => life.reset(H.target));
}

// ---- 12. the choreography: pod petals, rover parts, the dome shell, the sites ---------------------------------------
const spring = (s, dt, k = 170, c = 13) => { const n = Math.max(1, Math.ceil(dt * 240)), h = dt / n; for (let i = 0; i < n; i++) { s.v += (k * (s.target - s.x) - c * s.v) * h; s.x += s.v * h; } };
const GAME = { deployed: false, deployAt: null, ready: false, domeOpen: false, domeAt: 0, found: 0, autoDome: false };
const PART_ORDER = ['mast', 'wingL', 'wingR', 'dish'];
function deploy() { if (GAME.deployed || flags.TEST) return; GAME.deployed = true; GAME.deployAt = null; ui(); }
function setDome(open) { GAME.domeOpen = open; GAME.domeAt = null; ui(); }
function step(t, dt) {
  // the pod: petals open in turn, then the rover's parts pop up
  if (GAME.deployed && GAME.deployAt === null) { GAME.deployAt = t; H.recordFlap({ size: 0.7, up: true }); }
  PETALS.forEach((p, i) => {
    if (GAME.deployed && t >= GAME.deployAt + i * 0.12) p.target = 1;
    if (!GAME.deployed) p.target = 0;
    spring(p, dt, 120, 11);
    if (p.x > 1.02) { p.x = 1.02; p.v = -Math.abs(p.v) * 0.3; }
    p.pv.rotation.x = -p.closed + (p.closed + p.open) * Math.max(-0.02, p.x);
  });
  const podOpen = PETALS.length ? PETALS.every((p) => p.x > 0.85) : true;
  PART_ORDER.forEach((n, i) => {
    const p = ROVER.parts[n]; if (!p) return;
    if (GAME.deployed && podOpen) { p.armed ??= t + 0.15 + i * 0.12; if (t >= p.armed) p.target = 1; } else { p.armed = undefined; p.target = flags.TEST ? 1 : 0; }
    spring(p, dt);
    p.apply(p.pivot, Math.max(-0.05, Math.min(1.15, p.x)));
  });
  if (!GAME.ready && GAME.deployed && ROVER.parts.dish && ROVER.parts.dish.x > 0.9) { GAME.ready = true; ui(); }
  if (ROVER.dishSpin) ROVER.dishSpin.rotation.y = GAME.ready ? Math.sin(t * 0.6) * 0.6 : 0;
  // the dome's front shell: outermost first when opening, innermost first when closing
  if (GAME.domeAt === null) GAME.domeAt = t;
  SHELL.slices.forEach((s) => {
    const order = GAME.domeOpen ? 5 - s.i : s.i - 3;
    if (t >= GAME.domeAt + order * 0.24) { const want = GAME.domeOpen ? 1 : 0; if (s.target !== want) { s.target = want; H.recordFlap({ size: 0.9, up: !want }); } }
    spring(s, dt, 70, 9);
    if (s.x > 1.015) { s.x = 1.015; s.v = -Math.abs(s.v) * 0.3; }
    s.pv.rotation.x = s.flat * Math.max(0, s.x);
  });
  // the crew bob a little while they work
  CREW.forEach((m, i) => { m.rotation.z = Math.sin(t * (1.1 + i * 0.17) + i) * 0.03; });
  // the rover: arriving at the dome opens it; arriving at a site pops its flag
  if (roverHandle && GAME.ready) {
    const p = roverHandle.group.position;
    if (!GAME.autoDome && !GAME.domeOpen && Math.hypot(p.x - DOME.x, p.z - DOME.z) < DOME.r + 7 && p.z > DOME.z) { GAME.autoDome = true; setDome(true); }
    SITES.forEach((S) => {
      if (!S.got && Math.hypot(p.x - S.x, p.z - S.z) < 4.2) {
        S.got = true; GAME.found++; S.flag.target = 1; H.recordFlap({ size: 0.5, up: true });
        LIFE.dust?.spawn([S.x, 1.2, S.z], { count: 26, speed: [1.4, 2.6], upBoost: 1.4 });
        ui(`採到樣本：${S.name}`);
        if (GAME.found === SITES.length) { setDome(true); ui('四個樣本全部到手！任務完成 🎉'); }
      }
    });
  }
  SITES.forEach((S) => { if (!S.flag) return; spring(S.flag, dt, 150, 11); S.flag.pv.rotation.x = (Math.PI / 2 - 0.03) * (1 - Math.min(1.12, S.flag.x)); });
}
function reset() {
  GAME.deployed = !!flags.DEPLOYED || flags.TEST; GAME.deployAt = GAME.deployed ? -9 : null; GAME.ready = GAME.deployed; GAME.domeOpen = !!flags.OPEN; GAME.domeAt = -9; GAME.found = 0; GAME.autoDome = false;
  for (const p of PETALS) { p.x = GAME.deployed ? 1 : 0; p.v = 0; p.target = p.x; }
  for (const p of Object.values(ROVER.parts)) { p.x = GAME.deployed ? 1 : 0; p.v = 0; p.target = p.x; p.armed = undefined; }
  for (const s of SHELL.slices) { s.x = GAME.domeOpen ? 1 : 0; s.v = 0; s.target = s.x; }
  for (const S of SITES) { S.got = false; if (S.flag) { S.flag.x = 0; S.flag.v = 0; S.flag.target = 0; } }
  ui();
}
flags.DEPLOYED = params.has('deployed'); flags.OPEN = params.has('open');
H.onStep(step);
H.onRestart(reset);

// ---- 13. controls and the little panel ------------------------------------------------------------------------------
const $ = (id) => document.getElementById(id);
let toastT = null;
function ui(msg) {
  const b1 = $('deploy'), b2 = $('dome'), cnt = $('count'), dots = $('dots'), hint = $('hint');
  if (b1) { b1.hidden = GAME.deployed; }
  if (b2) b2.textContent = GAME.domeOpen ? '闔上穹頂' : '剖開穹頂';
  if (cnt) cnt.textContent = `${GAME.found} / ${SITES.length}`;
  if (dots) dots.innerHTML = SITES.map((S, i) => `<span class="dot${S.got ? ' on' : ''}" title="${S.name}">${i + 1}</span>`).join('');
  if (hint) hint.textContent = !GAME.deployed ? '按「彈出探測車」或空白鍵：著陸艙打開、探測車展開' : !GAME.ready ? '探測車展開中…' : (matchMedia('(pointer: coarse)').matches ? '用左下搖桿駕駛 · 開到黃色虛線圈採樣' : 'WASD／方向鍵駕駛 · 開到黃色虛線圈採樣 · E：剖開／闔上穹頂');
  const toast = $('toast');
  if (msg && toast) { toast.textContent = msg; toast.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('show'), 2600); }
}
const stop = (el) => { el?.addEventListener('pointerdown', (e) => e.stopPropagation()); };
$('deploy')?.addEventListener('click', (e) => { e.stopPropagation(); deploy(); e.currentTarget.blur(); });
$('dome')?.addEventListener('click', (e) => { e.stopPropagation(); setDome(!GAME.domeOpen); e.currentTarget.blur(); });
stop($('deploy')); stop($('dome'));
// the rover only drives once it has unfolded: hold the movement keys back until then
const MOVE = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); if (!GAME.deployed) deploy(); return; }
  if (e.code === 'KeyE') { setDome(!GAME.domeOpen); return; }
  if (MOVE.has(e.code) && !GAME.ready) { e.stopImmediatePropagation(); e.preventDefault(); }
}, { capture: true });
// an on-screen stick for touch screens
{
  const pad = $('stick'), knob = $('knob');
  if (pad && knob) {
    let id = null;
    const move = (e) => { const r = pad.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let dx = e.clientX - cx, dy = e.clientY - cy; const l = Math.hypot(dx, dy), m = r.width * 0.36; if (l > m) { dx *= m / l; dy *= m / l; } knob.style.transform = `translate(${dx}px, ${dy}px)`; if (GAME.ready && l > 6) window.__papercraft?.steer(dx, dy); else window.__papercraft?.steer(null); };
    pad.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); id = e.pointerId; pad.setPointerCapture(id); move(e); });
    pad.addEventListener('pointermove', (e) => { if (e.pointerId === id) move(e); });
    const end = (e) => { if (e.pointerId !== id) return; id = null; knob.style.transform = ''; window.__papercraft?.steer(null); };
    pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end);
  }
}
H.cue(0.25, () => H.setOpen(true));
if (params.has('deploy')) H.cue(3.4, deploy);
window.__mars = { deploy, setDome, game: GAME, sites: SITES, rover: () => roverHandle?.group.position };

H.start();
reset();
