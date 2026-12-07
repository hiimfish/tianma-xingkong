// 紙旅人 · 秋日稻田村 — a paper traveller walks an autumn rice-paddy village (WASD). Houses lie folded flat in the
// printed ground and spring up on their hinges when he comes near, folding down again when he leaves.
//
// PAPER SPEC
// BRIEF    autumn rice-paddy village, late afternoon warmth; a small paper traveller (straw kasa hat, indigo cloak,
//          staff, cloth bundle); WASD; houses pop up from the ground as he approaches. No references.
// SUBJECT  golden standing rice in torn-paper paddies beside harvested stubble, drying racks and straw stacks; farm
//          houses (plaster + dark timber, thatch or slate tile) that rise only for the traveller.
// STOCK    cream cardstock, quiet fibre.
// PALETTE  ground '#d3c39a' / levee grass '#b9b07a'; lead: rice gold '#e3b347' '#c99a35', persimmon '#e47a2a',
//          maple '#c2432e'; accents: indigo '#34507a', cedar '#4d6a4a'; plaster '#efe2c6', timber '#5a3a24';
//          ink '#33241a'; shadow leak '#a35a28'; haze '#d9bf8c'.
// LIGHT    harness day key (warm, from the upper left, ~50 deg up), fill 1/4, warm amber shadows.
// LENS     harness default (fov 26, pitch 47, sharp band ~0.3 + ramp).
// GROUND   pale straw levees; torn gold paddies with stalk rows printed; harvested stubble patches; a winding earth lane.
// LAYOUT   the lane runs from the lower right up to the upper left; 8 houses off it, each with a persimmon tree and
//          a door scene; paddies everywhere else on a skewed grid, levees between; groves; far layered hills.
// MOTION   world rises at start; houses (+ their door props) on proximity: open < 10 units, fold > 13.5.
// LIFE     falling persimmon / maple / ginkgo leaves, red dragonflies over the paddies, crows crossing, smoke from
//          the kitchen vents of risen houses, hens pecking, a cat, cloud shadows; a puff of leaves when a house pops.
// LAKE     east of the village, down a footpath: slate-teal printed water ('#5d93a3' / deep '#3b6b7e'), a pale torn
//          bank, lily pads and floating leaves; a plank jetty (open posts construction) with a bucket and a creel, a
//          moored boat; cattails, pampas, rocks; flat paper fish (carp, koi) swim under the surface and scatter from the
//          traveller, one leaps now and then (rings + splash); a heron wades, ducks drift, foxes (shy) on the far bank.
// TYPES    rice rows + props: single cards facing the camera (stamped prints); trees + straw stacks: slotted crosses;
//          houses: box folds; hills: nested sails; hero: T-card paper model.
// SOUND    harness flaps + footsteps.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, layeredCard, clusterLayout, boxFold, platform } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';
import { createFishing } from './fishing.js';

const C = {
  ground: '#d3c39a', levee: '#b9b07a', leveeB: '#c8bd86', lane: '#ead8ae', laneDark: '#b89a68',
  paddy: '#b99a3e', paddyWet: '#9c8a48', stubble: '#dcc890', rice: '#e3b347', riceB: '#c99a35', riceStem: '#9a8a3a',
  persimmon: '#e47a2a', persLeaf: '#a8552a', maple: '#c2432e', mapleB: '#e0702e', ginkgo: '#e0b437', cedar: '#4d6a4a', cedarB: '#62805a',
  trunk: '#5e3c26', plaster: '#efe2c6', timber: '#5a3a24', thatch: '#b08a4c', tile: '#5f6a7a', shoji: '#f6ecd2',
  indigo: '#34507a', straw: '#d9b35c', ink: '#33241a', stone: '#a9a196', cosmos: '#e07aa0', hill: '#9a6a3e',
};
const D = P2.draw2;

// ---- the lane: the leading line, from the lower right up to the upper left, bending as it goes -------------------
const lane = P2.pathLine([[22, 30], [15, 14], [8, 4], [5, -4], [-2, -11], [-6, -19], [-15, -27], [-22, -36], [-25, -46], [-36, -58], [-48, -72]]);
// ---- the lake, east of the village: a torn-edged pond of slate-teal paper, reached by a footpath off the lane --------
// (a future fishing spot: a jetty on its west shore, fish under the surface, reeds, a heron, ducks, foxes on the far bank)
const LAKE = { x: 46, z: -14, rx: 12, rz: 8.5 };
const lakeR = (a) => 1 + 0.08 * Math.sin(3 * a + 1) + 0.05 * Math.sin(5 * a + 0.4);
const lakeK = (x, z) => { const u = (x - LAKE.x) / LAKE.rx, v = (z - LAKE.z) / LAKE.rz; return Math.hypot(u, v) / lakeR(Math.atan2(v, u)); };   // < 1: in the water
const inLake = (x, z, k = 1) => lakeK(x, z) < k;
const lakeAt = (a, k = 1) => [LAKE.x + Math.cos(a) * LAKE.rx * lakeR(a) * k, LAKE.z + Math.sin(a) * LAKE.rz * lakeR(a) * k];
const lakePts = (k = 1) => Array.from({ length: 72 }, (_, i) => lakeAt(i / 72 * 6.283, k));
// what stands round the bank: [kind, angle round the lake (+ toward the viewer), distance in lake radii]
const LAKE_BANK = [['reeds', -2.5, 1.02], ['susuki', -2.2, 1.2], ['reeds', -1.95, 1.03], ['rock', -1.72, 1.1], ['reeds', -1.3, 1.02], ['susuki', -1.0, 1.2],
  ['reeds', -0.62, 1.03], ['rock', -0.3, 1.1], ['reeds', 0.05, 0.98], ['susuki', 0.38, 1.18], ['reeds', 0.75, 1.03], ['rock', 1.15, 1.1],
  ['tuft', 1.5, 1.12], ['tuft', 1.85, 1.1], ['rock', 2.2, 1.1], ['tuft', 2.5, 1.12], ['reeds', -2.85, 1.04]];
const LAKE_TREES = [['maple', -2.25, 1.5], ['cedar', -2.7, 1.8], ['ginkgo', -1.6, 1.55], ['maple', -1.0, 1.5], ['persimmon', -0.4, 1.6], ['cedar', 0.2, 1.8], ['ginkgo', 0.65, 1.6], ['maple', -1.9, 2.0]];
const lakePath = P2.pathLine([[12, 9], [19, 6], [25, 1], [29, -5], [31, -10], [32.6, -14]]);
const laneDist = (x, z) => Math.min(lane.dist(x, z), lakePath.dist(x, z) + 0.4);
const HERO_AT = (() => { let best = null; for (const [x, z] of lane.pts) if (!best || Math.abs(z - 2) < Math.abs(best[1] - 2)) best = [x, z]; return [best[0] - 0.4, best[1]]; })();

const H = createHarness({
  ground: C.ground, play: true, heroHeight: 3.6,
  autoOpen: false,   // no folding: a click never folds the world flat; the world rises once by the cue below
  view: { pitch: 47, dist: 62, target: [HERO_AT[0] - 6, 1.5, HERO_AT[1] - 9] },
  bounds: { x0: -84, x1: 98, z0: -96, z1: 40 },
  walkArea: { x0: -40, x1: 64, z0: -50, z1: 14 }, subject: HERO_AT,
  light: { leak: '#a35a28' },
  lens: { haze: '#d9bf8c', aoTint: '#5a3214', greenDesat: 0.2 },
});
const { walk, flags } = H;

// ---- houses and paddies are placed first (the ground prints them) --------------------------------------------------
const HOUSES = [
  { x: 16, z: -2, roof: 'thatch' }, { x: -3, z: 2, roof: 'tile' }, { x: 9, z: -15, roof: 'thatch' }, { x: -13, z: -8, roof: 'thatch' },
  { x: -1, z: -28, roof: 'tile' }, { x: -25, z: -20, roof: 'thatch' }, { x: -11, z: -40, roof: 'thatch' }, { x: -34, z: -33, roof: 'tile' },
];
for (const h of HOUSES) { h.yaw = Math.max(-0.45, Math.min(0.45, (lane.pts.reduce((b, p) => (Math.hypot(p[0] - h.x, p[1] - h.z) < Math.hypot(b[0] - h.x, b[1] - h.z) ? p : b))[0] - h.x) * 0.04)); if (laneDist(h.x, h.z) < 6) console.warn('house too close to the lane', h); }
const nearHouse = (x, z, r) => HOUSES.some((h) => Math.hypot(x - h.x, z - h.z) < r);

let rnd = P2.rng(11);
const PADDIES = [];
{
  const CW = 10, CD = 7.6, sk = 0.12;       // a skewed grid of cells; levees between them
  for (let j = -12; j <= 5; j++) for (let i = -9; i <= 10; i++) {
    const cx = i * CW + j * CD * sk + (rnd() - 0.5) * 1.2, cz = j * CD + (rnd() - 0.5) * 0.8;
    const w = CW - 1.8 - rnd() * 1.0, d = CD - 1.7 - rnd() * 0.6, a = (rnd() - 0.5) * 0.08;
    const reach = Math.hypot(w, d) / 2;
    if (laneDist(cx, cz) < reach + 0.6 || nearHouse(cx, cz, reach + 4.6)) continue;
    if (lakeK(cx, cz) < (cz < LAKE.z + 3 || cx > LAKE.x + 4 ? 2.5 : 1.25) + reach / 10) continue;   // a grassy bank near; a wood on the far and east sides
    if (Math.hypot(cx - HERO_AT[0], cz - HERO_AT[1]) < reach + 1.5) continue;
    PADDIES.push({ x: cx, z: cz, w, d, a, standing: rnd() < 0.66, seed: Math.floor(rnd() * 1e6) });
  }
}
const local = (p, x, z) => { const dx = x - p.x, dz = z - p.z, c = Math.cos(p.a), s = Math.sin(p.a); return [dx * c + dz * s, -dx * s + dz * c]; };
const inPaddy = (p, x, z, m = 0) => { const [u, v] = local(p, x, z); return Math.abs(u) < p.w / 2 + m && Math.abs(v) < p.d / 2 + m; };
const anyPaddy = (x, z, m = 0) => PADDIES.some((p) => inPaddy(p, x, z, m));
const corners = (p, k = 1) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([su, sv]) => { const u = su * p.w / 2 * k, v = sv * p.d / 2 * k, c = Math.cos(p.a), s = Math.sin(p.a); return [p.x + u * c - v * s, p.z + u * s + v * c]; });

