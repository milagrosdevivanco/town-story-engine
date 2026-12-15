"""EXPEDIENTE 002: LA LLORONA, animación completa (≈131 s, 30 fps). Usa bounce/core+moves+camera y los tiempos de lines.py.
Mundo (ejes Blender): x derecha, y hacia la cámara por defecto, z arriba. Calle del pueblo a lo largo de Y (iglesia en y=-94); río en y≈-250 (agua y<-250).
Puertas 'L<y>'/'R<y>' y postigos '<puerta>_<0|1>' definidos en tse/web/sets.js (LY, RY)."""
import os, sys
B = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "bounce")
sys.path[:0] = [os.path.join(B, "core"), os.path.join(B, "moves"), os.path.join(B, "camera"), os.path.dirname(os.path.abspath(__file__))]
import anim, shots as C, walk as W, act as A, use as U  # noqa
from lines import TL, DURATION

def t(k): return TL[k]["t0"]
def e(k): return TL[k]["t1"]

S = None; FX = {"shutter": {}, "door": {}}; SPEAK = {}; CUY = {}; LOOKS = [[0, "night"]]; DOFOFF = []

def new(name, avatar, x, y, yaw, t0=0.0, t1=None, z=None, alive=True):
    a = S.actor(name, avatar=avatar, x=x, y=y, yaw=yaw)
    if t0 > 0: a.show(0.0, False); a.show(t0, True)
    if t1 is not None: a.show(t1, False)
    if z is not None: a.key(0.0, {"root.z": z})
    if alive: U.alive_layer(a, t0, t1 or DURATION)
    return a

def door(did, t_open, t_close): FX["door"].setdefault(did, []).extend([[round(t_open, 2), 1], [round(t_close, 2), 0]])
def shut(did, tt): FX["shutter"][did + "_0"] = round(tt, 2); FX["shutter"][did + "_1"] = round(tt + 0.12, 2)
def talk(name, a, b): SPEAK.setdefault(name, []).append([round(a, 2), round(b, 2)])
def cuy(name, tt, state): CUY.setdefault(name, []).append([round(tt, 2), state])
def sh(tt, subj, size="medium", height="chest", az=0, move="push", **kw): return C.shot(S, tt, subj, size=size, height=height, az=az, move=move, **kw)
def cam(tt, tx, ty, tz, dist, az=0, el=0, fov=48, push=0.0, dur=1.4, roll=0.0):
    c = S.cut(tt, tx=tx, ty=ty, tz=tz, dist=dist, az=az, el=el, fov=fov, roll=roll)
    if push: c.move(tt, dur, ease="cam", dist=dist * (1 - push))
    return c

