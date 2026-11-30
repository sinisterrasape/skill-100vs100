# Guía del guion (guion.ts y short.ts)

El vídeo entero se dibuja a partir de una lista de **beats**. Cada beat es una frase del narrador junto
con lo que se ve mientras la dice. La duración de cada beat la marca su voz, salvo que tenga `hold`.
Los tipos exactos están en `template/src/story/types.ts`; el ejemplo completo, en
`ejemplo-experimento-001/guion.ts`.

## Índice
1. Campos de un beat
2. Escenas
3. Personajes: poses y expresiones
4. Apoyos gráficos (chips, ficha, fx, mark, label, stamp, board)
5. Estructura narrativa (9 actos) y Short
6. Simulación: sim.ts y config.ts
7. Lecciones aprendidas

## 1. Campos de un beat

```ts
{ week: 47, mood: "tense",
  scene: { kind: "map", view: "A", weather: "storm" },
  stamp: "¡TORMENTA!", progress: true,
  chips: [{ icon: "down", text: "36% → 24%", color: "red" }],
  text: "Semana cuarenta y siete. La tormenta *parte el casco*." }
```

| Campo | Para qué sirve |
|---|---|
| `text` | Lo que dice el narrador. Las `*palabras*` salen resaltadas en amarillo en los subtítulos; la voz no lee los asteriscos. Escribe los números como los diría el narrador («cuarenta y siete»); los porcentajes («36%») se leen bien. |
| `week` | Semana que marca el contador. También mueve la barra de progreso y el gráfico, que leen `progressAt(week)` de `sim.ts`. |
| `hold` | Duración mínima en segundos, para tarjetas, la apuesta o la salida del barco. |
| `mood` | `normal`, `tense`, `calm` o `triumph`: elige la música de ese tramo. |
| `progress` | Hace brillar la barra de progreso de arriba. Úsalo cuando el narrador habla del avance del barco. |

## 2. Escenas (`scene`)

### Mapa: `{ kind: "map", view, weather?, sail?, campPose? }`

**Vistas (`view`):**
- `both`: las dos islas.
- `A` / `B`: una isla entera.
- `A-camp`: campamento de A desde lejos.
- `A-meet` / `B-camp`: campamento muy de cerca.
- `B-beach`: playa de B.
- `B-hill`: colina de B, donde se ve el barco a salvo.
- `sky`: vista cenital alta.

**Clima (`weather`):** `sun`, `dusk`, `night` o `storm`. Con `storm` hay lluvia, relámpagos y truenos automáticos.

**Salida del barco (`sail: ["A"]` o `["B"]`):** la tripulación sube por un tablón y el barco zarpa con la
cámara siguiéndolo. Pon `hold: 8.5` y haz que la `week` coincida con `SAIL_WEEK` de `sim.ts`.

**Grupo del campamento (`campPose`):** lo que hace la gente del campamento de la isla que se ve.
`cheer` parece una votación a mano alzada, `sit` es cenar (con `fx: "dinner"` aparece la fogata con
pescado) y `stand` es estar quietos.

**Transiciones:** dos beats de mapa en islas distintas pasan con un barrido rápido con desenfoque; si son
de la misma isla, la cámara se desliza suavemente.

### Escena cercana: `{ kind: "set", set, island, time?, cast, crowd?, hull?, rotten?, broken? }`

**Decorados (`set`):**
- `meeting`: asamblea junto a la cabaña.
- `fire`: fogata nocturna.
- `hut`: cabaña torcida.
- `beach`: playa con mar, peces y palmeras.
- `cliff`: acantilado, con antena en A y palmera en B.
- `board`: tabla de ranking de madera.
- `checklist`: la misma tabla clara, como lista de tareas.
- `ship`: astillero con el casco.

**Resto de campos:**
- `time`: `day`, `dusk` o `night`. La noche ya está iluminada para leerse bien, con luna y estrellas.
- `cast`: hasta 4 personajes `{ id, pose?, tag?, expr? }`. `tag` es la etiqueta con el nombre sobre la cabeza.
- `crowd`: número de figurantes alrededor.
- Barco: `hull` es lo construido (0 a 1); `broken` lo muestra partido y `rotten` deja ver el timón podrido.
- Beats seguidos con el mismo `set`, `island` y `time` forman un único plano con cámara continua y un
  acercamiento en cada frase. Entre planos cercanos el cambio es un deslizamiento lateral; entre mapa y
  plano cercano, un iris.