// ---- 1. the printed ground ----------------------------------------------------------------------------------------
H.printGround(({ g, ppu, X, Z, rnd: r, washes, torn, bandOf, line, drifts, water }) => {
  washes([C.leveeB, C.leveeB, C.levee, C.ground, '#d9c79a']);
  for (const p of PADDIES) {
    // a torn rim of pale paper, then the paddy sheet: wet olive-gold under standing rice, pale stubble once cut
    const rough = (k) => { const pts = []; corners(p, k).forEach((a, i, all) => { const b = all[(i + 1) % 4]; for (let t = 0; t < 1; t += 0.125) pts.push([a[0] + (b[0] - a[0]) * t + (r() - 0.5) * 0.25, a[1] + (b[1] - a[1]) * t + (r() - 0.5) * 0.25]); }); return pts; };
    torn(rough(1.04), '#efe2bc');
    torn(rough(1.0), p.standing ? C.paddy : C.stubble, 'rgba(250,240,215,0.45)');
    g.save(); g.translate(X(p.x), Z(p.z)); g.rotate(p.a);
    if (p.standing) {   // furrow shade between the planted rows, and the wet glint of the water between them
      for (let v = -p.d / 2 + 0.7; v < p.d / 2 - 0.3; v += 1.3) {
        g.fillStyle = P2.rgba(C.paddyWet, 0.55); g.fillRect((-p.w / 2 + 0.3) * ppu, (v - 0.25) * ppu, (p.w - 0.6) * ppu, 0.5 * ppu);
        g.fillStyle = P2.rgba('#f4e8c4', 0.35); g.fillRect((-p.w / 2 + 0.5) * ppu, (v + 0.3) * ppu, (p.w - 1) * ppu, 0.08 * ppu);
      }
    } else {           // stubble: rows of short cut stalks
      for (let v = -p.d / 2 + 0.5; v < p.d / 2 - 0.2; v += 0.7) for (let u = -p.w / 2 + 0.4; u < p.w / 2 - 0.2; u += 0.45) {
        g.fillStyle = P2.rgba(r() < 0.5 ? '#a88a4a' : '#8f7a40', 0.7); g.beginPath(); g.ellipse((u + (r() - 0.5) * 0.12) * ppu, (v + (r() - 0.5) * 0.12) * ppu, 0.09 * ppu, 0.06 * ppu, 0, 0, 7); g.fill();
      }
      for (let k = 0; k < 14; k++) { g.strokeStyle = P2.rgba('#f2dca0', 0.8); g.lineWidth = 0.08 * ppu; const u = (r() - 0.5) * p.w * 0.9, v = (r() - 0.5) * p.d * 0.9, a = r() * 3; g.beginPath(); g.moveTo((u - Math.cos(a) * 0.4) * ppu, (v - Math.sin(a) * 0.4) * ppu); g.lineTo((u + Math.cos(a) * 0.4) * ppu, (v + Math.sin(a) * 0.4) * ppu); g.stroke(); }
    }
    g.restore();
  }
  // the lake: a pale torn bank, slate-teal water stepped deeper toward the middle, long pale ripple dashes with the
  // wind; lily pads gathered in the shallows and fallen autumn leaves floating on it
  water(lakePts(1), { colors: ['#5d93a3', null], rim: '#efe2bc', rimPts: lakePts(1.075), marks: 'none' });
  torn(lakePts(0.8), P2.rgba('#4d8292', 0.5), 'rgba(0,0,0,0)'); torn(lakePts(0.55), P2.rgba('#3b6b7e', 0.5), 'rgba(0,0,0,0)');   // deeper toward the middle
  // reflections of the far bank: the trees and cattails printed upside-down into the water as soft, ripple-broken strokes
  for (const [kind, a] of [...LAKE_TREES, ...LAKE_BANK.filter(([k]) => k === 'reeds')]) {
    if (Math.sin(a) > 0.2) continue;   // only what stands on the far (north) and side banks mirrors toward the viewer
    const [x0, z0] = lakeAt(a, 0.97), tall = kind === 'reeds' ? 1.6 : kind === 'cedar' ? 4.2 : 3.4, wide = kind === 'reeds' ? 0.9 : 2.0;
    const col = { maple: '#b2503a', ginkgo: '#c8a848', persimmon: '#b86a3a', cedar: '#3f5e52', reeds: '#566a40' }[kind];
    for (let s = 0.15; s < tall; s += 0.22) {
      const w = wide * (kind === 'cedar' ? 0.4 + 0.6 * (s / tall) : Math.sin(Math.PI * Math.min(1, s / tall + 0.1))) * (0.8 + r() * 0.3), zz = z0 + s;
      if (!inLake(x0, zz, 0.94)) continue;
      g.fillStyle = P2.rgba(col, 0.5 * (1 - s / tall * 0.5)); g.fillRect(X(x0 - w / 2 + (r() - 0.5) * 0.25), Z(zz), w * ppu, 0.13 * ppu);
    }
  }
  g.lineCap = 'round';   // long pale ripple dashes with the wind, over it all
  for (let k = 0; k < 95; k++) { const [x, z] = lakeAt(r() * 6.283, Math.sqrt(r()) * 0.9), a = 0.42 + (r() - 0.5) * 0.4, l = 0.5 + r() * 1.1;
    g.strokeStyle = 'rgba(246,238,214,0.75)'; g.lineWidth = 0.11 * ppu; g.beginPath(); g.moveTo(X(x - Math.cos(a) * l / 2), Z(z - Math.sin(a) * l / 2)); g.lineTo(X(x + Math.cos(a) * l / 2), Z(z + Math.sin(a) * l / 2)); g.stroke(); }
  line(lakePts(0.985).concat([lakePts(0.985)[0]]), 0.12, P2.rgba('#2f4f5a', 0.45));   // a thin darker waterline under the bank
  for (const [a0, a1, k0, n] of [[-1.3, -0.4, 0.78, 9], [0.1, 0.7, 0.8, 7], [2.5, 2.9, 0.82, 4]]) for (let i = 0; i < n; i++) {
    const [x, z] = lakeAt(a0 + r() * (a1 - a0), k0 + r() * 0.14), rr = (0.35 + r() * 0.3) * ppu, cut = r() * 6.28, yel = r() < 0.35;
    g.fillStyle = yel ? '#b0a24e' : '#6f8a4a'; g.beginPath(); g.moveTo(X(x), Z(z)); g.arc(X(x), Z(z), rr, cut + 0.35, cut + 6.28); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(40,52,30,0.45)'; g.lineWidth = 0.04 * ppu; g.stroke();
    g.fillStyle = 'rgba(240,236,190,0.35)'; g.beginPath(); g.ellipse(X(x) - rr * 0.25, Z(z) - rr * 0.3, rr * 0.35, rr * 0.18, -0.5, 0, 7); g.fill();
    if (r() < 0.2) { g.fillStyle = '#f4dfe0'; P2.fillLeaf(g, X(x) + rr * 0.2, Z(z), rr * 0.6, -1.2, 0.5); P2.fillLeaf(g, X(x) + rr * 0.2, Z(z), rr * 0.6, -1.9, 0.5); }
  }
  for (let k = 0; k < 70; k++) { const [x, z] = lakeAt(r() * 6.283, Math.sqrt(r()) * 0.9); g.fillStyle = [C.persimmon, C.maple, C.ginkgo, '#a8452a'][Math.floor(r() * 4)]; P2.fillLeaf(g, X(x), Z(z), (0.28 + r() * 0.14) * ppu, r() * 6.28, 0.32); }
  // yards: a pale trodden patch before each house
  for (const h of HOUSES) { const pts = []; for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283, rr = 1 + 0.08 * Math.sin(a * 3 + h.x) + 0.05 * Math.sin(a * 7); pts.push([h.x + Math.cos(a) * 5.2 * rr, h.z + 1 + Math.sin(a) * 3.8 * rr]); } torn(pts, P2.rgba(C.lane, 0.85)); }
  // the lane: a torn pale-earth strip, two cart ruts, grit
  torn(bandOf(lane.pts, 1.9), C.lane);
  for (const s of [-0.75, 0.75]) line(lane.pts.map(([x, z], i, a) => { const b = a[Math.min(a.length - 1, i + 1)], c0 = a[Math.max(0, i - 1)], dx = b[0] - c0[0], dz = b[1] - c0[1], l = Math.hypot(dx, dz) || 1; return [x - dz / l * s, z + dx / l * s]; }), 0.22, P2.rgba(C.laneDark, 0.45));
  torn(bandOf(lakePath.pts, 1.35), C.lane);   // the footpath to the lake: narrower, one worn rut
  line(lakePath.pts, 0.18, P2.rgba(C.laneDark, 0.4));
  for (let k = 0; k < 3200; k++) { const i = Math.floor(r() * lane.pts.length), [x, z] = lane.pts[i]; const px = x + (r() - 0.5) * 3.2, pz = z + (r() - 0.5) * 3.2; if (laneDist(px, pz) > 1.6) continue; g.fillStyle = r() < 0.6 ? P2.rgba(C.laneDark, 0.5) : 'rgba(255,246,226,0.7)'; g.beginPath(); g.ellipse(X(px), Z(pz), 0.08 * ppu, 0.06 * ppu, r() * 3, 0, 7); g.fill(); }
  // grass ticks and fallen leaves in drifts on the levees
  drifts((x, y) => {
    const wx = H.bounds.x0 + x / ppu, wz = H.bounds.z0 + y / ppu;
    if (anyPaddy(wx, wz, 0.2) || laneDist(wx, wz) < 2 || inLake(wx, wz, 1.08)) return;
    if (r() < 0.7) { g.strokeStyle = P2.rgba(r() < 0.5 ? '#7d7a44' : '#9a9452', 0.75); g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y - 5 - r() * 5); g.stroke(); }
    else { g.fillStyle = [C.persimmon, C.maple, C.ginkgo, '#a8452a'][Math.floor(r() * 4)]; P2.fillLeaf(g, x, y, 5 + r() * 3, r() * 6.28, 0.32); }
  });
});

// ---- 2. the pieces: each a silhouette + a layered print designed for this world ------------------------------------
rnd = P2.rng(101);
const between = (a, b) => a + rnd() * (b - a);
const leafBatch = (n, region, L, wf = 0.3, r = rnd) => (g) => { for (let i = 0; i < n; i++) { const a = region(r); P2.fillLeaf(g, a[0], a[1], L * (0.8 + r() * 0.4), a[2] ?? r() * 6.283, wf); } };

// rice row: one card of a planted row, stalks bowing under golden heads (stamped: 4 prints, many cards)
function riceRow(seed, w = 4.4, h = 1.75) {
  const r = P2.rng(seed), heads = [];
  for (let x = -w / 2 + 0.2; x < w / 2 - 0.15; x += 0.3 + r() * 0.08) heads.push([x, h * (0.66 + r() * 0.12), (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.5)]);
  const pts = P2.fromDrawing((g) => { D.rect(g, -w / 2 + 0.1, 0, w - 0.2, h * 0.62); for (const [x, y, t] of heads) D.ell(g, x + t * 0.08, y, 0.12, 0.3, t * 0.5); }, { w: w + 0.4, h: h + 0.2, name: 'rice row' });
  const paint = (P) => {
    const { box } = P;
    P.gradient(P2.shade(C.riceB, 0.12), '#7d6a2c', 0);
    P.felt(0.4);
    P.layer((g) => { for (let x = box.x0 + 0.05; x < box.x1; x += 0.11) { g.fillStyle = r() < 0.5 ? '#a4923e' : '#b8a248'; P2.fillLeaf(g, x, box.y0, h * (0.5 + r() * 0.2), Math.PI / 2 + (r() - 0.5) * 0.5, 0.09); } }, '#a4923e', { lip: 0.6, depth: 0.6 });
    P.layer((g) => { for (const [x, y, t] of heads) { g.fillStyle = r() < 0.3 ? C.riceB : C.rice; g.beginPath(); g.ellipse(x + t * 0.08, y, 0.11, 0.28, t * 0.5, 0, 7); g.fill(); } }, C.rice, { lip: 1, depth: 0.8 });
    P.marks('tick', { color: '#9a6a1e', alpha: 0.5, size: 0.07, angle: 0.3, region: { ...box, y0: box.y0 + box.h * 0.5 } });
    P.marks('dot', { color: '#fff2c4', alpha: 0.55, size: 0.05, density: 0.5, region: { ...box, y0: box.y0 + box.h * 0.6 } });
    P.innerShade('#4a3410', { alpha: 0.35, blurPx: 8 });
  };
  return [pts, paint];
}

