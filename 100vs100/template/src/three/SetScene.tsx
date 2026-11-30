import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo } from "react";
import { useVideoConfig } from "remotion";
import * as THREE from "three";
import { mulberry32 } from "../random";
import { CAST, EXTRA_HAIR, EXTRA_SHIRTS, EXTRA_SKINS } from "../story/cast";
import type { CastRef, SetScene as SetSpec, TimeOfDay } from "../story/types";
import { type CamPose, lensed, orbitPose } from "./camera";
import { Birds, Fish } from "./Fauna";
import { SetSky } from "./Sky";
import { Kid } from "./Kid";
import { goalVoxels } from "./goal";
import { SceneObject } from "./props";
import { GOAL } from "../story/config";
import { shipVoxels } from "./ship";
import type { Voxel } from "./voxels";
import { VoxelSet } from "./voxels";

// ---- camera: never still. A slow orbit + push-in over the whole segment, a punch-in
// on every new line of narration, and a little handheld sway. Pure function of the frame.
export const setPose = (spec: SetSpec, frame: number, segDur = 300, beatStarts: number[] = [0], wide: boolean[] = []): CamPose => {
  const base = basePose(spec);
  const u = Math.min(1, frame / Math.max(1, segDur));
  const dir = (spec.set.length + (spec.island === "A" ? 0 : 1)) % 2 ? 1 : -1;
  let p = orbitPose(base, dir * (u - 0.5) * 0.3, 0.22 * u);
  // punch-in / pull-out alternating on each beat after the first
  let fov = base.fov;
  for (let i = 0; i < beatStarts.length; i++) {
    if (i === 0 && !wide[0]) continue;
    const k = Math.min(1, Math.max(0, (frame - beatStarts[i]) / 16));
    const e = k * k * (3 - 2 * k);
    // a "wide" beat pulls out so the whole body is in frame (e.g. to show an ankle)
    const goal = wide[i] ? base.fov + 16 : i % 2 ? base.fov - 8 : base.fov;
    fov = fov + (goal - fov) * e;
  }
  p = { ...p, fov };
  const sway: [number, number, number] = [0.06 * Math.sin(frame / 23), 0.05 * Math.sin(frame / 31 + 1), 0.04 * Math.sin(frame / 19)];
  return lensed({ ...p, pos: [p.pos[0] + sway[0], p.pos[1] + sway[1], p.pos[2] + sway[2]] });
};

const basePose = (spec: SetSpec): CamPose => {
  const side = spec.set === "cliff" ? 1.5 : 0;
  const base: CamPose =
    spec.set === "ship" || spec.set === "build"
      ? { pos: [2, 5.2, 13], target: [0, 1.8, -1.5], fov: 40 }
      : spec.set === "board" || spec.set === "checklist"
        ? { pos: [0, 3.4, 10.5], target: [0, 2.3, -1.5], fov: 40 }
        : spec.set === "cliff"
          ? { pos: [side + 4, 4.5, 10], target: [1, 2.2, -1], fov: 42 }
          : { pos: [0, 4.4, 11.5], target: [0, 1.5, 0], fov: 40 };
  // big groups: step back so nobody is cut at the edges
  const extra = Math.max(0, spec.cast.length - 4);
  if (!extra) return base;
  return { ...base, pos: [base.pos[0], base.pos[1] + extra * 0.45, base.pos[2] + extra * 1.6] };
};

// ---- where the named cast stands in each set ----
const SLOTS: Record<string, [number, number, number, number][]> = {
  default: [[-1.7, 0, 1, 0.25], [1.7, 0, 1, -0.25], [-4, 0, 0, 0.4], [4, 0, 0, -0.4]],
  fire: [[-2.6, 0, 0.3, 0.9], [2.6, 0, 0.3, -0.9], [0, 0, -1.8, 0], [-1.4, 0, -1.6, 0.4]],
  board: [[-3.2, 0, 1.4, 0.35], [-0.4, 0, 1.8, 0], [-5.2, 0, 1, 0.5], [1.6, 0, 1, -0.3]],
  ship: [[-2.5, 0, 2, 0.3], [2.8, 0, 2, -0.3], [0.5, 0, 2.6, 0], [-5, 0, 1.2, 0.5]],
  cliff: [[0.5, 0, 1.2, 0.2], [-2.2, 0, 1.6, 0.4], [3, 0, 0.6, -0.2]],
};

