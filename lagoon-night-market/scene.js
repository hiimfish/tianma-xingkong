// 潟湖高腳夜市：a night market on stilts over a lagoon, in pop-up papercraft.
//
// PAPER SPEC
// BRIEF    a night market built on stilts over a lagoon; colours from the user's photo (PALETTE below is a placeholder
//          until the photo arrives: every colour lives in C, so the photo only re-tints C). Taiwanese night-market
//          stalls (oyster omelette, grilled squid, bubble tea, goldfish scooping, balloon darts, candied fruit, fruit),
//          oyster racks and mangroves in the water, sampans, red lanterns.
// SUBJECT  a winding boardwalk of stilt decks across dark lagoon water, each deck a lit stall; first read: the warm
//          lantern-lit stalls against the cool water.
// STOCK    cardstock, quiet fibre; kraft backs.
// PALETTE  water #3f8a98 / deep #2a6476 / shallows #6aa9ac, mud #b9a27a, wood #9a6a42 / dark #6b4428, lantern red
//          #c8432e, amber #efb043, cream #efe2c6, teal awning #2f8f8a, magenta #b8467a, mangrove #4f7a4a, ink #2a1a10.
// LIGHT    night: pale-blue moon key from upper left (~45 deg up), blue fill ~0.45, warm lamp pools at every stall,
//          navy-teal haze far away, shadows navy.
// LENS     fov ~28, pitch 48, sharp band ~40 %, max blur 14 px, big blurred mangroves and a sampan across the bottom.
// FORMAT   16:9 page (any window), review frames 1600x900.
// GROUND   the lagoon: printed water in stepped tones, torn mudflats, printed lantern reflections, ripple dashes.
// LAYOUT   the boardwalk runs from the lower right up to the upper left and bends twice; stall decks hang off it on
//          both sides; open water, mudflats, oyster racks and mangroves around.
// MOTION   decks rise on their hinges first, then the stalls on them (back wall, front frame, counter), then the people.
// LIFE     fireflies over the mangroves, steam from the griddles, embers over the grill, sampans bobbing, egrets.
// TYPES    platform (stilt decks), parallel cards (stall = back wall + frame + counter), box fold (stilt houses), full
//          cross (lantern poles, mooring posts), fan cards (mangroves), facing cards (people, props), printed water.
// SOUND    the harness's soft flaps only.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { platform, boxFold, fanCard, makeCard } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness, MOODS } from './harness.js';

// ---- 1. palette (placeholder until the user's photo) ---------------------------------------------------------------
// two looks: 'photo' (default: the muted moonlit look of the user's reference photo: deep navy shadows, slate-teal
// water, dark teal foliage with pale leaves, vermilion lanterns and warm pink-gold lamp pools) and 'vivid' (?look=vivid,
// the first version: saturated blue water, warm orange light)
const LOOK = new URLSearchParams(location.search).get('look') === 'vivid' ? 'vivid' : 'photo';
const C = LOOK === 'vivid' ? {
  water: '#3f8a98', waterD: '#2a6476', waterL: '#6aa9ac', mud: '#b9a27a', mudD: '#8f7a58', foam: '#e6e2cc',
  wood: '#9a6a42', woodD: '#6b4428', woodL: '#c08c5a', bamboo: '#c9a860',
  red: '#c8432e', redD: '#8f2a1e', amber: '#efb043', cream: '#efe2c6', creamD: '#d9c7a2',
  teal: '#2f8f8a', magenta: '#b8467a', indigo: '#3d4f8f', leaf: '#4f7a4a', leafL: '#7a9a56',
  tin: '#8d989c', tinD: '#66727a', ink: '#2a1a10', glow: '#ffc45a', skin: '#f0d2ae', hair: '#2e2018',
} : {
  water: '#56767e', waterD: '#3a5560', waterL: '#8fa6a4', mud: '#c9beac', mudD: '#9a8f80', foam: '#dfe2d6',
  wood: '#7a5a4e', woodD: '#4e3632', woodL: '#977664', bamboo: '#b8a47a',
  red: '#d0402a', redD: '#9a2a1e', amber: '#f0b450', cream: '#efe6d4', creamD: '#d8ccb6',
  teal: '#2f6a6a', magenta: '#8a5aa8', indigo: '#3a4a7a', leaf: '#3f7470', leafL: '#d4dcc6',
  tin: '#6e5a58', tinD: '#4a3836', ink: '#1e1418', glow: '#ffd27a', skin: '#ecd0b4', hair: '#2a1e1e',
};
const FONT = '"Noto Serif TC", "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", serif';

const NIGHT = LOOK === 'vivid'
  ? { ...MOODS.night, post: { ...MOODS.night.post, haze: '#0f2c44', hazeStart: 18, hazeEnd: 62, hazeAmount: 0.85, greenDesat: 0.08, saturation: 1.1 } }
  : { ...MOODS.night, key: '#b8c6f0', ki: 1.3, fill: '#5a6aa8', fi: 0.55, sky: '#2a3a80', skyG: '#141a34', si: 0.7, leak: '#1a2466', glow: 1.6, lamp: 6.5,
      post: { ...MOODS.night.post, exposure: 0.88, saturation: 1.0, haze: '#0a1636', hazeStart: 12, hazeEnd: 50, hazeAmount: 0.95, vignette: 0.22, vignetteColor: '#050a1e', shadowTint: '#0e1640', greenDesat: 0.05 } };
const H = createHarness({
  ground: C.water, stock: '#f1eee6',
  view: { pitch: 48, dist: 64, target: [-1, 1.5, -8] },
  bounds: { x0: -66, x1: 66, z0: -66, z1: 38 },
  mood: 'night', moods: { ...MOODS, night: NIGHT },
  lens: { greenDesat: 0.08 },
  focus: [-1, 2, -8], subject: [-1, -8],
});
const { flags } = H;
const D = P2.draw2;
let rnd = P2.rng(11);
const between = (a, b) => a + rnd() * (b - a);
const popup = (pts, paint, o = {}) => H.popup(pts, paint, o);
const LIFE = { steam: [], embers: [], fireflies: [], floaters: [] };

// ---- 2. the boardwalk plan: stall decks (pods) and the walkways between them --------------------------------------
// [x, z, w, d, yaw, what]
const PODS = [
  [21, 9, 7.5, 6, -0.12, 'squid'],
  [11, 1, 8, 6.2, 0.1, 'oyster'],
  [19, -8, 7, 5.6, -0.2, 'house'],
  [1, -6, 8, 6, -0.05, 'tea'],
  [-10, -1, 7.4, 5.6, 0.18, 'fish'],
  [-6, -14, 8.2, 6, 0.12, 'balloon'],
  [5, -21, 7, 5.6, -0.15, 'house2'],
  [-16, -21, 7.6, 6, -0.1, 'fruit'],
  [-26, -12, 7, 5.6, 0.2, 'candy'],
  [-25, -31, 8, 6, 0.05, 'house3'],
  [-6, -31, 7.2, 5.6, -0.1, 'stage'],
];
const LINKS = [[0, 1], [1, 2], [1, 3], [3, 4], [3, 5], [5, 6], [5, 7], [7, 8], [7, 9], [7, 10]];
const DECK_H = 1.5;
const podAt = (i) => ({ x: PODS[i][0], z: PODS[i][1] });