// trees: a crown of overlapping lobes on a trunk; leaves cut as big countable layers, fruit on top
function tree({ w, h, crown, mid, leaves, fruit = null, trunkH = 0.3, narrow = 1, n = 7 }) {
  const r = P2.rng(Math.floor(rnd() * 1e6)), blobs = [];
  const cy = h * (trunkH + (1 - trunkH) / 2), ry = h * (1 - trunkH) / 2;
  for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + r() * 0.5; blobs.push([Math.cos(a) * w * 0.26 * narrow, cy + Math.sin(a) * ry * 0.48, w * (0.2 + r() * 0.07) * narrow, ry * (0.42 + r() * 0.12)]); }
  blobs.push([0, cy, w * 0.34 * narrow, ry * 0.8]);
  const trunk = (g) => { D.rect(g, -w * 0.045, 0, w * 0.09, h * trunkH + ry * 0.4); D.poly(g, [[-w * 0.04, h * trunkH * 0.7], [-w * 0.2, h * trunkH + ry * 0.3], [-w * 0.15, h * trunkH + ry * 0.35], [w * 0.01, h * trunkH * 0.9]]); };
  const pts = P2.roughen(P2.fromDrawing((g) => { trunk(g); for (const [x, y, rx, ryy] of blobs) D.ell(g, x, y, rx, ryy); }, { w: w * 1.1, h: h * 1.05, name: 'tree' }), r, { amp: 0.03 });
  const paint = (P) => {
    P.fill(C.trunk); P.felt(0.5);
    P.layer((g) => { for (const [x, y, rx, ryy] of blobs) { g.beginPath(); g.ellipse(x, y, rx, ryy, 0, 0, 7); g.fill(); } }, crown, { lip: 0.8 });
    P.layer((g) => { for (const [x, y, rx, ryy] of blobs.slice(0, -1)) { g.beginPath(); g.ellipse(x - rx * 0.12, y + ryy * 0.18, rx * 0.62, ryy * 0.55, 0, 0, 7); g.fill(); } }, mid, { lip: 1 });
    leaves.forEach((col, k) => P.layer(leafBatch(10 + k * 3, (rr) => { const b = blobs[Math.floor(rr() * blobs.length)]; return [b[0] + (rr() - 0.5) * b[2] * 1.4, b[1] + (rr() - 0.5) * b[3] * 1.3]; }, w / 7, 0.34, r), col, { lip: 1, depth: 0.8 }));
    if (fruit) {
      const fr = []; for (let i = 0; i < 16; i++) { const b = blobs[Math.floor(r() * blobs.length)]; fr.push([b[0] + (r() - 0.5) * b[2] * 1.3, b[1] + (r() - 0.5) * b[3] * 1.2]); }
      P.layer((g) => { for (const [x, y] of fr) { g.beginPath(); g.arc(x, y, w * 0.045, 0, 7); g.fill(); } }, fruit, { lip: 1.2, depth: 0.9 });
      P.draw((g) => { g.fillStyle = '#3e4a22'; for (const [x, y] of fr) { g.beginPath(); g.ellipse(x, y + w * 0.04, w * 0.022, w * 0.011, 0, 0, 7); g.fill(); } });
    }
    P.innerShade('#3a1e0c', { alpha: 0.35, blurPx: 10 });
  };
  return [pts, paint];
}
const K = {
  persimmon: () => tree({ w: between(5.4, 6.4), h: between(6.6, 7.6), crown: '#7a4a28', mid: C.persLeaf, leaves: ['#c4672e', '#d9a03a'], fruit: '#f39028' }),
  maple: () => tree({ w: between(5.8, 6.6), h: between(6.8, 8), crown: '#9a2e24', mid: C.maple, leaves: [C.mapleB, '#e89a3a'], n: 8 }),
  ginkgo: () => tree({ w: between(4.4, 5), h: between(8.5, 9.8), crown: '#b9872a', mid: C.ginkgo, leaves: ['#f2cf52', '#fbe6a0'], narrow: 0.85, trunkH: 0.22 }),
  cedar: () => { const h = between(8.5, 10.5), w = h * 0.5, tiers = 5;
    const pts = P2.fromDrawing((g) => { D.rect(g, -0.25, 0, 0.5, h * 0.2); for (let i = 0; i < tiers; i++) { const y = h * (0.14 + i * 0.16), tw = w * (1 - i * 0.17); D.poly(g, [[-tw / 2, y], [tw / 2, y], [tw * 0.12, y + h * 0.26], [-tw * 0.12, y + h * 0.26]]); } }, { w: w + 0.5, h: h * 1.08, name: 'cedar' });
    return [pts, (P) => { const { box } = P; P.fill(C.trunk); P.felt(0.5);
      for (let i = 0; i < tiers; i++) { const y = h * (0.14 + i * 0.16), tw = w * (1 - i * 0.17); P.layer([[-tw / 2, y], [tw / 2, y], [tw * 0.12, y + h * 0.26], [-tw * 0.12, y + h * 0.26]], i % 2 ? C.cedar : C.cedarB, { lip: 1, rim: 0.4 }); }
      P.marks('scallop', { color: '#2f4a32', alpha: 0.45, size: 0.12, region: { ...box, y0: box.y0 + box.h * 0.15 } });
      P.marks('dot', { color: '#cfd9a0', alpha: 0.35, size: 0.05, density: 0.4 }); P.innerShade('#1a2a18', { alpha: 0.4, blurPx: 10 }); }]; },
  bush: () => { const w = between(3.6, 4.8), col = rnd() < 0.5 ? '#6f7a3e' : '#8a5a2e', r = P2.rng(Math.floor(rnd() * 1e6));
    return [P2.roughen(P2.shape.mound(r, { w, h: w * 0.55, lobes: 6, depth: 0.2 }), r), (P) => { const { box } = P; P.gradient(P2.shade(col, 0.1), P2.shade(col, -0.2), 0); P.felt(0.5);
      P.layer(leafBatch(22, (rr) => [box.x0 + rr() * box.w, box.y0 + box.h * (0.25 + rr() * 0.7)], w / 7, 0.34, r), P2.shade(col, 0.25), { lip: 1 });
      P.layer(leafBatch(8, (rr) => [box.x0 + rr() * box.w, box.y0 + box.h * (0.4 + rr() * 0.5)], w / 8, 0.34, r), rnd() < 0.5 ? C.mapleB : C.ginkgo, { lip: 1 });
      P.innerShade('#2a1a0a', { alpha: 0.4, blurPx: 8 }); }]; },
  susuki: () => { const r = P2.rng(Math.floor(rnd() * 1e6)), n = 9, h = between(2.6, 3.2), blades = [];
    for (let i = 0; i < n; i++) blades.push([(i - (n - 1) / 2) * 0.16, Math.PI / 2 + (i - (n - 1) / 2) * 0.12 + (r() - 0.5) * 0.15, h * (0.6 + r() * 0.4)]);
    const plume = (g, [x, a, L]) => { const tx = x + Math.cos(a) * L * 0.62, ty = Math.sin(a) * L * 0.62, d = a - 0.55; P2.fillLeaf(g, tx, ty, L * 0.42, d, 0.2); };
    const pts = P2.fromDrawing((g) => { D.rect(g, -0.7, 0, 1.4, 0.35, 0.15); for (const b of blades) { P2.fillLeaf(g, b[0], 0, b[2], b[1], 0.06); plume(g, b); } }, { w: 4.4, h: h + 0.6, name: 'susuki' });
    return [pts, (P) => { P.fill('#8a8a4a'); P.felt(0.4); P.layer((g) => { for (const b of blades) P2.fillLeaf(g, b[0], 0, b[2] * 0.85, b[1] + 0.1, 0.07); }, '#a9a45a', { lip: 0.8 });
      P.layer((g) => { for (const b of blades) plume(g, b); }, '#d6b48c', { lip: 1, depth: 0.7 }); P.marks('tick', { color: '#b07a5a', alpha: 0.5, size: 0.05, angle: 0.9, region: { ...P.box, y0: P.box.y0 + P.box.h * 0.45 } }); P.innerShade('#3a2a10', { alpha: 0.3, blurPx: 6 }); }]; },
  cosmos: () => { const r = P2.rng(Math.floor(rnd() * 1e6)), w = between(2.6, 3.4), fl = [];
    for (let i = 0; i < 9; i++) fl.push([(r() - 0.5) * w * 0.8, w * (0.38 + r() * 0.28), 0.24 + r() * 0.08, ['#e07aa0', '#f6ead6', '#c2456e'][Math.floor(r() * 3)]]);
    const pts = P2.fromDrawing((g) => { D.rect(g, -w * 0.42, 0, w * 0.84, w * 0.3, w * 0.14); for (const [x, y, rr] of fl) { D.ell(g, x, y, rr, rr); D.rect(g, x - 0.04, 0, 0.08, y); } }, { w: w + 1.0, h: w * 0.75 + 0.6, name: 'cosmos' });
    return [pts, (P) => { const { box } = P; P.gradient('#7f8a46', '#55602e', 0); P.felt(0.4); P.layer(leafBatch(18, (rr) => [box.x0 + rr() * box.w, box.y0 + rr() * box.h * 0.55, Math.PI / 2 + (rr() - 0.5) * 1.4], w / 6, 0.12, r), '#93a052', { lip: 0.8 });
      P.layer((g) => { for (const [x, y, rr, c] of fl) P2.motif.flower(g, x, y, rr * 1.05, c, '#f2c03c'); }, C.cosmos, { lip: 1 }); P.innerShade('#2a2a10', { alpha: 0.3, blurPx: 6 }); }]; },
  tuft: () => { const r = P2.rng(Math.floor(rnd() * 1e6)); const pts = P2.shape.mound(r, { w: 2.6, h: 1.5, lobes: 7, depth: 0.42 });
    return [pts, (P) => { P.gradient('#a8a45c', '#6e7038', 0); P.felt(0.4); P.marks('tick', { color: '#4e5428', alpha: 0.55, size: 0.12, angle: 0.2 }); P.marks('tick', { color: '#e0d49a', alpha: 0.4, size: 0.1, angle: -0.3 }); P.innerShade('#2a2a10', { alpha: 0.35, blurPx: 6 }); }]; },
  strawStack: () => { const h = between(2.8, 3.4); return P2.drawnPiece((g, ink) => {
      g.fillStyle = ink('#b8923e'); D.poly(g, [[-0.85, 0], [0.85, 0], [0.55, h * 0.42], [-0.55, h * 0.42]]);
      g.fillStyle = ink(C.straw); D.poly(g, [[-0.62, h * 0.36], [0.62, h * 0.36], [0.08, h * 0.92], [-0.08, h * 0.92]]);
      g.fillStyle = ink('#e8c878'); D.poly(g, [[-0.2, h * 0.8], [0.2, h * 0.8], [0, h]]);
      g.fillStyle = ink('#6e4a22', 'print'); D.rect(g, -0.6, h * 0.36, 1.2, 0.08); D.rect(g, -0.3, h * 0.72, 0.6, 0.07);
      g.fillStyle = ink('#f3dea0', 'print'); for (let i = 0; i < 9; i++) D.rect(g, -0.7 + i * 0.17, 0.05, 0.04, h * 0.3);
    }, { w: 2, h: h + 0.1, name: 'straw stack' }); },
  hasa: () => { const w = between(5.2, 6.4); return P2.drawnPiece((g, ink) => {
      g.fillStyle = ink(C.timber); for (const s of [-1, 1]) { D.poly(g, [[s * w / 2 - 0.35, 0], [s * w / 2 - 0.2, 0], [s * w / 2 + 0.15, 2.7], [s * w / 2, 2.7]]); D.poly(g, [[s * w / 2 + 0.2, 0], [s * w / 2 + 0.35, 0], [s * w / 2 - 0.0, 2.7], [s * w / 2 - 0.15, 2.7]]); }
      D.rect(g, -w / 2 - 0.2, 2.3, w + 0.4, 0.14);
      const n = Math.round(w / 0.5);
      g.fillStyle = ink(C.straw); for (let i = 0; i < n; i++) { const x = -w / 2 + 0.3 + i * (w - 0.6) / (n - 1); D.poly(g, [[x - 0.22, 2.42], [x + 0.22, 2.42], [x + 0.28, 1.0 + (i % 2) * 0.15], [x - 0.28, 1.0 + (i % 2) * 0.15]]); }
      g.fillStyle = ink('#c49a44', 'print'); for (let i = 0; i < n; i += 2) { const x = -w / 2 + 0.3 + i * (w - 0.6) / (n - 1); D.rect(g, x - 0.22, 1.7, 0.44, 0.07); }
      g.fillStyle = ink('#f3dea0', 'print'); for (let i = 1; i < n; i += 2) { const x = -w / 2 + 0.3 + i * (w - 0.6) / (n - 1); D.rect(g, x - 0.02, 1.15, 0.04, 1.1); }
    }, { w: w + 1.2, h: 2.9, name: 'hasa rack' }); },
  scarecrow: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#7a5a36'); D.rect(g, -0.07, 0, 0.14, 2.4); D.rect(g, -1.05, 1.95, 2.1, 0.12);
    g.fillStyle = ink('#a8452e'); D.poly(g, [[-0.95, 1.75], [0.95, 1.75], [0.95, 2.15], [0.4, 2.2], [0.35, 1.1], [-0.35, 1.1], [-0.4, 2.2], [-0.95, 2.15]]);
    g.fillStyle = ink('#34507a'); D.rect(g, -0.25, 1.4, 0.3, 0.3); D.rect(g, 0.55, 1.85, 0.28, 0.22);
    g.fillStyle = ink('#f1e4c4'); D.ell(g, 0, 2.48, 0.3, 0.3);
    g.fillStyle = ink(C.straw); D.poly(g, [[-0.75, 2.62], [0.75, 2.62], [0.1, 3.02], [-0.1, 3.02]]);
    g.fillStyle = ink('#33241a', 'print'); D.ell(g, -0.1, 2.5, 0.04, 0.05); D.ell(g, 0.1, 2.5, 0.04, 0.05); D.rect(g, -0.12, 2.34, 0.24, 0.03);
    g.fillStyle = ink('#e8c870', 'print'); for (const x of [-0.95, 0.95]) for (let k = 0; k < 4; k++) D.rect(g, x + (x < 0 ? -0.15 : 0.05), 1.92 + k * 0.05, 0.12, 0.025);
  }, { w: 2.4, h: 3.1, name: 'scarecrow' }),
  tawara: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#c9a456'); D.rect(g, -1.05, 0, 1, 0.62, 0.28); D.rect(g, 0.05, 0, 1, 0.62, 0.28); D.rect(g, -0.5, 0.55, 1, 0.62, 0.28);
    g.fillStyle = ink('#e2c272'); D.ell(g, -0.98, 0.31, 0.12, 0.28); D.ell(g, 1.0, 0.31, 0.12, 0.28); D.ell(g, 0.45, 0.86, 0.12, 0.28);
    g.fillStyle = ink('#6e4a22', 'print'); for (const [x, y] of [[-0.55, 0], [0.55, 0], [0, 0.55]]) { D.rect(g, x - 0.28, y + 0.02, 0.05, 0.58); D.rect(g, x + 0.23, y + 0.02, 0.05, 0.58); }
  }, { w: 2.4, h: 1.3, name: 'rice bales' }),
  cart: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(C.timber); D.rect(g, -1.3, 0.75, 2.6, 0.22); D.poly(g, [[1.2, 0.8], [2.2, 0.45], [2.25, 0.55], [1.25, 0.95]]);
    g.fillStyle = ink('#c9a456'); D.rect(g, -1.15, 0.95, 0.95, 0.55, 0.22); D.rect(g, -0.15, 0.95, 0.95, 0.55, 0.22);
    g.fillStyle = ink('#7a5232'); D.ell(g, -0.4, 0.62, 0.62, 0.62);
    g.fillStyle = ink('#b88a52'); D.ell(g, -0.4, 0.62, 0.44, 0.44);
    g.fillStyle = ink('#4a2e1a', 'print'); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI; D.poly(g, [[-0.4 + Math.cos(a) * 0.42, 0.62 + Math.sin(a) * 0.42], [-0.4 + Math.cos(a) * 0.42 + 0.03, 0.62 + Math.sin(a) * 0.42], [-0.4 - Math.cos(a) * 0.42 + 0.03, 0.62 - Math.sin(a) * 0.42], [-0.4 - Math.cos(a) * 0.42, 0.62 - Math.sin(a) * 0.42]]); }
    D.ell(g, -0.4, 0.62, 0.1, 0.1);
  }, { w: 4.8, h: 1.6, name: 'cart' }),
  pumpkins: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#4e6638'); D.ell(g, -0.45, 0.32, 0.5, 0.34); D.ell(g, 0.5, 0.3, 0.46, 0.31);
    g.fillStyle = ink('#e08a2c'); D.ell(g, 0.05, 0.62, 0.42, 0.3);
    g.fillStyle = ink('#3a2a18'); D.rect(g, 0.02, 0.88, 0.07, 0.16);
    g.fillStyle = ink('#2e4422', 'print'); for (const [x, y, rx] of [[-0.45, 0.32, 0.5], [0.5, 0.3, 0.46]]) for (const k of [-0.5, 0, 0.5]) D.rect(g, x + k * rx - 0.02, y - 0.25, 0.04, 0.5);
    g.fillStyle = ink('#f6c878', 'print'); D.ell(g, -0.08, 0.7, 0.12, 0.05);
  }, { w: 2.2, h: 1.1, name: 'pumpkins' }),
  fence: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#a88a4a'); for (let i = 0; i < 9; i++) D.rect(g, -2.4 + i * 0.6, 0, 0.16, 1.4 + (i % 2) * 0.12, 0.06);
    g.fillStyle = ink('#c9a860'); D.rect(g, -2.5, 0.42, 5.2, 0.12); D.rect(g, -2.5, 1.0, 5.2, 0.12);
    g.fillStyle = ink('#5a3a24', 'print'); for (let i = 0; i < 9; i++) { D.rect(g, -2.42 + i * 0.6, 0.44, 0.2, 0.06); D.rect(g, -2.42 + i * 0.6, 1.02, 0.2, 0.06); }
  }, { w: 5.6, h: 1.7, name: 'bamboo fence' }),
  lantern: () => { const [pts, base] = P2.drawnPiece((g, ink) => {
      g.fillStyle = ink('#8f877c'); D.rect(g, -0.42, 0, 0.84, 0.22, 0.05); D.rect(g, -0.12, 0.2, 0.24, 0.9);
      g.fillStyle = ink(C.stone); D.rect(g, -0.4, 1.05, 0.8, 0.14); D.rect(g, -0.3, 1.18, 0.6, 0.5);
      g.fillStyle = ink('#9c948a'); D.poly(g, [[-0.6, 1.66], [0.6, 1.66], [0.18, 1.95], [-0.18, 1.95]]); D.ell(g, 0, 2.02, 0.1, 0.1);
      g.fillStyle = ink('#ffd27a', 'print'); D.rect(g, -0.15, 1.3, 0.3, 0.28);
    }, { w: 1.4, h: 2.2, name: 'stone lantern' });
    return [pts, (P) => { base(P); P.marks('dot', { color: '#6a6458', alpha: 0.35, size: 0.04, density: 0.6 }); P.glow((g) => D.rect(g, -0.15, 1.3, 0.3, 0.28)); }]; },
  sign: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(C.timber); D.rect(g, -0.07, 0, 0.14, 2.6);
    g.fillStyle = ink('#e9d8b0'); D.rect(g, -0.32, 1.0, 0.64, 1.4, 0.04);
    g.fillStyle = ink('#33241a', 'print'); for (let k = 0; k < 5; k++) D.rect(g, -0.08, 1.15 + k * 0.24, 0.16, 0.1);
  }, { w: 0.9, h: 2.7, name: 'sign' }),
  hen: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#f2e8d4'); D.ell(g, 0, 0.5, 0.46, 0.32); D.ell(g, 0.36, 0.82, 0.17, 0.2); D.poly(g, [[-0.4, 0.5], [-0.7, 0.95], [-0.5, 0.45]]);
    g.fillStyle = ink('#c8452d'); D.ell(g, 0.38, 1.02, 0.09, 0.07); D.ell(g, 0.48, 0.72, 0.04, 0.06);
    g.fillStyle = ink('#e0a030'); D.poly(g, [[0.5, 0.86], [0.66, 0.82], [0.5, 0.78]]); D.rect(g, -0.08, 0, 0.05, 0.22); D.rect(g, 0.1, 0, 0.05, 0.22);
    g.fillStyle = ink('#c9b89a', 'print'); D.ell(g, -0.05, 0.5, 0.22, 0.14);
    g.fillStyle = ink('#33241a', 'print'); D.ell(g, 0.42, 0.86, 0.025, 0.03);
  }, { w: 1.6, h: 1.2, name: 'hen' }),
  cat: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#e0a050'); D.ell(g, 0, 0.36, 0.42, 0.3); D.ell(g, 0.36, 0.7, 0.22, 0.2); D.poly(g, [[0.2, 0.82], [0.24, 1.02], [0.34, 0.86]]); D.poly(g, [[0.42, 0.86], [0.52, 1.02], [0.56, 0.8]]);
    D.ell(g, -0.42, 0.5, 0.08, 0.3, -0.4); D.rect(g, -0.25, 0, 0.1, 0.2); D.rect(g, 0.2, 0, 0.1, 0.2);
    g.fillStyle = ink('#f6ead2', 'print'); D.ell(g, 0.4, 0.62, 0.12, 0.08); D.ell(g, 0.1, 0.25, 0.18, 0.1);
    g.fillStyle = ink('#9a5a28', 'print'); for (let k = 0; k < 3; k++) D.rect(g, -0.25 + k * 0.16, 0.45, 0.06, 0.2);
    g.fillStyle = ink('#33241a', 'print'); D.ell(g, 0.32, 0.72, 0.025, 0.035); D.ell(g, 0.46, 0.72, 0.025, 0.035);
  }, { w: 1.4, h: 1.2, name: 'cat' }),
  // ---- the lake's pieces ----
  reeds: () => { const r = P2.rng(Math.floor(rnd() * 1e6)), n = 7, h = between(2.6, 3.3), bl = [];
    for (let i = 0; i < n; i++) bl.push([(i - (n - 1) / 2) * 0.2 + (r() - 0.5) * 0.05, Math.PI / 2 + (i - (n - 1) / 2) * 0.2 + (r() - 0.5) * 0.08, h * (i % 2 ? 0.95 + r() * 0.1 : 0.55 + r() * 0.2), i % 2 === 1]);
    const head = (g, [x, a, L, c]) => { if (c) D.ell(g, x + Math.cos(a) * L * 0.74, Math.sin(a) * L * 0.74, 0.15, 0.4, a - Math.PI / 2); };
    const pts = P2.fromDrawing((g) => { D.rect(g, -0.75, 0, 1.5, 0.4, 0.18); for (const b of bl) { P2.fillLeaf(g, b[0], 0, b[2], b[1], b[3] ? 0.05 : 0.11); head(g, b); } }, { w: 4.2, h: h + 0.5, name: 'cattails' });
    return [pts, (P) => { P.fill('#5f6a36'); P.felt(0.4);
      P.layer((g) => { for (const b of bl) P2.fillLeaf(g, b[0] + 0.02, 0, b[2] * 0.9, b[1] - 0.03, b[3] ? 0.04 : 0.09); }, '#8d9450', { lip: 0.8 });
      P.layer((g) => { for (const b of bl) if (!b[3]) P2.fillLeaf(g, b[0], 0, b[2] * 0.95, b[1], 0.1); }, '#b3a45a', { lip: 1 });   // yellowing blades: autumn
      P.layer((g) => { for (const b of bl) head(g, b); }, '#6e3f22', { lip: 1, depth: 0.9 });
      P.marks('tick', { color: '#3a2412', alpha: 0.4, size: 0.05, angle: 0, region: { ...P.box, y0: P.box.y0 + P.box.h * 0.5 } });
      P.innerShade('#2a2a10', { alpha: 0.3, blurPx: 6 }); }]; },
  rock: () => { const r = P2.rng(Math.floor(rnd() * 1e6)), w = between(2.0, 3.0);
    return [P2.roughen(P2.shape.mound(r, { w, h: w * 0.5, lobes: 3, depth: 0.12 }), r, { amp: 0.04 }), (P) => { const { box } = P; P.gradient('#b5ad9e', '#80786c', 0); P.felt(0.5);
      P.layer((g) => { g.beginPath(); g.ellipse(box.x0 + box.w * 0.62, box.y0 + box.h * 0.62, box.w * 0.3, box.h * 0.3, 0.3, 0, 7); g.fill(); }, '#c8c0b0', { lip: 1 });
      P.layer(leafBatch(10, (rr) => [box.x0 + rr() * box.w, box.y0 + box.h * (0.05 + rr() * 0.3)], w / 9, 0.4, r), '#7d8a4a', { lip: 0.8 });   // moss at the foot
      P.marks('dot', { color: '#5a5248', alpha: 0.35, size: 0.04, density: 0.5 }); P.innerShade('#2a2418', { alpha: 0.4, blurPx: 8 }); }]; },
  boat: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#7a5232'); D.poly(g, [[-1.9, 0.62], [-1.3, 0.5], [1.4, 0.5], [2.1, 0.86], [1.5, 0], [-1.4, 0]]);
    g.fillStyle = ink('#a8774a'); D.poly(g, [[-1.85, 0.6], [-1.3, 0.48], [1.4, 0.48], [2.05, 0.82], [1.98, 0.7], [1.38, 0.38], [-1.28, 0.38], [-1.8, 0.5]]);
    g.fillStyle = ink('#c9a456'); D.rect(g, -0.9, 0.48, 0.85, 0.42, 0.2); D.rect(g, -0.2, 0.48, 0.85, 0.42, 0.2);   // a load of rice bales
    g.fillStyle = ink('#5a3a24', 'print'); for (let k = 0; k < 5; k++) D.rect(g, -1.1 + k * 0.55, 0.06, 0.04, 0.3); D.rect(g, -0.62, 0.5, 0.04, 0.38); D.rect(g, 0.08, 0.5, 0.04, 0.38);
    g.fillStyle = ink('#e8c870', 'print'); D.ell(g, -0.06, 0.69, 0.06, 0.19); D.ell(g, 0.64, 0.69, 0.06, 0.19);
  }, { w: 4.4, h: 1.0, name: 'boat' }),
  fox: () => P2.drawnPiece((g, ink) => {   // faces +x (critter art)
    g.fillStyle = ink('#3a2418'); D.rect(g, -0.42, 0, 0.12, 0.45, 0.04); D.rect(g, 0.28, 0, 0.12, 0.45, 0.04);
    g.fillStyle = ink('#d9692a'); D.ell(g, -0.05, 0.6, 0.55, 0.27); D.ell(g, -0.88, 0.74, 0.46, 0.2, -0.45);
    D.ell(g, 0.52, 0.86, 0.23, 0.2); D.poly(g, [[0.62, 0.92], [1.0, 0.8], [0.66, 0.72]]);
    D.poly(g, [[0.38, 0.98], [0.42, 1.26], [0.56, 1.02]]); D.poly(g, [[0.56, 1.02], [0.66, 1.24], [0.72, 0.96]]);
    g.fillStyle = ink('#f4e6cc'); D.ell(g, -1.22, 0.9, 0.16, 0.11, -0.45); D.ell(g, 0.5, 0.68, 0.16, 0.12); D.poly(g, [[0.68, 0.8], [0.98, 0.79], [0.7, 0.73]]);
    g.fillStyle = ink('#a84a1e', 'print'); D.ell(g, -0.15, 0.72, 0.3, 0.08);
    g.fillStyle = ink('#2a1608', 'print'); D.ell(g, 0.6, 0.9, 0.035, 0.04); D.ell(g, 0.99, 0.8, 0.03, 0.03); D.poly(g, [[0.42, 1.02], [0.44, 1.18], [0.52, 1.04]]);
  }, { w: 2.8, h: 1.35, name: 'fox' }),
  duck: () => P2.drawnPiece((g, ink) => {   // a mallard drake, faces +x, floating
    g.fillStyle = ink('#a99a84'); D.poly(g, [[-0.75, 0.42], [-0.5, 0.12], [0.45, 0.04], [0.62, 0.3], [0.4, 0.55], [-0.3, 0.6]]);
    g.fillStyle = ink('#7a4430'); D.ell(g, 0.42, 0.38, 0.2, 0.2);
    g.fillStyle = ink('#3e6a48'); D.ell(g, 0.5, 0.74, 0.17, 0.16); D.rect(g, 0.4, 0.5, 0.16, 0.25);
    g.fillStyle = ink('#e2b13c'); D.poly(g, [[0.62, 0.76], [0.86, 0.68], [0.62, 0.66]]);
    g.fillStyle = ink('#f3ead8', 'print'); D.rect(g, 0.39, 0.52, 0.18, 0.04);
    g.fillStyle = ink('#34507a', 'print'); D.rect(g, -0.25, 0.32, 0.34, 0.08);
    g.fillStyle = ink('#3a2a20', 'print'); D.ell(g, -0.6, 0.44, 0.12, 0.06, 0.4); D.ell(g, 0.55, 0.78, 0.025, 0.03);
  }, { w: 1.9, h: 1.0, name: 'duck' }),
  heron: () => P2.drawnPiece((g, ink) => {   // a grey heron wading, faces +x
    g.fillStyle = ink('#c9a040'); D.rect(g, -0.12, 0, 0.08, 1.0); D.rect(g, 0.08, 0, 0.08, 1.0);
    g.fillStyle = ink('#9aa2a6'); D.poly(g, [[-0.75, 1.45], [-0.3, 0.9], [0.35, 0.95], [0.45, 1.3], [0.1, 1.6]]);
    D.poly(g, [[0.28, 1.4], [0.42, 1.35], [0.4, 1.85], [0.5, 2.15], [0.36, 2.2], [0.26, 1.9]]);
    g.fillStyle = ink('#eef0ea'); D.ell(g, 0.44, 2.22, 0.15, 0.11);
    g.fillStyle = ink('#d8a83a'); D.poly(g, [[0.55, 2.26], [0.98, 2.18], [0.55, 2.16]]);
    g.fillStyle = ink('#4a5258'); D.poly(g, [[-0.75, 1.45], [-0.2, 1.25], [0.3, 1.32], [-0.1, 1.5]]); D.poly(g, [[0.3, 2.28], [-0.05, 2.36], [0.32, 2.22]]);
    g.fillStyle = ink('#2a2a2a', 'print'); D.ell(g, 0.48, 2.25, 0.025, 0.03); for (let k = 0; k < 3; k++) D.rect(g, 0.33 + k * 0.01, 1.55 + k * 0.15, 0.05, 0.06);
  }, { w: 2.0, h: 2.45, name: 'heron' }),
  bucket: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#b08050'); D.poly(g, [[-0.36, 0], [0.36, 0], [0.42, 0.62], [-0.42, 0.62]]);
    g.fillStyle = ink('#5e3c26'); D.rect(g, -0.44, 0.1, 0.88, 0.08); D.rect(g, -0.44, 0.48, 0.88, 0.08);
    g.fillStyle = ink('#5d93a3', 'print'); D.ell(g, 0, 0.62, 0.36, 0.06);
    g.fillStyle = ink('#e8c890', 'print'); for (let k = 0; k < 4; k++) D.rect(g, -0.28 + k * 0.18, 0.2, 0.03, 0.26);
  }, { w: 1.0, h: 0.7, name: 'bucket' }),
  creel: () => P2.drawnPiece((g, ink) => {   // a woven fish basket: a hint of the fishing to come
    g.fillStyle = ink('#c9a456'); D.poly(g, [[-0.3, 0], [0.3, 0], [0.4, 0.4], [0.22, 0.7], [-0.22, 0.7], [-0.4, 0.4]]);
    g.fillStyle = ink('#a8823e'); D.rect(g, -0.22, 0.66, 0.44, 0.1, 0.04);
    g.fillStyle = ink('#7a5a28', 'print'); for (let k = 0; k < 4; k++) D.rect(g, -0.34, 0.1 + k * 0.15, 0.68, 0.035); for (let k = 0; k < 5; k++) D.rect(g, -0.25 + k * 0.12, 0.05, 0.025, 0.6);
    g.fillStyle = ink('#34507a'); D.rect(g, -0.42, 0.36, 0.84, 0.08);
  }, { w: 1.0, h: 0.85, name: 'creel' }),
  hill: (k, col) => { const r = P2.rng(500 + k), w = 26 - k * 3, h = 9 - k * 1.8;
    return [P2.roughen(P2.shape.hill(r, { w, h, bumps: 3 }), r), (P) => { const { box } = P; const c = P2.shade(col, -0.18 + k * 0.12); P.gradient(P2.shade(c, 0.08), P2.shade(c, -0.08), 0); P.felt(0.5);
      P.layer(leafBatch(26, (rr) => [box.x0 + rr() * box.w, box.y0 + rr() * box.h * 0.8], 1.3, 0.4, r), P2.shade(c, 0.16), { lip: 0.8 });
      P.marks('scallop', { color: P2.shade(c, -0.25), alpha: 0.35, size: 0.1 }); P.innerShade('#3a1e0c', { alpha: 0.3, blurPx: 10 }); }]; },
};

