import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { GUIDE_THEME } from "../theme";

/** The dark brand background behind every scene: deep slate with slow emerald and cyan glows. */
export const Backdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const a = 20 + Math.sin(t * 0.25) * 6;
  const b = 78 + Math.cos(t * 0.2) * 6;
  return (
    <AbsoluteFill
      style={{
        background: [
          `radial-gradient(circle at ${a}% 18%, ${GUIDE_THEME.emerald}2e, transparent 42%)`,
          `radial-gradient(circle at ${b}% 86%, ${GUIDE_THEME.cyan}29, transparent 46%)`,
          `linear-gradient(160deg, ${GUIDE_THEME.bg}, ${GUIDE_THEME.bgDeep})`,
        ].join(", "),
      }}
    />
  );
};