// More characters than slots: spread everyone on a shallow arc facing the camera
const arcSlots = (n: number): [number, number, number, number][] =>
  Array.from({ length: n }, (_, i) => {
    const u = n === 1 ? 0.5 : i / (n - 1);
    const x = (u - 0.5) * Math.min(12, 1.9 * n);
    return [x, 0, 1.6 - Math.abs(u - 0.5) * 1.6 + (i % 2) * 0.5, -x * 0.07];
  });

export const castPositions = (spec: SetSpec) => {
  const base = SLOTS[spec.set === "checklist" ? "board" : spec.set === "build" ? "ship" : spec.set] ?? SLOTS.default;
  const slots = spec.cast.length > base.length ? arcSlots(spec.cast.length) : base;
  return spec.cast.map((c, i) => {
    const s = slots[i % slots.length];
    if (c.pose === "climb") return { ref: c, pos: [3.2, 2.2, -0.4] as [number, number, number], rot: -0.3 };
    if (c.pose === "lie" || c.pose === "sleep" || c.pose === "dead") return { ref: c, pos: [s[0], 0, s[2] - 1] as [number, number, number], rot: 0.6 };
    return { ref: c, pos: [s[0], s[1], s[2]] as [number, number, number], rot: s[3] };
  });
};

const LIGHT: Record<TimeOfDay, { sky: string; amb: number; ambColor: string; sun: number; sunColor: string; fog: [number, number] }> = {
  day: { sky: "#8fd3ff", amb: 0.85, ambColor: "#ffffff", sun: 1.5, sunColor: "#fff4e0", fog: [30, 70] },
  dusk: { sky: "#f4a261", amb: 0.55, ambColor: "#ffd2b0", sun: 1.0, sunColor: "#ff9a5a", fog: [24, 60] },
  night: { sky: "#1a2c5c", amb: 0.7, ambColor: "#a9bdff", sun: 0.85, sunColor: "#c4d2ff", fog: [24, 60] },
};

const CameraRig = ({ pose }: { pose: CamPose }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = pose.fov;
    cam.position.set(...pose.pos);
    cam.lookAt(...pose.target);
    cam.updateProjectionMatrix();
  }, [camera, pose]);
  return null;
};

const palm = (x: number, z: number, h: number): Voxel[] => {
  const v: Voxel[] = [];
  for (let i = 0; i < h; i++) v.push({ x: x + i * 0.06, y: i + 0.5, z, sx: 0.5, sz: 0.5, color: i % 2 ? "#8a6a42" : "#7a5a36" });
  const top = h + 0.2;
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.8, 0.8], [-0.8, -0.8]])
    v.push({ x: x + dx * 1.1 + h * 0.06, y: top - 0.2, z: z + dz * 1.1, sx: 1.8 * Math.abs(dx || 0.4), sy: 0.2, sz: 1.8 * Math.abs(dz || 0.4), color: "#3c9440" });
  return v;
};

