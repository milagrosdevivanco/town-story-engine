# TSE: Town Story Engine on Three.js + WebGL2 (no GPU needed)

Branch work. Original Blender code and assets are untouched (only `.gitignore` got extra lines).

## What works today (all measured)
| piece | file | status |
|---|---|---|
| Blender assets -> GLB (33 characters, 32 props; anims/faces copied) | `tse/convert/to_glb.py` | DONE. `python3 tse/convert/to_glb.py` (~20 s). Output `tse/assets/glb/` is git-ignored, regenerate it. |
| Animation authoring (reuses `bounce/core,moves,camera`) -> `bake.json` | `tse/bake.py` | DONE. `python3 tse/bake.py <scene.py> <out.json>` |
| Technical test scene, 10 s, 9 cuts, GENERIC characters | `tse/episodes/prueba_tecnica/scene.py` | baked OK (300 frames) |
| Fast CPU renderer prototype (Three.js, 4 browser processes) | `tse/prototype/` | DONE: 1080x1920@30, **147 ms/frame**, 5 s clip in 23 s |
| Vendored Three.js r187 + post-processing | `tse/web/vendor/three/` | DONE (self-contained) |

Run the prototype: `cd tse/prototype && NODE_PATH=$(npm root -g) node render.js out.mp4 5 30 4`
(needs Chromium+Playwright and ffmpeg; 4 workers = 4 SEPARATE browsers, one browser with 4 pages does NOT speed up).

## Measured facts
- Sandbox: 4 vCPU, 15 GB, no GPU. WebGL2 via SwiftShader works.
- Blender (EEVEE, CPU) ~37 s/frame/process at 540x960: not viable here. Do not spend more time on it.
- Antialiasing off saves ~10 %; shadow-map size had no effect.

## NOT done yet (next steps, in order)
1. `tse/web/engine.js`: load `tse/assets/glb/avatars/<avatar>.glb`, play `bake.json` (spec below), cinematic look.
2. `tse/web/sets/pueblo_noche.js` (night Mexican village: adobe houses, church, fountain, papel picado, lanterns, fog).
3. `tse/render_shots.js`: per-shot (= camera cut) rendering, frames saved to `tse/work/<ep>/<shot>/NNNN.jpg`, skip existing
   frames (resume), hash per shot (re-render only changed shots), retry/restart browser on crash, ffmpeg concat.
4. Cinematic post: DOF (BokehPass), bloom, vignette/grain; measure cost; fall back to half-res DOF if slow.
5. ElevenLabs hook: take narration mp3 + word timings -> captions/lip sync (`audio_tools/` already has timing code).
6. Add the real characters ONLY from the approved references (Amaru, Canchita, Teo, Rayo). None are in this repo.

## bake.json -> Three.js conventions (already worked out, do not re-derive)
- Blender space (x,y,z up) -> Three: `(x, z, -y)`. Actor yaw (deg->rad) is rotation about Three Y. Avatar faces Three -Z.
- GLB joints are native Roblox axes (== Three axes). Joint euler from bake is in BLENDER axes with Blender order:
  build `THREE.Euler(x,y,z, reverse(order))` (order from `bake.joint_order`, e.g. XYZ->'ZYX', XZY->'YZX'),
  get quaternion q, then apply `(q.x, q.z, -q.y, q.w)` to the joint node.
- GLTFLoader renames nodes with spaces: "Left Arm" -> "Left_Arm". Joint nodes: Torso, Head, Left Arm, Right Arm, Left Leg, Right Leg;
  mesh children are `<name>_mesh`. Accessories hang under the part mesh.
- Expression swap: head texture = skin colour (pixel 0,0 of the GLB head texture) + `assets/faces/<face>.png` decal (alpha-composite on a canvas, `flipY=false`, sRGB).
- Camera: `pos`, `target` (Blender->Three), `fov` = vertical degrees, `roll` deg = `camera.rotateZ(+roll)` after `lookAt`,
  lens shift `sx, sy`: `projectionMatrix.elements[8] = 2*sx*H/W`, `[9] = 2*sy` (unverified sign).
- Frame timing is deterministic: frame i -> `bake.frames[i]` (no real-time clock).

## Rules from the owner
No paid services, no Higgsfield/Seedance, ElevenLabs only for final voices, no stand-in characters for the four channel characters.
