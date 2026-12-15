"""Audio del episodio SIN voces: stems independientes (music, ambience, sfx) + mezcla de referencia. Uso: python3 tse/audio/make_audio.py <episode_dir> <bake.json> <outdir>
Todo determinista (semilla fija). Las voces de ElevenLabs se añaden como 4.º stem 'voces.wav' (vacío aquí)."""
import sys, os, json, glob, numpy as np, soundfile as sf
from scipy import signal
SR = 48000; rng = np.random.default_rng(7)
ep, bakef, out = sys.argv[1:4]; os.makedirs(out, exist_ok=True)
tl = json.load(open(f"{ep}/timeline.json")); bake = json.load(open(bakef)); X = bake["extras"]
DUR = len(bake["frames"]) / bake["fps"]; N = int(DUR * SR)
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "assets", "sfx")
def T(i, k="t0"): return tl[i][k]
St = [0, T("s1b", "t1"), T("s2d", "t1"), T("s3c", "t1"), T("s4c", "t1"), T("s5h", "t1"), T("s6e", "t1"), DUR]
def load(n):
    x, sr = sf.read(f"{R}/{n}.wav", dtype="float32"); x = x.mean(1) if x.ndim > 1 else x
    if sr != SR: x = signal.resample_poly(x, SR, sr)
    return x
def lp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, "low", fs=SR, output="sos"), x)
def hp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, "high", fs=SR, output="sos"), x)
def bp(x, a, b): return signal.sosfilt(signal.butter(2, [a, b], "band", fs=SR, output="sos"), x)
def noise(n): return rng.standard_normal(n).astype(np.float32)
def put(buf, x, t, g=1.0):
    i = int(t * SR)
    if i >= len(buf) or i < 0: return
    j = min(len(buf), i + len(x)); buf[i:j] += x[:j - i] * g
def env(n, a, r):
    e = np.ones(n, np.float32); a = max(1, int(a * SR)); r = max(1, int(r * SR)); e[:a] = np.linspace(0, 1, a); e[-r:] *= np.linspace(1, 0, r)[:len(e[-r:])]; return e
def curve(pts):  # [(t, v)] -> per-sample linear
    ts, vs = zip(*pts); return np.interp(np.arange(N) / SR, ts, vs).astype(np.float32)
# ---------- intensidad por escena (0..1)
inten = curve([(0, .9), (St[1] - .2, .8), (St[1] + .5, .35), (St[2], .5), (St[3], .55), (St[3] + .5, .45), (St[4], .6), (St[4] + .3, .4), (St[5] - 4, .35),
               (St[5] - .2, .85), (St[6] - 12, .55), (St[6] - .5, 1.0), (St[6] + 1, .3), (St[7] - 18, .3), (St[7] - 8, .5), (DUR - 4.5, .9), (DUR - 3.6, 0)])
tt = np.arange(N, dtype=np.float32) / SR
# ---------- MÚSICA: drones graves detunados + pulso + risers + disonancias lentas; silencios estratégicos
m = np.zeros(N, np.float32)
for f, g in [(55, .5), (55.4, .4), (82.4, .22), (110.3, .12)]:
    lfo = 1 + .15 * np.sin(2 * np.pi * (.07 + f * .0007) * tt); m += g * np.sin(2 * np.pi * f * tt + 1.5 * np.sin(2 * np.pi * .11 * tt)) * lfo
dis = lp(noise(N), 900) * .0; m += dis
pad = sum(np.sin(2 * np.pi * f * tt) for f in (233.1, 246.9)) * .035 * (.5 + .5 * np.sin(2 * np.pi * .05 * tt))  # semitono tenso
m = m + pad * inten
m *= (.35 + .65 * inten)
# pulso grave (latido) acelera con la intensidad
t = 0.0
while t < DUR - 4:
    I = float(inten[int(t * SR)])
    if I > .3:
        k = np.exp(-np.arange(int(.35 * SR)) / (.06 * SR)) * np.sin(2 * np.pi * (48 + 20 * np.exp(-np.arange(int(.35 * SR)) / (.05 * SR) * 3)) * np.arange(int(.35 * SR)) / SR)
        put(m, k.astype(np.float32), t, .55 * I); put(m, k.astype(np.float32), t + .22, .3 * I)
    t += 1.5 - .7 * I
