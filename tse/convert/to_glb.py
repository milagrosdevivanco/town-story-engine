"""Convert the engine's Blender-side assets to glTF binary (GLB). Pure Python (numpy + PIL), no Blender needed.

    python tse/convert/to_glb.py                 # everything
    python tse/convert/to_glb.py avatars         # only characters   (assets/avatars_classic/*/avatar.json)
    python tse/convert/to_glb.py models          # only scenery props (assets/models/*/model.npz)

Originals are only READ. Output: tse/assets/glb/avatars/<name>.glb and tse/assets/glb/models/<id>.glb
Character GLB layout (native Roblox axes, which equal glTF Y-up; 1 stud = 1 unit):
    <name> (root, at the feet) > Torso(joint) > [Torso mesh, Head(joint) > ..., Left Arm(joint) ...]
Joint nodes sit at the part pivots, so rotating a joint node poses the limb exactly like the Blender rig.
Heads carry the skin colour already composited with the default face decal (runtime swaps expressions).
Also copies assets/anims/r6.json + r15.json (the real Roblox animation data the Python moves were built from).
"""
import io
import json
import os
import shutil
import struct
import sys

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "tse", "assets", "glb")


class GLB:
    def __init__(self):
        self.bin = bytearray()
        self.j = dict(asset={"version": "2.0", "generator": "town-story-engine/to_glb"}, scene=0, scenes=[{"nodes": [0]}],
                      nodes=[], meshes=[], materials=[], textures=[], images=[], samplers=[{"magFilter": 9729, "minFilter": 9987, "wrapS": 33071, "wrapT": 33071}],
                      accessors=[], bufferViews=[], buffers=[])

    def view(self, data, target=None):
        while len(self.bin) % 4:
            self.bin.append(0)
        self.j["bufferViews"].append(dict(buffer=0, byteOffset=len(self.bin), byteLength=len(data), **({"target": target} if target else {})))
        self.bin += data
        return len(self.j["bufferViews"]) - 1

    def accessor(self, arr, ctype, atype, target=None, minmax=False):
        arr = np.ascontiguousarray(arr)
        a = dict(bufferView=self.view(arr.tobytes(), target), componentType=ctype, count=int(arr.shape[0]), type=atype)
        if minmax:
            a["min"], a["max"] = arr.min(0).tolist(), arr.max(0).tolist()
        self.j["accessors"].append(a)
        return len(self.j["accessors"]) - 1

    def image(self, pil):
        b = io.BytesIO()
        pil.save(b, "PNG")
        self.j["images"].append(dict(bufferView=self.view(b.getvalue()), mimeType="image/png"))
        self.j["textures"].append(dict(source=len(self.j["images"]) - 1, sampler=0))
        return len(self.j["textures"]) - 1

    def material(self, name, tex=None, factor=(1, 1, 1, 1), rough=0.62, emissive=None, double=False):
        pbr = dict(baseColorFactor=list(factor), metallicFactor=0.0, roughnessFactor=rough)
        if tex is not None:
            pbr["baseColorTexture"] = dict(index=tex)
        m = dict(name=name, pbrMetallicRoughness=pbr, doubleSided=double)
        if emissive:
            m["emissiveFactor"] = list(emissive)
        self.j["materials"].append(m)
        return len(self.j["materials"]) - 1

    def mesh(self, name, pos, nrm, uv, idx, mat, color=None):
        at = dict(POSITION=self.accessor(np.asarray(pos, np.float32), 5126, "VEC3", 34962, True),
                  NORMAL=self.accessor(np.asarray(nrm, np.float32), 5126, "VEC3", 34962))
        if uv is not None:
            at["TEXCOORD_0"] = self.accessor(np.asarray(uv, np.float32), 5126, "VEC2", 34962)
        if color is not None:
            at["COLOR_0"] = self.accessor(np.asarray(color, np.float32), 5126, "VEC3", 34962)
        ind = self.accessor(np.asarray(idx, np.uint32).reshape(-1), 5125, "SCALAR", 34963)
        ind_v = self.j["accessors"][ind]
        ind_v["count"] = int(np.asarray(idx).size)
        self.j["meshes"].append(dict(name=name, primitives=[dict(attributes=at, indices=ind, material=mat)]))
        return len(self.j["meshes"]) - 1

    def node(self, name, parent=None, t=None, mesh=None):
        n = dict(name=name)
        if t is not None and any(abs(x) > 1e-9 for x in t):
            n["translation"] = [float(x) for x in t]
        if mesh is not None:
            n["mesh"] = mesh
        self.j["nodes"].append(n)
        i = len(self.j["nodes"]) - 1
        if parent is not None:
            self.j["nodes"][parent].setdefault("children", []).append(i)
        return i

    def save(self, path):
        while len(self.bin) % 4:
            self.bin.append(0)
        self.j["buffers"] = [dict(byteLength=len(self.bin))]
        for k in ("images", "textures", "meshes", "materials"):
            if not self.j[k]:
                del self.j[k]
        js = json.dumps(self.j, separators=(",", ":")).encode()
        js += b" " * (-len(js) % 4)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "wb") as f:
            f.write(struct.pack("<4sII", b"glTF", 2, 12 + 8 + len(js) + 8 + len(self.bin)))
            f.write(struct.pack("<I4s", len(js), b"JSON") + js)
            f.write(struct.pack("<I4s", len(self.bin), b"BIN\0") + bytes(self.bin))


