"""SRT + tabla de tiempos + guion con códigos de tiempo desde timeline.json. Uso: python3 make_subs.py <episode_dir> <outdir>"""
import sys, json, csv, textwrap
ep, out = sys.argv[1:3]; tl = json.load(open(f"{ep}/timeline.json")); L = [v for v in tl.values() if isinstance(v, dict) and "text" in v] if isinstance(tl, dict) else tl
L.sort(key=lambda v: v["t0"])
def ts(t): h, r = divmod(t, 3600); m, r = divmod(r, 60); return f"{int(h):02}:{int(m):02}:{int(r):02},{int(round((r % 1) * 1000)):03}"
def tc(t): return f"{int(t // 60):02}:{t % 60:05.2f}"
srt, n = [], 1
for v in L:
    w = v["text"].split(); chunks, cur = [], []
    for x in w:
        cur.append(x)
        if len(" ".join(cur)) > 30 or x.endswith((".", "?", "!", "»")) and len(cur) > 2: chunks.append(cur); cur = []
    if cur: chunks.append(cur)
    tot = sum(len(c) for c in chunks); t = v["t0"]; span = (v["t1"] - v["t0"]) - 0.12
    for c in chunks:
        d = span * len(c) / tot; txt = textwrap.fill(" ".join(c), 22)
        if v["speaker"] != "AMARU": txt = f"{v['speaker'].title()}: " + txt if False else txt
        srt.append(f"{n}\n{ts(t)} --> {ts(t + d - 0.03)}\n{txt}\n"); n += 1; t += d
open(f"{out}/episodio.srt", "w", encoding="utf-8").write("\n".join(srt))
with open(f"{out}/tiempos.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f); w.writerow(["id", "personaje", "inicio_s", "fin_s", "ventana_s", "texto"])
    for v in L: w.writerow([v["id"], v["speaker"], round(v["t0"], 2), round(v["t1"], 2), round(v["t1"] - v["t0"], 2), v["text"]])
md = ["# EXPEDIENTE 002 — LA LLORONA · Guion con códigos de tiempo", "", "Las voces definitivas deben **caber en su ventana** (inicio→fin). Si una locución dura más, acelerar 5-10 % en ElevenLabs. Los movimientos de boca se disparan en esas ventanas; si cambian, editar `tse/episodes/llorona/lines.py` y re-renderizar solo esos planos.", "",
      "| ID | Personaje | Inicio | Fin | Ventana | Texto |", "|---|---|---|---|---|---|"]
md += [f"| {v['id']} | {v['speaker']} | {tc(v['t0'])} | {tc(v['t1'])} | {v['t1'] - v['t0']:.1f} s | {v['text']} |" for v in L]
open(f"{out}/guion_tiempos.md", "w", encoding="utf-8").write("\n".join(md) + "\n")
print(len(L), "lineas;", n - 1, "subtitulos")