// ---- 3. the printed lagoon ----------------------------------------------------------------------------------------
const MUDS = [[-34, 2, 9, 5, 0.3], [30, -20, 10, 6, -0.2], [-40, -26, 8, 5, 0.1], [36, 6, 7, 4, 0.5], [-14, 14, 8, 3.6, -0.15], [12, -36, 9, 4, 0.2]];
const blob = (x, z, rx, rz, a, k = 1, n = 36) => Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2, w = 1 + 0.12 * Math.sin(t * 3 + x) + 0.07 * Math.sin(t * 5 + z); const u = Math.cos(t) * rx * k * w, v = Math.sin(t) * rz * k * w; return [x + u * Math.cos(a) - v * Math.sin(a), z + u * Math.sin(a) + v * Math.cos(a)]; });
const inMud = (x, z, m = 0) => MUDS.some(([mx, mz, rx, rz, a]) => { const dx = x - mx, dz = z - mz, u = dx * Math.cos(a) + dz * Math.sin(a), v = -dx * Math.sin(a) + dz * Math.cos(a); return (u / (rx + m)) ** 2 + (v / (rz + m)) ** 2 < 1; });
H.printGround(({ g, ppu, X, Z, rnd: r, washes, torn }) => {
  washes([C.water, C.water, C.waterD, C.waterL, P2.mix(C.water, C.waterD, 0.5)]);
  // deep channels: darker torn water pieces winding through
  for (const [x, z, rx, rz, a] of [[-8, -46, 30, 6, 0.15], [30, 20, 18, 5, -0.4], [-44, 12, 14, 7, 0.6], [0, 26, 22, 4, 0.05]]) torn(blob(x, z, rx, rz, a), P2.rgba(C.waterD, 0.7), 'rgba(0,0,0,0)');
  // shallows around the mudflats, then the mud itself
  for (const m of MUDS) torn(blob(...m, 1.45), P2.rgba(C.waterL, 0.75), 'rgba(240,236,214,0.25)');
  for (const m of MUDS) { torn(blob(...m, 1.0), C.mud, 'rgba(250,240,215,0.75)'); torn(blob(m[0] + 0.6, m[1] + 0.4, m[2] * 0.55, m[3] * 0.5, m[4]), P2.rgba(C.mudD, 0.55), 'rgba(0,0,0,0)'); }
  // mud ripples and crab holes
  for (const [mx, mz, rx, rz, a] of MUDS) for (let k = 0; k < 40; k++) {
    const t = r() * 6.283, q = Math.sqrt(r()) * 0.85, x = mx + Math.cos(t) * rx * q, z = mz + Math.sin(t) * rz * q;
    g.fillStyle = P2.rgba(C.mudD, 0.6); g.beginPath(); g.ellipse(X(x), Z(z), 0.09 * ppu, 0.06 * ppu, 0, 0, 7); g.fill();
  }
  // under every deck: a darker water shadow pool and printed lantern reflections (long wobbling amber strokes toward
  // the viewer: water reflections are printed marks, never a mirror)
  for (const [x, z, w, d] of PODS) {
    torn(blob(x, z + 0.6, w * 0.62, d * 0.62, 0), P2.rgba(C.waterD, 0.55), 'rgba(0,0,0,0)');
    for (let k = 0; k < 7; k++) {
      const sx = x + (k / 6 - 0.5) * w * 0.8 + (r() - 0.5) * 0.6, z0 = z + d / 2 + 0.3, len = 2.2 + r() * 3.2;
      g.strokeStyle = P2.rgba(k % 2 ? C.amber : '#f6d98a', 0.55 + r() * 0.25); g.lineCap = 'round';
      for (let s = 0; s < 6; s++) { const zz = z0 + s * len / 6, ww = (0.55 - s * 0.07) * ppu; g.lineWidth = 0.16 * ppu; g.beginPath(); g.moveTo(X(sx) - ww / 2 + Math.sin(s * 2 + k) * 0.15 * ppu, Z(zz)); g.lineTo(X(sx) + ww / 2 + Math.sin(s * 2 + k) * 0.15 * ppu, Z(zz)); g.stroke(); }
    }
  }
  // ripple dashes in two inks, gathered in drifts (never an even sprinkle)
  for (let k = 0; k < 2600; k++) {
    const x = H.bounds.x0 + r() * (H.bounds.x1 - H.bounds.x0), z = H.bounds.z0 + r() * (H.bounds.z1 - H.bounds.z0);
    if (inMud(x, z, 0.3)) continue;
    if (Math.sin(x * 0.21 + z * 0.13) + Math.sin(x * 0.07 - z * 0.19) < -0.2 && r() < 0.7) continue;
    const l = (0.5 + r() * 1.0) * ppu, pale = r() < 0.7;
    g.strokeStyle = pale ? P2.rgba(C.foam, 0.55) : P2.rgba(C.waterD, 0.7); g.lineWidth = (pale ? 0.11 : 0.09) * ppu; g.lineCap = 'round';
    g.beginPath(); g.moveTo(X(x) - l / 2, Z(z)); g.quadraticCurveTo(X(x), Z(z) - 0.12 * ppu, X(x) + l / 2, Z(z)); g.stroke();
  }
  // oyster-rack rows printed as lines of float dots (the standing racks are cards, below)
  for (const [x0, z0, ang, n] of [[24, -26, 0.2, 14], [-38, -8, -0.3, 12], [30, -32, 0.15, 10], [-44, -34, 0.05, 12]]) for (let row = 0; row < 3; row++) for (let i = 0; i < n; i++) {
    const x = x0 + i * 1.2 * Math.cos(ang) - row * 1.6 * Math.sin(ang), z = z0 + i * 1.2 * Math.sin(ang) + row * 1.6 * Math.cos(ang);
    g.fillStyle = P2.rgba(i % 3 ? C.cream : C.amber, 0.75); g.beginPath(); g.arc(X(x), Z(z), 0.16 * ppu, 0, 7); g.fill();
  }
});

// ---- 4. pieces --------------------------------------------------------------------------------------------------------
const plankPrint = (col, { n = 6, vertical = false, gap = 0.35 } = {}) => (P) => {
  const { box } = P;
  P.gradient(P2.shade(col, 0.08), P2.shade(col, -0.1), 0.4); P.felt(0.4);
  P.layer((g) => {
    for (let i = 0; i < n; i++) {
      g.fillStyle = P2.shade(col, (P.r() - 0.5) * 0.18 + 0.04);
      if (vertical) { const w = box.w / n; g.fillRect(box.x0 + i * w + w * gap * 0.15, box.y0 - 1, w * (1 - gap * 0.3), box.h + 2); }
      else { const h = box.h / n; g.fillRect(box.x0 - 1, box.y0 + i * h + h * gap * 0.15, box.w + 2, h * (1 - gap * 0.3)); }
    }
  }, col, { depth: 0.6 });
  P.marks('hatch', { color: P2.shade(col, -0.4), alpha: 0.25, size: 0.04, angle: vertical ? 1.5 : 0.05 });
  P.marks('dot', { color: P2.shade(col, -0.55), alpha: 0.4, size: 0.03, density: 0.25 });
  P.innerShade(P2.shade(col, -0.6), { alpha: 0.35, blurPx: 8 });
};
// a posts face: a beam on stilts, the gaps cut down to the base (built open: law 9)
const posts = (w, h, beam = 0.32) => P2.fromDrawing((g) => {
  D.rect(g, -w / 2, h - beam, w, beam);
  const n = Math.max(1, Math.round(w / 1.3));
  for (let i = 0; i <= n; i++) { const x = -w / 2 + i * (w - 0.24) / n; D.rect(g, x, 0, 0.24, h); }
}, { w: w + 0.2, h: h + 0.05, name: 'stilts' });
const stiltPrint = (P) => { P.fill(C.woodD); P.marks('hatch', { color: P2.shade(C.woodD, -0.4), alpha: 0.3, size: 0.05, angle: 1.5 }); P.draw((g) => { g.fillStyle = P2.rgba('#1f4a50', 0.55); g.fillRect(P.box.x0 - 1, P.box.y0 - 1, P.box.w + 2, 0.35); }); P.innerShade('#1a0e06', { alpha: 0.35, blurPx: 6 }); };

