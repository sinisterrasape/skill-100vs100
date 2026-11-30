import type { CharId, IslandKey } from "./types";

export type CharLook = {
  name: string;
  island: IslandKey;
  shirt: string;
  pants: string;
  hair: string;
  skin: string;
  long?: boolean;
  glasses?: boolean;
};

// Fictional characters. A = isla de los 100 primeros, B = isla de los 100 últimos.
export const CAST: Record<CharId, CharLook> = {
  teo: { name: "TEO", island: "A", shirt: "#f2f2f2", pants: "#2d3b55", hair: "#1c1c1c", skin: "#e8b48a" },
  nuria: { name: "NURIA", island: "A", shirt: "#2fb5a8", pants: "#33415c", hair: "#2a1a10", skin: "#d9a074", long: true },
  iker: { name: "ÍKER", island: "A", shirt: "#4a6fd1", pants: "#2d3b55", hair: "#3b2414", skin: "#f0c9a0", glasses: true },
  mateo: { name: "MATEO", island: "A", shirt: "#e46b4c", pants: "#3a3a3a", hair: "#1c1c1c", skin: "#c98e63" },
  lola: { name: "LOLA", island: "B", shirt: "#f2c94c", pants: "#4a3b2a", hair: "#6b3a1e", skin: "#e8b48a", long: true },
  gus: { name: "GUS", island: "B", shirt: "#8bc34a", pants: "#3d4a2a", hair: "#1c1c1c", skin: "#b97a4f" },
  dani: { name: "DANI", island: "B", shirt: "#ff8a65", pants: "#4a3b2a", hair: "#2a1a10", skin: "#d9a074" },
};

export const EXTRA_SHIRTS = ["#9575cd", "#4db6ac", "#f06292", "#7986cb", "#a1887f", "#90a4ae", "#ffb74d", "#aed581"];
export const EXTRA_SKINS = ["#e8b48a", "#d9a074", "#c98e63", "#f0c9a0", "#b97a4f"];
export const EXTRA_HAIR = ["#1c1c1c", "#2a1a10", "#3b2414", "#6b3a1e"];
