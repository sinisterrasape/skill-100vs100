import type { Expr, Pose } from "../story/types";

export type KidLook = {
  shirt: string;
  pants: string;
  hair: string;
  skin: string;
  long?: boolean;
  glasses?: boolean;
};

const Box = ({ p, s, c, r }: { p: [number, number, number]; s: [number, number, number]; c: string; r?: number }) => (
  <mesh position={p} rotation={[0, 0, r ?? 0]} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={0.85} />
  </mesh>
);

// Default expression for each pose when the script does not set one
const exprFor = (pose: Pose): Expr => {
  if (pose === "cheer") return "happy";
  if (pose === "shake" || pose === "sit") return "sad";
  if (pose === "deny") return "angry";
  return "neutral";
};

const MOUTH = "#4a1414";

// Face drawn on the front of the head (head-local coords, head centre at y 0, front at z 0.43)
const Face = ({ expr, t, ph, talking, glasses }: { expr: Expr; t: number; ph: number; talking: boolean; glasses?: boolean }) => {
  // blink for ~0.12 s every ~3.4 s
  const blink = (t + ph) % 3.4 < 0.12 ? 0.15 : 1;
  const eyeH = expr === "surprised" ? 0.22 : expr === "happy" ? 0.12 : 0.16;
  const browY = expr === "surprised" ? 0.27 : expr === "angry" ? 0.17 : 0.21;
  const browTilt = expr === "angry" ? 0.45 : expr === "sad" ? -0.4 : 0;
  const talk = talking ? Math.abs(Math.sin(t * 13 + ph)) : 0;
  return (
    <group>
      {/* eyes */}
      <Box p={[-0.2, 0.05, 0.43]} s={[0.13, eyeH * blink, 0.02]} c="#111111" />
      <Box p={[0.2, 0.05, 0.43]} s={[0.13, eyeH * blink, 0.02]} c="#111111" />
      {/* eyebrows: inner ends drop when angry, rise when sad */}
      <Box p={[-0.2, browY, 0.44]} s={[0.22, 0.05, 0.02]} c="#2a1a10" r={-browTilt} />
      <Box p={[0.2, browY, 0.44]} s={[0.22, 0.05, 0.02]} c="#2a1a10" r={browTilt} />
      {glasses ? <Box p={[0, 0.05, 0.45]} s={[0.7, 0.06, 0.02]} c="#222222" /> : null}
      {/* mouth */}
      {expr === "happy" ? (
        <>
          <Box p={[0, -0.2, 0.43]} s={[0.3, 0.1 + 0.08 * talk, 0.02]} c={MOUTH} />
          <Box p={[-0.17, -0.15, 0.43]} s={[0.07, 0.07, 0.02]} c={MOUTH} />
          <Box p={[0.17, -0.15, 0.43]} s={[0.07, 0.07, 0.02]} c={MOUTH} />
          <Box p={[-0.3, -0.08, 0.43]} s={[0.12, 0.07, 0.02]} c="#f28b8b" />
          <Box p={[0.3, -0.08, 0.43]} s={[0.12, 0.07, 0.02]} c="#f28b8b" />
        </>
      ) : expr === "sad" ? (
        <>
          <Box p={[0, -0.18, 0.43]} s={[0.22, 0.05 + 0.05 * talk, 0.02]} c={MOUTH} />
          <Box p={[-0.14, -0.23, 0.43]} s={[0.07, 0.06, 0.02]} c={MOUTH} />
          <Box p={[0.14, -0.23, 0.43]} s={[0.07, 0.06, 0.02]} c={MOUTH} />
          {/* a tear */}
          <Box p={[0.22, -0.06 - ((t * 0.4 + ph) % 0.25), 0.44]} s={[0.05, 0.08, 0.02]} c="#7fc8ff" />
        </>
      ) : expr === "surprised" ? (
        <Box p={[0, -0.2, 0.43]} s={[0.15, 0.17, 0.02]} c={MOUTH} />
      ) : expr === "angry" ? (
        <>
          <Box p={[0, -0.2, 0.43]} s={[0.32, 0.07 + 0.1 * talk, 0.02]} c={MOUTH} />
          <Box p={[0, -0.18 + 0.03 * talk, 0.44]} s={[0.26, 0.03, 0.02]} c="#ffffff" />
        </>
      ) : (
        <Box p={[0, -0.2, 0.43]} s={[0.24, 0.05 + 0.09 * talk, 0.02]} c={MOUTH} />
      )}
    </group>
  );
};

