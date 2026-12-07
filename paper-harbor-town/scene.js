// 紙港口小鎮：一座從地面展開的港口小鎮（three.js + papercraft kit）
//
// PAPER SPEC
// BRIEF    "a small three.js scene of a harbour town unfolding from the ground". Morning, a calm Mediterranean-ish
//          fishing harbour; no hero. Must: the town rises out of the flat printed page in a wave. Must not: sky, horizon.
// SUBJECT  a curved quay holding a bay; a pier with moored boats; a lighthouse at the tip of a stone breakwater; terraced
//          houses climbing the slope behind the quay, a bell tower. The eye goes to the pier and the lighthouse first.
// STOCK    warm cream cardstock, quiet fibre; water printed into the page with a cut stone lip.
// PALETTE  ground #ddd2b8 / paving #e9dfc8 / lane #f2e9d4, sea #5e93a0 + deep #3d6f7d, walls cream #f1e3c4,
//          ochre #e8bd7e, salmon #e4a184, aqua #b7d0cc, roofs terracotta #c4573a #a9452f #d67b45, shutters #2e5d78,
//          green #4f7a5c, olive #8b9a5a, ink #3a2418, shadow leak #8e5a3c.
// LIGHT    morning key warm, from the left-front (default harness dir), fill ~1/3, warm amber-brown shadows.
// LENS     fov 26, pitch 44-50, sharp band ~40 %, max blur 16 px; olive trees and crates overlap the bottom edge.
// GROUND   stone paving with joints, cobbled lanes, olive-grass patches on the slope, sea with ripples and foam.
// LAYOUT   the quay edge is the leading line (bottom -> curving to the upper left); town on the right, bay on the left.
// MOTION   autoOpen false: the page lies flat, then the pier and lighthouse rise, then the town ripples outward from the
//          harbour, then the trees and props; a slow crane-out with a gentle orbit, drag to turn.
// LIFE     gulls crossing, boats bobbing, chimney smoke, cloud shadows, cats.
// TYPES    houses/warehouse = box folds; tower/lighthouse = prism folds; pier = platform; trees = crosses; props = cards.
// SOUND    the kit's soft flaps only.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, boxFold, prismFold, platform, clusterLayout, layeredCard } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';

const C = {
  ground: '#ddd2b8', paving: '#e9dfc8', lane: '#f2e9d4', grass: '#b8b585', grassB: '#a3a774',
  sea: '#5e93a0', deep: '#3d6f7d', lip: '#cdbd9e', foam: '#eef0e4',
  wallA: '#f1e3c4', wallB: '#e8bd7e', wallC: '#e4a184', wallD: '#b7d0cc', wallE: '#efd6a6',
  roofA: '#c4573a', roofB: '#a9452f', roofC: '#d67b45',
  shutter: '#2e5d78', shutterB: '#4f7a5c', door: '#6b3a24', olive: '#7f8f4f', oliveB: '#97a463', cypress: '#4d6a45',
  wood: '#9c6a44', woodB: '#b8875a', stone: '#c3b394', ink: '#3a2418', cream: '#f6ecd6', red: '#c9473a', mustard: '#e0a93a',
};

const H = createHarness({
  ground: C.ground, autoOpen: false, roam: true, crossTurn: 40,
  view: { pitch: 47, dist: 72, target: [0, 1.5, -8] },
  bounds: { x0: -80, x1: 70, z0: -75, z1: 45 },
  light: { leak: '#8e5a3c' },
});
const D = P2.draw2;
let rnd = P2.rng(11);
const between = (a, b) => a + rnd() * (b - a);
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];

// ---- the quay line (leading line) and the breakwater -------------------------------------------------------------
const QUAY = P2.pathLine([[-13, 40], [-9, 16], [-5.5, 5], [-4.5, -5], [-6.5, -15], [-12, -23], [-22, -29], [-40, -33], [-75, -35]]).pts;
const quayX = (z) => {                                   // the quay's x at z (the line runs monotonic in z)
  for (let i = 0; i < QUAY.length - 1; i++) { const [x0, z0] = QUAY[i], [x1, z1] = QUAY[i + 1]; if ((z <= z0 && z >= z1)) return x0 + (x1 - x0) * (z - z0) / ((z1 - z0) || 1); }
  return z > QUAY[0][1] ? QUAY[0][0] : QUAY[QUAY.length - 1][0];
};
const BREAK = P2.pathLine([[-80, -11], [-52, -14], [-34, -14], [-24, -12], [-19.5, -10]]).pts;
const LH = [-18.6, -9.6];                               // the lighthouse on the breakwater's head
const seaPoly = [...QUAY, [-90, -36], [-90, 50], [-14, 50]];
const inPoly = (x, z, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
const distTo = (x, z, pts) => { let d = 1e9; for (const [px, pz] of pts) d = Math.min(d, Math.hypot(x - px, z - pz)); return d; };
const onBreak = (x, z) => distTo(x, z, BREAK) < 2.4;
const inSea = (x, z) => inPoly(x, z, seaPoly) && !onBreak(x, z);
const off = (z, o) => [quayX(z) + o, z];               // a point `o` units inland from the quay
// lanes running with the quay, inland
const laneA = P2.pathLine([[-2, 40], [1.5, 16], [4.8, 4], [5.6, -6], [3.8, -15], [-1, -22], [-8, -27]]).pts;
const laneB = P2.pathLine([[10, 40], [12.5, 14], [15.5, 2], [16.5, -8], [14, -18], [9, -26], [2, -31]]).pts;
const stairs = P2.pathLine([[-4, -9.5], [3, -10], [10, -12.5], [19, -13], [30, -16]]).pts;

// ---- the printed ground -------------------------------------------------------------------------------------------
H.printGround(({ g, ppu, X, Z, rnd: r, washes, torn, bandOf, line, drifts, water }) => {
  washes([C.ground, C.ground, C.paving, '#d6caae']);
  // grass on the slope above the town and between the lanes
  for (const [cx, cz, rx, rz] of [[26, -30, 22, 10], [34, 2, 10, 16], [8, -40, 30, 9], [22, 26, 12, 8], [-30, -50, 40, 10]]) {
    const pts = Array.from({ length: 36 }, (_, i) => { const a = i / 36 * 6.283, w = 1 + 0.12 * Math.sin(a * 3 + cx) + 0.06 * Math.sin(a * 7); return [cx + Math.cos(a) * rx * w, cz + Math.sin(a) * rz * w]; });
    torn(pts, P2.rgba(C.grass, 0.85));
  }
  // the paved quay: a pale band along the water with flagstone joints
  torn(bandOf(QUAY.map(([x, z]) => [x + 2.6, z]), 3.2), C.paving);
  for (let i = 0; i < QUAY.length; i += 2) {
    const [x, z] = QUAY[i];
    for (let k = 0.6; k < 5.6; k += 1.4) { g.strokeStyle = P2.rgba('#b8a785', 0.45); g.lineWidth = 0.06 * ppu; g.beginPath(); g.moveTo(X(x + k), Z(z - 0.6)); g.lineTo(X(x + k), Z(z + 0.6)); g.stroke(); }
  }
  // lanes: torn strips of pale paper with cobbles
  for (const L of [laneA, laneB, stairs]) {
    torn(bandOf(L, 1.5), C.lane);
    for (let k = 0; k < L.length * 4; k++) {
      const [x, z] = L[Math.floor(r() * L.length)], ox = (r() - 0.5) * 2.4, oz = (r() - 0.5) * 2.4, rr = (0.14 + r() * 0.1) * ppu;
      g.fillStyle = r() < 0.6 ? P2.rgba('#c9b994', 0.6) : P2.rgba('#fff8e6', 0.7);
      g.beginPath(); g.ellipse(X(x + ox), Z(z + oz), rr * 1.3, rr, r() * 3, 0, 7); g.fill();
    }
  }
  for (let k = 0; k < 9; k++) { const [x, z] = stairs[Math.floor(k / 9 * stairs.length)]; line([[x - 0.2, z - 1.4], [x + 0.2, z + 1.4]], 0.12, P2.rgba('#a8936c', 0.6)); }
  // the sea: a cut stone lip, the water, a deeper middle, ripples and foam along the quay
  water(seaPoly, { colors: [C.sea, C.deep], rim: C.lip, rimPts: [...QUAY.map(([x, z]) => [x + 0.55, z]), [-90, -35.5], [-90, 50], [-13.5, 50]], edge: 'cut',
    deepPts: [...QUAY.map(([x, z]) => [x - 9, z]), [-90, -42], [-90, 50], [-22, 50]], markColor: P2.rgba(C.foam, 0.8), flow: 0.15, density: 1.2 });
  line(QUAY.map(([x, z]) => [x - 0.6, z]), 0.16, P2.rgba(C.foam, 0.7));
  // the breakwater: a band of grey-cream stone with block joints
  torn(bandOf(BREAK, 2.1), '#cfc2a4');
  torn(bandOf(BREAK, 1.3), '#e4dac2');
  for (let i = 0; i < BREAK.length; i++) { const [x, z] = BREAK[i]; if (i % 2) line([[x, z - 1.3], [x + 0.3, z + 1.3]], 0.07, P2.rgba('#9f8f70', 0.55)); }
  // the lighthouse's round foot on the breakwater's head
  g.fillStyle = '#e4dac2'; g.beginPath(); g.ellipse(X(LH[0]), Z(LH[1]), 3.0 * ppu, 3.0 * ppu, 0, 0, 7); g.fill();
  g.strokeStyle = P2.rgba('#9f8f70', 0.7); g.lineWidth = 0.08 * ppu; g.stroke();
  // grass ticks and wild flowers in drifts, off the water and the lanes
  drifts((x, y) => {
    if (r() < 0.8) { g.strokeStyle = P2.rgba(r() < 0.5 ? '#7d8650' : '#9aa264', 0.7); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y - 4 - r() * 4); g.stroke(); }
    else { g.fillStyle = r() < 0.5 ? '#f3e6c8' : '#d9824a'; g.beginPath(); g.arc(x, y, 1.7, 0, 7); g.fill(); }
  }, { threshold: 0.7 });
});

