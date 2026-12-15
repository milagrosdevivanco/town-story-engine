// TSE renderer: plays bounce/core bake.json (+ "extras") with Three.js. Deterministic (frame i -> frames[i]); no real-time clock.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { makeRig, applyPose, animCuy } from './rig.js';
import { buildWorld } from './sets.js';

const P = new URLSearchParams(location.search);
const W = +P.get('w') || 1080, H = +P.get('h') || 1920;
const b2t = (v) => new THREE.Vector3(v[0], v[2], -v[1]);

// look = time of day / mood. dir = direction TO the light (blender axes).
const LOOKS = {
  night:  { skyTop: '#081634', skyHor: '#20406f', fog: '#0c1a30', fogD: 0.017, hemi: ['#5a7ab8', '#241a2a', 0.95], key: ['#9ab8ff', 2.4, [-0.35, -0.7, 0.62]], lamp: 90, riverFill: 260, fill: 1.1, mist: 0.2, stars: true, exp: 1.0, sat: 0.92, con: 1.1, tint: [0.95, 1.0, 1.07], vig: 0.6, grain: 0.04, bloom: 0.5, dof: true },
  dusk:   { riverFill: 0, skyTop: '#2c3f86', skyHor: '#ff9d5c', fog: '#d89a70', fogD: 0.008, hemi: ['#ffc890', '#503020', 0.95], key: ['#ffb070', 3.4, [-0.75, 0.45, 0.3]], lamp: 0, mist: 0.05, stars: false, exp: 1.05, sat: 1.1, con: 1.08, tint: [1.06, 1.0, 0.93], vig: 0.4, grain: 0.025, bloom: 0.25, dof: true },
  morning:{ riverFill: 0, skyTop: '#5f9fe6', skyHor: '#f4e8d4', fog: '#dfe8f0', fogD: 0.005, hemi: ['#cfe6ff', '#6a5a44', 1.1], key: ['#fff0d6', 3.6, [0.35, -0.5, 0.75]], lamp: 0, mist: 0.03, stars: false, exp: 1.08, sat: 1.05, con: 1.05, tint: [1.02, 1.0, 0.97], vig: 0.3, grain: 0.02, bloom: 0.15, dof: true },
  origin: { skyTop: '#031018', skyHor: '#10404e', fog: '#0c3340', fogD: 0.024, hemi: ['#3a8a9a', '#0a1820', 1.0], key: ['#8fe0ee', 2.6, [-0.2, 0.5, 0.7]], riverFill: 300, fill: 1.5, fillC: '#9fe0ee', lamp: 0, mist: 0.32, stars: true, exp: 1.0, sat: 0.55, con: 1.15, tint: [0.88, 1.02, 1.08], vig: 0.7, grain: 0.06, bloom: 0.55, dof: true },
};

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#0a1426', 0.02);
const camera = new THREE.PerspectiveCamera(50, W / H, 0.2, 2000);
const hemi = new THREE.HemisphereLight(); scene.add(hemi);
const fill = new THREE.DirectionalLight(); fill.castShadow = false; scene.add(fill, fill.target);
const key = new THREE.DirectionalLight(); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.05;
Object.assign(key.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 260 }); scene.add(key, key.target);