// Blocky kid. All motion is a pure function of `t` (seconds) so renders are deterministic.
export const Kid = ({
  look,
  pose = "stand",
  expr,
  t,
  seed = 0,
  position,
  rotation = 0,
  scale = 1,
  face = true,
}: {
  look: KidLook;
  pose?: Pose;
  expr?: Expr;
  t: number;
  seed?: number;
  position: [number, number, number];
  rotation?: number;
  scale?: number;
  face?: boolean; // tiny map figures skip the face details
}) => {
  const ph = seed * 1.7;
  const bob = 0.03 * Math.sin(t * 3.2 + ph);
  let armL = 0; // rotation about x (negative = forward/up)
  let armR = 0;
  let armLz = 0;
  let armRz = 0;
  let bodyX = 0;
  let offset: [number, number, number] = [0, bob, 0];
  let groupRotX = 0;
  let legBend = 0;
  let legSwing = 0;
  let headY = 0.08 * Math.sin(t * 0.9 + ph); // idle look-around
  let headX = 0;

  switch (pose) {
    case "walk":
      legSwing = 0.55 * Math.sin(t * 9 + ph);
      armL = 0.5 * Math.sin(t * 9 + ph);
      armR = -armL;
      offset = [0, Math.abs(Math.sin(t * 9 + ph)) * 0.08, 0];
      break;
    case "deny":
      // shaking the head "no", arms crossed in front
      headY = 0.55 * Math.sin(t * 11 + ph);
      armL = -1.1;
      armR = -1.1;
      armLz = -0.6;
      armRz = 0.6;
      break;
    case "talk":
      armR = -0.5 - 0.45 * Math.abs(Math.sin(t * 4 + ph));
      headX = 0.06 * Math.sin(t * 5 + ph);
      break;
    case "point":
      armR = -1.5;
      break;
    case "carry":
    case "hold":
      armL = -1.2;
      armR = -1.2;
      break;
    case "cheer":
      armL = -2.8 + 0.25 * Math.sin(t * 6 + ph);
      armR = -2.8 + 0.25 * Math.sin(t * 6 + ph + 1);
      offset = [0, Math.abs(Math.sin(t * 5 + ph)) * 0.18, 0];
      headX = -0.15;
      break;
    case "work":
      armR = -0.9 - 0.6 * Math.sin(t * 9 + ph);
      armL = -0.9 - 0.6 * Math.sin(t * 9 + ph + Math.PI);
      bodyX = 0.25;
      headX = 0.2;
      break;
    case "shake":
      offset = [0.025 * Math.sin(t * 40 + ph), 0, 0];
      armL = -0.3;
      armR = -0.3;
      bodyX = 0.15;
      headX = 0.25;
      break;
    case "climb":
      armL = -2.9;
      armR = -2.6 + 0.3 * Math.sin(t * 4);
      headX = -0.3;
      break;
    case "sit":
      legBend = 1;
      offset = [0, -0.45, 0];
      headX = 0.3;
      break;
    case "lie":
      groupRotX = -Math.PI / 2;
      offset = [0, 0.25, 1.2];
      armLz = 0.4;
      armRz = -0.4;
      headY = 0;
      break;
    default:
      armLz = 0.05 * Math.sin(t * 2 + ph);
  }
  const e = expr ?? exprFor(pose);

  return (
    <group position={position} rotation={[0, rotation, 0]} scale={scale}>
      <group position={offset} rotation={[groupRotX, 0, 0]}>
        {/* legs */}
        <group position={[0, 0.9, 0]} rotation={[legBend * -1.4, 0, 0]}>
          <group rotation={[legSwing, 0, 0]}>
            <Box p={[-0.25, -0.45, 0]} s={[0.38, 0.9, 0.4]} c={look.pants} />
          </group>
          <group rotation={[-legSwing, 0, 0]}>
            <Box p={[0.25, -0.45, 0]} s={[0.38, 0.9, 0.4]} c={look.pants} />
          </group>
        </group>
        <group position={[0, 0.9, 0]} rotation={[bodyX, 0, 0]}>
          <Box p={[0, 0.45, 0]} s={[0.95, 0.95, 0.5]} c={look.shirt} />
          <group position={[-0.62, 0.85, 0]} rotation={[armL, 0, armLz]}>
            <Box p={[0, -0.4, 0]} s={[0.28, 0.85, 0.32]} c={look.skin} />
          </group>
          <group position={[0.62, 0.85, 0]} rotation={[armR, 0, armRz]}>
            <Box p={[0, -0.4, 0]} s={[0.28, 0.85, 0.32]} c={look.skin} />
          </group>
          {/* head: pivots at the neck so it can nod and shake */}
          <group position={[0, 0.95, 0]} rotation={[headX, headY, 0]}>
            <group position={[0, 0.4, 0]}>
              <Box p={[0, 0, 0]} s={[0.85, 0.85, 0.85]} c={look.skin} />
              <Box p={[0, 0.47, -0.05]} s={[0.92, 0.25, 0.95]} c={look.hair} />
              <Box p={[0, 0.2, -0.43]} s={[0.92, look.long ? 1.1 : 0.5, 0.12]} c={look.hair} />
              {look.long ? <Box p={[-0.45, -0.15, -0.1]} s={[0.1, 0.9, 0.7]} c={look.hair} /> : null}
              {look.long ? <Box p={[0.45, -0.15, -0.1]} s={[0.1, 0.9, 0.7]} c={look.hair} /> : null}
              {face ? (
                <Face expr={e} t={t} ph={ph} talking={pose === "talk" || pose === "deny" || pose === "point"} glasses={look.glasses} />
              ) : (
                <>
                  <Box p={[-0.2, 0.05, 0.43]} s={[0.13, 0.16, 0.02]} c="#111111" />
                  <Box p={[0.2, 0.05, 0.43]} s={[0.13, 0.16, 0.02]} c="#111111" />
                </>
              )}
            </group>
          </group>
          {pose === "carry" ? (
            <>
              <Box p={[-0.2, 0.35, 0.75]} s={[0.25, 0.12, 0.6]} c="#7fb3d5" />
              <Box p={[0.2, 0.4, 0.75]} s={[0.25, 0.12, 0.6]} c="#9cc9e3" />
            </>
          ) : null}
          {pose === "hold" ? <Box p={[0, 0.5, 0.85]} s={[1.1, 0.18, 0.18]} c="#5b6b3a" /> : null}
        </group>
      </group>
    </group>
  );
};
