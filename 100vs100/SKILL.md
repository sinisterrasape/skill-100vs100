---
name: 100vs100
description: Produce de principio a fin un vídeo de simulación "100 X vs 100 Y" en dos islas que compiten por construir un barco y volver a casa (animación 3D voxel con Remotion + three.js, narrador con edge-tts, música y efectos generados por código), más un Short vertical, doblaje sincronizado al milisegundo en 10 idiomas, subtítulos .srt, metadatos de alto CTR y la entrega empaquetada en Entrega_Final.zip. Úsala siempre que el usuario pida un vídeo "100 vs 100", "100 ricos vs 100 pobres", "los mejores contra los peores", una simulación de dos grupos en islas, "otro vídeo como el del experimento", "/100vs100", o quiera repetir el formato Experimento 001 con otro tema, aunque no nombre la skill.
---

# 100vs100 · fábrica de vídeos de simulación

Convierte un tema del tipo **"100 X vs 100 Y"** en un vídeo completo con el mismo formato del
*Experimento 001*. Ese vídeo enfrentaba a los 100 primeros de la clase con los 100 últimos y se entregó
con estos archivos:

- **Vídeo máster:** 1920×1080, unos 6 minutos.
- **Short vertical:** 1080×1920, unos 45 s.
- **10 pistas de audio dobladas**, del mismo largo exacto que el máster.
- **Subtítulos .srt y metadatos** en los 10 idiomas.
- **`Entrega_Final.zip`**, con la estructura que pidió el usuario.

Habla con el usuario en español llano. Sus decisiones de diseño, ya tomadas:
- **Formato fijo:** siempre dos islas y un barco para volver. Cambian los grupos, los personajes, el
  guion, los eventos y los resultados.
- **Dos pausas de aprobación:** el guion con la simulación, y luego la prueba en baja calidad.
- **Un solo Short** por vídeo.

## Cómo es el proyecto

`template/` es un proyecto Remotion completo y probado. Cada vídeo nuevo es una **copia** de esa plantilla:

```
python <skill>/scripts/nuevo_video.py <carpeta_nueva>
```

Ese script copia la plantilla, ejecuta `npm ci` y comprueba node, ffmpeg/ffprobe, edge-tts, numpy y piper.
Si falta ffmpeg en el PATH, en este equipo está en `~/tools/ffmpeg-x/ffmpeg-9.1-essentials_build/bin`.

Para un tema nuevo solo se tocan estos archivos de la copia. El resto es el motor, que ya funciona:

| Archivo | Qué contiene |
|---|---|
| `src/story/config.ts` | Nombres de los grupos (A = el grupo "favorito", B = los que parten en desventaja), nº de experimento, textos de la tabla de ranking y de la lista de tareas, rótulos de los gráficos animados |
| `src/story/cast.ts` | Personajes con nombre (4 en la isla A, 3 en la B): colores de ropa, pelo y piel |
| `src/sim.ts` | Curvas de progreso del barco del experimento principal y modelo de los 100 experimentos de comprobación |
| `src/story/guion.ts` | Guion del vídeo completo: una lista de *beats* (frase + escena + gráficos) |
| `src/story/short.ts` | Guion del Short |
| `localization/*.json` | Las 10 adaptaciones (guion, Short y metadatos) |
| `localization/chapters.json` | Beat inicial de cada capítulo |

Antes de escribir, lee el ejemplo completo en `references/ejemplo-experimento-001/` y las guías:
- `references/guia-guion.md`: formato de un beat, escenas, poses, expresiones, iconos y efectos,
  estructura narrativa y cómo cuadrar la simulación.
- `references/guia-localizacion.md`: formato de cada idioma, reglas de alto CTR, voces y cómo ajustar
  frases largas.
- `references/guia-produccion.md`: comandos, tiempos, problemas conocidos y verificación.

## Flujo de trabajo

Lleva una lista de tareas visible. Cada fase termina en algo comprobable.

### Fase 1 · Concepto y guion (pausa de aprobación 1)

1. **Concepto.** Acuerda con el usuario los dos grupos, qué ventaja tiene el grupo A y qué hábito le da
   la vuelta al grupo B. Si el usuario solo da el tema, propón tú el resto.
   - En el Experimento 001, A planificaba mejor, pero su ranking generó miedo y errores ocultos.
     B aprendía haciendo y anotaba sus errores.
   - La moraleja debe ser justa con los dos grupos.
   - Sin estereotipos dañinos sobre grupos reales: el vídeo trata de hábitos, no de valer más o menos.
2. **Crea el proyecto** con `nuevo_video.py` y edita `config.ts`, `cast.ts` y `sim.ts`.
3. **Escribe `guion.ts`** con la misma estructura de 9 actos:
   1. Gancho.
   2. Reglas y apuesta.
   3. Primeros días.
   4. Crisis/tormenta y aparición del sistema dañino.
   5. Alternativa del grupo B.
   6. Coste del sistema.
   7. Giro y carrera final.
   8. Los 100 experimentos.
   9. Moraleja y cierre.

   Apunta a unos 80 beats y unas 1 150 palabras, que salen unos 6 minutos. Las cifras que dice el
   narrador tienen que salir de `sim.ts`. Cada frase con un dato, recurso o personaje lleva su apoyo
   gráfico: `chips`, `ficha`, `fx`, `mark` o `label`.
