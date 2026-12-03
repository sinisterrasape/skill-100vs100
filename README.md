# Skill 100vs100 para Claude Code

Genera vídeos de simulación **"100 X vs 100 Y"** (animación 3D voxel con Remotion + three.js, narrador neural,
música y efectos por código, Short vertical, doblaje a 10 idiomas sincronizado al milisegundo, subtítulos,
metadatos de alto CTR) y entrega todo en `Entrega_Final.zip`.

## Instalación

Copia la carpeta `100vs100/` a `~/.claude/skills/100vs100` (en Windows: `C:\Users\<tú>\.claude\skills\100vs100`)
y úsala en Claude Code con `/100vs100`.

Requisitos: Node.js, Python con `edge-tts` y `numpy`, ffmpeg/ffprobe en el PATH. Opcional: `piper-tts`
(respaldo de voz local) con su modelo de voz descargado aparte.

## Versión 2.4 (actual)

Lo aprendido en el *Experimento 006* («100 en Democracia vs 100 con un Rey», remake de un vídeo de YouTube):

- Decorados `palace` (crece con `hull`, con andamios, torres y trono) y `assembly` (bancos en semicírculo,
  atril, urna y tablero de votos); palacio en vóxeles que crece en el mapa (`palaceAt` + `three/palace.ts`).
- Vestuario narrable: corona, capa con armiño, banda de cargo electo y peto/casco de guardia; fichas con
  barras de atributos (`stats`).
- Objetos de mano (papeleta, pergamino, almeja, abanico, látigo) y de suelo (urna, trono, granero, atril,
  canoa, montón de almejas, cuarentena); iconos nuevos.
- Paneles `ration`, `vote`, `compare` y `palaceShip`; números con formato español (`fmtNum`); apuesta con
  tercera opción (`betThird`) y texto de empates configurable (`sweepTies`).
- `gen_voice.py` con reintentos y caché por contenido (insertar beats no vuelve a generar toda la voz).
- Ejemplo completo en `100vs100/references/ejemplo-experimento-006/`, con `tune.ts` para ajustar el modelo
  de 100 mundos a las cifras objetivo.

## Versión 1.0

Clon del formato *Experimento 001*: dos islas que compiten por construir un barco y volver a casa,
pausas de aprobación en el guion y en la prueba en baja calidad, un Short por vídeo.

## Versión 2.2

Lo aprendido en el *Experimento 004* («100 Gen Z vs 100 Boomers», remake de un vídeo de YouTube):

- Flujo de remake: análisis de la referencia con subtítulos de yt-dlp y encuesta corta de adaptación.
- 10 decorados nuevos por toda la isla (selva, río, cueva, mirador, poblado, huerto, rocas, naufragio,
  escuela y cocina) con su sitio en el minimapa, y regla de variedad de escenarios.
- Ropa y rasgos que se pueden narrar y ver: cuadros, rayas, sudadera, tenis, pantalón de campana, tote bag,
  raya al lado, cuello, bigote; `noCrew` para bebés y fallecidos.
- Objetos `phone`, `charger` y `palm`; iconos nuevos; paneles fx `deadPhone`, `babyNames`, `school` y
  `workers`; contadores vivos de niños y celulares en el HUD.
- `npm run loc` (vuelca y valida las 10 localizaciones desde módulos .py) y `npm run tempos` (frases
  dobladas que se aceleran más de x1.10).
- Voz rusa de Piper buscada en `~/tools/piper-voices` por defecto.
- Ejemplo completo en `100vs100/references/ejemplo-experimento-004/`.

## Versión 2.1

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
