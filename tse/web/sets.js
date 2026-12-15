// World for EXPEDIENTE 002: Mexican village street (along Y), church, 2-storey window house, river with toys. Built in BLENDER axes (x, y, z-up) inside group W
// (W is rotated so Blender -> Three: (x,y,z) -> (x,z,-y)). Geometry helper: cylinders/cones are rotated so their axis is Z.
import * as THREE from 'three';
import { rb } from './rig.js';

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function canvasTex(size, draw, rep = [1, 1], srgb = true) {
  const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
}
const noise = (g, S, n, a, light = 255, dark = 0, r0 = 1, r1 = 6) => { const R = rng(7); for (let i = 0; i < n; i++) { const v = R() > 0.5 ? light : dark; g.fillStyle = `rgba(${v},${v},${v},${a * R()})`; g.beginPath(); g.arc(R() * S, R() * S, r0 + R() * r1, 0, 7); g.fill(); } };
const T = {
  cobble: () => canvasTex(512, (g, S) => { g.fillStyle = '#4a4540'; g.fillRect(0, 0, S, S); const R = rng(3); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const px = x * 64 + (y % 2) * 32 + (R() - .5) * 6, py = y * 64 + (R() - .5) * 6, v = 70 + R() * 55; g.fillStyle = `rgb(${v + 12},${v + 4},${v - 6})`; g.beginPath(); g.roundRect(px + 3, py + 3, 56, 56, 16); g.fill(); } noise(g, S, 300, .25); }, [34, 90]),
  stucco: () => canvasTex(256, (g, S) => { g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, S, S); noise(g, S, 500, .18, 255, 110, 1, 9); }, [2, 2]),
  roof: () => canvasTex(256, (g, S) => { g.fillStyle = '#b0623a'; g.fillRect(0, 0, S, S); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? 'rgba(0,0,0,.18)' : 'rgba(255,170,110,.15)'; g.fillRect(i * 32, 0, 14, S); } noise(g, S, 200, .2, 255, 60); }, [4, 2]),
  dirt: () => canvasTex(256, (g, S) => { g.fillStyle = '#3a3a28'; g.fillRect(0, 0, S, S); noise(g, S, 700, .3, 130, 10, 1, 4); }, [30, 12]),
  mist: () => canvasTex(256, (g, S) => { const R = rng(5); for (let i = 0; i < 40; i++) { const x = R() * S, y = R() * S, r = 30 + R() * 60, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.25)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, S, S); } }, [1, 1]),
  glow: () => canvasTex(128, (g, S) => { const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.2, 'rgba(200,220,255,.5)'); gr.addColorStop(1, 'rgba(120,160,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, S, S); }),
  streak: () => canvasTex(128, (g, S) => { const gr = g.createLinearGradient(0, 0, S, 0); gr.addColorStop(0, 'rgba(180,210,255,0)'); gr.addColorStop(.5, 'rgba(200,225,255,.9)'); gr.addColorStop(1, 'rgba(180,210,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, S, S); }),
};
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...o });
const box = (w, d, h, m, x, y, z, parent) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, d, h), m.isMaterial ? m : mat(m)); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
const cylZ = (r1, r2, h, m, x, y, z, parent, seg = 16) => { const g = new THREE.CylinderGeometry(r1, r2, h, seg); g.rotateX(Math.PI / 2); const o = new THREE.Mesh(g, m.isMaterial ? m : mat(m)); o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o; };
const PAL = [['#d0683a', '#8a3a22'], ['#e3b04a', '#6a3a22'], ['#d9788b', '#7a2a3a'], ['#4fa8a8', '#8a3a22'], ['#efe2c0', '#a8482e'], ['#b8452c', '#5a3a2a'], ['#7fb069', '#8a3a22'], ['#e8c07a', '#8a3a22']];