def riser(t0, d, g=.5):
    n = int(d * SR); x = bp(noise(n), 300, 5000) * np.linspace(0, 1, n) ** 2.2; x *= np.linspace(.2, 1, n); put(m, x * g, t0)
def hit(t0, g=.9, f=45):
    n = int(2.8 * SR); k = np.arange(n) / SR; x = np.sin(2 * np.pi * f * np.exp(-k * 1.2) * k * 3) * np.exp(-k * 1.6) + lp(noise(n), 400) * np.exp(-k * 5) * .4; put(m, x.astype(np.float32), t0, g)
for k, s in enumerate(St[1:7]): riser(s - 1.6, 1.6, .35); hit(s, .7)
hit(0.0, 1.0)                                   # primer fotograma impactante
riser(T("s5c", "t0") - 2.0, 2.0, .5)            # antes del lamento
riser(T("s6d", "t0") - 1.5, 1.5, .5); hit(T("s6d", "t0") + .3, .8, 38)
riser(DUR - 9.0, 5.0, .55)                      # ojos negros
hit(DUR - 3.6, 1.0, 34)
silent = [(T("s5c", "t0") - .3, T("s5c", "t0") + .9), (T("s6d", "t1") - .2, T("s6d", "t1") + .9), (DUR - 3.6, DUR)]  # silencios estratégicos
sil = np.ones(N, np.float32)
for a, b in silent:
    i, j = int(a * SR), min(N, int(b * SR)); sil[i:j] = np.minimum(sil[i:j], np.concatenate([np.linspace(1, 0, int(.2 * SR)), np.zeros(max(0, j - i - int(.2 * SR)))])[:j - i])
m *= sil
# hit final se escucha tras el corte a negro (queda en el silencio): reponer
hit(DUR - 3.55, .8, 34)
m = lp(m, 7000)
# ---------- AMBIENTE: bucles del repo + viento y agua sintéticos por escena
a = np.zeros(N, np.float32)
def loop(name, t0, t1, g, fade=1.2):
    x = load(name); n = int((t1 - t0) * SR); y = np.resize(x, n).astype(np.float32); y *= env(n, fade, fade); put(a, y, t0, g)
loop("amb_street", 0, St[1] + 1.0, .5); loop("amb_night", St[1] - 1.0, St[2] + 1.0, .7); loop("amb_night", St[2] - 1, St[4] + 1, .75)
loop("amb_park", St[4] - 1, St[5] - 6, .35); loop("amb_night", St[4] - 1, St[5] + 1, .6)
loop("amb_street", St[5] - 1, St[6] + 1, .5); loop("amb_night", St[5] - 1, St[6] + 1, .55)
loop("amb_suburb", St[6] - 1, DUR - 4, .6)
wind = bp(noise(N), 150, 700) * (.35 + .25 * np.sin(2 * np.pi * .13 * tt) + .15 * np.sin(2 * np.pi * .31 * tt)); a += wind * .5 * np.clip(inten + .3, 0, 1) * (tt < St[6])
river = lp(noise(N), 1400) * (.5 + .5 * np.sin(2 * np.pi * .4 * tt + 2 * np.sin(2 * np.pi * .09 * tt))) ** 1.3
rw = curve([(0, 0), (St[3] - .5, 0), (St[3] + 1, 1), (St[5] - 8, 1), (St[5] - 2, 0), (St[5] + 2, 0), (St[5] + 5, .5), (St[6] - 1, .9), (St[6] + 1, .1), (DUR, 0)])
a += river * rw * .22
a *= curve([(0, 1), (DUR - 3.7, 1), (DUR - 3.6, 0)]) * 1.0
# ---------- SFX
s = np.zeros(N, np.float32)
def sfx(names, t0, g=1.0, pan=None):
    x = load(names[int(rng.integers(len(names)))]); put(s, x, t0, g)
g_ = lambda p, n: [f"{p}_{i}" for i in range(n)]
for k, v in X["fx"]["shutter"].items():
    if k.endswith("_0"): sfx(g_("wood_knock", 5), v - .02, .9); sfx(g_("door_close", 4), v + .1, .45)