// ---- prints -----------------------------------------------------------------------------------------------------------
const fleck = (P, c) => P.marks('dot', { color: P2.shade(c, -0.4), alpha: 0.18, size: 0.025, density: 0.5 });
// a house front: plaster, a string course, shuttered windows in a grid, a door with a step, flower boxes
const paintFront = (wall, shutter, { floors = 2, cols = 2, door = true, w = 4, h = 4 } = {}) => (P) => {
  const { box } = P;
  P.gradient(P2.shade(wall, 0.06), P2.shade(wall, -0.08), 0.3); P.felt(0.35); fleck(P, wall);
  P.parts((gg, ink) => {
    gg.fillStyle = ink(P2.shade(wall, -0.12)); D.rect(gg, box.x0, box.y0, box.w, box.h * 0.12);           // a plinth
    gg.fillStyle = ink(P2.shade(wall, 0.12)); D.rect(gg, box.x0, box.y0 + box.h * 0.52, box.w, box.h * 0.035); // string course
    const fh = box.h / (floors + 0.3);
    for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) {
      const cx = box.x0 + box.w * (c + 0.5) / cols, cy = box.y0 + fh * (f + 0.45) + box.h * 0.06;
      if (door && f === 0 && c === Math.floor(cols / 2)) continue;
      const ww = Math.min(0.62, box.w / cols * 0.3), wh = ww * 1.45;
      gg.fillStyle = ink(shutter); D.rect(gg, cx - ww * 1.45, cy - wh / 2, ww * 0.55, wh, 0.03); D.rect(gg, cx + ww * 0.9, cy - wh / 2, ww * 0.55, wh, 0.03);
      gg.fillStyle = ink('#3b3a46'); D.rect(gg, cx - ww * 0.82, cy - wh / 2, ww * 1.64, wh, 0.05);
      gg.fillStyle = ink(C.cream, 'print'); D.rect(gg, cx - 0.03, cy - wh / 2, 0.06, wh); D.rect(gg, cx - ww * 0.82, cy, ww * 1.64, 0.05);
      if (f > 0 && (c + f) % 2 === 0) { gg.fillStyle = ink(C.wood); D.rect(gg, cx - ww, cy - wh / 2 - 0.16, ww * 2, 0.16); gg.fillStyle = ink(pick(['#d9534a', '#e48a3a', '#f0c8d0'])); for (let q = -2; q <= 2; q++) D.ell(gg, cx + q * ww * 0.4, cy - wh / 2, 0.11, 0.1); }
    }
    if (door) {
      const cx = box.x0 + box.w * (Math.floor(cols / 2) + 0.5) / cols;
      gg.fillStyle = ink(P2.shade(wall, -0.2)); D.rect(gg, cx - 0.52, box.y0, 1.04, 1.75, 0.45);
      gg.fillStyle = ink(C.door); D.rect(gg, cx - 0.4, box.y0, 0.8, 1.6, 0.38);
      gg.fillStyle = ink(C.mustard, 'print'); D.ell(gg, cx + 0.22, box.y0 + 0.8, 0.05, 0.05);
    }
  }, { depth: 0.8 });
  P.innerShade(P2.shade(wall, -0.55), { alpha: 0.3, blurPx: 8 });
};
const paintGable = (wall) => (P) => {
  const { box } = P;
  P.gradient(P2.shade(wall, -0.02), P2.shade(wall, -0.14), 0.3); P.felt(0.35); fleck(P, wall);
  P.parts((gg, ink) => {
    gg.fillStyle = ink(P2.shade(wall, -0.16)); D.rect(gg, box.x0, box.y0, box.w, box.h * 0.1);
    gg.fillStyle = ink('#3b3a46'); D.ell(gg, (box.x0 + box.x1) / 2, box.y0 + box.h * 0.72, 0.28, 0.28);
    gg.fillStyle = ink('#3b3a46'); D.rect(gg, (box.x0 + box.x1) / 2 - 0.3, box.y0 + box.h * 0.3, 0.6, 0.9, 0.04);
  }, { depth: 0.8 });
  P.innerShade(P2.shade(wall, -0.55), { alpha: 0.3, blurPx: 8 });
};
// terracotta roof: scalloped tile rows, three tones
const paintRoof = (roof) => (P) => {
  P.gradient(P2.shade(roof, 0.08), P2.shade(roof, -0.1), 0); P.felt(0.3);
  P2.scallopTiles(P, P.box, { color: roof, rows: 6 });
  P.innerShade(P2.shade(roof, -0.6), { alpha: 0.3, blurPx: 8 });
};
const plain = (c, k = 0.1) => (P) => { P.gradient(P2.shade(c, k), P2.shade(c, -k), 0.4); P.felt(0.4); fleck(P, c); P.innerShade(P2.shade(c, -0.55), { alpha: 0.3, blurPx: 6 }); };
const woodPaint = (c, n = 4, vertical = false) => (P) => {
  const { box } = P; P.gradient(P2.shade(c, 0.1), P2.shade(c, -0.12), 0.3); P.felt(0.4);
  P.parts((gg, ink) => { gg.fillStyle = ink(P2.shade(c, -0.25), 'print'); for (let i = 1; i < n; i++) vertical ? D.rect(gg, box.x0 + box.w * i / n - 0.02, box.y0, 0.04, box.h) : D.rect(gg, box.x0, box.y0 + box.h * i / n - 0.02, box.w, 0.04); });
  P.marks('tick', { color: P2.shade(c, -0.35), alpha: 0.3, size: 0.04, angle: vertical ? 1.5 : 0 });
  P.innerShade(P2.shade(c, -0.6), { alpha: 0.35, blurPx: 6 });
};

