// 路亞釣魚 — lure fishing at the lake. The lake's fish are real fish with their own habits (where they hold, which
// lure and which retrieve they answer to, how they bite, how they fight); the traveller casts a lure, works it, sets
// the hook, fights the fish on a line that can slip, slacken or snap, lands it, looks at it and lets it go.
//
// Controls (only while fishing; walking keys are taken over):
//   F            take the rod out at the water's edge / put it away
//   A / D        aim the cast; in the fight: side pressure (pull the rod against the way the fish swims)
//   Space        hold to charge, release to cast; with the lure out: hold to reel (Shift: fast)
//   W            lift the rod: a twitch of the lure; when a fish bites: SET THE HOOK
//   S            drop the rod tip (when a hooked fish leaps, so it cannot shake the hook)
//   1 / 2 / 3    minnow / soft worm / topwater popper (with the lure in)
//   L            the catch log (saved in localStorage 'paper-rice-village:angler-log-v1': { species: { n, best cm, kg } })
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

const D = P2.draw2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));

// ---- the fish of this lake ------------------------------------------------------------------------------------------
// cm: size range (big ones rare); a: weight = a * cm^3 (kg); lures: how much each lure appeals; notice: how far it sees
// a lure (units); window: [from, to] seconds after the bite when the hook can be set; power: fight strength per sqrt(kg);
// jumps: chance a run ends in a leap; nibble: chance it taps before (or instead of) biting; zone: where it holds;
// cover: how much more it likes a lure worked by the reeds and the lily pads.
export const SPECIES = {
  bass: { name: '大口黑鱸', cm: [24, 58], a: 1.25e-5, count: 4, lures: { minnow: 1, worm: 0.72, popper: 0.42 }, notice: 4.8, window: [0.1, 0.85], power: 1.0, jumps: 0.55, nibble: 0.1, zone: 'open', cover: 0.2,
    tip: '湖裡的主角。等速收的米諾、慢拖停頓的軟蟲都會咬。上鉤後常常跳出水面甩頭，看到牠跳就按 S 壓竿。' },
  bluegill: { name: '藍鰓太陽魚', cm: [9, 23], a: 2.0e-5, count: 5, lures: { minnow: 0.35, worm: 1, popper: 0.3 }, notice: 3.2, window: [0.05, 0.45], power: 0.5, jumps: 0, nibble: 0.6, zone: 'shallow', cover: 0.3,
    tip: '成群待在棧橋下和睡蓮邊。很愛先輕輕試咬（咚…咚），別急著揚竿，等牠真的咬下去（「!」）才拉。' },
  snakehead: { name: '雷魚', cm: [48, 88], a: 7.5e-6, count: 2, lures: { minnow: 0.08, worm: 0.15, popper: 1 }, notice: 5.5, window: [0.55, 1.6], power: 1.35, jumps: 0.12, nibble: 0, zone: 'cover', cover: 0.5,
    tip: '躲在睡蓮和香蒲邊的大傢伙，只理水面的波趴。咬了要「等一拍」再揚竿，太早會拉空。上鉤後會往草叢鑽，要側壓把牠帶出來。' },
  carp: { name: '鯉魚', cm: [35, 78], a: 1.45e-5, count: 2, lures: { minnow: 0.02, worm: 0.14, popper: 0 }, notice: 2.2, window: [0.2, 1.1], power: 1.25, jumps: 0, nibble: 0.35, zone: 'deep', cover: 0,
    tip: '很少吃路亞，偶爾會含住沉在底的軟蟲。力氣大、耐力長，慢慢磨。' },
  koi: { name: '錦鯉', cm: [40, 72], a: 1.45e-5, count: 1, lures: { minnow: 0.01, worm: 0.08, popper: 0 }, notice: 2.2, window: [0.2, 1.1], power: 1.15, jumps: 0, nibble: 0.35, zone: 'deep', cover: 0,
    tip: '村裡放養的錦鯉，幾乎不碰路亞。能釣到是運氣。' },
};
export const LURES = {
  minnow: { name: '米諾', key: '1', tip: '等速收線（按住空白鍵），像一條逃跑的小魚。偶爾抽一下（W）。', snag: 0.5 },
  worm: { name: '軟蟲', key: '2', tip: '慢慢來：收一點、停一下讓它沉底，抽一下（W）讓它在底下跳。', snag: 0.25 },
  popper: { name: '波趴', key: '3', tip: '浮在水面：抽一下（W）「啵」，停一兩秒再抽。靠近水草最有機會。', snag: 0.07 },
};

