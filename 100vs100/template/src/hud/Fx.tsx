import { Easing, Interactive, interpolate, useCurrentFrame } from "remotion";
import { LABELS } from "../story/config";
import type { FxKind, Mark } from "../story/types";
import { COLORS, TITLE_FONT } from "./fonts";
import { useTall } from "./layout";

// Animated pictograms that act out a line of narration. Frame is local to the beat.
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const outBack = Easing.bezier(0.34, 1.56, 0.64, 1);
const pop = (f: number, at: number, len = 10) => interpolate(f, [at, at + len], [0, 1], { ...clamp, easing: outBack });

const FishShape = ({ color = "#ff9f43", bone = false }: { color?: string; bone?: boolean }) =>
  bone ? (
    <g stroke="white" strokeWidth={4} strokeLinecap="round" fill="none">
      <circle cx={-26} cy={0} r={9} />
      <path d="M-17 0H22M22 0l10-10M22 0l10 10M-8 -10v20M2 -12v24M12 -10v20" />
    </g>
  ) : (
    <g>
      <path d="M-34 0C-20 -18 10 -20 22 0 10 20 -20 18 -34 0Z" fill={color} />
      <path d="M20 0 36 -14V14Z" fill={color} />
      <circle cx={-20} cy={-3} r={3.5} fill="#1b1b1b" />
      <path d="M-6 -8c4 4 4 12 0 16" stroke="rgba(0,0,0,0.25)" strokeWidth={3} fill="none" />
    </g>
  );

const Panel = ({ title, color, children }: { title: string; color: string; children: React.ReactNode }) => {
  const tall = useTall();
  return (
  <Interactive.Div
    name={`Fx ${title}`}
    style={{
      position: "absolute",
      right: tall ? 150 : 60,
      top: tall ? 600 : 230,
      width: 440,
      padding: "18px 20px 14px",
      borderRadius: 18,
      background: COLORS.panel,
      border: `4px solid ${color}`,
      boxShadow: "0 8px 0 rgba(0,0,0,0.35)",
      textAlign: "center",
    }}
  >
    <svg width={400} height={220} viewBox="-200 -110 400 220" style={{ display: "block" }}>
      {children}
    </svg>
    <div style={{ color, fontFamily: TITLE_FONT, fontSize: 34, marginTop: 6 }}>{title}</div>
  </Interactive.Div>
  );
};

// 0:12 — dinner: a plate, the fish eaten down to the bone, steam rising
const Dinner = () => {
  const f = useCurrentFrame();
  const eat = interpolate(f, [18, 48], [0, 1], clamp);
  return (
    <Panel title={LABELS.fx.dinner} color={COLORS.ultimos}>
      <ellipse cx={0} cy={30} rx={150 * pop(f, 0)} ry={48 * pop(f, 0)} fill="#e9e3d6" />
      <ellipse cx={0} cy={30} rx={110 * pop(f, 0)} ry={32 * pop(f, 0)} fill="#d4ccbb" />
      <g transform={`translate(0 22) scale(${2 * pop(f, 8)})`} opacity={1 - eat}>
        <FishShape />
      </g>
      <g transform={`translate(0 22) scale(${2 * pop(f, 8)})`} opacity={eat}>
        <FishShape bone />
      </g>
      {[-50, 0, 50].map((x, i) => {
        const y = -20 - ((f * 1.6 + i * 25) % 80);
        return <path key={i} d={`M${x} ${y + 30}c-10 -12 10 -18 0 -30`} stroke="white" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.6 * (1 - (-y - 20) / 80) * pop(f, 14)} />;
      })}
      {[-170, 170].map((x, i) => (
        <g key={i} transform={`translate(${x} 40) scale(${pop(f, 20 + i * 6)})`}>
          <path d="M0 -40c10 14 22 20 22 36a22 22 0 0 1-44 0c0-12 8-18 10-26 4 8 8 10 10 10 0-8-4-12 2-20z" fill={COLORS.ultimos} transform={`scale(${1 + 0.08 * Math.sin(f / 3 + i)})`} />
        </g>
      ))}
    </Panel>
  );
};

