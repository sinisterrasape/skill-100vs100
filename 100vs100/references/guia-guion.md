# Guía del guion (guion.ts y short.ts) · v2.1

El vídeo entero se dibuja a partir de una lista de **beats**. Cada beat es una frase del narrador junto
con todo lo que se ve mientras la dice. La duración de cada beat la marca su voz, o `hold` si es más
largo. Los tipos exactos están en `template/src/story/types.ts`; el ejemplo completo, en
`ejemplo-experimento-001/guion.ts`.

## Índice
1. Campos de un beat
2. Escenas (mapa, planos cercanos, tarjetas)
3. Personajes: aspecto, poses y acciones, expresiones y objetos en la mano
4. Objetos en el suelo
5. Apoyos gráficos (chips, ficha, fx, mark, label, stamp, board)
6. Regla de oro: lo que se oye, se ve
7. Estructura narrativa y duración
8. Simulación y meta (sim.ts, config.ts)
9. Lecciones aprendidas

## 1. Campos de un beat

```ts
{ week: 47, mood: "tense",
  scene: { kind: "set", set: "beach", island: "B",
           cast: [{ id: "juan", pose: "fish", prop: "coconut", tag: "JUAN" }],
           props: [{ id: "fishpile", x: 3, z: 2 }] },
  ficha: { id: "juan", line1: "PESCA CON COCOS", line2: "1,95 m" },
  chips: [{ icon: "fish", text: "PECES: 12", color: "B" }],
  text: "Juan usa *cocos* para matar peces." }
```

| Campo | Para qué sirve |
|---|---|
| `text` | Lo que dice el narrador. Las `*palabras*` salen resaltadas en los subtítulos. Escribe los números como los diría el narrador; los porcentajes («36%») se leen bien. |
| `week` | Semana que marca el contador. La barra de arriba y el gráfico leen `progressAt(week)`. |
| `hold` | Segundos mínimos que dura el beat, para tarjetas, la apuesta, salidas o celebraciones. |
| `mood` | `normal`, `tense`, `calm` o `triumph`: elige la música. |
| `progress` | Hace brillar la barra de progreso cuando el narrador habla del avance. |

## 2. Escenas (`scene`)

### Mapa: `{ kind: "map", view, weather?, sail?, finish?, campPose? }`

**Vistas (`view`):**
- `both`: las dos islas.
- `A` / `B`: una isla entera.
- `A-camp`: campamento de A desde lejos.
- `A-meet` / `B-camp`: campamento muy de cerca.
- `B-beach`: playa de B.
- `B-hill`: colina de B.
- `sky`: vista cenital alta.

**Otros campos:**
- `weather`: `sun`, `dusk`, `night` o `storm`. Con `storm` hay lluvia, relámpagos y truenos automáticos.
- `sail: ["A"]`: solo si `GOAL.kind` es `ship`. La tripulación sube por un tablón y el barco zarpa.
  Pon `hold: 8.5`.
- `finish: "A"`: fuegos artificiales sobre la meta terminada (torre, ciudad, barco…).
- `campPose`: lo que hace la gente del campamento. Por ejemplo, `cheer` para votar, `sit` para cenar
  (con `fx: "dinner"`) o `protest` para una protesta.
- Con `GOAL.kind = "population"`, la gente que camina por la isla disminuye con la población.
- Dos beats de mapa en islas distintas pasan con un barrido rápido con desenfoque.

### Plano cercano: `{ kind: "set", set, island, time?, cast, crowd?, props?, hull?, rotten?, broken? }`

**Decorados (`set`):**
- `meeting`: asamblea junto a la cabaña.
- `fire`: fogata nocturna.
- `hut`: cabaña torcida.
- `beach`: playa con mar, peces y palmeras.
- `cliff`: acantilado.
- `board` y `checklist`: tabla de madera.
- `ship`: astillero.
- `build`: la meta en construcción, sea barco, torre o ciudad (sigue a `GOAL`), al progreso `hull` (0 a 1).
- `field`: terreno libre de hierba, para cualquier acción.

**Resto de campos:**
- `time`: `day`, `dusk` o `night`. Todas las horas llevan cielo con sol, luna, estrellas y nubes, y las
  noches están iluminadas para leerse bien.
- `cast`: todos los personajes que hagan falta. Hasta 4 van en posiciones fijas; con más, se reparten en
  arco y la cámara se aleja sola.
- `crowd`: figurantes alrededor.
- Barco: `broken` lo muestra partido y `rotten` deja ver el timón podrido.
- Beats seguidos con el mismo `set`, `island` y `time` forman un único plano: la cámara sigue moviéndose
  y se acerca en cada frase.

### Tarjetas y pantallas
- **Tarjeta:** `{ kind: "card", title, sub?, tone? }`, con `tone` `dark`, `red` o `gold`.
- **Gráfico:** `{ kind: "chart" }` dibuja las curvas de las dos islas en la unidad de `GOAL`.
- **Cuadrícula de experimentos:** `{ kind: "sweep", reveal: [desde, hasta], showResult? }`.
- **Apuesta:** `{ kind: "popup" }`.

