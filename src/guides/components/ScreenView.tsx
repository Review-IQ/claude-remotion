import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { LEAD, MOVE, rectToFrame, toFrame, viewAt } from "../camera";
import { GUIDE_THEME, brandGradient, stageFor } from "../theme";
import type { Beat, Rect, ScreenScene } from "../types";

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const ease = Easing.inOut(Easing.cubic);
const BOX_PAD = 7;

/** How visible a beat's highlight is at time t: in on its word, out when the camera leaves for the next beat. */
function beatOpacity(t: number, beats: Beat[], i: number, sceneEnd: number): number {
  const inAt = beats[i].at;
  const next = beats[i + 1];
  const outAt = Math.max(inAt + 0.75, next ? next.at - LEAD : sceneEnd - 0.35);
  return interpolate(t, [inAt, inAt + 0.28, outAt, outAt + 0.25], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

/** The arrow cursor, tip at (0, 0). */
const CursorArrow: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ overflow: "visible", filter: "drop-shadow(0 3px 6px rgba(0,0,0,0.45))" }}>
    <path d="M1 1 L1 19.5 L6.2 14.8 L9.6 22.4 L13 20.9 L9.7 13.5 L16.6 13.2 Z" fill="#ffffff" stroke="#0b1220" strokeWidth={1.6} strokeLinejoin="round" />
  </svg>
);

