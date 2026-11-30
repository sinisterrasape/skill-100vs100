// ---------------------------------------------------------------------------
// Everything on screen that depends on the TOPIC of the video lives here.
// For a new "100 X vs 100 Y" video, edit this file + guion.ts + short.ts + cast.ts + sim.ts.
// Island A = the group that starts with the "advantage"; island B = the underdogs.
// ---------------------------------------------------------------------------

export const EXPERIMENT = "EXPERIMENTO 001";

export const GROUPS = {
  A: { short: "PRIMEROS", island: "ISLA PRIMEROS", hundred: "100 PRIMEROS" },
  B: { short: "ÚLTIMOS", island: "ISLA ÚLTIMOS", hundred: "100 ÚLTIMOS" },
};

export const LABELS = {
  bothIslands: "AMBAS ISLAS",
  progress: "PROGRESO DEL BARCO",
  betQuestion: "¿QUIÉN VUELVE PRIMERO?",
  chartStart: "INICIO",
  chartYear: (n: number) => `AÑO ${n}`,
  sweepTitle: "100 EXPERIMENTOS",
  sweepCounter: (n: number) => `Experimento ${n} / 100`,
  rankTitle: "RANKING DE TRABAJO",
  checklistTitle: "¿QUÉ FALTA?",
  injury: "TOBILLO",
  fx: {
    dinner: "CENA SERVIDA",
    fish: (n: number) => `PECES: ${n}`,
    raft: (pct: number) => `BALSA ${pct}%`,
    tide: (day: number) => `MAREA · DÍA ${day}`,
    fishLost: "RESERVAS DE PESCADO",
  },
};

// Ranking board shown on island A (positions 1-5, …, 98-100). `alt` = after the fall of a character.
export const RANK_NAMES = ["TEO", "NURIA", "PAULA", "ÍKER", "SAMUEL", "…", "RAÚL", "INÉS", "MATEO"];
export const RANK_NAMES_ALT = ["TEO", "NURIA", "PAULA", "SAMUEL", "LUCÍA", "…", "MATEO", "INÉS", "ÍKER"];
// Task list that replaces the ranking on island B
export const TASKS: [string, boolean][] = [
  ["Quilla", true],
  ["Costillas del casco", true],
  ["Tablones babor", true],
  ["Tablones estribor", false],
  ["Mástil", false],
  ["Timón", false],
  ["Errores de esta semana: 2", false],
];