// a person in the crowd: legs, body, head, headgear, carried item (one drawnPiece, facing the camera)
const PEOPLE = [
  { shirt: C.teal, pants: C.indigo, item: 'cup', hat: null },
  { shirt: C.amber, pants: C.woodD, item: 'bag', hat: 'cap' },
  { shirt: C.magenta, pants: '#3a3a4a', item: 'skewer', hat: null, hairLong: true },
  { shirt: C.cream, pants: C.teal, item: null, hat: 'straw' },
  { shirt: C.red, pants: '#2e3a4a', item: 'balloon', hat: null, kid: true },
  { shirt: '#6c8fb8', pants: C.woodD, item: 'cup', hat: null, hairLong: true },
  { shirt: '#e9d27a', pants: C.indigo, item: 'lantern', hat: null },
  { shirt: C.leafL, pants: '#3a2c24', item: 'bag', hat: 'cap' },
];
const person = (k) => {
  const p = PEOPLE[k % PEOPLE.length], s = p.kid ? 0.72 : 1;
  return P2.drawnPiece((g, ink) => {
    if (p.item === 'balloon') { g.fillStyle = ink(C.red); D.ell(g, 0.42, 3.05 * s, 0.26, 0.3); g.fillStyle = ink('#f0e4c8', 'print'); D.rect(g, 0.41, 1.4 * s, 0.03, 1.4 * s); }
    g.fillStyle = ink(p.pants); D.rect(g, -0.26, 0, 0.22, 1.2 * s, 0.06); D.rect(g, 0.04, 0, 0.22, 1.2 * s, 0.06);
    g.fillStyle = ink(p.shirt); D.rect(g, -0.36, 1.05 * s, 0.72, 0.95 * s, 0.16);
    g.fillStyle = ink(P2.shade(p.shirt, -0.12)); D.rect(g, -0.48, 1.2 * s, 0.16, 0.75 * s, 0.07); D.rect(g, 0.32, 1.2 * s, 0.16, 0.75 * s, 0.07);
    g.fillStyle = ink(C.skin); D.ell(g, 0, 2.3 * s, 0.3, 0.33);
    g.fillStyle = ink(C.hair); if (p.hairLong) D.rect(g, -0.32, 2.0 * s, 0.64, 0.58, 0.2); else D.ell(g, 0, 2.5 * s, 0.3, 0.16);
    if (p.hairLong) { g.fillStyle = ink(C.skin); D.ell(g, 0, 2.26 * s, 0.24, 0.27); }
    if (p.hat === 'cap') { g.fillStyle = ink(C.red); D.rect(g, -0.3, 2.48 * s, 0.6, 0.2, 0.08); D.rect(g, 0.0, 2.46 * s, 0.45, 0.08, 0.03); }
    if (p.hat === 'straw') { g.fillStyle = ink(C.bamboo); D.poly(g, [[-0.62, 2.42 * s], [0.62, 2.42 * s], [0, 2.95 * s]]); }
    g.fillStyle = ink('#2a1608', 'print'); D.ell(g, -0.1, 2.3 * s, 0.035, 0.045); D.ell(g, 0.1, 2.3 * s, 0.035, 0.045);
    g.fillStyle = ink('#c9845a', 'print'); D.ell(g, -0.17, 2.2 * s, 0.04, 0.03); D.ell(g, 0.17, 2.2 * s, 0.04, 0.03);
    g.fillStyle = ink(P2.shade(p.shirt, 0.25), 'print'); D.rect(g, -0.36, 1.55 * s, 0.72, 0.08);
    if (p.item === 'cup') { g.fillStyle = ink('#e9dcc0'); D.rect(g, 0.38, 1.15 * s, 0.24, 0.36, 0.04); g.fillStyle = ink('#6a4a2a', 'print'); D.rect(g, 0.4, 1.17 * s, 0.2, 0.12); }
    if (p.item === 'bag') { g.fillStyle = ink('#f0e4c8'); D.rect(g, -0.66, 0.9 * s, 0.32, 0.4, 0.05); g.fillStyle = ink(C.red, 'print'); D.rect(g, -0.62, 1.05 * s, 0.24, 0.06); }
    if (p.item === 'skewer') { g.fillStyle = ink(C.red); for (let i = 0; i < 3; i++) D.ell(g, 0.5, (1.55 + i * 0.2) * s, 0.1, 0.1); }
    if (p.item === 'lantern') { g.fillStyle = ink(C.red); D.ell(g, 0.56, 1.0 * s, 0.2, 0.24); g.fillStyle = ink(C.amber, 'print'); D.rect(g, 0.38, 0.98 * s, 0.36, 0.05); }
  }, { w: 1.6, h: 3.4, name: 'person' });
};

// signs: a board with characters (the night market's own type)
const signPrint = (text, bg, fg = C.cream) => (P) => {
  const { box, g } = P;
  P.fill(bg); P.felt(0.4);
  P.layer((gg) => { gg.fillStyle = P2.shade(bg, 0.12); gg.fillRect(box.x0 + box.w * 0.06, box.y0 + box.h * 0.14, box.w * 0.88, box.h * 0.72); }, P2.shade(bg, 0.12), { depth: 0.5 });
  P.draw(() => {
    g.save(); g.scale(1, -1); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    const fs = Math.min(box.h * 0.6, box.w * 0.84 / text.length);
    g.font = `700 ${fs}px ${FONT}`; g.fillText(text, (box.x0 + box.x1) / 2, -(box.y0 + box.y1) / 2 + fs * 0.04); g.restore();
  });
  P.glow((gc) => { gc.globalAlpha = 0.25; gc.fillRect(box.x0, box.y0, box.w, box.h); });
  P.innerShade(P2.shade(bg, -0.6), { alpha: 0.35, blurPx: 6 });
};