const buildSet = (spec: SetSpec) => {
  const r = mulberry32(spec.set.length * 31 + (spec.island === "A" ? 1 : 2));
  const v: Voxel[] = [];
  const emissive: Voxel[] = [];
  const time = spec.time ?? "day";
  const grassy = spec.set === "meeting" || spec.set === "board" || spec.set === "checklist" || spec.set === "field";
  const rocky = spec.set === "cliff";
  // ground
  for (let x = -16; x <= 16; x++)
    for (let z = -14; z <= 8; z++) {
      if (spec.set === "beach" && z < -5) continue; // sea starts here
      if (rocky && z < -4) continue;
      const c = rocky
        ? r() > 0.5 ? "#8b8f94" : "#7d8186"
        : grassy || (spec.set === "fire" && z < -3)
          ? r() > 0.5 ? "#5fa83f" : "#56993a"
          : r() > 0.5 ? "#e9d39a" : "#dcc489";
      v.push({ x, y: -0.5, z, color: c });
    }
  if (spec.set === "beach" || spec.set === "cliff") {
    // nothing: the sea plane is drawn separately
  }
  if (spec.set === "beach") v.push(...palm(-7, -2, 6), ...palm(8, -3, 7));
  if (spec.set === "cliff") {
    if (spec.island === "B") v.push(...palm(3.2, -1, 7));
    else {
      v.push({ x: 2.5, y: 2, z: -1, sx: 0.2, sy: 4, sz: 0.2, color: "#9e9e9e" });
      v.push({ x: 2.5, y: 4, z: -1, sx: 1.6, sy: 0.15, sz: 0.15, color: "#bdbdbd" });
      v.push({ x: 2.5, y: 3.6, z: -1, sx: 1.1, sy: 0.15, sz: 0.15, color: "#bdbdbd" });
    }
  }
  if (spec.set === "fire" || spec.set === "hut" || spec.set === "meeting") {
    // hut (crooked in the "hut" set)
    const hx = spec.set === "hut" ? 3 : 0;
    const hz = spec.set === "hut" ? -3 : -7;
    for (let x = -3; x <= 3; x++)
      for (let y = 0; y < 3; y++) v.push({ x: hx + x + (spec.set === "hut" ? y * 0.25 : 0), y: y + 0.5, z: hz, color: (x + y) % 2 ? "#8a5a33" : "#7a4e2b" });
    for (let x = -4; x <= 4; x++) v.push({ x: hx + x + (spec.set === "hut" ? 0.9 : 0), y: 3.5 + (spec.set === "hut" ? x * 0.12 : 0), z: hz + 0.5, sz: 2.5, color: "#c79a5b" });
    v.push({ x: hx + 0.3, y: 1, z: hz + 0.05, sx: 1.2, sy: 2, sz: 0.2, color: "#3b2414" });
  }
  if (spec.set === "fire") {
    v.push({ x: 0, y: 0.15, z: 0.8, sx: 1.6, sy: 0.3, sz: 0.35, color: "#6b4426" });
    v.push({ x: 0, y: 0.15, z: 0.8, sx: 0.35, sy: 0.3, sz: 1.6, color: "#5c3a20" });
  }
  if (spec.set === "meeting") {
    v.push({ x: 0, y: 0.3, z: 3.4, sx: 3, sy: 0.6, sz: 0.6, color: "#6b4426" });
  }
  if (spec.set === "board" || spec.set === "checklist") {
    // wooden board on two posts
    const light = spec.set === "checklist";
    v.push({ x: -3.6, y: 2, z: -2, sx: 0.35, sy: 4, sz: 0.35, color: "#5c3a20" });
    v.push({ x: 3.6, y: 2, z: -2, sx: 0.35, sy: 4, sz: 0.35, color: "#5c3a20" });
    for (let i = 0; i < 6; i++) v.push({ x: 0, y: 1.3 + i * 0.5, z: -2.1, sx: 7, sy: 0.46, sz: 0.2, color: (i % 2 ? (light ? "#c9a06a" : "#8a5a33") : light ? "#b88f5c" : "#7a4e2b") });
    // a torch
    v.push({ x: -5, y: 1.2, z: -1.5, sx: 0.2, sy: 2.4, sz: 0.2, color: "#5c3a20" });
  }
  if (spec.set === "build" && GOAL.kind !== "ship") {
    // the goal under construction (tower, city…), with a pile of materials
    for (const b of goalVoxels(spec.hull ?? 0.5, { scale: 1.6 })) v.push({ ...b, z: b.z - 4 });
    for (let i = 0; i < 4; i++) v.push({ x: 6 + (i % 2) * 0.2, y: 0.25 + i * 0.4, z: 0.5, sx: 0.5, sy: 0.4, sz: 3, color: "#9a6a3c" });
  }
  if (spec.set === "ship" || (spec.set === "build" && GOAL.kind === "ship")) {
    for (const b of shipVoxels(spec.hull ?? 0.5, { broken: spec.broken, rotten: spec.rotten })) v.push({ ...b, z: b.z - 2.5, y: b.y + 0.4 });
    // stands and scaffold
    for (const x of [-3, 0, 3]) v.push({ x, y: 0.2, z: -2.5, sx: 0.5, sy: 0.5, sz: 2.4, color: "#5c3a20" });
    for (const x of [-4.5, 4.5]) v.push({ x, y: 2, z: -4.2, sx: 0.25, sy: 4, sz: 0.25, color: "#8a6a42" });
    v.push({ x: 0, y: 3.9, z: -4.2, sx: 9.2, sy: 0.2, sz: 0.25, color: "#8a6a42" });
    // logs and planks pile
    for (let i = 0; i < 4; i++) v.push({ x: 6 + (i % 2) * 0.2, y: 0.25 + i * 0.4, z: 0.5, sx: 0.5, sy: 0.4, sz: 3, color: "#9a6a3c" });
  }
  // fire / torch flames handled as emissive (animated in render)
  return { v, emissive, time };
};

