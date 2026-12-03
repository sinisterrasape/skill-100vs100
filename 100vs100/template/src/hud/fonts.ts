import { loadFont as loadPixelify } from "@remotion/google-fonts/PixelifySans";
import { TEAM_COLORS } from "../story/config";

// Retro video-game look: pixel-art font everywhere (titles and body), with Spanish accents.
const pixel = loadPixelify("normal", { weights: ["700"], subsets: ["latin", "latin-ext"] }).fontFamily;
export const TITLE_FONT = pixel;
export const BODY_FONT = pixel;

export const COLORS = {
  primeros: TEAM_COLORS.A, // side A (config.ts)
  ultimos: TEAM_COLORS.B, // side B (config.ts)
  panel: "rgba(16, 28, 48, 0.86)",
  panelBorder: "#c9a86a",
  wood: "#7a4e2b",
  red: "#ff3b3b",
  yellow: "#ffd23f",
};