// 0:50 — three fish, one after the other, then the x3 counter
const Fish3 = () => {
  const f = useCurrentFrame();
  const n = Math.min(3, Math.floor(Math.max(0, f - 6) / 12) + (f >= 6 ? 1 : 0));
  return (
    <Panel title={LABELS.fx.fish(n)} color={COLORS.ultimos}>
      <path d={`M-200 70 ${Array.from({ length: 9 }, (_, i) => `Q${-175 + i * 50} ${55 + 10 * Math.sin(f / 6 + i)} ${-150 + i * 50} 70`).join(" ")}`} stroke="#58c3ef" strokeWidth={8} fill="none" />
      {[0, 1, 2].map((i) => {
        const at = 6 + i * 12;
        const p = pop(f, at, 12);
        const jump = interpolate(f, [at, at + 12], [60, 0], { ...clamp, easing: Easing.out(Easing.quad) });
        return (
          <g key={i} transform={`translate(${-110 + i * 110} ${-10 + jump}) rotate(${-20 + 20 * p}) scale(${1.5 * p})`}>
            <FishShape color={i === 1 ? "#cfd8dc" : "#ff9f43"} />
          </g>
        );
      })}
      <g transform={`translate(150 -60) rotate(-10) scale(${pop(f, 42)})`}>
        <text y={22} fill={COLORS.yellow} fontFamily={TITLE_FONT} fontSize={64} textAnchor="middle">
          x3
        </text>
      </g>
    </Panel>
  );
};

// 1:36 — bamboo canes slide in one by one, lash together into a raft, build bar fills
const Raft = () => {
  const f = useCurrentFrame();
  const build = interpolate(f, [6, 70], [0, 1], clamp);
  return (
    <Panel title={LABELS.fx.raft(Math.round(build * 100))} color={COLORS.ultimos}>
      {Array.from({ length: 7 }, (_, i) => {
        const at = 6 + i * 7;
        const y = interpolate(f, [at, at + 10], [-160, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
        return (
          <g key={i} transform={`translate(${-120 + i * 40} ${y})`} opacity={interpolate(f, [at, at + 3], [0, 1], clamp)}>
            <rect x={-15} y={-70} width={30} height={140} rx={14} fill="#a5c95a" />
            {[-35, 5, 40].map((k) => (
              <rect key={k} x={-15} y={k} width={30} height={5} fill="#6f8f2e" />
            ))}
          </g>
        );
      })}
      {[-40, 40].map((y, i) => (
        <rect key={i} x={-150} y={y - 5} width={300 * interpolate(f, [58, 70], [0, 1], clamp)} height={10} rx={5} fill="#8a5a33" />
      ))}
      <rect x={-150} y={88} width={300} height={14} rx={7} fill="rgba(255,255,255,0.15)" />
      <rect x={-150} y={88} width={300 * build} height={14} rx={7} fill={COLORS.ultimos} />
    </Panel>
  );
};

// 1:54 — the tide rising and falling, and the tally scratched on a stone
const Tide = () => {
  const f = useCurrentFrame();
  const level = 10 * Math.sin(f / 10);
  const marks = Math.min(42, Math.floor(interpolate(f, [10, 90], [0, 42], clamp)));
  const wave = Array.from({ length: 11 }, (_, i) => `${-190 + i * 18},${40 + level + 6 * Math.sin(f / 5 + i)}`).join(" ");
  return (
    <Panel title={LABELS.fx.tide(marks)} color={COLORS.ultimos}>
      <polyline points={wave} stroke="#58c3ef" strokeWidth={8} fill="none" strokeLinejoin="round" />
      <path d={`M-190 ${40 + level}h180v70h-180z`} fill="#58c3ef33" />
      <g transform={`translate(-100 ${-40 + level})`}>
        <path d="M0 -30v40M-12 -18 0 -30 12 -18" stroke={COLORS.yellow} strokeWidth={6} fill="none" opacity={level < 0 ? 1 : 0.3} strokeLinecap="round" />
        <path d="M30 -30v40M18 -2 30 10 42 -2" stroke={COLORS.yellow} strokeWidth={6} fill="none" opacity={level >= 0 ? 1 : 0.3} strokeLinecap="round" />
      </g>
      <path d="M20 100 30 -70 110 -95 190 -60 185 100z" fill="#8b8f94" stroke="#6d7176" strokeWidth={4} />
      {Array.from({ length: marks }, (_, i) => {
        const group = Math.floor(i / 5);
        const k = i % 5;
        const gx = 45 + (group % 4) * 34;
        const gy = -50 + Math.floor(group / 4) * 50;
        return k < 4 ? (
          <line key={i} x1={gx + k * 6} y1={gy} x2={gx + k * 6} y2={gy + 32} stroke="white" strokeWidth={3.5} strokeLinecap="round" />
        ) : (
          <line key={i} x1={gx - 4} y1={gy + 26} x2={gx + 24} y2={gy + 6} stroke="white" strokeWidth={3.5} strokeLinecap="round" />
        );
      })}
    </Panel>
  );
};

// 2:40 — the sea sweeps the fish reserves away
const FishLost = () => {
  const f = useCurrentFrame();
  const sweep = interpolate(f, [16, 46], [-260, 260], { ...clamp, easing: Easing.inOut(Easing.quad) });
  return (
    <Panel title={LABELS.fx.fishLost} color={COLORS.red}>
      {[0, 1, 2, 3, 4].map((i) => {
        const x0 = -150 + i * 75;
        const hit = sweep > x0 - 40;
        const dx = hit ? (sweep - x0 + 40) * 1.4 : 0;
        return (
          <g key={i} transform={`translate(${x0 + dx} ${-20 - (hit ? dx * 0.25 : 0)}) rotate(${hit ? dx * 0.6 : 0}) scale(${pop(f, i * 2)})`} opacity={hit ? Math.max(0, 1 - dx / 200) : 1}>
            <FishShape />
          </g>
        );
      })}
      <path d={`M${sweep - 300} 110 L${sweep - 300} 30 Q${sweep - 120} 10 ${sweep - 40} -50 Q${sweep} -80 ${sweep + 20} -40 Q${sweep - 10} 0 ${sweep + 40} 30 L${sweep + 40} 110 Z`} fill="#58c3ef" opacity={0.9} />
      <text x={0} y={95} fill={COLORS.red} fontFamily={TITLE_FONT} fontSize={60} textAnchor="middle" opacity={interpolate(f, [44, 50], [0, 1], clamp)}>
        −100%
      </text>
    </Panel>
  );
};

// Dead phone: black screen, empty battery blinking red, no signal bars
const DeadPhone = () => {
  const f = useCurrentFrame();
  const blink = Math.floor(f / 8) % 2 === 0 ? 1 : 0.25;
  return (
    <Panel title={LABELS.fx.deadPhone} color={COLORS.red}>
      <g transform={`scale(${pop(f, 0)})`}>
        <rect x={-55} y={-100} width={110} height={200} rx={16} fill="#26282c" stroke="#555a63" strokeWidth={5} />
        <rect x={-45} y={-82} width={90} height={160} rx={6} fill="#0b0c10" />
        <rect x={-18} y={86} width={36} height={5} rx={2} fill="#555a63" />
        <g opacity={blink}>
          <rect x={-26} y={-20} width={46} height={24} rx={4} fill="none" stroke={COLORS.red} strokeWidth={5} />
          <rect x={20} y={-13} width={6} height={10} fill={COLORS.red} />
          <rect x={-22} y={-16} width={5} height={16} fill={COLORS.red} />
        </g>
        <text x={0} y={36} fill={COLORS.red} fontFamily={TITLE_FONT} fontSize={30} textAnchor="middle" opacity={blink}>0%</text>
      </g>
      <g transform={`translate(130 0) scale(${pop(f, 10)})`} stroke="white" strokeWidth={8} strokeLinecap="round">
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={-36 + i * 24} y1={40} x2={-36 + i * 24} y2={30 - i * 22} opacity={0.35} />
        ))}
        <line x1={-50} y1={-60} x2={50} y2={50} stroke={COLORS.red} strokeWidth={10} />
      </g>
      <g transform={`translate(-130 0) scale(${pop(f, 18)})`}>
        <text y={-10} fill="white" fontFamily={TITLE_FONT} fontSize={30} textAnchor="middle">SEÑAL</text>
        <text y={34} fill={COLORS.red} fontFamily={TITLE_FONT} fontSize={44} textAnchor="middle">0</text>
      </g>
    </Panel>
  );
};

