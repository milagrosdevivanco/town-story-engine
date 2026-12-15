# TSE (Town Story Engine 3D): instrucciones permanentes para cualquier sesión o cuenta de Claude

Lee en este orden y NADA más hasta necesitarlo: 1) este archivo, 2) `ESTADO_ACTUAL.md`, 3) `BIBLIOTECAS.md`, 4) `README.md` (solo si tocas el motor).
Rama de trabajo: `tse-threejs-engine`. `main` y la carpeta raíz (Blender) son el respaldo original: **no modificar ni borrar**.

## Objetivo del dueño
El dueño trabaja desde un iPad con dos cuentas de Claude. Quiere dar un guion y recibir un MP4 vertical 1080x1920 a 30 fps, producido
en la nube, sin GPU, con el mínimo consumo de IA. Dos canales independientes que comparten tecnología pero no personajes ni identidad:
- **SOY AMARU**: solo Amaru y Canchita (Yuri y la abuela están retirados).
- **SOMOS TEO Y RAYO**: sus personajes y estética aprobados.
Estilos: **Roblox Classic** (humor absurdo, color, montaje rápido) y **Roblox Cinematic** (terror/misterio, luz, sombras, niebla, profundidad de campo). Nada de Minecraft, LEGO ni Pixar.

## Reglas duras
1. **No usar sustitutos** para Amaru, Canchita, Teo ni Rayo. Amaru y Canchita YA están construidos (procedural, `tse/web/rig.js`) según la referencia aprobada del dueño (3 vistas); no rehacerlos. Teo y Rayo: aún sin referencias; no inventarlos.
2. Sin servicios de pago ni créditos externos. Prohibido Higgsfield y Seedance. Voces definitivas: ElevenLabs (clave solo en `keys.env`, nunca en el chat ni en git).
3. Episodio EXP002 La Llorona: PRODUCIDO (ver ESTADO_ACTUAL). Las voces las hace el dueño con ElevenLabs; no generar ni instalar TTS. Entregar siempre: MP4 con audio sin voces, MP4 limpio sin audio, subtitulado, SRT, tabla de tiempos, stems.
4. Blender: descartado (37 s/fotograma en CPU). No investigarlo más. Sus archivos se conservan solo como respaldo/fuente.
5. No reconstruir lo que ya existe: reutilizar `bounce/core|moves|camera` (animación) y convertir assets con `tse/convert/to_glb.py`.
6. No sobrescribir destructivamente originales. Los cambios a archivos raíz solo se añaden al final.

## Protocolo para ahorrar tokens
- Antes de investigar, busca en `README.md` (convenciones ya resueltas) y `ESTADO_ACTUAL.md`. No repetir mediciones que ya figuran ahí.
- Automatiza en scripts; el render corre sin consultar al modelo. No mires más de un contact sheet por iteración (`ffmpeg ... tile=5x2`).
- Respuestas cortas, en español, sin teoría. Trabajo por módulos; commit tras cada módulo funcional.
- Al terminar CUALQUIER sesión: actualiza `ESTADO_ACTUAL.md`, ejecuta `python3 tse/tools/make_inventory.py` si cambiaron recursos, commit y `git push -u origin tse-threejs-engine`.
  Si el push falla, dilo; el trabajo no cuenta como guardado hasta estar en GitHub.

## Entorno cloud (medido)
4 vCPU, 15 GB, sin GPU; Chromium+Playwright y ffmpeg preinstalados; WebGL2 por SwiftShader. Red limitada: GitHub, npm, PyPI, `*.googleapis.com`/`*.amazonaws.com` sí; la voz gratuita de Microsoft y otros hosts no.
Playwright global: `NODE_PATH=$(npm root -g)`. Clonado superficial: `git clone --depth 1`.
Para recuperar activos tras clonar: `python3 tse/convert/to_glb.py` (~20 s; `tse/assets/glb/` no está en git).

## Entrega al iPad
`SendUserFile` con el MP4 (display render). Para ZIPs: `display attach`. Los archivos deben estar en el directorio de trabajo.

## Mantenimiento de estos documentos
`CLAUDE.md` (reglas, rara vez cambia) | `README.md` (cómo funciona) | `ESTADO_ACTUAL.md` (qué pasó y qué sigue; actualizar siempre) | `BIBLIOTECAS.md` (generado).