// ---- 3. houses: a box fold with this village's prints (plaster and dark timber, shoji panes, thatch or slate tile)
const paintFront = (w, wallH, seed) => (P) => {
  const r = P2.rng(seed), { box } = P, doorX = (r() - 0.5) * w * 0.3;
  P.gradient(P2.shade(C.plaster, 0.04), P2.shade(C.plaster, -0.1), 0); P.felt(0.6);
  P.layer((g) => { g.fillStyle = '#8e857a'; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, wallH * 0.16 + 1); }, '#8e857a', { lip: 0.8 });   // stone footing
  P.layer((g) => { g.fillStyle = C.timber; for (const x of [box.x0, box.x1 - 0.22, -w / 6 - 0.11, w / 6 - 0.11]) g.fillRect(x, box.y0, 0.22, box.h); g.fillRect(box.x0, box.y1 - 0.26, box.w, 0.26); g.fillRect(box.x0, wallH * 0.55, box.w, 0.16); }, C.timber, { lip: 0.9 });
  const door = [doorX - 0.6, wallH * 0.16, 1.2, wallH * 0.62], wins = [[box.x0 + 0.45, wallH * 0.62, w * 0.22, wallH * 0.24], [box.x1 - 0.45 - w * 0.22, wallH * 0.62, w * 0.22, wallH * 0.24]];
  P.layer((g) => { g.fillStyle = '#6e4a2c'; g.fillRect(...door); }, '#6e4a2c', { lip: 0.8 });
  P.layer((g) => { g.fillStyle = C.shoji; for (const wr of wins) g.fillRect(...wr); g.fillRect(door[0] + 0.12, door[1] + door[3] * 0.45, door[2] - 0.24, door[3] * 0.45); }, C.shoji, { lip: 1 });
  P.draw((g) => { g.fillStyle = '#6e4a2c'; for (const [x, y, ww, hh] of [...wins, [door[0] + 0.12, door[1] + door[3] * 0.45, door[2] - 0.24, door[3] * 0.45]]) { for (let k = 1; k < 4; k++) g.fillRect(x + ww * k / 4 - 0.025, y, 0.05, hh); g.fillRect(x, y + hh / 2 - 0.025, ww, 0.05); } });
  P.layer((g) => { g.fillStyle = C.indigo; g.fillRect(door[0] - 0.1, door[1] + door[3] - 0.72, door[2] + 0.2, 0.72); }, C.indigo, { lip: 1 });   // noren curtain: the accent
  P.draw((g) => { g.fillStyle = '#f3e8d0'; g.beginPath(); g.arc(doorX, door[1] + door[3] - 0.36, 0.16, 0, 7); g.fill(); g.fillStyle = C.indigo; g.beginPath(); g.arc(doorX, door[1] + door[3] - 0.36, 0.08, 0, 7); g.fill(); g.fillRect(doorX - 0.015, door[1] + door[3] - 0.72, 0.03, 0.3); });
  P.glow((g) => { for (const wr of wins) g.fillRect(...wr); });
  P.marks('dot', { color: '#9a8a70', alpha: 0.3, size: 0.03, density: 0.4, region: { ...box, y0: wallH * 0.18 } });
  P.innerShade('#3a2010', { alpha: 0.3, blurPx: 10 });
};
const paintGable = (wallH, roofH) => (P) => {
  const { box } = P;
  P.gradient(P2.shade(C.plaster, -0.02), P2.shade(C.plaster, -0.14), 0); P.felt(0.6);
  P.layer((g) => { g.fillStyle = '#8e857a'; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, wallH * 0.16 + 1); }, '#8e857a', { lip: 0.8 });
  P.layer((g) => { g.fillStyle = C.timber; g.fillRect((box.x0 + box.x1) / 2 - 0.11, 0, 0.22, wallH); g.fillRect(box.x0 - 1, wallH - 0.2, box.w + 2, 0.2); g.fillRect(box.x0 - 1, wallH, box.w + 2, roofH + 1); }, C.timber, { lip: 0.8 });
  const cx = (box.x0 + box.x1) / 2;
  P.layer((g) => { g.fillStyle = '#d8c8a2'; g.fillRect(cx - 0.4, wallH + 0.3, 0.8, 0.5); }, '#d8c8a2', { lip: 1 });
  P.draw((g) => { g.fillStyle = C.timber; for (let k = 1; k < 4; k++) g.fillRect(cx - 0.4 + k * 0.2 - 0.03, wallH + 0.3, 0.06, 0.5); });
  P.layer((g) => { g.fillStyle = C.shoji; g.fillRect(cx + 0.35, wallH * 0.6, 0.7, 0.6); }, C.shoji, { lip: 1 });
  P.glow((g) => g.fillRect(cx + 0.35, wallH * 0.6, 0.7, 0.6));
  P.innerShade('#3a2010', { alpha: 0.3, blurPx: 10 });
};
const paintThatch = (P) => {
  const { box } = P, r = P.r;
  P.gradient(P2.shade(C.thatch, 0.1), P2.shade(C.thatch, -0.12), 0); P.felt(0.6);
  const rows = 5;
  for (let i = rows - 1; i >= 0; i--) P.layer((g) => { const y = box.y0 + box.h * i / rows; g.beginPath(); g.moveTo(box.x0 - 1, box.y1 + 1); g.lineTo(box.x0 - 1, y); for (let x = box.x0; x <= box.x1 + 0.3; x += 0.3) g.lineTo(x, y - 0.06 - r() * 0.08); g.lineTo(box.x1 + 1, box.y1 + 1); g.closePath(); g.fill(); }, P2.shade(C.thatch, i % 2 ? 0.06 : -0.03), { lip: 0.9, depth: 0.9 });
  P.marks('tick', { color: '#6e5024', alpha: 0.5, size: 0.07, angle: 0.05 });
  P.marks('tick', { color: '#f0d898', alpha: 0.45, size: 0.06, angle: -0.05, density: 0.7 });
  P.layer((g) => g.fillRect(box.x0 - 1, box.y1 - box.h * 0.1, box.w + 2, box.h * 0.1 + 1), '#4e3a22', { rim: 0.6 });   // ridge cap
  P.draw((g) => { g.fillStyle = '#c9a860'; for (let x = box.x0 + 0.4; x < box.x1; x += 0.7) g.fillRect(x, box.y1 - box.h * 0.1, 0.1, box.h * 0.1); });
  P.layer((g) => g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.06 + 1), '#e0c27a', { lip: 1 });   // cut eave: the thatch's thickness
};
const paintTile = (P) => {
  const { box } = P;
  P.gradient(P2.shade(C.tile, 0.08), P2.shade(C.tile, -0.12), 0); P.felt(0.5);
  P.layer((g) => { for (let x = box.x0; x < box.x1; x += 0.36) g.fillRect(x, box.y0, 0.2, box.h); }, P2.shade(C.tile, 0.16), { lip: 1, depth: 0.8 });
  P.marks('stripe', { color: P2.shade(C.tile, -0.3), alpha: 0.35, size: 0.06 });
  P.layer((g) => g.fillRect(box.x0 - 1, box.y1 - box.h * 0.1, box.w + 2, box.h * 0.1 + 1), '#3a404c', { rim: 0.6 });
  P.layer((g) => { g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.08 + 1); }, '#4a5260', { lip: 1 });
  P.draw((g) => { g.fillStyle = '#8c97a6'; for (let x = box.x0 + 0.1; x < box.x1; x += 0.36) { g.beginPath(); g.arc(x + 0.1, box.y0 + box.h * 0.04, 0.09, 0, 7); g.fill(); } });
};
function farmhouse(h, seed) {
  const w = between(5.6, 6.6), d = between(4.0, 4.6), wallH = between(2.9, 3.3), roofH = h.roof === 'thatch' ? between(2.8, 3.3) : between(2.0, 2.4);
  const node = boxFold({ w, d, wallH, roofH, overhang: h.roof === 'thatch' ? 0.45 : 0.3, paper: H.paper, seed, print: H.cardOpts(h.x, h.z),
    paints: { front: paintFront(w, wallH, seed), gable: paintGable(wallH, roofH), roof: h.roof === 'thatch' ? paintThatch : paintTile } });
  // a clay kitchen vent on the ridge: it rides the roof and folds flat with it; smoke rises only while the house stands
  const vent = makeCard(P2.shape.rect(0.45, 0.8), { paper: H.paper, thickness: 0.08, edgeWidth: 0.06, seed: seed + 11, pxPerUnit: 64, paint: (P) => { P.gradient('#b0745a', '#7a4a34', 0); P.marks('brick', { color: '#4a2214', alpha: 0.45, size: 0.14 }); } });
  vent.position.set(w * 0.22, -roofH * 0.2, 0); node.userData.ridge.add(vent);
  node.userData.vent = { object: vent, offset: [0, 0.85, 0] };
  return { node, w, d, height: wallH + roofH };
}