def build():
    global S
    S = anim.Scene("llorona", duration=DURATION, set_name="pueblo"); S.look = "cinematic"
    St = {1: 0.0, 2: e("s1b"), 3: e("s2d"), 4: e("s3c"), 5: e("s4c"), 6: e("s5h"), 7: e("s6e")}
    LOOKS.extend([[t("s4a") - 0.3, "origin"], [t("s5a") - 0.4, "dusk"], [t("s5b") - 0.5, "night"], [t("s7a") - 0.3, "morning"]])

    # ======================================================================= ESCENA 1: GANCHO
    gh = new("gh", "llorona", 0, -40, 0, t1=St[2] + 0.2, z=0.9)
    gh.face(0, "threat"); gh.key(0, {"root.y": -40}, "linear"); gh.key(e("s1b") + 0.3, {"root.y": -27}, "linear")
    gh.move(0.2, 1.0, {"arms.swing": 12, "head.tilt": 8}); gh.move(8.0, 1.2, {"arms.swing": 70, "head.tilt": -8})
    runs = [("m1", "madre1", -4.5, -45, "n1", "nino1", -6.4, -46, "L5.5", -6.5, 5.5, 0.2), ("m2", "madre2", 4.8, -50, "n2", "nino2", 6.7, -51, "R2", 6.5, 2.0, 1.6),
            ("m3", "madre3", -4.8, -55, "n3", "nino3", -6.6, -56, "L17", -6.5, 17.0, 3.6)]
    arr = {}
    for m, ma, mx, my, n, na, nx, ny, did, tx, ty, t0 in runs:
        M = new(m, ma, mx, my, 0, t0=t0 - 0.3); N = new(n, na, nx, ny, 0, t0=t0 - 0.3)
        M.face(t0, "terror"); N.face(t0, "scream")
        ta = W.walk(M, t0, tx, ty, scene=S, gait="run"); W.walk(N, t0 + 0.08, tx + (0.6 if tx < 0 else -0.6), ty - 1.4, scene=S, gait="run")
        door(did, ta - 0.5, ta + 0.9); M.show(ta + 0.15, False); N.show(ta + 0.15, False); arr[m] = (ta, did)
    ids = ["L40", "L28.5", "R38", "R26", "L17", "R14", "L5.5", "R2"]
    for k, did in enumerate(ids): shut(did, 3.0 + k * 1.35)
    ta1, ta2, ta3 = arr["m1"][0], arr["m2"][0], arr["m3"][0]
    c = sh(0.0, gh, "xclose", "chest", 0, "push", amount=0.18); C.shake(c, 0.0, 0.95, amp=0.35)
    cam(0.95, 0, -4, 2.5, 36, az=0, el=10, fov=46, push=0.12, dur=1.8)
    sh(2.3, [S.actors[1], S.actors[2]], "medium", "chest", 0, "hold", follow=True)       # m1+n1 run
    cam(3.9, -8.0, 28.5 + 3.1, 4.6, 7.5, az=-90, el=0, fov=44, push=0.1)                   # shutter closing detail
    sh(5.0, [S.actors[3], S.actors[4]], "medium", "chest", 20, "hold", follow=True)          # m2+n2
    cam(6.1, 8.0, 2.0, 2.6, 8.5, az=90, el=2, fov=44, push=0.12)                             # door R2
    cam(7.4, 0, -18, 1.6, 30, az=0, el=2, fov=40, push=0.0)                                    # low empty street, Llorona far
    sh(8.5, S.actors[5], "close", "chest", 0, "push", amount=0.12)                           # m3 terror
    cam(9.1, 8.0, 26.0 + 3.1, 4.6, 7.5, az=90, el=0, fov=44, push=0.1)
    cam(9.9, 0, -10, 1.2, 26, az=0, el=1, fov=36)                                              # lamps + Llorona closer
    cam(10.7, -8.0, 17.0, 3.0, 9.5, az=-90, el=4, fov=44, push=0.12)                          # door L17 slams
    cam(11.7, 0, -4, 3.0, 40, az=0, el=22, fov=46, push=0.15, dur=2.0)                      # high wide empty street
    sh(12.6, gh, "medium", "ground", 0, "push", amount=0.45)
    c = sh(13.7, gh, "xclose", "chest", 0, "push", amount=0.25); C.shake(c, 13.7, St[2], amp=0.4)

    # ======================================================================= ESCENA 2: LA NIÑA DE LA VENTANA
    a2 = new("a2", "amaru", 0, -26, 0, t0=St[2] - 0.1, t1=t("s3a") + 1.8); cuy("a2", 0, "idle"); cuy("a2", t("s2a") + 1.5, "curious")
    c2 = new("c2", "carmen", 3.4, 10, 90, t0=St[2] - 0.1, t1=t("s3a") + 1.8); v2 = new("v2", "vecino", -3.6, 12, -90, t0=St[2] - 0.1, t1=t("s3a") + 1.8)
    a2.face(St[2], "neutral"); ta = W.walk(a2, St[2] + 0.1, 0, 9.5, scene=S, gait="walk")
    c2.face(t("s2a"), "worried"); v2.face(t("s2a"), "sus"); A.point(c2, t("s2b") - 0.8, at_xy=(0, 10), scene=S); A.look(v2, t("s2a") + 2.0, turn=20, nod=0, scene=S)
    ni = new("ni", "nina", -10.4, -8, -90, t0=t("s2b") + 1.2, t1=t("s3a") - 0.2, z=10.1); ni.face(t("s2b") + 1.2, "happy")
    ni.move(t("s2b") + 1.3, 0.6, {"arms.swing": 40, "head.tilt": 6}); A.look(ni, t("s2c") - 0.2, turn=0, nod=-8, scene=S)
    talk("ni", t("s2b") + 1.6, t("s2b") + 4.6); talk("ni", t("s2c") + 0.4, t("s2c") + 1.6); ni.face(t("s2c") + 2.6, "neutral")
    gh2 = new("gh2", "llorona", -4.6, -8, 90, t0=t("s2c") + 0.2, t1=t("s2d") + 2.6, z=10.4); gh2.face(t("s2c") + 0.2, "sorrow")
    gh2.key(t("s2c") + 0.2, {"root.z": 10.2}); gh2.key(t("s2d") + 2.4, {"root.z": 10.9}); gh2.move(t("s2c") + 0.3, 0.8, {"arms.swing": 80})
    sh(St[2], a2, "medium", "chest", 0, "push", follow=True, amount=0.2)
    sh(t("s2a") + 1.9, [a2, c2, v2], "medium", "chest", 0, "hold", world_az=True)
    sh(t("s2b") + 0.0, c2, "close", "chest", 0, "push", amount=0.15)
    cam(t("s2b") + 1.4, -8.6, -8, 12.5, 10, az=-90, el=0, fov=44, push=0.15, dur=2.0)         # girl at the window, from outside
    cam(t("s2b") + 4.2, -9.5, -8, 13.5, 5.4, az=-90, el=0, fov=36, push=0.15)
    cam(t("s2c") + 0.0, -6.5, -8, 12.6, 15, az=-40, el=2, fov=42, push=0.08)                 # girl in the window + the figure outside
    cam(t("s2c") + 2.4, -4.6, -8, 12.3, 4.8, az=-8, el=3, fov=34, push=0.2)
    cam(t("s2c") + 4.4, -8.6, -9, 12.8, 8.5, az=-62, el=0, fov=44, push=0.1)
    cam(t("s2d") + 0.0, -8, -8, 12.5, 20, az=-90, el=0, fov=50, push=0.1, dur=1.0)                                  # start at window ...
    c = cam(t("s2d") + 1.0, -8, -8, 12.8, 22, az=-90, el=-28, fov=48); c.move(t("s2d") + 1.0, 2.2, ease="smooth", dist=28, tz=10.5, el=-17)  # ... reveal: height, no balcony
    DOFOFF.append([t("s2d") + 1.0, t("s2d") + 3.4])

    # ======================================================================= ESCENA 3: EL VECINO
    v3 = new("v3", "vecino", -16, -226, 0, t0=t("s3a") + 1.7, t1=e("s3c") + 0.2)
    g3 = new("g3", "llorona", 5, -247, 180, t0=t("s3a") + 1.7, t1=e("s3c") + 0.2, z=0.5, alive=False)
    g3.face(t("s3a") + 1.7, "plain_sad"); g3.move(t("s3a") + 1.8, 0.8, {"torso.pitch": 22, "head.nod": 38, "arms.swing": 110})
    U.alive_layer(g3, t("s3a") + 1.7, e("s3c"), deg=0.8)
    W.walk(v3, t("s3a") + 2.6, 2.0, -243.5, scene=S, gait="walk"); v3.face(t("s3b"), "worried")
    ty = t("s3b") + 2.9
    g3.move(ty - 0.5, 0.7, {"head.nod": -6, "torso.pitch": 4, "arms.swing": 10}); g3.face(ty, "threat"); A.look(g3, ty, turn=-60, nod=-6, scene=S)
    g3.key(ty + 0.4, {"root.z": 0.9}); v3.face(ty + 0.1, "terror"); A.shock(v3, ty + 0.1, face="terror", scene=S)
    tr = e("s3b") + 0.4; W.walk(v3, tr, -3, -170, scene=S, gait="run", stop_at_end=False); v3.face(tr, "scream")
    g3.key(tr, {"root.y": -247}, "linear"); g3.key(e("s3c"), {"root.y": -246.6}, "linear")
    sh(t("s3a") - 0.35 + 0.0, [a2, v2], "medium", "chest", 90, "push", world_az=True, amount=0.1)
    cam(t("s3a") + 1.7, 0, -246, 3.0, 44, az=0, el=16, fov=44, push=0.1, dur=2.0)             # river wide
    cam(t("s3a") + 3.4, 6.0, -247, 1.6, 7.5, az=-70, el=8, fov=40, push=0.12)                  # side close, weeping
    sh(t("s3b") + 0.2, v3, "medium", "chest", 0, "hold", follow=True)
    cam(t("s3b") + 2.2, 5, -250.5, 2.4, 7.0, az=180, el=4, fov=36, push=0.05)                  # her head, from the water side
    c = sh(ty - 0.1, g3, "close", "chest", 0, "push", amount=0.3); C.shake(c, ty + 0.3, ty + 0.9, amp=0.3)
    sh(ty + 0.8, v3, "close", "chest", 0, "push", amount=0.2)
    sh(tr + 0.0, v3, "medium", "chest", 0, "hold", follow=True)
    cam(tr + 2.2, 2, -247, 3.2, 26, az=0, el=6, fov=40)                                         # she remains, he is gone

    # ======================================================================= ESCENA 4: ORIGEN DE LA LEYENDA (look 'origin')
    mv = new("mv", "llorona_viva", -4, -245.2, 180, t0=t("s4a") + 3.1, t1=t("s4b") + 0.35, z=0.0, alive=False); mv.face(t("s4a") + 3.1, "sob")
    mv.move(t("s4a") + 3.2, 0.8, {"torso.pitch": 18, "arms.swing": 105, "head.nod": 10}); U.alive_layer(mv, t("s4a") + 3.1, t("s4b"), deg=1.2)
    g4 = new("g4", "llorona", -22, -244.5, 90, t0=t("s4b") + 0.35, t1=e("s4c") + 0.1, z=1.0, alive=False); g4.face(t("s4b") + 0.35, "sorrow")
    g4.key(t("s4b") + 0.35, {"root.x": -22, "arms.swing": 75, "head.tilt": 10}, "linear"); g4.key(t("s4b") + 5.5, {"root.x": 10}, "linear")
    g4.key(e("s4b") + 0.3, {"root.x": 4}, "linear"); g4.key(t("s4c") + 3.0, {"root.x": 2.0, "root.yaw": 0}, "smooth")
    k1 = new("k1", "nino1", 24, -238, -90, t0=t("s4c") - 0.1, t1=e("s4c") + 0.1); k2 = new("k2", "nino2", 27, -239, -90, t0=t("s4c") - 0.1, t1=e("s4c") + 0.1)
    k1.face(t("s4c"), "happy"); k2.face(t("s4c"), "happy"); W.walk(k1, t("s4c") - 0.1, 2, -238, scene=S, gait="walk"); W.walk(k2, t("s4c") - 0.1, 5, -239, scene=S, gait="walk")
    g4.face(t("s4c") + 1.2, "tender")
    cam(t("s4a") + 0.0, -1, -262, 0.5, 18, az=0, el=14, fov=40, push=0.08, dur=2.0)             # toys on dark water
    cam(t("s4a") + 1.6, -1, -269, 0.9, 5.5, az=24, el=14, fov=34, push=0.1)                    # doll
    cam(t("s4a") + 2.4, -4, -259, 0.9, 5.0, az=-30, el=12, fov=34, push=0.1)                   # boat
    sh(t("s4a") + 3.2, mv, "medium", "ground", 0, "push", amount=0.25)
    sh(t("s4a") + 5.0, mv, "close", "chest", 0, "push", amount=0.2)
    cam(t("s4b") - 0.4, -4, -246, 2.5, 12, az=60, el=8, fov=34)                                  # hands reach toward the water
    sh(t("s4b") + 0.35, g4, "wide", "ground", 25, "push", amount=0.3)
    sh(t("s4b") + 2.2, g4, "medium", "chest", 70, "hold", follow=True)
    cam(t("s4b") + 3.8, 0, -250, 5.5, 40, az=0, el=12, fov=42, push=0.1, dur=2.0)
    sh(t("s4c") + 0.0, [k1, k2], "medium", "chest", 0, "hold", follow=True)
    sh(t("s4c") + 1.3, g4, "close", "chest", 0, "push", amount=0.3)
    cam(t("s4c") + 3.3, 4, -247, 3.0, 22, az=0, el=4, fov=40, push=0.12)

    # ======================================================================= ESCENA 5: MATEO (tarde -> noche)
    a5 = new("a5", "amaru", -2.2, 14, -90, t0=St[5] - 0.1, t1=t("s5b") - 0.5); cuy("a5", 0, "curious")
    ma = new("ma", "mateo", 2.2, 14, 90, t0=St[5] - 0.1, t1=t("s5b") - 0.5)
    ma.face(t("s5a"), "happy"); a5.face(t("s5a"), "worried"); ma.move(t("s5a") + 1.4, 0.4, {"arms.raise": (35, 35), "arms.swing": 20}); ma.move(t("s5a") + 3.0, 0.5, {"arms.raise": (0, 0), "arms.swing": 0}); ma.face(t("s5a") + 3.0, "sus")
    A.look(a5, t("s5a") + 1.0, turn=18, nod=0, scene=S)
    cam(St[5] + 0.0, 0, 12, 4, 30, az=0, el=7, fov=44, push=0.1, dur=2.5)
    sh(t("s5a") + 1.2, [a5, ma], "medium", "chest", 90, "hold", world_az=True)
    cam(t("s5a") + 2.9, 2.2, 14, 4.0, 6.5, az=62, el=2, fov=34, push=0.12)
    cam(t("s5a") + 4.4, -2.2, 14, 7.2, 4.2, az=-90, el=-3, fov=34, push=0.1)                   # Canchita up close
    # night: walking home, the lament
    a5b = new("a5b", "amaru", -1.5, -10, 0, t0=t("s5b") - 0.5); mb = new("mb", "mateo", 1.6, -10, 0, t0=t("s5b") - 0.5)
    cuy("a5b", t("s5b") - 0.5, "idle"); cuy("a5b", t("s5c"), "curious"); cuy("a5b", t("s5d"), "tremble"); cuy("a5b", t("s5g"), "terror")
    a5b.face(t("s5b") - 0.5, "neutral"); mb.face(t("s5b") - 0.5, "happy")
    tw = t("s5b") - 0.4; W.walk(a5b, tw, -1.5, 22, scene=S, gait="walk"); W.walk(mb, tw + 0.1, 1.6, 22.5, scene=S, gait="walk")
    tc = t("s5c") + 0.1
    for a_ in (a5b, mb): W.turn(a_, tc, 180, scene=S)
    a5b.face(tc, "worried"); mb.face(tc, "shock"); g5 = new("g5", "llorona", 0, -58, 0, t0=t("s5c") - 0.3, t1=e("s5c") + 0.3, z=1.0, alive=False)
    g5.face(t("s5c") - 0.3, "sob"); talk("g5", t("s5c"), e("s5c")); g5.move(t("s5c"), 0.8, {"arms.swing": 85, "head.nod": -20})
    A.look(mb, t("s5e"), turn=0, nod=0, scene=S); mb.face(t("s5e"), "shock"); mb.face(t("s5f") - 0.1, "plain_sad"); talk("mb", t("s5f"), e("s5f"))
    a5b.face(t("s5d"), "terror"); A.shock(a5b, t("s5d"), face="terror", scene=S)
    tg = t("s5g"); a5b.move(tg + 0.1, 0.4, {"arms.swing": 95}); W.walk(mb, tg, 0, -75, scene=S, gait="run", stop_at_end=False); mb.face(tg, "neutral")
    cam(t("s5b") + 0.0, -0.2, 6, 3.2, 12, az=0, el=2, fov=44, push=0.05, dur=2.4)                # they walk toward us
    sh(t("s5c") - 0.4, [a5b, mb], "medium", "chest", 0, "hold")
    cam(t("s5c") + 0.4, 0, 22, 4.0, 11, az=0, el=2, fov=38, push=0.0)                           # behind them, down the dark street
    cam(t("s5c") + 1.9, 0, 22, 4.0, 11, az=0, el=2, fov=38)
    cam(t("s5d") + 0.0, 0, 22, 7.4, 4.6, az=180, el=0, fov=32, push=0.06)                       # Canchita trembling (front)
    sh(t("s5e") + 0.0, mb, "close", "chest", 0, "push", amount=0.2)
    sh(t("s5f") + 0.0, mb, "xclose", "chest", 0, "push", amount=0.1)
    cam(tg + 0.0, 0, 30, 3.6, 26, az=0, el=5, fov=40)
    sh(tg + 1.4, a5b, "medium", "chest", 160, "hold", world_az=True)
    # arrival at the river
    a5r = new("a5r", "amaru", -3, -190, 180, t0=t("s5h") - 0.9, t1=e("s5h") + 0.1); cuy("a5r", t("s5h") - 0.9, "hide"); a5r.face(t("s5h") - 0.9, "worried")
    ta = W.walk(a5r, t("s5h") - 0.9, -3, -231, scene=S, gait="run"); a5r.face(ta, "terror")
    c = cam(t("s5h") - 0.9, 0, -4, 2.8, 12, az=0, el=6, fov=44); c.follow(a5r, lag=0.1, axes="xy")
    sh(t("s5h") + 1.3, a5r, "close", "chest", 180, "push", amount=0.25)

    # ======================================================================= ESCENA 6: LA REVELACIÓN
    g6 = new("g6", "llorona", 0, -249, 0, t0=t("s6a") - 0.6, t1=None, z=0.55, alive=False); g6.face(t("s6a") - 0.6, "sorrow")
    m6 = new("m6", "mateo", 3.4, -249, 0, t0=t("s6a") - 0.6, alive=False); m6.face(t("s6a") - 0.6, "neutral")
    g6.move(t("s6a") - 0.5, 0.6, {"arms.raise": (0, 62)}); m6.move(t("s6a") - 0.5, 0.6, {"arms.raise": (62, 0)}); U.alive_layer(g6, t("s6a"), DURATION, deg=0.8)
    kids = [("o1", "ahog1", -4.6, -252.2), ("o2", "ahog2", -2.4, -254.2), ("o3", "ahog3", 2.4, -254.0), ("o4", "ahog4", 5.6, -252.4)]
    K = []
    for n, av, x, y in kids: k = new(n, av, x, y, 0, t0=t("s6a") - 0.6, z=-0.55, alive=False); k.face(t("s6a") - 0.6, "void"); U.alive_layer(k, t("s6a"), DURATION, deg=0.5); K.append(k)
    a6 = new("a6", "amaru", -1.0, -233, 180, t0=t("s6a") - 0.6, t1=e("s6e") + 0.1); cuy("a6", t("s6a") - 0.6, "terror"); a6.face(t("s6a") - 0.6, "terror")
    g6.face(t("s6c"), "tender"); talk("g6", t("s6d"), e("s6d")); m6.face(t("s6d"), "happy")
    for k in K: A.look(k, t("s6d") + 1.9, turn=-18 if k.name in ("o3", "o4") else 18, nod=0, scene=S)
    W.walk(a6, t("s6e"), -1, -170, scene=S, gait="run", stop_at_end=False); a6.face(t("s6e"), "scream")
    for x_ in [g6, m6] + K: x_.show(St[7] - 0.2, False)
    c = cam(t("s6a") - 0.6, 0, -248, 3.2, 27, az=0, el=5, fov=40, push=0.14, dur=3.0); C.handheld(c, t("s6a") - 0.6, t("s6a") + 1.6, roll=0.6)
    cam(t("s6a") + 1.6, 1.7, -249, 3.4, 4.6, az=0, el=8, fov=34, push=0.1)                       # the joined hands
    sh(t("s6a") + 2.8, m6, "close", "chest", 0, "push", amount=0.15)
    for j, k in enumerate(K): sh(t("s6b") + 0.2 + j * 1.55, k, "close", "chest", 0, "push", amount=0.18)
    cam(t("s6b") + 6.5 - 0.3, 0.6, -251, 3.0, 22, az=0, el=4, fov=40, push=0.1, dur=2.2)
    sh(t("s6c") + 0.0, g6, "close", "chest", 0, "push", amount=0.22)
    sh(t("s6d") + 0.0, g6, "xclose", "chest", 8, "push", amount=0.1)
    cam(t("s6d") + 1.7, 0.6, -251, 3.0, 24, az=0, el=3, fov=40)                                  # heads turn toward Mateo
    c = sh(t("s6e") + 0.0, a6, "medium", "chest", 0, "hold", follow=True); C.shake(c, t("s6e"), e("s6e"), amp=0.5)
    c = cam(t("s6e") + 1.3, 0, 5, 7.4, 4.2, az=0, el=2, fov=34); C.shake(c, t("s6e") + 1.3, St[7], amp=0.7); c.follow(a6, lag=0.05, axes="xy")

    # ======================================================================= ESCENA 7: EL FINAL (mañana)
    m7 = new("m7", "mateo", 5.4, 14, 90, t0=St[7] - 0.1, alive=True); m7.face(St[7], "neutral"); m7.move(St[7] + 0.1, 0.5, {"head.nod": 14})
    f1 = new("f1", "madre2", 4.0, 16.8, 90, t0=St[7] - 0.1); f2 = new("f2", "vecino", 4.2, 11.4, 90, t0=St[7] - 0.1)
    f1.face(St[7], "happy"); f2.face(St[7], "happy")
    for f_ in (f1, f2): f_.move(St[7] + 0.4, 0.4, {"arms.swing": 60, "arms.raise": (20, 20)}); f_.move(t("s7b") + 0.8, 0.4, {"arms.swing": 130})
    a7 = new("a7", "amaru", -7, 4, -90, t0=St[7] - 0.1); cuy("a7", 0, "idle"); cuy("a7", t("s7d"), "tremble"); a7.face(St[7], "neutral")
    ta = W.walk(a7, t("s7a") + 0.6, -1.0, 13.2, scene=S, gait="walk"); A.wave(a7, t("s7c") - 0.6, face="happy", scene=S)
    A.look(m7, t("s7c") + 0.5, turn=0, nod=-3, scene=S)
    m7.face(t("s7d"), "void"); m7.face(t("s7e") + 0.2, "void_smile"); a7.face(t("s7d"), "terror"); talk("m7", t("s7f"), e("s7f"))
    f1.face(t("s7d"), "happy")
    cam(St[7] + 0.0, 0, 14, 4.5, 34, az=0, el=6, fov=44, push=0.12, dur=2.5)
    sh(t("s7a") + 1.7, [m7, f1, f2], "medium", "chest", 90, "hold", world_az=True)
    sh(t("s7b") + 0.2, a7, "medium", "chest", 90, "push", world_az=True, amount=0.12)
    sh(t("s7c") + 0.0, m7, "close", "chest", 0, "push", amount=0.18)
    sh(t("s7d") + 0.0, m7, "xclose", "chest", 0, "push", amount=0.25)
    sh(t("s7e") + 0.0, [a7, m7], "medium", "chest", 0, "hold", world_az=True)
    sh(t("s7f") + 0.0, m7, "close", "chest", 0, "push", amount=0.15)
    cam(t("ojos"), 5.4, 14, 3.9, 2.4, az=90, el=0, fov=34, push=0.1, dur=1.2)                    # extreme close-up of the black eyes

    DOFOFF.extend([[0, 0.0]])
    return S


def EXTRA():
    return dict(looks=LOOKS, fx=FX, speak=SPEAK, cuy=CUY, dof_off=DOFOFF,
                black=[[round(e("ojos"), 2), round(DURATION, 2)]],
                title=[[round(t("titulo"), 2), round(DURATION, 2), "EXPEDIENTE 002", "LA LLORONA", "CASO ABIERTO"]],
                voices=[dict(id=v["id"], speaker=v["speaker"], t0=v["t0"], t1=v["t1"], text=v["text"]) for v in TL.values() if isinstance(v, dict) and "speaker" in v])