def _geo(g):
    return (np.array(g["verts"], np.float32), np.array(g["normals"], np.float32), np.array(g["uvs"], np.float32),
            np.array(g["faces"], np.uint32))


def avatar(adir, out):
    d = json.load(open(os.path.join(adir, "avatar.json")))
    G = GLB()
    root = G.node(d["name"])
    G.j["nodes"][root]["extras"] = dict(rig=d.get("rig", "R6"), height=d.get("height", 1.0), root_part=d.get("root_part", "Torso"),
                                        joint_names=list(d["parts"]))
    tex_cache, joints, meshes = {}, {}, {}

    def tex(name, pil=None):
        if name not in tex_cache:
            tex_cache[name] = G.image(pil or Image.open(os.path.join(adir, name)).convert("RGBA"))
        return tex_cache[name]

    order = sorted(d["parts"], key=lambda k: d["parts"][k]["parent"] is not None)
    for pn in order:
        p = d["parts"][pn]
        t = p["texture"]
        if t == "body.png" or t.startswith("limb_"):
            mat = G.material("%s_%s" % (d["name"], t[:-4]), tex(t))
        else:    # head: skin colour + face decal composited (how Roblox draws it)
            face = Image.open(os.path.join(adir, t)).convert("RGBA")
            skin = Image.new("RGBA", face.size, tuple(int(round(c * 255)) for c in p["color"][:3]) + (255,))
            mat = G.material(d["name"] + "_head", tex(t, Image.alpha_composite(skin, face)))
        if p["parent"] is None:
            jn = G.node(pn, root, [p["center"][0], p["center"][1] + 3.0, p["center"][2]])
            mt = [0, 0, 0]
        else:
            jn = G.node(pn, joints[p["parent"]], p["pivot"])
            mt = [c - q for c, q in zip(p["center"], p["pivot"])]
        v, n, uv, f = _geo(p)
        meshes[pn] = G.node(pn + "_mesh", jn, mt, G.mesh(d["name"] + "_" + pn, v, n, uv, f, mat))
        joints[pn] = jn
    for a in d.get("accessories", []):
        tint = list(a["tint"][:3]) + [1.0]
        mat = G.material("%s_acc_%s" % (d["name"], a["id"]), tex(a["texture"]) if a["texture"] else None, tint, 0.7, double=True)
        v, n, uv, f = _geo(a)
        G.node(a["name"], meshes[a["part"]], None, G.mesh(a["name"], v, n, uv, f, mat))
    G.save(out)


def model(mdir, out):
    z = np.load(os.path.join(mdir, "model.npz"))
    meta = json.load(open(os.path.join(mdir, "model.json")))
    G = GLB()
    root = G.node(meta.get("name", os.path.basename(mdir)))
    G.j["nodes"][root]["extras"] = dict(id=meta["id"], size_studs=meta["size_studs"])
    for kind in ("solid", "neon"):
        if kind + "_f" not in z.files:
            continue
        v, f, c = z[kind + "_v"], z[kind + "_f"], z[kind + "_c"]
        if not len(f):
            continue
        # per-face colours -> unshared vertices
        pos = v[f].reshape(-1, 3)
        e1, e2 = v[f][:, 1] - v[f][:, 0], v[f][:, 2] - v[f][:, 0]
        fn = np.cross(e1, e2)
        fn /= np.maximum(np.linalg.norm(fn, axis=1, keepdims=True), 1e-12)
        nrm = np.repeat(fn, 3, 0)
        col = np.repeat(c, 3, 0)
        mat = G.material(kind, None, (1, 1, 1, 1), 0.7 if kind == "solid" else 0.4,
                         emissive=None if kind == "solid" else (0.6, 0.6, 0.6))
        G.node(kind, root, None, G.mesh(kind, pos, nrm, None, np.arange(len(pos), dtype=np.uint32), mat, col))
    G.save(out)


def main():
    what = sys.argv[1] if len(sys.argv) > 1 else "all"
    n = 0
    if what in ("all", "avatars"):
        for base in ("avatars_classic",):
            for name in sorted(os.listdir(os.path.join(ROOT, "assets", base))):
                a = os.path.join(ROOT, "assets", base, name)
                if os.path.exists(os.path.join(a, "avatar.json")):
                    avatar(a, os.path.join(OUT, "avatars", name + ".glb"))
                    n += 1
        print("avatars:", n)
    if what in ("all", "models"):
        m = 0
        for mid in sorted(os.listdir(os.path.join(ROOT, "assets", "models"))):
            md = os.path.join(ROOT, "assets", "models", mid)
            if os.path.exists(os.path.join(md, "model.npz")):
                try:
                    model(md, os.path.join(OUT, "models", mid + ".glb"))
                    m += 1
                except Exception as e:
                    print("model", mid, "skipped:", e)
        print("models:", m)
    if what == "all":
        for f in ("r6.json", "r15.json"):
            os.makedirs(os.path.join(OUT, "anims"), exist_ok=True)
            shutil.copy(os.path.join(ROOT, "assets", "anims", f), os.path.join(OUT, "anims", f))
        shutil.copytree(os.path.join(ROOT, "assets", "generated", "faces"), os.path.join(ROOT, "tse", "assets", "faces"), dirs_exist_ok=True)
        print("anims + faces copied")


if __name__ == "__main__":
    main()