// a stall's three parallel cards: the back wall (shelves, goods, a gabled tin roof), the front frame (two posts, a
// scalloped valance and the sign above it) and the counter with the goods on it
const STALLS = {
  squid:   { name: '烤魷魚', sign: C.redD, valance: [C.red, C.cream], wall: C.woodL, goods: 'squid', smoke: 'ember' },
  oyster:  { name: '蚵仔煎', sign: C.teal, valance: [C.teal, C.cream], wall: C.creamD, goods: 'griddle', smoke: 'steam' },
  tea:     { name: '珍珠奶茶', sign: C.magenta, valance: [C.magenta, C.cream], wall: '#d8c3a0', goods: 'cups' },
  fish:    { name: '撈金魚', sign: C.indigo, valance: [C.indigo, C.amber], wall: '#c9d2c4', goods: 'tub' },
  balloon: { name: '射氣球', sign: C.red, valance: [C.amber, C.red], wall: '#e0cfa8', goods: 'balloons' },
  fruit:   { name: '水果攤', sign: C.leaf, valance: [C.leaf, C.cream], wall: C.woodL, goods: 'fruit' },
  candy:   { name: '糖葫蘆', sign: C.redD, valance: [C.red, C.amber], wall: '#e3cfa6', goods: 'candy' },
  stage:   { name: '廟口', sign: C.red, valance: [C.red, C.amber], wall: '#d8b87a', goods: 'drum' },
};
function backWall(w, st) {
  const h = 3.3, pts = [[-w / 2, 0], [w / 2, 0], [w / 2, h], [w / 2 + 0.45, h], [w * 0.18, h + 1.15], [-w * 0.18, h + 1.15], [-w / 2 - 0.45, h], [-w / 2, h]];
  const paint = (P) => {
    const { box, g } = P;
    plankPrint(st.wall, { n: 7, vertical: true })(P);
    // the tin roof band (corrugation stripes) across the gable
    P.layer((gg) => { gg.fillStyle = C.tin; gg.beginPath(); gg.moveTo(-w / 2 - 0.5, h - 0.05); gg.lineTo(-w * 0.18, h + 1.2); gg.lineTo(w * 0.18, h + 1.2); gg.lineTo(w / 2 + 0.5, h - 0.05); gg.closePath(); gg.fill(); }, C.tin, { rim: 0.6 });
    P.marks('hatch', { color: C.tinD, alpha: 0.55, size: 0.05, angle: 1.5708, region: { ...box, y0: h - 0.05 } });
    // two shelves of goods and a string of bulbs
    P.layer((gg) => { gg.fillStyle = C.woodD; for (const y of [1.2, 2.2]) gg.fillRect(-w / 2 + 0.3, y, w - 0.6, 0.14); }, C.woodD);
    P.parts((gg, ink) => {
      for (const y of [1.34, 2.34]) for (let x = -w / 2 + 0.55; x < w / 2 - 0.4; x += 0.48) {
        const c = [C.red, C.amber, C.teal, C.cream, C.magenta][Math.floor(P.r() * 5)];
        gg.fillStyle = ink(c); if (P.r() < 0.5) D.rect(gg, x - 0.15, y, 0.3, 0.42, 0.06); else D.ell(gg, x, y + 0.2, 0.17, 0.2);
      }
    }, { depth: 0.5 });
    const bulbs = (gg) => { for (let x = -w / 2 + 0.4; x < w / 2; x += 0.62) D.ell(gg, x, h - 0.35 - Math.sin((x + w / 2) / w * Math.PI) * 0.25, 0.11, 0.13); };
    P.draw((gg) => { gg.fillStyle = C.glow; bulbs(gg); });
    P.glow((gc) => bulbs(gc));
    P.innerShade(P2.shade(st.wall, -0.65), { alpha: 0.4, blurPx: 10 });
  };
  return [pts, paint];
}
function frontFrame(w, st) {
  const h = 3.0, vh = 0.62, sw = Math.min(w * 0.72, 0.62 * st.name.length + 0.9);
  const draw = (g) => {
    D.rect(g, -w / 2, 0, 0.24, h); D.rect(g, w / 2 - 0.24, 0, 0.24, h);
    D.rect(g, -w / 2 - 0.1, h - vh, w + 0.2, vh);
    const n = Math.round(w / 0.55); for (let i = 0; i < n; i++) D.ell(g, -w / 2 - 0.1 + (i + 0.5) * (w + 0.2) / n, h - vh, (w + 0.2) / n / 2, 0.2);
    D.rect(g, -sw / 2, h - 0.05, sw, 1.0, 0.08);
  };
  const pts = P2.fromDrawing(draw, { w: w + 0.4, h: h + 1.05, res: 60, name: 'stall frame' });
  const paint = (P) => {
    const { g } = P;
    P.fill(C.woodD); P.felt(0.4);
    P.layer((gg) => { gg.fillStyle = st.valance[0]; D.rect(gg, -w / 2 - 0.2, h - vh - 0.25, w + 0.4, vh + 0.25); const n = Math.round(w / 0.55); for (let i = 0; i < n; i++) D.ell(gg, -w / 2 - 0.1 + (i + 0.5) * (w + 0.2) / n, h - vh, (w + 0.2) / n / 2, 0.2); }, st.valance[0], { rim: 0.5 });
    P.layer((gg) => { gg.fillStyle = st.valance[1]; const n = Math.round(w / 0.55); for (let i = 0; i < n; i += 2) gg.fillRect(-w / 2 - 0.1 + i * (w + 0.2) / n, h - vh - 0.3, (w + 0.2) / n, vh + 0.3); }, st.valance[1], { depth: 0.5 });
    // the sign board above the valance: a lighter inset panel and the stall's name in cream characters, softly lit
    const sy = h - 0.05;
    P.layer((gg) => { gg.fillStyle = st.sign; D.rect(gg, -sw / 2, sy, sw, 1.0, 0.08); }, st.sign, { rim: 0.5 });
    P.layer((gg) => { gg.fillStyle = P2.shade(st.sign, 0.14); D.rect(gg, -sw / 2 + 0.12, sy + 0.12, sw - 0.24, 0.76, 0.05); }, st.sign, { depth: 0.5 });
    P.draw(() => {
      g.save(); g.scale(1, -1); g.fillStyle = C.cream; g.textAlign = 'center'; g.textBaseline = 'middle';
      const fs = Math.min(0.62, (sw - 0.4) / st.name.length);
      g.font = `700 ${fs}px ${FONT}`; g.fillText(st.name, 0, -(sy + 0.5)); g.restore();
    });
    P.glow((gc) => { gc.globalAlpha = 0.3; D.rect(gc, -sw / 2, sy, sw, 1.0, 0.08); });
    P.innerShade('#1a0e06', { alpha: 0.3, blurPx: 6 });
  };
  return [pts, paint];
}
function counter(w, st) {
  const cw = w * 0.78, ch = 1.25;
  const goods = (g, ink) => {
    const T = st.goods;
    if (T === 'squid') for (let i = 0; i < 6; i++) { const x = -cw / 2 + 0.35 + i * (cw - 0.7) / 5; g.fillStyle = ink('#e08a4a'); D.ell(g, x, ch + 0.45, 0.16, 0.32); g.fillStyle = ink('#c86a32'); D.rect(g, x - 0.14, ch + 0.05, 0.28, 0.22, 0.04); }
    if (T === 'griddle') { g.fillStyle = ink('#3a3430'); D.rect(g, -cw * 0.4, ch, cw * 0.8, 0.22, 0.05); g.fillStyle = ink('#e8c06a'); for (let i = 0; i < 3; i++) D.ell(g, -cw * 0.25 + i * cw * 0.25, ch + 0.28, 0.32, 0.1); }
    if (T === 'cups') for (let i = 0; i < 7; i++) { const x = -cw / 2 + 0.3 + i * (cw - 0.6) / 6; g.fillStyle = ink(i % 2 ? '#e8d4b0' : '#d9b98a'); D.rect(g, x - 0.13, ch, 0.26, 0.46, 0.03); g.fillStyle = ink('#3a2416', 'print'); D.rect(g, x - 0.11, ch + 0.03, 0.22, 0.12); g.fillStyle = ink(C.magenta, 'print'); D.rect(g, x - 0.02, ch + 0.4, 0.04, 0.22); }
    if (T === 'tub') { g.fillStyle = ink('#3f7fbf'); D.rect(g, -cw * 0.45, ch - 0.1, cw * 0.9, 0.35, 0.12); g.fillStyle = ink('#f08a3a', 'print'); for (let i = 0; i < 9; i++) D.ell(g, -cw * 0.38 + i * cw * 0.095, ch + 0.08, 0.08, 0.04); }
    if (T === 'balloons') for (let i = 0; i < 7; i++) { const x = -cw / 2 + 0.3 + i * (cw - 0.6) / 6; g.fillStyle = ink([C.red, C.amber, C.teal, C.magenta, '#6c8fb8'][i % 5]); D.ell(g, x, ch + 0.32, 0.2, 0.25); }
    if (T === 'fruit') for (let i = 0; i < 5; i++) { const x = -cw / 2 + 0.45 + i * (cw - 0.9) / 4; g.fillStyle = ink(i % 2 ? '#e8a23a' : '#4f8a3e'); D.ell(g, x, ch + 0.28, 0.3, 0.28); if (i % 2 === 0) { g.fillStyle = ink('#2f5a2a', 'print'); D.rect(g, x - 0.02, ch + 0.08, 0.04, 0.4); } }
    if (T === 'candy') { g.fillStyle = ink(C.bamboo); D.rect(g, -0.18, ch, 0.36, 1.0, 0.1); g.fillStyle = ink(C.red); for (let i = 0; i < 8; i++) { const a = -1.1 + i * 0.31; D.ell(g, Math.sin(a) * 0.62, ch + 0.9 + Math.cos(a) * 0.45, 0.13, 0.13); } }
    if (T === 'drum') { g.fillStyle = ink(C.red); D.rect(g, -0.5, ch, 1.0, 0.7, 0.3); g.fillStyle = ink(C.cream, 'print'); D.ell(g, 0, ch + 0.35, 0.3, 0.24); }
    // the counter body: planks, a cloth band in the valance colour
    g.fillStyle = ink(C.wood); D.rect(g, -cw / 2, 0, cw, ch, 0.05);
    g.fillStyle = ink(st.valance[0]); D.rect(g, -cw / 2, ch - 0.38, cw, 0.3);
    g.fillStyle = ink(P2.shade(C.wood, -0.3), 'print'); for (let x = -cw / 2 + 0.5; x < cw / 2; x += 0.5) D.rect(g, x, 0.05, 0.04, ch - 0.45);
  };
  return P2.drawnPiece(goods, { w: cw + 0.4, h: ch + 1.6, name: 'counter' });
}