const GRADE = { uniforms: { tDiffuse: { value: null }, sat: { value: 1 }, con: { value: 1 }, tint: { value: new THREE.Vector3(1, 1, 1) }, vig: { value: 0.5 }, grain: { value: 0.03 }, seed: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec2 vUv; uniform sampler2D tDiffuse; uniform float sat,con,vig,grain,seed; uniform vec3 tint;
   float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233))+seed)*43758.5453); }
   void main(){ vec3 c=texture2D(tDiffuse,vUv).rgb; float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,sat); c=(c-.5)*con+.5; c*=tint;
     vec2 d=vUv-.5; d.x*=.75; c*=1.-vig*smoothstep(.25,.85,length(d)); c+=(h(vUv*1531.)-.5)*grain; gl_FragColor=vec4(max(c,0.),1.); }` };

let bake, X, world, rigs = {}, composer, bokeh, bloom, gradePass, ready;
const ov = document.createElement('canvas'); ov.width = W; ov.height = H; const octx = ov.getContext('2d');

window.init = async (bakeUrl) => {
  bake = await (await fetch(bakeUrl)).json(); X = bake.extras || {};
  world = buildWorld(scene);
  for (const [name, avatar] of Object.entries(bake.actors)) { const r = makeRig(name, avatar); r.root.visible = false; scene.add(r.root); rigs[name] = r; }
  const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
  composer = new EffectComposer(renderer, rt); composer.setPixelRatio(1); composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera));
  bokeh = new BokehPass(scene, camera, { focus: 10, aperture: 0.0002, maxblur: 0.012 }); composer.addPass(bokeh);
  bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.4, 0.7, 0.82); composer.addPass(bloom);
  gradePass = new ShaderPass(GRADE); composer.addPass(gradePass); composer.addPass(new OutputPass());
  await document.fonts.load('80px Mont');
  await new Promise(r => setTimeout(r, 300));
  return { frames: bake.frames.length, fps: bake.fps, cuts: bake.frames.map(f => f.cut) };
};

function lookAt(t) { let n = 'night'; for (const [t0, nm] of X.looks || []) if (t >= t0) n = nm; return [n, LOOKS[n]]; }
function state(list, t, d) { let v = d; for (const [t0, s] of list || []) if (t >= t0) v = s; return v; }

window.renderFrame = async (i, quality = 0.93) => {
  const fr = bake.frames[Math.min(i, bake.frames.length - 1)], t = fr.t, T0 = performance.now();
  const [lname, L] = lookAt(t);
  // black / title cards
  const blk = (X.black || []).find(([a, b]) => t >= a && t < b);
  if (blk) { octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H); drawTitle(t); return { data: ov.toDataURL('image/jpeg', quality).slice(23), ms: performance.now() - T0 }; }
  scene.fog.color.set(L.fog); scene.fog.density = L.fogD; hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2];
  key.color.set(L.key[0]); key.intensity = L.key[1]; renderer.toneMappingExposure = L.exp;
  // camera
  const c = fr.cam, p = b2t(c.pos), tg = b2t(c.target); camera.position.copy(p); camera.up.set(0, 1, 0); camera.lookAt(tg);
  if (c.roll) camera.rotateZ(c.roll * Math.PI / 180); camera.fov = c.fov; camera.updateProjectionMatrix();
  if (c.sx || c.sy) { camera.projectionMatrix.elements[8] += 2 * c.sx * H / W; camera.projectionMatrix.elements[9] += 2 * c.sy; }
  { const dir = new THREE.Vector3().subVectors(tg, p).normalize(); fill.position.copy(p).addScaledVector(dir, -2).add(new THREE.Vector3(0.6, 1.2, 0)); fill.target.position.copy(tg); fill.target.updateMatrixWorld(); fill.color.set(L.fillC || '#a8c0ff'); fill.intensity = L.fill ?? 0.9; }
  const d = L.key[2], dv = b2t(d).normalize(); key.position.copy(tg).addScaledVector(dv, 90); key.target.position.copy(tg); key.target.updateMatrixWorld();
  // actors
  const fx = { shutter: X.fx?.shutter || {}, door: X.fx?.door || {} };
  for (const r of Object.values(rigs)) r.root.visible = false;
  for (const [name, st] of Object.entries(fr.actors)) {
    const r = rigs[name]; if (!r) continue; r.root.visible = true;
    r.root.position.copy(b2t(st.loc)); r.root.rotation.y = st.yaw; applyPose(r, st, bake.joint_order);
    let open = 0; for (const [a, b] of (X.speak && X.speak[name]) || []) if (t >= a && t < b) open = Math.max(0, Math.sin(t * 19) * Math.sin(t * 7.1 + 1) * 0.5 + 0.55);
    r.setFace(st.face || 'neutral', open);
    if (r.ex.cuy) animCuy(r.ex.cuy, state((X.cuy || {})[name], t, 'idle'), t);
    r.ex.update && r.ex.update(t);
    if (r.ex.llorona) { const hj = r.J['Head']; hj.position.y = 1; }
  }
  world.update(t, { target: new THREE.Vector3(c.target[0], c.target[1], c.target[2]), look: L, fx });
  // post
  const fd = p.distanceTo(tg); bokeh.enabled = L.dof && fd < 18 && (X.dof_off || []).every(([a, b]) => !(t >= a && t < b));
  if (bokeh.enabled) { bokeh.uniforms.focus.value = fd; bokeh.uniforms.aperture.value = 0.00022 * Math.max(0.6, 18 / Math.max(fd, 4)) ; bokeh.uniforms.maxblur.value = 0.006 + 0.012 * (1 - Math.min(1, fd / 18)); }
  bloom.enabled = L.bloom > 0; bloom.strength = L.bloom;
  const u = gradePass.uniforms; u.sat.value = L.sat; u.con.value = L.con; u.tint.value.set(...L.tint); u.vig.value = L.vig; u.grain.value = L.grain; u.seed.value = (i % 7) * 1.3;
  composer.render();
  renderer.getContext().readPixels(0, 0, 1, 1, 6408, 5121, new Uint8Array(4));
  const t1 = performance.now();
  const ttl = (X.title || []).find(([a, b]) => t >= a && t < b);
  let url;
  if (ttl) { octx.drawImage(renderer.domElement, 0, 0); drawTitle(t); url = ov.toDataURL('image/jpeg', quality); } else url = renderer.domElement.toDataURL('image/jpeg', quality);
  return { data: url.slice(23), ms: t1 - T0, enc: performance.now() - t1, look: lname };
};

function drawTitle(t) {
  const ttl = (X.title || []).find(([a, b]) => t >= a && t < b); if (!ttl) return;
  const [a, b, l1, l2, l3] = ttl, k = Math.min(1, (t - a) / 0.5), g = octx; g.save(); g.globalAlpha = k; g.textAlign = 'center'; g.textBaseline = 'middle';
  const sh = (txt, y, px, col) => { g.font = `${px}px Mont`; g.lineJoin = 'round'; g.lineWidth = px * 0.16; g.strokeStyle = '#000'; g.strokeText(txt, W / 2, y); g.fillStyle = col; g.fillText(txt, W / 2, y); };
  sh(l1, H * 0.42, 92, '#ffffff'); sh(l2, H * 0.50, 120, '#e8e8e8'); if (l3) sh(l3, H * 0.60, 78, '#d63a3a'); g.restore();
}
