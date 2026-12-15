# ESTADO ACTUAL (actualizar al final de cada sesión)
Última actualización: 2026-12-15 | rama `tse-threejs-engine` | commit base `5af424b`

## Hecho y verificado
- Entorno medido: 4 vCPU, 15 GB, sin GPU; WebGL2/Chromium 158/Three r187/ffmpeg 6.1 funcionan.
- Prueba 5 s, 1080x1920, 30 fps (H.264, 150 fotogramas, 7 MB): **147 ms/fotograma con 4 navegadores separados** (23 s total). Entregada al dueño.
- Blender medido: ~37 s/fotograma/proceso a 540x960 en CPU (demo de 11,9 s no terminó en 23 min). Descartado.
- Conversión a GLB: 33 personajes + 32 objetos OK (`tse/convert/to_glb.py`); anims r6/r15 y caras copiadas. Originales intactos.
- Animación reutilizada: `tse/bake.py` hornea escenas del sistema Python existente. Escena técnica `prueba_tecnica` (10 s, 9 planos, personajes genéricos) hornea OK, **sin renderizar aún**.
- GitHub: escritura confirmada; rama subida. ZIP autónomo entregado (código + GLB).

## Decisiones técnicas
- Mantener Python para animación; Three.js solo dibuja. Convenciones de ejes en README.
- Render en N navegadores independientes (no páginas del mismo navegador).
- GLB no se versiona (120 MB, regenerable); Three.js sí (5 MB) para ser autónomo.
- Documentos TSE en `tse/` y no en la raíz para no pisar los originales; el `CLAUDE.md` raíz apunta a `tse/CLAUDE.md`.

## Pendiente / problemas conocidos
- **Bloqueante**: no existen en el repo Amaru, Canchita, Teo ni Rayo. El dueño debe entregar bibliotecas y referencias aprobadas (imágenes/modelos). Hasta entonces, solo genéricos.
- La voz gratuita de Microsoft está bloqueada en la red del sandbox (usar ElevenLabs en producción; Kokoro offline funciona pero no se usa).
- Falta el desplazamiento de lente `sx,sy` verificado; las props/efectos/objetos sostenidos (`held`, `effects`, `props`) del bake no se renderizan aún.
- Bug del motor original: si falla la voz queda un `vo_raw.mp3` vacío que bloquea el reintento (borrarlo). No afecta a TSE.
- El clon `git` es superficial; el seguimiento remoto se registra con `git fetch origin +refs/heads/<rama>:refs/remotes/origin/<rama>`.

## Próximos pasos (en orden; marcar al completar)
1. [ ] `tse/web/engine.js`: cargar GLB, aplicar bake (convenciones en README), expresiones, cámara, looks classic/cinematic.
2. [ ] `tse/web/sets/pueblo_noche.js` (casas de adobe, iglesia, fuente, papel picado, farolas, niebla de suelo) y `classic_town.js` (portar el entorno de `tse/prototype/scene.html`).
3. [ ] `tse/render_shots.js`: render por planos, guardado por fotograma, reanudación, hash por plano, reintentos, concat con ffmpeg.
4. [ ] Postproceso cinematográfico (BokehPass, bloom, viñeta, grano) y medir ms/fotograma; si es lento, DOF a media resolución.
5. [ ] **Prueba cinematográfica 10 s** con `prueba_tecnica` (genéricos): noche, niebla, aparición, primeros planos, sombras, DOF. Registrar tiempo real y entregar MP4.
6. [ ] Entrada ElevenLabs (mp3 + tiempos por palabra -> subtítulos y labial por cara `talk`).
7. [ ] Biblioteca de cámaras/luces/efectos; solo lo que pidan los próximos episodios.
8. [ ] Con las referencias aprobadas: crear personajes de Amaru/Canchita/Teo/Rayo (GLB propio por canal, sin mezclar).
No producir La Llorona completa hasta orden expresa.

## EXP002 La Llorona (producido, dic 2026)
- Fuente: `tse/episodes/llorona/{lines.py,escena.py}`; `python3 tse/episodes/llorona/lines.py` -> timeline.json (130.6 s, 3917 fotogramas, 81 planos).
- Flujo: `python3 tse/bake.py tse/episodes/llorona/escena.py tse/work/llorona/bake.json` (~86 s) -> `node tse/render_shots.js tse/work/llorona/bake.json --res 1080x1920 --workers 4` (16 min; solo re-renderiza planos cambiados; `--pick` para baja resolución) -> `python3 tse/audio/make_audio.py tse/episodes/llorona tse/work/llorona/bake.json <out>` y `make_subs.py` -> ffmpeg (crf 27, ~53 MB).
- Motor: rigs procedurales Roblox (`web/rig.js`), pueblo+río (`web/sets.js`), post (bokeh/bloom/grade) en `web/engine.js`. Luz de relleno ligada a la cámara en todos los looks.
- Pendiente/limitaciones: duración 130.6 s (>120 objetivo); voces las pone el dueño (ventanas en `guion_tiempos.md`); audio no escuchado por Claude; revisar visualmente planos con cámara cerca de la Llorona en la escena 2 y zonas muy oscuras del río (horizonte negro); Teo/Rayo sin referencias.
- Los MP4 y fotogramas NO van en git (`tse/work/`, `entregas/`); salen del ZIP/entrega.