// ---- the pieces --------------------------------------------------------------------------------------------------------
const opened = [];          // [handle, wave delay]: the choreography raises them in this order
const add = (h, delay) => { opened.push([h, delay]); return h; };
const chimneys = [], floaters = [], creatures = [], keep = [];
const mark = (x, z, r) => keep.push([x, z, r]);
const free = (x, z, m = 0) => !inSea(x, z) && !onBreak(x, z) && distTo(x, z, laneA) > 1.7 + m && distTo(x, z, laneB) > 1.7 + m && distTo(x, z, stairs) > 1.7 + m && keep.every(([kx, kz, r]) => Math.hypot(x - kx, z - kz) > r + m);
const ORIGIN = [-6, -4];    // the town unfolds outward from the pier's foot
const waveAt = (x, z, base = 0.35) => base + Math.hypot(x - ORIGIN[0], z - ORIGIN[1]) * 0.055;

function house(x, z, { w = 4.4, d = 3.6, wallH = 4.2, roofH = 2.2, wall = C.wallA, roof = C.roofA, shutter = C.shutter, floors = 2, cols = 2, yaw = -0.35, seed = 1 } = {}) {
  const node = boxFold({ w, d, wallH, roofH, paper: H.paper, seed, print: H.cardOpts(x, z),
    paints: { front: paintFront(wall, shutter, { floors, cols }), gable: paintGable(wall), roof: paintRoof(roof) } });
  // a chimney on the ridge: a small card riding the roof, its smoke from the top
  const chim = makeCard(P2.shape.rect(0.55, 1.2), { paper: H.paper, seed: seed + 50, paint: plain(P2.shade(wall, -0.1)), pxPerUnit: 48, folds: ['bottom'] });
  chim.position.set(w * (rnd() < 0.5 ? -0.28 : 0.28), -0.1, 0); node.userData.ridge.add(chim);
  const top = new H.THREE.Object3D(); top.position.set(0, 1.25, 0); chim.add(top); chimneys.push(top);
  const h = H.popup(null, null, { node, height: wallH + roofH, x, z, yaw, solid: Math.max(w, d) * 0.5 });
  mark(x, z, Math.max(w, d) * 0.62);
  return add(h, waveAt(x, z));
}

// a boat: a side-on hull card with a cabin or a sail (drawn as layered parts)
const boatPiece = (kind, hull, s = 1) => P2.drawnPiece((gg, ink) => {
  if (kind === 'sail') { gg.fillStyle = ink(C.wood); D.rect(gg, -0.04 * s, 0.4 * s, 0.08 * s, 2.4 * s); gg.fillStyle = ink(C.cream); D.poly(gg, [[0.0, 0.7 * s], [0.0, 2.7 * s], [1.2 * s, 0.75 * s]]); gg.fillStyle = ink(pick(['#e7a23e', '#d9cdb0', '#c9473a'])); D.poly(gg, [[0.0, 0.75 * s], [0.0, 2.3 * s], [-0.85 * s, 0.8 * s]]); }
  else { gg.fillStyle = ink(C.cream); D.rect(gg, -0.55 * s, 0.4 * s, 1.0 * s, 0.85 * s, 0.06 * s); gg.fillStyle = ink(C.roofA); D.rect(gg, -0.65 * s, 1.2 * s, 1.2 * s, 0.14 * s); gg.fillStyle = ink('#3b3a46'); D.rect(gg, -0.38 * s, 0.7 * s, 0.26 * s, 0.26 * s, 0.03 * s); D.rect(gg, 0.0, 0.7 * s, 0.26 * s, 0.26 * s, 0.03 * s); gg.fillStyle = ink(C.wood); D.rect(gg, 0.75 * s, 0.4 * s, 0.07 * s, 1.6 * s); }
  gg.fillStyle = ink(hull); D.poly(gg, [[-1.55 * s, 0.55 * s], [1.7 * s, 0.6 * s], [1.15 * s, 0], [-1.2 * s, 0]]);
  gg.fillStyle = ink(C.cream); D.rect(gg, -1.45 * s, 0.4 * s, 3.05 * s, 0.11 * s);
  gg.fillStyle = ink(P2.shade(hull, -0.3), 'print'); D.rect(gg, -1.2 * s, 0, 2.35 * s, 0.08 * s);
}, { w: 3.6 * s, h: 3 * s, name: 'boat' });
function boat(x, z, { kind = 'cabin', hull = C.shutter, scale = 1.25, yaw = 0.2, bob = 0.35 } = {}) {
  const h = H.popup(...boatPiece(kind, hull), { x, z, yaw, scale, sway: 0.3 });
  floaters.push([h, bob]); return add(h, waveAt(x, z, 0.2));
}

