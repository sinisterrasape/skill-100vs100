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

## Versión 2.1 (actual)

Generador de formato flexible: el ADN audiovisual es fijo, pero el concepto, los personajes, el guion y el
desenlace cambian en cada vídeo.

- Encuesta inicial de 10 preguntas (lo que no se conteste queda como en el Experimento 001).
- Reto libre: barco, torre, ciudad o población; nadie parte con ventaja por defecto.
- Personajes ilimitados y diversos (altura, complexión, peinado, barba, piel, nacionalidad con bandera).
- Acciones y objetos para mostrar literalmente lo que dice la narración: pescar, talar, pelear, protestar,
  enfermar, morir, nacer…
- Duración elegida por el usuario; idioma principal elegible (más 9 doblajes).
- ZIP final limpio con un `RESUMEN.txt` breve.

Cada versión está etiquetada (`v1.0`, `v2.1`): descárgala desde *Releases/Tags* en GitHub.