4. **Escribe `short.ts`:**
   - Unos 12 beats y unos 45 s.
   - Llega hasta el momento de máxima tensión y no revela el ganador.
   - Termina con una pregunta y la apuesta (`popup`), más una tarjeta «VÍDEO COMPLETO».
5. **Comprueba** que el proyecto compila con `npx tsc --noEmit`. Confirma también que el modelo de
   `sim.ts` da el resultado que cuenta el guion: imprime `SWEEP_STATS` con tsx.
6. **Presenta para aprobar:**
   - El guion (texto de cada beat).
   - El resumen de la simulación: curvas, semana de llegada y resultado de los 100 experimentos.
   - La lista de capítulos propuesta.

   **Detente** hasta que el usuario lo apruebe o pida cambios.

### Fase 2 · Prueba en baja calidad (pausa de aprobación 2)

1. `npm run preparar`: exporta el guion, genera la voz española (edge-tts `es-MX-JorgeNeural` a +20 %,
   silencios recortados), construye la línea de tiempo y la música y los efectos.
2. Revisa fotogramas sueltos antes de renderizar todo, porque el render completo tarda bastante:
   - Vídeo completo: `npm run stills -- <frames>`.
   - Short: `COMP=Short npm run stills -- <frames>`.
   - Usa `npm run beats` para elegir los frames.
   - Comprueba que no haya personajes tapados por paneles, textos cortados, escenas oscuras ni iconos vacíos.
3. Renderiza las pruebas: `npm run prueba` (vídeo completo, ~15 min) y `npm run prueba-short` (~2 min).
   Van a 1080p muy comprimido, porque la fuente pixel art no se lee a media resolución.
4. Envía los dos vídeos al usuario y **detente** para recoger sus notas. Aplica los cambios y repite
   esta fase hasta que lo apruebe.

### Fase 3 · Entrega final (sin pausas)

1. Borra las pruebas antiguas y los temporales de Remotion (`%TEMP%/remotion-*`, `react-motion-render*`),
   y comprueba que haya al menos 5 GB libres.
2. `npm run master` (~40 min) y `npm run short`, en segundo plano.
3. Mientras se renderizan, escribe:
   - Los metadatos españoles (`localization/es.json`) con las reglas de alto CTR.
   - Las 9 adaptaciones culturales (no literales) en el mismo formato.
   - `localization/chapters.json`, con capítulos de al menos 10 s entre sí.

   Valida todo con `npm run check`.
4. `npm run entrega` (`scripts/localize.py`) hace lo siguiente:
   - Dobla cada idioma colocando cada frase en el mismo instante que la española.
   - Si una frase no cabe en su hueco, sube el `--rate` y, si aún hace falta, aplica `atempo`, que no
     cambia el tono.
   - Mezcla la voz con la música y los efectos del máster e iguala el volumen al del máster.
   - Fija cada pista a la cantidad exacta de muestras del máster.
   - Genera los SRT y los metadatos.
   - Crea `out/Entrega_Final/` y `out/Entrega_Final.zip`.

   Si el informe muestra un `atempo` máximo por encima de 1,10 en algún idioma, condensa esas frases en
   su JSON y vuelve a ejecutarlo. La caché hace que la segunda vuelta sea rápida.
5. Verifica antes de anunciar la entrega:
   - Todas las pistas tienen el mismo número de muestras que su vídeo (ffprobe `duration_ts`).
   - El volumen de todas está a unos −16 LUFS.
   - El ZIP pasa `testzip()` y tiene 70 archivos.
6. Entrega el ZIP y un resumen breve. El resumen incluye:
   - Qué voz va en cada idioma.
   - Qué frases hubo que acelerar o condensar.
   - Cualquier respaldo usado (Piper).
   - Aviso de que los textos dentro del vídeo siguen en español.
   - Aviso de que las traducciones no las revisó un hablante nativo.

## Estructura de Entrega_Final.zip

```
Entrega_Final.zip
├── 01_MASTER_VIDEO/   video_master.mp4 · subtitulos_master.srt · guion_final.txt
├── 02_IDIOMAS/        01_Ingles … 10_Aleman / audio_<cod>.wav · subtitulos_<cod>.srt · metadatos_<cod>.txt
├── 03_SHORTS/         short_01.mp4 · metadatos_shorts.txt · audios_shorts/<NN_Idioma>/audio_short_<cod>.wav
└── informe_sincronizacion.json
```

Idiomas y carpetas: `01_Ingles` (en), `02_Espanol` (es), `03_Hindi` (hi), `04_Portugues` (pt),
`05_Arabe` (ar), `06_Indonesio` (id), `07_Ruso` (ru), `08_Frances` (fr), `09_Japones` (ja), `10_Aleman` (de).