export function buildWorld(scene) {
  const W = new THREE.Group(); W.rotation.x = -Math.PI / 2; scene.add(W);
  const world = { W, lamps: [], shutters: [], doors: [], flags: null, mist: [], toys: [], ripples: [], sway: [] };
  const R = rng(11), stuccoTex = T.stucco(), roofTex = T.roof();
  const stuccoMat = (c) => new THREE.MeshStandardMaterial({ color: c, map: stuccoTex, roughness: 0.95 });
  const glowMat = new THREE.MeshStandardMaterial({ color: '#ffcc80', emissive: '#ff9a3c', emissiveIntensity: 2.2, roughness: 0.6 });
  const darkWin = new THREE.MeshStandardMaterial({ color: '#0b1018', roughness: 0.2, metalness: 0.3 });
  const wood = mat('#4a2e1c', { roughness: 0.8 });

  // ---------------- ground
  const cob = T.cobble(); const ground = new THREE.Mesh(new THREE.PlaneGeometry(68, 200), new THREE.MeshStandardMaterial({ map: cob, roughness: 0.95, color: '#a09890' }));
  ground.position.set(0, -30, 0); ground.receiveShadow = true; W.add(ground);
  const sideL = new THREE.Mesh(new THREE.PlaneGeometry(400, 200), new THREE.MeshStandardMaterial({ color: '#2b2a22', map: T.dirt(), roughness: 1 })); sideL.position.set(0, -30, -0.05); sideL.receiveShadow = true; W.add(sideL);
  for (const s of [-1, 1]) box(1.6, 200, 0.35, mat('#6a6458'), s * 6.9, -30, 0.17, W);   // curbs/sidewalk edge

  // ---------------- houses
  function house(side, y, w, d, floors, ci, opt = {}) {
    const [col, roofc] = PAL[ci % PAL.length], g = new THREE.Group(); g.position.set(side * 8.0, y, 0); if (side > 0) g.rotation.z = Math.PI; W.add(g);
    const h = 7 * floors, sm = stuccoMat(col);
    box(d, w, h, sm, -d / 2, 0, h / 2, g); box(d + 0.12, w + 0.12, 1.3, stuccoMat('#7a4a32'), -d / 2, 0, 0.65, g);
    const roof = new THREE.Mesh((() => { const c = new THREE.ConeGeometry(1, 1, 4); c.rotateX(Math.PI / 2); c.rotateZ(Math.PI / 4); return c; })(), new THREE.MeshStandardMaterial({ map: roofTex, color: roofc, roughness: 0.8 }));
    roof.scale.set(d * 0.78, w * 0.78, 2.6); roof.position.set(-d / 2, 0, h + 1.3); roof.castShadow = true; g.add(roof);
    box(d + 0.6, 0.5, 0.8, stuccoMat(col), -d / 2, w / 2 + 0.05, h + 0.2, g); box(d + 0.6, 0.5, 0.8, stuccoMat(col), -d / 2, -w / 2 - 0.05, h + 0.2, g);
    // door
    const dy = opt.doorY ?? 0, door = new THREE.Group(); door.position.set(0.05, dy - 1.2, 0); g.add(door);
    box(0.25, 2.5, 4.6, wood, 0, 0, 2.3, g).position.y = dy; const dp = new THREE.Group(); dp.position.set(0.15, dy - 1.1, 0); g.add(dp); box(0.18, 2.2, 4.2, mat('#6a3f22'), 0, 1.1, 2.1, dp);
    if (opt.door) { box(0.3, 2.0, 3.9, glowMat, -0.4, dy, 2.05, g); world.doors.push({ pivot: dp, id: opt.door, open: 0 }); } else box(0.3, 2.0, 3.9, darkWin, -0.2, dy, 2.05, g);
    // windows
    const slots = []; for (let f = 0; f < floors; f++) for (const yy of [-w * 0.3, w * 0.3]) if (!(f === 0 && Math.abs(yy - dy) < 2.6)) slots.push([yy, f * 7 + 4.6]);
    slots.forEach(([yy, zz], i) => {
      const lit = R() > 0.4 || opt.lit; box(0.3, 2.5, 3.0, wood, 0, yy, zz, g); box(0.2, 2.0, 2.5, lit ? glowMat : darkWin, 0.12, yy, zz, g);
      box(0.12, 2.0, 0.12, wood, 0.2, yy, zz, g); box(0.12, 0.12, 2.5, wood, 0.2, yy, zz, g); box(0.45, 2.8, 0.25, mat('#6a5040'), 0.2, yy, zz - 1.45, g);
      if (opt.shutters && opt.shutters.includes(i)) for (const sdy of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(0.3, yy + sdy * 1.15, zz); g.add(piv); box(0.1, 1.15 * sdy, 3.1, mat(PAL[(ci + 3) % PAL.length][0]), 0, 0.575 * sdy, 0, piv).castShadow = true; world.shutters.push({ pivot: piv, side: sdy, open: 1, id: opt.shutters.id + '_' + i, y: yy, parent: g }); piv.rotation.z = -sdy * 1.9; }
    });
    if (floors > 1 && !opt.noBalcony) { const bz = 7; box(1.8, w * 0.62, 0.3, mat('#2a2a2e'), 0.9, 0, bz, g); for (let k = -4; k <= 4; k++) box(0.08, 0.08, 1.3, mat('#222'), 1.7, k * w * 0.072, bz + 0.7, g); box(0.1, w * 0.62, 0.1, mat('#222'), 1.7, 0, bz + 1.3, g); }
    // planters
    for (const py of [dy + 2.0, dy - 2.0]) { cylZ(0.5, 0.4, 0.7, mat('#a8482e'), 0.9, py, 0.35, g); for (let k = 0; k < 6; k++) { const a = k * 1.05, c = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.1, 5), mat('#2f6a4a')); c.position.set(0.9 + Math.cos(a) * 0.3, py + Math.sin(a) * 0.3, 1.2); c.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); g.add(c); } }
    return g;
  }
  // deterministic layout (Python scene relies on it): left x=-8 front, right x=+8 front. door ids 'L<y>'/'R<y>', shutters '<id>_<k>'
  const LY = [40, 28.5, 17, 5.5, -20, -31.5, -43, -54.5, -66, -77.5], RY = [38, 26, 14, 2, -10, -22, -34, -46, -58, -70];
  LY.forEach((y, k) => { const id = 'L' + y; house(-1, y, 10.5, 9 + (k % 3), k % 4 === 1 ? 2 : 1, k, { door: id, shutters: Object.assign([0, 1], { id }) }); });
  RY.forEach((y, k) => { const id = 'R' + y; house(1, y, 10.5, 9 + ((k + 1) % 3), k % 3 === 0 ? 2 : 1, k + 3, { door: id, shutters: Object.assign([0, 1], { id }) }); });

  // ---------------- window house (2 storeys, opening z 10.3..15.8 at y -9.8..-6.2, no balcony/stairs): x -8..-18, y -14..-2
  { const g = new THREE.Group(); W.add(g); const sm = stuccoMat('#e8c07a'), cx = -8, wy = -8, inner = mat('#e3d3b0', { emissive: '#7a4a1a', emissiveIntensity: 0.22 });
    box(0.9, 12, 10.3, sm, cx - 0.45, wy, 5.15, g); box(0.9, 12, 1.3, stuccoMat('#7a4a32'), cx - 0.45, wy, 0.65, g);
    box(0.9, 4.2, 5.5, sm, cx - 0.45, -11.9, 13.05, g); box(0.9, 4.2, 5.5, sm, cx - 0.45, -4.1, 13.05, g); box(0.9, 12, 1.4, sm, cx - 0.45, wy, 16.5, g);
    box(11, 12.4, 0.6, mat('#a8482e'), -12.5, wy, 17.5, g);
    box(10, 12, 0.3, mat('#6a4a30'), -13, wy, 10.0, g); box(10, 12, 0.3, mat('#d8c9a8'), -13, wy, 17.1, g);
    box(0.3, 12, 7.2, inner, -17.9, wy, 13.6, g); box(10, 0.3, 7.2, inner, -13, -13.9, 13.6, g); box(10, 0.3, 7.2, inner, -13, -2.1, 13.6, g);
    box(0.5, 3.8, 0.35, mat('#d8c9a8'), cx + 0.2, wy, 10.35, g);
    for (const s of [-1, 1]) box(0.3, 0.3, 5.6, wood, cx + 0.05, wy + s * 1.95, 13.05, g);
    box(0.3, 4.2, 0.3, wood, cx + 0.05, wy, 15.9, g);
    box(2.6, 3.0, 0.8, mat('#b04a4a'), -15, -11.5, 10.55, g); box(1.2, 0.8, 1.6, mat('#e8dcc0'), -15, -11.5, 11.15, g);
    const L = new THREE.PointLight('#ffb060', 22, 16, 1.5); L.position.set(-13, wy, 15.5); g.add(L); world.windowLight = L;
    box(12, 12, 0.3, mat('#6a5040'), -13, wy, 0.1, g); }
  // ---------------- lamps (emissive; 4 point lights from a pool follow the camera)
  const lampPos = []; for (let y = 40; y > -76; y -= 17) for (const s of [-1, 1]) lampPos.push([s * 6.6, y + (s > 0 ? 8 : 0)]);
  for (const [x, y] of lampPos) { box(0.28, 0.28, 6, mat('#2a2a2e'), x, y, 3, W); box(1.1, 0.14, 0.14, mat('#2a2a2e'), x - Math.sign(x) * 0.5, y, 5.9, W); box(0.8, 0.8, 1.1, glowMat, x - Math.sign(x) * 1.0, y, 5.5, W); cylZ(0.55, 0.1, 0.5, mat('#2a2a2e'), x - Math.sign(x) * 1.0, y, 6.3, W, 4); world.lamps.push(new THREE.Vector3(x - Math.sign(x) * 1.0, y, 5.2)); }
  world.pool = []; for (let k = 0; k < 4; k++) { const l = new THREE.PointLight('#ff9a3c', 90, 30, 1.5); l.castShadow = false; W.add(l); world.pool.push(l); }

  // ---------------- papel picado
  { const cols = ['#e84a8a', '#ffd21f', '#2ec4b6', '#ff7a1a', '#7b4fe0', '#4ade80'], n = 5 * 30, geo = new THREE.PlaneGeometry(0.9, 0.75); geo.rotateX(Math.PI / 2);
    const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.7, emissive: '#331a10', emissiveIntensity: 0.5 }), n); const m4 = new THREE.Matrix4(); world.flagData = [];
    let k = 0; for (const y of [30, 12, -6, -24, -42]) { const line = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 15.4, 4).rotateZ(Math.PI / 2), mat('#222')); line.position.set(0, y, 11); W.add(line);
      for (let q = 0; q < 30; q++) { const x = -7.2 + q * 0.5; world.flagData.push([x, y, 11 - 0.4, q + y]); im.setColorAt(k, new THREE.Color(cols[(q + k) % cols.length])); k++; } }
    world.flags = im; W.add(im); }
  // ---------------- church at the end of the street
  { const g = new THREE.Group(); g.position.set(0, -94, 0); W.add(g); const sm = stuccoMat('#efe6d0');
    box(26, 18, 18, sm, 0, 0, 9, g); for (const s of [-1, 1]) { box(7, 7, 32, sm, s * 10, 4, 16, g); const c = new THREE.Mesh(new THREE.ConeGeometry(5, 8, 4).rotateX(Math.PI / 2).rotateZ(Math.PI / 4), new THREE.MeshStandardMaterial({ map: roofTex, color: '#7a3a2a' })); c.position.set(s * 10, 4, 36); g.add(c); box(3, 7.4, 5, darkWin, s * 10, 4, 26, g); }
    box(8, 0.5, 11, glowMat, 0, 9.2, 5.5, g); box(5, 0.5, 4, glowMat, 0, 9.3, 14, g); box(0.5, 0.5, 6, mat('#ddd'), 0, 8, 22, g); box(3, 0.5, 0.5, mat('#ddd'), 0, 8, 21, g);
    const L = new THREE.PointLight('#ffa050', 300, 70, 1.5); L.position.set(0, 14, 5); g.add(L); }
  // ---------------- mist
  for (let k = 0; k < 14; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(46, 34), new THREE.MeshBasicMaterial({ map: T.mist(), transparent: true, opacity: 0.2, depthWrite: false, fog: false, color: '#9fb4d0' })); m.position.set((k % 3 - 1) * 8, 40 - k * 9, 0.6 + (k % 4) * 0.7); W.add(m); m.userData = { sp: 0.3 + (k % 5) * 0.12, y0: m.position.y, ph: k }; world.mist.push(m); }
  // ---------------- river area
  { const g = new THREE.Group(); g.position.set(0, -250, 0); W.add(g);
    const bank = new THREE.Mesh(new THREE.PlaneGeometry(400, 90), new THREE.MeshStandardMaterial({ map: T.dirt(), color: '#ffffff', emissive: '#16241a', emissiveIntensity: 1, roughness: 1 })); bank.position.set(0, 45, 0); bank.receiveShadow = true; g.add(bank);   // y in [0,90] land (towards village)
    const water = new THREE.Mesh(new THREE.PlaneGeometry(400, 160), new THREE.MeshStandardMaterial({ color: '#1d5070', roughness: 0.3, metalness: 0, emissive: '#0c3050', emissiveIntensity: 1.0 })); water.position.set(0, -80, -0.6); water.receiveShadow = true; g.add(water); world.water = water;
    const edge = box(400, 1.2, 0.6, mat('#2a3022'), 0, -0.4, -0.3, g);
    const st = new THREE.Mesh(new THREE.PlaneGeometry(10, 120), new THREE.MeshBasicMaterial({ map: T.streak(), transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })); st.rotation.z = Math.PI / 2; st.position.set(-30, -70, -0.5); st.rotation.z = Math.PI / 2; g.add(st); st.scale.set(1, 1, 1); world.streak = st;
    const rr = rng(33); for (let k = 0; k < 60; k++) { const x = (rr() - .5) * 140, y = 2 + rr() * 5; for (let q = 0; q < 4; q++) { const c = box(0.15, 0.15, 3 + rr() * 2, mat('#2f4a30'), x + q * 0.25, y, 1.6, g); c.rotation.x = (rr() - .5) * 0.5; } }
    for (const [x, y, s] of [[-40, 30, 1.2], [-25, 55, 1], [30, 40, 1.3], [48, 62, 1], [-60, 70, 1.4], [14, 80, 1.2], [60, 25, 1.1]]) { box(1.2 * s, 1.2 * s, 9 * s, mat('#3a2a1c'), x, y, 4.5 * s, g); const cn = new THREE.Mesh(new THREE.SphereGeometry(5 * s, 14, 10), mat('#15301f')); cn.position.set(x, y, 11 * s); cn.scale.set(1, 1, 0.8); cn.castShadow = true; g.add(cn); }
    for (const [x, y] of [[-6, 4], [8, 3.5], [-18, 5], [20, 6]]) { const rk = new THREE.Mesh(new THREE.SphereGeometry(1.4, 8, 6), mat('#3a3a40')); rk.scale.set(1.3, 1, 0.7); rk.position.set(x, y, 0.3); g.add(rk); }
    for (let q = 0; q < 8; q++) box(1.6, 3, 0.25, mat('#5a3a22'), 12, -q * 3.1 + 1.5, 0.35, g);   // little wooden jetty
    for (let q = 0; q < 6; q++) { const ring = new THREE.Mesh(new THREE.RingGeometry(0.7, 0.8, 32), new THREE.MeshBasicMaterial({ color: '#8fb0d0', transparent: true, opacity: 0.4, side: THREE.DoubleSide })); ring.position.set(-10 + q * 4, -8 - q * 2.5, -0.55); g.add(ring); world.ripples.push(ring); }
    const toy = (kind, x, y) => { const t = new THREE.Group(); t.position.set(x, y, -0.35); g.add(t);
      if (kind === 'boat') { box(2.4, 1.2, 0.6, mat('#d94a3a'), 0, 0, 0.3, t); box(0.1, 0.1, 2.2, mat('#eee'), 0, 0, 1.6, t); box(1.2, 0.05, 1.4, mat('#f3f3f3'), 0.6, 0, 1.6, t); }
      if (kind === 'ball') { const b = new THREE.Mesh(new THREE.SphereGeometry(0.7, 16, 12), mat('#e8c820', { roughness: 0.4 })); b.position.z = 0.4; t.add(b); }
      if (kind === 'doll') { box(0.6, 0.4, 1.2, mat('#e8dcc0'), 0, 0, 0.6, t); const h = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 10), mat('#f0cfb0')); h.position.z = 1.45; t.add(h); box(1.2, 0.4, 0.2, mat('#e8dcc0'), 0, 0, 1.0, t); t.rotation.y = 1.2; }
      if (kind === 'horse') { box(1.4, 0.5, 0.8, mat('#8a5a30'), 0, 0, 0.7, t); box(0.4, 0.4, 1.0, mat('#8a5a30'), 0.6, 0, 1.4, t); for (const s of [-1, 1]) box(0.2, 0.2, 0.7, mat('#6a4020'), s * 0.5, 0, 0.2, t); }
      if (kind === 'duck') { const b = new THREE.Mesh(new THREE.SphereGeometry(0.6, 14, 10), mat('#ffd21f', { roughness: 0.4 })); b.scale.set(1.2, 1, 0.9); b.position.z = 0.4; t.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 8), mat('#ffd21f')); h.position.set(0.7, 0, 0.9); t.add(h); }
      world.toys.push({ g: t, ph: x + y }); };
    world.riverFill = [new THREE.PointLight('#7aa8d8', 0, 80, 1.3), new THREE.PointLight('#7aa8d8', 0, 80, 1.3)]; world.riverFill[0].position.set(0, 12, 14); world.riverFill[1].position.set(0, -14, 11); world.riverFill.forEach(l => g.add(l));
    toy('boat', -4, -14); toy('ball', 3, -10); toy('doll', -1, -20); toy('horse', 6, -18); toy('duck', -8, -8); toy('ball', 9, -26); world.river = g; }
  // ---------------- sky
  { const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color('#050a1a') }, hor: { value: new THREE.Color('#142a48') } },
      vertexShader: 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec3 p; uniform vec3 top; uniform vec3 hor; void main(){ float h=clamp(p.z/500.,0.,1.); gl_FragColor=vec4(mix(hor,top,pow(h,.55)),1.);}' })); W.add(sky); world.sky = sky;
    const sp = []; const sr = rng(9); for (let k = 0; k < 500; k++) { const a = sr() * 6.283, e = sr() * 1.3 + 0.1; sp.push(Math.cos(a) * Math.cos(e) * 800, Math.sin(a) * Math.cos(e) * 800, Math.sin(e) * 800); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); world.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#cfe0ff', size: 2.2, sizeAttenuation: false, fog: false })); W.add(world.stars);
    const moon = new THREE.Mesh(new THREE.CircleGeometry(34, 32), new THREE.MeshBasicMaterial({ color: '#f3f6ff', fog: false })); moon.position.set(-230, -520, 330); moon.lookAt(0, 0, 40); W.add(moon);
    const mg = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), new THREE.MeshBasicMaterial({ map: T.glow(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); mg.position.copy(moon.position).multiplyScalar(0.99); mg.lookAt(0, 0, 40); W.add(mg); world.moon = [moon, mg]; }

  world.update = (t, ctx) => {
    const tg = ctx.target; // blender coords of camera target
    // lamp light pool follows the camera target
    const near = world.lamps.map((p, k) => [p.distanceToSquared(tg), k]).sort((a, b) => a[0] - b[0]);
    world.pool.forEach((l, k) => { const p = world.lamps[near[k][1]]; l.position.copy(p); l.intensity = ctx.look.lamp * (0.9 + 0.1 * Math.sin(t * 9 + k * 2) * Math.sin(t * 3.1 + k)); });
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
    world.flagData.forEach((d, k) => { q.setFromEuler(new THREE.Euler(Math.sin(t * 1.6 + d[3] * 0.7) * 0.35, 0, Math.sin(t * 1.1 + d[3]) * 0.12)); p.set(d[0], d[1], d[2] + Math.sin(d[0] * 0.5 + 1) * 0.0); m4.compose(p, q, sc); world.flags.setMatrixAt(k, m4); }); world.flags.instanceMatrix.needsUpdate = true;
    for (const m of world.mist) { m.position.x = Math.sin(t * 0.08 * m.userData.sp * 6 + m.userData.ph) * 10; m.material.opacity = ctx.look.mist * (0.8 + 0.2 * Math.sin(t * 0.3 + m.userData.ph)); m.lookAt(m.position.x, m.position.y, 100); m.rotation.set(0, 0, 0); }
    for (const s of world.shutters) { const closeT = ctx.fx.shutter[s.id] ?? 1e9, k = Math.min(1, Math.max(0, (t - closeT) / 0.28)), e = k * k * (3 - 2 * k); s.pivot.rotation.z = -s.side * 1.9 * (1 - e); }
    for (const d of world.doors) { const ev = ctx.fx.door[d.id]; let a = 0; if (ev) for (const [tt, op] of ev) if (t >= tt) a = op ? 1 : 0, d.t0 = tt; const k = Math.min(1, (t - (d.t0 || 0)) / 0.35); d.pivot.rotation.z = (a ? 1 : 0) * -1.7 * (a ? k : 1); }
    world.toys.forEach((o) => { o.g.position.z = -0.35 + Math.sin(t * 0.9 + o.ph) * 0.12; o.g.rotation.x = Math.sin(t * 0.7 + o.ph) * 0.08; o.g.rotation.z = t * 0.05 + o.ph; });
    world.ripples.forEach((r, k) => { const u = ((t * 0.25 + k / 6) % 1); r.scale.setScalar(0.5 + u * 5); r.material.opacity = 0.4 * (1 - u); });
    const inRiver = tg.y < -150; world.riverFill.forEach(l => l.intensity = inRiver ? ctx.look.riverFill : 0);
    world.stars.visible = ctx.look.stars; world.moon.forEach(m => m.visible = ctx.look.stars);
    world.sky.material.uniforms.top.value.set(ctx.look.skyTop); world.sky.material.uniforms.hor.value.set(ctx.look.skyHor);
  };
  return world;
}
