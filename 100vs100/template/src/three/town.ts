import type { IslandKey } from "../story/types";
import type { TownState } from "../sim";
import { centerOf, groundAt } from "./islandsLayout";
import type { Voxel } from "./voxels";

// ---------------------------------------------------------------------------
// GOAL.kind = "town": each island's city drawn on the map from townAt(island, week) in sim.ts.
// Houses fill the flat land outwards from the east arm as the population grows; the river runs from
// the northern hill into the lagoon (green when dirty); dock, clinic, turbine, antenna, filter and
// street lights appear when the story says so. Returns solid voxels + glowing ones (lights at night).
// ---------------------------------------------------------------------------

const RIVER_DX = 2; // river column, relative to the island centre

type Spot = { x: number; z: number; y: number };

const flat = (k: IslandKey, x: number, z: number) => {
  const h = groundAt(k, x, z);
  return h !== undefined && h <= 1.75 ? h : undefined;
};

const plan = (k: IslandKey) => {
  const c = centerOf(k);
  const spots: Spot[] = [];
  for (let gx = -14; gx <= 14; gx += 2)
    for (let gz = -14; gz <= 14; gz += 2) {
      const x = c[0] + gx + (Math.abs(gz) % 4 ? 1 : 0);
      const z = c[2] + gz;
      const y = flat(k, x, z);
      if (y === undefined) continue;
      // keep clear: river, the old camp, cells next to the water
      if (Math.abs(x - (c[0] + RIVER_DX)) < 1.6 && z < c[2] - 5) continue;
      if (x > c[0] - 5 && x < c[0] + 1.5 && z > c[2] - 10.5 && z < c[2] - 5.5) continue;
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => groundAt(k, x + dx, z + dz) === undefined)) continue;
      spots.push({ x, z, y });
    }
  // fill from the east arm, then around the ring
  const ox = c[0] + 8;
  const oz = c[2] + 1;
  spots.sort((a, b) => Math.hypot(a.x - ox, a.z - oz) - Math.hypot(b.x - ox, b.z - oz));
  const take = (tx: number, tz: number) => {
    let best = 0;
    let bd = Infinity;
    spots.forEach((s, i) => {
      const d = Math.hypot(s.x - tx, s.z - tz);
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    return spots.splice(best, 1)[0];
  };
  const clinic = take(c[0] - 9, c[2] - 5);
  const filter = take(c[0] + RIVER_DX - 2.5, c[2] - 8.5);
  // river cells from the hill to the inner shore
  const river: Spot[] = [];
  for (let z = c[2] - 15; z <= c[2] - 4; z++) {
    const h = groundAt(k, c[0] + RIVER_DX, z);
    if (h !== undefined) river.push({ x: c[0] + RIVER_DX, z, y: h });
  }
  // pier: from the inner shore on the south-east, 4 cells out over the lagoon
  let px = c[0] + 10;
  const pz = c[2] + 3;
  while (px > c[0] && groundAt(k, px, pz) !== undefined) px--;
  const pierShore = groundAt(k, px + 1, pz) ?? 0.6;
  // antenna on the hill
  let ant: Spot = { x: c[0] + 6, z: c[2] - 11, y: groundAt(k, c[0] + 6, c[2] - 11) ?? 2 };
  for (let dz = 0; dz < 6 && groundAt(k, ant.x, ant.z) === undefined; dz++) ant = { x: ant.x, z: ant.z + 1, y: groundAt(k, ant.x, ant.z + 1) ?? 2 };
  return { spots, clinic, filter, river, pier: { x: px, z: pz, y: pierShore }, ant };
};

const PLANS = { A: plan("A"), B: plan("B") };

export const townVoxels = (k: IslandKey, s: TownState, night: boolean) => {
  const P = PLANS[k];
  const v: Voxel[] = [];
  const glow: Voxel[] = [];
  // river
  for (const r of P.river) v.push({ x: r.x, y: r.y + 0.02, z: r.z, sx: 1.25, sy: 0.08, sz: 1.02, color: s.dirty ? "#6b8e23" : "#4aa3df" });
  // houses (+ rubble where the storm knocked them down)
  const n = Math.min(P.spots.length, s.houses + s.ruined);
  let ruined = s.ruined;
  for (let i = 0; i < n; i++) {
    const h = P.spots[i];
    if (ruined > 0 && i % 3 === 1) {
      ruined--;
      v.push({ x: h.x - 0.2, y: h.y + 0.1, z: h.z, sx: 1.1, sy: 0.2, sz: 0.5, color: "#c9a06a" }, { x: h.x + 0.25, y: h.y + 0.15, z: h.z + 0.2, sx: 0.4, sy: 0.3, sz: 0.9, color: "#b08a55" });
      continue;
    }
    const stone = i / Math.max(1, n) < s.stone || s.stone >= 1;
    const tall = stone ? 0.95 : 0.7;
    v.push({ x: h.x, y: h.y + tall / 2, z: h.z, sx: 1.15, sy: tall, sz: 1.0, color: stone ? "#b4b8bd" : "#c9a06a" });
    v.push({ x: h.x, y: h.y + tall + 0.15, z: h.z, sx: 1.35, sy: 0.3, sz: 1.2, color: stone ? (i % 2 ? "#8f4a2c" : "#6d5a46") : "#d8bd7c" });
    // lit window at night when the town has power, a torch otherwise
    if (night && s.lights) glow.push({ x: h.x - 0.25, y: h.y + tall * 0.55, z: h.z + 0.51, sx: 0.3, sy: 0.25, sz: 0.04, color: "#ffd27a" });
    else if (night && i % 4 === 0) glow.push({ x: h.x + 0.7, y: h.y + 0.6, z: h.z + 0.5, sx: 0.14, sy: 0.3, sz: 0.14, color: "#ff8a2a" });
    // street lights
    if (s.lights && i % 3 === 0) {
      v.push({ x: h.x + 0.85, y: h.y + 0.6, z: h.z + 0.75, sx: 0.08, sy: 1.2, sz: 0.08, color: "#3d4450" });
      (night ? glow : v).push({ x: h.x + 0.85, y: h.y + 1.25, z: h.z + 0.75, sx: 0.24, sy: 0.18, sz: 0.24, color: night ? "#ffe08a" : "#fff3c4" });
    }
  }
  // clinic: white building, red cross on the roof
  if (s.clinic) {
    const h = P.clinic;
    v.push({ x: h.x, y: h.y + 0.6, z: h.z, sx: 2.2, sy: 1.2, sz: 1.5, color: "#f4f6f8" }, { x: h.x, y: h.y + 1.25, z: h.z, sx: 2.3, sy: 0.12, sz: 1.6, color: "#d5dadf" });
    v.push({ x: h.x, y: h.y + 1.33, z: h.z, sx: 1.1, sy: 0.05, sz: 0.3, color: "#e63946" }, { x: h.x, y: h.y + 1.33, z: h.z, sx: 0.3, sy: 0.05, sz: 1.1, color: "#e63946" });
    if (night && s.lights) glow.push({ x: h.x, y: h.y + 0.7, z: h.z + 0.76, sx: 1.4, sy: 0.3, sz: 0.04, color: "#fff3c4" });
  }
  // dock
  if (s.dock) {
    const p = P.pier;
    for (let i = 0; i < 5; i++) v.push({ x: p.x - i + 0.5, y: 0.32, z: p.z, sx: 1, sy: 0.14, sz: 1.3, color: i % 2 ? "#a0703c" : "#8a5a33" });
    for (let i = 1; i < 5; i += 2) for (const dz of [-0.6, 0.6]) v.push({ x: p.x - i + 0.5, y: 0.05, z: p.z + dz, sx: 0.18, sy: 0.6, sz: 0.18, color: "#5c3a20" });
    if (s.lights) (night ? glow : v).push({ x: p.x - 3.5, y: 0.95, z: p.z + 0.6, sx: 0.22, sy: 0.18, sz: 0.22, color: "#ffe08a" });
  }
  // turbine (water wheel) + generator on the river
  if (s.turbine && P.river.length > 4) {
    const r = P.river[Math.floor(P.river.length * 0.6)];
    for (const [dy, dz] of [[0.9, 0], [-0.1, 0], [0.4, 0.5], [0.4, -0.5]] as const) v.push({ x: r.x - 0.7, y: r.y + 0.4 + dy * 0.6, z: r.z + dz, sx: 0.15, sy: 0.25, sz: 0.3, color: "#8a5a33" });
    v.push({ x: r.x - 0.7, y: r.y + 0.65, z: r.z, sx: 0.2, sy: 0.25, sz: 0.25, color: "#3d4450" });
    v.push({ x: r.x - 1.6, y: r.y + 0.45, z: r.z, sx: 0.8, sy: 0.9, sz: 0.8, color: "#3d6b8c" });
    if (s.lights) glow.push({ x: r.x - 1.6, y: r.y + 0.75, z: r.z + 0.41, sx: 0.2, sy: 0.2, sz: 0.04, color: "#ffd27a" });
  }
  // water filter next to the river
  if (s.filter) {
    const f = P.filter;
    v.push({ x: f.x, y: f.y + 0.35, z: f.z, sx: 1, sy: 0.7, sz: 0.8, color: "#6d7176" }, { x: f.x, y: f.y + 0.8, z: f.z, sx: 0.9, sy: 0.2, sz: 0.7, color: "#4aa3df" });
  }
  // Toño's antenna on the hill
  if (s.antenna) {
    const a = P.ant;
    for (let i = 0; i < 6; i++) v.push({ x: a.x, y: a.y + 0.5 + i, z: a.z, sx: 0.35 - i * 0.04, sy: 1, sz: 0.35 - i * 0.04, color: i % 2 ? "#bdbdbd" : "#9aa3ad" });
    glow.push({ x: a.x, y: a.y + 6.2, z: a.z, sx: 0.3, sy: 0.3, sz: 0.3, color: "#ff5a3c" });
  }
  return { v, glow };
};

// Where the yearly boat of newcomers enters the lagoon (south opening)
export const arrivalPath = (k: IslandKey): { x: number; from: number; to: number } => {
  const c = centerOf(k);
  return { x: c[0], from: c[2] + 34, to: c[2] + 13 };
};
