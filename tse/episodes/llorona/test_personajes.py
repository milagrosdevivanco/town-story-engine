"""Comprobación de personajes (1 s): Amaru+Canchita de frente, primer plano, reparto."""
import os, sys
B = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "bounce")
sys.path[:0] = [os.path.join(B, "core"), os.path.join(B, "moves"), os.path.join(B, "camera")]
import anim, shots as C
LOOK = "morning"
def build():
    S = anim.Scene("test", duration=0.5, set_name="x")
    cast = [("amaru", -4.5), ("mateo", -2.5), ("llorona", 0.0), ("carmen", 2.6), ("ahog1", 4.4), ("nina", 5.8), ("vecino", 7.4)]
    A = {}
    for n, x in cast: A[n] = S.actor(n, avatar=n if n != "llorona" else "llorona", x=x, y=-10 + abs(x) * 0.0, yaw=0)
    A["amaru"].face(0, "neutral"); A["llorona"].face(0, "threat"); A["ahog1"].face(0, "void"); A["carmen"].face(0, "worried"); A["vecino"].face(0, "neutral")
    for n in ("mateo", "nina"): A[n].face(0, "happy")
    C.shot(S, 0.0, [A[n] for n, _ in cast], size="wide", height="chest", az=0, move="hold")
    C.shot(S, 0.1, A["amaru"], size="medium", height="chest", az=15, move="hold")
    C.shot(S, 0.2, A["amaru"], size="xclose", height="chest", az=-10, move="hold")
    C.shot(S, 0.3, A["llorona"], size="close", height="chest", az=0, move="hold")
    C.shot(S, 0.4, [A["mateo"], A["ahog1"]], size="medium", height="chest", az=0, move="hold")
    return S
EXTRA = {"looks": [[0, "morning"]], "cuy": {"amaru": [[0, "curious"]]}}
