import type { IconName } from "../hud/Icons";

export type IslandKey = "A" | "B"; // A = 100 primeros, B = 100 últimos
export type View = "both" | "A" | "B" | "A-camp" | "B-beach" | "B-hill" | "A-meet" | "B-camp" | "sky";
export type Weather = "sun" | "dusk" | "storm" | "night";
// build = the goal under construction (ship, tower, city… see GOAL in config.ts) · field = open ground for any action
export type SetId = "fire" | "beach" | "meeting" | "hut" | "board" | "checklist" | "ship" | "cliff" | "build" | "field"
  // more corners of the island
  | "jungle" | "river" | "cave" | "lookout" | "village" | "garden" | "rocks" | "wreck" | "classroom" | "kitchen";
export type TimeOfDay = "day" | "dusk" | "night";
export type Pose =
  | "stand" | "talk" | "point" | "carry" | "lie" | "sit" | "work" | "shake" | "climb" | "cheer" | "hold" | "walk" | "deny"
  // actions to show exactly what the narrator says
  | "fish" | "chop" | "hammer" | "eat" | "fight" | "protest" | "sick" | "dead" | "sleep" | "crouch" | "throw";
// objects a character holds in the right hand (see three/props.tsx)
export type PropId =
  | "coconut" | "spear" | "axe" | "hammer" | "fish" | "torch" | "sign" | "book" | "rod" | "basket" | "log"
  | "stone" | "bowl" | "shovel" | "flag" | "saw" | "plank" | "baby" | "bottle" | "seed" | "phone" | "charger";
// objects placed on the ground of a close-up set (see three/props.tsx)
export type SceneObjId =
  | "grave" | "tent" | "crate" | "fishpile" | "cocopile" | "woodpile" | "rockpile" | "campfire" | "well" | "crop"
  | "banner" | "cradle" | "bed" | "table" | "tower" | "house" | "wall" | "flagpole" | "barrel" | "boat" | "phone" | "palm";
export type SceneProp = { id: SceneObjId; x: number; z: number; rot?: number; s?: number; text?: string };
// any key of CAST in cast.ts (as many named characters as the story needs)
export type CharId = string;
export type Mood = "normal" | "tense" | "calm" | "triumph";
export type LabelColor = "A" | "B" | "red" | "yellow" | "white";

export type Expr = "neutral" | "happy" | "sad" | "angry" | "surprised";
// prop = object in the hand · sign = text on a protest sign · size = scale (babies ≈ 0.55)
export type CastRef = { id: CharId; pose?: Pose; tag?: string; expr?: Expr; prop?: PropId; sign?: string; size?: number };

// campPose: what the crowd gathered at the camp of the island in view is doing
// finish = fireworks over that island's finished goal (tower, city…); sail = only when the goal is a ship
export type MapScene = { kind: "map"; view: View; weather?: Weather; sail?: IslandKey[]; campPose?: Pose; finish?: IslandKey };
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
  props?: SceneProp[]; // objects on the ground: graves, piles, tents, banners…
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
export type FxKind = "dinner" | "fish3" | "raft" | "tide" | "fishLost" | "deadPhone" | "babyNames" | "school" | "workers";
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
  // babyNames: names that pop up in cradles · workers: [from, to] counter
  names?: string[];
  fxSide?: "A" | "B";
  count?: [number, number];
  mark?: Mark;
};
