// 森林神龕 · forest shrine, a pop-up papercraft diorama. One world, four concept directions (?concept=moss|maple|lantern|snow).
//
// PAPER SPEC
// BRIEF    a forest shrine (no mood board: "free hand"); a small Shinto-style hall in a deep wood, approached on a stone
//          path through a row of vermilion gates; guardian dogs, stone lanterns, a sacred tree bound with a rope
// SUBJECT  the hall and its sacred tree at the end of a torii-lined path; the eye goes to the vermilion gates first
// STOCK    smooth cardstock, quiet fibre; kraft backs
// PALETTE  per concept (CONCEPTS below): moss ground + vermilion accent + cream; maple amber; night; snow
// LIGHT    harness key from upper left, ~50 deg up; concept moods: day / golden / night / cool day
// LENS     fov ~28, pitch 48, sharp band on the courtyard and gates, big blurred cedars over the bottom edge
// GROUND   moss sheet with washes, a flagstone path (leading line, bends twice), a raked gravel courtyard
// LAYOUT   path bottom right -> torii row -> courtyard -> hall (upper left third); sacred tree behind-left; woods round
// LIFE     moss: mist, pollen, birds, deer, butterflies | maple: falling leaves | lantern: fireflies, mist | snow: flakes
// TYPES    torii, lanterns, komainu, stele, jizo, ema rack: cards; hall: box fold + ridge cards; trees: slotted crosses;
//          moss bushes: layered cards; path, gravel: printed page
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { boxFold, layeredCard, clusterLayout } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness, MOODS } from './harness.js';

const Q = new URLSearchParams(location.search);
const CONCEPT = Q.get('concept') || 'lantern';
const BASE = {
  ink: '#2e2117', cream: '#f1e6cc', verm: '#cf4a2c', vermD: '#9c3020', black: '#2f2a26', wood: '#8a5a36', woodD: '#5e3a22',
  stone: '#aaa491', stoneD: '#7f7a68', gold: '#e0b14a', rope: '#e9d9a8', pane: '#ffd27a', red: '#c13c2c',
};
const CONCEPTS = {
  moss: { mood: null, ground: '#a3b394', washes: ['#97ab88', '#adb998', '#9fb08c', '#b6bea0'], gravel: '#e2dcc4', path: '#d8d0b8',
    broad: ['#5d7f45', '#6d8a3f', '#53774c'], broadAcc: [['#a8c25a', '#e9dfb0'], ['#c4c76a', '#3f5e34'], ['#9bbd5e', '#f0e2b8']],
    cedar: '#46694a', moss: '#7f9a4e', mossB: '#6a8a50', flower: '#7f93cf', flowerB: '#b391c9', fern: '#5f8c4a', mix: { broad: 0.45, cedar: 0.55 }, snow: false },
  maple: { mood: 'golden', ground: '#cdbf98', washes: ['#c6b48a', '#d6c8a2', '#c9b88e', '#bfae84'], gravel: '#eadfc4', path: '#e2d4b4',
    broad: ['#d8692e', '#c64a2b', '#e3963a'], broadAcc: [['#f0b648', '#8e2f22'], ['#e98a3a', '#6b7a3a'], ['#c9472a', '#f3d27a']],
    cedar: '#4e6b45', moss: '#a39a4e', mossB: '#b57a3a', flower: '#e9c24a', flowerB: '#c8452d', fern: '#9a8a3e', mix: { broad: 0.65, cedar: 0.35 }, snow: false, maple: true },
  lantern: { mood: 'night', ground: '#9eaa88', washes: ['#94a27e', '#a8b18c', '#9aa682', '#b0b592'], gravel: '#ddd6c0', path: '#d2cab2',
    broad: ['#3f6e58', '#4f7a4e', '#36664f'], broadAcc: [['#7fb08a', '#e7d9a8'], ['#94b36a', '#2f5444'], ['#6aa08a', '#f0dfb0']],
    cedar: '#355e4c', moss: '#5f8a5a', mossB: '#4f7a62', flower: '#8a7fd0', flowerB: '#d07fb0', fern: '#4f8a64', mix: { broad: 0.45, cedar: 0.55 }, snow: false, lanterns: true },
  snow: { mood: 'snow', ground: '#e4e6e4', washes: ['#dfe2e2', '#e9eae6', '#d8dcde', '#eceae4'], gravel: '#f2f0ea', path: '#c9c6bc',
    broad: ['#6f7a6a', '#7d8470', '#68756a'], broadAcc: [['#f4f2ec', '#c13c2c'], ['#eef0ee', '#4f6a52'], ['#f6f4ee', '#b5402e']],
    cedar: '#3e5a4c', moss: '#8a9a86', mossB: '#7a8c7e', flower: '#c8402e', flowerB: '#f4f0e8', fern: '#5f7a64', mix: { broad: 0.3, cedar: 0.7 }, snow: true },
};
const K0 = CONCEPTS[CONCEPT] || CONCEPTS.moss;
const C = { ...BASE, ...K0 };
const SNOW = '#f6f5f0';

// the leading line: a flagstone path from the bottom right up to the hall, bending twice in frame
const pathX = (z) => 1.5 + (z + 18) * 0.42 + Math.sin(z * 0.16 + 0.8) * 2.6 + Math.sin(z * 0.27) * 1.2;
const HALL = { x: -6.5, z: -25.5, yaw: 0.12 };
const YARD = { x: -4.5, z: -19.5, rx: 9.5, rz: 5.6 };
const H = createHarness({
  moods: { ...MOODS, snow: { key: '#fff3e6', ki: 3.0, fill: '#c4d0ea', fi: 1.05, sky: '#eef2fa', skyG: '#98a2b6', si: 0.6, leak: '#4a5a86', post: { exposure: 1.0, tint: [0.96, 0.99, 1.05], saturation: 0.92, haze: '#dde4ee', shadowTint: '#34446e' } } },
  ground: C.ground, stock: C.snow ? '#eef1f4' : '#f7f0e2', mood: C.mood,
  view: { pitch: 48, dist: 60, target: [-3, 1.5, -17] }, bounds: { x0: -64, x1: 64, z0: -66, z1: 38 },
  focus: [-4.5, 2, -20], subject: [-5, -20],
});
const { flags } = H;
const popup = (pts, paint, o = {}) => H.popup(pts, paint, o);

// ---- the printed ground ---------------------------------------------------------------------------------------------
const yardPts = (k) => Array.from({ length: 48 }, (_, i) => { const a = i / 48 * Math.PI * 2, w = 1 + 0.05 * Math.sin(a * 3 + 1) + 0.04 * Math.sin(a * 5 + 2); return [YARD.x + Math.cos(a) * YARD.rx * k * w, YARD.z + Math.sin(a) * YARD.rz * k * w]; });
const inYard = (x, z, k = 1) => ((x - YARD.x) / (YARD.rx * k)) ** 2 + ((z - YARD.z) / (YARD.rz * k)) ** 2 < 1;
H.printGround(({ g, ppu, X, Z, rnd, washes, torn, band, ribbon, drifts }) => {
  washes(C.washes);
  // moss patches: darker torn islands
  for (let k = 0; k < 26; k++) {
    const cx = -60 + rnd() * 120, cz = -60 + rnd() * 94, r0 = 2 + rnd() * 5;
    const pts = Array.from({ length: 22 }, (_, i) => { const a = i / 22 * 6.283; const rr = r0 * (0.75 + 0.35 * Math.sin(a * 3 + k) + 0.1 * rnd()); return [cx + Math.cos(a) * rr * 1.4, cz + Math.sin(a) * rr]; });
    torn(pts, P2.rgba(P2.shade(C.washes[k % 4], C.snow ? 0.04 : -0.1), 0.55), 'rgba(0,0,0,0)');
  }
  // the courtyard: pale gravel, raked lines
  torn(yardPts(1.06), P2.rgba(P2.shade(C.gravel, -0.12), 0.6));
  torn(yardPts(1.0), C.gravel);
  g.strokeStyle = P2.rgba(P2.shade(C.gravel, -0.22), 0.5); g.lineWidth = 0.12 * ppu;
  for (let k = 0.18; k < 0.95; k += 0.11) { g.beginPath(); yardPts(k).forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.closePath(); g.stroke(); }
  for (let k = 0; k < 900; k++) { const a = rnd() * 6.283, rr = Math.sqrt(rnd()), x = YARD.x + Math.cos(a) * YARD.rx * rr, z = YARD.z + Math.sin(a) * YARD.rz * rr;
    g.fillStyle = rnd() < 0.5 ? P2.rgba(P2.shade(C.gravel, -0.3), 0.5) : P2.rgba('#fffaf0', 0.6); g.beginPath(); g.arc(X(x), Z(z), (0.05 + rnd() * 0.06) * ppu, 0, 7); g.fill(); }
  // the path: a soft earth strip with flagstones laid along it
  torn(band(pathX, (z) => 1.9 + Math.sin(z * 0.4) * 0.15, -70, YARD.z + 2), P2.rgba(P2.shade(C.ground, -0.12), 0.6), 'rgba(0,0,0,0)');
  for (let z = YARD.z + 3; z < 40; z += 1.35) {
    const x = pathX(z) + (rnd() - 0.5) * 0.3, w = 1.25 + rnd() * 0.35, d = 0.5 + rnd() * 0.12, a = Math.atan(0.42) * 0.6 + (rnd() - 0.5) * 0.15;
    const ca = Math.cos(a), sa = Math.sin(a);
    const pts = Array.from({ length: 14 }, (_, i) => { const t = i / 14 * 6.283, rr = 1 + (rnd() - 0.5) * 0.12; const u = Math.cos(t) * w * rr, v = Math.sin(t) * d * rr; return [x + u * ca - v * sa, z + u * sa + v * ca]; });
    torn(pts.map(([px, pz]) => [px + 0.08, pz + 0.1]), P2.rgba(P2.shade(C.path, -0.45), 0.4), 'rgba(0,0,0,0)');
    torn(pts, P2.shade(C.path, (rnd() - 0.5) * 0.12));
  }
  // a stone approach across the courtyard to the hall
  for (let z = YARD.z + 2.5; z > HALL.z + 3; z -= 1.3) {
    const t = (z - (YARD.z + 2.5)) / (HALL.z + 3 - (YARD.z + 2.5)), x = pathX(YARD.z + 2.5) * (1 - t) + HALL.x * t;
    torn([[x - 1.5, z - 0.55], [x + 1.5, z - 0.55], [x + 1.5, z + 0.55], [x - 1.5, z + 0.55]], P2.shade(C.path, -0.04 + (rnd() - 0.5) * 0.1));
  }
  drifts((x, y) => {
    if (C.snow) { g.fillStyle = P2.rgba(rnd() < 0.5 ? '#ffffff' : '#c9d0d6', 0.6); g.beginPath(); g.ellipse(x, y, 3 + rnd() * 3, 1.5 + rnd(), 0, 0, 7); g.fill(); return; }
    if (rnd() < 0.7) { g.strokeStyle = P2.rgba(rnd() < 0.5 ? P2.shade(C.moss, -0.25) : P2.shade(C.moss, 0.1), 0.7); g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 5 - rnd() * 5); g.stroke(); }
    else if (C.maple) { g.fillStyle = P2.rgba(rnd() < 0.5 ? '#d9652e' : '#e9a23a', 0.85); for (let q = 0; q < 5; q++) { const t = q / 5 * 6.283; g.beginPath(); g.ellipse(x + Math.cos(t) * 2.2, y + Math.sin(t) * 2.2, 2, 0.9, t, 0, 7); g.fill(); } }
    else { g.fillStyle = rnd() < 0.5 ? C.cream : C.flower; for (let q = 0; q < 5; q++) { const t = q / 5 * 6.283; g.beginPath(); g.arc(x + Math.cos(t) * 2, y + Math.sin(t) * 2, 1.5, 0, 7); g.fill(); } }
  });
});