export const ScreenView: React.FC<{ scene: ScreenScene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const maskId = `spot${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const t = frame / fps;
  const end = durationInFrames / fps;
  const stage = stageFor(width, height);
  const v = viewAt(t, scene, stage);
  const { css } = scene.screen;
  const img = rectToFrame(v, stage, { x: 0, y: 0, width: css.width, height: css.height });
  const k = height / 1080;

  // Highlights of the beats that are on screen now.
  const active = scene.beats
    .map((beat, i) => ({ beat, o: beatOpacity(t, scene.beats, i, end) }))
    .filter((a) => a.o > 0.001 && a.beat.boxes.length);
  const toBox = (r: Rect): Rect => {
    const f = rectToFrame(v, stage, r);
    return { x: f.x - BOX_PAD, y: f.y - BOX_PAD, width: f.width + BOX_PAD * 2, height: f.height + BOX_PAD * 2 };
  };
  const dim = active.reduce((m, a) => Math.max(m, a.o), 0) * 0.42;

  // Cursor: glides to each "click" beat with the camera, then clicks on the word.
  const clicks = scene.beats.filter((b) => b.click);
  let cursor: React.ReactNode = null;
  const ci = clicks.reduce((last, b, i) => (t >= b.at - LEAD ? i : last), -1);
  if (ci >= 0) {
    const b = clicks[ci];
    const to = toFrame(v, stage, b.click!.x, b.click!.y);
    const prev = clicks[ci - 1];
    const from = prev
      ? toFrame(v, stage, prev.click!.x, prev.click!.y)
      : { x: stage.x + stage.width * 0.82, y: stage.y + stage.height * 1.02 };
    const p = ease(clamp((t - (b.at - LEAD)) / MOVE, 0, 1));
    const x = from.x + (to.x - from.x) * p;
    const y = from.y + (to.y - from.y) * p;
    const press = interpolate(t, [b.at + 0.05, b.at + 0.14, b.at + 0.3], [1, 0.84, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const ring = clamp((t - (b.at + 0.08)) / 0.55, 0, 1);
    const fade = interpolate(t, [clicks[0].at - LEAD, clicks[0].at - LEAD + 0.3, end - 0.4, end - 0.1], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const size = 40 * k;
    cursor = (
      <div style={{ position: "absolute", left: 0, top: 0, opacity: fade, zIndex: 40 }}>
        {ring > 0 && ring < 1 ? (
          <div
            style={{
              position: "absolute",
              left: to.x - 12 * k - 40 * k * ring,
              top: to.y - 12 * k - 40 * k * ring,
              width: (24 + 80 * ring) * k,
              height: (24 + 80 * ring) * k,
              borderRadius: "50%",
              border: `${4 * k}px solid ${GUIDE_THEME.highlight}`,
              opacity: 0.85 * (1 - ring),
            }}
          />
        ) : null}
        <div style={{ position: "absolute", left: x, top: y, transform: `scale(${press})`, transformOrigin: "0 0" }}>
          <CursorArrow size={size} />
        </div>
      </div>
    );
  }

  // Scene label chip, for the first seconds.
  const labelOpacity = scene.label
    ? interpolate(t, [0.25, 0.55, 3.4, 3.8], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 0;

  const radius = Math.max(10, 14 * Math.min(1.6, v.s));
  return (
    <AbsoluteFill>
      {/* The screen itself, laid out at its current size so it stays sharp at every zoom. */}
      <div
        style={{
          position: "absolute",
          left: img.x,
          top: img.y,
          width: img.width,
          height: img.height,
          borderRadius: radius,
          overflow: "hidden",
          background: "#f8fafc",
          boxShadow: `0 ${30 * k}px ${90 * k}px rgba(0,0,0,0.55), 0 0 0 ${1.5 * k}px rgba(255,255,255,0.14)`,
          ...(scene.screen.phone ? { boxShadow: `0 0 0 ${10 * v.s}px #0b1220, 0 0 0 ${12 * v.s}px #334155, 0 ${30 * k}px ${90 * k}px rgba(0,0,0,0.55)`, borderRadius: 34 * v.s } : {}),
        }}
      >
        <Img src={staticFile(scene.screen.src)} style={{ width: "100%", height: "100%", display: "block" }} />
      </div>

      {/* Spotlight: dim everything but the highlighted boxes. */}
      {dim > 0.002 ? (
        <svg width={width} height={height} style={{ position: "absolute", left: 0, top: 0, zIndex: 20 }}>
          <defs>
            <mask id={maskId}>
              <rect x={0} y={0} width={width} height={height} fill="white" />
              {active.flatMap(({ beat, o }, i) =>
                beat.boxes.map((bx, j) => {
                  const r = toBox(bx.rect);
                  return <rect key={`${i}-${j}`} x={r.x} y={r.y} width={r.width} height={r.height} rx={12} fill="black" fillOpacity={o} />;
                }),
              )}
            </mask>
          </defs>
          <rect x={0} y={0} width={width} height={height} fill="#020617" fillOpacity={dim} mask={`url(#${maskId})`} />
        </svg>
      ) : null}

      {/* Numbered highlight boxes. */}
      {active.flatMap(({ beat, o }, i) =>
        beat.boxes.map((bx, j) => {
          const r = toBox(bx.rect);
          const pop = 1 + (1 - o) * 0.06;
          const d = 52 * k;
          const bxl = clamp(r.x - d * 0.42, 10 * k, width - d - 10 * k);
          const bxt = clamp(r.y - d * 0.42, 10 * k, height - d - 10 * k);
          return (
            <React.Fragment key={`${i}-${j}`}>
              <div
                style={{
                  position: "absolute",
                  left: r.x,
                  top: r.y,
                  width: r.width,
                  height: r.height,
                  border: `${4 * k}px solid ${GUIDE_THEME.highlight}`,
                  borderRadius: 12 * k,
                  boxShadow: `0 0 0 ${3 * k}px rgba(255,255,255,0.92), 0 0 ${30 * k}px rgba(249,115,22,0.55)`,
                  opacity: o,
                  transform: `scale(${pop})`,
                  transformOrigin: "center",
                  zIndex: 30,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: bxl,
                  top: bxt,
                  width: d,
                  height: d,
                  borderRadius: "50%",
                  background: GUIDE_THEME.highlightDeep,
                  color: "#fff",
                  fontFamily: GUIDE_THEME.font,
                  fontWeight: 800,
                  fontSize: 28 * k,
                  lineHeight: `${d}px`,
                  textAlign: "center",
                  boxShadow: `0 0 0 ${3.5 * k}px #fff, 0 ${4 * k}px ${14 * k}px rgba(0,0,0,0.45)`,
                  opacity: o,
                  transform: `scale(${1 + (1 - o) * 0.4})`,
                  zIndex: 31,
                }}
              >
                {bx.n}
              </div>
            </React.Fragment>
          );
        }),
      )}

      {cursor}

      {scene.label ? (
        <div
          style={{
            position: "absolute",
            left: 36 * k,
            top: 30 * k,
            opacity: labelOpacity,
            transform: `translateY(${(1 - labelOpacity) * -10}px)`,
            display: "flex",
            alignItems: "center",
            gap: 14 * k,
            background: GUIDE_THEME.captionBg,
            color: GUIDE_THEME.text,
            fontFamily: GUIDE_THEME.font,
            fontSize: 28 * k,
            fontWeight: 600,
            padding: `${12 * k}px ${24 * k}px`,
            borderRadius: 999,
            boxShadow: "0 8px 30px rgba(0,0,0,0.35)",
            zIndex: 50,
          }}
        >
          <span style={{ width: 14 * k, height: 14 * k, borderRadius: "50%", background: brandGradient }} />
          {scene.label}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
