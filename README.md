# Skill 100vs100 para Claude Code

Genera vídeos de simulación **"100 X vs 100 Y"** (animación 3D voxel con Remotion + three.js, narrador neural,
música y efectos por código, Short vertical, doblaje a 10 idiomas sincronizado al milisegundo, subtítulos,
metadatos de alto CTR) y entrega todo en `Entrega_Final.zip`.

## Instalación

Copia la carpeta `100vs100/` a `~/.claude/skills/100vs100` (en Windows: `C:\Users\<tú>\.claude\skills\100vs100`)
y úsala en Claude Code con `/100vs100`.

Requisitos: Node.js, Python con `edge-tts` y `numpy`, ffmpeg/ffprobe en el PATH. Opcional: `piper-tts`
(respaldo de voz local) con su modelo de voz descargado aparte.

## Versión 1.0

Clon del formato *Experimento 001*: dos islas que compiten por construir un barco y volver a casa,
pausas de aprobación en el guion y en la prueba en baja calidad, un Short por vídeo.