const K = {
  crate: () => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(C.woodB); D.rect(gg, -0.6, 0, 1.2, 1.0, 0.04); gg.fillStyle = ink(P2.shade(C.woodB, -0.2)); D.rect(gg, -0.6, 0.45, 1.2, 0.1); D.rect(gg, -0.6, 0, 0.12, 1); D.rect(gg, 0.48, 0, 0.12, 1); gg.fillStyle = ink(pick([C.red, C.shutter]), 'print'); D.ell(gg, 0, 0.75, 0.14, 0.1); }, { w: 1.3, h: 1.1, name: 'crate' }),
  fishbox: () => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink('#8fb3b8'); for (let i = 0; i < 4; i++) D.ell(gg, -0.45 + i * 0.3, 0.72, 0.22, 0.1, 0.3); gg.fillStyle = ink(C.shutter); D.rect(gg, -0.75, 0, 1.5, 0.7, 0.05); gg.fillStyle = ink(C.cream, 'print'); D.rect(gg, -0.75, 0.3, 1.5, 0.07); }, { w: 1.6, h: 0.9, name: 'fish box' }),
  barrel: () => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(C.wood); D.rect(gg, -0.5, 0, 1.0, 1.3, 0.25); gg.fillStyle = ink('#5d4a3a'); D.rect(gg, -0.52, 0.25, 1.04, 0.1); D.rect(gg, -0.52, 0.95, 1.04, 0.1); gg.fillStyle = ink(P2.shade(C.wood, 0.2), 'print'); D.rect(gg, -0.15, 0.1, 0.06, 1.1); }, { w: 1.1, h: 1.35, name: 'barrel' }),
  bollard: () => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink('#4a4a52'); D.rect(gg, -0.3, 0, 0.6, 0.75, 0.12); D.rect(gg, -0.42, 0.65, 0.84, 0.2, 0.08); gg.fillStyle = ink('#c2a97a'); D.rect(gg, -0.6, 0.3, 1.2, 0.12, 0.05); }, { w: 1.3, h: 0.9, name: 'bollard' }),
  lamp: () => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink('#3e4a4e'); D.rect(gg, -0.08, 0, 0.16, 3.0); D.rect(gg, -0.28, 0, 0.56, 0.22, 0.05); D.poly(gg, [[-0.34, 3.4], [0, 3.7], [0.34, 3.4]]); gg.fillStyle = ink('#ffd77a'); D.rect(gg, -0.24, 2.95, 0.48, 0.48, 0.05); gg.fillStyle = ink('#3e4a4e', 'print'); D.rect(gg, -0.03, 2.95, 0.06, 0.48); }, { w: 0.8, h: 3.8, name: 'lamp' }),
  netrack: () => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(C.wood); D.rect(gg, -1.5, 0, 0.14, 2.0); D.rect(gg, 1.36, 0, 0.14, 2.0); D.rect(gg, -1.6, 1.85, 3.2, 0.14); gg.fillStyle = ink('#c98a4a'); D.poly(gg, [[-1.4, 1.85], [1.4, 1.85], [1.1, 0.5], [0.3, 0.9], [-0.5, 0.4], [-1.2, 0.8]]); gg.fillStyle = ink(C.cream); for (let i = 0; i < 4; i++) D.ell(gg, -1 + i * 0.65, 1.0 + (i % 2) * 0.3, 0.12, 0.12); }, { w: 3.3, h: 2.1, name: 'net rack' }),
  pots: () => P2.drawnPiece((gg, ink) => { for (const [px, py] of [[-0.6, 0], [0.5, 0], [-0.05, 0.75]]) { gg.fillStyle = ink('#7c5a3c'); D.rect(gg, px - 0.48, py, 0.96, 0.8, 0.35); gg.fillStyle = ink('#c9a26c', 'print'); for (let k = 1; k < 4; k++) D.rect(gg, px - 0.45 + k * 0.23, py + 0.05, 0.04, 0.7); } }, { w: 2.2, h: 1.6, name: 'lobster pots' }),
  anchor: () => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink('#4a4a52'); D.rect(gg, -0.09, 0.2, 0.18, 1.8); D.rect(gg, -0.5, 1.7, 1.0, 0.14); D.poly(gg, [[-0.9, 0.7], [-0.7, 0.2], [0, 0], [0.7, 0.2], [0.9, 0.7], [0.6, 0.45], [0, 0.25], [-0.6, 0.45]]); gg.fillStyle = ink(C.mustard); D.ell(gg, 0, 2.1, 0.2, 0.2); }, { w: 2, h: 2.4, name: 'anchor' }),
  stall: (c) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(C.wood); D.rect(gg, -1.7, 0, 0.14, 2.6); D.rect(gg, 1.56, 0, 0.14, 2.6); gg.fillStyle = ink(C.woodB); D.rect(gg, -1.8, 0, 3.6, 1.2, 0.05); gg.fillStyle = ink('#e4c06a'); for (let i = 0; i < 6; i++) D.ell(gg, -1.4 + i * 0.55, 1.3, 0.24, 0.2); gg.fillStyle = ink(C.cream); D.poly(gg, [[-2.0, 2.4], [2.0, 2.4], [1.8, 3.2], [-1.8, 3.2]]); gg.fillStyle = ink(c); for (let i = 0; i < 4; i++) D.poly(gg, [[-2.0 + i * 1.0, 2.4], [-1.5 + i * 1.0, 2.4], [-1.45 + i * 1.0, 3.2], [-1.8 + i * 0.95, 3.2]]); for (let i = 0; i < 8; i++) D.ell(gg, -1.75 + i * 0.5, 2.4, 0.25, 0.2); }, { w: 4.2, h: 3.3, name: 'stall' }),
  bench: () => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(C.shutterB); D.rect(gg, -1.2, 0.55, 2.4, 0.16); D.rect(gg, -1.2, 0.95, 2.4, 0.14); D.rect(gg, -1.2, 1.25, 2.4, 0.14); gg.fillStyle = ink('#3e4a4e'); D.rect(gg, -1.05, 0, 0.12, 1.4); D.rect(gg, 0.93, 0, 0.12, 1.4); }, { w: 2.5, h: 1.45, name: 'bench' }),
  potplant: () => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink('#c46a42'); D.poly(gg, [[-0.45, 0], [0.45, 0], [0.55, 0.7], [-0.55, 0.7]]); gg.fillStyle = ink('#5f8450'); for (let i = 0; i < 6; i++) D.ell(gg, -0.45 + i * 0.18, 1.0 + Math.sin(i * 2) * 0.12, 0.26, 0.32); gg.fillStyle = ink(pick(['#e0555a', '#f0c8d0', '#f4e3b8']), 'print'); for (let i = 0; i < 5; i++) D.ell(gg, -0.4 + i * 0.2, 1.15 + Math.cos(i * 3) * 0.15, 0.08, 0.08); }, { w: 1.7, h: 1.9, name: 'pot plant' }),
  cat: () => P2.drawnPiece((gg, ink) => { const c = pick(['#d98a3e', '#8f8172', '#f1e3c4']); gg.fillStyle = ink(c); D.ell(gg, 0, 0.42, 0.55, 0.38); D.ell(gg, 0.5, 0.82, 0.3, 0.27); D.poly(gg, [[0.3, 0.95], [0.36, 1.25], [0.5, 1.02]]); D.poly(gg, [[0.62, 1.02], [0.74, 1.25], [0.78, 0.95]]); D.rect(gg, -0.8, 0.15, 0.5, 0.12, 0.06); gg.fillStyle = ink('#2a1608', 'print'); D.ell(gg, 0.45, 0.86, 0.04, 0.05); D.ell(gg, 0.62, 0.86, 0.04, 0.05); }, { w: 1.8, h: 1.3, name: 'cat' }),
  buoy: () => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(C.red); D.ell(gg, 0, 0.45, 0.45, 0.45); gg.fillStyle = ink(C.cream); D.rect(gg, -0.45, 0.35, 0.9, 0.2); gg.fillStyle = ink('#3e4a4e'); D.rect(gg, -0.05, 0.85, 0.1, 0.5); }, { w: 1, h: 1.4, name: 'buoy' }),
  rock: () => [P2.roughen(P2.shape.mound(rnd, { w: between(2.2, 3.2), h: between(1.2, 1.7), lobes: 4, depth: 0.12 }), rnd), (P) => { const c = pick(['#bcae90', '#a99c80', '#c9bc9e']); P.gradient(P2.shade(c, 0.15), P2.shade(c, -0.12), 0.5); P.felt(0.5); P.layer((g) => { const { box } = P; g.beginPath(); g.moveTo(box.x0 + box.w * 0.55, box.y0); g.lineTo(box.x1, box.y0 + box.h * 0.6); g.lineTo(box.x0 + box.w * 0.6, box.y1); g.closePath(); g.fill(); }, P2.shade(c, -0.18), { lip: 0.7 }); P.marks('tick', { color: P2.shade(c, -0.4), alpha: 0.3, size: 0.05, angle: 0.9 }); }],
  shrub: () => [P2.roughen(P2.shape.mound(rnd, { w: between(2.4, 3.4), h: between(1.4, 1.9), lobes: 6, depth: 0.25 }), rnd), (P) => { const c = pick([C.olive, C.oliveB, '#6f8a58']); P.gradient(P2.shade(c, 0.12), P2.shade(c, -0.14), 0.4); P.felt(0.4); P.marks('leaf', { color: P2.shade(c, 0.28), alpha: 0.75, size: 0.12 }); P.marks('dot', { color: pick(['#e5a3b4', '#f4e3b8', '#d9824a']), alpha: 0.9, size: 0.05, density: 0.4 }); P.innerShade(P2.shade(c, -0.6), { alpha: 0.4, blurPx: 8 }); }],
};
// trees: olive (a round silvery crown on a twisted trunk) and cypress (a tall flame), both slotted crosses
const olive = () => {
  const h = between(5.5, 7), w = h * 0.9;
  const pts = P2.roughen(P2.shape.radial(rnd, { cx: 0, cy: h * 0.66, rx: w / 2, ry: h * 0.3, lobes: 9, depth: 0.16, stalk: { w: 0.7, base: 0 } }), rnd);
  const leaf = pick([C.olive, C.oliveB, '#8a9a6a']);
  return [pts, (P) => { const { box } = P; P.fill(P2.shade(leaf, -0.12)); P.felt(0.4);
    P.parts((gg, ink) => {
      gg.fillStyle = ink('#6e5038'); D.poly(gg, [[-0.4, box.y0], [0.42, box.y0], [0.18, box.y0 + box.h * 0.42], [0.5, box.y0 + box.h * 0.55], [-0.1, box.y0 + box.h * 0.5], [-0.25, box.y0 + box.h * 0.42]]);
      gg.fillStyle = ink(leaf); D.ell(gg, -box.w * 0.08, box.y0 + box.h * 0.7, box.w * 0.36, box.h * 0.2);
      gg.fillStyle = ink(P2.shade(leaf, 0.16)); for (let i = 0; i < 20; i++) { const a = i * 2.4, rr = 0.12 + (i % 5) * 0.06; D.ell(gg, Math.cos(a) * box.w * rr, box.y0 + box.h * (0.68 + Math.sin(a) * 0.15), box.w * 0.075, box.h * 0.03, a); }
      gg.fillStyle = ink('#dfe3c6', 'print'); for (let i = 0; i < 14; i++) { const a = i * 1.7 + 0.5, rr = 0.1 + (i % 4) * 0.08; D.ell(gg, Math.cos(a) * box.w * rr, box.y0 + box.h * (0.7 + Math.sin(a) * 0.14), box.w * 0.035, box.h * 0.012, a); }
      gg.fillStyle = ink('#3f4a2a', 'print'); for (let i = 0; i < 9; i++) D.ell(gg, (rnd() - 0.5) * box.w * 0.6, box.y0 + box.h * (0.58 + rnd() * 0.3), 0.07, 0.07);
    }, { depth: 0.9 }); P.innerShade(P2.shade(leaf, -0.6), { alpha: 0.35, blurPx: 8 }); }];
};
const cypress = () => {
  const h = between(7.5, 10), w = h * 0.26;
  const pts = []; for (let i = 0; i <= 30; i++) { const t = i / 30, y = t * h, k = Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.05 + 0.04)), 0.7); pts.push([w / 2 * k * (1 + 0.06 * Math.sin(t * 23)), y]); }
  const out = [[0.25, 0], ...pts.slice(1, -1), [0, h], ...pts.slice(1, -1).reverse().map(([x, y]) => [-x, y]), [-0.25, 0]];
  return [out, (P) => { const { box } = P; P.gradient(P2.shade(C.cypress, 0.08), P2.shade(C.cypress, -0.16), 0.2); P.felt(0.4);
    P.parts((gg, ink) => { gg.fillStyle = ink(P2.shade(C.cypress, 0.18)); for (let i = 0; i < 14; i++) { const y = box.y0 + box.h * (0.12 + i * 0.06); D.ell(gg, (i % 2 ? 0.2 : -0.2) * box.w, y, box.w * 0.22, box.h * 0.03, i % 2 ? 0.5 : -0.5); } }, { depth: 0.8 });
    P.innerShade(P2.shade(C.cypress, -0.6), { alpha: 0.4, blurPx: 8 }); }];
};
// nested hills behind the town: 3-4 parallel sails stepped in value
const sail = (w, h, lean) => { const p = [[w / 2, 0]]; for (let i = 1; i < 30; i++) { const t = i / 30, x = w / 2 - t * w, k = Math.min(1, Math.abs(x / (w / 2) - lean)); p.push([x, h * (1 - Math.pow(k, 1.6)) * (0.95 + 0.05 * Math.sin(t * 13))]); } p.push([-w / 2, 0]); return p; };
const hillPaint = (c) => (P) => { P.gradient(P2.shade(c, 0.1), P2.shade(c, -0.1), 0); P.felt(0.4); P.layer((g) => { const { box } = P; g.fillRect(box.x0, box.y0 + box.h * 0.78, box.w, box.h * 0.04); }, P2.shade(c, 0.2), { lip: 0.6 }); P.marks('dab', { color: P2.shade(c, -0.2), alpha: 0.45, size: 0.06, density: 0.6 }); P.marks('dot', { color: '#f3e6c8', alpha: 0.6, size: 0.03, density: 0.25 }); };
function hills(x, z, { w = 16, h = 7, n = 3, col = C.grassB } = {}) {
  for (let k = 0; k < n; k++) add(H.popup(P2.roughen(sail(w * (1 - k * 0.12), h * (1 - k * 0.2), 0.15 + (k % 2) * 0.2), rnd), hillPaint(P2.shade(col, -0.18 + k * 0.12)), { x: x + (k - 1) * w * 0.12, z: z + k * 1.2, yaw: 0, solid: w * 0.3 }), waveAt(x, z) + k * 0.08);
  mark(x, z + 1, w * 0.45);
}
function group(x, z, kinds, size = 1, ok = free) {
  clusterLayout(x, z, { n: kinds.length, size: size * 4.5, seed: Math.round(x * 13 + z * 7) & 1023 }).forEach((c, i) => {
    if (!ok(c.x, c.z, 0.1)) return;
    const k = kinds[i];
    if (k === 'olive' || k === 'cypress') { add(H.popup(...(k === 'olive' ? olive() : cypress()), { x: c.x, z: c.z, cross: true, sway: 0.6 }), waveAt(c.x, c.z) + 0.3); return; }
    const h = H.popup(...K[k](), { x: c.x, z: c.z, yaw: c.yaw, scale: c.scale * size * (k === 'shrub' || k === 'rock' ? 1 : 1.2), sway: k === 'shrub' ? 0.6 : 0 });
    if (k === 'cat') creatures.push(h);
    add(h, waveAt(c.x, c.z) + 0.3);
  });
}