// ---- 4. the hero: a paper traveller (straw kasa, indigo cloak with an orange sash, wrapped legs, a staff, a cloth
// bundle on the back). Every part a frontal card with a profile card right behind it (a T); limbs on pivots beside
// the body; layers kept clear of each other's thickness so no card cuts another, standing or striding.
const traveller = () => {
  const g = new H.THREE.Group(), body = new H.THREE.Group(); g.add(body);
  const PROFILE = -Math.PI / 2, T = 0.05, GAP = 0.03, SIDE = 0.01;
  const card = ([pts, paint], seed, { x = 0, y = 0, z = 0, ry = 0, parent = body, back = 'mirror', name = '', cut = null } = {}) => {
    const m = makeCard(pts, { paint, paper: H.paper, thickness: T, edgeWidth: 0.04, pxPerUnit: 64, seed, back, folds: [], geomPts: cut });
    m.position.set(x, y, z); m.rotation.y = ry; m.name = name; parent.add(m); return m;
  };
  const ext = ([pts]) => pts.reduce((e, [x, y]) => ({ x0: Math.min(e.x0, x), x1: Math.max(e.x1, x), y0: Math.min(e.y0, y), y1: Math.max(e.y1, y) }), { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity });
  const behind = (piece, z0) => z0 - T / 2 - GAP - ext(piece).x1;
  const band = (pts, lo, hi, k = 1) => [[lo, 1], [hi, -1]].reduce((poly, [v, s]) => {
    const out = [], ok = (p) => s * (p[k] - v) >= 0;
    poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length]; if (ok(a)) out.push(a); if (ok(a) !== ok(b)) { const t = (v - a[k]) / (b[k] - a[k]); out.push(k ? [a[0] + (b[0] - a[0]) * t, v] : [v, a[1] + (b[1] - a[1]) * t]); } });
    return out;
  }, pts);
  const plain = (c) => (P) => { P.gradient(P2.shade(c, 0.08), P2.shade(c, -0.1), 0.5); P.felt(); P.innerShade(P2.shade(c, -0.5), { alpha: 0.25, blurPx: 8 }); };
  const cloak = C.indigo, cloakSide = '#2c4468', sash = '#e0762c', skin = '#f1d9b8', hair = '#2e2420', leggings = '#3a3a4e', wrap = '#efe2c6';
  const Z = { hat: 0.16, face: 0.08, cloak: 0, legs: -0.16 };
  const cloakFront = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(cloak); D.poly(gg, [[-0.42, 0], [0.42, 0], [0.36, 1.1], [0.2, 1.28], [-0.2, 1.28], [-0.36, 1.1]]);
    gg.fillStyle = ink(wrap); D.poly(gg, [[-0.2, 1.28], [0.2, 1.28], [0.04, 0.7], [-0.04, 0.7]]);
    gg.fillStyle = ink(sash); D.rect(gg, -0.4, 0.46, 0.8, 0.16);
    gg.fillStyle = ink('#f6d27a', 'print'); D.ell(gg, 0.18, 0.54, 0.05, 0.05);
    gg.fillStyle = ink('#f3e8d0', 'print'); for (const [x, y] of [[-0.22, 0.25], [0.2, 0.18], [-0.12, 0.9], [0.24, 0.86]]) D.ell(gg, x, y, 0.045, 0.045);
  }, { w: 0.9, h: 1.3, name: 'cloak' });
  const cloakY = 0.78, cx = ext(cloakFront), cloakTop = cloakY + cx.y1;
  card(cloakFront, 301, { y: cloakY, z: Z.cloak, back: plain(P2.shade(cloak, -0.06)), name: 'cloak' });
  const cloakSidePiece = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(cloakSide); D.rect(gg, -0.24, 0, 0.48, 1.24, 0.16); gg.fillStyle = ink(sash); D.rect(gg, -0.24, 0.46, 0.48, 0.16); }, { w: 0.55, h: 1.3, name: 'cloak side' });
  const TORSO = 0.32, cloakSideZ = behind(cloakSidePiece, Z.cloak), cloakBack = Z.cloak - T / 2 - GAP - TORSO;
  card(cloakSidePiece, 302, { y: 0.8, z: cloakSideZ, ry: PROFILE, name: 'cloak side', cut: band(cloakSidePiece[0], cloakBack - cloakSideZ, 9, 0) });
  const legFront = (i) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(leggings); D.rect(gg, -0.1, 0.18, 0.2, 0.8, 0.05); gg.fillStyle = ink(wrap); D.rect(gg, -0.11, 0.18, 0.22, 0.36, 0.04); gg.fillStyle = ink('#c9a456'); D.rect(gg, -0.12, 0, 0.24, 0.2, 0.06); gg.fillStyle = ink('#8a7a5a', 'print'); for (let k = 0; k < 3; k++) D.rect(gg, -0.11, 0.24 + k * 0.1, 0.22, 0.025); }, { w: 0.3, h: 1.0, name: `leg ${i}` });
  const legSide = (i) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(P2.shade(leggings, -0.08)); D.rect(gg, -0.1, 0.18, 0.2, 0.8, 0.05); gg.fillStyle = ink(P2.shade(wrap, -0.05)); D.rect(gg, -0.11, 0.18, 0.22, 0.36, 0.04); gg.fillStyle = ink('#c9a456'); D.rect(gg, -0.1, 0, 0.3, 0.2, 0.07); }, { w: 0.45, h: 1.0, name: `leg ${i} side` });
  const hipX = ext(legFront(0)).x1 + T / 2 + SIDE;
  const legs = [-hipX, hipX].map((x, i) => {
    const hip = new H.THREE.Group(); hip.position.set(x, 0.95, Z.legs); body.add(hip);
    const side = legSide(i);
    card(legFront(i), 310 + i, { y: -0.97, parent: hip, name: `leg ${i}` });
    card(side, 320 + i, { y: -0.97, z: behind(side, 0), ry: PROFILE, parent: hip, name: `leg ${i} side` });
    return hip;
  });
  const face = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(skin); D.ell(gg, 0, 0.38, 0.34, 0.38);
    gg.fillStyle = ink('#2a1608', 'print'); D.ell(gg, -0.12, 0.33, 0.04, 0.055); D.ell(gg, 0.12, 0.33, 0.04, 0.055);
    gg.fillStyle = ink('#e59a7a', 'print'); D.ell(gg, -0.2, 0.22, 0.06, 0.035); D.ell(gg, 0.2, 0.22, 0.06, 0.035);
    gg.fillStyle = ink('#8a3a22', 'print'); D.rect(gg, -0.06, 0.15, 0.12, 0.03, 0.015);
  }, { w: 0.8, h: 0.8, name: 'face' });
  card(face, 304, { y: 1.88, z: Z.face, back: plain(hair), name: 'face' });
  const hatY = 2.4, headY = 1.86;
  const headSide = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(P2.shade(skin, -0.04)); D.ell(gg, 0, 0.38, 0.32, 0.38);
    gg.fillStyle = ink(hair); D.ell(gg, -0.12, 0.44, 0.22, 0.32);
    gg.fillStyle = ink('#2a1608', 'print'); D.ell(gg, 0.2, 0.33, 0.03, 0.045);
  }, { w: 0.72, h: 0.8, name: 'head side' });
  const headSideZ = behind(headSide, Z.face), headBack = headSideZ + ext(headSide).x0;
  card(headSide, 305, { y: headY, z: headSideZ, ry: PROFILE, name: 'head side', cut: band(headSide[0], cloakTop + GAP - headY, hatY - GAP - headY) });
  const kasa = (c, side) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(c); D.poly(gg, [[-0.74, 0], [0.74, 0], [0.1, 0.46], [-0.1, 0.46]]);
    gg.fillStyle = ink(P2.shade(c, -0.25)); D.poly(gg, [[-0.74, 0], [0.74, 0], [0.7, 0.06], [-0.7, 0.06]]);
    gg.fillStyle = ink('#b8452e'); D.poly(gg, [[-0.42, 0.2], [0.42, 0.2], [0.34, 0.27], [-0.34, 0.27]]);
    gg.fillStyle = ink(P2.shade(c, -0.3), 'print'); for (let k = -3; k <= 3; k++) if (k) D.poly(gg, [[k * 0.2, 0.06], [k * 0.2 + 0.025, 0.06], [k * 0.02 + 0.012, 0.44], [k * 0.02, 0.44]]);
  }, { w: 1.6, h: 0.6, name: 'kasa' });
  card(kasa(C.straw, false), 306, { y: hatY, z: Z.hat, name: 'hat' });
  const hatSide = kasa(P2.shade(C.straw, -0.06), true);
  card(hatSide, 307, { y: hatY, z: behind(hatSide, Z.face), ry: PROFILE, name: 'hat side' });
  const armArt = (c, name) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(c); D.rect(gg, -0.11, 0.14, 0.22, 0.66, 0.09); gg.fillStyle = ink(wrap); D.rect(gg, -0.1, 0.12, 0.2, 0.08, 0.04); gg.fillStyle = ink(skin); D.ell(gg, 0, 0.08, 0.09, 0.08); }, { w: 0.3, h: 0.85, name });
  const shoulderX = cx.x1 + ext(armArt(cloak, 'arm')).x1 + SIDE;
  const arms = [-shoulderX, shoulderX].map((x, i) => {
    const sh = new H.THREE.Group(); sh.position.set(x, 1.98, Z.cloak); body.add(sh);
    const side = armArt(cloakSide, `arm ${i} side`);
    card(armArt(cloak, `arm ${i}`), 330 + i, { y: -0.8, parent: sh, name: `arm ${i}` });
    card(side, 340 + i, { y: -0.8, z: behind(side, 0), ry: PROFILE, parent: sh, name: `arm ${i} side` });
    return sh;
  });
  // the staff: a frontal card held in the right hand, a layer in front of the arm; its top stays under the kasa
  const staff = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink('#8a5a30'); D.rect(gg, -0.05, 0, 0.1, 2.1, 0.04); gg.fillStyle = ink('#e8d6a8', 'print'); D.rect(gg, -0.05, 1.12, 0.1, 0.05); D.rect(gg, -0.05, 1.32, 0.1, 0.05); gg.fillStyle = ink('#c8452d'); D.rect(gg, -0.07, 1.18, 0.14, 0.12, 0.03); }, { w: 0.25, h: 2.15, name: 'staff' });
  card(staff, 350, { x: 0.02, y: -1.92, z: T + GAP, parent: arms[1], name: 'staff' });
  // the furoshiki bundle on the back: its side card behind the torso's, its card behind both
  const bundle = (side) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink('#5d7d4a'); D.rect(gg, side ? -0.22 : -0.34, 0, side ? 0.44 : 0.68, 0.74, 0.22);
    gg.fillStyle = ink('#4c6a3c'); D.ell(gg, side ? -0.05 : -0.12, 0.8, 0.12, 0.1); D.ell(gg, side ? 0.05 : 0.12, 0.8, 0.12, 0.1);
    gg.fillStyle = ink('#f3e8d0', 'print'); for (let k = 0; k < 6; k++) { const a = k * 1.1; D.ell(gg, Math.cos(a) * (side ? 0.12 : 0.2), 0.36 + Math.sin(a) * 0.2, 0.04, 0.04); }
  }, { w: 0.8, h: 0.95, name: 'bundle' });
  const bundleSide = bundle(true), bs = ext(bundleSide), bundleY = 1.0, DEPTH = 0.25;
  const bundleSideZ = cloakBack - GAP - bs.x1, bundleZ = bundleSideZ + bs.x1 - DEPTH - GAP - T / 2;
  card(bundleSide, 361, { x: T + SIDE, y: bundleY, z: bundleSideZ, ry: PROFILE, name: 'bundle side', cut: band(bundleSide[0], bs.x1 - DEPTH, 9, 0) });
  card(bundle(false), 360, { y: bundleY, z: Math.min(bundleZ, headBack - T / 2 - GAP), name: 'bundle' });
  const legLen = 0.97 * 1.25, stepLen = 1.2, R = stepLen / (2 * legLen);
  const leg = (ph, gait) => { const u = (ph / Math.PI) % 2, A = gait * R; if (u >= 1) return A * (3 - 2 * u); const e = u * u * (3 - 2 * u); return A * (2 * e - 1); };
  g.userData.stride = (walked, gait) => {
    const ph = walked / stepLen * Math.PI, l0 = leg(ph, gait), l1 = leg(ph + Math.PI, gait);
    legs[0].rotation.x = -l0; legs[1].rotation.x = -l1;
    arms[0].rotation.x = l0 * 0.7; arms[1].rotation.x = l1 * 0.7 * 0.35;   // the staff arm swings less
    body.position.y = Math.abs(Math.sin(ph)) * 0.04 * gait;
  };
  return g;
};

