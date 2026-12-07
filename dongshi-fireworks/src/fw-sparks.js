// fw-sparks.js: fireworks as thousands of little cut-paper stars and paper ribbons, flying on real shell physics
// (drag + gravity), with the real shell types: 菊 (chrysanthemum: stars with tails), 牡丹 (peony: dots, no tails),
// 芯入り (a pistil: an inner sphere of another colour), 変化 (colour change), 冠菊/錦冠 (kamuro: long gold willow tails that
// droop and hang), 千輪 (senrin: a cluster of small bursts), 環 (ring), 椰子 (palm: a few thick ribbons), glitter.
// Everything is posed from the film time alone (stateless), so any frame can be rendered directly.
import * as THREE from 'three';

// ---- the paper pieces: a 4-point star, a round dot and a tapered ribbon, printed with a cut edge and fibre ----------
function paperTex(draw, w, h, seed = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  draw(g, w, h);
  // fibre: faint short strokes multiplied into the print (paper, not plastic)
  let s = seed * 9301 + 49297; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  g.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < w * h / 40; i++) { const x = r() * w, y = r() * h, a = r() * 6.28, l = 2 + r() * 5; g.strokeStyle = `rgba(120,90,60,${0.05 + r() * 0.08})`; g.lineWidth = 0.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const starPath = (g, cx, cy, R, k = 0.32, n = 4) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? R * k : R; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); };
function makeTextures(edge = '#6a5040') {
  const head = paperTex((g, w, h) => {
    g.clearRect(0, 0, w, h);
    starPath(g, w / 2, h / 2, w * 0.47); g.fillStyle = edge; g.fill();               // the cut edge (a thin dark lip)
    starPath(g, w / 2, h / 2, w * 0.43); g.fillStyle = '#f4ead4'; g.fill();               // the card
    g.beginPath(); g.arc(w / 2, h / 2, w * 0.14, 0, 7); g.fillStyle = '#fffaf0'; g.fill();  // a lighter punched centre layer
    g.beginPath(); g.arc(w / 2 - w * 0.03, h / 2 - h * 0.03, w * 0.05, 0, 7); g.fillStyle = '#ffffff'; g.fill();
  }, 64, 64, 3);
  const dot = paperTex((g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.beginPath(); g.arc(w / 2, h / 2, w * 0.47, 0, 7); g.fillStyle = edge; g.fill();
    g.beginPath(); g.arc(w / 2, h / 2, w * 0.42, 0, 7); g.fillStyle = '#f2e6cc'; g.fill();
    g.beginPath(); g.arc(w / 2 - w * 0.06, h / 2 - h * 0.06, w * 0.24, 0, 7); g.fillStyle = '#fffaf0'; g.fill();
  }, 64, 64, 5);
  // the ribbon: thin at the tail (x = 0), wide at the head (x = 1), a printed centre line
  const ribbon = paperTex((g, w, h) => {
    g.clearRect(0, 0, w, h);
    const shape = (k) => { g.beginPath(); g.moveTo(0, h / 2); g.quadraticCurveTo(w * 0.7, h / 2 - h * 0.46 * k, w, h / 2 - h * 0.12 * k); g.lineTo(w, h / 2 + h * 0.12 * k); g.quadraticCurveTo(w * 0.7, h / 2 + h * 0.46 * k, 0, h / 2); g.closePath(); };
    shape(1); g.fillStyle = edge; g.fill();
    shape(0.8); const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(240,226,200,0.15)'); gr.addColorStop(0.5, '#efe2c6'); gr.addColorStop(1, '#fff6e4'); g.fillStyle = gr; g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(w * 0.25, h / 2); g.lineTo(w * 0.98, h / 2); g.stroke();
  }, 256, 32, 7);
  // the halo: a big soft vellum disc, lit a moment by the burst (light through tissue paper, not a lens flare)
  const halo = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  return { head, dot, ribbon, halo };
}

