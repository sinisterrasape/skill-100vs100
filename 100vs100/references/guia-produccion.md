# Guía de producción: comandos, tiempos y problemas conocidos

Todos los comandos se ejecutan en la carpeta del proyecto, creada con `nuevo_video.py`.
Equipo de referencia: Windows 11, sin GPU dedicada.

## Comandos (`package.json`)

| Comando | Qué hace | Tiempo aprox. |
|---|---|---|
| `npm run preparar` | guion → voz española → línea de tiempo → música y efectos (vídeo + Short) | 2–4 min |
| `npm run beats` | Lista los beats con su minuto (para elegir frames y capítulos) | instantáneo |
| `npm run stills -- 120 900 3000` | Fotogramas de prueba en `out/check/` (`COMP=Short` para el Short) | ~10 s/frame |
| `npm run dev` | Remotion Studio para ver el vídeo en el navegador | — |
| `npm run prueba` | Vídeo completo 1080p muy comprimido para revisar | ~15–18 min |
| `npm run prueba-short` | Short para revisar | ~2 min |
| `npm run master` | Máster 1080p CRF 16, audio 320k | ~35–45 min |
| `npm run short` | Short en máxima calidad | ~4 min |
| `npm run check` | Valida los 10 JSON de `localization/` | instantáneo |
| `npm run entrega` | Doblaje de los 9 idiomas no principales, SRT, metadatos, `RESUMEN.txt` y ZIP (la carpeta intermedia se borra) | 5–15 min (más si hay que generar voces) |

- Lanza los renders y la entrega en segundo plano.
- `npm run voz` y `npm run audio` se pueden ejecutar por separado.
- Detalle de la regeneración:
  - La voz solo regenera las frases cuyo texto cambió.
  - La línea de tiempo se reconstruye siempre: `npm run timeline`.
  - Después de cambiar duraciones (texto o `hold`), vuelve a ejecutar timeline y audio.

## Orden de las dependencias

- **Duración de cada beat:** sale de su voz (`public/audio/voz.json`). Por eso, después de tocar el guion,
  ejecuta primero `npm run guion` y `npm run voz`, y luego `timeline` y `audio`.
- **Compilación:** `src/story/timeline.ts` importa `voz.json` y `voz_short.json`. En un proyecto recién
  creado no existen hasta que se ejecuta `npm run preparar`, así que `tsc` falla antes de ese paso. Es normal.
- **Requisitos de `localize.py`:** necesita `out/video_master.mp4`, `out/short_01.mp4`,
  `public/audio/timeline*.json`, `bed*.wav` y `guion*.json`.

## Problemas conocidos y su solución

- **Chrome se queda sin memoria a mitad del render** («ran out of memory or disk space»):
  - Usa `--concurrency=2`; los scripts ya lo hacen.
  - Borra los temporales `%TEMP%/remotion-*`, `%TEMP%/react-motion-render*` y `%TEMP%/puppeteer_dev*`
    después de cada render.
  - Ten al menos 5 GB libres.
- **Emojis vacíos en pantalla:** usa los iconos SVG de `hud/Icons.tsx` en los `chips`.
- **Fuente pixel ilegible:** a 960×540 el «2» parece un «8». Revisa siempre a 1080p (las pruebas ya lo hacen).
- **PowerShell:**
  - `Set-Content` y `Out-File` escriben UTF-8 con BOM. Para JSON usa Python o
    `[IO.File]::WriteAllText(..., UTF8Encoding($false))`.
  - `R` es un alias de PowerShell: no lo uses como nombre de función.
  - Para editar varios archivos es más fiable Bash con un script de Python.
- **ffmpeg y ffprobe:** tienen que estar en el PATH. En este equipo están en
  `~/tools/ffmpeg-x/ffmpeg-9.1-essentials_build/bin`.
- **edge-tts:**
  - Envía el texto a Microsoft; está bien, es el motor que pidió el usuario.
  - A veces falla con «No audio received» en un idioma concreto. `localize.py` reintenta 10 veces y, si
    sigue fallando, se usa Piper para ese idioma (ver `guia-localizacion.md`).
  - La caché está en `localization/cache/<código>/` y hace que repetir una ejecución sea rápido.
- **Capítulos de menos de 10 s:** YouTube los ignora todos. `npm run check` lo detecta; fusiónalos.
- **Personajes tapados por paneles en el Short vertical:** los paneles ya se reubican solos (`useTall()`
  en el HUD). Aun así, revisa fotogramas del Short.

## Verificación antes de entregar

La carpeta `out/Entrega_Final/` se borra al crear el ZIP. Para verificar, descomprímelo en el scratchpad y bórralo al terminar.

```bash
# duración exacta (en muestras) de cada pista frente a su vídeo
ffprobe -v error -show_entries format=duration -of csv=p=0 <descomprimido>/01_MASTER_VIDEO/video_master.mp4
for f in <descomprimido>/02_IDIOMAS/*/audio_*.wav <descomprimido>/03_SHORTS/audios_shorts/*/*.wav; do
  ffprobe -v error -show_entries stream=duration_ts,sample_rate,duration -of csv=p=0 "$f"; done
# volumen (≈ −16 LUFS en todas)
ffmpeg -hide_banner -nostats -i <pista.wav> -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:"
# integridad del zip
python -c "import zipfile; z=zipfile.ZipFile('out/Entrega_Final.zip'); print(len(z.infolist()), z.testzip())"
```

`localize.py` ya comprueba con un `assert` que cada WAV tenga el número exacto de muestras. Aun así,
verifícalo e informa al usuario con números reales. Si no has escuchado el doblaje, dilo: conviene que
alguien lo escuche, sobre todo si se usó Piper.

## Limpieza (el usuario quiere la entrega lo más limpia posible)

- `out/Entrega_Final/` ya se borra sola al crear el ZIP.
- Borra también la carpeta descomprimida que usaste para verificar.
- Borra los temporales de Remotion en `%TEMP%` (`remotion-*`, `react-motion-render*`, `puppeteer_dev*`).
- Borra también las pruebas `out/prueba_baja.mp4` y `out/short_baja.mp4`.
- No borres `localization/cache/`: sirve para regenerar rápido.
- Pide confirmación al usuario antes de borrar algo que no sea temporal.