### Tarjetas y pantallas
- **Tarjeta:** `{ kind: "card", title, sub?, tone? }`, con `tone` `dark`, `red` o `gold`.
- **Gráfico:** `{ kind: "chart" }` dibuja las curvas de las dos islas hasta la `week` del beat.
- **Cuadrícula de experimentos:** `{ kind: "sweep", reveal: [desde, hasta], showResult? }` muestra la
  cuadrícula de 10×10 de los 100 experimentos.
- **Apuesta:** `{ kind: "popup" }` muestra la pregunta con los dos botones.

## 3. Personajes

Los personajes con nombre se definen en `cast.ts` con su `id`. En el ejemplo, la isla A tiene
teo, nuria, iker y mateo, y la B tiene lola, gus y dani. Si cambias los ids, cambia también el tipo
`CharId` en `types.ts` y la tripulación del barco en `three/Boarding.tsx` (`NAMED`).

**Poses (`pose`):**
- `stand`: de pie.
- `talk`: habla, con el brazo moviéndose.
- `point`: señala.
- `carry`: lleva peces.
- `hold`: sostiene una tabla.
- `work`: trabaja.
- `shake`: tiembla de pena o miedo.
- `sit`: sentado.
- `lie`: tumbado.
- `climb`: trepa.
- `cheer`: celebra.
- `walk`: camina.
- `deny`: niega con la cabeza y los brazos cruzados.

**Expresiones (`expr`):** `neutral`, `happy` (sonrisa y mejillas), `sad` (cejas caídas y lágrima),
`angry` (ceño y dientes) o `surprised` (boca en O). Si no la pones, sale la que corresponde a la pose:
`cheer` es alegre, `shake` y `sit` son tristes y `deny` es enfadado. Ponla siempre en los momentos emotivos.

## 4. Apoyos gráficos

Regla del usuario: cada vez que se mencione un dato, un recurso o un personaje, tiene que aparecer algo
en pantalla.

- **`chips`:** hasta 3 fichas con icono a la izquierda, por ejemplo `{ icon: "fire", text: "FOGATAS: 0", color: "red" }`.
  - Iconos disponibles (`hud/Icons.tsx`): fire, people, vote, crown, fish, plate, swap, trophy, down,
    palm, boat, wave, stone, radio, ruler, log, warning, storm, mountain, list, check, pencil, hand, x,
    clock, dizzy, hide, lock.
  - **No uses emojis**: el render no tiene esa fuente y salen cuadros vacíos.
  - Si hace falta un icono nuevo, dibújalo como SVG en `Icons.tsx`.
- **`ficha`:** tarjeta del personaje, `{ id, line1: "PUESTO 98 DE LA CLASE", line2: "Las manos más rápidas" }`.
  Úsala la primera vez que aparece cada personaje con nombre.
- **`fx`:** panel animado a la derecha. Hay cinco, propios del formato islas:
  - `dinner`: plato con el pescado que queda en espinas.
  - `fish3`: tres peces y el contador «x3».
  - `raft`: cañas que forman una balsa con barra de progreso.
  - `tide`: la marea subiendo y bajando, con marcas de conteo en una piedra.
  - `fishLost`: una ola se lleva las reservas.

  Para uno nuevo, añádelo en `hud/Fx.tsx`, en `FxKind` y en `LABELS.fx` de `config.ts`.
- **`mark`:** efecto sobre un personaje en una escena cercana, `{ id, kind }`:
  - `injury`: lesión, con círculo rojo pulsante y la etiqueta de `config.ts`. La cámara se aleja sola
    para que se vean las piernas.
  - `tremble`: líneas de vibración y temblor de imagen.
  - `dizzy`: estrellas girando y viñeta oscura.
  - `angry`: globo «#%&!» con humo.
- **`label`:** cartel arriba en el centro, `{ text, color: "A" | "B" | "red" | "yellow" | "white" }`.
- **`stamp`:** sello rojo grande en el centro, como «¡TORMENTA!» o «56 SEMANAS ATASCADOS».
- **`board`:** panel legible de la tabla, `{ mode: "rank" | "check", crossed?, ikerLast?, removing? }`.
  - `crossed`: tacha al último.
  - `ikerLast`: usa la lista `RANK_NAMES_ALT` de `config.ts`.
  - `removing`: los números se van borrando.

