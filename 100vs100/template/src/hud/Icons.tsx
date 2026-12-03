// Small hand-drawn pictograms for the stat chips (emoji fonts are not available when rendering).
export type IconName =
  | "fire" | "people" | "vote" | "crown" | "fish" | "plate" | "swap" | "trophy" | "down" | "palm" | "boat"
  | "wave" | "stone" | "radio" | "ruler" | "log" | "warning" | "storm" | "mountain" | "list" | "check"
  | "pencil" | "hand" | "x" | "clock" | "dizzy" | "hide" | "lock"
  | "phone" | "nosignal" | "baby" | "school" | "hammer" | "grave" | "house" | "heart";

const S = { fill: "none", stroke: "currentColor", strokeWidth: 2.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const PATHS: Record<IconName, React.ReactNode> = {
  fire: <path {...S} fill="currentColor" d="M16 4c1 5 7 7 7 14a7 7 0 0 1-14 0c0-4 2-6 4-8 0 3 1 4 2 4 0-4-1-7 1-10z" />,
  people: (
    <g {...S}>
      <circle cx="11" cy="11" r="4" />
      <circle cx="22" cy="12" r="3" />
      <path d="M4 26c0-5 3-8 7-8s7 3 7 8M18 25c0-3 2-6 5-6s5 2 5 6" />
    </g>
  ),
  vote: (
    <g {...S}>
      <rect x="5" y="15" width="22" height="12" rx="2" />
      <path d="M10 15V5h12v10M13 10l2 2 4-4" />
    </g>
  ),
  crown: <path {...S} d="M5 24h22M6 21 4 9l7 6 5-9 5 9 7-6-2 12z" />,
  fish: (
    <g {...S}>
      <path d="M4 16c4-6 13-8 20 0-7 8-16 6-20 0zM24 16l5-5v10z" />
      <circle cx="10" cy="15" r="1" fill="currentColor" />
    </g>
  ),
  plate: (
    <g {...S}>
      <circle cx="16" cy="17" r="9" />
      <circle cx="16" cy="17" r="4" />
      <path d="M3 5v8M5 5v8M3 9h2M29 5c-2 0-3 3-3 7h3v14" />
    </g>
  ),
  swap: <path {...S} d="M6 11h19l-5-5M26 21H7l5 5" />,
  trophy: <path {...S} d="M10 5h12v7a6 6 0 0 1-12 0zM10 8H5c0 4 2 6 5 6M22 8h5c0 4-2 6-5 6M16 18v5M11 27h10M13 23h6" />,
  down: <path {...S} d="M4 8l9 9 5-5 10 10M28 15v7h-7" />,
  palm: <path {...S} d="M16 28c0-8 1-14 3-18M19 10c-4-4-10-3-12 0M19 10c3-4 8-4 10-1M19 10c-1 4-5 6-8 6M19 10c2 3 3 6 2 9M4 28h24" />,
  boat: <path {...S} d="M4 20h24l-4 6H8zM15 4v16M15 5l9 12h-9M15 8l-7 9h7" />,
  wave: <path {...S} d="M3 12c3-3 5-3 8 0s5 3 8 0 5-3 8 0M3 20c3-3 5-3 8 0s5 3 8 0 5-3 8 0" />,
  stone: <path {...S} d="M6 24 9 12l8-5 8 6 2 11zM11 17l4 2M17 13l1 5" />,
  radio: (
    <g {...S}>
      <rect x="5" y="12" width="22" height="14" rx="2" />
      <circle cx="12" cy="19" r="3" />
      <path d="M20 17h4M20 21h4M9 12l14-7" />
    </g>
  ),
  ruler: <path {...S} d="M5 27 27 5M5 27V17M5 27h10M10 22l-2-2M14 18l-2-2M18 14l-2-2M22 10l-2-2" />,
  log: (
    <g {...S}>
      <rect x="4" y="11" width="22" height="10" rx="5" />
      <circle cx="26" cy="16" r="4" />
      <path d="M9 14h8M11 18h7" />
    </g>
  ),
  warning: <path {...S} d="M16 4 29 27H3zM16 12v7M16 23v.5" />,
  storm: <path {...S} d="M9 19a6 6 0 0 1 1-12 7 7 0 0 1 13 2 5 5 0 0 1 0 10M15 17l-3 6h5l-3 6" />,
  mountain: <path {...S} d="M3 26 12 10l5 8 3-4 9 12zM12 10l2 5" />,
  list: <path {...S} d="M12 8h15M12 16h15M12 24h15M5 8h1M5 16h1M5 24h1" />,
  check: (
    <g {...S}>
      <rect x="4" y="4" width="24" height="24" rx="5" />
      <path d="M9 16l5 5 9-10" />
    </g>
  ),
  pencil: <path {...S} d="M6 26l2-7L21 6l5 5-13 13zM18 9l5 5M4 28h10" />,
  hand: <path {...S} d="M10 16V7a2 2 0 0 1 4 0v8M14 14V5a2 2 0 0 1 4 0v10M18 14V7a2 2 0 0 1 4 0v11c0 6-3 10-8 10-4 0-6-3-8-6l-2-4a2 2 0 0 1 4-2l2 3" />,
  x: <path {...S} strokeWidth={3.4} d="M8 8l16 16M24 8 8 24" />,
  clock: (
    <g {...S}>
      <circle cx="16" cy="16" r="12" />
      <path d="M16 9v7l-5 4" />
    </g>
  ),
  dizzy: <path {...S} d="M16 16a2 2 0 1 1 3 0 5 5 0 0 1-8 1 7 7 0 0 1 12-5 9 9 0 0 1-3 13 11 11 0 0 1-14-6" />,
  hide: <path {...S} d="M3 16c4-6 9-8 13-8s9 2 13 8c-4 6-9 8-13 8s-9-2-13-8zM5 27 27 5M13 16a3 3 0 0 1 3-3" />,
  phone: (
    <g {...S}>
      <rect x="9" y="3" width="14" height="26" rx="3" />
      <path d="M14 25h4M12 9l8 10M20 9l-8 10" />
    </g>
  ),
  nosignal: <path {...S} d="M5 26v-2M10 26v-6M15 26v-10M20 26V12M25 26V8M4 6l24 22" />,
  baby: (
    <g {...S}>
      <circle cx="16" cy="11" r="6" />
      <path d="M8 28c0-6 3-10 8-10s8 4 8 10M14 11h.5M18 11h.5M16 5c1-2 3-2 3 0" />
    </g>
  ),
  school: <path {...S} d="M3 12 16 6l13 6-13 6zM9 15v7c4 3 10 3 14 0v-7M28 12v8" />,
  hammer: <path {...S} d="M17 15 6 26l-2-2 11-11M13 7l6-3 9 9-3 4-4-4-3 2-4-4z" />,
  grave: <path {...S} d="M9 28V11a7 7 0 0 1 14 0v17M5 28h22M16 12v8M13 15h6" />,
  house: <path {...S} d="M4 15 16 5l12 10M7 13v14h18V13M13 27v-7h6v7" />,
  heart: <path {...S} fill="currentColor" d="M16 27S4 20 4 12a6 6 0 0 1 12-2 6 6 0 0 1 12 2c0 8-12 15-12 15z" />,
  lock: (
    <g {...S}>
      <rect x="7" y="14" width="18" height="13" rx="2" />
      <path d="M11 14V10a5 5 0 0 1 10 0v4M16 19v3" />
    </g>
  ),
};

export const Icon = ({ name, size = 34, color = "white" }: { name: IconName; size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" style={{ color, display: "block" }}>
    {PATHS[name]}
  </svg>
);