// ---- pieces ---------------------------------------------------------------------------------------------------------
let rnd = P2.rng(101);
const D = P2.draw2, between = (a, b) => a + rnd() * (b - a);
const mound = (w, h, lobes = 7, depth = 0.18) => P2.shape.mound(rnd, { w, h, lobes, depth });
const snowCap = (P, frac = 0.22, lobes = 7) => {    // a scalloped snow layer over the top of any piece
  if (!C.snow) return;
  const { box, pts, r } = P, y0 = box.y1 - box.h * frac;
  P.layer((g) => { g.save(); g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
    g.fillStyle = SNOW; g.beginPath(); g.moveTo(box.x0 - 1, box.y1 + 1); g.lineTo(box.x1 + 1, box.y1 + 1);
    for (let i = 0; i <= lobes * 4; i++) { const t = i / (lobes * 4), x = box.x1 - t * box.w, y = y0 + Math.sin(t * lobes * Math.PI * 2 + r()) * box.h * 0.025 - Math.abs(Math.sin(t * lobes * Math.PI)) * box.h * 0.04; g.lineTo(x, y); }
    g.closePath(); g.fill(); g.restore(); }, SNOW, { lip: 0.8 });
};

// broadleaf crown (camphor, oak; maple in the maple concept: star-shaped leaves)
function paintBroad(leaf, [a1, a2], { star = false } = {}) {
  return (P) => {
    const { box, r, pts } = P, cx = (box.x0 + box.x1) / 2, cy0 = box.y0 + box.h * 0.28, rx = box.w / 2, ry = (box.y1 - cy0) / 2, cy = cy0 + ry;
    const st = P2.spanAt(pts, box.y0 + box.h * 0.03), T = Math.min(st ? (st[1] - st[0]) * 1.06 : box.w * 0.15, box.w * 0.16);
    P.gradient(P2.shade(leaf, 0.12), P2.shade(leaf, -0.12), 0.6); P.felt(0.8);
    const tips = [], sy = cy0 + ry * 0.3;
    P.layer((g) => {
      P2.fillLimb(g, cx, box.y0 - 0.1, cx, (box.y0 + sy) / 2, cx, sy, T, T * 0.5);
      for (let i = 0; i < 6; i++) { const a = (i / 5 - 0.5) * 2.2 + (r() - 0.5) * 0.25, ex = cx + Math.sin(a) * rx * 0.75, ey = sy + Math.cos(a) * (cy + ry * 0.6 - sy) * 0.8;
        const mx = cx + (ex - cx) * 0.3, my = sy + (ey - sy) * 0.7; P2.fillLimb(g, cx, sy, mx, my, ex, ey, T * 0.36, T * 0.1); tips.push([ex, ey, Math.atan2(ey - my, ex - mx)]); }
    }, C.woodD, { lip: 0.8 });
    const Lb = box.w * (star ? 0.13 : 0.145), placed = tips.map(([x, y, a]) => ({ x, y, a, L: Lb }));
    for (let guard = 0; placed.length < 22 && guard < 900; guard++) {
      const ang = r() * 6.283, rr = Math.sqrt(r()) * 0.86, x = cx + Math.cos(ang) * rx * rr, y = cy + Math.sin(ang) * ry * rr;
      if (Math.abs(x - cx) < T * 0.7 && y < sy + ry * 0.15) continue;
      if (placed.some((q) => Math.hypot(q.x - x, q.y - y) < Lb * 0.95)) continue;
      placed.push({ x, y, a: Math.atan2(y - sy, x - cx) + (r() - 0.5) * 1.3, L: Lb * (0.85 + r() * 0.3) });
    }
    const tones = [a1, a2, P2.shade(leaf, -0.28)], tone = (i) => tones[i % 10 < 6 ? 0 : i % 10 < 9 ? 1 : 2];
    P.layer((g) => placed.forEach((q, i) => {
      g.fillStyle = tone(i);
      if (star) { for (let k = -2; k <= 2; k++) P2.fillLeaf(g, q.x, q.y, q.L * (k === 0 ? 0.62 : 0.5), q.a + k * 0.55, 0.36); }
      else P2.fillLeaf(g, q.x - Math.cos(q.a) * q.L * 0.5, q.y - Math.sin(q.a) * q.L * 0.5, q.L, q.a);
    }), a1, { lip: 0.7, depth: 0.8 });
    P.innerShade(P2.shade(leaf, -0.6), { alpha: 0.35, blurPx: 10 });
    snowCap(P, 0.3, 5);
  };
}
const crownOutline = (w, h) => {           // a lobed crown on a short trunk: one cut
  const r = rnd;
  return P2.roughen(P2.shape.radial(r, { cx: 0, cy: h * 0.6, rx: w / 2, ry: h * 0.42, lobes: 7 + Math.floor(r() * 3), depth: 0.12, stalk: { w: w * 0.13, base: 0 } }), r);
};
// the cedar (sugi): tall tiers laid from the bottom up, needle dashes inside each
const cedarOutline = (w, h) => { const p = [[w * 0.07, 0]]; const n = 6; for (let i = 0; i < n; i++) { const y0 = h * 0.12 + (h * 0.86) * i / n, y1 = h * 0.12 + (h * 0.86) * (i + 1) / n, wi = (w / 2) * (1 - i / n * 0.8); p.push([wi, y0], [wi * 0.55, y1 - (y1 - y0) * 0.15]); } p.push([0, h]); for (let i = n - 1; i >= 0; i--) { const y0 = h * 0.12 + (h * 0.86) * i / n, y1 = h * 0.12 + (h * 0.86) * (i + 1) / n, wi = (w / 2) * (1 - i / n * 0.8); p.push([-wi * 0.55, y1 - (y1 - y0) * 0.15], [-wi, y0]); } p.push([-w * 0.07, 0]); return P2.roughen(p, rnd, { amp: 0.04 }); };
function paintCedar(leaf) {
  return (P) => {
    const { box, r } = P, n = 6;
    P.fill(P2.shade(leaf, -0.2));
    P.layer([[-box.w * 0.07, box.y0 - 0.1], [box.w * 0.07, box.y0 - 0.1], [box.w * 0.05, box.h * 0.4], [-box.w * 0.05, box.h * 0.4]], C.woodD, { lip: 0.6 });
    for (let i = 0; i < n; i++) {
      const y0 = box.h * 0.12 + box.h * 0.86 * i / n, y1 = box.h * 0.12 + box.h * 0.86 * (i + 1) / n + box.h * 0.04, wi = (box.w / 2) * (1 - i / n * 0.8);
      const tier = []; for (let k = 0; k <= 12; k++) { const t = k / 12; tier.push([-wi + t * 2 * wi, y0 - Math.abs(Math.sin(t * Math.PI * 4)) * box.h * 0.02]); }
      tier.push([wi * 0.5, y1], [-wi * 0.5, y1]);
      const col = P2.shade(leaf, -0.08 + (i % 2) * 0.1 + i * 0.02);
      P.layer(tier, col, { lip: 0.9, shadow: 1 });
      P.draw((g) => { g.lineCap = 'round'; for (let k = 0; k < 9; k++) { const x = (r() - 0.5) * wi * 1.4, y = y0 + (y1 - y0) * (0.2 + r() * 0.55); g.strokeStyle = P2.rgba(k % 3 ? P2.shade(col, -0.35) : P2.shade(col, 0.35), 0.6); g.lineWidth = box.w * 0.025; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (x > 0 ? 1 : -1) * box.w * 0.06, y - box.h * 0.02); g.stroke(); } });
      if (C.snow) P.layer(tier.slice(0, 13).concat([[wi * 0.8, y0 + (y1 - y0) * 0.3], [-wi * 0.8, y0 + (y1 - y0) * 0.3]]).map(([x, y], k) => k < 13 ? [x * 0.92, y + (y1 - y0) * 0.45] : [x * 0.75, y + (y1 - y0) * 0.38]), SNOW, { lip: 0.6 });
    }
    P.innerShade(P2.shade(leaf, -0.6), { alpha: 0.3, blurPx: 8 });
  };
}
// the sacred tree (shinboku): a huge camphor with a straw rope and paper streamers round its trunk
function sacredTree() {
  const h = 17, w = 15;
  const pts = P2.roughen(P2.shape.radial(rnd, { cx: 0, cy: h * 0.64, rx: w / 2, ry: h * 0.36, lobes: 9, depth: 0.1, stalk: { w: w * 0.2, base: 0 } }), rnd);
  const crown = paintBroad(C.broad[0], C.broadAcc[0]);
  const paint = (P) => {
    crown(P);
    const { box } = P, T = box.w * 0.2, y = box.h * 0.2;
    P.layer((g) => { g.fillStyle = C.rope; D.rect(g, -T * 0.6, y, T * 1.2, box.h * 0.035, box.h * 0.015); }, C.rope, { lip: 0.9 });
    P.draw((g) => { g.strokeStyle = P2.rgba('#8a6a30', 0.6); g.lineWidth = box.h * 0.004; for (let x = -T * 0.55; x < T * 0.55; x += T * 0.12) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + T * 0.08, y + box.h * 0.035); g.stroke(); } });
    P.layer((g) => { g.fillStyle = '#fbf7ee'; for (const x of [-T * 0.35, 0, T * 0.35]) { const s = box.h * 0.022; D.poly(g, [[x - s * 0.4, y], [x + s * 0.4, y], [x + s * 0.4, y - s], [x - s * 0.1, y - s], [x - s * 0.1, y - s * 1.8], [x + s * 0.4, y - s * 1.8], [x + s * 0.4, y - s * 2.6], [x - s * 0.4, y - s * 2.6]]); } }, '#fbf7ee', { lip: 0.5 });
  };
  return [pts, paint];
}