// ---- art: top views (swimming, seen from above) and side views (leaping, the catch card) ---------------------------
const TOP = {
  bass: { len: 1.0, wid: 0.15, base: '#5d6a3a', fin: '#4c5830', mark: (g, ink) => { g.fillStyle = ink('#2c3620', 'print'); D.ell(g, -0.04, 0.25, 0.4, 0.04); g.fillStyle = ink('#a9b26c', 'print'); for (let k = 0; k < 5; k++) D.ell(g, -0.3 + k * 0.13, 0.25 + (k % 2 ? 0.08 : -0.08), 0.03, 0.025); } },
  bluegill: { len: 0.8, wid: 0.2, base: '#4e5e52', fin: '#3e4c42', mark: (g, ink) => { g.fillStyle = ink('#34413a', 'print'); for (let k = 0; k < 4; k++) D.rect(g, -0.22 + k * 0.12, 0.1, 0.05, 0.3); g.fillStyle = ink('#1e2a40', 'print'); D.ell(g, 0.2, 0.25, 0.05, 0.05); } },
  snakehead: { len: 1.4, wid: 0.11, base: '#5a4a34', fin: '#463a28', mark: (g, ink) => { g.fillStyle = ink('#2a2014', 'print'); for (let k = 0; k < 6; k++) D.ell(g, -0.5 + k * 0.17, 0.25 + (k % 2 ? 0.04 : -0.04), 0.06, 0.05); } },
  carp: { len: 1.05, wid: 0.17, base: '#6f6844', fin: '#5a5434', mark: (g, ink) => { g.fillStyle = ink('#4a4428', 'print'); D.ell(g, -0.02, 0.25, 0.4, 0.04); g.fillStyle = ink('#a8a070', 'print'); for (let k = 0; k < 6; k++) D.ell(g, -0.3 + k * 0.11, 0.17 + (k % 2) * 0.16, 0.03, 0.025); } },
  koi: { len: 1.0, wid: 0.16, base: '#ece0c8', fin: '#e2d6bc', mark: (g, ink) => { g.fillStyle = ink('#e0562c', 'print'); D.ell(g, 0.3, 0.25, 0.1, 0.09); D.ell(g, -0.12, 0.27, 0.17, 0.08); } },
  gold: { len: 1.0, wid: 0.16, base: '#e2843a', fin: '#d8783a', mark: (g, ink) => { g.fillStyle = ink('#f4e2c0', 'print'); D.ell(g, -0.05, 0.22, 0.12, 0.05); } },
};
const topArt = (sp) => { const s = TOP[sp], L = s.len, W = s.wid; return P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(s.fin); D.ell(g, 0.2 * L, 0.25 - W * 0.95, 0.13 * L, 0.06, -0.6); D.ell(g, 0.2 * L, 0.25 + W * 0.95, 0.13 * L, 0.06, 0.6);
  g.fillStyle = ink(s.base); D.ell(g, 0.02 * L, 0.25, 0.5 * L, W); D.ell(g, 0.34 * L, 0.25, 0.17 * L, W * 0.93); D.rect(g, -0.56 * L, 0.2, 0.14 * L, 0.1);
  g.save(); g.translate(0, 0.25); g.scale(L, 1); g.translate(0, -0.25); s.mark(g, ink); g.restore();
  g.fillStyle = ink('#1e1a16', 'print'); D.ell(g, 0.43 * L, 0.25 - W * 0.55, 0.025, 0.025); D.ell(g, 0.43 * L, 0.25 + W * 0.55, 0.025, 0.025);
}, { w: 1.3 * L + 0.2, h: 0.62, name: `fish ${sp}` }); };
const tailArt = (sp) => { const s = TOP[sp], L = s.len; return P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(s.fin); D.poly(g, [[0.08, 0.19], [0.08, 0.31], [-0.34 * L, 0.47], [-0.24 * L, 0.25], [-0.34 * L, 0.03]]);
}, { w: 0.8 * L + 0.2, h: 0.5, name: `tail ${sp}` }); };
const SIDE = {
  bass: (g, ink) => {
    g.fillStyle = ink('#6b7a44'); D.ell(g, 0, 0.32, 0.55, 0.19); D.poly(g, [[-0.45, 0.32], [-0.8, 0.56], [-0.72, 0.32], [-0.8, 0.08]]); D.poly(g, [[-0.3, 0.46], [-0.05, 0.62], [0.2, 0.48]]);
    g.fillStyle = ink('#e6e2c0', 'print'); D.ell(g, 0.05, 0.23, 0.42, 0.08);
    g.fillStyle = ink('#2f3a22', 'print'); for (let k = 0; k < 6; k++) D.ell(g, -0.38 + k * 0.14, 0.33, 0.08, 0.04);
    g.fillStyle = ink('#1e1a16', 'print'); D.poly(g, [[0.56, 0.33], [0.3, 0.29], [0.55, 0.28]]); D.ell(g, 0.38, 0.38, 0.035, 0.035);
  },
  bluegill: (g, ink) => {
    g.fillStyle = ink('#5a6a5a'); D.ell(g, 0, 0.32, 0.42, 0.27); D.poly(g, [[-0.34, 0.32], [-0.62, 0.52], [-0.56, 0.32], [-0.62, 0.12]]); D.poly(g, [[-0.3, 0.5], [0, 0.66], [0.2, 0.55]]);
    g.fillStyle = ink('#e0903a', 'print'); D.ell(g, 0.05, 0.16, 0.3, 0.09);
    g.fillStyle = ink('#3a4a40', 'print'); for (let k = 0; k < 5; k++) D.rect(g, -0.28 + k * 0.12, 0.2, 0.05, 0.3);
    g.fillStyle = ink('#1e2a40', 'print'); D.ell(g, 0.24, 0.36, 0.06, 0.05);
    g.fillStyle = ink('#1e1a16', 'print'); D.ell(g, 0.32, 0.4, 0.03, 0.03);
  },
  snakehead: (g, ink) => {
    g.fillStyle = ink('#5a4a34'); D.ell(g, 0, 0.3, 0.78, 0.15); D.ell(g, -0.8, 0.3, 0.13, 0.14); D.rect(g, -0.62, 0.36, 1.05, 0.1, 0.04); D.rect(g, -0.6, 0.15, 0.7, 0.08, 0.03);
    g.fillStyle = ink('#c8b890', 'print'); D.ell(g, 0.1, 0.22, 0.55, 0.05);
    g.fillStyle = ink('#2a2014', 'print'); for (let k = 0; k < 7; k++) D.ell(g, -0.6 + k * 0.18, 0.3 + (k % 2 ? 0.03 : -0.02), 0.07, 0.05);
    g.fillStyle = ink('#1e1a16', 'print'); D.ell(g, 0.62, 0.33, 0.03, 0.03); D.rect(g, 0.6, 0.27, 0.18, 0.02);
  },
  carp: (g, ink) => {
    g.fillStyle = ink('#9a8450'); D.ell(g, 0, 0.32, 0.58, 0.22); D.poly(g, [[-0.48, 0.32], [-0.85, 0.6], [-0.74, 0.32], [-0.85, 0.04]]); D.poly(g, [[-0.25, 0.5], [-0.1, 0.64], [0.15, 0.52]]);
    g.fillStyle = ink('#e0cc96', 'print'); D.ell(g, 0.05, 0.2, 0.45, 0.08);
    g.fillStyle = ink('#6a5a30', 'print'); for (let k = 0; k < 14; k++) D.ell(g, -0.4 + (k % 7) * 0.13, 0.3 + Math.floor(k / 7) * 0.1, 0.035, 0.03);
    g.fillStyle = ink('#1e1a16', 'print'); D.ell(g, 0.42, 0.36, 0.03, 0.03); D.rect(g, 0.5, 0.24, 0.1, 0.015);
  },
  koi: (g, ink) => {
    g.fillStyle = ink('#f0e6d2'); D.ell(g, 0, 0.32, 0.58, 0.22); D.poly(g, [[-0.48, 0.32], [-0.85, 0.6], [-0.74, 0.32], [-0.85, 0.04]]); D.poly(g, [[-0.25, 0.5], [-0.1, 0.64], [0.15, 0.52]]);
    g.fillStyle = ink('#e0562c', 'print'); D.ell(g, 0.3, 0.38, 0.16, 0.1); D.ell(g, -0.15, 0.36, 0.2, 0.12); D.ell(g, -0.5, 0.3, 0.08, 0.1);
    g.fillStyle = ink('#1e1a16', 'print'); D.ell(g, 0.42, 0.36, 0.03, 0.03);
  },
};
const sideArt = (sp) => P2.drawnPiece(SIDE[sp], { w: 2.0, h: 0.72, name: `side ${sp}` });
// the lures: flat cut-outs on the water (minnow, worm), an upright float (popper)
const LURE_ART = {
  minnow: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#a9bcc6'); D.ell(g, 0, 0.12, 0.3, 0.07); D.poly(g, [[-0.26, 0.12], [-0.4, 0.2], [-0.38, 0.04]]); g.fillStyle = ink('#3a5a6a', 'print'); D.ell(g, -0.02, 0.12, 0.24, 0.025); g.fillStyle = ink('#e8d070', 'print'); D.ell(g, 0.2, 0.12, 0.04, 0.04); }, { w: 0.9, h: 0.26, name: 'minnow' }),
  worm: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5e6a3a'); for (let k = 0; k <= 10; k++) D.ell(g, -0.32 + k * 0.065, 0.13 + Math.sin(k * 0.9) * 0.06, 0.055, 0.05); g.fillStyle = ink('#c8452d', 'print'); for (let k = 0; k < 9; k += 2) D.ell(g, -0.3 + k * 0.065, 0.13 + Math.sin(k * 0.9) * 0.06, 0.015, 0.015); }, { w: 0.9, h: 0.3, name: 'worm' }),
  popper: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#f0e6d2'); D.ell(g, 0, 0.14, 0.24, 0.13); D.poly(g, [[-0.2, 0.14], [-0.36, 0.24], [-0.34, 0.04]]); g.fillStyle = ink('#c8452d'); D.ell(g, 0.17, 0.14, 0.09, 0.12); g.fillStyle = ink('#1e1a16', 'print'); D.ell(g, 0.14, 0.18, 0.025, 0.025); D.rect(g, -0.1, 0.08, 0.14, 0.02); }, { w: 0.85, h: 0.32, name: 'popper' }),
};

// ---- a few soft sounds (WebAudio, noise and a little tone; quiet and sparse) ----------------------------------------
function createSounds() {
  let ac = null, out = null, nbuf = null;
  const get = () => {
    if (ac === false) return null;
    if (!ac) { try { ac = new AudioContext(); out = ac.createGain(); out.gain.value = 0.22; out.connect(ac.destination); nbuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch { ac = false; return null; } }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  };
  const noise = ({ dur = 0.2, f = 800, f1 = null, q = 1, gain = 0.4, attack = 0.004 }) => { const a = get(); if (!a) return; const t = a.currentTime, s = a.createBufferSource(), bp = a.createBiquadFilter(), gn = a.createGain();
    s.buffer = nbuf; bp.type = 'bandpass'; bp.Q.value = q; bp.frequency.setValueAtTime(f, t); if (f1) bp.frequency.exponentialRampToValueAtTime(f1, t + dur);
    gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(gain, t + attack); gn.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(bp); bp.connect(gn); gn.connect(out); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05); };
  const tone = ({ f0 = 300, f1 = 120, dur = 0.12, gain = 0.25 }) => { const a = get(); if (!a) return; const t = a.currentTime, o = a.createOscillator(), gn = a.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); gn.gain.setValueAtTime(gain, t); gn.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(gn); gn.connect(out); o.start(t); o.stop(t + dur + 0.02); };
  return {
    unlock: get,
    whoosh: () => noise({ dur: 0.32, f: 500, f1: 1800, q: 0.7, gain: 0.25, attack: 0.08 }),
    plop: (k = 1) => { noise({ dur: 0.22, f: 700, f1: 300, q: 0.9, gain: 0.35 * k }); tone({ f0: 340, f1: 110, dur: 0.14, gain: 0.18 * k }); },
    pop: () => { tone({ f0: 520, f1: 180, dur: 0.07, gain: 0.25 }); noise({ dur: 0.12, f: 1400, q: 1.2, gain: 0.2 }); },
    splash: (k = 1) => noise({ dur: 0.5, f: 900, f1: 350, q: 0.6, gain: 0.4 * k, attack: 0.01 }),
    tick: () => noise({ dur: 0.025, f: 3200, q: 3, gain: 0.07 }),
    drag: () => noise({ dur: 0.03, f: 4200, q: 4, gain: 0.12 }),
    tok: () => tone({ f0: 190, f1: 90, dur: 0.09, gain: 0.35 }),
    nib: () => tone({ f0: 240, f1: 160, dur: 0.05, gain: 0.15 }),
    snap: () => { noise({ dur: 0.09, f: 2600, q: 0.8, gain: 0.5 }); tone({ f0: 900, f1: 200, dur: 0.06, gain: 0.15 }); },
  };
}