// ---- 5. the world ------------------------------------------------------------------------------------------------
const LIFE = { vents: [], creatures: [], paddies: [], floaters: [] };
const POP = [];      // houses that rise for the traveller: { x, z, hs: [handles] }
const placed = [];   // [x, z, r] taken ground
const take = (x, z, r) => placed.push([x, z, r]);
const free = (x, z, r = 1) => laneDist(x, z) > 2.2 + r * 0.6 && !anyPaddy(x, z, r * 0.6) && !inLake(x, z, 1.1 + r * 0.1) && placed.every(([px, pz, pr]) => Math.hypot(x - px, z - pz) > pr + r);
const see = (x, z, m = 0.1, y = 2) => H.inReach(x, z, m, y);
const popup = H.popup;

if (flags.TEST) {
  const doll = traveller(); H.setHero(popup(null, null, { node: doll, height: 3.1, x: 2, z: -4, sway: 0.2, scale: 1.25 }), { stride: doll.userData.stride });
  popup(...K.persimmon(), { x: -3, z: -8, cross: true, sway: 0.6 });
  popup(...riceRow(5), { x: 6, z: -5 }); popup(...K.strawStack(), { x: -0.5, z: -2.5, cross: true });
  const f = farmhouse({ x: 9, z: -11, roof: 'thatch' }, 79); H.glowing(popup(null, null, { node: f.node, height: f.height, x: 9, z: -11, yaw: -0.3 }).group);
} else buildWorld();
var HERO_DOLL;

