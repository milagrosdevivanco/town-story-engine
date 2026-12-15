// Procedural Roblox-style R6 rigs (rounded blocks, as in the approved Amaru reference render). Same joint layout as bounce/core/anim.py bake.
// Native axes: Y up, character faces -Z. Joint names = bake names. 1 stud = 1 unit.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const C = (h) => new THREE.Color(h);
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color: C(color), roughness: 0.62, metalness: 0, ...o });
export function rb(w, h, d, color, r = 0.16, o = {}) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.2, h / 2.2, d / 2.2)), color && color.isMaterial ? color : std(color, o));
  m.castShadow = true; m.receiveShadow = true; return m;
}
const sph = (r, color, sx = 1, sy = 1, sz = 1, o = {}) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), color.isMaterial ? color : std(color, o)); m.scale.set(sx, sy, sz); m.castShadow = true; return m; };
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };

// ---------------------------------------------------------------- faces (canvas decals, drawn per expression)
const EXPR = { // eyes: open|wide|half|closed|arc|void|squint ; brow: -1 angry .. 0 .. +1 worried ; mouth: flat|smile|big|open|o|frown|wail|creep|tender
  amaru_n: { eyes: 'open', brow: -0.5, mouth: 'flat' }, neutral: { eyes: 'open', brow: 0, mouth: 'flat' }, talk: { eyes: 'open', brow: 0, mouth: 'open' },
  worried: { eyes: 'open', brow: 0.8, mouth: 'frown' }, sus: { eyes: 'half', brow: -0.4, mouth: 'flat' },
  terror: { eyes: 'wide', brow: 1, mouth: 'wail' }, scream: { eyes: 'squint', brow: 0.6, mouth: 'wail' },
  shock: { eyes: 'wide', brow: 0.6, mouth: 'o' }, sob: { eyes: 'closed', brow: 0.9, mouth: 'wail', tears: 1 },
  cry: { eyes: 'closed', brow: 0.9, mouth: 'frown', tears: 1 }, sad: { eyes: 'open', brow: 0.9, mouth: 'frown' },
  happy: { eyes: 'arc', brow: 0, mouth: 'big' }, angry: { eyes: 'open', brow: -1, mouth: 'flat' },
  void: { eyes: 'void', brow: 0, mouth: 'flat' }, void_smile: { eyes: 'void', brow: 0, mouth: 'creep' },
  sorrow: { eyes: 'void', brow: 0.9, mouth: 'frown', tears: 1 }, tender: { eyes: 'void', brow: 0.6, mouth: 'tender', tears: 1 },
  threat: { eyes: 'void', brow: -0.5, mouth: 'creep', tears: 1 }, plain_sad: { eyes: 'open', brow: 0.8, mouth: 'frown', tears: 1 },
};
function drawFace(g, e, c, open) {
  const S = 512; g.clearRect(0, 0, S, S); g.fillStyle = c.skin; g.fillRect(0, 0, S, S);
  if (c.freckles) { g.fillStyle = 'rgba(190,100,60,.8)'; for (const [x, y] of [[88, 300], [112, 322], [74, 330], [130, 296], [424, 300], [400, 322], [438, 330], [382, 296], [100, 280], [412, 280]]) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } }
  const ex = [150, 362], ey = 215, br = c.brow || '#2a1a10';
  const eye = (x, side) => {
    g.save(); g.translate(x, ey);
    const o = e.eyes;
    if (o === 'void') { g.fillStyle = '#000'; g.beginPath(); g.ellipse(0, 6, 50, 64, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 16; g.stroke(); }
    else if (o === 'closed' || o === 'squint') { g.strokeStyle = '#1a0d08'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); if (o === 'squint') { g.moveTo(-38, -22 + 0); g.lineTo(side * 34 * -1 * -1 + 0, 6); g.lineTo(-38, 34); g.moveTo(0, 0); } else { g.arc(0, 0, 32, 0.15 * Math.PI, 0.85 * Math.PI); } g.stroke(); }
    else if (o === 'arc') { g.strokeStyle = '#1a0d08'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.arc(0, 20, 34, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); }
    else {
      const wide = o === 'wide', rx = wide ? 50 : 36, ry = wide ? 62 : 46;
      if (wide) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.fill(); g.strokeStyle = '#2a1510'; g.lineWidth = 5; g.stroke(); }
      g.fillStyle = '#0b0b0f'; g.beginPath(); g.ellipse(0, wide ? 0 : 2, wide ? 18 : rx, wide ? 22 : ry, 0, 0, 7); g.fill();
      if (!wide) { g.fillStyle = '#fff'; g.beginPath(); g.arc(-11, -16, 11, 0, 7); g.fill(); g.beginPath(); g.arc(12, 18, 6, 0, 7); g.fill(); }
      if (o === 'half') { g.fillStyle = c.skin; g.fillRect(-60, -64, 120, 62); g.strokeStyle = '#1a0d08'; g.lineWidth = 9; g.beginPath(); g.moveTo(-40, -2); g.lineTo(40, -2); g.stroke(); }
    }
    g.restore();
    // brows
    g.save(); g.translate(x, ey - 82); g.strokeStyle = br; g.lineWidth = 15; g.lineCap = 'round';
    const k = e.brow, tilt = -k * 22 * side * -1; g.beginPath(); g.moveTo(-36, tilt * -1 + (k > 0 ? 0 : 0)); g.lineTo(36, tilt); g.stroke(); g.restore();
  };
  ex.forEach((x, i) => eye(x, i ? 1 : -1));
  if (e.tears) { g.fillStyle = 'rgba(150,200,255,.85)'; for (const x of ex) { g.beginPath(); g.moveTo(x - 10, 290); g.quadraticCurveTo(x - 24, 380, x, 420); g.quadraticCurveTo(x + 24, 380, x + 10, 290); g.fill(); } }
  // mouth
  g.save(); g.translate(256, 372); g.strokeStyle = '#2a1510'; g.lineWidth = 12; g.lineCap = 'round'; g.fillStyle = '#3a0d14';
  const m = e.mouth, op = open == null ? 0 : open;
  const mouthOpen = (w, h) => { g.beginPath(); g.ellipse(0, h * 0.3, w, h, 0, 0, 7); g.fill(); g.fillStyle = '#e7788a'; g.beginPath(); g.ellipse(0, h * 0.75, w * 0.55, h * 0.4, 0, 0, 7); g.fill(); g.fillStyle = '#3a0d14'; };
  if (op > 0.05) mouthOpen(34 + op * 16, 10 + op * 44);
  else if (m === 'flat') { g.beginPath(); g.moveTo(-34, 4); g.lineTo(34, 4); g.stroke(); }
  else if (m === 'smile') { g.beginPath(); g.arc(0, -10, 44, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
  else if (m === 'big') { g.beginPath(); g.arc(0, -22, 62, 0.08 * Math.PI, 0.92 * Math.PI); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.stroke(); }
  else if (m === 'open') mouthOpen(40, 34);
  else if (m === 'o') mouthOpen(26, 36);
  else if (m === 'wail') mouthOpen(58, 64);
  else if (m === 'frown') { g.beginPath(); g.arc(0, 48, 40, 1.2 * Math.PI, 1.8 * Math.PI); g.stroke(); }
  else if (m === 'creep') { g.lineWidth = 9; g.beginPath(); g.arc(0, -40, 76, 0.1 * Math.PI, 0.9 * Math.PI); g.stroke(); }
  else if (m === 'tender') { g.beginPath(); g.arc(0, -16, 46, 0.18 * Math.PI, 0.82 * Math.PI); g.stroke(); }
  if (c.teeth && op <= 0.05 && (m === 'flat' || m === 'smile' || m === 'tender' || m === 'frown')) { g.fillStyle = '#fff'; g.strokeStyle = '#2a1510'; g.lineWidth = 5; for (const x of [-15, 15]) { g.beginPath(); g.roundRect(x - 13, 4, 26, 32, 5); g.fill(); g.stroke(); } }
  if (c.mustache) { g.fillStyle = '#2b1a12'; g.beginPath(); g.ellipse(-30, -34, 40, 14, 0.18, 0, 7); g.ellipse(30, -34, 40, 14, -0.18, 0, 7); g.fill(); }
  g.restore();
}

// ---------------------------------------------------------------- spec table
const AMARU = { skin: '#f8d6a4', shirt: '#f28a22', pants: '#7b3fd0', shoes: 'stripes', hair: 'none', head: 'amaru', face: { freckles: 1, teeth: 1, expr: 'angry' }, scale: 1 };
export const CAST = {
  amaru: AMARU,
  mateo: { skin: '#c68a5a', shirt: '#f0ead8', pants: '#6a4a32', shoes: '#3a2a20', hair: 'messy', hairColor: '#2a1a12', scale: 0.82, extra: 'mateo' },
  llorona: { skin: '#c9d3da', shirt: '#b9c2cf', pants: '#b9c2cf', shoes: '#9aa6b4', hair: 'long', hairColor: '#06060a', extra: 'llorona', scale: 1.06 },
  llorona_viva: { skin: '#e2b48c', shirt: '#f4f4f2', pants: '#f4f4f2', shoes: '#cfd8e0', hair: 'long', hairColor: '#0b0a0d', extra: 'llorona', live: 1, scale: 1.06 },
  carmen: { skin: '#d9a073', shirt: '#d9547a', pants: '#3b3f6a', shoes: '#3a2a20', hair: 'braid', hairColor: '#1a1210', extra: 'apron' },
  nina: { skin: '#d9a073', shirt: '#f1e6f7', pants: '#f1e6f7', shoes: '#e8b0c0', hair: 'pigtails', hairColor: '#1a1210', scale: 0.78 },
  vecino: { skin: '#b97d52', shirt: '#e8dcc0', pants: '#4a3b2c', shoes: '#3a2a20', hair: 'none', extra: 'sombrero', face: { mustache: 1 } },
  madre1: { skin: '#d49a6e', shirt: '#2f9aa0', pants: '#5a3a5a', shoes: '#3a2a20', hair: 'braid', hairColor: '#150f0c', extra: 'rebozo:#c0392b' },
  madre2: { skin: '#b97d52', shirt: '#d9a93a', pants: '#3b3f6a', shoes: '#3a2a20', hair: 'braid', hairColor: '#1a1210', extra: 'rebozo:#2e6fb5' },
  madre3: { skin: '#e0ac86', shirt: '#9b59b6', pants: '#3a3a3a', shoes: '#3a2a20', hair: 'long', hairColor: '#2a1a12', extra: 'rebozo:#e67e22' },
  nino1: { skin: '#c68a5a', shirt: '#e74c3c', pants: '#3b5a8a', shoes: '#3a2a20', hair: 'messy', hairColor: '#1a1210', scale: 0.72 },
  nino2: { skin: '#d9a073', shirt: '#3aa66a', pants: '#6a5a3a', shoes: '#3a2a20', hair: 'messy', hairColor: '#2a1a12', scale: 0.7 },
  nino3: { skin: '#b97d52', shirt: '#f1c40f', pants: '#4a4a6a', shoes: '#3a2a20', hair: 'pigtails', hairColor: '#1a1210', scale: 0.68 },
  ahog1: { skin: '#aebcc4', shirt: '#6b7c88', pants: '#4a5864', shoes: '#33404a', hair: 'wet', hairColor: '#0c1014', scale: 0.78, void: 1 },
  ahog2: { skin: '#b4c2ca', shirt: '#7a6f8a', pants: '#434a5c', shoes: '#33404a', hair: 'wet', hairColor: '#0c1014', scale: 0.72, void: 1 },
  ahog3: { skin: '#a8b8c0', shirt: '#6a8a7c', pants: '#46525c', shoes: '#33404a', hair: 'wetlong', hairColor: '#0a0e12', scale: 0.74, void: 1 },
  ahog4: { skin: '#b0bec6', shirt: '#8a7a6a', pants: '#3e4a56', shoes: '#33404a', hair: 'wet', hairColor: '#0c1014', scale: 0.68, void: 1 },
};
export const hasFaceTalk = new Set(['amaru']);

// ---------------------------------------------------------------- hair / extras
function hair(kind, col, head) {
  const g = new THREE.Group(), m = std(col, { roughness: kind.startsWith('wet') ? 0.25 : 0.55 });
  const cap = rb(1.82, 0.5, 1.7, m, 0.22); at(cap, 0, 1.5, 0.04); g.add(cap);
  if (kind === 'messy') { for (const [x, z, s] of [[-0.6, -0.5, 0.4], [0.5, -0.6, 0.45], [0, -0.7, 0.4], [0.7, 0.2, 0.4]]) g.add(at(rb(s, 0.35, s, m, 0.12), x, 1.8, z)); g.add(at(rb(1.8, 1.0, 0.4, m, 0.15), 0, 0.5, 0.78)); }
  if (kind === 'braid' || kind === 'pigtails') {
    g.add(at(rb(1.8, 1.0, 0.45, m, 0.15), 0, 0.5, 0.78));
    if (kind === 'braid') { for (let i = 0; i < 5; i++) g.add(at(rb(0.42 - i * 0.03, 0.55, 0.42, m, 0.15), 0.35, 0.1 - i * 0.5, 1.0)); }
    else for (const s of [-1, 1]) { g.add(at(rb(0.5, 1.4, 0.5, m, 0.22), s * 1.0, 0.2, 0.2)); g.add(at(rb(0.24, 0.22, 0.24, '#e0507a', 0.08), s * 1.0, 0.95, 0.2)); }
  }
  if (kind === 'long' || kind === 'wetlong') {
    g.add(at(rb(1.95, 4.3, 0.45, m, 0.16), 0, -1.2, 0.85));
    for (const s of [-1, 1]) g.add(at(rb(0.5, 3.4, 0.55, m, 0.18), s * 0.98, -0.9, -0.1));
    g.add(at(rb(1.9, 0.6, 1.75, m, 0.22), 0, 1.45, 0.06));
    g.add(at(rb(1.7, 0.32, 0.3, m, 0.12), 0, 1.38, -0.76));  // fringe framing the face
  }
  if (kind === 'wet') { g.add(at(rb(1.8, 0.9, 0.4, m, 0.15), 0, 0.5, 0.78)); g.add(at(rb(1.7, 0.3, 0.3, m, 0.1), 0, 1.38, -0.76)); }
  return g;
}

// ---------------------------------------------------------------- Canchita (cuy) -- animated in code, no speech
export function makeCuy() {
  const g = new THREE.Group(), br = std('#8a5a2e', { roughness: 0.85 }), cream = std('#f3e3c4', { roughness: 0.8 }), pink = std('#f0a0b0');
  const body = sph(0.62, br, 1, 0.82, 1.15); g.add(at(body, 0, 0.5, 0.05));
  const head = new THREE.Group(); at(head, 0, 0.82, -0.45); g.add(head);
  head.add(sph(0.52, br, 1.05, 0.95, 1));
  head.add(at(sph(0.3, cream, 1.05, 0.9, 0.8), 0, -0.1, -0.42));
  head.add(at(sph(0.1, pink, 1, 0.8, 0.8), 0, -0.05, -0.68));
  const eyes = [];
  for (const s of [-1, 1]) {
    const eg = new THREE.Group(); at(eg, s * 0.22, 0.15, -0.44);
    eg.add(sph(0.13, std('#05050a', { roughness: 0.1 }))); eg.add(at(sph(0.04, '#fff', 1, 1, 1, { emissive: '#ffffff', emissiveIntensity: 0.6 }), -0.04, 0.05, -0.1));
    head.add(eg); eyes.push(eg);
    head.add(at(sph(0.17, pink, 1, 1.2, 0.35), s * 0.36, 0.5, -0.1)); // ears
    head.add(at(sph(0.2, br, 1, 1.1, 0.4), s * 0.36, 0.5, 0.0));
  }
  for (const s of [-1, 1]) head.add(at(rb(0.07, 0.1, 0.03, '#fff', 0.02), s * 0.05, -0.2, -0.7)); // buck teeth
  const hat = new THREE.Group(); at(hat, 0, 0.5, -0.05); hat.rotation.x = -0.15;
  [['#d62828', 0.34, 0.16], ['#fcbf49', 0.3, 0.16], ['#1d4ed8', 0.25, 0.14], ['#f8f8f8', 0.18, 0.12]].forEach(([c, r, h], i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r, h, 16), std(c)); at(m, 0, i * 0.14 + 0.07, 0); hat.add(m); });
  head.add(hat);
  const feet = []; for (const [x, z] of [[-0.3, -0.35], [0.3, -0.35], [-0.32, 0.45], [0.32, 0.45]]) { const f = sph(0.15, br, 1, 0.7, 1.2); at(f, x, 0.1, z); g.add(f); feet.push(f); }
  g.userData = { head, eyes, body, ears: null }; g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.scale.setScalar(0.95); return g;
}
export function animCuy(cuy, state, t) {
  const u = cuy.userData, h = u.head; let sh = 0, tilt = 0, eye = 1, nod = 0, sq = 1;
  if (state === 'idle') { nod = Math.sin(t * 2.2) * 0.05; tilt = Math.sin(t * 1.3) * 0.06; }
  if (state === 'curious') { tilt = 0.35 + Math.sin(t * 3) * 0.04; nod = -0.1; eye = 1.15; }
  if (state === 'tremble') { sh = 0.02; eye = 1.25; nod = 0.1; }
  if (state === 'terror') { sh = 0.05; eye = 1.5; nod = 0.15; sq = 0.9; }
  if (state === 'hide') { sh = 0.04; eye = 1.3; sq = 0.72; nod = 0.4; }
  const s1 = Math.sin(t * 60), s2 = Math.cos(t * 53);
  cuy.position.x = s1 * sh; cuy.position.z = s2 * sh * 0.6;
  u.body.scale.set(1 + (1 - sq) * 0.6, 0.82 * sq, 1.15 + (1 - sq) * 0.5);
  h.rotation.z = tilt + s2 * sh * 2; h.rotation.x = nod; for (const e of u.eyes) e.scale.setScalar(eye);
}

