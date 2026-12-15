/**
 * Guide-video brand tokens. Colours come from the Repaxio logo (emerald → cyan) on the dark slate the app and the
 * promo themes use; highlights are the same orange as the numbered pointers in the written user guides, so a video
 * and its guide read alike.
 */
export const GUIDE_THEME = {
  bg: "#071118",
  bgDeep: "#040a0f",
  text: "#ffffff",
  textMuted: "rgba(255,255,255,0.72)",
  emerald: "#10b981",
  cyan: "#06b6d4",
  highlight: "#f97316",
  highlightDeep: "#c2410c",
  captionBg: "rgba(6, 12, 18, 0.86)",
  font: '"Segoe UI", Inter, system-ui, -apple-system, sans-serif',
  logo: "images/repaxio-logo.svg",
} as const;

export const brandGradient = `linear-gradient(90deg, ${GUIDE_THEME.emerald}, ${GUIDE_THEME.cyan})`;

/** Where the screen lives on the frame (the caption band is kept clear below it). */
export function stageFor(width: number, height: number) {
  if (height > width) {
    // Portrait: label on top, captions at the bottom, the screen in between.
    return { x: 36, y: 230, width: width - 72, height: height - 230 - 430 };
  }
  const sx = width / 1920;
  const sy = height / 1080;
  return { x: 110 * sx, y: 60 * sy, width: 1700 * sx, height: 828 * sy };
}