// ---- shells ---------------------------------------------------------------------------------------------------------------
// type: kiku (chrysanthemum), botan (peony), kamuro (gold willow), senrin, ring, palm, glitter (crackle dots)
// a burst: { t, x, y, z, type, R (spread radius), cols: [main, change-to?], pistil?: colour, n? }
const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const SPEC = {
  kiku:    { n: 90, life: 2.2, tail: 0.32, g: 2.2, k: 2.6, size: 0.55, head: 'star', flick: 0.0 },
  botan:   { n: 110, life: 1.9, tail: 0.05, g: 1.8, k: 2.8, size: 0.7, head: 'dot', flick: 0.0 },
  kamuro:  { n: 120, life: 4.6, tail: 1.3, g: 4.0, k: 2.0, size: 0.35, head: 'star', flick: 0.35, segs: 3 },
  ring:    { n: 64, life: 2.0, tail: 0.18, g: 1.6, k: 2.8, size: 0.6, head: 'dot', flick: 0.0 },
  palm:    { n: 16, life: 2.6, tail: 0.7, g: 3.0, k: 1.6, size: 0.6, head: 'dot', flick: 0.0, width: 1.5, segs: 3 },
  glitter: { n: 70, life: 1.8, tail: 0.0, g: 2.5, k: 3.2, size: 0.45, head: 'star', flick: 0.9 },
  sub:     { n: 18, life: 1.3, tail: 0.06, g: 2.0, k: 3.2, size: 0.45, head: 'dot', flick: 0.0 },
};
export function expandShow(show) {
  // every star of every burst, precomputed: { t0, c, d (unit dir), R, spec, col0, col1, change, seed }
  const stars = [];
  show.forEach((b, bi) => {
    const R0 = rng(1000 + bi * 77);
    const push = (spec, cx, cy, cz, R, t0, col0, col1, n, ring = null) => {
      for (let i = 0; i < n; i++) {
        let d;
        if (ring) { const a = (i / n) * Math.PI * 2 + R0() * 0.05; d = new THREE.Vector3(Math.cos(a), Math.sin(a), 0).applyAxisAngle(new THREE.Vector3(1, 0, 0), ring.tilt).applyAxisAngle(new THREE.Vector3(0, 1, 0), ring.yaw); }
        else { const yy = 1 - 2 * (i + 0.5) / n, rr = Math.sqrt(1 - yy * yy), ph = i * 2.39996 + R0() * 0.2; d = new THREE.Vector3(Math.cos(ph) * rr, yy, Math.sin(ph) * rr); }
        const jit = 0.9 + R0() * 0.18;
        stars.push({ t0, cx, cy, cz, d, R: R * jit, spec, col0, col1, change: col1 ? 0.55 + R0() * 0.2 : 99, life: spec.life * (0.85 + R0() * 0.3), seed: R0() * 100 });
      }
    };
    const S = SPEC[b.type];
    if (b.type === 'senrin') {
      // carriers fly out unlit, then each pops into a small peony
      const m = b.n || 12;
      for (let i = 0; i < m; i++) {
        const yy = 1 - 2 * (i + 0.5) / m, rr = Math.sqrt(1 - yy * yy), ph = i * 2.39996;
        const dx = Math.cos(ph) * rr, dy = yy, dz = Math.sin(ph) * rr, f = b.R * 0.8;
        push(SPEC.sub, b.x + dx * f, b.y + dy * f - 0.6, b.z + dz * f, b.R * 0.32, b.t + 0.75 + R0() * 0.35, b.cols[i % b.cols.length], null, SPEC.sub.n);
      }
      return;
    }
    if (b.type === 'ring') { push(S, b.x, b.y, b.z, b.R, b.t, b.cols[0], b.cols[1], S.n, { tilt: b.tilt ?? 0.5, yaw: b.yaw ?? 0 }); push(SPEC.botan, b.x, b.y, b.z, b.R * 0.25, b.t, b.cols[1] || b.cols[0], null, 20); return; }
    push(S, b.x, b.y, b.z, b.R, b.t, b.cols[0], b.cols[1], b.n || S.n);
    if (b.pistil) push(SPEC.botan, b.x, b.y, b.z, b.R * 0.42, b.t, b.pistil, null, 46);
    if (b.pistil2) push(SPEC.botan, b.x, b.y, b.z, b.R * 0.22, b.t, b.pistil2, null, 26);
  });
  return stars;
}