const extrasFor = (spec: SetSpec) => {
  const n = spec.crowd ?? 0;
  const r = mulberry32(n * 13 + spec.set.length);
  return Array.from({ length: n }, (_, i) => {
    const a = -Math.PI * 0.9 + (Math.PI * 0.8 * i) / Math.max(1, n - 1) + (r() - 0.5) * 0.15;
    const rad = 6 + r() * 2.5;
    return {
      look: {
        shirt: EXTRA_SHIRTS[Math.floor(r() * EXTRA_SHIRTS.length)],
        pants: "#3b4252",
        hair: EXTRA_HAIR[Math.floor(r() * EXTRA_HAIR.length)],
        skin: EXTRA_SKINS[Math.floor(r() * EXTRA_SKINS.length)],
        long: r() > 0.6,
      },
      pos: [Math.cos(a) * rad, 0, Math.sin(a) * rad * 0.55 - 1.5] as [number, number, number],
      rot: -a - Math.PI / 2,
      seed: i + 3,
      pose: (spec.set === "ship" || spec.set === "build" ? "work" : r() > 0.7 ? "talk" : "stand") as CastRef["pose"],
    };
  });
};

const BIRD_CENTERS: [number, number][] = [[-4, -8], [6, -10]];
const FISH_SPOTS: [number, number][] = [[-9, -12], [-2, -16], [5, -11], [11, -15], [0, -22]];

