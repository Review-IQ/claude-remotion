import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { GUIDE_THEME, brandGradient } from "../theme";
import type { GuideManifest, OutroScene, TitleScene } from "../types";

/** Fade + rise for the i-th element of a card. */
function useEnter(i: number) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = 0.15 + i * 0.12;
  const p = interpolate(frame / fps, [start, start + 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return { opacity: p, transform: `translateY(${(1 - p) * 26}px)` } as React.CSSProperties;
}

const Kicker: React.FC<{ text: string; style?: React.CSSProperties }> = ({ text, style }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 14,
      padding: "10px 24px",
      borderRadius: 999,
      border: `1.5px solid ${GUIDE_THEME.emerald}88`,
      background: "rgba(16,185,129,0.10)",
      color: "#a7f3d0",
      fontSize: 26,
      fontWeight: 700,
      letterSpacing: "0.08em",
      textTransform: "uppercase",
      ...style,
    }}
  >
    <span style={{ width: 12, height: 12, borderRadius: "50%", background: brandGradient }} />
    {text}
  </div>
);

/** Opening card: logo, which guide and video this is, the title, and the first screen blurred behind. */
export const TitleCard: React.FC<{ manifest: GuideManifest; scene: TitleScene }> = ({ manifest, scene }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const portrait = height > width;
  const e0 = useEnter(0);
  const e1 = useEnter(1);
  const e2 = useEnter(2);
  const e3 = useEnter(3);
  return (
    <AbsoluteFill style={{ fontFamily: GUIDE_THEME.font, color: GUIDE_THEME.text }}>
      {scene.backdrop ? (
        <AbsoluteFill style={{ overflow: "hidden" }}>
          <Img
            src={staticFile(scene.backdrop)}
            style={{
              position: "absolute",
              width: "120%",
              left: "-10%",
              top: "-6%",
              filter: "blur(16px) saturate(0.8)",
              opacity: 0.2,
              transform: `scale(${1.04 + t * 0.006}) rotate(-3deg)`,
            }}
          />
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 42%, transparent, ${GUIDE_THEME.bgDeep}ee 75%)`,
        }}
      />
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: portrait ? "0 70px" : "0 200px",
          paddingBottom: portrait ? 200 : 90,
        }}
      >
        <Img src={staticFile(GUIDE_THEME.logo)} style={{ height: portrait ? 110 : 96, marginBottom: 46, ...e0 }} />
        <div style={e1}>
          <Kicker text={`${manifest.feature} · ${manifest.kicker}`} />
        </div>
        <h1
          style={{
            margin: "34px 0 0",
            fontSize: portrait ? 92 : 100,
            fontWeight: 800,
            lineHeight: 1.04,
            letterSpacing: "-0.02em",
            ...e2,
          }}
        >
          {manifest.title}
        </h1>
        {manifest.subtitle ? (
          <p style={{ margin: "26px 0 0", fontSize: portrait ? 44 : 42, color: GUIDE_THEME.textMuted, lineHeight: 1.3, ...e3 }}>
            {manifest.subtitle}
          </p>
        ) : null}
        <div style={{ marginTop: 44, width: 140, height: 7, borderRadius: 999, background: brandGradient, ...e3 }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Closing card: what's next, who turns the feature on and which plans include it. */
export const OutroCard: React.FC<{ manifest: GuideManifest; scene: OutroScene }> = ({ manifest, scene }) => {
  const { width, height } = useVideoConfig();
  const portrait = height > width;
  const e0 = useEnter(0);
  const e1 = useEnter(1);
  const e2 = useEnter(2);
  const e3 = useEnter(3);
  return (
    <AbsoluteFill
      style={{
        fontFamily: GUIDE_THEME.font,
        color: GUIDE_THEME.text,
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: portrait ? "0 70px" : "0 220px",
        paddingBottom: portrait ? 220 : 110,
      }}
    >
      <Img src={staticFile(GUIDE_THEME.logo)} style={{ height: portrait ? 104 : 90, marginBottom: 50, ...e0 }} />
      <h2 style={{ margin: 0, fontSize: portrait ? 76 : 78, fontWeight: 800, lineHeight: 1.08, letterSpacing: "-0.015em", ...e1 }}>
        {scene.heading}
      </h2>
      {scene.next ? (
        <div style={{ marginTop: 36, ...e2 }}>
          <Kicker text="Up next" style={{ fontSize: 22 }} />
          <div style={{ marginTop: 18, fontSize: portrait ? 46 : 46, fontWeight: 650, color: "#e0f2fe" }}>{scene.next}</div>
        </div>
      ) : null}
      <div style={{ marginTop: 56, width: 140, height: 7, borderRadius: 999, background: brandGradient, ...e2 }} />
      <p style={{ margin: "40px 0 0", maxWidth: 1250, fontSize: portrait ? 34 : 31, lineHeight: 1.45, color: GUIDE_THEME.textMuted, ...e3 }}>
        {manifest.footnote}
      </p>
    </AbsoluteFill>
  );
};
