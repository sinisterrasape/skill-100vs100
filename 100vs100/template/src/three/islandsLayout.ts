import { SEED } from "../sim";
import type { IslandKey, SetId } from "../story/types";
import { buildIsland } from "./island";
import type { Voxel } from "./voxels";

export const ISLAND_A: [number, number, number] = [-19, 0, 0]; // 100 primeros
export const ISLAND_B: [number, number, number] = [19, 0, 0]; // 100 últimos

export const ISLANDS = {
  A: buildIsland(SEED, ISLAND_A[0], ISLAND_A[2]),
  B: buildIsland(SEED + 17, ISLAND_B[0], ISLAND_B[2]),
};

export const centerOf = (k: IslandKey) => (k === "A" ? ISLAND_A : ISLAND_B);

// Top height of the terrain per cell (first voxel of each cell = the terrain, not the huts)
const heightMap = (ground: Voxel[]) => {
  const m = new Map<string, number>();
  for (const v of ground) {
    const k = `${v.x},${v.z}`;
    if (!m.has(k)) m.set(k, v.y + (v.sy ?? 1) / 2);
  }
  return m;
};
export const HEIGHTS = { A: heightMap(ISLANDS.A.ground), B: heightMap(ISLANDS.B.ground) };

export const groundAt = (k: IslandKey, x: number, z: number) => HEIGHTS[k].get(`${Math.round(x)},${Math.round(z)}`);

// Highest terrain under a rectangle (to rest a ship on a bumpy hill)
export const maxGround = (k: IslandKey, x: number, z: number, hx: number, hz: number) => {
  let h = 0;
  for (let dx = -hx; dx <= hx; dx++) for (let dz = -hz; dz <= hz; dz++) h = Math.max(h, groundAt(k, x + dx, z + dz) ?? 0);
  return h;
};

// Where on the island each close-up set happens (for the minimap)
export const setLocation = (k: IslandKey, set: SetId, shipOnHill: boolean): [number, number] => {
  const c = centerOf(k);
  switch (set) {
    case "beach":
      return [c[0] + 2, c[2] + 12];
    case "cliff":
      return [c[0] + 7, c[2] - 12];
    case "ship":
      return shipOnHill ? [c[0] + 1, c[2] - 9] : [c[0], c[2] + 9];
    default:
      return [c[0] - 1.4, c[2] - 7];
  }
};

// The ultimos haul their hull up the hill before the storm and bring it back down to launch
export const HILL_WEEKS: [number, number] = [45.5, 400];
export const SHIP_HILL: [number, number] = [ISLAND_B[0] + 1, -9];