export const SetScene = ({ spec, frame, segDur, beatStarts, wide }: { spec: SetSpec; frame: number; segDur: number; beatStarts: number[]; wide: boolean[] }) => {
  const { width, height } = useVideoConfig();
  const built = useMemo(() => buildSet(spec), [spec]);
  const extras = useMemo(() => extrasFor(spec), [spec]);
  const placed = useMemo(() => castPositions(spec), [spec]);
  const L = LIGHT[built.time];
  const t = frame / 30;
  const pose = setPose(spec, frame, segDur, beatStarts, wide);
  const night = built.time === "night";
  const outdoorsLife = !night && spec.set !== "board" && spec.set !== "checklist";
  // two islanders crossing the background in daytime sets
  const passers =
    built.time === "day" && spec.set !== "cliff"
      ? [0, 1].map((i) => {
          const span = 26;
          const x = ((t * 1.6 + i * 13) % span) - span / 2;
          const z = spec.set === "beach" ? -3.6 - i : -9.5 - i * 1.5;
          return { x: i ? -x : x, z, rot: i ? -Math.PI / 2 : Math.PI / 2, i };
        })
      : [];
  const flick = 0.75 + 0.25 * Math.sin(frame * 0.9) * Math.sin(frame * 0.37 + 1);
  const hasFire = spec.set === "fire";
  const hasTorch = (spec.set === "board" || spec.set === "checklist") && built.time !== "day";
  const seaY = spec.set === "cliff" ? -10 : -0.45;

  const flames: Voxel[] = [];
  if (hasFire) {
    flames.push({ x: 0, y: 0.55, z: 0.8, sx: 0.7, sy: 0.7 * flick + 0.2, sz: 0.7, color: "#ff7a1a" });
    flames.push({ x: 0.1, y: 0.9 + flick * 0.2, z: 0.85, sx: 0.4, sy: 0.5 * flick, sz: 0.4, color: "#ffd23f" });
  }
  if (hasTorch) flames.push({ x: -5, y: 2.6, z: -1.5, sx: 0.4, sy: 0.5 * flick + 0.2, sz: 0.4, color: "#ff9a2a" });

  return (
    <ThreeCanvas width={width} height={height} shadows style={{ backgroundColor: L.sky }}>
      <CameraRig pose={pose} />
      <fog attach="fog" args={[L.sky, spec.set === "cliff" ? 60 : L.fog[0], spec.set === "cliff" ? 160 : L.fog[1]]} />
      <ambientLight intensity={L.amb} color={L.ambColor} />
      <directionalLight
        position={[-8, 18, 10]}
        intensity={L.sun}
        color={L.sunColor}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
      />
      {hasFire ? <pointLight position={[0, 1.6, 0.8]} intensity={60 * flick} distance={18} decay={1.6} color="#ffae5c" castShadow /> : null}
      {hasTorch ? <pointLight position={[-5, 3, -1]} intensity={70 * flick} distance={18} decay={1.5} color="#ffae5c" /> : null}
      {night ? <hemisphereLight args={["#9fb6ff", "#3a3020", 0.6]} /> : null}
      {night ? <pointLight position={[2.5, 4.5, 5]} intensity={45} distance={20} decay={1.4} color="#ffd8a8" /> : null}
      {outdoorsLife ? <Birds t={t} centers={BIRD_CENTERS} count={6} height={[7, 10]} radius={[4, 9]} scale={0.8} seed={spec.set.length} /> : null}
      {spec.set === "beach" ? <Fish t={t} spots={FISH_SPOTS} waterY={-0.6} /> : null}
      {passers.map((p) => (
        <Kid key={`p${p.i}`} look={{ shirt: EXTRA_SHIRTS[p.i + 2], pants: "#3b4252", hair: EXTRA_HAIR[p.i], skin: EXTRA_SKINS[p.i + 1] }} pose="walk" t={t} seed={p.i + 9} position={[p.x, 0, p.z]} rotation={p.rot} />
      ))}
      {spec.set === "beach" || spec.set === "cliff" ? (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, seaY, -40]}>
          <planeGeometry args={[300, 80]} />
          <meshStandardMaterial color={built.time === "night" ? "#123055" : built.time === "dusk" ? "#3f6fa0" : "#2f86c9"} roughness={0.4} />
        </mesh>
      ) : null}
      <SetSky time={built.time} t={t} />
      <VoxelSet voxels={built.v} />
      {flames.length ? <VoxelSet voxels={flames} castShadow={false} emissive="#ff8a2a" /> : null}
      {extras.map((e, i) => (
        <Kid key={`x${i}`} look={e.look} pose={e.pose} t={t} seed={e.seed} position={e.pos} rotation={e.rot} />
      ))}
      {placed.map((p, i) => {
        const look = CAST[p.ref.id];
        if (!look) throw new Error(`Personaje "${p.ref.id}" no existe en cast.ts`);
        return <Kid key={p.ref.id + i} look={look} pose={p.ref.pose} expr={p.ref.expr} prop={p.ref.prop} t={t} seed={i} position={p.pos} rotation={p.rot} scale={p.ref.size ?? 1} />;
      })}
      {(spec.props ?? []).map((o, i) => (
        <SceneObject key={`o${i}`} p={o} />
      ))}
    </ThreeCanvas>
  );
};
