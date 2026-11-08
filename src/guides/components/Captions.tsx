import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { GUIDE_THEME } from "../theme";
import type { Cue } from "../types";

/** Burned-in captions: one short line group at a time, timed from the narration's word timings. */
export const Captions: React.FC<{ cues: Cue[] }> = ({ cues }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const cue = cues.find((c) => t >= c.start && t < c.end);
  if (!cue) return null;
  const portrait = height > width;
  const opacity = interpolate(t, [cue.start, cue.start + 0.12, cue.end - 0.12, cue.end], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: portrait ? 150 : 44 * (height / 1080),
        display: "flex",
        justifyContent: "center",
        padding: "0 60px",
        opacity,
        zIndex: 60,
      }}
    >
      <div
        style={{
          maxWidth: portrait ? 960 : 1480 * (width / 1920),
          background: GUIDE_THEME.captionBg,
          color: GUIDE_THEME.text,
          fontFamily: GUIDE_THEME.font,
          fontSize: portrait ? 46 : 40 * (height / 1080),
          fontWeight: 600,
          lineHeight: 1.3,
          textAlign: "center",
          padding: "14px 30px 16px",
          borderRadius: 18,
          boxShadow: "0 10px 40px rgba(0,0,0,0.35)",
        }}
      >
        {cue.text}
      </div>
    </div>
  );
};