// ---- the world: landmarks and built ground by hand ---------------------------------------------------------------------
// the pier: an open timber platform from the quay out into the bay, posts face, plank deck, bollards and a lamp on it
{
  const PW = 3, PD = 11, PH = 0.7, [qx, qz] = [quayX(-3) + 0.3, -3];
  const posts = (w, h) => P2.fromDrawing((gg) => { D.rect(gg, -w / 2, h - 0.18, w, 0.18); const n = Math.round(w / 0.8); for (let i = 0; i <= n; i++) D.rect(gg, -w / 2 + i * (w - 0.18) / n, 0, 0.18, h); }, { w: w + 0.1, h: h + 0.05, name: 'posts' });
  const pier = platform({ w: PW, d: PD, h: PH, paper: H.paper, seed: 141, facePts: posts(PW, PH), supportPts: posts(PW * 0.9, PH).map(([px, py]) => [px, py - PH]),
    paints: { face: woodPaint(C.wood, 1, true), deck: woodPaint(C.woodB, Math.round(PD / 0.45)), support: woodPaint(C.wood, 1, true) }, print: H.cardOpts(qx, qz) });
  const p = H.popup(null, null, { node: pier, height: PH, x: qx, z: qz, yaw: Math.PI / 2, level: true });
  add(p, 0.25);
  const deckFrame = pier.userData.deck;
  for (const [dz, k, s] of [[-2.5, 'bollard', 0.8], [-6.5, 'bollard', 0.8], [-10.2, 'lamp', 0.9], [-4.6, 'crate', 0.8], [-8.4, 'barrel', 0.75]]) {
    const dx = k === 'lamp' ? 0.9 : (k === 'bollard' ? 1.1 : -0.7);
    add(H.popup(...K[k](), { parent: deckFrame, x: dx, z: dz, yaw: -Math.PI / 2 + 0.25, scale: s, order: p.order + 0.5 }), 0.7 + (-dz) * 0.04);
  }
  mark(qx - PD / 2, qz, 2);
  // boats moored along both sides of the pier
  boat(qx - 5.5, qz + 3.2, { kind: 'cabin', hull: C.shutter, yaw: 0.15 });
  boat(qx - 9.2, qz - 3.0, { kind: 'sail', hull: C.red, yaw: -0.25, scale: 1.15 });
  boat(qx - 3.5, qz - 3.4, { kind: 'cabin', hull: '#e0a93a', yaw: 0.35, scale: 1.0 });
}
// more boats out in the bay and beyond the breakwater; a buoy
boat(-12.5, 9, { kind: 'cabin', hull: C.shutterB, yaw: -0.2, scale: 1.1 });
boat(-22, 3, { kind: 'sail', hull: '#e8e0cc', yaw: 0.3, scale: 1.3 });
boat(-16, -18, { kind: 'sail', hull: C.shutter, yaw: -0.4, scale: 1.0 });
boat(-30, -24, { kind: 'cabin', hull: C.red, yaw: 0.2, scale: 1.1 });
boat(-32, 14, { kind: 'cabin', hull: '#e0a93a', yaw: -0.3, scale: 1.5 });
for (const [x, z] of [[-17, -3], [-26, -6]]) { const h = H.popup(...K.buoy(), { x, z, scale: 1.1, sway: 0.3 }); floaters.push([h, 0.2]); add(h, waveAt(x, z, 0.2)); }