for d, ev in X["fx"]["door"].items():
    for tm, st in ev: sfx(g_("door_open", 2) if st else g_("door_close", 4), tm, .9)
# pasos de carrera (madres/niños escena 1) y pasos de Amaru: del bake, por zancada de cada actor visible
frames = bake["frames"]; fps = bake["fps"]; last = {}; stepc = {}
for i, fr in enumerate(frames):
    for nm, st in fr["actors"].items():
        p = last.get(nm)
        if p is not None:
            dx = np.hypot(st["loc"][0] - p[0], st["loc"][1] - p[1]) * fps
            if dx > 1.5 and i - stepc.get(nm, -99) >= (4 if dx > 6 else 8):
                stepc[nm] = i; t0 = i / fps; sfx(g_("step_concrete", 5), t0, min(.5, .12 + dx * .02) * (.8 if nm.startswith(("n", "m", "a")) else .6) * (1 if t0 < St[5] - 9 or t0 > St[5] else .5))
        last[nm] = st["loc"]
# whooshes en cortes de cámara rápidos (escena 1 y huida)
prev = None
for i, fr in enumerate(frames):
    c = np.array(fr["cam"]["pos"])
    if prev is not None and np.linalg.norm(c - prev) > 6 and (i / fps < St[1] + 1 or St[6] - 14 < i / fps < St[6] + 3): sfx(g_("whoosh", 3), i / fps - .05, .35)
    prev = c
# Llorona: sonidos NO verbales (agua goteando, tela) — el lamento/voz lo pone el dueño
def drip(t0, g=.5):
    n = int(.4 * SR); k = np.arange(n) / SR; f = 1400 + 500 * np.exp(-k * 25); x = np.sin(2 * np.pi * f * k) * np.exp(-k * 18); put(s, x.astype(np.float32), t0, g)
for t0 in np.arange(St[5] + 3, St[6] - 4, 1.4): drip(t0 + rng.random() * .5, .18)
for t0 in np.arange(St[4] + 3, St[5] - 2, 2.2): drip(t0 + rng.random(), .12)
splash = lambda t0, g=.6: put(s, (hp(lp(noise(int(.9 * SR)), 3500), 300) * np.exp(-np.arange(int(.9 * SR)) / SR * 4)).astype(np.float32), t0, g)
splash(T("s5h", "t0") - .2, .5); splash(St[5] + 1.0, .6)
# "los juguetes flotando" escena 4: chapoteo suave; golpe suave en la ventana de la niña
for t0 in np.arange(St[3] + 2, St[4] - 1, 2.4): splash(t0 + rng.random(), .15)
sfx(g_("wood_knock", 5), T("s2c", "t0") + .6, .5); sfx(g_("wood_knock", 5), T("s2c", "t0") + 1.0, .5)
sfx(g_("ui_scratch", 5), T("s7e", "t0") + 0.2 if "s7e" in tl else DUR - 6, .0)
sfx(["bodyfall_0"], T("s6e", "t0") - .3, .0)
# -------- salida
for nm, x in [("music", m), ("ambience", a), ("sfx", s)]:
    x = np.clip(x, -1, 1) if nm != "music" else x; pk = np.abs(x).max() + 1e-9
    tgt = {"music": .6, "ambience": .5, "sfx": .8}[nm]; x = (x / pk * tgt).astype(np.float32); sf.write(f"{out}/{nm}.wav", x, SR, subtype="PCM_16"); globals()[nm + "_"] = x
sf.write(f"{out}/voces.wav", np.zeros(N, np.float32), SR, subtype="PCM_16")   # placeholder: reemplazar por la locución final
mix = music_ * .75 + ambience_ * .9 + sfx_ * .8; mix = mix / max(1, np.abs(mix).max() / .92); sf.write(f"{out}/mezcla_sin_voces.wav", mix.astype(np.float32), SR, subtype="PCM_16")
print("ok", DUR, {k: round(float(np.abs(v).max()), 2) for k, v in [("music", music_), ("amb", ambience_), ("sfx", sfx_)]})