// Baby names popping out of cradles, one after the other
const BabyNames = ({ names, color }: { names: string[]; color: string }) => {
  const f = useCurrentFrame();
  const n = names.length;
  return (
    <Panel title={LABELS.fx.babies} color={color}>
      {names.map((name, i) => {
        const at = 4 + i * 10;
        const p = pop(f, at, 12);
        if (n > 1) {
          const y = -70 + (140 * i) / (n - 1);
          return (
            <g key={i} transform={`translate(-120 ${y})`}>
              <g transform={`scale(${p * 0.75})`}>
                <path d="M-38 10h76l-10 30h-56z" fill="#b07a45" />
                <rect x={-30} y={-6} width={60} height={18} rx={8} fill="#f2f2f2" />
                <circle cx={0} cy={-14} r={15} fill="#e8b48a" />
              </g>
              <text x={50} y={14} fill={color} fontFamily={TITLE_FONT} fontSize={40} opacity={interpolate(f, [at + 4, at + 9], [0, 1], clamp)}>
                {name}
              </text>
            </g>
          );
        }
        return (
          <g key={i} transform="translate(0 -10)">
            <g transform={`scale(${p})`}>
              <path d="M-38 10h76l-10 30h-56z" fill="#b07a45" />
              <rect x={-30} y={-6} width={60} height={18} rx={8} fill="#f2f2f2" />
              <circle cx={0} cy={-14} r={15} fill="#e8b48a" />
              <circle cx={-5} cy={-16} r={2.4} fill="#1b1b1b" />
              <circle cx={5} cy={-16} r={2.4} fill="#1b1b1b" />
            </g>
            <text y={-42} fill={color} fontFamily={TITLE_FONT} fontSize={n > 3 ? 26 : 32} textAnchor="middle" opacity={interpolate(f, [at + 4, at + 9], [0, 1], clamp)}>
              {name}
            </text>
          </g>
        );
      })}
    </Panel>
  );
};