// the torii: two pillars, a tie beam and an upswept top beam; the openings are holes
function torii(w = 6, h = 6.4) {
  const pw = w * 0.085, px = w * 0.33, kh = h * 0.1, nukiY = h * 0.68, nukiH = h * 0.065;
  const pts = P2.fromDrawing((g) => {
    D.rect(g, -px - pw / 2, 0, pw, h * 0.9); D.rect(g, px - pw / 2, 0, pw, h * 0.9);
    D.rect(g, -w * 0.44, nukiY, w * 0.88, nukiH);
    D.rect(g, -w * 0.06, nukiY, w * 0.12, h * 0.9 - nukiY);
    D.poly(g, [[-w * 0.5, h * 0.96], [-w * 0.4, h * 0.87], [w * 0.4, h * 0.87], [w * 0.5, h * 0.96], [w * 0.5, h], [w * 0.3, h * 0.965], [-w * 0.3, h * 0.965], [-w * 0.5, h]]);
    D.rect(g, -w * 0.42, h * 0.86, w * 0.84, kh * 0.4);
  }, { w: w * 1.02, h: h * 1.02, name: 'torii' });
  const hole = (x0, x1) => [[x0, nukiY + nukiH + 0.02], [x1, nukiY + nukiH + 0.02], [x1, h * 0.86 - 0.02], [x0, h * 0.86 - 0.02]];
  const holes = [hole(-px + pw / 2, -w * 0.06), hole(w * 0.06, px - pw / 2)];
  const paint = (P) => {
    const { box } = P;
    P.gradient(P2.shade(C.verm, 0.12), P2.shade(C.verm, -0.12), 0.5); P.felt(0.6);
    P.marks('tick', { color: P2.shade(C.verm, -0.35), alpha: 0.3, size: 0.04, angle: 1.5 });
    P.layer((g) => { g.fillStyle = C.black; D.poly(g, [[-w * 0.52, h * 0.955], [-w * 0.4, h * 0.915], [w * 0.4, h * 0.915], [w * 0.52, h * 0.955], [w * 0.52, h * 1.02], [-w * 0.52, h * 1.02]]); }, C.black, { lip: 0.8 });
    P.layer((g) => { g.fillStyle = C.black; D.rect(g, -px - pw, -0.1, pw * 2, h * 0.06); D.rect(g, px - pw, -0.1, pw * 2, h * 0.06); }, C.black, { lip: 0.7 });
    P.layer((g) => { g.fillStyle = C.black; D.rect(g, -w * 0.09, nukiY + nukiH * 1.4, w * 0.18, h * 0.12, 0.05); }, C.black, { lip: 0.7 });
    P.layer((g) => { g.fillStyle = C.gold; D.rect(g, -w * 0.065, nukiY + nukiH * 1.65, w * 0.13, h * 0.085, 0.03); }, C.gold, { lip: 0.6 });
    P.draw((g) => { g.fillStyle = P2.rgba(C.ink, 0.7); for (let k = 0; k < 2; k++) D.rect(g, -w * 0.012, nukiY + nukiH * 1.9 + k * h * 0.035, w * 0.024, h * 0.025); });
    P.layer((g) => { g.fillStyle = P2.shade(C.verm, 0.18); D.rect(g, -w * 0.44, nukiY + nukiH * 0.6, w * 0.88, nukiH * 0.4); }, P2.shade(C.verm, 0.18), { lip: 0.5, shadow: 0.5 });
    P.innerShade(P2.shade(C.verm, -0.6), { alpha: 0.3, blurPx: 6 });
    if (C.snow) P.layer((g) => { g.fillStyle = SNOW; D.poly(g, [[-w * 0.52, h * 1.0], [-w * 0.3, h * 0.975], [w * 0.3, h * 0.975], [w * 0.52, h * 1.0], [w * 0.52, h * 1.03], [-w * 0.52, h * 1.03]]); }, SNOW, { lip: 0.6 });
  };
  return [pts, paint, holes];
}
// the stone lantern (ishi-doro): base, post, platform, lit firebox, curled cap, jewel finial
function stoneLantern(h = 3.4) {
  const u = h / 3.4, stone = P2.shade(C.stone, (rnd() - 0.5) * 0.1);
  const box = { y0: 1.75 * u, y1: 2.35 * u };
  const pts = P2.fromDrawing((g) => {
    D.rect(g, -0.6 * u, 0, 1.2 * u, 0.3 * u, 0.05); D.rect(g, -0.22 * u, 0.25 * u, 0.44 * u, 1.2 * u);
    D.rect(g, -0.62 * u, 1.4 * u, 1.24 * u, 0.36 * u, 0.06); D.rect(g, -0.45 * u, box.y0, 0.9 * u, box.y1 - box.y0);
    D.poly(g, [[-0.95 * u, 2.3 * u], [0.95 * u, 2.3 * u], [0.8 * u, 2.5 * u], [0.25 * u, 2.85 * u], [-0.25 * u, 2.85 * u], [-0.8 * u, 2.5 * u]]);
    D.ell(g, 0, 3.05 * u, 0.2 * u, 0.24 * u); D.rect(g, -0.08 * u, 2.8 * u, 0.16 * u, 0.15 * u);
  }, { w: 2.0 * u, h: 3.4 * u, name: 'lantern' });
  const paint = (P) => {
    P.gradient(P2.shade(stone, 0.1), P2.shade(stone, -0.14), 0.4); P.felt(0.8);
    P.marks('dot', { color: P2.shade(stone, -0.4), alpha: 0.4, size: 0.03, density: 0.5 });
    P.layer((g) => { g.fillStyle = P2.shade(stone, -0.12); D.rect(g, -0.62 * u, 1.4 * u, 1.24 * u, 0.12 * u); D.poly(g, [[-0.95 * u, 2.3 * u], [0.95 * u, 2.3 * u], [0.85 * u, 2.42 * u], [-0.85 * u, 2.42 * u]]); }, stone, { lip: 0.7 });
    const wx = 0.24 * u, wy0 = box.y0 + 0.1 * u, wy1 = box.y1 - 0.08 * u;
    P.layer((g) => { g.fillStyle = '#3a2a1c'; D.rect(g, -wx - 0.04 * u, wy0 - 0.04 * u, (wx + 0.04 * u) * 2, wy1 - wy0 + 0.08 * u); }, '#3a2a1c', { lip: 0 });
    P.layer((g) => { const gr = g.createRadialGradient(0, (wy0 + wy1) / 2, 0.02, 0, (wy0 + wy1) / 2, wx * 1.2); gr.addColorStop(0, '#fff1c0'); gr.addColorStop(1, C.pane); g.fillStyle = gr; D.rect(g, -wx, wy0, wx * 2, wy1 - wy0); }, C.pane, { lip: 0, shadow: 0.4 });
    P.glow((g) => g.fillRect(-wx, wy0, wx * 2, wy1 - wy0));
    if (!C.snow) P.layer((g) => { g.fillStyle = C.moss; D.ell(g, -0.45 * u, 2.38 * u, 0.4 * u, 0.1 * u); D.ell(g, 0.35 * u, 0.28 * u, 0.3 * u, 0.08 * u); }, C.moss, { lip: 0.6 });
    P.innerShade(P2.shade(stone, -0.6), { alpha: 0.35, blurPx: 5 });
    if (C.snow) P.layer((g) => { g.fillStyle = SNOW; D.poly(g, [[-0.8 * u, 2.5 * u], [-0.25 * u, 2.86 * u], [0.25 * u, 2.86 * u], [0.8 * u, 2.5 * u], [0.6 * u, 2.45 * u], [-0.6 * u, 2.45 * u]]); D.ell(g, 0, 3.2 * u, 0.15 * u, 0.08 * u); }, SNOW, { lip: 0.6 });
  };
  return [pts, paint];
}
// a paper lantern on a post (lantern concept): red and cream with ribs and a black cap and foot
function paperLantern(h = 3.6) {
  const u = h / 3.6, col = rnd() < 0.6 ? C.red : C.cream;
  const pts = P2.fromDrawing((g) => { D.rect(g, -0.08 * u, 0, 0.16 * u, 3.0 * u); D.rect(g, -0.5 * u, 2.6 * u, 1.0 * u, 0.12 * u); D.ell(g, 0.4 * u, 2.1 * u, 0.32 * u, 0.45 * u); D.rect(g, 0.36 * u, 2.5 * u, 0.08 * u, 0.2 * u); }, { w: 1.6 * u, h: 3.0 * u, name: 'paper lantern' });
  const paint = (P) => {
    P.fill(C.woodD); P.felt(0.6);
    const cy = 2.1 * u;
    P.layer((g) => { g.fillStyle = col; D.ell(g, 0.4 * u, cy, 0.32 * u, 0.42 * u); }, col, { lip: 0.6 });
    P.glow((g) => { g.beginPath(); g.ellipse(0.4 * u, cy, 0.28 * u, 0.36 * u, 0, 0, 7); g.fill(); });
    P.draw((g) => { g.strokeStyle = P2.rgba(P2.shade(col, -0.4), 0.55); g.lineWidth = 0.03 * u; for (let k = -3; k <= 3; k++) { g.beginPath(); g.ellipse(0.4 * u, cy + k * 0.11 * u, 0.32 * u * Math.sqrt(1 - (k / 4) ** 2), 0.02 * u, 0, 0, 7); g.stroke(); } });
    P.layer((g) => { g.fillStyle = C.black; D.rect(g, 0.2 * u, cy + 0.36 * u, 0.4 * u, 0.09 * u); D.rect(g, 0.22 * u, cy - 0.45 * u, 0.36 * u, 0.08 * u); }, C.black, { lip: 0.5 });
  };
  return [pts, paint];
}
// a festival string: two posts and a sagging rope hung with paper lanterns (one cut, the lanterns glow)
function lanternString(w = 7, n = 5) {
  const h = 3.6, sag = 0.7, ry = (t) => h - 0.4 - sag * 4 * t * (1 - t), cols = Array.from({ length: n }, (_, i) => (i % 2 ? C.cream : C.red));
  const lx = (i) => -w / 2 + w * (i + 1) / (n + 1);
  const draw = (g) => {
    D.rect(g, -w / 2 - 0.1, 0, 0.2, h); D.rect(g, w / 2 - 0.1, 0, 0.2, h);
    for (let k = 0; k <= 40; k++) { const t = k / 40; D.ell(g, -w / 2 + w * t, ry(t), 0.09, 0.07); }
    for (let i = 0; i < n; i++) { const t = (i + 1) / (n + 1), y = ry(t); D.rect(g, lx(i) - 0.04, y - 0.5, 0.08, 0.5); D.ell(g, lx(i), y - 0.72, 0.26, 0.36); }
  };
  const pts = P2.fromDrawing(draw, { w: w + 0.4, h: h + 0.1, name: 'lantern string' });
  const paint = (P) => {
    P.fill(C.woodD); P.felt(0.5);
    for (let i = 0; i < n; i++) {
      const t = (i + 1) / (n + 1), y = ry(t) - 0.72, x = lx(i), c = cols[i];
      P.layer((g) => { g.fillStyle = c; D.ell(g, x, y, 0.26, 0.34); }, c, { lip: 0.5 });
      P.glow((g) => { g.beginPath(); g.ellipse(x, y, 0.22, 0.3, 0, 0, 7); g.fill(); });
      P.draw((g) => { g.strokeStyle = P2.rgba(P2.shade(c, -0.45), 0.5); g.lineWidth = 0.025; for (let k = -2; k <= 2; k++) { g.beginPath(); g.ellipse(x, y + k * 0.11, 0.26 * Math.sqrt(1 - (k / 3) ** 2), 0.015, 0, 0, 7); g.stroke(); } });
      P.layer((g) => { g.fillStyle = C.black; D.rect(g, x - 0.15, y + 0.28, 0.3, 0.07); D.rect(g, x - 0.15, y - 0.36, 0.3, 0.07); }, C.black, { lip: 0.4 });
    }
    P.layer((g) => { g.fillStyle = C.rope; for (let k = 0; k <= 40; k++) { const t = k / 40; D.ell(g, -w / 2 + w * t, ry(t), 0.07, 0.05); } }, C.rope, { lip: 0.4 });
  };
  return [pts, paint];
}
// a guardian dog (komainu) on a pedestal, seated in profile: curled mane and tail in a darker stone, red mouth
function komainu(flip = 1) {
  const s = 1.15, st = P2.shade(C.stone, 0.06), dk = P2.shade(C.stone, -0.32), f = (x) => x * flip * s;
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(C.stoneD); D.rect(g, -0.8 * s, 0, 1.6 * s, 0.55 * s, 0.05);
    g.fillStyle = ink(dk); D.ell(g, f(-0.52), 1.4 * s, 0.22 * s, 0.42 * s, -0.4 * flip); D.ell(g, f(-0.7), 1.85 * s, 0.16 * s, 0.2 * s);
    g.fillStyle = ink(st); D.ell(g, f(-0.25), 0.95 * s, 0.45 * s, 0.42 * s); D.poly(g, [[f(-0.35), 0.6 * s], [f(0.45), 0.6 * s], [f(0.45), 1.55 * s], [f(-0.05), 1.75 * s]]);
    g.fillStyle = ink(P2.shade(st, -0.08)); D.rect(g, f(flip > 0 ? 0.22 : 0.48), 0.55 * s, 0.26 * s, 0.95 * s, 0.06);
    g.fillStyle = ink(dk); for (const [x, y, r] of [[0.0, 2.15, 0.2], [-0.12, 1.9, 0.2], [-0.05, 1.62, 0.2], [0.18, 2.3, 0.18], [0.12, 1.5, 0.18]]) D.ell(g, f(x), y * s, r * s, r * s);
    g.fillStyle = ink(st); D.ell(g, f(0.38), 1.95 * s, 0.32 * s, 0.3 * s); D.ell(g, f(0.7), 1.86 * s, 0.2 * s, 0.15 * s);
    g.fillStyle = ink(dk, 'print'); D.ell(g, f(0.2), 2.12 * s, 0.1 * s, 0.07 * s, 0.5);
    g.fillStyle = ink(C.ink, 'print'); D.ell(g, f(0.5), 2.02 * s, 0.055 * s, 0.055 * s);
    g.fillStyle = ink(C.red, 'print'); D.poly(g, [[f(0.52), 1.78 * s], [f(0.86), 1.8 * s], [f(0.6), 1.7 * s]]);
    g.fillStyle = ink(C.red); D.poly(g, [[f(0.05), 1.55 * s], [f(0.48), 1.55 * s], [f(0.3), 1.3 * s]]);
    g.fillStyle = ink(C.snow ? SNOW : C.moss); D.ell(g, f(-0.45), 0.55 * s, 0.32 * s, 0.07 * s);
    if (C.snow) { g.fillStyle = ink(SNOW); D.ell(g, f(0.35), 2.25 * s, 0.24 * s, 0.07 * s); }
  }, { w: 2.0 * s, h: 2.6 * s, name: 'komainu' });
}
// a little roadside jizo with a red bib and a knitted cap
function jizo() {
  const s = 0.8 + rnd() * 0.25;
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(C.stoneD); D.rect(g, -0.45 * s, 0, 0.9 * s, 0.3 * s, 0.05);
    g.fillStyle = ink(C.stone); D.rect(g, -0.32 * s, 0.28 * s, 0.64 * s, 1.0 * s, 0.25 * s); D.ell(g, 0, 1.45 * s, 0.27 * s, 0.3 * s);
    g.fillStyle = ink(C.red); D.poly(g, [[-0.34 * s, 1.15 * s], [0.34 * s, 1.15 * s], [0, 0.62 * s]]); D.ell(g, 0, 1.68 * s, 0.26 * s, 0.14 * s);
    g.fillStyle = ink(C.ink, 'print'); D.rect(g, -0.12 * s, 1.45 * s, 0.08 * s, 0.02 * s); D.rect(g, 0.04 * s, 1.45 * s, 0.08 * s, 0.02 * s);
    if (C.snow) { g.fillStyle = ink(SNOW); D.ell(g, 0, 1.8 * s, 0.2 * s, 0.07 * s); }
  }, { w: 1.0 * s, h: 2.0 * s, name: 'jizo' });
}
// a stone stele with carved lines and a moss foot
function stele() {
  const h = 2.6 + rnd() * 0.8, w = 1.0 + rnd() * 0.3;
  const pts = P2.roughen([[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.85], [w * 0.2, h], [-w * 0.25, h * 0.97], [-w / 2, h * 0.82]], rnd, { amp: 0.03 });
  return [pts, (P) => { P.gradient(P2.shade(C.stoneD, 0.15), P2.shade(C.stoneD, -0.1), 0.4); P.felt(0.8); P.marks('dot', { color: P2.shade(C.stoneD, -0.4), alpha: 0.35, size: 0.04, density: 0.5 });
    P.draw((g) => { g.fillStyle = P2.rgba('#3a3428', 0.55); for (let k = 0; k < 5; k++) D.rect(g, -0.06, h * 0.25 + k * h * 0.11, 0.12, h * 0.07, 0.02); g.fillStyle = P2.rgba('#f4ecd8', 0.4); for (let k = 0; k < 5; k++) D.rect(g, -0.08, h * 0.25 + k * h * 0.11 + h * 0.06, 0.12, 0.02); });
    P.layer((g) => { g.fillStyle = C.snow ? SNOW : C.moss; D.ell(g, 0, 0.05, w * 0.6, 0.25); }, C.moss, { lip: 0.6 }); P.innerShade(P2.shade(C.stoneD, -0.6), { alpha: 0.35, blurPx: 5 }); snowCap(P, 0.08, 3); }];
}
// the votive plaque rack (ema-kake): a little roofed frame hung with pentagon plaques
function emaRack() {
  const w = 3.4, h = 2.8;
  const pts = P2.fromDrawing((g) => { D.rect(g, -w / 2, 0, 0.18, h); D.rect(g, w / 2 - 0.18, 0, 0.18, h); D.poly(g, [[-w / 2 - 0.35, h - 0.1], [w / 2 + 0.35, h - 0.1], [w / 2, h + 0.4], [-w / 2, h + 0.4]]); D.rect(g, -w / 2, h * 0.45, w, h * 0.42); }, { w: w + 0.9, h: h + 0.5, name: 'ema rack' });
  return [pts, (P) => {
    P.fill(C.wood); P.felt(0.6); P.marks('hatch', { color: P2.shade(C.wood, -0.35), alpha: 0.3, size: 0.04, angle: 1.57 });
    P.layer((g) => { g.fillStyle = C.woodD; D.poly(g, [[-w / 2 - 0.35, h - 0.1], [w / 2 + 0.35, h - 0.1], [w / 2, h + 0.4], [-w / 2, h + 0.4]]); }, C.woodD, { lip: 0.8 });
    const r = P.r;
    P.layer((g) => { for (let row = 0; row < 2; row++) for (let k = 0; k < 6; k++) { const x = -w / 2 + 0.3 + k * 0.5 + row * 0.2, y = h * 0.5 + row * h * 0.19; g.fillStyle = P2.shade('#e6cf9e', (r() - 0.5) * 0.15); D.poly(g, [[x - 0.2, y], [x + 0.2, y], [x + 0.2, y + 0.3], [x, y + 0.42], [x - 0.2, y + 0.3]]); } }, '#e6cf9e', { lip: 0.7, shadow: 1 });
    P.draw((g) => { for (let row = 0; row < 2; row++) for (let k = 0; k < 6; k++) { const x = -w / 2 + 0.3 + k * 0.5 + row * 0.2, y = h * 0.5 + row * h * 0.19; g.fillStyle = [C.red, '#3f6a5a', C.ink, C.gold][(k + row) % 4]; D.ell(g, x, y + 0.17, 0.08, 0.08); } });
    P.innerShade('#2a1608', { alpha: 0.3, blurPx: 5 }); snowCap(P, 0.12, 3);
  }];
}
// the purification basin (chozuya): a stone trough under a small roof on posts, a bamboo spout
function chozuya() {
  const w = 3.8, h = 3.6;
  const pts = P2.fromDrawing((g) => { D.rect(g, -w * 0.42, 0, 0.2, h * 0.8); D.rect(g, w * 0.42 - 0.2, 0, 0.2, h * 0.8); D.poly(g, [[-w * 0.6, h * 0.72], [w * 0.6, h * 0.72], [w * 0.42, h], [-w * 0.42, h]]); D.rect(g, -w * 0.44, 0, w * 0.88, h * 0.3, 0.08); D.rect(g, w * 0.12, h * 0.3, 0.12, h * 0.25); }, { w: w * 1.25, h: h * 1.02, name: 'chozuya' });
  return [pts, (P) => {
    P.fill(C.verm); P.felt(0.6);
    P.layer((g) => { g.fillStyle = '#4a3a2c'; D.poly(g, [[-w * 0.6, h * 0.72], [w * 0.6, h * 0.72], [w * 0.42, h], [-w * 0.42, h]]); }, '#4a3a2c', { lip: 0.8 });
    P2.scallopTiles(P, { x0: -w * 0.55, x1: w * 0.55, y0: h * 0.74, y1: h }, { color: '#5a4836', rows: 3 });
    P.layer((g) => { g.fillStyle = C.stone; D.rect(g, -w * 0.36, 0, w * 0.72, h * 0.3, 0.08); }, C.stone, { lip: 0.8 });
    P.layer((g) => { g.fillStyle = '#6aa0a8'; D.rect(g, -w * 0.3, h * 0.24, w * 0.6, h * 0.05); }, '#6aa0a8', { lip: 0.5 });
    P.layer((g) => { g.fillStyle = '#a8b858'; D.rect(g, w * 0.12, h * 0.3, 0.12, h * 0.25); D.rect(g, -w * 0.1, h * 0.31, w * 0.3, 0.09); }, '#a8b858', { lip: 0.6 });
    P.innerShade('#2a1608', { alpha: 0.3, blurPx: 5 }); snowCap(P, 0.12, 4);
  }];
}
// a moss bush: a darker scalloped body + a lighter inner card with fern sprigs and small flowers (two cards, one hinge)
function paintMoss(col, { flowers = null, fern = false } = {}) {
  return (P) => {
    const { box, r } = P;
    P.gradient(P2.shade(col, 0.1), P2.shade(col, -0.12), 0.5); P.felt(0.9);
    if (fern) P.layer((g) => { for (let k = 0; k < 5; k++) { const x = box.x0 + box.w * (0.15 + k * 0.17), a = -0.6 + k * 0.3; g.fillStyle = P2.shade(C.fern, (k % 2) * 0.12); for (let j = 0; j < 5; j++) { const t = 0.2 + j * 0.16, px = x + Math.sin(a) * box.h * t, py = box.y0 + box.h * t * 0.9; P2.fillLeaf(g, px, py, box.h * 0.22, a + Math.PI / 2 + 0.5, 0.35); P2.fillLeaf(g, px, py, box.h * 0.22, a + Math.PI / 2 - 0.5 + Math.PI, 0.35); } } }, C.fern, { lip: 0.7 });
    else P.layer((g) => { for (let k = 0; k < 14; k++) { const x = box.x0 + r() * box.w, y = box.y0 + box.h * (0.25 + r() * 0.55); g.fillStyle = k % 3 ? P2.shade(col, 0.22) : P2.shade(col, -0.25); P2.fillLeaf(g, x, y, box.w * 0.13, 1.57 + (r() - 0.5) * 1.6); } }, P2.shade(col, 0.2), { lip: 0.7 });
    if (flowers) P.layer((g) => { for (let k = 0; k < 6; k++) { const x = box.x0 + box.w * (0.12 + r() * 0.76), y = box.y0 + box.h * (0.45 + r() * 0.4); g.fillStyle = k % 2 ? flowers[0] : flowers[1]; for (let q = 0; q < 6; q++) { const t = q / 6 * 6.283; D.ell(g, x + Math.cos(t) * box.w * 0.035, y + Math.sin(t) * box.w * 0.035, box.w * 0.03, box.w * 0.03); } } }, flowers[0], { lip: 0.6 });
    P.innerShade(P2.shade(col, -0.6), { alpha: 0.35, blurPx: 6 });
    snowCap(P, 0.35, 5);
  };
}
function mossBush(x, z, { scale = 1, yaw = 0, flowers = null } = {}) {
  const w = between(4.5, 6.5), col = rnd() < 0.5 ? C.moss : C.mossB, inner = P2.mix(col, C.snow ? '#ffffff' : '#e8dca0', 0.35);
  const node = layeredCard([
    { pts: P2.roughen(mound(w, w * 0.45, 6, 0.2), rnd), paint: paintMoss(P2.shade(col, -0.1)) },
    { pts: P2.roughen(mound(w * 0.75, w * 0.32, 5, 0.14), rnd), paint: paintMoss(inner, { flowers, fern: !flowers && rnd() < 0.5 }), z: 0.4 },
  ], H.cardOpts(x, z, scale));
  return popup(null, null, { node, height: w * 0.45, x, z, yaw, scale, sway: 0.4 });
}
function mossRock() {
  const w = between(2.6, 4.2), stone = P2.shade(C.stoneD, (rnd() - 0.5) * 0.15);
  return [P2.roughen(mound(w, w * 0.55, 4, 0.1), rnd), (P) => {
    const { box } = P;
    P.gradient(P2.shade(stone, 0.14), P2.shade(stone, -0.12), 0.4); P.felt(0.8);
    P.layer([[box.x0 + box.w * 0.5, box.y0], [box.x1, box.y0], [box.x1, box.y0 + box.h * 0.6], [box.x0 + box.w * 0.62, box.y1]], P2.shade(stone, -0.2), { lip: 0.6 });
    P.marks('dot', { color: P2.shade(stone, -0.45), alpha: 0.35, size: 0.04, density: 0.5 });
    P.layer((g) => { g.fillStyle = C.snow ? SNOW : C.moss; g.beginPath(); g.moveTo(box.x0, box.y1); for (let k = 0; k <= 10; k++) { const t = k / 10; g.lineTo(box.x0 + t * box.w, box.y0 + box.h * (0.62 + Math.sin(t * 9) * 0.06)); } g.lineTo(box.x1, box.y1 + 1); g.closePath(); g.fill(); }, C.moss, { lip: 0.8 });
    P.innerShade(P2.shade(stone, -0.6), { alpha: 0.35, blurPx: 6 });
  }];
}
function fern() {
  const w = between(2.4, 3.2);
  return [P2.roughen(mound(w, w * 0.6, 9, 0.35), rnd), paintMoss(C.fern, { fern: true })];
}
function mushrooms() {
  const s = between(0.8, 1.1), cap = C.snow ? '#b5402e' : C.maple ? '#e9b04a' : '#e8d8b0';
  return P2.drawnPiece((g, ink) => {
    for (const [x, hh, r] of [[-0.35, 0.7, 0.32], [0.15, 1.0, 0.42], [0.5, 0.55, 0.25]]) { g.fillStyle = ink('#efe4cc'); D.rect(g, (x - 0.07) * s, 0, 0.14 * s, hh * s); g.fillStyle = ink(cap); D.poly(g, [[(x - r) * s, (hh - 0.05) * s], [(x + r) * s, (hh - 0.05) * s], [(x + r * 0.5) * s, (hh + r * 0.6) * s], [(x - r * 0.5) * s, (hh + r * 0.6) * s]]); }
    g.fillStyle = ink(C.moss); D.ell(g, 0, 0.15 * s, 0.7 * s, 0.15 * s);
  }, { w: 1.6 * s, h: 1.5 * s, name: 'mushrooms' });
}
function bamboo() {
  const h = between(6, 8);
  const xs = [-0.6, -0.15, 0.35, 0.75];
  const pts = P2.fromDrawing((g) => { for (const [i, x] of xs.entries()) D.rect(g, x - 0.12, 0, 0.24, h * (0.75 + (i % 2) * 0.22)); D.ell(g, 0, h * 0.85, 1.5, h * 0.2); D.rect(g, -0.75, 0, 1.6, 0.4); }, { w: 3.4, h: h * 1.08, name: 'bamboo' });
  return [pts, (P) => {
    const { box, r } = P;
    P.fill(P2.shade('#7e9a4a', -0.1)); P.felt(0.6);
    P.layer((g) => { g.fillStyle = '#9db45a'; for (const [i, x] of xs.entries()) D.rect(g, x - 0.12, 0, 0.24, h * (0.75 + (i % 2) * 0.22)); }, '#9db45a', { lip: 0.7 });
    P.draw((g) => { g.fillStyle = P2.rgba('#4f6a2a', 0.7); for (const x of xs) for (let y = 0.8; y < h; y += 1.0) D.rect(g, x - 0.13, y, 0.26, 0.06); });
    P.layer((g) => { for (let k = 0; k < 18; k++) { g.fillStyle = k % 3 ? '#6f9440' : '#a8c060'; P2.fillLeaf(g, box.x0 + r() * box.w, box.y0 + box.h * (0.55 + r() * 0.4), 0.7, (r() - 0.5) * 3, 0.22); } }, '#6f9440', { lip: 0.6 });
    snowCap(P, 0.2, 4);
  }];
}
function deer() {
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#b77a44'); D.ell(g, 0, 1.0, 0.62, 0.3); D.rect(g, -0.48, 0, 0.1, 0.9); D.rect(g, -0.28, 0, 0.1, 0.9); D.rect(g, 0.3, 0, 0.1, 0.9); D.rect(g, 0.46, 0, 0.1, 0.9);
    D.poly(g, [[0.38, 1.05], [0.58, 1.05], [0.78, 1.6], [0.62, 1.66]]); D.ell(g, 0.8, 1.66, 0.2, 0.13, -0.3);
    g.fillStyle = ink('#f1e6cc', 'print'); for (const [x, y] of [[-0.3, 1.1], [-0.1, 1.15], [0.1, 1.08], [-0.2, 0.95], [0.2, 1.17]]) D.ell(g, x, y, 0.05, 0.05);
    g.fillStyle = ink('#f1e6cc'); D.ell(g, -0.6, 1.1, 0.08, 0.1);
    g.fillStyle = ink(C.ink, 'print'); D.ell(g, 0.86, 1.7, 0.03, 0.03);
  }, { w: 2.3, h: 2.0, name: 'deer' });
}
function offeringBox() {
  return P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.woodD); D.rect(g, -0.9, 0, 1.8, 1.1, 0.05); g.fillStyle = ink(C.wood); D.rect(g, -0.95, 1.0, 1.9, 0.18); g.fillStyle = ink(C.gold, 'print'); D.rect(g, -0.6, 0.45, 1.2, 0.08); D.rect(g, -0.6, 0.7, 1.2, 0.08); }, { w: 2.0, h: 1.3, name: 'offering box' });
}

