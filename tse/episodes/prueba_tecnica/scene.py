"""TECHNICAL test scene, 10 s, GENERIC placeholder characters only (nino_a, nino_b, fantasma). NOT the channels' characters.
Amaru, Canchita, Teo and Rayo must only be added from their approved references. World: x right, y toward the camera, z up."""
import os, sys
B = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "bounce")
sys.path[:0] = [os.path.join(B, "core"), os.path.join(B, "moves"), os.path.join(B, "camera")]
import anim, shots as C, walk as W, act as A  # noqa

LOOK = "cinematic"
SET = "pueblo_noche"
DUR = 10.0


def build():
    S = anim.Scene("prueba_tecnica", duration=DUR, set_name=SET)
    S.look = LOOK
    na = S.actor("nino_a", avatar="milo", x=-3.2, y=-21.0, yaw=0)      # stand-in
    nb = S.actor("nino_b", avatar="mia", x=3.0, y=-23.0, yaw=0)     # stand-in
    gh = S.actor("fantasma", avatar="mom", x=0.0, y=-30.0, yaw=0)      # base body; dress/hair/veil added by the renderer
    for a in (na, nb):
        a.face(0.0, "neutral")
    gh.show(0.0, False)

    # --- the kids walk toward the camera, then stop
    W.walk(na, 0.0, -3.2, -5.0, scene=S, gait="walk")
    W.walk(nb, 0.1, 3.0, -6.5, scene=S, gait="walk")
    nb.face(1.0, "talk"); nb.face(1.9, "neutral")
    # --- 2.9 s: they hear something
    na.face(2.9, "worried"); A.look(na, 2.9, turn=-55, nod=-5, scene=S)
    nb.face(3.6, "sus");     A.look(nb, 3.6, turn=45, nod=0, scene=S)
    # --- 4.2 s: terror
    na.face(4.2, "terror"); nb.face(4.3, "terror")
    A.shock(na, 4.2, face="terror", scene=S); A.shock(nb, 4.3, face="terror", scene=S)
    A.look(na, 4.6, turn=0, nod=0, scene=S); A.look(nb, 4.6, turn=0, nod=0, scene=S)

    # --- La Llorona appears behind them and glides toward the camera
    gh.show(4.7, True)
    gh.key(4.7, {"root.z": 1.1, "arms.swing": 85, "head.tilt": 14, "head.nod": 8})
    gh.key(4.7, {"root.x": 0.0, "root.y": -31.0, "root.yaw": 0}, "linear")
    gh.key(8.9, {"root.x": 0.5, "root.y": -3.0}, "linear")
    gh.key(5.6, {"root.z": 1.5}, "smooth"); gh.key(6.6, {"root.z": 1.0}, "smooth"); gh.key(7.8, {"root.z": 1.5}, "smooth")
    gh.key(8.9, {"head.tilt": -10, "arms.swing": 95}, "smooth")
    gh.face(4.7, "sob")

    # --- they scream and run toward the camera
    na.face(7.0, "scream"); nb.face(7.0, "scream")
    W.walk(na, 7.5, -1.5, 16.0, scene=S, gait="run", stop_at_end=False)
    W.walk(nb, 7.6, 4.0, 17.0, scene=S, gait="run", stop_at_end=False)

    # --- montage: 9 shots in 10 s
    C.shot(S, 0.0, [na, nb], size="wide", height="ground", az=0, move="push", amount=0.25)
    C.shot(S, 1.5, [na, nb], size="medium", height="chest", az=18, move="hold")
    C.shot(S, 2.9, na, size="close", height="chest", az=-12, move="push", amount=0.15)
    C.shot(S, 3.6, nb, size="close", height="chest", az=14, move="push", amount=0.15)
    C.shot(S, 4.4, [na, nb], size="wide", height="shoulder", az=180, world_az=True, move="hold")
    C.shot(S, 5.4, gh, size="medium", height="ground", az=0, move="push", amount=0.5, roll=0.08)
    C.shot(S, 6.7, na, size="xclose", height="chest", az=8, move="push", amount=0.1)
    C.shot(S, 7.4, [na, nb], size="wide", height="chest", az=0, move="hold")
    cam = C.shot(S, 8.6, gh, size="xclose", height="chest", az=0, move="push", amount=0.3)
    C.shake(cam, 8.6, 10.0, amp=0.5)
    return S