## 3. Personajes

### Aspecto (`cast.ts`): diversidad total

```ts
juan: { name: "JUAN", island: "B", shirt: "#3a86c8", pants: "#2d3b55", hair: "#1c1c1c", skin: "#5a3a26",
        height: 1.2, build: 0.85, beard: true, country: "Colombia", flag: ["#fcd116", "#003893", "#ce1126"] },
```

| Campo | Valores |
|---|---|
| `height` | De 0.8 (bajo) a 1.25 (alto) |
| `build` | De 0.8 (delgado) a 1.5 (corpulento) |
| `hairStyle` | `short`, `long`, `bun`, `bald` o `curly` |
| `beard`, `glasses` | Sí o no |
| `skin` | Cualquier tono |
| `country` y `flag` | Nacionalidad; salen en la ficha (2 o 3 colores de la bandera, de arriba abajo) |

- Los ids son libres y se usan en `cast: [{ id: "juan" }]`.
- El barco usa como tripulación a los personajes de cada isla.
- **Bebés:** un personaje con `size: 0.5` en el `cast`, o el objeto `baby` en brazos de alguien.

### Poses (`pose`): elige la que muestra literalmente lo que se dice

**Básicas:** `stand`, `talk`, `point`, `walk`, `sit`, `lie`, `cheer`, `shake` (pena o miedo), `climb`,
`carry`, `hold`, `work`, `deny` (niega con la cabeza).

**Acciones:**

| Pose | Qué se ve | Objeto por defecto |
|---|---|---|
| `fish` | Pesca o lanza un golpe con la lanza | `spear` |
| `chop` | Hachazo por encima de la cabeza | `axe` |
| `hammer` | Martillea | `hammer` |
| `eat` | Come | `coconut` |
| `fight` | Puñetazos | — |
| `protest` | Cartel en alto; su texto va en `sign: "¡MÁS COMIDA!"` | `sign` |
| `sick` | Encorvado, piel verdosa | — |
| `dead` | Tumbado, gris, ojos en X; acompáñalo con una tumba (`grave`) | — |
| `sleep` | Duerme | — |
| `crouch` | Se agacha para plantar o recoger | — |
| `throw` | Lanza | `stone` |

### Expresiones (`expr`)

`neutral`, `happy`, `sad`, `angry` o `surprised`. Cada pose trae una por defecto (`fight` y `protest`
enfadado, `sick` triste…). Ponla siempre en los momentos emotivos.

### Objeto en la mano (`prop`)

coconut, spear, axe, hammer, fish, torch, sign, book, rod, basket, log, stone, bowl, shovel, flag, saw,
plank, baby, bottle, seed.

Sustituye al objeto que trae la pose. Si hace falta uno nuevo, añádelo en `three/props.tsx` (`HELD`): las
herramientas largas se dibujan hacia `-y`, prolongando el brazo más allá de la mano.

## 4. Objetos en el suelo (`props` del plano)

`{ id, x, z, rot?, s?, text? }`. Con `text` se escribe en pancartas y carteles.

grave, tent, crate, fishpile, cocopile, woodpile, rockpile, campfire, well, crop, banner, cradle, bed,
table, tower, house, wall, flagpole, barrel, boat.

Si hace falta uno nuevo, añádelo en `three/props.tsx` (`SCENE`).

## 5. Apoyos gráficos

- **`chips`:** hasta 3 fichas con icono a la izquierda.
  - Iconos: fire, people, vote, crown, fish, plate, swap, trophy, down, palm, boat, wave, stone, radio,
    ruler, log, warning, storm, mountain, list, check, pencil, hand, x, clock, dizzy, hide, lock.
  - **No uses emojis**: salen vacíos. Si falta un icono, dibújalo como SVG en `hud/Icons.tsx`.
- **`ficha`:** carnet del personaje, `{ id, line1, line2 }`, con la nacionalidad si la tiene. Úsala la
  primera vez que aparece cada personaje con nombre y cuando se diga un dato suyo.
- **`fx`:** panel animado a la derecha. Hay cinco:
  - `dinner`: plato con el pescado que queda en espinas.
  - `fish3`: tres peces y el contador «x3».
  - `raft`: cañas que forman una balsa.
  - `tide`: la marea, con marcas de conteo en una piedra.
  - `fishLost`: una ola se lleva las reservas.

  Para uno nuevo, añádelo en `hud/Fx.tsx`, en `FxKind` y en `LABELS.fx`.
- **`mark`:** efecto sobre un personaje, `{ id, kind }`:
  - `injury`: lesión; la cámara se aleja sola.
  - `tremble`: temblor.
  - `dizzy`: mareo.
  - `angry`: globo de enfado.
- **`label`:** cartel arriba. **`stamp`:** sello grande.
- **`board`:** solo si la historia tiene una tabla (de ranking, de tareas, de votos…).
  - `mode`: `rank` o `check`.
  - Los textos y nombres están en `config.ts`.

## 6. Regla de oro: lo que se oye, se ve