// ---- the hall: a box fold with lattice doors, vermilion pillars, a straw rope, a bark-shingle roof, crossed ridge boards
function hall(x, z, yaw) {
  const w = 8.6, d = 5.6, wallH = 4.4, roofH = 2.6;
  const front = (P) => {
    const { box } = P;
    P.fill('#e9dcc0'); P.felt(0.6);
    P.layer((g) => { g.fillStyle = C.woodD; D.rect(g, box.x0, box.y0, box.w, box.h * 0.16); }, C.woodD, { lip: 0.7 });
    P.layer((g) => { g.fillStyle = '#6a4a30'; D.rect(g, -w * 0.32, box.h * 0.16, w * 0.64, box.h * 0.62); }, '#6a4a30', { lip: 0.6 });
    P.layer((g) => { g.fillStyle = '#f0e0b4'; for (const dx of [-0.75, -0.25, 0.25, 0.75]) D.rect(g, dx * w * 0.3 - w * 0.07, box.h * 0.2, w * 0.14, box.h * 0.54); }, '#f0e0b4', { lip: 0.5 });
    P.glow((g) => { for (const dx of [-0.75, -0.25, 0.25, 0.75]) g.fillRect(dx * w * 0.3 - w * 0.07, box.h * 0.2, w * 0.14, box.h * 0.54); });
    P.draw((g) => { g.fillStyle = P2.rgba('#5a3a22', 0.75); for (const dx of [-0.75, -0.25, 0.25, 0.75]) { const x0 = dx * w * 0.3 - w * 0.07; for (let k = 1; k < 4; k++) D.rect(g, x0 + k * w * 0.035 - 0.02, box.h * 0.2, 0.04, box.h * 0.54); for (let k = 1; k < 8; k++) D.rect(g, x0, box.h * 0.2 + k * box.h * 0.0675 - 0.02, w * 0.14, 0.04); } });
    P.layer((g) => { g.fillStyle = C.verm; for (const px of [-w / 2 + 0.05, -w * 0.33, w * 0.33 - 0.36, w / 2 - 0.41]) D.rect(g, px, 0, 0.36, box.h); D.rect(g, box.x0, box.h * 0.8, box.w, box.h * 0.1); }, C.verm, { lip: 0.8 });
    P.layer((g) => { g.fillStyle = C.rope; g.beginPath(); g.moveTo(-w * 0.42, box.h * 0.84); g.quadraticCurveTo(0, box.h * 0.66, w * 0.42, box.h * 0.84); g.lineTo(w * 0.42, box.h * 0.9); g.quadraticCurveTo(0, box.h * 0.74, -w * 0.42, box.h * 0.9); g.fill(); }, C.rope, { lip: 0.8 });
    P.layer((g) => { g.fillStyle = '#fbf7ee'; for (const t of [-0.6, -0.2, 0.2, 0.6]) { const x = t * w * 0.42, y = box.h * (0.84 - 0.16 * (1 - t * t)) + 0.0, s = 0.22; D.poly(g, [[x - s * 0.4, y], [x + s * 0.4, y], [x + s * 0.4, y - s], [x - s * 0.1, y - s], [x - s * 0.1, y - s * 1.8], [x + s * 0.4, y - s * 1.8], [x + s * 0.4, y - s * 2.6], [x - s * 0.4, y - s * 2.6]]); } }, '#fbf7ee', { lip: 0.5 });
    P.innerShade('#2a1608', { alpha: 0.25, blurPx: 10 });
  };
  const gable = (P) => {
    const { box } = P;
    P.fill('#e3d4b6'); P.felt(0.6);
    P.layer((g) => { g.fillStyle = C.verm; D.rect(g, box.x0, box.y0, box.w * 0.12, wallH); D.rect(g, box.x1 - box.w * 0.12, box.y0, box.w * 0.12, wallH); D.rect(g, box.x0, wallH * 0.8, box.w, wallH * 0.1); }, C.verm, { lip: 0.7 });
    P.layer((g) => { g.fillStyle = C.woodD; D.rect(g, box.x0, box.y0, box.w, wallH * 0.16); }, C.woodD, { lip: 0.6 });
    P.layer((g) => { g.fillStyle = C.gold; D.ell(g, (box.x0 + box.x1) / 2, wallH + roofH * 0.35, 0.3, 0.3); }, C.gold, { lip: 0.6 });
    P.innerShade('#2a1608', { alpha: 0.3, blurPx: 10 });
  };
  const roof = (P) => {
    const { box } = P;
    const base = C.snow ? '#6a5a4a' : '#5c4636';
    P.fill(base); P.felt(0.6);
    P2.scallopTiles(P, { x0: box.x0, x1: box.x1, y0: box.y0, y1: box.y1 }, { color: C.snow ? '#7a6a58' : '#6a5240', rows: 7 });
    if (!C.snow) P.layer((g) => { const r = P.r; g.fillStyle = C.moss; for (let k = 0; k < 9; k++) D.ell(g, box.x0 + r() * box.w, box.y0 + r() * box.h, 0.5 + r() * 0.5, 0.25); }, C.moss, { lip: 0.6 });
    P.layer((g) => { g.fillStyle = C.black; D.rect(g, box.x0, box.y0, box.w, box.h * 0.07); }, C.black, { lip: 0.6 });
    P.layer((g) => { g.fillStyle = C.gold; for (let k = 0; k < 9; k++) D.ell(g, box.x0 + box.w * (0.06 + k * 0.11), box.y0 + box.h * 0.035, 0.07, 0.07); }, C.gold, { lip: 0.4 });
    if (C.snow) P.layer((g) => { g.fillStyle = SNOW; g.beginPath(); g.moveTo(box.x0, box.y1); for (let k = 0; k <= 14; k++) { const t = k / 14; g.lineTo(box.x0 + t * box.w, box.y0 + box.h * (0.18 + Math.abs(Math.sin(t * 22)) * 0.06)); } g.lineTo(box.x1, box.y1); g.closePath(); g.fill(); }, SNOW, { lip: 0.8 });
  };
  const opts = H.cardOpts(x, z);
  const node = boxFold({ w, d, wallH, roofH, overhang: 0.7, paper: H.paper, seed: 71, paints: { front, gable, roof }, print: opts });
  // crossed ridge boards (chigi) and ridge logs (katsuogi) ride the ridge frame
  const ridgeCard = (pts, paint, xx) => { const { makeCard } = H; };
  const chigiPts = P2.fromDrawing((g) => { D.poly(g, [[-1.3, 0], [-1.0, 0], [0.35, 1.8], [0.05, 1.9]]); D.poly(g, [[1.3, 0], [1.0, 0], [-0.35, 1.8], [-0.05, 1.9]]); D.rect(g, -1.4, 0, 2.8, 0.3); }, { w: 2.9, h: 2.0, name: 'chigi' });
  popup(chigiPts, (P) => { P.fill(C.woodD); P.felt(0.5); P.layer((g) => { g.fillStyle = C.gold; D.ell(g, 0.2, 1.6, 0.1, 0.1); D.ell(g, -0.2, 1.6, 0.1, 0.1); }, C.gold); snowCap(P, 0.15, 2); }, { parent: node.userData.ridge, x: -w / 2 + 0.6, z: 0 });
  popup(chigiPts, (P) => { P.fill(C.woodD); P.felt(0.5); snowCap(P, 0.15, 2); }, { parent: node.userData.ridge, x: w / 2 - 0.6, z: 0 });
  const logs = P2.fromDrawing((g) => { D.rect(g, -2.2, 0, 4.4, 0.25); for (const x of [-1.6, -0.55, 0.55, 1.6]) D.rect(g, x - 0.3, 0.1, 0.6, 0.38, 0.15); }, { w: 4.6, h: 0.5, name: 'katsuogi' });
  popup(logs, (P) => { P.fill(C.woodD); P.layer((g) => { g.fillStyle = C.gold; for (const x of [-1.6, -0.55, 0.55, 1.6]) { D.rect(g, x - 0.32, 0.12, 0.08, 0.34); D.rect(g, x + 0.24, 0.12, 0.08, 0.34); } }, C.gold, { lip: 0.4 }); snowCap(P, 0.3, 4); }, { parent: node.userData.ridge, x: 0, z: 0 });
  const h = popup(null, null, { node, height: wallH + roofH, x, z, yaw, solid: 4.5 });
  H.glowing(h.group);
  return h;
}