// Years of school: two bars growing (A vs B)
const School = () => {
  const f = useCurrentFrame();
  const bar = (i: number, years: number, label: string, color: string) => {
    const w = interpolate(f, [8 + i * 6, 40 + i * 6], [0, years], { ...clamp, easing: Easing.out(Easing.cubic) });
    return (
      <g transform={`translate(-170 ${-45 + i * 80})`}>
        <text x={0} y={-12} fill={color} fontFamily={TITLE_FONT} fontSize={28}>{label}</text>
        <rect x={0} y={0} width={300} height={30} rx={15} fill="rgba(255,255,255,0.12)" />
        <rect x={0} y={0} width={25 * w} height={30} rx={15} fill={color} />
        <text x={315} y={26} fill="white" fontFamily={TITLE_FONT} fontSize={30}>{Math.round(w)}</text>
      </g>
    );
  };
  return (
    <Panel title={LABELS.fx.school} color={COLORS.yellow}>
      {bar(0, 12, LABELS.fx.schoolA, COLORS.primeros)}
      {bar(1, 6, LABELS.fx.schoolB, COLORS.ultimos)}
    </Panel>
  );
};

// Counter of skilled workers going up (count = [from, to]) with hammers piling up
const Workers = ({ count, color }: { count: [number, number]; color: string }) => {
  const f = useCurrentFrame();
  const v = Math.round(interpolate(f, [8, 60], count, { ...clamp, easing: Easing.out(Easing.quad) }));
  const shown = Math.round((v / 100) * 30);
  return (
    <Panel title={LABELS.fx.workers} color={color}>
      {Array.from({ length: 30 }, (_, i) => (
        <g key={i} transform={`translate(${-160 + (i % 10) * 34} ${-70 + Math.floor(i / 10) * 40})`} opacity={i < shown ? 1 : 0.15}>
          <circle cx={0} cy={-8} r={7} fill={i < shown ? color : "white"} />
          <path d="M-10 14c0-8 4-13 10-13s10 5 10 13" fill={i < shown ? color : "white"} />
        </g>
      ))}
      <text x={0} y={95} fill="white" fontFamily={TITLE_FONT} fontSize={56} textAnchor="middle">{v}</text>
    </Panel>
  );
};

export const FxPanel = ({ kind, names, side, count }: { kind: FxKind; names?: string[]; side?: "A" | "B"; count?: [number, number] }) => {
  const color = side === "B" ? COLORS.ultimos : COLORS.primeros;
  if (kind === "deadPhone") return <DeadPhone />;
  if (kind === "babyNames") return <BabyNames names={names ?? []} color={color} />;
  if (kind === "school") return <School />;
  if (kind === "workers") return <Workers count={count ?? [0, 100]} color={color} />;
  if (kind === "dinner") return <Dinner />;
  if (kind === "fish3") return <Fish3 />;
  if (kind === "raft") return <Raft />;
  if (kind === "tide") return <Tide />;
  return <FishLost />;
};

// ---------------------------------------------------------------------------
// Effects drawn on a character. x/y are screen pixels of the character's feet (fx, fy),
// hands (hx, hy) and head (tx, ty); `s` scales with distance to the camera.
// ---------------------------------------------------------------------------
export type MarkPoints = { feet: [number, number]; hands: [number, number]; head: [number, number]; s: number };