// the lighthouse: a ten-sided prism tower in red and cream bands, a lantern room and a cap; rocks along the breakwater
{
  const [x, z] = LH, r = 1.45, hh = 9;
  const ring = (n, rr) => Array.from({ length: n }, (_, i) => [Math.cos(-i / n * 6.283 - Math.PI / 2 - Math.PI / n) * rr, Math.sin(-i / n * 6.283 - Math.PI / 2 - Math.PI / n) * rr]);
  const stripes = (P) => { const { box } = P; P.fill(C.cream); P.felt(0.4); P.parts((gg, ink) => { gg.fillStyle = ink(C.red); for (let i = 0; i < 3; i++) D.rect(gg, box.x0 - 0.1, box.y0 + box.h * (0.18 + i * 0.27), box.w + 0.2, box.h * 0.13); gg.fillStyle = ink('#3b3a46'); D.rect(gg, (box.x0 + box.x1) / 2 - 0.13, box.y0 + box.h * 0.62, 0.26, 0.5, 0.1); }, { depth: 0.7 }); P.innerShade('#5a2a18', { alpha: 0.25, blurPx: 8 }); };
  const tower = prismFold(ring(10, r), { h: hh, roof: 'flat', center: true, paper: H.paper, seed: 301, print: H.cardOpts(x, z), paints: { wall: stripes, roof: plain('#4a4a52') } });
  const lantern = prismFold(ring(8, r * 0.75), { h: 1.5, roof: 'pyramid', roofH: 1.3, center: true, paper: H.paper, seed: 331, print: H.cardOpts(x, z),
    paints: { wall: (P) => { const { box } = P; P.fill('#ffd77a'); P.parts((gg, ink) => { gg.fillStyle = ink('#3e4a4e'); D.rect(gg, box.x0, box.y0, box.w, box.h * 0.18); D.rect(gg, box.x0, box.y1 - box.h * 0.1, box.w, box.h * 0.1); D.rect(gg, box.x0, box.y0, box.w * 0.1, box.h); }); P.glow((g) => { g.fillStyle = '#ffffff'; g.fillRect(box.x0 + box.w * 0.15, box.y0 + box.h * 0.2, box.w * 0.8, box.h * 0.65); }); }, roof: plain(C.red) } });
  const lh = H.popup(null, null, { node: tower, height: hh, x, z, yaw: 0, solid: r });
  add(lh, 0.3);
  add(H.popup(null, null, { node: lantern, height: 2.8, parent: tower.userData.top, x: 0, z: 0, yaw: 0, order: lh.order + 0.5 }), 1.6);
  mark(x, z, 3.2);
  // rock cards along the breakwater
  for (let i = 3; i < BREAK.length - 1; i += 3) { const [bx, bz] = BREAK[i]; for (const s of [-1, 1]) add(H.popup(...K.rock(), { x: bx + (rnd() - 0.5), z: bz + s * 1.9, yaw: (rnd() - 0.5) * 0.4, scale: 1.1 }), waveAt(bx, bz, 0.2)); }
}