// ---- the world ------------------------------------------------------------------------------------------------------
const keepOut = [], mark = (x, z, r) => keepOut.push([x, z, r]);
const pathDist = (x, z) => { let d = 1e9; for (let s = -5; s <= 5; s += 0.25) d = Math.min(d, Math.hypot(x - pathX(z + s), s)); return d; };
const free = (x, z, m = 0) => (z > YARD.z + 1 ? pathDist(x, z) > 2.4 + m : true) && !inYard(x, z, 1.05 + m * 0.05) && keepOut.every(([hx, hz, r]) => Math.hypot(x - hx, z - hz) > r + m);
const LIFE = { flowers: [], creatures: [] };
const lanterns = [];

if (flags.TEST) {
  popup(...torii(), { x: -2, z: -8 }); popup(...stoneLantern(), { x: 3, z: -6 }); mossBush(6, -8, {}); popup(...komainu(), { x: 0, z: -3 });
} else buildWorld();

function buildWorld() {
  // the hall at the head of the courtyard, the sacred tree beside it, guardians and lanterns before it
  hall(HALL.x, HALL.z, HALL.yaw); mark(HALL.x, HALL.z, 6.5);
  popup(...offeringBox(), { x: HALL.x + 0.5, z: HALL.z + 4.2, yaw: HALL.yaw, scale: 1.2 });
  { const [p, f] = sacredTree(); popup(p, f, { x: HALL.x + 12, z: HALL.z - 0.5, cross: true, sway: 0.25 }); mark(HALL.x + 12, HALL.z - 0.5, 6.5); }
  const ax = (t) => pathX(YARD.z + 2.5) * (1 - t) + HALL.x * t, az = (t) => (YARD.z + 2.5) * (1 - t) + (HALL.z + 3) * t;
  for (const sd of [-1, 1]) { popup(...komainu(sd > 0 ? -1 : 1), { x: ax(0.62) + sd * 3.2, z: az(0.62), yaw: -sd * 0.3 + HALL.yaw, scale: 1.5 }); }
  for (const t of [0.15, 0.85]) for (const sd of [-1, 1]) { const x = ax(t) + sd * 2.9, z = az(t); popup(...stoneLantern(3.2 + t * 0.6), { x, z, yaw: HALL.yaw * 0.5 }); lanterns.push([x, z]); }
  // the courtyard furniture
  popup(...chozuya(), { x: YARD.x + 6.5, z: YARD.z + 1.5, yaw: -0.45 });
  popup(...emaRack(), { x: YARD.x - 7, z: YARD.z + 1.0, yaw: 0.4 });
  for (const [dx, dz] of [[-8.8, -3.2], [8.2, -3.8]]) popup(...stele(), { x: YARD.x + dx, z: YARD.z + dz, yaw: (rnd() - 0.5) * 0.4 });
  // the torii row climbing the path
  const toriiZ = [YARD.z + 4, YARD.z + 9.5, YARD.z + 15, YARD.z + 21];
  toriiZ.forEach((z, i) => { const yaw = Math.atan(pathX(z + 0.5) - pathX(z - 0.5)) * 0.9; const s = 1.15 - i * 0.04; const [p, f, holes] = torii(); popup(p, f, { x: pathX(z), z, yaw, holes, scale: s }); });
  // lanterns flanking the path between the gates; paper lanterns in the lantern concept
  for (let z = YARD.z + 6.5; z < 26; z += 5.5) for (const sd of [-1, 1]) {
    const yaw = Math.atan(pathX(z + 0.5) - pathX(z - 0.5)), x = pathX(z) + sd * 2.6 * Math.cos(yaw), zz = z - sd * 2.6 * Math.sin(yaw);
    if (C.lanterns && (Math.round(z) % 2 === 0)) popup(...paperLantern(), { x, z: zz, yaw: 0, scale: 1.05 });
    else popup(...stoneLantern(2.9 + rnd() * 0.4), { x, z: zz, yaw: (rnd() - 0.5) * 0.3 });
    lanterns.push([x, zz]);
  }
  if (C.lanterns) for (const [x, z] of lanterns) H.lamp(x, 2.6, z + 0.3, 0.6, 8);
  if (C.lanterns) {
    // festival strings along the courtyard's sides and across the path's foot
    for (const [x, z, yaw, w] of [[YARD.x - 7.8, YARD.z - 2.5, 1.25, 6.5], [YARD.x + 8.6, YARD.z - 3.5, -1.2, 6.5], [YARD.x - 3.5, YARD.z - 5.6, 0.12, 5.5]]) {
      popup(...lanternString(w, Math.round(w / 1.3)), { x, z, yaw }); H.lamp(x, 2.4, z, 0.7, 9); mark(x, z, 2);
    }
    for (const z of [YARD.z + 13, YARD.z + 24]) { const yaw = Math.atan(pathX(z + 0.5) - pathX(z - 0.5)); popup(...lanternString(5.6, 4), { x: pathX(z), z, yaw }); }
  }

  for (const [x, z] of [[HALL.x - 2, HALL.z + 4], [HALL.x + 3, HALL.z + 4]]) H.lamp(x, 3, z, 0.8, 11);
  // jizo groups and small scenes along the path
  for (const [z, sd] of [[YARD.z + 12, 1], [YARD.z + 18.5, -1], [YARD.z + 26, 1]]) { const x = pathX(z) + sd * 4.4; for (let k = 0; k < 3; k++) popup(...jizo(), { x: x + k * 0.9 * sd, z: z + k * 0.35, yaw: -0.3 * sd }); popup(...mushrooms(), { x: x - sd * 0.9, z: z + 1.1 }); mark(x, z, 2.6); }
  // bamboo by the basin, deer in the wood
  popup(...bamboo(), { x: YARD.x + 11.5, z: YARD.z + 1, cross: true, sway: 0.5 }); mark(YARD.x + 11.5, YARD.z + 1, 2.5);
  for (const [dx, dz, y] of [[7, 3, -0.6], [-7, 9, 0.8]]) { const x = pathX(YARD.z + dz) + dx, z = YARD.z + dz; if (free(x, z)) { LIFE.creatures.push([popup(...deer(), { x, z, yaw: y, scale: 1.1 }), 'graze']); mark(x, z, 1.8); } }
  for (const z of toriiZ) mark(pathX(z), z, 3.5);

  // the fill: woods (high noise), moss groups (middle), clearings (low), only where the camera sees
  rnd = P2.rng(202);
  const cellSeed = (gx, gz, salt) => (Math.imul(Math.round(gx * 10), 73856093) ^ Math.imul(Math.round(gz * 10), 19349663) ^ Math.imul(salt, 83492791)) >>> 0;
  const ph = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
  const lush = (x, z) => 0.58 + 0.24 * Math.sin(x * 0.13 + ph[0]) * Math.sin(z * 0.15 + ph[1]) + 0.16 * Math.sin(x * 0.21 + z * 0.15 + ph[2]);
  const trees = [], placed = [];
  const tree = (x, z, scale = 1) => {
    if (rnd() < C.mix.cedar) { const h = between(10, 13.5); popup(cedarOutline(h * 0.42, h), paintCedar(P2.shade(C.cedar, (rnd() - 0.5) * 0.12)), { x, z, cross: true, sway: 0.35, scale }); }
    else { const i = Math.floor(rnd() * 3), h = between(8, 10); popup(crownOutline(h * 0.8, h), paintBroad(C.broad[i], C.broadAcc[i], { star: !!C.maple }), { x, z, cross: true, sway: 0.6, scale }); }
  };
  const DRESS = ['moss', 'moss', 'rock', 'fern', 'fern', 'mushrooms', 'stele', 'flowers'];
  const dress = (k, x, z, s) => {
    if (k === 'moss') return mossBush(x, z, { scale: s });
    if (k === 'flowers') { LIFE.flowers.push([x, z]); return mossBush(x, z, { scale: s * 0.8, flowers: [C.flower, C.flowerB] }); }
    const f = { rock: mossRock, fern, mushrooms, stele }[k]; popup(...f(), { x, z, yaw: (rnd() - 0.5) * 0.6, scale: s, sway: k === 'fern' ? 0.5 : 0 });
  };
  const group = (x, z, n) => { const kinds = []; while (kinds.length < n) { const k = DRESS[Math.floor(rnd() * DRESS.length)]; if (!kinds.includes(k) || k === 'moss') kinds.push(k); }
    clusterLayout(x, z, { n, size: 5.5, seed: Math.round(x * 13 + z * 7) & 1023 }).forEach((c, i) => { if (free(c.x, c.z, 0.2)) dress(kinds[i], c.x, c.z, c.scale); }); };
  for (let gz = -60; gz <= 30; gz += 3.2) for (let gx = -56; gx <= 56; gx += 3.2) {
    rnd = P2.rng(cellSeed(gx, gz, 19));
    const x = gx + (rnd() - 0.5) * 2.6, z = gz + (rnd() - 0.5) * 2.6, l = lush(x, z);
    if (!H.inFrame(x, z, 0.12, 4) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 3.0)) continue;
    if (l > 0.5 && free(x, z, 1.8) && trees.every(([tx, tz]) => Math.hypot(x - tx, z - tz) > 4.4)) { placed.push([x, z]); trees.push([x, z]); tree(x, z); }
    else if (l > 0.3 && free(x, z, 1.0)) { placed.push([x, z]); group(x, z, 3 + Math.floor(rnd() * 3)); }
  }
  // small fillers between groups
  for (let gz = -50; gz <= 24; gz += 2.2) for (let gx = -50; gx <= 50; gx += 2.2) {
    rnd = P2.rng(cellSeed(gx, gz, 69));
    const x = gx + (rnd() - 0.5) * 1.6, z = gz + (rnd() - 0.5) * 1.6;
    if (!H.inFrame(x, z, 0.05, 1) || lush(x, z) < 0.3 || !free(x, z, 0.4) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 1.9)) continue;
    placed.push([x, z]);
    const k = ['fern', 'mushrooms', 'rock', 'fern'][Math.floor(rnd() * 4)];
    dress(k, x, z, 0.6 + rnd() * 0.25);
  }
  // big blurred pieces over the bottom edge
  rnd = P2.rng(303);
  for (const [sx, dz, s] of [[-1.0, 5, 1.6], [-0.3, 7.5, 1.4], [0.95, 6.5, 1.7]]) { const p = H.groundAt(sx, -1); if (p) tree(p.x, p.z + dz, s); }
}