Antes de presentar el guion, rellena esta tabla para cada beat y corrige lo que no cuadre:

| Frase | Personaje + pose + objeto | Objetos en el suelo | Gráfico/número |
|---|---|---|---|
| «Juan usa cocos para pescar» | juan · fish · coconut · tag JUAN | fishpile | ficha de Juan |
| «Tres murieron de fiebre» | 3 personajes `dead` | 3 `grave` | chip «−3» |

- **Nombres:** si se nombra a alguien, aparece con su etiqueta (`tag`) o su `ficha`.
- **Números:** si se dice un número, aparece como chip, contador, barra o gráfico.

## 7. Estructura narrativa y duración

Los 9 actos se mantienen. Su contenido es genérico; entre paréntesis, cómo se resolvió en el Experimento 001.

1. **Gancho (~20 s, 4–5 beats, todos de mapa, una sola toma continua):** el momento más contrastado y la
   promesa de un giro.
2. **Reglas y apuesta:** qué tienen igual y qué tienen distinto, cuál es la meta y la apuesta en
   comentarios (`popup`, `hold` de 5). Después, la suscripción y la tarjeta de inicio.
3. **Primeros días:** contraste entre los lados y presentación de los personajes con `ficha`. Siembra
   pistas que luego cuenten.
4. **Crisis:** un golpe del entorno (tormenta, plaga, sequía…) y cómo responde cada lado. A menudo un lado
   adopta un sistema que parece bueno (en el 001, el ranking).
5. **Alternativa:** el otro lado resuelve lo mismo de otra forma.
6. **Coste:** consecuencias humanas (enfermedad, muertes, peleas, protestas, miedo) y un estancamiento.
7. **Giro y final:** alguien cambia el rumbo y llega la carrera final (`sail` o `finish`). Diferencia pequeña.
8. **Los 100 experimentos:** «¿Fue suerte?», cuadrícula y resultado con `SWEEP_STATS`. Usa la palabra
   «experimentos».
9. **Moraleja y cierre:** un consejo justo para cada lado y la suscripción.

**Duración:**
- El narrador habla a unas 3,2 palabras por segundo.
- De referencia: 6 min ≈ 80 beats ≈ 1 150 palabras; 3 min ≈ 35–40 beats; 10 min ≈ 130 beats.
- Ajusta el número de beats por acto de forma proporcional.
- Si la duración pedida no encaja (por ejemplo, el gancho y la apuesta no caben en 1 minuto), propón la
  más cercana y explica por qué.

**Short:**
- Unos 12 beats y unos 45 s.
- Gancho, contraste, crisis, consecuencia y momento de máxima tensión.
- Termina con `popup` («¿Quién crees que…? El resultado te va a sorprender») y la tarjeta «VÍDEO COMPLETO».
- No reveles el desenlace.

## 8. Simulación y meta

**`config.ts` · `GOAL`** decide qué se construye y qué se mide:

```ts
export const GOAL = { kind: "tower", label: "ALTURA DE LA TORRE", unit: "%", max: 100 };
// población: { kind: "population", label: "POBLACIÓN", unit: "personas", max: 100 }
```

- La barra de arriba y el gráfico usan `unit` y `max`.
- Con `population`, `KEYS` guarda los habitantes vivos (empieza en 100 y baja o sube).

**`sim.ts`:**
- `KEYS.A` y `KEYS.B` son las curvas de cada isla por semana, escritas a mano para que coincidan con la
  narración: caídas por crisis, estancamientos, remontadas.
- `SAIL_WEEK` solo se usa con barco. `MAX_WEEK` es el final del gráfico.
- `HILL_WEEKS` (en `three/islandsLayout.ts`) solo se usa si el barco de B sube a la colina.
- `simulateIsland` es el modelo de los 100 experimentos. Ajusta sus parámetros para que dé un resultado
  creíble, no 100 a 0, y comprueba con:
  `npx tsx -e "import {SWEEP_STATS} from './src/sim'; console.log(SWEEP_STATS)"`.

  Los parámetros publicados en la descripción tienen que ser los del código.

**`config.ts`, resto de valores:**
- `GROUPS.A/B`: short, island, hundred.
- `EXPERIMENT`.
- `LABELS`.
- `RANK_NAMES` y `TASKS`, solo si la historia los usa.
- `MAIN_LANGUAGE`: idioma, voz y velocidad del narrador.

## 9. Lecciones aprendidas

- **Cámara:** nunca planos quietos. La cámara ya se mueve sola.
- **Mundo vivo:** gente caminando, pájaros y peces. Ya están, no los quites.
- **Noches:** tienen que leerse bien. No oscurezcas más la iluminación nocturna.
- **Momentos:** cada uno con un gráfico propio; dos escenas distintas no pueden parecerse.
- **Personajes:** nunca los tapes con paneles. La tabla va a la derecha y los chips a la izquierda; las
  etiquetas de nombre ya se mantienen dentro del encuadre.
- **Revisión:** siempre con fotogramas a 1080p antes del render completo.
