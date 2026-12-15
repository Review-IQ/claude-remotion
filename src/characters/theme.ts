import { loadFont as loadFraunces } from "@remotion/google-fonts/Fraunces";
import { loadFont as loadMukta } from "@remotion/google-fonts/Mukta";

/**
 * The character videos sit on the ad pages (repaxio.com/us, /in), so they use those pages' look: warm paper, deep
 * ink, Fraunces headlines, Mukta text, marigold only for the one button and the stars. The cast brings the colour
 * (the R is emerald to cyan, Ghosted is lavender); the stage stays quiet so they read instantly.
 */
const fraunces = loadFraunces("normal", { weights: ["500"], subsets: ["latin"] });
const mukta = loadMukta("normal", { weights: ["400", "500", "600"], subsets: ["latin"] });

export const CHAR_THEME = {
  paper: "#faf7f2",
  mist: "#eaf5f0",
  ink: "#0e3b34",
  inkSoft: "#3d5f58",
  line: "rgba(14,59,52,0.10)",
  marigold: "#f4a300",
  emerald: "#10b981",
  cyan: "#06b6d4",
  lavender: "#a5b4fc",
  serif: `${fraunces.fontFamily}, Georgia, serif`,
  sans: `${mukta.fontFamily}, "Segoe UI", system-ui, sans-serif`,
  logo: "images/repaxio-logo.svg",
} as const;

/** The frame's shorter side, the unit every size on the stage is measured in. */
export const unitOf = (width: number, height: number) => Math.min(width, height);