// ---- the paper UI ---------------------------------------------------------------------------------------------------
const CSS = `
.fx-ui{position:fixed;inset:0;pointer-events:none;font:15px/1.45 'Noto Serif TC','PMingLiU',Georgia,serif;color:#3a2a1c;z-index:10}
.fx-paper{background:#f4ead2;border-radius:3px;box-shadow:0 2px 0 #d8c8a4,0 6px 14px rgba(90,58,32,.35);border:1px solid #c9b48c}
.fx-bar{position:absolute;left:50%;bottom:18px;transform:translateX(-50%) rotate(-.4deg);padding:8px 16px;min-width:340px;text-align:center;opacity:0;transition:opacity .4s}
.fx-bar.on{opacity:1}
.fx-state{font-size:16px;letter-spacing:.06em}
.fx-keys{font-size:13px;color:#6a5238;margin-top:2px}
.fx-keys b{display:inline-block;min-width:16px;padding:0 4px;margin:0 2px;border:1px solid #9a7e58;border-radius:3px;background:#fbf4e2;font-weight:normal}
.fx-meter{height:12px;margin:6px 4px 2px;background:#e4d6b4;border-radius:6px;overflow:hidden;position:relative;display:none}
.fx-meter i{position:absolute;left:0;top:0;bottom:0;width:0;background:#7a9a52;border-radius:6px}
.fx-meter.tension{background:linear-gradient(90deg,#e4d6b4 0 62%,#ecd2a0 62% 82%,#eec0a8 82%)}
.fx-meter .mk{position:absolute;top:-2px;bottom:-2px;width:2px;background:#5a3a24;left:78%}
.fx-lures{position:absolute;left:18px;top:18px;padding:8px 12px;opacity:0;transition:opacity .4s;transform:rotate(.6deg);max-width:280px}
.fx-lures.on{opacity:1}
.fx-lure{display:inline-block;padding:1px 8px;margin:0 3px 4px 0;border:1px solid #b89e74;border-radius:10px;font-size:13px;color:#7a6448}
.fx-lure.sel{background:#34507a;color:#f4ead2;border-color:#34507a}
.fx-tip{font-size:12.5px;color:#6a5238}
.fx-msg{position:absolute;left:50%;top:16%;transform:translateX(-50%);padding:6px 18px;font-size:18px;letter-spacing:.08em;opacity:0;transition:opacity .35s}
.fx-msg.on{opacity:1}
.fx-bang{position:absolute;font:bold 46px Georgia,serif;color:#c8452d;text-shadow:0 2px 0 #f4ead2,0 0 6px #f4ead2;transform:translate(-50%,-120%);display:none}
.fx-card{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-1deg);padding:18px 26px 14px;width:420px;text-align:center;display:none}
.fx-card h2{margin:2px 0 0;font-size:24px;letter-spacing:.12em;font-weight:normal}
.fx-card .sz{font-size:17px;margin:4px 0}
.fx-card .new{display:inline-block;margin-top:4px;padding:1px 10px;border:2px solid #c8452d;color:#c8452d;transform:rotate(-6deg);font-size:15px}
.fx-card canvas{display:block;margin:6px auto 0}
.fx-log{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(.5deg);padding:16px 22px;width:560px;display:none;pointer-events:auto}
.fx-log h2{margin:0 0 8px;font-size:20px;letter-spacing:.14em;font-weight:normal;text-align:center}
.fx-log .row{display:flex;gap:12px;align-items:flex-start;border-top:1px dashed #c9b48c;padding:7px 0}
.fx-log .nm{width:96px;font-size:16px}
.fx-log .st{width:120px;font-size:13px;color:#6a5238}
.fx-log .tp{flex:1;font-size:12.5px;color:#6a5238}
`;
function createUI() {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const root = document.createElement('div'); root.className = 'fx-ui';
  root.innerHTML = `
    <div class="fx-paper fx-bar"><div class="fx-state"></div><div class="fx-meter"><i></i><span class="mk"></span></div><div class="fx-keys"></div></div>
    <div class="fx-paper fx-lures"></div>
    <div class="fx-paper fx-msg"></div>
    <div class="fx-bang">!</div>
    <div class="fx-paper fx-card"></div>
    <div class="fx-paper fx-log"></div>`;
  document.body.appendChild(root);
  const $ = (s) => root.querySelector(s);
  const ui = { root, bar: $('.fx-bar'), state: $('.fx-state'), keys: $('.fx-keys'), meter: $('.fx-meter'), fill: $('.fx-meter i'), mark: $('.fx-meter .mk'), lures: $('.fx-lures'), msg: $('.fx-msg'), bang: $('.fx-bang'), card: $('.fx-card'), log: $('.fx-log') };
  let msgT = 0; const last = { s: null, k: null };
  ui.say = (text, sec = 2.2) => { ui.msg.textContent = text; ui.msg.classList.add('on'); msgT = sec; };
  ui.tick = (dt) => { if (msgT > 0) { msgT -= dt; if (msgT <= 0) ui.msg.classList.remove('on'); } };
  ui.bar$ = (on, state = '', keys = '') => { ui.bar.classList.toggle('on', on); if (state !== last.s) { ui.state.innerHTML = state; last.s = state; } if (keys !== last.k) { ui.keys.innerHTML = keys; last.k = keys; } };
  ui.meter$ = (v, kind = null) => { if (v === null) { ui.meter.style.display = 'none'; return; } ui.meter.style.display = 'block'; ui.meter.classList.toggle('tension', kind === 'tension'); ui.mark.style.display = kind === 'tension' ? 'block' : 'none';
    ui.fill.style.width = `${clamp(v, 0, 1) * 100}%`; ui.fill.style.background = kind === 'tension' ? (v > 0.9 ? '#c8452d' : v > 0.72 ? '#d89a3a' : '#7a9a52') : '#34507a'; };
  return ui;
}
const K = (k) => `<b>${k}</b>`;