// lantern pole: a full cross (round and upright), a pole with a red paper lantern, lit
const lanternPts = (() => P2.fromDrawing((g) => { D.rect(g, -0.1, 0, 0.2, 4.2); D.ell(g, 0, 4.4, 0.55, 0.62); D.rect(g, -0.3, 4.95, 0.6, 0.16); D.rect(g, -0.3, 3.72, 0.6, 0.16); D.rect(g, -0.04, 3.4, 0.08, 0.4); D.ell(g, 0, 3.32, 0.09, 0.1); }, { w: 1.3, h: 5.2, name: 'lantern pole' }))();
const lanternPaint = (P) => {
  const { box } = P;
  P.fill(C.woodD);
  const body = (g) => D.ell(g, 0, 4.4, 0.55, 0.62);
  P.layer((g) => { g.fillStyle = C.red; body(g); }, C.red);
  P.layer((g) => { g.fillStyle = P2.shade(C.red, 0.18); D.ell(g, 0, 4.4, 0.32, 0.6); }, C.red, { depth: 0.5 });
  P.draw((g) => { g.strokeStyle = P2.rgba(C.redD, 0.8); g.lineWidth = 0.05; for (const k of [-0.33, 0, 0.33]) { g.beginPath(); g.ellipse(0, 4.4, Math.abs(k) * 1.4 + 0.05, 0.6, 0, 0, 7); g.stroke(); } });
  P.layer((g) => { g.fillStyle = '#2a1a10'; D.rect(g, -0.3, 4.95, 0.6, 0.16); D.rect(g, -0.3, 3.72, 0.6, 0.16); }, '#2a1a10');
  P.draw((g) => { g.fillStyle = C.amber; D.ell(g, 0, 3.32, 0.09, 0.1); });
  P.glow((g) => { g.globalAlpha = 0.45; body(g); });
  P.innerShade('#1a0e06', { alpha: 0.3, blurPx: 6 });
};
// a garland card: two poles and a sagging cord of lanterns (glowing)
const garland = (w) => {
  const sag = (x) => 3.6 - 0.7 * (1 - (2 * x / w) ** 2);
  const nL = Math.max(3, Math.round(w / 1.2)), lx = Array.from({ length: nL }, (_, i) => -w / 2 + (i + 0.5) * w / nL);
  const draw = (g) => {
    D.rect(g, -w / 2 - 0.1, 0, 0.18, 3.9); D.rect(g, w / 2 - 0.08, 0, 0.18, 3.9);
    for (let i = 0; i < 24; i++) { const x0 = -w / 2 + i * w / 24, x1 = x0 + w / 24 + 0.02; D.poly(g, [[x0, sag(x0) + 0.05], [x1, sag(x1) + 0.05], [x1, sag(x1) - 0.07], [x0, sag(x0) - 0.07]]); }
    for (const x of lx) { D.rect(g, x - 0.03, sag(x) - 0.3, 0.06, 0.3); D.ell(g, x, sag(x) - 0.58, 0.26, 0.32); }
  };
  const pts = P2.fromDrawing(draw, { w: w + 0.6, h: 4.1, res: 70, name: 'garland' });
  const paint = (P) => {
    P.fill(C.woodD);
    const lan = (g) => { for (const x of lx) D.ell(g, x, sag(x) - 0.58, 0.26, 0.32); };
    P.layer((g) => { lx.forEach((x, i) => { g.fillStyle = i % 3 === 1 ? C.amber : C.red; D.ell(g, x, sag(x) - 0.58, 0.26, 0.32); }); }, C.red);
    P.draw((g) => { g.fillStyle = '#2a1a10'; for (const x of lx) { D.rect(g, x - 0.18, sag(x) - 0.34, 0.36, 0.07); D.rect(g, x - 0.18, sag(x) - 0.88, 0.36, 0.07); } });
    P.glow((g) => { g.globalAlpha = 0.5; lan(g); });
  };
  return [pts, paint];
};

// mangrove clump: a fan pair (dark crown + lighter copy) on arching prop roots
const mangrove = (w) => {
  const h = w * 0.85;
  const draw = (g) => {
    for (let i = 0; i < 6; i++) { const x = -w * 0.35 + i * w * 0.14; D.poly(g, [[x - 0.1, 0], [x + 0.1, 0], [x * 0.3 + 0.08, h * 0.42], [x * 0.3 - 0.08, h * 0.42]]); }
    for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI; D.ell(g, Math.cos(a) * w * 0.32, h * 0.55 + Math.sin(a) * h * 0.3, w * 0.2, h * 0.17); }
    D.ell(g, 0, h * 0.62, w * 0.36, h * 0.22);
  };
  const pts = P2.fromDrawing(draw, { w: w * 1.0, h: h * 1.0, res: 60, name: 'mangrove' });
  const paint = (P) => {
    const { box } = P;
    P.fill(C.woodD);
    P.layer((g) => { g.fillStyle = C.leaf; for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI; D.ell(g, Math.cos(a) * w * 0.32, h * 0.55 + Math.sin(a) * h * 0.3, w * 0.2, h * 0.17); } D.ell(g, 0, h * 0.62, w * 0.36, h * 0.22); }, C.leaf);
    P.layer((g) => { g.fillStyle = C.leafL; for (let i = 0; i < 18; i++) { const a = P.r() * Math.PI, rr = 0.3 + P.r() * 0.65; P2.fillLeaf(g, Math.cos(a) * w * 0.4 * rr, h * 0.55 + Math.sin(a) * h * 0.38 * rr, w * 0.13, a + (P.r() - 0.5)); } }, C.leafL, { depth: 0.6 });
    P.layer((g) => { g.fillStyle = '#e9e0c4'; for (let i = 0; i < 6; i++) D.ell(g, (P.r() - 0.5) * w * 0.6, h * (0.55 + P.r() * 0.3), 0.08, 0.08); }, C.cream, { depth: 0.4 });
    P.draw((g) => { g.fillStyle = P2.rgba('#1f4a50', 0.5); g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, 0.25); });
    P.innerShade('#0e1a10', { alpha: 0.4, blurPx: 8 });
  };
  return [pts, paint];
};
const reeds = (w) => [P2.roughen(P2.shape.mound(rnd, { w, h: w * 0.9, lobes: 8, depth: 0.5 }), rnd), (P) => { P.gradient(C.leafL, P2.shade(C.leaf, -0.1), 0); P.felt(0.4); P.marks('tick', { color: P2.shade(C.leaf, -0.4), alpha: 0.4, size: 0.12 }); P.marks('dab', { color: '#b98a4a', alpha: 0.7, size: 0.07, density: 0.25 }); P.innerShade('#0e1a10', { alpha: 0.35, blurPx: 6 }); }];
// oyster rack: bamboo poles and rails standing out of the water
const rack = (w) => [P2.fromDrawing((g) => { const n = Math.round(w / 0.9); for (let i = 0; i <= n; i++) D.rect(g, -w / 2 + i * (w - 0.14) / n, 0, 0.14, 1.6 + (i % 2) * 0.2); D.rect(g, -w / 2, 0.9, w, 0.12); D.rect(g, -w / 2, 1.4, w, 0.12); for (let i = 0; i < n; i++) D.ell(g, -w / 2 + (i + 0.5) * (w - 0.14) / n, 0.6, 0.18, 0.22); }, { w: w + 0.1, h: 1.9, name: 'oyster rack' }),
  (P) => { P.fill(C.bamboo); P.marks('hatch', { color: P2.shade(C.bamboo, -0.35), alpha: 0.4, size: 0.12, angle: 0 }); P.layer((g) => { const n = Math.round(w / 0.9); g.fillStyle = '#7d8a86'; for (let i = 0; i < n; i++) D.ell(g, -w / 2 + (i + 0.5) * (w - 0.14) / n, 0.6, 0.18, 0.22); }, '#7d8a86'); P.draw((g) => { g.fillStyle = P2.rgba('#1f4a50', 0.5); g.fillRect(P.box.x0 - 1, P.box.y0 - 1, P.box.w + 2, 0.3); }); P.innerShade('#1a1006', { alpha: 0.3, blurPx: 5 }); }];
