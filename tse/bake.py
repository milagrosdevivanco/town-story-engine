"""python tse/bake.py <scene.py> <out.json> [fps]   author a scene (bounce/core/anim) and write its bake.json"""
import importlib.util, json, os, sys
src, out = os.path.abspath(sys.argv[1]), sys.argv[2]
fps = int(sys.argv[3]) if len(sys.argv) > 3 else 30
spec = importlib.util.spec_from_file_location("scene", src); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
S = m.build()
data = S.bake(fps)
data.setdefault("look", getattr(m, "LOOK", "classic"))
os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
json.dump(data, open(out, "w"), separators=(",", ":"), default=list)
print("baked", out, len(data["frames"]), "frames", fps, "fps; cuts:", data["frames"][-1]["cut"])