function buildWorld() {
  // the hero, on the lane in the lower right
  const doll = traveller(); HERO_DOLL = doll; const hero = popup(null, null, { node: doll, height: 3.1, x: HERO_AT[0], z: HERO_AT[1], sway: 0.2, scale: 1.25 });
  H.setHero(hero, { stride: doll.userData.stride, surface: (x, z, s) => (laneDist(x, z) < 2 ? 'path' : s && s.y > 0.15 ? 'wood' : 'grass') });
  take(HERO_AT[0], HERO_AT[1], 2);

  // houses: each with its persimmon tree, a door scene, and a lantern; all but the tree rise with the house
  const SCENES = [['tawara', 'cat', 'pumpkins'], ['fence', 'cosmos', 'hen'], ['cart', 'tawara'], ['pumpkins', 'hen', 'cosmos'], ['fence', 'tawara', 'cat'], ['cart', 'cosmos', 'hen'], ['tawara', 'pumpkins'], ['fence', 'hen', 'cosmos']];
  HOUSES.forEach((hd, i) => {
    const f = farmhouse(hd, 71 + i * 13);
    const h = popup(null, null, { node: f.node, height: f.height, x: hd.x, z: hd.z, yaw: hd.yaw, solid: Math.max(f.w, f.d) * 0.52 });
    H.glowing(h.group); LIFE.vents.push(f.node.userData.vent);
    H.lamp(hd.x + Math.sin(hd.yaw) * 2.6, 2, hd.z + Math.cos(hd.yaw) * 2.6, 1, 10);
    const set = { x: hd.x, z: hd.z, hs: [h], up: null };
    take(hd.x, hd.z, 4.2);
    // door scene: at the front corner, away from the lane
    const away = Math.sign(hd.x - lane.pts.reduce((b, p) => (Math.abs(p[1] - hd.z) < Math.abs(b[1] - hd.z) ? p : b))[0]) || 1;
    const u = away * (f.w / 2 + 1.4), v = f.d / 2 + 1.6, gx = hd.x + u * Math.cos(hd.yaw) + v * Math.sin(hd.yaw), gz = hd.z - u * Math.sin(hd.yaw) + v * Math.cos(hd.yaw);
    clusterLayout(gx, gz, { n: SCENES[i].length, size: 4.2, seed: 31 + i }).forEach((c, k) => {
      const kind = SCENES[i][k], ph = popup(...K[kind](), { x: c.x, z: c.z, yaw: c.yaw, scale: c.scale * 0.95, sway: kind === 'cosmos' ? 0.5 : 0 });
      set.hs.push(ph);
      if (kind === 'hen') LIFE.creatures.push([ph, 'peck']); if (kind === 'cat') LIFE.creatures.push([ph, 'pet']);
    });
    take(gx, gz, 2.4);
    // a stone lantern on the lane side of the yard
    const lx = hd.x - away * (f.w / 2 + 0.6), lz = hd.z + f.d / 2 + 0.8;
    const lh = popup(...K.lantern(), { x: lx, z: lz, scale: 1.1, solid: 0.5 }); H.glowing(lh.group); set.hs.push(lh); take(lx, lz, 1);
    POP.push(set);
    // the persimmon tree behind the house, and a second tree on the far side
    const tx = hd.x + away * (f.w * 0.55), tz = hd.z - f.d * 0.55 - 1.6;
    popup(...K.persimmon(), { x: tx, z: tz, cross: true, sway: 0.6 }); take(tx, tz, 2.6);
    const t2x = hd.x - away * (f.w * 0.7), t2z = hd.z - f.d * 0.6 - 2.4;
    if (free(t2x, t2z, 1.5)) { popup(...(i % 3 === 0 ? K.ginkgo() : i % 3 === 1 ? K.maple() : K.cedar()), { x: t2x, z: t2z, cross: true, sway: 0.5 }); take(t2x, t2z, 2.4); }
  });

  buildLake();

  // paddies: standing rice in planted rows (stamped prints), or harvested stubble with racks, stacks and scarecrows
  rnd = P2.rng(303);
  const RICE = [1, 2, 3, 4].map((s) => { const [pts, paint] = riceRow(900 + s); return { pts, m: H.printed(pts, paint) }; });
  const STACK = [K.strawStack(), K.strawStack()].map(([pts, paint]) => ({ pts, m: H.printed(pts, paint, { cross: true }) }));
  for (const p of PADDIES) {
    if (!see(p.x, p.z, 0.05, 1)) continue;
    const r = P2.rng(p.seed);
    if (p.standing) {
      walk.block((x, z) => inPaddy(p, x, z, 0.3));
      LIFE.paddies.push([p.x, p.z]);
      const n = Math.max(1, Math.round(p.w / 4.3)), segW = p.w / n, rows = Math.floor((p.d - 0.6) / 1.3);
      const scare = r() < 0.3 ? [Math.floor(r() * n), Math.floor(rows / 2)] : null;
      for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) {
        const u = -p.w / 2 + segW * (i + 0.5) + (r() - 0.5) * 0.3, v = -p.d / 2 + 0.75 + j * 1.3, c = Math.cos(p.a), s = Math.sin(p.a);
        const x = p.x + u * c - v * s, z = p.z + u * s + v * c;
        if (!see(x, z, 0.05, 1)) continue;
        if (scare && scare[0] === i && scare[1] === j) { popup(...K.scarecrow(), { x, z, yaw: p.a + (r() - 0.5) * 0.3, scale: 1.05 }); continue; }
        const R = RICE[Math.floor(r() * 4)];
        popup(R.pts, null, { materials: R.m, x, z, yaw: p.a + (r() - 0.5) * 0.06, scale: (segW / 4.4) * (0.98 + r() * 0.1), sway: 0.35 });
      }
    } else {
      const c = Math.cos(p.a), s = Math.sin(p.a), at = (u, v) => [p.x + u * c - v * s, p.z + u * s + v * c];
      const kind = r();
      if (kind < 0.55) {   // a drying rack along the paddy, with a stack or two
        const du = (r() - 0.5) * 1.5, [x, z] = at(du, -p.d * 0.15); popup(...K.hasa(), { x, z, yaw: p.a }); walk.wall(...at(du - 3, -p.d * 0.15), ...at(du + 3, -p.d * 0.15), { name: 'hasa' });
        for (let k = 0; k < 2; k++) { const [sx, sz] = at((k ? 1 : -1) * p.w * 0.3, p.d * 0.22); const S = STACK[k]; popup(S.pts, null, { materials: S.m, x: sx, z: sz, cross: true, scale: 0.9 + r() * 0.2, solid: 0.7 }); }
      } else {             // a little village of straw stacks, and a scarecrow keeping watch
        for (let k = 0; k < 4; k++) { const [sx, sz] = at((k - 1.5) * p.w * 0.22 + (r() - 0.5), (r() - 0.5) * p.d * 0.5); const S = STACK[k % 2]; popup(S.pts, null, { materials: S.m, x: sx, z: sz, cross: true, scale: 0.85 + r() * 0.3, solid: 0.7 }); }
        if (r() < 0.6) { const [x, z] = at(p.w * 0.38, -p.d * 0.3); popup(...K.scarecrow(), { x, z, yaw: p.a, solid: 0.4 }); }
      }
    }
  }

  // groves at the levee crossings and the edges of the walk; a signpost where the lane bends
  rnd = P2.rng(404);
  const TREES = ['maple', 'ginkgo', 'cedar', 'maple', 'persimmon', 'cedar'];
  for (let gz = -70; gz <= 26; gz += 4.2) for (let gx = -70; gx <= 92; gx += 4.2) {
    const r = P2.rng(((gx + 200) * 7919) ^ ((gz + 200) * 104729));
    const x = gx + (r() - 0.5) * 3, z = gz + (r() - 0.5) * 3;
    if (!see(x, z, 0.1, 4)) continue;
    const grove = 0.5 + 0.5 * Math.sin(x * 0.17 + 1.3) * Math.sin(z * 0.21 + 0.4);
    const edge = x < -40 || x > 64 || z < -50 || z > 12;   // past the walk: a thicker wood frames the village
    if (grove < (edge ? 0.35 : 0.72) || !free(x, z, 1.8)) continue;
    rnd = r; popup(...K[TREES[Math.floor(r() * TREES.length)]](), { x, z, cross: true, sway: 0.5, scale: 0.9 + r() * 0.2 }); take(x, z, 2.6);
  }
  { const [x, z] = lane.pts.reduce((b, p) => (Math.abs(p[1] + 11) < Math.abs(b[1] + 11) ? p : b)); popup(...K.sign(), { x: x + 2.6, z: z + 0.6, yaw: -0.3, solid: 0.3 }); take(x + 2.6, z + 0.6, 1); }

  // the small fill along the levees and the lane: pampas grass, cosmos, bushes, tufts, pumpkins
  rnd = P2.rng(505);
  const SMALL = ['susuki', 'cosmos', 'tuft', 'bush', 'susuki', 'tuft', 'cosmos', 'pumpkins'];
  const stamps = { tuft: [K.tuft(), K.tuft(), K.tuft()].map(([pts, paint]) => ({ pts, m: H.printed(pts, paint) })) };
  for (let gz = -66; gz <= 26; gz += 2.6) for (let gx = -66; gx <= 86; gx += 2.6) {
    const r = P2.rng(((gx + 300) * 4421) ^ ((gz + 300) * 9973));
    const x = gx + (r() - 0.5) * 1.8, z = gz + (r() - 0.5) * 1.8;
    if (r() < 0.45 || !see(x, z, 0.05, 1) || !free(x, z, 0.7)) continue;
    const kind = SMALL[Math.floor(r() * SMALL.length)]; rnd = r;
    if (kind === 'tuft') { const S = stamps.tuft[Math.floor(r() * 3)]; popup(S.pts, null, { materials: S.m, x, z, scale: 0.7 + r() * 0.4, sway: 0.5 }); }
    else popup(...K[kind](), { x, z, yaw: (r() - 0.5) * 0.6, scale: 0.8 + r() * 0.3, sway: kind === 'pumpkins' ? 0 : 0.6 });
    take(x, z, 1.2);
  }

  // far layered hills (never walked on), stepped lighter toward the front, cut by the top edge
  rnd = P2.rng(606);
  for (const [hx, hz, col] of [[-62, -78, C.hill], [-20, -84, '#8a6a40'], [24, -80, C.hill], [52, -60, '#7a6a44'], [84, -66, '#8a6a40']]) {
    for (let k = 0; k < 3; k++) popup(...K.hill(k, col), { x: hx + (k - 1) * 2, z: hz + k * 2.2, yaw: 0 });
  }
}