// =====================================================================================================================
export function createFishing(H, { life, lake, staff, bank = [], pads = [] }) {
  const T3 = H.THREE, { LAKE, inLake, lakeK, lakeAt } = lake;
  const R = P2.rng(888), rnd = () => R();
  const ui = createUI(), sfx = createSounds();
  const reedAngles = bank.filter(([k]) => k === 'reeds').map(([, a]) => a);
  const angleOf = (x, z) => Math.atan2((z - LAKE.z) / LAKE.rz, (x - LAKE.x) / LAKE.rx);
  const near = (a, list, w) => list.some((b) => Math.abs(wrapA(a - b)) < w);
  const cover = (x, z) => { const k = lakeK(x, z), a = angleOf(x, z);
    if (k > 0.86 && near(a, reedAngles, 0.28)) return 'reeds';
    if (k > 0.72 && k < 0.98 && pads.some(([a0, a1]) => a >= a0 - 0.05 && a <= a1 + 0.05)) return 'pads';
    return null; };
  const inner = (k = 0.78) => { for (;;) { const x = LAKE.x + (rnd() - 0.5) * 2 * LAKE.rx, z = LAKE.z + (rnd() - 0.5) * 2 * LAKE.rz; if (inLake(x, z, k)) return [x, z]; } };
  const LOG_KEY = 'paper-rice-village:angler-log-v1';
  let log = {}; try { log = JSON.parse(localStorage.getItem(LOG_KEY) || '{}') || {}; } catch { log = {}; }
  const saveLog = () => { try { localStorage.setItem(LOG_KEY, JSON.stringify(log)); } catch { /* storage off: the log lives for this visit */ } };

  // ---- cards ----
  const flat = ([pts, paint], seed, y) => {
    const m = makeCard(pts, { paint, paper: H.paper, thickness: 0.03, edgeWidth: 0.03, pxPerUnit: 72, seed, folds: [], contact: null, back: false });
    m.castShadow = false; const bb = P2.bbox(pts); m.position.y = -(bb.y0 + bb.y1) / 2;
    const f = new T3.Group(); f.rotation.x = -Math.PI / 2; f.position.y = y; f.add(m); return f;
  };
  const upright = ([pts, paint], seed) => { const m = makeCard(pts, { paint, paper: H.paper, thickness: 0.04, edgeWidth: 0.04, pxPerUnit: 72, seed, folds: [], back: 'mirror' }); const bb = P2.bbox(pts); m.position.y = -(bb.y0 + bb.y1) / 2; const g = new T3.Group(); g.add(m); return g; };

  // ---- rings and splashes ----
  const rings = Array.from({ length: 14 }, () => { const m = new T3.Mesh(new T3.RingGeometry(0.87, 1, 48), new T3.MeshBasicMaterial({ color: '#eae6d4', transparent: true, opacity: 0, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.visible = false; H.scene.add(m); return { m, age: 9, life: 1, size: 1 }; });
  let ringI = 0;
  const ring = (x, z, size = 1, lifeS = 2.2) => { const r = rings[ringI++ % rings.length]; r.m.position.set(x, 0.03, z); r.age = 0; r.life = lifeS; r.size = size; r.m.visible = true; };
  const splash = life.bursts({ capacity: 64, cut: 'disc', colors: ['#f4efe2', '#d8e6e2', '#eef2ea'], size: [0.08, 0.14], gravity: 2.4, drag: 1.2 });
  const splashAt = (x, z, n = 10, k = 1) => splash.spawn([x, 0.15, z], { count: n, speed: [0.25 * k, 0.55 * k], upBoost: 1.3 });

  // ---- leapers: one side-view card per species (ambient leaps and a hooked fish's jumps) ----
  const leapers = {};
  const leaper = (sp) => { if (!leapers[sp]) { const g = upright(sideArt(sp), 990 + Object.keys(leapers).length); g.visible = false; H.scene.add(g); leapers[sp] = g; } return leapers[sp]; };
  const LEAP = { t: -1, next: 5, x: 0, z: 0, dir: 1, g: null, s: 1, fish: null, dur: 0.95, h: 1.9 };
  const startLeap = (f, { dur = 0.95, h = 1.9 } = {}) => {
    if (LEAP.g) LEAP.g.visible = false;
    LEAP.g = leaper(f.sp); LEAP.fish = f; LEAP.x = f.x; LEAP.z = f.z; LEAP.dir = Math.cos(f.h) >= 0 ? 1 : -1; LEAP.t = 0; LEAP.dur = dur; LEAP.h = h;
    LEAP.s = f.units / 1.6; LEAP.g.visible = true; f.g.visible = false;
    ring(f.x, f.z, 1.1 * LEAP.s, 2); splashAt(f.x, f.z, 8); sfx.splash(0.5);
  };

  // ---- the fish ----
  const fish = [];
  const sizeUnits = (cm) => 0.5 + cm / 38;
  // feeding mood: active / neutral / sluggish, re-rolled every 40-90 s (the lake has its moments)
  const rollMood = (f) => { const r = rnd(); f.mood = r < 0.3 ? 1.25 : r < 0.7 ? 0.75 : 0.3; f.moodT = 40 + rnd() * 50; };
  function spawn(f, first = false) {
    const Sp = SPECIES[f.sp];
    f.cm = Math.round(lerp(Sp.cm[0], Sp.cm[1], Math.pow(rnd(), 1.8)) * 10) / 10; f.kg = Math.max(0.02, Sp.a * f.cm ** 3);
    f.units = sizeUnits(f.cm); f.g.scale.setScalar(f.units / (1.34 * TOP[f.art].len));
    // where it holds
    if (Sp.zone === 'shallow') f.home = rnd() < 0.5 ? [38 + rnd() * 3, LAKE.z + (rnd() - 0.5) * 2] : lakeAt(pads.length ? lerp(pads[0][0], pads[0][1], rnd()) : rnd() * 6.28, 0.78);
    else if (Sp.zone === 'cover') { const p = pads[Math.floor(rnd() * pads.length)]; f.home = p ? lakeAt(lerp(p[0], p[1], rnd()), 0.84) : lakeAt(rnd() * 6.28, 0.84); }
    else if (Sp.zone === 'deep') f.home = inner(0.45);
    else f.home = inner(0.7);
    f.range = Sp.zone === 'cover' ? 2.2 : Sp.zone === 'shallow' ? 3.5 : Sp.zone === 'deep' ? 5 : 8;
    if (first) { [f.x, f.z] = f.home; } else { [f.x, f.z] = inner(0.5); }
    f.h = rnd() * 6.28; f.sp_ = 0.4; f.want = 0.5; [f.tx, f.tz] = f.home; f.t = rnd() * 3; f.state = 'wander'; f.cool = first ? 0 : 6; f.interest = 0; f.nibbled = false; f.g.visible = true; rollMood(f);
  }
  const ROSTER = [];
  for (const [sp, Sp] of Object.entries(SPECIES)) for (let i = 0; i < Sp.count; i++) ROSTER.push(sp);
  ROSTER.push('gold');   // one gold koi for colour (it lives as a koi)
  ROSTER.forEach((art, i) => {
    const sp = art === 'gold' ? 'koi' : art;
    const g = new T3.Group(), pivot = new T3.Group(); pivot.position.x = -0.46 * TOP[art].len;
    g.add(flat(topArt(art), 900 + i, 0.075)); pivot.add(flat(tailArt(art), 950 + i, 0.045)); g.add(pivot); H.scene.add(g);
    fish.push({ g, pivot, sp, art, x: 0, z: 0, h: 0, sp_: 0, want: 0, tx: 0, tz: 0, t: 0, ph: rnd() * 6, cool: 0 });
  });

  // ---- the angler's gear ----
  const hand = staff.parent;   // the right arm's shoulder pivot (the staff hangs from it)
  const rod = new T3.Mesh(new T3.BufferGeometry(), new T3.MeshStandardMaterial({ color: '#4a3324', roughness: 1, metalness: 0 })); rod.castShadow = true; rod.visible = false; H.scene.add(rod);
  const grip = new T3.Mesh(new T3.CylinderGeometry(0.065, 0.065, 0.55, 8), new T3.MeshStandardMaterial({ color: '#c9a46a', roughness: 1 })); grip.visible = false; H.scene.add(grip);
  const LINE_N = 28, linePos = new Float32Array(LINE_N * 3), lineGeo = new T3.BufferGeometry();
  lineGeo.setAttribute('position', new T3.BufferAttribute(linePos, 3));
  const line = new T3.Line(lineGeo, new T3.LineBasicMaterial({ color: '#f3ecd8', transparent: true, opacity: 0.85 })); line.visible = false; line.frustumCulled = false; H.scene.add(line);
  const lureObjs = { minnow: flat(LURE_ART.minnow(), 801, 0.1), worm: flat(LURE_ART.worm(), 802, 0.1), popper: upright(LURE_ART.popper(), 803) };
  const lure = new T3.Group(); for (const o of Object.values(lureObjs)) { lure.add(o); o.scale.setScalar(1.5); } lure.visible = false; H.scene.add(lure);
  const aimRing = new T3.Mesh(new T3.RingGeometry(0.4, 0.5, 40), new T3.MeshBasicMaterial({ color: '#f6e7b4', transparent: true, opacity: 0.8, depthWrite: false }));
  aimRing.rotation.x = -Math.PI / 2; aimRing.visible = false; H.scene.add(aimRing);

  // ---- state ----
  const S = {
    active: false, mode: 'off', // off | ready | charge | swing | flight | retrieve | reelback | snag | bite | nibble | fight | card
    lure: 'minnow', aim: 0, power: 0, side: 0, pitch: 0.75, yawOff: 0, swing: 0, breakT: 0,
    L: { x: 0, z: 0, y: 0, depth: 0, from: null, to: null, t: 0, dur: 1, arcH: 1, spd: 0, pause: 0, steady: 0, since: 99, dart: 0, wake: 0 },
    taker: null, biteT: 0, nib: null, fight: null, card: null,
  };
  const keys = new Set(), pressed = new Set();
  const OWN = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'ShiftLeft', 'ShiftRight', 'Digit1', 'Digit2', 'Digit3', 'Enter', 'Escape']);
  const down = (c) => keys.has(c), hit = (c) => pressed.has(c);
  const anyDown = (...c) => c.some(down), anyHit = (...c) => c.some(hit);
  let logOpen = false;
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === 'KeyL' && !e.repeat) { toggleLog(); return; }
    if (e.code === 'KeyF' && !e.repeat) { pressed.add('KeyF'); return; }
    if (!S.active && S.mode !== 'card') return;
    if (OWN.has(e.code)) { e.stopImmediatePropagation(); e.preventDefault(); if (!e.repeat) { keys.add(e.code); pressed.add(e.code); } }
  }, { capture: true });
  addEventListener('keyup', (e) => { keys.delete(e.code); }, { capture: true });
  addEventListener('blur', () => keys.clear());

  const hero = () => H.hero && H.hero.group.position;
  const canFish = () => { const p = hero(); return !!p && (lakeK(p.x, p.z) < 1.22 || (p.y > 0.3 && lakeK(p.x, p.z) < 1.0)); };
  const _v = new T3.Vector3(), _w = new T3.Vector3(), _base = new T3.Vector3(), _tip = new T3.Vector3(), _ctrl = new T3.Vector3();
  const A = { x: 0, z: 0 };   // the rod tip over the water: where the line comes in

  const lureUI = () => {
    ui.lures.classList.toggle('on', S.active);
    ui.lures.innerHTML = Object.entries(LURES).map(([k, l]) => `<span class="fx-lure${k === S.lure ? ' sel' : ''}">${l.key} ${l.name}</span>`).join('') + `<div class="fx-tip">${LURES[S.lure].tip}</div>`;
  };
  function enter() {
    const p = hero(); if (!p) return;
    S.active = true; S.mode = 'ready'; S.aim = Math.atan2(LAKE.x - p.x, LAKE.z - p.z); S.side = 0;
    dispatchEvent(new Event('blur'));   // the walking keys let go
    staff.visible = false; rod.visible = grip.visible = true; sfx.unlock();
    ui.say('拿出釣竿', 1.4); lureUI();
  }
  function leave() {
    S.active = false; S.mode = 'off'; staff.visible = true; rod.visible = grip.visible = line.visible = lure.visible = aimRing.visible = false;
    lureUI(); ui.bar$(false); ui.meter$(null);
  }

  // ---- the lure's motion, as the fish read it: 0 (dull) .. 1 (just right for this lure) ----
  function lureAction() {
    const L = S.L;
    if (S.lure === 'minnow') { if (L.spd > 3.2) return 0.25; if (L.steady > 0.7 && L.spd > 0.8) return 1; if (L.dart > 0 || L.since < 0.6) return 0.8; return L.pause > 1.5 ? 0.15 : 0.45; }
    if (S.lure === 'worm') { if (L.spd > 1.6) return 0.2; if (L.pause > 0.5 && L.since < 4.5) return 1; if (L.pause > 0.5) return 0.55; return L.spd < 1.0 ? 0.6 : 0.35; }
    if (L.pause > 0.4 && L.pause < 3.5 && L.since < 4) return 1; if (L.spd > 2.5) return 0.15; if (L.spd > 0.3) return 0.5; return L.pause > 6 ? 0.15 : 0.35;   // popper
  }
  const fleeFrom = (f, x, z, cool, k = 6) => { f.state = 'wander'; f.cool = cool; f.want = 3; f.t = 2; const a = Math.atan2(f.z - z, f.x - x); f.tx = f.x + Math.cos(a) * k; f.tz = f.z + Math.sin(a) * k; if (!inLake(f.tx, f.tz, 0.85)) [f.tx, f.tz] = inner(); };

  // ---- hook, lose, land, release ----
  function hook(f) {
    const Sp = SPECIES[f.sp];
    S.mode = 'fight'; f.state = 'hooked'; S.taker = f;
    const d = Math.hypot(f.x - A.x, f.z - A.z);
    S.fight = { f, st: 1, run: 0.7 + rnd() * 1.0, rest: 0, dir: Math.atan2(f.z - A.z, f.x - A.x) + (rnd() - 0.5), T: 0.4, Ts: 0.4, len: d, slack: 0, breakT: 0, reedT: 0, jump: null, tiredSaid: false, p: Sp.power * Math.sqrt(f.kg) * 0.55, inten: 1 };
    sfx.tok(); ring(f.x, f.z, 1.2, 1.6); splashAt(f.x, f.z, 10); sfx.splash(0.6);
    ui.say('上鉤了！', 1.4);
  }
  function lose(text, { snap = false } = {}) {
    const f = S.fight ? S.fight.f : S.taker;
    if (f) fleeFrom(f, A.x, A.z, 25);
    if (snap) sfx.snap();
    S.fight = null; S.taker = null;
    ui.say(text, 2.8);
    if (snap) { S.mode = 'ready'; lure.visible = false; line.visible = false; } else S.mode = 'reelback';
  }
  function land(f) {
    S.mode = 'card'; S.fight = null; S.taker = null; f.state = 'landed'; f.g.visible = false; line.visible = false; lure.visible = false;
    const sp = f.sp, rec = log[sp] || { n: 0, best: 0, kg: 0 }, isNew = f.cm > rec.best;
    rec.n++; if (isNew) { rec.best = f.cm; rec.kg = +f.kg.toFixed(3); } log[sp] = rec; saveLog();
    S.card = { f, isNew };
    const kg = f.kg >= 1 ? `${f.kg.toFixed(2)} kg` : `${Math.round(f.kg * 1000)} g`;
    ui.card.innerHTML = `<h2>${SPECIES[sp].name}${f.art === 'gold' ? '（黃金）' : ''}</h2><canvas width="360" height="140"></canvas>
      <div class="sz">${f.cm.toFixed(1)} cm · ${kg} · ${LURES[S.lure].name}</div>
      ${isNew ? '<div class="new">新紀錄</div>' : `<div class="fx-tip">紀錄：${rec.best.toFixed(1)} cm · 已釣 ${rec.n} 條</div>`}
      <div class="fx-keys" style="margin-top:8px">${K('空白鍵')} 放流</div>`;
    const cv = ui.card.querySelector('canvas'), g = cv.getContext('2d');
    g.save(); g.translate(185, 118); g.scale(150, -150); SIDE[sp](g, (c) => c); g.restore();
    ui.card.style.display = 'block'; sfx.splash(0.4);
  }
  function release() {
    const f = S.card.f; ui.card.style.display = 'none'; S.card = null;
    // back into the water at his feet; it swims off and keeps away for a while
    f.x = A.x; f.z = A.z; if (!inLake(f.x, f.z, 0.95)) [f.x, f.z] = inner(0.9);
    f.g.visible = true; f.state = 'wander'; f.cool = 90;
    const a = Math.atan2(LAKE.z - f.z, LAKE.x - f.x); f.h = a; f.tx = f.x + Math.cos(a) * 7; f.tz = f.z + Math.sin(a) * 7; if (!inLake(f.tx, f.tz, 0.85)) [f.tx, f.tz] = inner(); f.want = 2.8; f.sp_ = 2.5; f.t = 3;
    ring(f.x, f.z, 1, 2); splashAt(f.x, f.z, 8); sfx.plop(0.6);
    S.mode = 'ready'; ui.say('放流了，牠游回湖裡', 2);
  }

  // ---- the log ----
  function toggleLog() {
    logOpen = !logOpen; ui.log.style.display = logOpen ? 'block' : 'none'; if (!logOpen) return;
    const total = Object.values(log).reduce((a, r) => a + r.n, 0);
    const w = (kg) => (kg >= 1 ? `${kg.toFixed(2)} kg` : `${Math.round(kg * 1000)} g`);
    ui.log.innerHTML = `<h2>釣魚手帳 · 共 ${total} 條</h2>` + Object.entries(SPECIES).map(([k, s]) => { const r = log[k];
      return `<div class="row"><div class="nm">${r ? s.name : '？？？'}</div><div class="st">${r ? `已釣 ${r.n} 條<br>最大 ${r.best.toFixed(1)} cm<br>${w(r.kg)}` : '還沒釣到'}</div><div class="tp">${r ? s.tip : s.tip.split('。')[0] + '。'}</div></div>`; }).join('') +
      `<div class="fx-keys" style="text-align:center;margin-top:6px">${K('L')} 關閉</div>`;
  }

  const castDist = (p) => 3 + p * 15;
  const landingFor = (p) => { const d = castDist(p); return [A.x + Math.sin(S.aim) * d, A.z + Math.cos(S.aim) * d]; };

  // =================================================================================================================
  function reset() {
    for (const f of fish) spawn(f, true);
    for (const r of rings) { r.age = 9; r.m.visible = false; }
    LEAP.t = -1; LEAP.next = 4; if (LEAP.g) LEAP.g.visible = false;
    if (S.card) { ui.card.style.display = 'none'; S.card = null; }
    leave(); S.fight = null; S.taker = null;
  }
  reset();
  H.onRestart(reset);
  let riseT = 1.5, tickT = 0;

  H.onStep((t, dt) => {
    if (!dt) return;
    ui.tick(dt);
    const hp = hero(); if (!hp) { pressed.clear(); return; }
    const L = S.L;
    // ---- F: in and out of fishing ----
    if (hit('KeyF')) {
      if (S.mode === 'card') release();
      else if (!S.active) { if (canFish()) enter(); else ui.say('走到水邊才能釣魚', 1.6); }
      else if (S.mode === 'ready' || S.mode === 'charge') leave();
      else ui.say('先把線收回來（按住空白鍵）', 1.6);
    }
    if (!S.active && S.mode !== 'card') ui.bar$(canFish(), '湖邊', `${K('F')} 拿出釣竿 · ${K('L')} 釣魚手帳`);

    // ---- the angler's pose: facing the cast, the rod in his right hand ----
    if (S.active) {
      const p = S.mode;
      if (p === 'ready' || p === 'charge') { const turn = (down('KeyA') || down('ArrowLeft') ? 1 : 0) - (down('KeyD') || down('ArrowRight') ? 1 : 0); S.aim += turn * dt * 1.3; }
      H.hero.group.rotation.y = S.aim;
      let pitch = 0.78, yawOff = 0;
      if (p === 'charge') pitch = lerp(0.9, 1.75, S.power);
      if (p === 'swing') pitch = lerp(1.75, 0.35, clamp(S.swing / 0.22, 0, 1));
      if (p === 'flight') pitch = 0.45;
      if (p === 'retrieve' || p === 'snag' || p === 'bite' || p === 'nibble' || p === 'reelback') pitch = L.dart > 0 ? 1.15 : 0.62;
      if (p === 'fight') { pitch = S.fight && S.fight.jump && down('KeyS') ? 0.25 : 1.05; yawOff = S.side * 0.55; }
      S.pitch += (pitch - S.pitch) * (1 - Math.exp(-dt * (p === 'swing' ? 40 : 10)));
      S.yawOff += (yawOff - S.yawOff) * (1 - Math.exp(-dt * 8));
      hand.rotation.x = -0.95 - (S.pitch - 0.7) * 0.5;
      H.hero.group.updateMatrixWorld(true);
      hand.localToWorld(_base.set(0, -0.78, 0.12));
      const h = S.aim + S.yawOff, cp = Math.cos(S.pitch), RODL = 3.4;
      _tip.set(_base.x + Math.sin(h) * cp * RODL, _base.y + Math.sin(S.pitch) * RODL, _base.z + Math.cos(h) * cp * RODL);
      A.x = _tip.x; A.z = _tip.z;
    }

    // ---- the cast and the lure ----
    const reeling = down('Space'), fast = anyDown('ShiftLeft', 'ShiftRight');
    if (S.active) {
      if (S.mode === 'ready' || S.mode === 'charge') for (const [k, n] of [['Digit1', 'minnow'], ['Digit2', 'worm'], ['Digit3', 'popper']]) if (hit(k) && S.lure !== n) { S.lure = n; lureUI(); ui.say(`換上${LURES[n].name}`, 1.2); }
      if (S.mode === 'ready' && hit('Space')) { S.mode = 'charge'; S.power = 0; }
      if (S.mode === 'charge') { S.power = Math.min(1, S.power + dt / 1.1); if (!reeling) { S.mode = 'swing'; S.swing = 0; sfx.whoosh(); } }
      if (S.mode === 'swing') {
        S.swing += dt;
        if (S.swing >= 0.22) {   // the lure leaves the tip; a full-power cast is a little less accurate
          const p = S.power, err = p * p;
          const d = castDist(p) * (1 + (rnd() - 0.5) * 0.14 * err), a = S.aim + (rnd() - 0.5) * 0.12 * err;
          L.from = [_tip.x, _tip.y, _tip.z]; L.to = [A.x + Math.sin(a) * d, A.z + Math.cos(a) * d]; L.t = 0; L.dur = 0.45 + d * 0.045; L.arcH = 1 + d * 0.16;
          S.mode = 'flight';
        }
      }
      if (S.mode === 'flight') {
        L.t += dt; const u = Math.min(1, L.t / L.dur);
        L.x = lerp(L.from[0], L.to[0], u); L.z = lerp(L.from[2], L.to[1], u); L.y = lerp(L.from[1], 0.05, u) + 4 * L.arcH * u * (1 - u);
        if (u >= 1) {
          L.y = 0; L.depth = 0; L.spd = 0; L.pause = 0; L.steady = 0; L.since = 99; L.dart = 0;
          if (!inLake(L.x, L.z, 0.985)) { S.mode = 'reelback'; ui.say('拋到岸上了，收回來再拋', 1.8); }
          else {
            S.mode = 'retrieve'; ring(L.x, L.z, S.lure === 'popper' ? 0.9 : 0.7, 2); splashAt(L.x, L.z, 5, 0.6); sfx.plop(S.lure === 'popper' ? 1 : 0.7);
            // the splash: right on a fish it spooks it; a little way off it draws them in
            for (const f of fish) { if (f.state !== 'wander') continue; const d = Math.hypot(f.x - L.x, f.z - L.z);
              if (d < 1.3) fleeFrom(f, L.x, L.z, 12, 5);
              else if (d < SPECIES[f.sp].notice * 1.2 && f.cool <= 0 && rnd() < SPECIES[f.sp].lures[S.lure] * f.mood * 0.3) { f.state = 'chase'; f.interest = 0.2; } }
            const c = cover(L.x, L.z); if (c && rnd() < LURES[S.lure].snag * 0.6) { S.mode = 'snag'; S.breakT = 0; ui.say(c === 'reeds' ? '掛到香蒲了！' : '掛到睡蓮葉了！', 2); }
          }
        }
      }
      // retrieving: the lure comes toward the rod tip
      if (S.mode === 'retrieve' || S.mode === 'reelback' || S.mode === 'nibble') {
        const dx = A.x - L.x, dz = A.z - L.z, d = Math.hypot(dx, dz) || 1;
        let sp = 0;
        if (S.mode === 'reelback') sp = 5;
        else {
          if (reeling) sp = fast ? 3.0 : 1.5;
          if (hit('KeyW') && S.mode === 'retrieve') { L.dart = 0.2; L.since = 0; if (S.lure === 'popper') { ring(L.x, L.z, 0.6, 1.2); splashAt(L.x, L.z, 4, 0.4); sfx.pop(); } else sfx.tick(); if (S.lure === 'worm') L.depth = Math.max(0, L.depth - 0.5); }
          if (L.dart > 0) { L.dart -= dt; sp = Math.max(sp, S.lure === 'popper' ? 1.8 : 2.8); }
        }
        const m = Math.min(d, sp * dt), v = m / dt;
        L.x += dx / d * m; L.z += dz / d * m;
        L.spd += (v - L.spd) * (1 - Math.exp(-dt / 0.35));
        L.pause = v < 0.15 ? L.pause + dt : 0;
        L.steady = reeling && L.dart <= 0 ? L.steady + dt : Math.max(0, L.steady - dt * 2);
        L.since += dt;
        if (S.lure === 'worm') L.depth = clamp(L.depth + (v < 0.4 ? dt * 0.6 : -dt * 0.8), 0, 1);
        L.wake -= dt; if (v > 0.4 && L.wake <= 0 && S.mode !== 'reelback') { ring(L.x, L.z, S.lure === 'popper' ? 0.5 : 0.35, 1.3); L.wake = S.lure === 'popper' ? 0.25 : 0.45; }
        if (reeling) { tickT -= dt; if (tickT <= 0) { sfx.tick(); tickT = fast ? 0.05 : 0.09; } }
        // snags in the cover while reeling
        if (S.mode === 'retrieve' && m > 0) { const c = cover(L.x, L.z); if (c && rnd() < LURES[S.lure].snag * 0.45 * dt * (fast ? 1.5 : 1)) { S.mode = 'snag'; S.breakT = 0; ui.say(c === 'reeds' ? '掛到香蒲了！' : '掛到睡蓮葉了！', 2); } }
        if (S.mode !== 'snag' && (d < 1.4 || !inLake(L.x, L.z, 0.99))) {   // back at the rod
          if (S.taker) { S.taker.state = 'wander'; S.taker.cool = 6; S.taker = null; }
          S.mode = 'ready'; L.depth = 0;
          for (const f of fish) if (f.state === 'chase' || f.state === 'strike' || f.state === 'nibble') { f.state = 'wander'; f.cool = 5; }
        }
      }
      if (S.mode === 'snag') {
        if (reeling) S.breakT += dt * (fast ? 2 : 1); else S.breakT = Math.max(0, S.breakT - dt);
        if (hit('KeyW')) { sfx.tick(); if (rnd() < 0.45) { S.mode = 'retrieve'; S.breakT = 0; ui.say('拔出來了', 1.2); } else ui.say('還卡著…再抖一下', 1.2); }
        if (S.breakT > 1.4) { S.breakT = 0; lose('硬拉，線斷了。換一個新的路亞', { snap: true }); }
      }
    }

    // ---- the fish ----
    const lureIn = S.active && (S.mode === 'retrieve' || S.mode === 'nibble' || S.mode === 'bite');
    const act = lureIn ? lureAction() : 0, loud = S.lure === 'popper' && L.since < 0.5, lureCover = lureIn ? cover(L.x, L.z) : null;
    for (const f of fish) {
      if (f.state === 'landed' || f.state === 'hooked') continue;
      const Sp = SPECIES[f.sp];
      f.t -= dt; f.cool -= dt; f.moodT -= dt; if (f.moodT <= 0) rollMood(f);
      const dh = Math.hypot(hp.x - f.x, hp.z - f.z), spookR = S.active ? 2.0 : 4.5;   // an angler standing still frightens less than a walker
      if (dh < spookR && f.want < 2 && f.state === 'wander') fleeFrom(f, hp.x, hp.z, Math.max(f.cool, 2));
      const ld = lureIn ? Math.hypot(f.x - L.x, f.z - L.z) : 99;
      const pref = Sp.lures[S.lure] * (1 + (lureCover ? Sp.cover : 0) + (S.lure === 'worm' ? L.depth * 0.3 : 0));
      if (f.state === 'wander' && lureIn && f.cool <= 0 && f.want < 2) {
        const r = Sp.notice * (loud ? 1.45 : 1) * (0.55 + 0.45 * act);
        if (ld < r && rnd() < pref * (0.3 + act) * f.mood * dt * 1.1) { f.state = 'chase'; f.interest = 0.15; }
      }
      if (f.state === 'chase') {
        if (!lureIn) { f.state = 'wander'; f.cool = 4; }
        else {
          // follow just behind the lure, at its pace
          const bx = L.x - A.x, bz = L.z - A.z, bl = Math.hypot(bx, bz) || 1;
          f.tx = L.x + bx / bl * 0.55 * f.units; f.tz = L.z + bz / bl * 0.55 * f.units; f.want = Math.max(0.8, L.spd + 0.6); f.t = 1;
          f.interest += dt * (act * pref * f.mood * 1.1 - 0.36);
          if (S.lure === 'minnow' && L.since < dt * 1.5 && f.interest > 0.45 && rnd() < 0.55) f.interest = 1.01;   // a twitch in front of a follower: the reaction bite
          const nearRod = Math.hypot(L.x - A.x, L.z - A.z) < 2.6;
          if (nearRod && f.interest < 0.85) { f.state = 'wander'; f.cool = 6; f.want = 1.6; [f.tx, f.tz] = inner(); }   // a last look at the bank, and it turns away
          else if (f.interest < -0.45 || ld > Sp.notice * 1.9) { f.state = 'wander'; f.cool = 7; }
          else if (f.interest > 1 && !S.taker && S.mode === 'retrieve') {
            S.taker = f;
            if (!f.nibbled && rnd() < Sp.nibble) { f.state = 'nibble'; f.nibbled = true; S.mode = 'nibble'; S.nib = { t: 0, taps: [0.3 + rnd() * 0.3, 0.9 + rnd() * 0.4, 1.6 + rnd() * 0.4], i: 0 }; }
            else f.state = 'strike';
          }
        }
      }
      if (f.state === 'strike') {   // a rush at the lure
        f.tx = L.x; f.tz = L.z; f.want = 5; f.t = 1;
        if (!lureIn) { f.state = 'wander'; f.cool = 5; if (S.taker === f) S.taker = null; }
        else if (ld < 0.25 * f.units + 0.25) {
          f.state = 'bite'; S.mode = 'bite'; S.biteT = 0; sfx.tok(); ring(L.x, L.z, 0.8, 1.4);
          if (S.lure === 'popper') { splashAt(L.x, L.z, 12, 0.9); sfx.splash(0.7); }
        }
      }
      if (f.state === 'nibble') { f.tx = L.x; f.tz = L.z; f.want = 0.6; f.t = 1; }
      if (f.state === 'bite') { f.tx = L.x + Math.cos(f.h) * 0.6; f.tz = L.z + Math.sin(f.h) * 0.6; f.want = 0.7; f.t = 1; }
      // swimming
      const dx = f.tx - f.x, dz = f.tz - f.z, d = Math.hypot(dx, dz);
      if (f.state === 'wander' && (d < 0.8 || f.t <= 0)) {
        let x, z, k = 0; do { const a = rnd() * 6.28, r = rnd() * f.range; x = f.home[0] + Math.cos(a) * r; z = f.home[1] + Math.sin(a) * r; } while (!inLake(x, z, 0.85) && ++k < 20);
        if (k >= 20) [x, z] = inner(); f.tx = x; f.tz = z; f.t = 4 + rnd() * 6; f.want = rnd() < (Sp.zone === 'cover' ? 0.6 : 0.3) ? 0 : 0.35 + rnd() * 0.6;
      }
      if (d > 0.05) f.h += clamp(wrapA(Math.atan2(dz, dx) - f.h), -1, 1) * dt * (f.want > 2 ? 3.2 : 1.5);
      f.sp_ += (f.want - f.sp_) * Math.min(1, dt * (f.want > f.sp_ ? 3 : 0.8));
      let nx = f.x + Math.cos(f.h) * f.sp_ * dt, nz = f.z + Math.sin(f.h) * f.sp_ * dt;
      if (!inLake(nx, nz, 0.9)) { if (f.state === 'wander') [f.tx, f.tz] = inner(0.5); f.want = Math.min(f.want, 0.8); nx = f.x; nz = f.z; f.h += dt * 2; }
      if (f.want > 2 && f.t <= 0.4 && f.state === 'wander') f.want = 0.6;
      f.x = nx; f.z = nz;
    }
    // the nibble: taps on the line, no real bite yet
    if (S.mode === 'nibble' && S.taker) {
      const N = S.nib; N.t += dt;
      if (N.i < N.taps.length && N.t >= N.taps[N.i]) { N.i++; sfx.nib(); ring(L.x, L.z, 0.35, 0.8); L.x += (rnd() - 0.5) * 0.12; L.z += (rnd() - 0.5) * 0.12; ui.say('咚…', 0.5); }
      if (hit('KeyW')) { const f = S.taker; S.taker = null; fleeFrom(f, L.x, L.z, 15); S.mode = 'retrieve'; ui.say('只是在試咬…揚竿太早，魚跑了', 2.4); }
      else if (N.t > 2.3) { const f = S.taker; S.mode = 'retrieve'; if (rnd() < 0.55) f.state = 'strike'; else { f.state = 'wander'; f.cool = 6; S.taker = null; ui.say('牠不咬了', 1.2); } }
    }
    // the bite: set the hook in the window
    if (S.mode === 'bite' && S.taker) {
      const f = S.taker, Sp = SPECIES[f.sp]; S.biteT += dt;
      L.x = f.x + Math.cos(f.h) * f.units * 0.45; L.z = f.z + Math.sin(f.h) * f.units * 0.45;
      if (hit('KeyW')) {
        if (S.biteT < Sp.window[0]) { S.taker = null; fleeFrom(f, A.x, A.z, 15); S.mode = 'retrieve'; ui.say('揚竿太早，拉空了！', 2); sfx.tick(); }
        else hook(f);
      } else if (S.biteT > Sp.window[1]) { S.taker = null; fleeFrom(f, A.x, A.z, 8, 4); S.mode = 'retrieve'; ui.say('魚把路亞吐掉了', 1.8); }
    }

    // ---- the fight ----
    if (S.mode === 'fight' && S.fight) {
      const F = S.fight, f = F.f, Sp = SPECIES[f.sp];
      S.side = (down('KeyA') || down('ArrowLeft') ? -1 : 0) + (down('KeyD') || down('ArrowRight') ? 1 : 0);
      // runs and rests
      if (F.run > 0) { F.run -= dt; F.inten = 1; if (F.run <= 0) { F.rest = (0.8 + rnd() * 1.8) * (1.6 - F.st); if (rnd() < Sp.jumps * (F.st > 0.25 ? 1 : 0.2)) { F.jump = { t: 0, safe: false }; startLeap(f, { dur: 0.8, h: 1.6 }); ui.say('跳起來了！按 S 壓竿', 1.2); } } }
      else { F.rest -= dt; F.inten = 0.15; if (F.rest <= 0) { F.run = (0.7 + rnd() * 2.0) * (0.4 + 0.6 * F.st); const away = Math.atan2(f.z - A.z, f.x - A.x);
        if (f.sp === 'snakehead' && rnd() < 0.6 && reedAngles.length) { const [rx, rz] = lakeAt(reedAngles[Math.floor(rnd() * reedAngles.length)], 0.95); F.dir = Math.atan2(rz - f.z, rx - f.x); }
        else if (rnd() < 0.18) F.dir = away + Math.PI + (rnd() - 0.5) * 1.2;   // toward him: take up the slack!
        else F.dir = away + (rnd() - 0.5) * 2.2; } }
      // the leap: the rod tip down (S) or it may throw the hook
      if (F.jump) { F.jump.t += dt; if (down('KeyS')) F.jump.safe = true; if (F.jump.t > 0.8) { const safe = F.jump.safe; F.jump = null; if (!safe && rnd() < 0.5) lose('牠跳起來甩頭，把鉤子甩掉了…'); } }
    }
    if (S.mode === 'fight' && S.fight) {
      const F = S.fight, f = F.f;
      const stF = 0.35 + 0.65 * F.st, vs = (0.8 + 2.4 * F.inten) * stF * Math.min(1.5, 0.7 + f.kg * 0.3);
      // side pressure: pull against the way it swims (as seen on screen) to turn it and tire it
      const vx = Math.cos(f.h), lateral = Math.abs(vx) > 0.35 ? Math.sign(vx) : 0;
      const correct = S.side !== 0 && lateral !== 0 && S.side === -lateral, wrong = S.side !== 0 && S.side === lateral;
      const wantH = correct ? Math.atan2(A.z - f.z, A.x - f.x) : F.dir;
      f.h += clamp(wrapA(wantH - f.h), -1, 1) * dt * (correct ? 2.2 : 3.5);
      const ux = A.x - f.x, uz = A.z - f.z, dist = Math.hypot(ux, uz) || 1, awayK = -(Math.cos(f.h) * ux + Math.sin(f.h) * uz) / dist;
      const pull = F.p * F.inten * stF * Math.max(0.15, awayK) + F.p * 0.12 + (wrong ? 0.08 : 0);
      const reelSp = reeling ? (fast ? 2.0 : 1.1) : 0, reelAdd = reeling ? (fast ? 0.42 : 0.3) : 0, DRAG = 0.78;
      let nx = f.x + Math.cos(f.h) * vs * dt, nz = f.z + Math.sin(f.h) * vs * dt;
      if (!inLake(nx, nz, 0.95)) { nx = f.x; nz = f.z; F.dir += Math.PI * 0.6; }
      let nd = Math.hypot(nx - A.x, nz - A.z), Tt, slipping = false;
      const demand = pull + reelAdd;
      if (reeling && demand <= DRAG) F.len = Math.max(0.5, F.len - reelSp * dt);   // the reel only gains line while the drag holds
      if (nd > F.len) {
        if (demand > DRAG) { slipping = true; F.len = nd; Tt = DRAG + (demand - DRAG) * (reeling ? 0.45 : 0.12); }   // the drag gives line
        else { const k = F.len / nd; nx = A.x + (nx - A.x) * k; nz = A.z + (nz - A.z) * k; nd = F.len; Tt = demand; }
      } else { F.len = Math.max(nd, F.len - 0.5 * dt); Tt = Math.max(0.02, demand * (1 - clamp((F.len - nd) / 0.6, 0, 1))); }   // the rod takes up a little slack
      const slack = F.len - nd;
      f.x = nx; f.z = nz;
      F.T = Tt; F.Ts += (Tt - F.Ts) * (1 - Math.exp(-dt / 0.12));
      if (slipping) { tickT -= dt; if (tickT <= 0) { sfx.drag(); tickT = 0.05; } } else if (reeling) { tickT -= dt; if (tickT <= 0) { sfx.tick(); tickT = 0.08; } }
      F.st = Math.max(0, F.st - dt * (F.T * 0.085 + (correct ? 0.07 : 0) + F.inten * 0.015) / (0.9 + f.kg * 1.4));
      if (F.st < 0.22 && !F.tiredSaid) { F.tiredSaid = true; ui.say('魚累了，穩穩收線把牠拉過來', 2); }
      if (!F.jump && F.inten > 0.5 && rnd() < dt * 1.5) ring(f.x, f.z, 0.5 * f.units, 1);
      // what ends it
      if (F.T > 1.0) F.breakT += dt; else F.breakT = Math.max(0, F.breakT - dt * 2);
      if (F.breakT > 0.3) lose('線斷了！魚在衝的時候別硬收', { snap: true });
      else if (slack > 0.7 && !reeling) { F.slack += dt; if (F.slack > 1.6) lose('線鬆掉了，魚脫鉤…牠朝你游的時候要快收線'); } else F.slack = Math.max(0, F.slack - dt * 2);
      if (S.fight && f.sp === 'snakehead' && cover(f.x, f.z) === 'reeds') { if (F.reedT === 0) ui.say('鑽進香蒲了！側壓把牠帶出來', 1.6); F.reedT += dt; if (F.reedT > 1.5) lose('被香蒲纏住，線磨斷了', { snap: true }); } else if (S.fight) F.reedT = 0;
      if (S.fight && nd < 2.0 && (F.st < 0.45 || f.kg < 0.3)) land(f);
      if (S.fight) { L.x = f.x + Math.cos(f.h) * f.units * 0.45; L.z = f.z + Math.sin(f.h) * f.units * 0.45; }
    }

    // ---- fish bodies: position, heading and the tail ----
    for (const f of fish) {
      if (f.state === 'landed') continue;
      const hooked = f.state === 'hooked', spd = hooked ? 2.5 : f.sp_;
      f.ph += dt * (2.5 + spd * 7) * (hooked ? 1.6 : 1);
      const sw = Math.sin(f.ph) * (0.18 + 0.28 * Math.min(1, spd));
      f.g.position.set(f.x, 0, f.z); f.g.rotation.y = -f.h + sw * 0.15; f.pivot.rotation.y = sw;
    }

    // ---- the lure, the line and the rod drawn ----
    if (S.active) {
      for (const [k, o] of Object.entries(lureObjs)) o.visible = k === S.lure;
      if (S.mode !== 'flight') L.y = S.lure === 'popper' ? 0.12 + Math.sin(t * 5) * 0.015 : 0;
      lure.position.set(L.x, L.y - (S.lure === 'worm' ? L.depth * 0.05 : 0), L.z);
      lure.rotation.set(0, Math.atan2(A.x - L.x, A.z - L.z) - Math.PI / 2, 0);   // nose toward the rod (the cards are drawn nose +x)
      lureObjs.popper.rotation.z = S.mode === 'flight' ? -0.6 : Math.sin(t * 4) * 0.08;
      const out = !['ready', 'charge', 'swing', 'card', 'off'].includes(S.mode);
      line.visible = out; lure.visible = out && S.mode !== 'fight';
      // the line: from the rod tip to the lure (or the fish's mouth), sagging when slack, taut in the fight
      const ex = L.x, ey = S.mode === 'flight' ? L.y : 0.04, ez = L.z;
      const T = S.mode === 'fight' && S.fight ? S.fight.Ts : S.mode === 'snag' ? (reeling ? 0.9 : 0.3) : S.mode === 'bite' ? 0.35 : reeling ? 0.2 : 0.05;
      const span = Math.hypot(ex - _tip.x, ez - _tip.z), sag = S.mode === 'flight' ? 0.3 : (1 - Math.min(1, T * 2.2)) * Math.min(2.2, span * 0.18) + 0.05;
      // the rod bends toward the line with the tension
      if (out) { const bend = clamp(T, 0, 1.1) * 1.3; _w.set(ex - _tip.x, ey - _tip.y, ez - _tip.z).normalize(); _tip.addScaledVector(_w, bend * 0.55); _tip.y -= bend * 0.5; }
      const h = S.aim + S.yawOff, RODL = 3.4;
      _ctrl.set(_base.x + Math.sin(h) * Math.cos(S.pitch) * RODL * 0.55, _base.y + Math.sin(S.pitch) * RODL * 0.55, _base.z + Math.cos(h) * Math.cos(S.pitch) * RODL * 0.55);
      rod.geometry.dispose(); rod.geometry = new T3.TubeGeometry(new T3.QuadraticBezierCurve3(_base.clone(), _ctrl.clone(), _tip.clone()), 14, 0.035, 5, false);
      _v.set(Math.sin(h) * Math.cos(S.pitch), Math.sin(S.pitch), Math.cos(h) * Math.cos(S.pitch));
      grip.position.copy(_base).addScaledVector(_v, 0.1); grip.quaternion.setFromUnitVectors(_w.set(0, 1, 0), _v);
      if (out) {
        for (let i = 0; i < LINE_N; i++) {
          const u = i / (LINE_N - 1); let y = lerp(_tip.y, ey, u) - 4 * sag * u * (1 - u);
          if (S.mode !== 'flight' && y < 0.04) y = 0.04;   // the slack lies on the water
          linePos[i * 3] = lerp(_tip.x, ex, u); linePos[i * 3 + 1] = y; linePos[i * 3 + 2] = lerp(_tip.z, ez, u);
        }
        lineGeo.attributes.position.needsUpdate = true;
      }
      // the aim: where a cast of this power would land
      aimRing.visible = S.mode === 'ready' || S.mode === 'charge';
      if (aimRing.visible) { const [ax, az] = landingFor(S.mode === 'charge' ? S.power : 0.35); aimRing.position.set(ax, 0.04, az); aimRing.material.color.set(inLake(ax, az, 0.985) ? '#f6e7b4' : '#d88a6a'); aimRing.scale.setScalar(1 + Math.sin(t * 4) * 0.08); }
    }

    // ---- the bite marker over the lure ----
    if (S.mode === 'bite') {
      _v.set(L.x, 1.2, L.z).project(H.camera); const rc = H.renderer.domElement.getBoundingClientRect();
      ui.bang.style.display = 'block'; ui.bang.style.left = `${rc.left + (_v.x + 1) / 2 * rc.width}px`; ui.bang.style.top = `${rc.top + (1 - _v.y) / 2 * rc.height}px`;
    } else ui.bang.style.display = 'none';

    // ---- the bar: what to do now ----
    if (S.active) {
      const m = S.mode, feel = act > 0.85 ? '動作很對味' : act > 0.5 ? '還可以' : '魚興趣不大';
      if (m === 'ready') { ui.bar$(true, `準備拋竿 · ${LURES[S.lure].name}`, `${K('A')}${K('D')} 瞄準 · 按住 ${K('空白鍵')} 蓄力，放開拋出 · ${K('1')}${K('2')}${K('3')} 換路亞 · ${K('F')} 收竿`); ui.meter$(null); }
      else if (m === 'charge') { ui.bar$(true, `蓄力 · 約 ${Math.round(castDist(S.power) * 0.6)} m`, `放開 ${K('空白鍵')} 拋出 · ${K('A')}${K('D')} 瞄準`); ui.meter$(S.power); }
      else if (m === 'swing' || m === 'flight') { ui.bar$(true, '拋出！', ''); ui.meter$(null); }
      else if (m === 'retrieve' || m === 'nibble') { ui.bar$(true, `${LURES[S.lure].name} · ${feel}`, `按住 ${K('空白鍵')} 收線（${K('Shift')} 快收） · ${K('W')} 抽竿`); ui.meter$(null); }
      else if (m === 'bite') { ui.bar$(true, '咬了！', `${K('W')} 揚竿！`); ui.meter$(null); }
      else if (m === 'snag') { ui.bar$(true, '卡住了', `${K('W')} 抖竿拔出 · 別硬收（會斷線）`); ui.meter$(clamp(S.breakT / 1.4, 0, 1), 'tension'); }
      else if (m === 'reelback') { ui.bar$(true, '收回路亞…', ''); ui.meter$(null); }
      else if (m === 'card') { ui.bar$(false); ui.meter$(null); }
      else if (m === 'fight' && S.fight) { const F = S.fight;
        ui.bar$(true, F.jump ? '跳起來了！' : F.T > 0.9 ? '線快斷了！放開收線' : F.Ts > 0.76 ? '出線中…讓牠跑' : F.slack > 0.3 ? '線鬆了！快收線' : `搏魚中 · 線長約 ${Math.round(F.len * 0.6)} m`,
          `按住 ${K('空白鍵')} 收線 · ${K('A')}${K('D')} 側壓（往魚游的反方向） · ${F.jump ? K('S') + ' 壓竿！' : '魚衝的時候別硬收'}`); ui.meter$(F.Ts / 1.05, 'tension'); }
    } else if (S.mode === 'card') { ui.bar$(false); ui.meter$(null); }

    // the catch card: Space / Enter lets it go
    if (S.mode === 'card' && S.card && anyHit('Space', 'Enter', 'Escape')) release();

    // ---- ambient: rising rings, the odd leap ----
    riseT -= dt; if (riseT <= 0) { const f = fish[Math.floor(rnd() * fish.length)]; if (f.state === 'wander') ring(f.x + Math.cos(f.h) * 0.5, f.z + Math.sin(f.h) * 0.5, 0.9, 2.4); riseT = 1.2 + rnd() * 2.6; }
    LEAP.next -= dt;
    if (LEAP.t < 0 && LEAP.next <= 0 && !S.fight) { const c = fish.filter((f) => f.state === 'wander' && (f.sp === 'bass' || f.sp === 'carp')); if (c.length) startLeap(c[Math.floor(rnd() * c.length)]); LEAP.next = 7 + rnd() * 8; }
    if (LEAP.t >= 0) {
      LEAP.t += dt; const u = Math.min(1, LEAP.t / LEAP.dur), f = LEAP.fish;
      if (f.state === 'hooked') { LEAP.x = f.x; LEAP.z = f.z; }
      LEAP.g.position.set(LEAP.x + LEAP.dir * (u - 0.5) * 1.6, -0.5 + 4 * LEAP.h * u * (1 - u), LEAP.z); LEAP.g.rotation.z = LEAP.dir * (0.95 - 1.9 * u);
      LEAP.g.scale.set(LEAP.dir * LEAP.s, LEAP.s, LEAP.s);
      if (u >= 1) { LEAP.g.visible = false; LEAP.t = -1; if (f.state !== 'landed') f.g.visible = true; ring(LEAP.x + LEAP.dir * 0.8, LEAP.z, 1.3, 2.4); splashAt(LEAP.x + LEAP.dir * 0.8, LEAP.z, 12); sfx.splash(0.5); }
    }
    for (const r of rings) {
      if (r.age > r.life) { r.m.visible = false; continue; }
      r.age += dt; const u = r.age / r.life, s = r.size * (0.25 + 1.5 * Math.sqrt(u));
      r.m.scale.set(s, s, 1); r.m.material.opacity = 0.45 * (1 - u) * Math.min(1, u * 8);
    }
    pressed.clear();
  });

  const api = { state: S, fish, enter, leave, hook, land, log: () => log, A, SPECIES };
  window.__fishing = api;
  return api;
}