// ---- life ----------------------------------------------------------------------------------------------------------
if (!flags.TEST) {
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 41, wind: [0.9, 0.3] });
  if (CONCEPT === 'maple') life.fallers({ count: 70, cut: 'leaf', colors: ['#d9652e', '#c5432a', '#e9a23a', '#f0c050'], size: [0.22, 0.32], land: 9 });
  if (CONCEPT === 'snow') life.fallers({ count: 140, cut: 'flake', colors: ['#ffffff', '#f2f4f6'], size: [0.1, 0.16], fall: [0.5, 0.8], land: 6 });
  if (CONCEPT === 'moss') { life.motes({ count: 40, colors: ['#f4ecc0', '#e8f0c8'] }); life.mist({ count: 6, alpha: 0.12, color: '#eef0e2' }); }
  if (CONCEPT === 'lantern') { life.flyers({ count: 26, colors: ['#ffe68a', '#f6f0a0'], glow: 1, size: 0.12, cut: 'disc', roam: 3, anchors: lanterns.slice(0, 10), day: 1, night: 1 }); life.mist({ count: 6, alpha: 0.1, color: '#8fa0c8' }); }
  if (CONCEPT !== 'lantern' && CONCEPT !== 'snow') life.flock({ size: 5, height: 4, colors: ['#f6f1e6', '#e9e2d4'] });
  if (CONCEPT === 'moss') life.flyers({ count: 8, colors: ['#fff6e0', '#c8d0f0'], anchors: LIFE.flowers.slice(0, 8), roam: 1.4 });
  for (const [h, behaviour] of LIFE.creatures) life.critter(h.group, { behaviour, roam: 1.0 });
  life.setNight({ night: 1, golden: 0.2 }[flags.MOOD] ?? 0);
  life.reset(H.target);
  H.onStep((t, dt) => life.update(dt, H.target));
  H.onRestart(() => life.reset(H.target));
}

H.start();