## 5. Estructura narrativa

Usa los mismos 9 actos y el mismo ritmo que el ejemplo. La duración ronda los 6 minutos.

1. **Gancho (~20 s, 5 beats, todos de mapa):** forman una sola toma continua. Arranca en el momento más
   contrastado, como el día 3, y adelanta el conflicto («el primero que cuelgue un ranking…»).
2. **Reglas y apuesta:**
   - Mismo talento.
   - La única diferencia.
   - Los dos grupos y la meta.
   - Petición de apuesta en comentarios (`popup`, `hold` de 5).
   - Suscripción.
   - Tarjeta «SIMULACIÓN INICIADA».
3. **Primeros días:** el contraste entre los dos grupos y una presentación con `ficha` de cada personaje.
   Siembra pistas que luego cuenten, como Gus mirando la marea.
4. **Crisis:**
   - Tormenta: B se protege gracias a lo que sembraste antes y A pierde progreso.
   - A responde con el sistema dañino (el ranking).
   - Ironía.
   - El sistema funciona al principio (gráfico).
5. **Alternativa de B:** convierte el sistema en algo sano, como la lista de tareas con los errores anotados.
6. **Coste del sistema:** personajes que caen (`mark`, expresiones tristes), errores escondidos, discusión
   (`deny` y `angry`) y estancamiento (gráfico, `stamp`). Termina en empate.
7. **Giro y final:** alguien se atreve a decir la verdad, se arregla lo escondido y salen los dos barcos
   (`sail`). Ponles una diferencia pequeña.
8. **Los 100 experimentos:** «¿Fue suerte?», cuadrícula y resultado con `${SWEEP_STATS.bWins}`. Usa la
   palabra «experimentos», no «semillas».
9. **Moraleja y cierre:** un consejo para cada grupo, un remate, «nombres ficticios / parámetros en la
   descripción» y la suscripción.

**Short (`short.ts`, unos 12 beats y unos 45 s):**
- Gancho en la primera frase, con el `label` grande del enfrentamiento.
- Contraste.
- Pista (la marea).
- Crisis.
- Sistema dañino.
- Personaje que cae.
- Empate con `stamp`.
- `popup`: «¿Quién crees que llegó primero? El resultado te va a sorprender».
- Tarjeta dorada «VÍDEO COMPLETO».

Nunca reveles el ganador ni el resultado de los 100 experimentos. En los Shorts, «mejores/peores» engancha
más que «primeros/últimos».

## 6. Simulación

**`sim.ts`:**
- `KEYS` tiene las curvas de progreso (%) del experimento principal por semana. Se escriben a mano para
  que coincidan con lo que dice el narrador: caídas por tormenta, estancamientos, adelantamientos.
- Ajusta `STORM_WEEK`, `SAIL_WEEK` y `MAX_WEEK`.
- En `three/islandsLayout.ts`, `HILL_WEEKS` marca cuándo el barco de B está en la colina.
- `simulateIsland` es el modelo de los 100 experimentos. Ajusta sus tasas para que el resultado sea el
  que quieres contar. Comprueba con:
  `npx tsx -e "import {SWEEP_STATS} from './src/sim'; console.log(SWEEP_STATS)"`.

  El resultado tiene que ser creíble: no 100 a 0. Y las cifras de los parámetros publicados tienen que
  ser las del código.

**`config.ts`:** nombres de grupo (`GROUPS.A/B`: short, island, hundred), `EXPERIMENT` (por ejemplo
«EXPERIMENTO 002»), títulos de la tabla, nombres del ranking (`RANK_NAMES` y `RANK_NAMES_ALT`), lista de
tareas y rótulos de los `fx`.

## 7. Lecciones aprendidas

Son correcciones que pidió el usuario en el Experimento 001:
- **Cámara:** nunca planos quietos. La cámara ya se mueve sola.
- **Mundo vivo:** gente caminando, pájaros y peces. Ya están, no los quites.
- **Escenas nocturnas:** tienen que leerse bien. No oscurezcas más la iluminación nocturna.
- **Diferenciación visual:** cada momento necesita su gráfico propio. Por ejemplo, la cena de B no puede
  parecerse a la votación de A.
- **Coherencia:** si el narrador dice «tres peces», se ven tres peces.
- **Personajes:** nunca los tapes con paneles. La tabla va a la derecha y los chips a la izquierda.
  Revísalo en los fotogramas de prueba.