// ---- the renderer: two instanced meshes (heads, ribbons) + halos --------------------------------------------------------
export function createSparks(scene, { maxHeads = 7000, maxRibbons = 9000, halos = 24, look = 'glow' } = {}) {
  const PAPER = look === 'paper';
  const T = makeTextures(PAPER ? '#5a4030' : '#d8b888');
  const GAIN = PAPER ? 0.75 : 1.75, SIZE = PAPER ? 1.7 : 1.15, HALO = PAPER ? 0 : 0.14;
  const mk = (map, n) => {
    const m = new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.35, depthWrite: true, side: THREE.DoubleSide, toneMapped: true });
    const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), m, n);
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.count = 0; im.frustumCulled = false; im.castShadow = false;
    im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); im.instanceColor.setUsage(THREE.DynamicDrawUsage);
    scene.add(im); return im;
  };
  const heads = mk(T.head, maxHeads), dots = mk(T.dot, maxHeads), ribbons = mk(T.ribbon, maxRibbons);
  ribbons.material.alphaTest = 0.2;
  const haloMat = new THREE.MeshBasicMaterial({ map: T.halo, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const halo = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), haloMat, halos); halo.count = 0; halo.frustumCulled = false;
  halo.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(halos * 3), 3); scene.add(halo);

  const M = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), P = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), V = new THREE.Vector3(), col = new THREE.Color(), c2 = new THREE.Color();
  // position of a star s seconds after its burst: drag (k) then gravity (g) takes over
  const pos = (st, s, out) => {
    const S = st.spec, k = S.k, e = (1 - Math.exp(-k * s)), fall = S.g * Math.max(0, s - e / k) * (0.6 + 0.4 * Math.min(1, s / 1.2));
    return out.set(st.cx + st.d.x * st.R * e, st.cy + st.d.y * st.R * e - fall, st.cz + st.d.z * st.R * e);
  };
  const bright = (st, s) => {
    const L = st.life, f = s < 0.05 ? s / 0.05 : 1;
    let b = f * (s < 0.25 ? 2.6 - 4 * s : 1.6) * (1 - Math.min(1, Math.max(0, (s - L * 0.65) / (L * 0.35))) ** 1.5);
    if (st.spec.flick) { const ph = Math.sin(s * 37 + st.seed * 13) * Math.sin(s * 23 + st.seed * 7); if (ph < st.spec.flick - 0.5) b *= 0.15; }
    return Math.max(0, b);
  };
  function pose(stars, show, t, camera) {
    const cam = camera.position; let nh = 0, nd = 0, nr = 0;
    for (const st of stars) {
      const s = t - st.t0; if (s < 0 || s > st.life) continue;
      const b = bright(st, s); if (b < 0.02) continue;
      col.set(s > st.change && st.col1 ? st.col1 : st.col0);
      pos(st, s, P);
      Z.copy(cam).sub(P).normalize();
      // head
      const sz = SIZE * st.spec.size * (st.R > 14 ? 1.5 : 1) * (0.9 + 0.2 * Math.sin(st.seed));
      const im = st.spec.head === 'dot' ? dots : heads, idx = st.spec.head === 'dot' ? nd++ : nh++;
      if (idx < im.instanceMatrix.count) {
        X.set(0, 1, 0).cross(Z).normalize(); Y.copy(Z).cross(X);
        const sp = st.seed + s * 2.0; const cs = Math.cos(sp), sn = Math.sin(sp);
        A.copy(X).multiplyScalar(cs).addScaledVector(Y, sn).multiplyScalar(sz); B.copy(Y).multiplyScalar(cs).addScaledVector(X, -sn).multiplyScalar(sz);
        M.makeBasis(A, B, Z).setPosition(P); im.setMatrixAt(idx, M);
        c2.copy(col).multiplyScalar(b * 1.6 * GAIN); im.setColorAt(idx, c2);
      }
      // ribbon tail (1-3 segments, so the kamuro droop curves)
      const tail = st.spec.tail; if (tail <= 0.02) continue;
      const segs = st.spec.segs || 1, w = (st.spec.width || 1) * sz * 0.75;
      for (let q = 0; q < segs; q++) {
        const sa = Math.max(0, s - tail * (q + 1) / segs), sb = Math.max(0, s - tail * q / segs); if (sb - sa < 0.005) continue;
        pos(st, sa, A); pos(st, sb, B); V.copy(B).sub(A); const L = V.length(); if (L < 0.02) continue;
        const mid = A.add(B).multiplyScalar(0.5);
        Y.copy(Z).cross(V).normalize().multiplyScalar(w * (1 - q / (segs + 0.5)));
        X.copy(V);
        const Zc = Z.clone();
        if (nr < ribbons.instanceMatrix.count) { M.makeBasis(X, Y, Zc).setPosition(mid); ribbons.setMatrixAt(nr, M); c2.copy(col).multiplyScalar(GAIN * b * (q ? 0.6 : 1.0) * (st.spec === SPEC.kamuro ? 1.2 : 1)); ribbons.setColorAt(nr, c2); nr++; }
      }
    }
    heads.count = Math.min(nh, heads.instanceMatrix.count); dots.count = Math.min(nd, dots.instanceMatrix.count); ribbons.count = nr;
    for (const im of [heads, dots, ribbons]) { im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
    // comets: the shell climbing on its little paper ribbon, wobbling a touch
    for (const bb of show) { const s = t - (bb.t - bb.rise); if (s < 0 || s >= bb.rise) continue; const u = 1 - Math.pow(1 - s / bb.rise, 1.7), u0 = Math.max(0, u - 0.16);
      const yA = 1.2 + (bb.y - 1.2) * u0, yB = 1.2 + (bb.y - 1.2) * u; A.set(bb.x + Math.sin(u0 * 9) * 0.2, yA, bb.z); B.set(bb.x + Math.sin(u * 9) * 0.2, yB, bb.z);
      Z.copy(cam).sub(B).normalize(); V.copy(B).sub(A); const mid = A.clone().add(B).multiplyScalar(0.5); Y.copy(Z).cross(V).normalize().multiplyScalar(0.5);
      if (nr < ribbons.instanceMatrix.count) { M.makeBasis(V.clone(), Y, Z).setPosition(mid); ribbons.setMatrixAt(nr, M); c2.set(bb.cols[0]).lerp(new THREE.Color('#fff4dc'), 0.6).multiplyScalar(1.4); ribbons.setColorAt(nr, c2); nr++; }
      if (nd < dots.instanceMatrix.count) { X.set(0, 1, 0).cross(Z).normalize().multiplyScalar(0.55); Y.copy(Z).cross(X).normalize().multiplyScalar(0.55); M.makeBasis(X, Y, Z).setPosition(B); dots.setMatrixAt(nd, M); c2.set('#fff0d0').multiplyScalar(2.2); dots.setColorAt(nd, c2); nd++; } }
    ribbons.count = nr; dots.count = Math.min(nd, dots.instanceMatrix.count);
    for (const im of [dots, ribbons]) { im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
    // halos: one per burst, a brief glow through vellum
    let nH = 0;
    for (const b of show) { const s = t - b.t; if (s < 0 || s > 1.6 || nH >= halo.instanceMatrix.count) continue; const k = s < 0.05 ? s / 0.05 : Math.exp(-(s - 0.05) / 0.45); const R = b.R * 1.1;
      P.set(b.x, b.y, b.z); Z.copy(cam).sub(P).normalize(); X.set(0, 1, 0).cross(Z).normalize().multiplyScalar(R * 2); Y.copy(Z).cross(X).normalize().multiplyScalar(R * 2);
      M.makeBasis(X, Y, Z).setPosition(P); halo.setMatrixAt(nH, M); c2.set(b.cols[0]).multiplyScalar(k * HALO); halo.setColorAt(nH, c2); nH++; }
    halo.count = nH; halo.instanceMatrix.needsUpdate = true; if (halo.instanceColor) halo.instanceColor.needsUpdate = true;
  }
  return { pose, pos, bright };
}