function shoes(spec, parent, side) {
  if (spec.shoes === 'stripes') { ['#1d6ff2', '#ffd21f', '#e53935', '#ffffff'].forEach((c, i) => parent.add(at(rb(1.06, 0.13, 1.28, c, 0.05), 0, -2.64 - i * 0.13 + 0.2 - 0.02, -0.12))); parent.add(at(rb(1.06, 0.1, 1.28, '#fff', 0.05), 0, -3.04, -0.12)); }
  else parent.add(at(rb(1.06, 0.42, 1.25, spec.shoes, 0.12), 0, -2.8, -0.12));
}

// ---------------------------------------------------------------- build
export function makeRig(name, avatar) {
  const spec = CAST[avatar] || CAST.mateo;
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); body.scale.setScalar(spec.scale || 1);
  const J = {}, shirt = std(spec.shirt, { roughness: 0.78 }), skin = std(spec.skin, { roughness: spec.void ? 0.35 : 0.6 }), pants = std(spec.pants, { roughness: 0.8 });
  const tj = new THREE.Group(); tj.position.y = 3; body.add(tj); J['Torso'] = tj;
  tj.add(rb(2.0, 2.0, 1.0, shirt, 0.2));
  const mk = (n, x, y, z, parent) => { const j = new THREE.Group(); j.position.set(x, y, z); parent.add(j); J[n] = j; return j; };
  const hj = mk('Head', 0, 1, 0, tj), la = mk('Left Arm', -1, 0.5, 0, tj), ra = mk('Right Arm', 1, 0.5, 0, tj), ll = mk('Left Leg', -0.5, -1, 0, tj), rl = mk('Right Leg', 0.5, -1, 0, tj);
  for (const [j, s] of [[la, -1], [ra, 1]]) { j.add(at(rb(1.0, 1.5, 1.0, shirt, 0.2), 0, -0.75, 0)); j.add(at(rb(0.96, 0.62, 0.96, skin, 0.2), 0, -1.69, 0)); }
  for (const [j, s] of [[ll, -1], [rl, 1]]) { j.add(at(rb(0.98, 1.62, 1.0, pants, 0.2), 0, -0.81, 0)); if (spec.shoes === 'stripes') { ['#1d6ff2', '#ffd21f', '#e53935', '#ffffff'].forEach((c, i) => j.add(at(rb(1.06, 0.13, 1.26, c, 0.05), 0, -1.7 - i * 0.13, -0.1))); j.add(at(rb(0.98, 0.4, 1.0, pants, 0.15), 0, -1.55, 0)); j.add(at(rb(1.1, 0.12, 1.3, '#fff', 0.05), 0, -2.2, -0.1)); } else j.add(at(rb(1.04, 0.42, 1.24, spec.shoes, 0.14), 0, -1.8, -0.12)); }
  // head
  const headBox = rb(1.7, 1.55, 1.55, skin, 0.32); at(headBox, 0, 0.82, 0); hj.add(headBox);
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const g2 = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const fm = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 }); const face = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 1.3), fm); at(face, 0, 0.8, -0.785); face.rotation.y = Math.PI; hj.add(face);
  fm.map.flipY = true;
  const fc = { skin: spec.skin, brow: spec.hairColor || '#2a1a10', ...(spec.face || {}) }; if (spec.void) fc.skin = spec.skin;
  const cache = {};
  function setFace(expr, open) {
    if (spec.head === 'amaru' && expr === 'neutral') expr = 'amaru_n';
    const q = Math.round((open || 0) * 4) / 4, key = expr + '|' + q; if (cache.key === key) return; cache.key = key;
    const e = EXPR[expr] || EXPR.neutral; drawFace(g2, spec.void ? { ...e, eyes: 'void' } : e, fc, q > 0 ? q : null); tex.needsUpdate = true;
  }
  const nb = new THREE.Group(); hj.add(nb);
  if (spec.hair && spec.hair !== 'none') hj.add(hair(spec.hair, spec.hairColor, hj));
  const ex = { cuy: null, update: null };
  if (spec.head === 'amaru') {   // chullo (rings), ear flaps + beads, goggles, Canchita
    const ring = ['#ffd21f', '#e53935', '#1d4ed8', '#f4f1ea', '#ffd21f', '#e53935', '#1d4ed8', '#f4f1ea', '#ffd21f'];
    ring.forEach((c, i) => { const r0 = 0.98 - i * 0.075, m = new THREE.Mesh(new THREE.CylinderGeometry(r0 - 0.06, r0, 0.2, 24), std(c, { roughness: 0.95 })); at(m, 0, 1.45 + i * 0.17, 0); m.castShadow = true; hj.add(m); });
    hj.add(at(sph(0.22, '#e53935', 1, 1, 1, { roughness: 0.95 }), 0, 3.0, 0));
    for (const s of [-1, 1]) { ['#e53935', '#ffd21f', '#1d4ed8', '#f4f1ea', '#ffd21f', '#1d4ed8'].forEach((c, i) => hj.add(at(rb(0.34, 0.3, 0.46, c, 0.1, { roughness: 0.95 }), s * 0.95, 1.0 - i * 0.28, 0.0))); }
    hj.add(at(rb(1.62, 0.2, 1.62, '#ffd21f', 0.08, { roughness: 0.95 }), 0, 1.42, 0));
    hj.add(at(rb(1.74, 0.2, 1.6, '#e53935', 0.08, { roughness: 0.95 }), 0, 1.58, 0.0));
    for (const s of [-1, 1]) { const gr = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.1, 12, 28), std('#ff8c12', { roughness: 0.4 })); at(gr, s * 0.5, 1.78, -0.93); gr.castShadow = true; hj.add(gr);
      const ls = new THREE.Mesh(new THREE.CircleGeometry(0.4, 24), new THREE.MeshStandardMaterial({ color: '#3fd8f0', roughness: 0.1, emissive: '#1a90b0', emissiveIntensity: 0.4 })); at(ls, s * 0.5, 1.78, -0.94); ls.rotation.y = Math.PI; hj.add(ls); }
    tj.add(at(rb(2.02, 0.35, 1.04, '#f28a22', 0.15), 0, 0.92, 0)); // hood ring
    for (const s of [-1, 1]) tj.add(at(rb(0.18, 1.7, 0.06, '#fff', 0.04), s * 0.4, 0.15, -0.52));
    tj.add(at(rb(1.3, 0.7, 0.1, '#ffa040', 0.08), 0, -0.55, -0.52));
    for (const s of [-1, 1]) { tj.add(at(rb(0.26, 2.04, 1.06, '#6a4228', 0.06), s * 0.62, 0, 0)); tj.add(at(rb(0.36, 0.2, 0.08, '#fff', 0.03), s * 0.62, -0.5, -0.54)); }
    const cuy = makeCuy(); at(cuy, 0, 3.0, 0); hj.add(cuy); ex.cuy = cuy;
  }
  const exs = (spec.extra || '').split(':');
  if (exs[0] === 'sombrero') { const brim = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.1, 28), std('#d8b66a', { roughness: 0.9 })); at(brim, 0, 1.52, 0); hj.add(brim); hj.add(at(rb(1.3, 0.55, 1.3, '#d8b66a', 0.3), 0, 1.8, 0)); tj.add(at(rb(2.3, 1.3, 1.3, '#b0482e', 0.25), 0, 0.2, 0)); }
  if (exs[0] === 'rebozo') { tj.add(at(rb(2.1, 0.9, 1.1, exs[1], 0.25), 0, 0.5, 0)); }
  if (exs[0] === 'apron') tj.add(at(rb(1.5, 1.3, 0.08, '#f5efe2', 0.05), 0, -0.4, -0.52));
  if (exs[0] === 'mateo') tj.add(at(rb(2.02, 0.28, 1.02, '#c0392b', 0.1), 0, 0.2, 0));
  let skirt = null, hairG = null;
  if (exs[0] === 'llorona') {
    const pts = []; for (let i = 0; i <= 12; i++) { const v = i / 12; pts.push(new THREE.Vector2(1.08 + Math.pow(v, 1.4) * 1.5, -0.95 - v * 2.35)); }
    skirt = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), new THREE.MeshStandardMaterial({ color: '#c9d1dd', roughness: 0.85, side: THREE.DoubleSide, emissive: spec.live ? '#14141a' : '#1a2638', emissiveIntensity: 0.2 }));
    skirt.rotation.y = 0; skirt.castShadow = true; tj.add(skirt);
    for (const j of [ll, rl]) j.visible = false;
    ex.skirt = skirt; ex.llorona = true;
    if (!spec.live) { const gl = new THREE.PointLight('#9fc4ff', 2.0, 8, 1.8); gl.position.set(0, 0.5, -1.2); tj.add(gl); }
  }
  ex.update = (t) => {
    if (ex.skirt) { const p = ex.skirt.geometry.attributes.position, o = ex.skirt._o || (ex.skirt._o = p.array.slice()); for (let i = 0; i < p.count; i++) { const y = o[i * 3 + 1], k = Math.max(0, (-0.95 - y) / 2.35); p.array[i * 3] = o[i * 3] * (1 + Math.sin(t * 2 + o[i * 3 + 2] * 3 + y) * 0.06 * k); p.array[i * 3 + 2] = o[i * 3 + 2] * (1 + Math.cos(t * 1.7 + o[i * 3] * 3 - y) * 0.06 * k); } p.needsUpdate = true; }
  };
  setFace(fc.expr || 'neutral');
  return { root, body, J, setFace, spec, ex, name };
}

// ---------------------------------------------------------------- bake pose -> joints (Blender euler order & axes -> Three)
const _e = new THREE.Euler(), _q = new THREE.Quaternion();
export function applyPose(rig, st, jorder) {
  for (const [p, e] of Object.entries(st.joints)) {
    const j = rig.J[p]; if (!j) continue;
    _e.set(e[0], e[1], e[2], (jorder[p] || 'XYZ').split('').reverse().join(''));
    _q.setFromEuler(_e); j.quaternion.set(_q.x, _q.z, -_q.y, _q.w);
  }
}
