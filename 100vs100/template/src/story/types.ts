import type { IconName } from "../hud/Icons";

export type IslandKey = "A" | "B"; // A = 100 primeros, B = 100 últimos
export type View = "both" | "A" | "B" | "A-camp" | "B-beach" | "B-hill" | "A-meet" | "B-camp" | "sky";
export type Weather = "sun" | "dusk" | "storm" | "night";
export type SetId = "fire" | "beach" | "meeting" | "hut" | "board" | "checklist" | "ship" | "cliff";
export type TimeOfDay = "day" | "dusk" | "night";
export type Pose = "stand" | "talk" | "point" | "carry" | "lie" | "sit" | "work" | "shake" | "climb" | "cheer" | "hold" | "walk" | "deny";
export type CharId = "teo" | "nuria" | "iker" | "mateo" | "lola" | "gus" | "dani";
export type Mood = "normal" | "tense" | "calm" | "triumph";
export type LabelColor = "A" | "B" | "red" | "yellow" | "white";

export type Expr = "neutral" | "happy" | "sad" | "angry" | "surprised";
export type CastRef = { id: CharId; pose?: Pose; tag?: string; expr?: Expr };

// campPose: what the crowd gathered at the camp of the island in view is doing
export type MapScene = { kind: "map"; view: View; weather?: Weather; sail?: IslandKey[]; campPose?: Pose };
export type SetScene = {
  kind: "set";
  set: SetId;
  island: IslandKey;
  time?: TimeOfDay;
  cast: CastRef[];
  crowd?: number;
  hull?: number; // ship set: 0..1 how built the hull is
  rotten?: boolean; // ship set: highlight the rotten rudder
  broken?: boolean; // ship set: cracked hull
};
export type CardScene = { kind: "card"; title: string; sub?: string; tone?: "dark" | "red" | "gold" };
export type ChartScene = { kind: "chart" };
export type SweepScene = { kind: "sweep"; reveal: [number, number]; showResult?: boolean };
export type PopupScene = { kind: "popup" };
export type Scene = MapScene | SetScene | CardScene | ChartScene | SweepScene | PopupScene;

export type BoardSpec = {
  mode: "rank" | "check";
  crossed?: boolean; // red cross over the last name
  ikerLast?: boolean; // Íker sits at position 100
  removing?: boolean; // the numbers are being torn off
};

// Small animated stat token ("🔥 FOGATAS: 0") that backs up what the narrator says
export type Chip = { icon: IconName; text: string; color?: LabelColor };
// Character card shown when the narrator introduces someone
export type Ficha = { id: CharId; line1: string; line2?: string };

// Animated pictogram that acts out what the narrator says
export type FxKind = "dinner" | "fish3" | "raft" | "tide" | "fishLost";
// Effect drawn on a character in a close-up
export type Mark = { id: CharId; kind: "injury" | "tremble" | "dizzy" | "angry" };

export type Beat = {
  text: string; // narration; *words* are highlighted in the subtitles
  hold?: number; // minimum seconds on screen
  week: number; // simulation week shown on the counter
  mood?: Mood;
  scene: Scene;
  label?: { text: string; color: LabelColor };
  stamp?: string;
  progress?: boolean;
  board?: BoardSpec;
  chips?: Chip[];
  ficha?: Ficha;
  fx?: FxKind;
  mark?: Mark;
};