// ---- 5b. the lake: a jetty on the west shore (it rises like a house when it comes into view), cattails, rocks and
// pampas round the bank, trees behind the far shore; a heron wading, ducks drifting, foxes on the far bank, hens by the path
function buildLake() {
  walk.block((x, z) => inLake(x, z, 0.97));   // the water stops the walk (the jetty's deck stands above it)
  rnd = P2.rng(707);
  const spot = (x0, z0, r, rad = 3) => { const rr = P2.rng(Math.abs(Math.floor(x0 * 31 + z0 * 7)) + 1); for (let k = 0; k < 60; k++) { const a = rr() * 6.283, d = rr() * rad, x = x0 + Math.cos(a) * d, z = z0 + Math.sin(a) * d; if (free(x, z, r)) return [x, z]; } return null; };
  // the jetty: an OPEN construction (a posts face, a plank deck, a posts support), low over the water, reached from the bank
  const JW = 8, JD = 2.1, JH = 0.55, jx = 37.4, jz = LAKE.z + JD / 2;
  const posts = (w, h) => P2.fromDrawing((gg) => { D.rect(gg, -w / 2, h - 0.16, w, 0.16); const n = Math.round(w / 0.8); for (let i = 0; i <= n; i++) D.rect(gg, -w / 2 + (n ? i * (w - 0.18) / n : 0), 0, 0.18, h); }, { w: w + 0.1, h: h + 0.05, name: 'posts' });
  const wood = (n, vertical) => (P) => { const { box } = P; P.gradient('#a8784a', '#7a5232', 0); P.felt(0.5);
    P.layer((g) => { for (let i = 0; i < n; i++) { const t = i / n; if (vertical) g.fillRect(box.x0 + box.w * t + 0.03, box.y0, box.w / n - 0.06, box.h); else g.fillRect(box.x0, box.y0 + box.h * t + 0.03, box.w, box.h / n - 0.06); } }, '#b78a56', { lip: 0.8 });
    P.marks('stripe', { color: '#4a2e1a', alpha: 0.3, size: 0.05 }); P.innerShade('#3a2010', { alpha: 0.3, blurPx: 8 }); };
  const jetty = platform({ w: JW, d: JD, h: JH, paper: H.paper, seed: 141, facePts: posts(JW, JH), supportPts: posts(JW * 0.9, JH).map(([px, py]) => [px, py - JH]),
    paints: { face: wood(1, true), deck: wood(Math.round(JW / 0.42), true), support: wood(1, true) }, print: H.cardOpts(jx, jz) });
  jetty.name = 'jetty';
  const j = popup(null, null, { node: jetty, height: JH, x: jx, z: jz, level: true });
  walk.add(jetty);
  const set = { x: jx, z: LAKE.z, hs: [j], up: null }, o = j.order + 0.5;
  set.hs.push(popup(posts(0.22, 1.3), wood(1, true), { parent: jetty.userData.deck, x: JW / 2 - 0.25, z: -0.15, order: o }));   // a mooring post at the end
  set.hs.push(popup(...K.bucket(), { parent: jetty.userData.deck, x: JW / 2 - 1.7, z: -1.3, order: o }));
  set.hs.push(popup(...K.creel(), { parent: jetty.userData.deck, x: JW / 2 - 2.5, z: -0.8, order: o + 0.1 }));
  set.hs.push(popup(...K.boat(), { x: jx + JW / 2 + 0.6, z: jz + 1.7, yaw: 0.2, sway: 0.3 }));
  POP.push(set); take(jx, LAKE.z, JW / 2 + 0.6);
  // the bank: cattails and pampas on the far and side shores, only low rocks and tufts on the near one (the water shows)
  for (const [kind, a, k] of LAKE_BANK) { const [x, z] = lakeAt(a, k); popup(...K[kind](), { x, z, scale: 0.9 + rnd() * 0.25, sway: kind === 'rock' ? 0 : 0.6 }); take(x, z, 1.3); }
  for (const [kind, a, k] of LAKE_TREES) {
    const [x, z] = lakeAt(a, k); if (!free(x, z, 1.5)) continue; popup(...K[kind](), { x, z, cross: true, sway: 0.5 }); take(x, z, 2.6);
  }
  // the wood behind the far and east banks: autumn trees in two loose rows, bushes and pampas at their feet
  const WOOD = ['maple', 'ginkgo', 'cedar', 'maple', 'persimmon', 'cedar', 'ginkgo'];
  for (let i = 0; i < 46; i++) {
    const a = -3.0 + rnd() * 3.9, k = 1.7 + rnd() * 1.1, [x, z] = lakeAt(a, k);
    if (!free(x, z, 1.4)) continue;
    popup(...K[WOOD[i % WOOD.length]](), { x, z, cross: true, sway: 0.5, scale: 0.85 + rnd() * 0.3 }); take(x, z, 2.4);
  }
  for (let i = 0; i < 30; i++) {
    const a = -3.0 + rnd() * 3.9, k = 1.3 + rnd() * 0.9, [x, z] = lakeAt(a, k), kind = ['bush', 'susuki', 'cosmos', 'tuft', 'bush'][i % 5];
    if (!free(x, z, 0.8)) continue;
    popup(...K[kind](), { x, z, scale: 0.8 + rnd() * 0.3, sway: kind === 'bush' ? 0 : 0.6 }); take(x, z, 1.2);
  }
  // the lake's creatures: a heron wading by the east shore, two ducks drifting, two foxes on the far bank, hens by the path
  { const [x, z] = lakeAt(0.05, 0.9); LIFE.creatures.push([popup(...K.heron(), { x, z, scale: 1.1 }), 'perch']); }
  for (const [x, z, roam, sc] of [[49, -17.5, 1.0, 1.0], [44, -9.6, 0.55, 0.85]]) LIFE.floaters.push([popup(...K.duck(), { x, z, scale: sc }), roam]);
  for (const [a, k] of [[-1.85, 1.3], [-0.75, 1.32]]) { const p = spot(...lakeAt(a, k), 0.6, 2.5); if (p) { LIFE.creatures.push([popup(...K.fox(), { x: p[0], z: p[1] }), 'shy']); take(p[0], p[1], 1.2); } }
  for (let i = 0; i < 3; i++) { const p = spot(26 - i * 0.8, -9 + i * 1.2, 0.5, 2.5); if (p) { LIFE.creatures.push([popup(...K.hen(), { x: p[0], z: p[1], scale: 0.95 }), 'peck']); take(p[0], p[1], 0.8); } }
  { const p = spot(24, -11, 1.2, 3); if (p) { popup(...K.strawStack(), { x: p[0], z: p[1], cross: true, solid: 0.7 }); take(p[0], p[1], 1.6); } }
}

// ---- 6. the houses rise as they come into view (house first, then its door scene); once up, they stay up ---------
// A house rises when its middle is inside the frame (a small inset from the edges, so it pops where you can see it).
const VIEW = { x: 0.92, top: 0.88, bottom: -0.95 };   // in screen units, -1..1
const _v = new H.THREE.Vector3();
const inView = (s) => { _v.set(s.x, 2, s.z).project(H.camera); return _v.z < 1 && Math.abs(_v.x) < VIEW.x && _v.y < VIEW.top && _v.y > VIEW.bottom; };
let life = null, leafBurst = null;
H.onStep(() => {
  if (!H.hero || !POP.length) return;
  for (const s of POP) {
    if (s.up) continue;                                   // risen for good
    const want = inView(s);
    if (s.up === null && !want) { for (const h of s.hs) { h.onStart = null; h.set(0, 0); } s.up = false; continue; }   // start folded, silently
    if (!want) continue;
    s.up = true;
    s.hs.forEach((h, i) => H.fold(h, true, i * 0.12));
    if (leafBurst) leafBurst.spawn([s.x, 1.2, s.z], { count: 14, speed: 1.2, scale: 0.75 });
  }
});
H.onRestart(() => { for (const s of POP) s.up = null; });

// ---- 6b. camera shots (運鏡): walking into a place with a view, the lens eases off the follow framing to a composed
// shot of the whole place, the traveller kept in it; walking out, it eases back to following him. Add places to SHOTS:
//   weight(x, z): 0..1, how much this shot wants the lens with him standing at (x, z)
//   aim(x, z): the point the lens looks at; dist / pitch: the lens distance and tilt; yaw: a small turn (deg)
const smoothstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const SHOTS = [{
  name: 'lake',
  weight: (x, z) => 1 - smoothstep(1.5, 2.1, lakeK(x, z)),   // full on the bank and the jetty; none ~8 units off it
  aim: (x, z) => [LAKE.x * 0.62 + x * 0.38, 0.6, LAKE.z * 0.62 + z * 0.38 - 1.0],   // the lake, leaning toward him
  dist: 70, pitch: 55, yaw: 7,
}];
{
  const CAM = { w: 0, shot: SHOTS[0], aim: new H.THREE.Vector3(), fresh: true, ease: 1.1 };
  const _a = new H.THREE.Vector3(), rad = Math.PI / 180;
  const controller = (t, dt, { camera, target, post, view, lights, fitShadow, shadowAt }) => {
    const S = CAM.shot, s = CAM.w * CAM.w * (3 - 2 * CAM.w);
    _a.set(target.x + (CAM.aim.x - target.x) * s, target.y + (CAM.aim.y - target.y) * s, target.z + (CAM.aim.z - target.z) * s);
    const dist = view.dist + (S.dist - view.dist) * s;
    const pit = (view.pitch + (S.pitch - view.pitch) * s + Math.sin(t * 0.17) * 0.3) * rad, yaw = (view.yaw + S.yaw * s + Math.sin(t * 0.21) * 0.5) * rad;   // the follow lens's slow breathing, kept
    camera.position.set(_a.x + Math.sin(yaw) * Math.cos(pit) * dist, _a.y + Math.sin(pit) * dist, _a.z + Math.cos(yaw) * Math.cos(pit) * dist);
    camera.lookAt(_a);
    // the sharp band: from just behind him (the follow lens's) toward the middle of the shot
    const hp = H.hero.group.position, kd = view.dist / 66, fx = hp.x - 3 * kd, fy = 1.8 + hp.y, fz = hp.z - 4 * kd, k = s * 0.4;
    post.focus.set(fx + (_a.x - fx) * k, fy + (_a.y - fy) * k, fz + (_a.z - fz) * k);
    if (_a.distanceTo(shadowAt) > 2) { shadowAt.copy(_a); fitShadow(lights, shadowAt); }
  };
  H.onStep((t, dt) => {
    if (!H.hero || !dt) return;
    const p = H.hero.group.position;
    let best = null, bw = 0; for (const S of SHOTS) { const w = S.weight(p.x, p.z); if (w > bw) { bw = w; best = S; } }
    if (best && best !== CAM.shot && CAM.w < 0.02) { CAM.shot = best; CAM.fresh = true; }   // change places only once the lens is back on him
    const goal = best === CAM.shot ? bw : 0;
    CAM.w += (goal - CAM.w) * (1 - Math.exp(-dt / CAM.ease));
    if (CAM.w < 0.002 && goal === 0) { CAM.w = 0; H.cameraController = null; CAM.fresh = true; return; }   // the harness's own follow lens
    const [ax, ay, az] = CAM.shot.aim(p.x, p.z);
    if (CAM.fresh) { CAM.aim.set(ax, ay, az); CAM.fresh = false; } else CAM.aim.lerp(_a.set(ax, ay, az), 1 - Math.exp(-dt / 0.7));   // the aim drifts calmly with him
    H.cameraController = controller;
  });
  H.onRestart(() => { CAM.w = 0; CAM.fresh = true; H.cameraController = null; });
}

// ---- 7. a living world: this valley's autumn -----------------------------------------------------------------------
if (!flags.TEST) {
  life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 23, wind: [0.9, 0.42] });
  life.fallers({ count: 55, cut: 'leaf', colors: [C.persimmon, C.maple, C.ginkgo, '#a8452a'], size: [0.2, 0.3], land: 9 });
  life.flyers({ count: 10, cut: 'wing', colors: ['#d8452c', '#e0603a', '#c23a26'], anchors: LIFE.paddies.slice(0, 10), roam: 2.2, height: [0.7, 1.3], size: 0.2 });   // red dragonflies
  life.flyers({ count: 6, cut: 'wing', colors: ['#d8452c', '#c23a26', '#4a7a8a'], anchors: LAKE_BANK.filter(([k]) => k === 'reeds').map(([, a]) => lakeAt(a, 0.95)), roam: 1.4, height: [0.5, 1.0], size: 0.2 });   // and over the cattails
  life.flock({ size: 4, height: 3.4, colors: ['#3a302c', '#4a3c34'], every: 26 });   // crows
  life.puffs({ at: LIFE.vents, perEmitter: 3, life: 4.5, rise: 0.45, size: [0.12, 0.26], colors: ['#f3e8d2', '#ece0c8'] });
  life.cloudShadows({ count: 4 });
  leafBurst = life.bursts({ cut: 'leaf', colors: [C.persimmon, C.ginkgo, C.maple, '#f3e2b8'], size: [0.16, 0.26] });
  for (const [h, behaviour] of LIFE.creatures) life.critter(h.group, { behaviour, hero: H.hero.group.position, walk: H.walk, roam: 1.2 });
  for (const [h, roam] of LIFE.floaters) life.critter(h.group, { behaviour: 'float', roam, speed: 0.22 });
  // the lake's fish, and lure fishing from the bank and the jetty (fishing.js)
  createFishing(H, { life, lake: { LAKE, inLake, lakeK, lakeAt }, staff: HERO_DOLL.getObjectByName('staff'), bank: LAKE_BANK, pads: [[-1.3, -0.4], [0.1, 0.7], [2.5, 2.9]] });
  life.setNight({ night: 1, dusk: 0.5 }[flags.MOOD] ?? 0);
  life.reset(H.target);
  H.onStep((t, dt) => life.update(dt, H.target));
  H.onRestart(() => life.reset(H.target));
}

H.cue(0, () => H.setOpen(true));   // the world rises once at the start (and again on restart); nothing ever folds back
H.start();
// the hint fades once he starts walking
addEventListener('keydown', () => { const el = document.getElementById('hint'); if (el) setTimeout(() => { el.style.opacity = '0'; }, 4000); }, { once: true });