// the town: houses in terraces along the quay and up the slope, a warehouse on the quay, a bell tower
rnd = P2.rng(77);
const WALLS = [C.wallA, C.wallB, C.wallC, C.wallD, C.wallE], ROOFS = [C.roofA, C.roofB, C.roofC];
let seed = 500;
const doors = [];
// [z, offset inland, w, d, wallH, roofH, floors, cols]
const HOUSES = [
  [16, 4.6, 4.0, 3.4, 3.6, 2.0, 2, 2], [10.5, 4.8, 4.6, 3.6, 4.4, 2.2, 2, 3], [5.5, 4.2, 3.8, 3.4, 5.0, 2.0, 3, 2],
  [-11, 4.8, 4.4, 3.6, 4.2, 2.3, 2, 2], [-16, 5.6, 4.2, 3.4, 4.8, 2.2, 3, 2],
  [18, 12.5, 4.4, 3.6, 4.0, 2.2, 2, 2], [12.5, 13.2, 4.8, 3.6, 4.6, 2.3, 2, 3], [6.5, 13.8, 4.0, 3.4, 5.2, 2.1, 3, 2], [-0.5, 13.2, 4.6, 3.6, 4.2, 2.3, 2, 2],
  [-15.5, 13.5, 4.4, 3.6, 4.6, 2.2, 2, 2], [-21, 11.5, 4.0, 3.4, 4.0, 2.0, 2, 2],
  [13, 21.5, 4.4, 3.6, 4.4, 2.2, 2, 2], [6.5, 22.5, 4.6, 3.6, 5.0, 2.3, 3, 2], [-1, 23, 4.2, 3.4, 4.2, 2.2, 2, 2], [-18.5, 21, 4.6, 3.6, 4.4, 2.3, 2, 2], [-24, 17, 4.0, 3.4, 4.0, 2.0, 2, 2],
  [-5.5, 13.5, 4.0, 3.4, 3.8, 2.1, 2, 2], [-7, 23.5, 4.4, 3.6, 4.6, 2.2, 2, 2], [19, 22, 4.2, 3.4, 4.0, 2.1, 2, 2],
  [8, 30, 4.4, 3.6, 4.2, 2.2, 2, 2], [1, 30.5, 4.0, 3.4, 4.6, 2.1, 3, 2], [-6.5, 30, 4.6, 3.6, 4.0, 2.3, 2, 3], [15, 29, 4.0, 3.4, 4.0, 2.0, 2, 2],
];
HOUSES.forEach(([z, o, w, d, wallH, roofH, floors, cols], i) => {
  const [x] = off(z, o), wall = WALLS[(i * 3 + 1) % WALLS.length], roof = ROOFS[i % 3];
  const yaw = -0.3 + (rnd() - 0.5) * 0.25;
  house(x, z, { w, d, wallH, roofH, floors, cols, wall, roof, shutter: i % 3 === 1 ? C.shutterB : C.shutter, yaw, seed: seed += 17 });
  doors.push([x, z, w, d, yaw, i]);
});
// a little scene beside each door (2-3 different pieces, never the same set twice in a row): the town reads as lived in
const DOOR = [['potplant', 'bench'], ['barrel', 'potplant', 'cat'], ['crate', 'potplant'], ['potplant', 'shrub'], ['bench', 'cat'], ['pots', 'potplant']];
for (const [x, z, w, d, yaw, i] of doors) {
  if (i % 3 === 2) continue;
  const u = w / 2 + 1.0, v = d / 2 + 1.0, gx = x + u * Math.cos(yaw) + v * Math.sin(yaw), gz = z - u * Math.sin(yaw) + v * Math.cos(yaw);
  group(gx, gz, DOOR[i % DOOR.length], 0.55, (px, pz) => !inSea(px, pz) && distTo(px, pz, laneA) > 1.4 && distTo(px, pz, laneB) > 1.4); mark(gx, gz, 1.6);
}
// the warehouse on the quay by the pier: a long low box fold with big doors
{
  const z = -8.5, [x] = off(z, 4.6), w = 6.4, d = 4, wallH = 3.6, roofH = 1.6;
  const front = (P) => { const { box } = P; P.gradient('#d9b48a', '#c89c70', 0.3); P.felt(0.4); P.parts((gg, ink) => { for (const cx of [-1.6, 1.6]) { gg.fillStyle = ink('#6e4a32'); D.rect(gg, cx - 1.0, box.y0, 2.0, 2.6, 0.9); gg.fillStyle = ink(C.woodB, 'print'); for (let k = 0; k < 4; k++) D.rect(gg, cx - 0.9 + k * 0.5, box.y0, 0.05, 2.4); } gg.fillStyle = ink(C.shutter); D.rect(gg, -2.6, box.y1 - 0.9, 5.2, 0.6, 0.05); gg.fillStyle = ink(C.cream, 'print'); for (let k = 0; k < 7; k++) D.rect(gg, -2.3 + k * 0.72, box.y1 - 0.75, 0.4, 0.3, 0.05); }); P.innerShade('#5a3418', { alpha: 0.3, blurPx: 8 }); };
  const node = boxFold({ w, d, wallH, roofH, paper: H.paper, seed: 901, print: H.cardOpts(x, z), paints: { front, gable: paintGable('#d9b48a'), roof: paintRoof(C.roofB) } });
  add(H.popup(null, null, { node, height: wallH + roofH, x, z, yaw: -0.15, solid: 3.4 }), waveAt(x, z)); mark(x, z, 4.4);
}
// the bell tower: a tall square prism with a pyramid roof, at the head of the stairs
{
  const [x, z] = [21, -16.5], s = 2.4, hh = 10;
  const towerFront = (P) => { const { box } = P; P.gradient('#f0dcb4', '#dcc296', 0.3); P.felt(0.4); fleck(P, '#e9d4ac'); P.parts((gg, ink) => { gg.fillStyle = ink('#d2b88a'); D.rect(gg, box.x0, box.y0 + box.h * 0.66, box.w, box.h * 0.04); gg.fillStyle = ink('#3b3a46'); D.rect(gg, -0.45, box.y0 + box.h * 0.73, 0.9, 1.6, 0.45); gg.fillStyle = ink(C.mustard); D.ell(gg, 0, box.y0 + box.h * 0.76, 0.32, 0.3); gg.fillStyle = ink(C.cream); D.ell(gg, 0, box.y0 + box.h * 0.5, 0.62, 0.62); gg.fillStyle = ink(C.ink, 'print'); D.rect(gg, -0.03, box.y0 + box.h * 0.5, 0.06, 0.45); D.rect(gg, -0.03, box.y0 + box.h * 0.5 - 0.03, 0.35, 0.06); gg.fillStyle = ink('#3b3a46'); D.rect(gg, -0.22, box.y0 + box.h * 0.2, 0.44, 0.9, 0.2); }, { depth: 0.8 }); P.innerShade('#5a3418', { alpha: 0.3, blurPx: 8 }); };
  const node = prismFold([[-s / 2, 0], [s / 2, 0], [s / 2, -s], [-s / 2, -s]], { h: hh, roof: 'pyramid', roofH: 3.4, center: true, paper: H.paper, seed: 951, print: H.cardOpts(x, z), paints: { wall: towerFront, roof: paintRoof(C.roofA) } });
  add(H.popup(null, null, { node, height: hh + 3.4, x, z, yaw: -0.3, solid: 1.8 }), waveAt(x, z)); mark(x, z, 3.2);
}
// market stalls, fish boxes and nets along the quay; lamp posts
rnd = P2.rng(91);
for (const [z, c] of [[1.5, C.red], [-5.5, C.shutter], [13, '#e0a93a']]) { const [x] = off(z, 1.9); add(H.popup(...K.stall(c), { x, z, yaw: -0.3, scale: 1.0 }), waveAt(x, z) + 0.2); mark(x, z, 2.2); }
for (const z of [8, -1.5, -14, 20]) { const [x] = off(z, 0.9); add(H.popup(...K.lamp(), { x, z, scale: 1.1 }), waveAt(x, z) + 0.25); mark(x, z, 0.8); }
for (const [z, kinds] of [[3.8, ['fishbox', 'barrel', 'cat']], [-12.5, ['netrack', 'pots', 'crate']], [-20, ['anchor', 'crate', 'fishbox', 'barrel']], [17.5, ['pots', 'crate', 'bollard']], [11, ['bench', 'potplant']]]) {
  const [x] = off(z, 2.2); group(x, z, kinds, 0.7, (px, pz) => !inSea(px, pz) && quayX(pz) < px - 0.6); mark(x, z, 2.2);
}
// the slope behind the town: nested hills, olive groves and cypresses
rnd = P2.rng(123);
hills(30, -36, { w: 22, h: 8, n: 3 }); hills(4, -44, { w: 26, h: 9, n: 4, col: '#9fa772' }); hills(-30, -48, { w: 26, h: 7, n: 3, col: '#a9ad7e' }); hills(42, -14, { w: 14, h: 6, n: 3 });
// the fill: groups of different pieces, olive and cypress trees, where the ground is free
rnd = P2.rng(202);
const placed = [];
const lush = (x, z) => 0.5 + 0.3 * Math.sin(x * 0.17 + 1) * Math.sin(z * 0.13 + 2) + 0.2 * Math.sin(x * 0.07 - z * 0.11);
for (let gz = -42; gz <= 30; gz += 3.4) for (let gx = -40; gx <= 46; gx += 3.4) {
  const x = gx + (rnd() - 0.5) * 2.6, z = gz + (rnd() - 0.5) * 2.6;
  if (!H.inFrame(x, z, 0.15, 3) || !free(x, z, 0.9) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 3.2)) continue;
  placed.push([x, z]);
  const l = lush(x, z);
  if (l > 0.62) add(H.popup(...(rnd() < 0.35 ? cypress() : olive()), { x, z, cross: true, sway: 0.6 }), waveAt(x, z) + 0.35);
  else if (l > 0.28) group(x, z, [pick(['shrub', 'rock']), pick(['potplant', 'shrub']), pick(['crate', 'barrel', 'cat', 'rock'])], 0.8);
  else if (rnd() < 0.5) add(H.popup(...K.shrub(), { x, z, yaw: (rnd() - 0.5) * 0.5, sway: 0.5 }), waveAt(x, z) + 0.35);
}
// big blurred pieces across the bottom edge sell the miniature
for (const [sx, dz, s, kind] of [[0.25, 5, 1.6, 'olive'], [0.95, 6, 1.8, 'olive'], [0.6, 7, 1.3, 'shrub']]) {
  const p = H.groundAt(sx, -1); if (!p || inSea(p.x, p.z + dz)) continue;
  add(kind === 'olive' ? H.popup(...olive(), { x: p.x, z: p.z + dz, cross: true, scale: s, sway: 0.5 }) : H.popup(...K.shrub(), { x: p.x, z: p.z + dz, scale: s }), 1.6);
}

