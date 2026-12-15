# BIBLIOTECAS: inventario de recursos (generado por `tse/tools/make_inventory.py`; no editar a mano)

Estado: **O** = original Blender (intacto) | **G** = convertido a GLB en `tse/assets/glb/` (se regenera con `python3 tse/convert/to_glb.py`, no está en git) | **N** = nuevo TSE

## Personajes genéricos del repositorio (O+G, 33)
`assets/avatars_classic/<n>/` (avatar.json + body.png + face.png + acc_*.png), GLB: `tse/assets/glb/avatars/<n>.glb`, definición: `avatars_classic/<n>.json`. Imagen: `assets/cast_lineup.jpg`.

ben, dad, dad_rain, dex, doctor, doctor_suit, fogg, gary, grandma, holly, ivy, jax, kai, lily, lunchlady, mayor, mia, milo, mom, mrsclaus, nora, pip, pizza_guy, principal, red, remy, rosa, santa, skye, teacher, tess, theo, zoe

**AMARU, CANCHITA, TEO y RAYO NO ESTÁN en el repositorio.** Se añadirán solo desde sus referencias aprobadas (ver ESTADO_ACTUAL.md).

## Objetos 3D de escenario (O+G, 32)
`assets/models/<id>/model.npz` -> `tse/assets/glb/models/<id>.glb`

id | nombre | tamaño (studs)
---|---|---
10904552162 | SnackVendingMachine | 3x4x8
109259926195185 | Simplex 6310-8001 | 0x2x2
112611696733811 | Presents | 15x4x7
11466549093 | Christmas Hedge Arch | 4x17x19
115166383514065 | Picket fence | 19x1x5
11518282299 | Trophy | 3x2x4
116789605263815 | Wall Clock | 0x2x2
118079122259276 | Playground | 104x87x24
11901972106 | Snowman | 7x4x8
125758123706494 | Snowman_Stud | 8x4x8
126551004041772 | Santa Sleigh | 9x19x8
13060448511 | School Chair and Desk | 3x4x4
1353190583 | Flower Bush | 10x11x9
14012601044 | School Cafeteria Table | 15x5x3
14281230139 | Food Tray | 2x2x0
14355085874 | Hedge_Bush_Long | 19x4x11
14874085291 | Park Bench | 7x7x5
15077805709 | Bookshelf | 6x2x9
15077974482 | StreetLamp_A | 2x5x21
16368315268 | MailBox | 2x2x5
16638069675 | Christmas Tree | 23x24x42
246291205 | Trophy | 2x1x2
2593148613 | Reindeer | 2x8x6
2620742046 | Snowy Pine Tree | 29x29x31
393609716 | Picnic bench | 10x9x4
5003870763 | Bush | 7x9x5
8881398029 | Small House | 32x20x18
8990504731 | Main House | 52x61x21
9053621191 | Flower Bed | 6x16x4
9523877223 | Park Trash Can | 3x3x3
9680600452 | school bus | 10x46x12
9870718323 | Model | 30x44x27

## Escenarios Blender (O; los de Three.js aún por crear en `tse/web/sets/`)
Built-in: baseplate, baseplate_night, bedroom, cafeteria, dining_room, doctor_office, driveway, map_room, maze_aerial, maze_deadend, maze_exit, maze_gate, maze_hall, north_pole, park, playground, school_front, school_hall, school_hall_night

Guardados `bounce/render/setlib/*.py|json`: dining_room, doctor_office, map_room, maze_aerial, maze_deadend, maze_exit, maze_gate, maze_hall, north_pole, playground

Looks Blender (`bounce/render/sets.py LOOKS`): hall, hall_night, room, dusk, aerial, day, night, interior

Looks TSE (N, por implementar en `engine.js`): `classic` (día, color, sin postproceso) y `cinematic` (noche, niebla, sombras, DOF, bloom).

## Animación (O, reutilizada tal cual: Python -> bake.json)
- `bounce/core/anim.py`: Actor/Camera/Scene/springs. `ease.py`.
- Movimientos `bounce/moves/`: act, crowd, fall, jump, sit, use, walk
- Cámaras `bounce/camera/shots.py`: shot, ots, whip, fly, punch, shout, kick, slap, jolt, dutch, jerk, shake, handheld, crash.
- Datos Roblox reales: `assets/anims/r6.json` (idle, look, walk, jump, fall, sit, wave, point, cheer, laugh, dance, climb, hold, dance2, dance3, slash, lunge, confused, relief, whoa, clap, biglaugh, hello, skip, takel, run, sneak, crouch, sadwalk, chair, sleep, eat, drink), `r15.json` (copias en `tse/assets/glb/anims/`).

## Expresiones (O)
`assets/generated/faces/*.png` (copiadas a `tse/assets/faces/`): angry, blank, blushing, cry, dizzy, evil, furious, grin, happy, joy, love, neutral, pain, sad, scream, shock, sleep, smug, sob, sus, talk, teary, terror, worried
Estilo classic: `assets/generated/faces_classic/`.

## Audio (O)
- Efectos: 142 archivos en `assets/sfx/` (ambientes `amb_*`, etc.). Licencias: `assets/sfx/LICENSES.md`.
- `audio_tools/`: make_voice (edge/kokoro/elevenlabs), mix, narrate, tts. ElevenLabs = poner la clave en `keys.env` (nunca en chat).
- `bounce/tools/vo_prep.py` (tiempos por palabra), `dub.py`, `foley.py`, `build_sfx_lib.py`.

## Texturas y fuentes (O)
LICENSES.md, asphalt_col.jpg, asphalt_nrm.jpg, concrete_col.jpg, concrete_nrm.jpg, grass_col.jpg, grass_nrm.jpg | fuentes: Fredoka-var.ttf, Montserrat-800.ttf, Montserrat-900.ttf

## Herramientas de producción (O, Python)
__pycache__, build_sfx_lib.py, compare.py, dub.py, foley.py, frame_qc.py, grade.py, model_preview.py, picture_check.py, plan_story.py, plot_curves.py, post.py, shot_check.py, story_render.py, thumb.py, thumb_blender.py, vo_prep.py

## Código nuevo TSE (N)
- `tse/convert/to_glb.py` conversor | `tse/bake.py` escena->bake.json | `tse/prototype/` renderizador CPU 147 ms/fot | `tse/web/vendor/three/` Three.js r187 | `tse/episodes/prueba_tecnica/scene.py` escena técnica 10 s (personajes genéricos)
