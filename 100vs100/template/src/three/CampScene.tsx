import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { mulberry32 } from "../random";
import type { Voxel } from "./voxels";
import { VoxelSet } from "./voxels";

// Night scene: blocky kids around a campfire, in front of a hut.

type Kid = { x: number; z: number; rot: number; shirt: string; hair: string; skin: string };

const KIDS: Kid[] = [
  { x: -3.2, z: 0.6, rot: Math.PI / 2.4, shirt: "#f2f2f2", hair: "#1c1c1c", skin: "#e8b48a" },
  { x: 3.2, z: 0.4, rot: -Math.PI / 2.4, shirt: "#3aa0c8", hair: "#2a1a10", skin: "#c98e63" },
  { x: -1.4, z: -2.6, rot: Math.PI / 6, shirt: "#e46b4c", hair: "#1c1c1c", skin: "#d9a074" },
  { x: 1.6, z: -2.7, rot: -Math.PI / 6, shirt: "#f2c94c", hair: "#3b2414", skin: "#e8b48a" },
];

const KidMesh = ({ kid, bob, talk }: { kid: Kid; bob: number; talk: number }) => {
  const box = (p: [number, number, number], s: [number, number, number], color: string, key: string) => (
    <mesh key={key} position={p} castShadow receiveShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial color={color} roughness={0.85} />
    </mesh>
  );
  return (
    <group position={[kid.x, bob, kid.z]} rotation={[0, kid.rot, 0]}>
      {box([-0.25, 0.45, 0], [0.38, 0.9, 0.4], "#2d3b55", "legL")}
      {box([0.25, 0.45, 0], [0.38, 0.9, 0.4], "#2d3b55", "legR")}
      {box([0, 1.35, 0], [0.95, 0.95, 0.5], kid.shirt, "body")}
      <group position={[-0.62, 1.7, 0]} rotation={[talk, 0, 0]}>
        {box([0, -0.4, 0], [0.28, 0.85, 0.32], kid.skin, "armL")}
      </group>
      {box([0.62, 1.3, 0], [0.28, 0.85, 0.32], kid.skin, "armR")}
      {box([0, 2.25, 0], [0.85, 0.85, 0.85], kid.skin, "head")}
      {box([0, 2.72, -0.05], [0.92, 0.25, 0.95], kid.hair, "hair")}
      {box([0, 2.45, -0.43], [0.92, 0.5, 0.12], kid.hair, "hairBack")}
      {box([-0.2, 2.3, 0.43], [0.13, 0.16, 0.02], "#111111", "eyeL")}
      {box([0.2, 2.3, 0.43], [0.13, 0.16, 0.02], "#111111", "eyeR")}
    </group>
  );
};

const CameraRig = ({ frame }: { frame: number }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const ang = -0.25 + frame * 0.0016; // slow orbit
    cam.fov = 38;
    cam.position.set(Math.sin(ang) * 13, 6.5 - frame * 0.004, Math.cos(ang) * 13);
    cam.lookAt(0, 1.4, -0.8);
    cam.updateProjectionMatrix();
  }, [camera, frame]);
  return null;
};

export const CampScene = () => {
  const { width, height } = useVideoConfig();
  const frame = useCurrentFrame();

  const ground = useMemo(() => {
    const r = mulberry32(7);
    const v: Voxel[] = [];
    for (let x = -14; x <= 14; x++) {
      for (let z = -12; z <= 8; z++) {
        const sand = z > -4 || Math.abs(x) > 8;
        v.push({ x, y: -0.5, z, color: sand ? (r() > 0.5 ? "#c9b27a" : "#bfa66e") : r() > 0.5 ? "#4d8a3a" : "#447d33" });
      }
    }
    // hut
    for (let x = -3; x <= 3; x++)
      for (let y = 0; y < 3; y++) v.push({ x, y: y + 0.5, z: -7, color: (x + y) % 2 ? "#8a5a33" : "#7a4e2b" });
    for (let x = -4; x <= 4; x++) v.push({ x, y: 3.5, z: -6.5, sz: 2.5, color: "#c79a5b" });
    v.push({ x: 0, y: 1, z: -6.45, sx: 1.2, sy: 2, sz: 0.2, color: "#3b2414" });
    // logs around the fire
    v.push({ x: 0, y: 0.15, z: -0.8, sx: 1.6, sy: 0.3, sz: 0.35, color: "#6b4426" });
    v.push({ x: 0, y: 0.15, z: -0.8, sx: 0.35, sy: 0.3, sz: 1.6, color: "#5c3a20" });
    return v;
  }, []);

  // flickering fire, frame driven
  const flick = 0.75 + 0.25 * Math.sin(frame * 0.9) * Math.sin(frame * 0.37 + 1);
  const flames: Voxel[] = [
    { x: 0, y: 0.55, z: -0.8, sx: 0.7, sy: 0.7 * flick + 0.2, sz: 0.7, color: "#ff7a1a" },
    { x: 0.1, y: 0.9 + flick * 0.2, z: -0.75, sx: 0.4, sy: 0.5 * flick, sz: 0.4, color: "#ffd23f" },
  ];

  return (
    <ThreeCanvas width={width} height={height} shadows style={{ backgroundColor: "#0b1530" }}>
      <CameraRig frame={frame} />
      <fog attach="fog" args={["#0b1530", 14, 34]} />
      <ambientLight intensity={0.35} color="#7f9cff" />
      <directionalLight position={[-10, 20, -10]} intensity={0.35} color="#9db4ff" />
      <pointLight
        position={[0, 1.6, -0.8]}
        intensity={60 * flick}
        distance={18}
        decay={1.6}
        color="#ffae5c"
        castShadow
      />
      <VoxelSet voxels={ground} />
      <VoxelSet voxels={flames} castShadow={false} emissive="#ff8a2a" />
      {KIDS.map((k, i) => (
        <KidMesh
          key={i}
          kid={k}
          bob={0.04 * Math.sin(frame / 9 + i * 1.7)}
          talk={i === 0 ? -0.6 - 0.35 * Math.abs(Math.sin(frame / 6)) : 0}
        />
      ))}
    </ThreeCanvas>
  );
};