// a sampan: hull, a little canopy, a lantern on a pole (glowing)
const sampan = (w, lit = true) => {
  const draw = (g) => { D.poly(g, [[-w / 2, 0.55], [w / 2, 0.7], [w * 0.36, 0], [-w * 0.38, 0]]); D.rect(g, -w * 0.18, 0.5, w * 0.36, 0.7, 0.1); D.poly(g, [[-w * 0.24, 1.15], [w * 0.24, 1.15], [w * 0.16, 1.45], [-w * 0.16, 1.45]]); if (lit) { D.rect(g, w * 0.38, 0.5, 0.08, 1.5); D.ell(g, w * 0.42, 1.75, 0.2, 0.24); } };
  const pts = P2.fromDrawing(draw, { w: w + 0.6, h: 2.1, res: 60, name: 'sampan' });
  const paint = (P) => {
    P.fill(C.woodD);
    P.layer((g) => { g.fillStyle = C.wood; D.poly(g, [[-w / 2, 0.55], [w / 2, 0.7], [w * 0.36, 0], [-w * 0.38, 0]]); }, C.wood);
    P.layer((g) => { g.fillStyle = C.teal; D.rect(g, -w / 2 + 0.2, 0.35, w - 0.4, 0.14); }, C.teal, { depth: 0.5 });
    P.layer((g) => { g.fillStyle = C.bamboo; D.rect(g, -w * 0.18, 0.5, w * 0.36, 0.7, 0.1); D.poly(g, [[-w * 0.24, 1.15], [w * 0.24, 1.15], [w * 0.16, 1.45], [-w * 0.16, 1.45]]); }, C.bamboo);
    P.marks('hatch', { color: P2.shade(C.bamboo, -0.4), alpha: 0.4, size: 0.06, angle: 1.4, region: { x0: -w * 0.2, x1: w * 0.2, y0: 0.5, y1: 1.45 } });
    if (lit) { P.layer((g) => { g.fillStyle = C.red; D.ell(g, w * 0.42, 1.75, 0.2, 0.24); }, C.red); P.glow((g) => D.ell(g, w * 0.42, 1.75, 0.2, 0.24)); }
    P.draw((g) => { g.fillStyle = P2.rgba('#1f4a50', 0.55); g.fillRect(P.box.x0 - 1, P.box.y0 - 1, P.box.w + 2, 0.18); });
    P.innerShade('#1a0e06', { alpha: 0.3, blurPx: 6 });
  };
  return [pts, paint];
};
// egret: a white heron standing on one leg
const egret = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#3a3026'); D.rect(g, -0.03, 0, 0.06, 0.8);
  g.fillStyle = ink('#f1ece0'); D.ell(g, 0, 1.05, 0.42, 0.26, -0.3); D.poly(g, [[0.2, 1.1], [0.34, 1.12], [0.3, 1.7], [0.2, 1.68]]); D.ell(g, 0.3, 1.78, 0.13, 0.11);
  g.fillStyle = ink('#e6b43a'); D.poly(g, [[0.38, 1.8], [0.72, 1.74], [0.38, 1.73]]);
  g.fillStyle = ink('#d6cfc0', 'print'); D.ell(g, -0.12, 1.0, 0.25, 0.12, -0.3);
  g.fillStyle = ink('#1a1006', 'print'); D.ell(g, 0.33, 1.8, 0.025, 0.025);
}, { w: 1.3, h: 1.95, name: 'egret' });
const stool = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.red); D.rect(g, -0.3, 0.55, 0.6, 0.14, 0.04); D.rect(g, -0.28, 0, 0.09, 0.6); D.rect(g, 0.19, 0, 0.09, 0.6); }, { w: 0.8, h: 0.8, name: 'stool' });
const table = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#e9dcc0'); D.rect(g, -0.8, 0.85, 1.6, 0.12, 0.03); g.fillStyle = ink(C.woodD); D.rect(g, -0.7, 0, 0.1, 0.9); D.rect(g, 0.6, 0, 0.1, 0.9); g.fillStyle = ink(C.cream); D.rect(g, -0.5, 0.97, 0.3, 0.2, 0.05); g.fillStyle = ink(C.amber); D.ell(g, 0.3, 1.04, 0.2, 0.08); }, { w: 1.8, h: 1.25, name: 'table' });
const jars = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#8a5a3a'); D.ell(g, -0.35, 0.4, 0.35, 0.42); g.fillStyle = ink('#a8704a'); D.ell(g, 0.32, 0.32, 0.3, 0.33); g.fillStyle = ink(C.red); D.rect(g, -0.55, 0.72, 0.4, 0.1); g.fillStyle = ink(C.cream, 'print'); D.rect(g, 0.15, 0.3, 0.3, 0.12); }, { w: 1.4, h: 0.9, name: 'jars' });
const crates = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.woodL); D.rect(g, -0.7, 0, 0.8, 0.6, 0.04); D.rect(g, 0.05, 0, 0.7, 0.5, 0.04); g.fillStyle = ink('#4f8a3e'); for (let i = 0; i < 3; i++) D.ell(g, -0.5 + i * 0.22, 0.65, 0.12, 0.1); g.fillStyle = ink(C.amber); for (let i = 0; i < 3; i++) D.ell(g, 0.2 + i * 0.2, 0.55, 0.11, 0.1); g.fillStyle = ink(P2.shade(C.woodL, -0.35), 'print'); D.rect(g, -0.7, 0.28, 0.8, 0.05); D.rect(g, 0.05, 0.22, 0.7, 0.05); }, { w: 1.6, h: 0.8, name: 'crates' });
const flag = (col, text) => [P2.fromDrawing((g) => { D.rect(g, -0.06, 0, 0.12, 4.0); D.rect(g, 0.06, 1.6, 0.8, 2.2); D.rect(g, 0.06, 3.7, 0.9, 0.12); }, { w: 1.1, h: 4.1, name: 'banner' }),
  (P) => { const { g } = P; P.fill(C.woodD); P.layer((gg) => { gg.fillStyle = col; D.rect(gg, 0.06, 1.6, 0.8, 2.2); }, col); P.draw(() => { g.save(); g.scale(1, -1); g.fillStyle = C.cream; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 0.5px ${FONT}`; [...text].forEach((ch, i) => g.fillText(ch, 0.46, -(3.4 - i * 0.6))); g.restore(); }); P.innerShade('#1a0e06', { alpha: 0.3, blurPx: 5 }); }];
const mooring = () => [P2.fromDrawing((g) => { D.rect(g, -0.13, 0, 0.26, 2.2, 0.06); D.ell(g, 0, 2.2, 0.15, 0.08); }, { w: 0.4, h: 2.35, name: 'post' }), (P) => { P.gradient(C.wood, C.woodD, 1.5); P.marks('hatch', { color: P2.shade(C.woodD, -0.4), alpha: 0.4, size: 0.1, angle: 1.5 }); P.draw((g) => { g.fillStyle = P2.rgba('#1f4a50', 0.6); g.fillRect(P.box.x0 - 1, P.box.y0 - 1, P.box.w + 2, 0.4); g.fillStyle = '#d8d0b8'; g.fillRect(P.box.x0 - 1, 0.4, P.box.w + 2, 0.12); }); }];

// ---- 5. the world -----------------------------------------------------------------------------------------------------
const keepOut = [];
const mark = (x, z, r) => keepOut.push([x, z, r]);
const segDist = (x, z, [ax, az], [bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - ax - dx * t, z - az - dz * t); };
const free = (x, z, m = 0) => keepOut.every(([kx, kz, r]) => Math.hypot(x - kx, z - kz) > r + m) && LINKS.every(([a, b]) => segDist(x, z, [PODS[a][0], PODS[a][1]], [PODS[b][0], PODS[b][1]]) > 2.2 + m);

// a stilt deck centred on (cx, cz), w along its yaw, d deep; returns the popup handle and its deck frame
function stiltDeck(cx, cz, w, d, yaw, h, seed, name) {
  const ox = cx + Math.sin(yaw) * d / 2, oz = cz + Math.cos(yaw) * d / 2;   // the hinge sits on the deck's front edge
  const node = platform({ w, d, h, paper: H.paper, seed, facePts: posts(w, h), supportPts: posts(w * 0.92, h).map(([x, y]) => [x, y - h]),
    paints: { face: stiltPrint, deck: plankPrint(C.wood, { n: Math.max(4, Math.round(w / 0.5)), vertical: true }), support: stiltPrint }, print: H.cardOpts(ox, oz) });
  node.name = name;
  const hd = popup(null, null, { node, height: h, x: ox, z: oz, yaw, level: true });
  return { hd, deck: node.userData.deck, ox, oz, yaw, d, w };
}
const onDeck = (S, pts, paint, x, z, k = 0, o = {}) => popup(pts, paint, { parent: S.deck, x, z, order: S.hd.order + 0.4 + k * 0.12, ...o });

function buildWorld() {
  // walkways first (lower than the pods, tucked under them)
  LINKS.forEach(([a, b], i) => {
    const A = podAt(a), B = podAt(b), dx = B.x - A.x, dz = B.z - A.z, L = Math.hypot(dx, dz);
    let yaw = Math.atan2(-dz, dx); if (Math.cos(yaw) < 0) yaw += Math.PI;
    const S = stiltDeck((A.x + B.x) / 2, (A.z + B.z) / 2, L - 2, 2.4, yaw, DECK_H - 0.06, 500 + i * 7, 'walkway');
    // a low rail on the camera-side edge: posts and a top rail, cut open
    const rail = P2.fromDrawing((g) => { const w = L - 2.4; D.rect(g, -w / 2, 0.95, w, 0.12); const n = Math.round(w / 1.2); for (let k = 0; k <= n; k++) D.rect(g, -w / 2 + k * (w - 0.12) / n, 0, 0.12, 1.07); }, { w: L - 2.2, h: 1.1, name: 'rail' });
    onDeck(S, rail, plankPrint(C.woodL, { n: 1 }), 0, -0.15, 0);
    // a few people on the boardwalk
    rnd = P2.rng(900 + i);
    if (L > 8) for (let k = 0; k < 2; k++) onDeck(S, ...person(i * 3 + k), (k - 0.5) * L * 0.35 + (rnd() - 0.5), -1.4, 1, { yaw: -yaw + (rnd() - 0.5) * 0.3, scale: 0.95 + rnd() * 0.1 });
    if (i % 3 === 0) onDeck(S, lanternPts, lanternPaint, L * 0.3, -2.0, 0.5, { cross: true });
  });
  // the pods with their stalls
  PODS.forEach(([x, z, w, d, yaw, what], i) => {
    const S = stiltDeck(x, z, w, d, yaw, DECK_H, 100 + i * 11, 'deck ' + what);
    mark(x, z, Math.max(w, d) * 0.62);
    rnd = P2.rng(700 + i);
    if (what.startsWith('house')) {
      const roof = [C.tin, C.redD, '#6f7f7a'][i % 3];
      const node = boxFold({ w: w * 0.68, d: d * 0.55, wallH: 2.9, roofH: 1.9, paper: H.paper, seed: 40 + i, print: H.cardOpts(x, z, 1, S.deck),
        paints: {
          front: (P) => { plankPrint(C.woodL, { n: 9, vertical: true })(P); const { box } = P; const win = (g) => { D.rect(g, box.x0 + box.w * 0.12, box.h * 0.4, box.w * 0.26, box.h * 0.32, 0.05); D.rect(g, box.x1 - box.w * 0.38, box.h * 0.4, box.w * 0.26, box.h * 0.32, 0.05); };
            P.layer((g) => { g.fillStyle = C.woodD; D.rect(g, box.x0 + box.w * 0.1, box.h * 0.37, box.w * 0.3, box.h * 0.38, 0.05); D.rect(g, box.x1 - box.w * 0.4, box.h * 0.37, box.w * 0.3, box.h * 0.38, 0.05); }, C.woodD);
            P.draw((g) => { g.fillStyle = C.glow; win(g); }); P.glow(win);
            P.layer((g) => { g.fillStyle = C.red; D.rect(g, box.x0 + box.w * 0.43, 0, box.w * 0.14, box.h * 0.6, 0.04); }, C.red);
            P.layer((g) => { g.fillStyle = C.red; D.rect(g, box.x0 + box.w * 0.05, box.h * 0.82, box.w * 0.9, box.h * 0.1); }, C.red, { depth: 0.5 }); },
          gable: plankPrint(C.woodL, { n: 6, vertical: true }),
          roof: (P) => { P.gradient(P2.shade(roof, 0.1), P2.shade(roof, -0.12), 0.3); P.felt(0.3); P.marks('hatch', { color: P2.shade(roof, -0.4), alpha: 0.5, size: 0.04, angle: 1.5708 }); P.layer((g) => { g.fillStyle = P2.shade(roof, 0.15); g.fillRect(P.box.x0 - 1, P.box.y0 - 1, P.box.w + 2, P.box.h * 0.12); }, roof, { rim: 0.6 }); P.innerShade('#101418', { alpha: 0.35, blurPx: 8 }); },
        } });
      H.glowing(node);
      onDeck(S, null, null, 0, -d * 0.35, 0, { node, height: 4.8 });
      onDeck(S, ...jars(), -w * 0.38, -0.7, 1);
      onDeck(S, ...person(i + 2), w * 0.3, -0.8, 2, { yaw: -yaw });
      onDeck(S, lanternPts, lanternPaint, w * 0.42, -d + 0.6, 0.5, { cross: true });
      H.lamp(x, 3.0, z + d * 0.3, 0.8, 9);
      return;
    }
    const st = STALLS[what], sw = w * 0.82;
    const wall = backWall(sw, st), frame = frontFrame(sw, st), cnt = counter(sw, st);
    const hw = onDeck(S, ...wall, 0, -d + 0.7, 0); H.glowing(hw.group);
    const hf = onDeck(S, ...frame, 0, -d + 2.4, 1); H.glowing(hf.group);
    onDeck(S, ...cnt, 0, -d + 2.15, 1.5);
    // the stall keeper behind the counter, customers in front, a table or stools, a lantern pole at a corner
    onDeck(S, ...person(i + 5), sw * 0.18, -d + 1.5, 0.8, { yaw: -yaw, scale: 0.95 });
    const nC = 2 + (i % 2);
    for (let k = 0; k < nC; k++) onDeck(S, ...person(i * 2 + k), -sw * 0.32 + k * sw * 0.32 + (rnd() - 0.5) * 0.4, -d + 3.6 + rnd() * 1.4, 2 + k * 0.3, { yaw: -yaw + (rnd() - 0.5) * 0.25, scale: 0.92 + rnd() * 0.12 });
    const side = i % 2 ? 1 : -1;
    onDeck(S, ...(i % 3 === 0 ? table() : stool()), side * w * 0.4, -0.7, 2.5, { yaw: -yaw });
    onDeck(S, ...(i % 2 ? crates() : jars()), -side * w * 0.42, -1.0, 2.5, { yaw: -yaw });
    onDeck(S, lanternPts, lanternPaint, side * (w / 2 - 0.4), -d + 0.4, 0.5, { cross: true });
    if (i % 2 === 0) onDeck(S, ...flag([C.red, C.teal, C.amber][i % 3], st.name.slice(0, 3)), -side * (w / 2 - 0.3), -d + 0.6, 0.6, { yaw: -yaw + side * 0.2 });
    H.lamp(x, 3.2, z + 0.6, 1.0, 10);
    if (st.smoke === 'steam') LIFE.steam.push([x, DECK_H + 2.0, z - d / 2 + 2.2]);
    if (st.smoke === 'ember') LIFE.steam.push([x + 0.8, DECK_H + 2.0, z - d / 2 + 2.2]);
  });
  // a garland of lanterns across the central walkway and one more by the stage
  { const A = podAt(1), B = podAt(3); popup(...garland(8), { x: (A.x + B.x) / 2 + 0.6, z: (A.z + B.z) / 2 + 1.8, yaw: 0.25 }); }
  { const A = podAt(5), B = podAt(7); popup(...garland(7), { x: (A.x + B.x) / 2, z: (A.z + B.z) / 2 + 1.6, yaw: -0.15 }); }

  // ---- the water: mangroves on the mudflats, oyster racks, moored sampans, mooring posts, egrets
  rnd = P2.rng(303);
  for (const [mx, mz, rx, rz] of MUDS) {
    const n = 2 + Math.floor(rnd() * 2);
    for (let k = 0; k < n; k++) { const x = mx + (k - (n - 1) / 2) * rx * 0.55, z = mz + (rnd() - 0.5) * rz * 0.6; if (!free(x, z)) continue;
      const [pts, paint] = mangrove(between(4.2, 5.6)); popup(null, null, { node: fanCard(pts, { paint, paper: H.paper, ...H.cardOpts(x, z) }), height: 4.5, x, z, yaw: (rnd() - 0.5) * 0.4, sway: 0.4 }); LIFE.fireflies.push([x, z]); mark(x, z, 2.4); }
    for (let k = 0; k < 2; k++) { const x = mx + (rnd() - 0.5) * rx * 1.4, z = mz + rz * 0.6 + rnd(); if (free(x, z)) { popup(...reeds(between(2.2, 3)), { x, z, sway: 0.6 }); mark(x, z, 1.2); } }
  }
  for (const [x0, z0, ang, n] of [[24, -26, 0.2, 14], [-38, -8, -0.3, 12], [30, -32, 0.15, 10], [-44, -34, 0.05, 12]]) for (let row = 0; row < 3; row += 2) {
    const x = x0 + n * 0.6 * Math.cos(ang) - row * 1.6 * Math.sin(ang), z = z0 + n * 0.6 * Math.sin(ang) + row * 1.6 * Math.cos(ang);
    popup(...rack(n * 0.9), { x, z, yaw: -ang * 0.6 }); mark(x, z, n * 0.5);
  }
  const boats = [[14, 9, 0.3, true], [-2, 3, -0.2, true], [-20, -6, 0.4, false], [27, -1, -0.3, true], [-33, -20, 0.2, true], [12, -14, 0.1, false], [-14, -36, 0.25, true], [24, -15, -0.15, true]];
  for (const [x, z, yaw, lit] of boats) { const h = popup(...sampan(between(3.6, 4.6), lit), { x, z, yaw, sway: 0.3 }); LIFE.floaters.push(h); mark(x, z, 2.4); if (lit) H.lamp(x, 1.8, z, 0.35, 6); }
  for (const [x, z] of [[8, 6], [-4, 2], [17, 3], [-21, -15], [-12, -27], [3, -27], [26, 13], [-30, -6], [-18, 6], [15, -24]]) if (free(x, z, -0.6)) { popup(...mooring(), { x, z, cross: true }); mark(x, z, 0.8); }
  for (const [x, z] of [[-31, 3], [31, -19], [-39, -25]]) popup(...egret(), { x, z, scale: 1.3 });

  // fill: small things on the water between everything (buoys, floating lantern boats, reeds, single posts)
  const cellSeed = (gx, gz, salt) => (Math.imul(Math.round(gx * 10), 73856093) ^ Math.imul(Math.round(gz * 10), 19349663) ^ Math.imul(salt, 83492791)) >>> 0;
  const placed = [];
  const fill = (see) => { for (let gz = -48; gz <= 22; gz += 3.4) for (let gx = -50; gx <= 50; gx += 3.4) {
    rnd = P2.rng(cellSeed(gx, gz, 7));
    const x = gx + (rnd() - 0.5) * 2.6, z = gz + (rnd() - 0.5) * 2.6;
    if (!see(x, z, 0.1, 2) || !free(x, z, 0.8) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 3.6)) continue;
    const v = rnd();
    if (v < 0.35) continue;   // open water stays open
    placed.push([x, z]);
    if (inMud(x, z)) { popup(...reeds(between(1.6, 2.6)), { x, z, sway: 0.6 }); continue; }
    if (v < 0.55) popup(...reeds(between(1.6, 2.4)), { x, z, sway: 0.6 });
    else if (v < 0.72) popup(...mooring(), { x, z, cross: true, scale: 0.8 + rnd() * 0.3 });
    else if (v < 0.86) { const [pts, paint] = mangrove(between(3, 4)); popup(null, null, { node: fanCard(pts, { paint, paper: H.paper, ...H.cardOpts(x, z) }), height: 3.2, x, z, sway: 0.4 }); LIFE.fireflies.push([x, z]); }
    else popup(...rack(between(3, 4.5)), { x, z });
  } };
  fill(H.inFrame);
  // big blurred pieces across the bottom edge
  rnd = P2.rng(404);
  for (const [sx, dz, s, kind] of [[-1.0, 4.5, 1.8, 'man'], [-0.35, 6.5, 1.5, 'boat'], [0.55, 5.5, 1.9, 'man'], [1.05, 7, 1.6, 'reed']]) {
    const p = H.groundAt(sx, -1); if (!p) continue;
    const x = p.x, z = p.z + dz;
    if (kind === 'man') { const [pts, paint] = mangrove(5); popup(null, null, { node: fanCard(pts, { paint, paper: H.paper, ...H.cardOpts(x, z) }), height: 4.5, x, z, scale: s, sway: 0.3 }); }
    else if (kind === 'boat') LIFE.floaters.push(popup(...sampan(4.2, true), { x, z, yaw: 0.2, scale: s, sway: 0.3 }));
    else popup(...reeds(2.6), { x, z, scale: s, sway: 0.5 });
  }
  fill((x, z, m, y) => H.inReach(x, z, 0.02, y) && !H.inFrame(x, z, m, y));
}

if (flags.TEST) {
  const S = stiltDeck(0, -6, 8, 6, 0, DECK_H, 1, 'test deck');
  const st = STALLS.oyster, sw = 8 * 0.82;
  onDeck(S, ...backWall(sw, st), 0, -5.3, 0); onDeck(S, ...frontFrame(sw, st), 0, -3.6, 1); onDeck(S, ...counter(sw, st), 0, -3.85, 1.5);
  onDeck(S, ...person(0), -1.5, -1.5, 2); onDeck(S, ...person(2), 1.2, -1.2, 2);
  popup(...sampan(4.2), { x: 7, z: -1 });
  H.lamp(0, 3.2, -5.4, 1, 10);
} else buildWorld();

// ---- 6. a living world: fireflies over the mangroves, steam over the griddle, embers over the grill, bobbing boats ---
if (!flags.TEST) {
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 23, wind: [0.9, 0.3] });
  life.flyers({ count: 18, colors: ['#ffe48a', '#fff2b0'], cut: 'disc', size: 0.1, glow: 1, roam: 2.2, height: [0.6, 1.4], flap: 0, anchors: LIFE.fireflies.slice(0, 18), day: 0, night: 1 });
  life.puffs({ at: LIFE.steam, perEmitter: 3, life: 4, rise: 0.5, size: [0.25, 0.45], colors: ['#f3ece0', '#e9e2d4'], cut: 'curl' });
  life.flock({ size: 4, height: 4, colors: ['#2a2436', '#3a3046'], every: 24, day: 0, night: 1 });
  for (const h of LIFE.floaters) life.critter(h.group, { behaviour: 'float', roam: 0.4 });
  life.setNight(1);
  life.reset(H.target);
  H.onStep((t, dt) => life.update(dt, H.target));
  H.onRestart(() => life.reset(H.target));
}

H.start();
