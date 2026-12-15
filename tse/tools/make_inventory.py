"""python3 tse/tools/make_inventory.py   -> rewrites tse/BIBLIOTECAS.md from the files on disk (run after adding assets)."""
import glob, json, os, re, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path[:0] = [os.path.join(R, "bounce", "core")]
import setinfo  # noqa
L = []
w = L.append
def ls(p): return sorted(os.listdir(os.path.join(R, p))) if os.path.isdir(os.path.join(R, p)) else []
w("# BIBLIOTECAS: inventario de recursos (generado por `tse/tools/make_inventory.py`; no editar a mano)\n")
w("Estado: **O** = original Blender (intacto) | **G** = convertido a GLB en `tse/assets/glb/` (se regenera con `python3 tse/convert/to_glb.py`, no está en git) | **N** = nuevo TSE\n")
av = [a for a in ls("assets/avatars_classic") if os.path.exists(os.path.join(R, "assets/avatars_classic", a, "avatar.json"))]
w("## Personajes genéricos del repositorio (O+G, %d)\n`assets/avatars_classic/<n>/` (avatar.json + body.png + face.png + acc_*.png), GLB: `tse/assets/glb/avatars/<n>.glb`, definición: `avatars_classic/<n>.json`. Imagen: `assets/cast_lineup.jpg`.\n" % len(av))
w(", ".join(av) + "\n")
w("**AMARU, CANCHITA, TEO y RAYO NO ESTÁN en el repositorio.** Se añadirán solo desde sus referencias aprobadas (ver ESTADO_ACTUAL.md).\n")
md = []
for f in sorted(glob.glob(os.path.join(R, "assets/models/*/model.json"))):
    d = json.load(open(f)); md.append("%s | %s | %s" % (d["id"], d["name"], "x".join("%.0f" % s for s in d["size_studs"])))
w("## Objetos 3D de escenario (O+G, %d)\n`assets/models/<id>/model.npz` -> `tse/assets/glb/models/<id>.glb`\n\nid | nombre | tamaño (studs)\n---|---|---" % len(md))
L.extend(md); w("")
w("## Escenarios Blender (O; los de Three.js aún por crear en `tse/web/sets/`)")
w("Built-in: " + ", ".join(sorted(setinfo.SETS)) if isinstance(setinfo.SETS, dict) else str(setinfo.SETS))
w("\nGuardados `bounce/render/setlib/*.py|json`: " + ", ".join(sorted(os.path.basename(p)[:-5] for p in glob.glob(os.path.join(R, "bounce/render/setlib/*.json")))) + "\n")
w("Looks Blender (`bounce/render/sets.py LOOKS`): " + ", ".join(re.findall(r'^LOOKS\["(\w+)"\]', open(os.path.join(R, "bounce/render/sets.py")).read(), re.M) + ["day", "night", "interior"]) + "\n")
w("Looks TSE (N, por implementar en `engine.js`): `classic` (día, color, sin postproceso) y `cinematic` (noche, niebla, sombras, DOF, bloom).\n")
w("## Animación (O, reutilizada tal cual: Python -> bake.json)\n- `bounce/core/anim.py`: Actor/Camera/Scene/springs. `ease.py`.\n- Movimientos `bounce/moves/`: " + ", ".join(p[:-3] for p in ls("bounce/moves") if p.endswith(".py") and p != "basic.py") + "\n- Cámaras `bounce/camera/shots.py`: shot, ots, whip, fly, punch, shout, kick, slap, jolt, dutch, jerk, shake, handheld, crash.\n- Datos Roblox reales: `assets/anims/r6.json` (%s), `r15.json` (copias en `tse/assets/glb/anims/`).\n" % ", ".join(json.load(open(os.path.join(R, "assets/anims/r6.json")))))
w("## Expresiones (O)\n`assets/generated/faces/*.png` (copiadas a `tse/assets/faces/`): " + ", ".join(p[:-4] for p in ls("assets/generated/faces")) + "\nEstilo classic: `assets/generated/faces_classic/`.\n")
w("## Audio (O)\n- Efectos: %d archivos en `assets/sfx/` (ambientes `amb_*`, etc.). Licencias: `assets/sfx/LICENSES.md`.\n- `audio_tools/`: make_voice (edge/kokoro/elevenlabs), mix, narrate, tts. ElevenLabs = poner la clave en `keys.env` (nunca en chat).\n- `bounce/tools/vo_prep.py` (tiempos por palabra), `dub.py`, `foley.py`, `build_sfx_lib.py`.\n" % len(ls("assets/sfx")))
w("## Texturas y fuentes (O)\n" + ", ".join(ls("assets/textures")) + " | fuentes: " + ", ".join(ls("assets/fonts")) + "\n")
w("## Herramientas de producción (O, Python)\n" + ", ".join(ls("bounce/tools")) + "\n")
w("## Código nuevo TSE (N)\n- `tse/convert/to_glb.py` conversor | `tse/bake.py` escena->bake.json | `tse/prototype/` renderizador CPU 147 ms/fot | `tse/web/vendor/three/` Three.js r187 | `tse/episodes/prueba_tecnica/scene.py` escena técnica 10 s (personajes genéricos)")
open(os.path.join(R, "tse", "BIBLIOTECAS.md"), "w").write("\n".join(L) + "\n")
print("wrote tse/BIBLIOTECAS.md", len(L), "lines")