// ---- life: gulls, bobbing boats, chimney smoke, cloud shadows, cats ----------------------------------------------------
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 41, wind: [0.9, -0.3], box: { w: 60, d: 50, h: 9 } });
life.flock({ size: 4, height: 6, every: 14, colors: ['#f6f1e6', '#e3e0d8'], span: 70 });
life.flock({ size: 3, height: 8, every: 19, colors: ['#f6f1e6', '#d9d6ce'], span: 70 });
life.puffs({ at: chimneys.filter((_, i) => i % 2 === 0).map((object) => ({ object })), perEmitter: 2, life: 4, rise: 0.35, size: [0.08, 0.2], colors: ['#f3ece0', '#e9e2d4'] });
life.cloudShadows({ count: 4, alpha: 0.12, color: '#1a2a3c' });
for (const [h, roam] of floaters) life.critter(h.group, { behaviour: 'float', roam });
for (const h of creatures) life.critter(h.group, { behaviour: 'graze', roam: 0.8 });
life.reset(H.target);
H.onStep((t, dt) => life.update(dt, H.target));
H.onRestart(() => life.reset(H.target));

// ---- choreography: the page lies flat, then the harbour unfolds outward from the pier ----------------------------------
let isOpen = false;
H.cue(0.6, () => { isOpen = true; for (const [h, d] of opened) H.fold(h, true, d); });
const params = new URLSearchParams(location.search);
// the camera: a slow crane out from close over the pier to the wide view, then a gentle orbit; drag turns it
const sm = (a, b, t) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
let userYaw = 0, userPitch = 0, dragging = null;
const cvs = H.renderer.domElement;
cvs.addEventListener('pointerdown', (e) => { dragging = { x: e.clientX, y: e.clientY }; });
addEventListener('pointermove', (e) => { if (!dragging) return; userYaw = Math.max(-0.9, Math.min(0.9, userYaw - (e.clientX - dragging.x) * 0.004)); userPitch = Math.max(-5, Math.min(6, userPitch + (e.clientY - dragging.y) * 0.05)); dragging = { x: e.clientX, y: e.clientY }; });
addEventListener('pointerup', () => { dragging = null; });
const camAt = (t) => {
  const u = sm(0.2, 9, t), tgt = [-6 + 5.5 * u, 1.5 + 0.5 * u, -5 - 3 * u];
  const azim = -0.55 + 0.5 * u + Math.sin(t * 0.09) * 0.12 * sm(8, 14, t), pitchDeg = 52 - 6 * u, dist = 46 + 26 * u;
  return { tgt, azim, pitchDeg, dist };
};
H.setCameraController((t, dt, ctx) => {
  const c = camAt(params.has('wide') ? 30 : t), az = c.azim + userYaw, pitch = Math.max(40, Math.min(55, c.pitchDeg + userPitch));
  const horiz = c.dist * Math.cos(pitch * Math.PI / 180);
  ctx.target.set(...c.tgt);
  ctx.camera.position.set(c.tgt[0] + Math.sin(az) * horiz, c.tgt[1] + c.dist * Math.sin(pitch * Math.PI / 180), c.tgt[2] + Math.cos(az) * horiz);
  ctx.camera.lookAt(ctx.target);
  ctx.fitShadow(ctx.lights, ctx.target);
});

// buttons: fold the town flat or raise it again; replay the opening
document.getElementById('toggle')?.addEventListener('click', () => { isOpen = !isOpen; H.setOpen(isOpen); document.getElementById('toggle').textContent = isOpen ? '▼ 收回紙鎮' : '▲ 展開紙鎮'; });
document.getElementById('replay')?.addEventListener('click', () => { const pc = window.__papercraft; pc.restart(); pc.resume?.(); isOpen = false; document.getElementById('toggle').textContent = '▼ 收回紙鎮'; });

H.start();
