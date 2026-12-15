# TSE: motor de producción 3D (Three.js + WebGL2), sin GPU

## Flujo
```
guion -> escena Python (bounce/core+moves+camera) --tse/bake.py--> bake.json
bake.json + GLB (tse/assets/glb) --renderizador Three.js (Chromium, 4 procesos)--> frames/NNNN.jpg --ffmpeg--> MP4 (+ audio ElevenLabs)
```
Python (animación, cámaras, springs, 30 fps) ya existía y se reutiliza. Solo el último paso (dibujar) cambió de Blender a Three.js.

## Comandos
| qué | comando |
|---|---|
| convertir assets Blender->GLB (idempotente, ~20 s) | `python3 tse/convert/to_glb.py [avatars\|models]` |
| hornear una escena | `python3 tse/bake.py tse/episodes/<ep>/scene.py tse/work/<ep>/bake.json [fps]` |
| regenerar inventario | `python3 tse/tools/make_inventory.py` |
| prototipo de render (escena de calle diurna, personajes genéricos) | `cd tse/prototype && NODE_PATH=$(npm root -g) node render.js out.mp4 5 30 4` |

Escena (`scene.py`): `build()` devuelve `anim.Scene`; define `LOOK` ("classic"|"cinematic") y `SET`. Ejemplo completo: `tse/episodes/prueba_tecnica/scene.py`
(caminar, mirar, expresiones, shots/cortes, shake). API de cámaras y movimientos: docstrings en `bounce/camera/shots.py`, `bounce/moves/*.py`, `bounce/ENGINE.md`.
Mundo: x derecha, y hacia la cámara por defecto (az=0 mira hacia -y), z arriba. yaw 0 mira a +y. Con az=0 la cámara ve el frente del sujeto.

## Rendimiento medido (1080x1920, 30 fps, escena simple, 4 vCPU)
| configuración | ms/fotograma |
|---|---|
| 1 navegador | 462 |
| 4 páginas en 1 navegador | 435 (no ayuda) |
| **4 navegadores separados** | **147** (5 s en 23 s) |
| 4 navegadores sin antialiasing | 132 |
Tamaño de sombra no influyó. Efectos cinematográficos (DOF, bloom) aún sin medir.

## Convenciones bake.json -> Three.js (ya resueltas; no re-derivar)
- Blender (x,y,z arriba) -> Three `(x, z, -y)`. `yaw` (grados en el bake: radianes) = rotación sobre el eje Y de Three. El avatar mira a Three -Z.
- GLB de personaje, ejes Roblox nativos (= ejes Three; 1 stud = 1 unidad): `raíz > Torso(joint) > [Torso_mesh, Head(joint) > ..., Left Arm, Right Arm, Left Leg, Right Leg]`. Los joints están en los pivotes. Accesorios cuelgan de la malla de su parte. Cabeza: color de piel + cara ya compuestos. GLTFLoader cambia espacios por `_` ("Left_Arm").
- Pose: `bake.frames[i].actors[nombre] = {loc, yaw, joints{parte:[ex,ey,ez]}, face, vis}`. Euler en ejes Blender con el orden de `bake.joint_order` (XYZ / XZY):
  `new THREE.Euler(x,y,z, orden_invertido)` (XYZ->'ZYX', XZY->'YZX'), obtener quaternion q y aplicar `(q.x, q.z, -q.y, q.w)` al joint.
- Expresión: textura de cabeza = color de piel (píxel 0,0 de la textura GLB) + decal `tse/assets/faces/<face>.png` (alpha-composite en canvas, `flipY=false`, sRGB). `face:null` = cara por defecto.
- Cámara: `pos`,`target` (convertir), `fov` vertical en grados, `roll` grados = `camera.rotateZ(+roll)` tras `lookAt`, desplazamiento de lente `sx,sy`: `proj.elements[8]=2*sx*H/W`, `[9]=2*sy` (signo sin verificar).
- Tiempo determinista: fotograma i -> `frames[i]`; nunca reloj real. `cut` cambia en cada corte (=un plano).
- Luces de apoyo previstas: luna direccional con sombra + 3 puntuales sin sombra con parpadeo, niebla exp2, DOF con foco = distancia cámara->target.

## Diseño previsto del render por planos (pendiente, ver ESTADO_ACTUAL)
Plano = rango de fotogramas entre cortes. Directorio `tse/work/<ep>/<plano>/NNNN.jpg` + `manifest.json` con hash(frames del plano + look + versión motor). Reanudar = saltar fotogramas existentes con hash igual.
Corregir un plano = rehornear y re-renderizar solo los planos cuyo hash cambió; luego `ffmpeg concat`. Errores: reintentar fotograma 3 veces y reiniciar el navegador.

## Estructura
`tse/convert/` conversor | `tse/bake.py` | `tse/prototype/` render CPU probado | `tse/web/vendor/three/` Three.js r187 (autónomo) | `tse/episodes/` escenas | `tse/tools/` utilidades | `tse/assets/glb/` generado (git-ignored) | `tse/work/` salidas (git-ignored).
Original Blender intacto en la raíz (`make_video.py`, `bounce/`, `assets/`); su `CLAUDE.md` raíz describe ese flujo antiguo.
