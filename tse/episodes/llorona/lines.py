"""Guion de EXPEDIENTE 002: LA LLORONA con tiempos. Fuente única para animación, subtítulos y audio.
Cada intervención tiene una VENTANA (t0..t1) = palabras/WPS + respiro. Las voces definitivas (ElevenLabs) deben caber en su ventana
(si una locución dura más, acelerar 5-10 % en ElevenLabs; hay holgura de 0.3 s por línea). Cambiar un texto = volver a ejecutar este módulo."""
import json, os, re
WPS = 3.2          # palabras por segundo (~190 ppm: ritmo dinámico; en ElevenLabs usar velocidad ~1.1)
BREATH = 0.18
# (id, hablante, texto, pausa_antes_s, ventana_fija_s o None)
LINES = [
 ("s1a","AMARU","En este pueblo, cuando se escucha a una mujer llorar por las noches, las madres corren a buscar a sus hijos.",0.6,None),
 ("s1b","AMARU","Porque aquí vive La Llorona, un alma en pena que se roba a los niños creyendo que son los suyos.",0.2,None),
 ("s2a","AMARU","Cuando llegué, sus habitantes me contaron historias espeluznantes.",0.7,None),
 ("s2b","AMARU","Una madrugada, doña Carmen encontró a su hija hablando con alguien por la ventana de su habitación.",0.2,None),
 ("s2c","AMARU","Cuando le preguntó con quién hablaba, la pequeña le respondió que con una señora que estaba buscando a sus hijos.",0.2,None),
 ("s2d","AMARU","Lo aterrador era que su habitación estaba en el segundo piso.",0.5,None),
 ("s3a","AMARU","Otro vecino me contó que una noche escuchó a una mujer llorando junto al río.",0.8,None),
 ("s3b","AMARU","Cuando se acercó para ayudarla, la mujer levantó la cabeza y le preguntó si había visto a sus hijos.",0.2,None),
 ("s3c","AMARU","El hombre salió corriendo y nunca volvió a acercarse al río de noche.",0.4,None),
 ("s4a","AMARU","Según cuenta la leyenda, hace muchos años una mujer perdió a sus hijos en las aguas de un río.",0.9,None),
 ("s4b","AMARU","Desde entonces, su espíritu vaga por las noches, llorando y buscándolos desesperadamente.",0.2,None),
 ("s4c","AMARU","Pero dicen que, cuando encuentra a otros niños, puede confundirlos con los suyos.",0.5,None),
 ("s5a","AMARU","Aquella tarde conocí a Mateo, un niño del pueblo que me aseguró que La Llorona no existía.",0.9,None),
 ("s5b","AMARU","Esa noche, mientras regresábamos a casa, escuchamos un lamento.",0.6,None),
 ("s5c","LLORONA","¡Ay, mis hijos!",0.8,3.4),
 ("s5d","AMARU","Canchita empezó a temblar sobre mi cabeza.",0.3,None),
 ("s5e","AMARU","Mateo se quedó inmóvil.",0.2,None),
 ("s5f","MATEO","Es mi mamá.",0.9,2.4),
 ("s5g","AMARU","Antes de que pudiera detenerlo, salió corriendo hacia el río.",0.3,None),
 ("s5h","AMARU","Cuando llegué, vi algo que jamás podré olvidar.",0.6,None),
 ("s6a","AMARU","Una mujer vestida de blanco sostenía a Mateo de la mano.",0.8,None),
 ("s6b","AMARU","A su alrededor había varios niños completamente empapados, con los rostros pálidos y los ojos completamente negros.",0.2,None),
 ("s6c","AMARU","La mujer sonrió y les dijo.",0.4,None),
 ("s6d","LLORONA","¡Les traje otro hermanito!",0.7,3.2),
 ("s6e","AMARU","Salí corriendo de aquel lugar.",0.5,None),
 ("s7a","AMARU","A la mañana siguiente, Mateo regresó a su casa.",1.0,None),
 ("s7b","AMARU","Todos estaban felices de encontrarlo sano y salvo.",0.2,None),
 ("s7c","AMARU","Pero cuando me acerqué a saludarlo, levantó la mirada.",0.4,None),
 ("s7d","AMARU","Tenía los ojos completamente negros.",0.4,None),
 ("s7e","AMARU","Y me susurró.",0.4,None),
 ("s7f","MATEO","Mi mamá dice que esta noche volverá.",0.9,3.4),
]
CLOSE = [("ojos", 1.4), ("negro", 0.6), ("titulo", 3.0)]   # primer plano de ojos, corte a negro, tarjeta final


def build():
    t, out = 0.0, {}
    for lid, who, text, pre, fixed in LINES:
        t += pre * 0.6
        d = fixed or (len(text.split()) / WPS + BREATH)
        out[lid] = dict(id=lid, speaker=who, text=text, t0=round(t, 2), t1=round(t + d, 2))
        t += d
    for k, d in CLOSE:
        out[k] = dict(id=k, t0=round(t, 2), t1=round(t + d, 2)); t += d
    out["_end"] = round(t, 2)
    return out


TL = build()
def T(i): return TL[i]["t0"]
def E(i): return TL[i]["t1"]
DURATION = TL["_end"]

if __name__ == "__main__":
    json.dump(TL, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "timeline.json"), "w"), ensure_ascii=False, indent=1)
    print("duración total %.1f s = %d fotogramas a 30 fps" % (DURATION, round(DURATION * 30)))
    for k, v in TL.items():
        if k != "_end" and "speaker" in v and k[:2] in ("s1", "s5", "s6", "s7"): print(k, v["speaker"], v["t0"], v["t1"])