export const CharacterMark = ({ kind, p }: { kind: Mark["kind"]; p: MarkPoints }) => {
  const f = useCurrentFrame();
  const appear = pop(f, 4, 12);
  if (kind === "injury") {
    const [x, y] = p.feet;
    const pulse = 1 + 0.15 * Math.sin(f / 3);
    return (
      <div style={{ position: "absolute", left: x, top: y, scale: appear * p.s }}>
        <svg width={220} height={220} viewBox="-110 -110 220 220" style={{ position: "absolute", left: -110, top: -110, overflow: "visible" }}>
          <circle r={36 * pulse} fill="rgba(255,59,59,0.35)" stroke={COLORS.red} strokeWidth={6} />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i / 6) * Math.PI * 2 + 0.3;
            return <line key={i} x1={Math.cos(a) * 48} y1={Math.sin(a) * 48} x2={Math.cos(a) * (66 + 6 * pulse)} y2={Math.sin(a) * (66 + 6 * pulse)} stroke={COLORS.red} strokeWidth={7} strokeLinecap="round" />;
          })}
          <g transform="translate(70 -80)">
            <circle r={28} fill={COLORS.red} />
            <text y={14} fill="white" fontFamily={TITLE_FONT} fontSize={42} textAnchor="middle">!</text>
          </g>
        </svg>
        <div style={{ position: "absolute", left: 50, top: -30, whiteSpace: "nowrap", color: "white", background: COLORS.red, padding: "4px 14px", borderRadius: 8, fontFamily: TITLE_FONT, fontSize: 28 }}>
          {LABELS.injury}
        </div>
      </div>
    );
  }
  if (kind === "tremble") {
    const [x, y] = p.hands;
    const jx = 4 * Math.sin(f * 2.7);
    return (
      <div style={{ position: "absolute", left: x + jx, top: y, scale: appear * p.s }}>
        <svg width={300} height={200} viewBox="-150 -100 300 200" style={{ position: "absolute", left: -150, top: -100, overflow: "visible" }}>
          {[1, 2, 3].map((k) => (
            <g key={k} stroke="white" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(f / 2 + k)}>
              <path d={`M${-50 - k * 22} -30q-14 30 0 60`} />
              <path d={`M${50 + k * 22} -30q14 30 0 60`} />
            </g>
          ))}
        </svg>
      </div>
    );
  }
  if (kind === "dizzy") {
    const [x, y] = p.head;
    return (
      <div style={{ position: "absolute", left: x, top: y, scale: appear * p.s }}>
        <svg width={260} height={160} viewBox="-130 -80 260 160" style={{ position: "absolute", left: -130, top: -80, overflow: "visible" }}>
          <ellipse rx={90} ry={26} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={3} strokeDasharray="8 10" />
          {[0, 1, 2, 3].map((i) => {
            const a = f / 6 + (i / 4) * Math.PI * 2;
            const sx = Math.cos(a) * 90;
            const sy = Math.sin(a) * 26;
            return (
              <path
                key={i}
                transform={`translate(${sx} ${sy}) rotate(${f * 8}) scale(${0.8 + 0.3 * Math.sin(a)})`}
                d="M0 -18 5 -6 18 -6 8 2 12 15 0 7 -12 15 -8 2 -18 -6 -5 -6z"
                fill={i % 2 ? COLORS.yellow : "white"}
              />
            );
          })}
        </svg>
      </div>
    );
  }
  // angry: speech bubble with grawlix and steam puffs
  const [x, y] = p.head;
  const shake = 3 * Math.sin(f * 1.9);
  return (
    <div style={{ position: "absolute", left: x + 40 * p.s, top: y - 40 * p.s, scale: appear * p.s, transformOrigin: "0 100%" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          translate: `${shake}px 0`,
          padding: "10px 22px",
          borderRadius: 22,
          background: "white",
          color: COLORS.red,
          fontFamily: TITLE_FONT,
          fontSize: 52,
          whiteSpace: "nowrap",
          boxShadow: "0 6px 0 rgba(0,0,0,0.3)",
        }}
      >
        #%&!
        <div style={{ position: "absolute", left: 10, bottom: -18, width: 0, height: 0, borderTop: "22px solid white", borderRight: "22px solid transparent" }} />
      </div>
      {[0, 1, 2].map((i) => {
        const t = ((f + i * 10) % 30) / 30;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: -70 - i * 26,
              bottom: 10 + t * 70,
              width: 26 + t * 20,
              height: 26 + t * 20,
              borderRadius: "50%",
              background: "rgba(235,235,235,0.85)",
              opacity: 1 - t,
            }}
          />
        );
      })}
    </div>
  );
};

// Dark pulsing edges for the fainting moment
export const Vignette = () => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, 20], [0, 1], clamp) * (0.75 + 0.25 * Math.sin(f / 8));
  return <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, transparent 25%, rgba(0,0,0,0.55) 60%, rgba(0,0,0,0.95) 100%)", opacity: a }} />;
};
