import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CHAR_THEME as T, unitOf } from "../theme";
import type { StageState } from "../timeline";
import type { CastMember, Cue, StageLayout } from "../types";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Warm paper with a soft mint pool of light where the cast stands. Quiet on purpose: the cast carries the colour. */
export const Backdrop: React.FC = () => {
  const { width, height } = useVideoConfig();
  const floor = height > width ? 0.8 : 0.86;
  return (
    <div style={{ position: "absolute", inset: 0, background: T.paper, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: "-10%",
          right: "-10%",
          top: `${floor * 100 - 4}%`,
          bottom: "-30%",
          background: `radial-gradient(60% 50% at 50% 0%, ${T.mist} 0%, rgba(234,245,240,0) 70%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(70% 55% at 50% 38%, rgba(234,245,240,0.9) 0%, rgba(250,247,242,0) 70%)",
        }}
      />
    </div>
  );
};

/** A story scene: the place, filling the frame, cross-faded from the previous one. */
export const SceneBackdrop: React.FC<{ scene: NonNullable<StageState["scene"]> }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = interpolate(frame / fps - scene.t, [0, 0.6], [0, 1], clamp);
  const img = (src: string, y: number, opacity: number) => (
    <Img
      src={staticFile(src)}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: `50% ${y * 100}%`, opacity }}
    />
  );
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: T.paper }}>
      {scene.prev && k < 1 ? img(scene.prev.src, scene.prev.y, 1) : null}
      {img(scene.src, scene.y, scene.prev ? k : 1)}
    </div>
  );
};

/** The brand, small, top left, the whole time. */
export const Brand: React.FC = () => {
  const { width, height } = useVideoConfig();
  const u = unitOf(width, height);
  return (
    <div style={{ position: "absolute", left: u * 0.05, top: u * 0.045, display: "flex", alignItems: "center", gap: u * 0.012, zIndex: 40 }}>
      <Img src={staticFile(T.logo)} style={{ height: u * 0.07 }} />
    </div>
  );
};

/**
 * The Ghost Count: one little ghost per unanswered review, popping in around the business, and a counter. When the
 * owner replies they deflate one after another. Ghosts exist only where reviews go unanswered (the world's one rule).
 */
/** Where the little ghosts hover (fractions of the frame), kept off the phone in the middle and the caption band. */
const SPOTS: [number, number][] = [
  [0.07, 0.22], [0.31, 0.11], [0.73, 0.13], [0.93, 0.3], [0.36, 0.44], [0.06, 0.52], [0.72, 0.47], [0.27, 0.7],
];
const SPOTS_PORTRAIT: [number, number][] = [
  [0.1, 0.24], [0.9, 0.27], [0.08, 0.42], [0.92, 0.46], [0.1, 0.6], [0.9, 0.63], [0.07, 0.33], [0.93, 0.36],
];

export const GhostCrowd: React.FC<{ ghosts: StageState["ghosts"]; member?: CastMember; layout?: StageLayout }> = ({ ghosts, member, layout = {} }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const u = unitOf(width, height);
  const pose = member ? member.poses.sign ?? Object.values(member.poses)[0] : undefined;
  const shown = Math.max(ghosts.count, ghosts.prev);
  if (!pose || shown === 0 || t - ghosts.t > 3 && ghosts.count === 0) return null;
  const size = u * 0.11;
  const spots = height > width ? SPOTS_PORTRAIT : SPOTS;

  const items = Array.from({ length: Math.min(shown, spots.length) }, (_, i) => {
    const [fx, fy] = spots[i];
    const growing = ghosts.count > ghosts.prev;
    let s = 1;
    let op = 1;
    if (growing && i >= ghosts.prev) {
      const at = ghosts.t + (i - ghosts.prev) * 0.14;
      s = spring({ frame: Math.max(0, (t - at) * fps), fps, config: { damping: 10, stiffness: 180 } });
      if (t < at) s = 0;
    } else if (!growing && i >= ghosts.count) {
      const at = ghosts.t + (i - ghosts.count) * 0.12;
      const d = interpolate(t - at, [0, 0.7], [0, 1], clamp);
      s = 1 - d;
      op = 1 - d;
    }
    const bob = Math.sin((t + i * 0.37) * Math.PI * 2 * 0.6) * size * 0.06;
    return (
      <Img
        key={i}
        src={staticFile(pose.src)}
        style={{
          position: "absolute",
          left: fx * width - (size * pose.aspect) / 2,
          top: fy * height - size / 2 + bob,
          height: size,
          opacity: op * 0.92,
          transform: `scale(${s}) rotate(${Math.sin((t + i) * 2) * 5}deg)`,
        }}
      />
    );
  });

  const display = Math.round(
    interpolate(t - ghosts.t, [0, Math.max(0.3, Math.abs(ghosts.count - ghosts.prev) * 0.13)], [ghosts.prev, ghosts.count], clamp),
  );
  const chipIn = interpolate(t - ghosts.t, [0, 0.25], [0, 1], clamp);
  return (
    <>
      {items}
      <div
        style={{
          position: "absolute",
          ...(layout.chipTop !== undefined
            ? { left: "50%", top: height * layout.chipTop, transform: "translateX(-50%)" }
            : { right: u * 0.05, top: u * 0.04 }),
          zIndex: 45,
          display: "flex",
          alignItems: "center",
          gap: u * 0.014,
          padding: `${u * 0.012}px ${u * 0.022}px`,
          borderRadius: 999,
          background: "#fff",
          border: `1px solid ${T.line}`,
          boxShadow: "0 6px 20px rgba(14,59,52,0.10)",
          fontFamily: T.sans,
          fontSize: u * 0.026,
          color: T.ink,
          opacity: ghosts.count === 0 && t - ghosts.t > 1.6 ? interpolate(t - ghosts.t, [1.6, 2], [1, 0], clamp) : Math.max(chipIn, ghosts.prev ? 1 : chipIn),
        }}
      >
        <span>Reviews with no reply</span>
        <span
          style={{
            minWidth: u * 0.05,
            textAlign: "center",
            padding: `0 ${u * 0.01}px`,
            borderRadius: 999,
            background: display === 0 ? "#dcf5ea" : "#fde2e2",
            color: display === 0 ? "#0b6b4f" : "#9f1d1d",
            fontWeight: 600,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {display}
        </span>
      </div>
    </>
  );
};

/** "Step 1 of 3", top centre, the way an explainer counts its steps. */
export const StepLabel: React.FC<{ label: NonNullable<StageState["label"]> }> = ({ label }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const u = unitOf(width, height);
  const k = spring({ frame: Math.max(0, (t - label.t) * fps), fps, config: { damping: 14, stiffness: 160 } });
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: height > width ? u * 0.13 : u * 0.04,
        zIndex: 46,
        transform: `translateX(-50%) translateY(${(1 - k) * -u * 0.06}px)`,
        opacity: k,
        padding: `${u * 0.012}px ${u * 0.024}px`,
        borderRadius: 999,
        background: T.ink,
        color: "#fff",
        fontFamily: T.sans,
        fontWeight: 600,
        fontSize: u * 0.026,
      }}
    >
      {label.text}
    </div>
  );
};

/** A short headline on the free side of the stage (left in landscape, under the phone in portrait). */
export const Title: React.FC<{ title: NonNullable<StageState["title"]> }> = ({ title }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const u = unitOf(width, height);
  const portrait = height > width;
  const words = title.text.split(" ");
  return (
    <div
      style={{
        position: "absolute",
        left: portrait ? u * 0.08 : width * 0.06,
        right: portrait ? u * 0.08 : undefined,
        top: portrait ? height * 0.73 : height * 0.2,
        width: portrait ? undefined : width * 0.36,
        fontFamily: T.serif,
        fontWeight: 500,
        fontSize: portrait ? u * 0.085 : u * 0.075,
        lineHeight: 1.08,
        color: T.ink,
        textAlign: portrait ? "center" : "left",
        zIndex: 30,
      }}
    >
      {words.map((w, i) => {
        const at = title.t + i * 0.06;
        const k = interpolate(t - at, [0, 0.3], [0, 1], clamp);
        return (
          <span key={i} style={{ display: "inline-block", opacity: k, transform: `translateY(${(1 - k) * u * 0.03}px)`, marginRight: "0.25em" }}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

/** The close: headline, the one action, the address. The R stands beside it (the script places him). */
export const EndCardView: React.FC<{ end: NonNullable<StageState["end"]> }> = ({ end }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const u = unitOf(width, height);
  const portrait = height > width;
  const k = (d: number) => interpolate(t - end.t - d, [0, 0.35], [0, 1], clamp);
  const pulse = 1 + Math.max(0, Math.sin((t - end.t - 1) * Math.PI * 2 * 0.8)) * 0.035 * (t - end.t > 1 ? 1 : 0);
  return (
    <div
      style={{
        position: "absolute",
        left: portrait ? u * 0.08 : width * 0.07,
        right: portrait ? u * 0.08 : undefined,
        top: portrait ? height * 0.1 : height * 0.22,
        width: portrait ? undefined : width * 0.46,
        textAlign: portrait ? "center" : "left",
        zIndex: 30,
        fontFamily: T.sans,
        color: T.ink,
      }}
    >
      <Img src={staticFile(T.logo)} style={{ height: u * 0.075, marginBottom: u * 0.03, opacity: k(0) }} />
      <div style={{ fontFamily: T.serif, fontWeight: 500, fontSize: u * 0.088, lineHeight: 1.05, opacity: k(0), transform: `translateY(${(1 - k(0)) * 20}px)` }}>
        {end.card.headline}
      </div>
      {end.card.sub ? (
        <div style={{ fontSize: u * 0.036, color: T.inkSoft, marginTop: u * 0.025, opacity: k(0.2) }}>{end.card.sub}</div>
      ) : null}
      <div
        style={{
          display: "inline-block",
          marginTop: u * 0.045,
          padding: `${u * 0.022}px ${u * 0.045}px`,
          borderRadius: u * 0.02,
          background: T.marigold,
          color: T.ink,
          fontWeight: 600,
          fontSize: u * 0.036,
          opacity: k(0.4),
          transform: `scale(${pulse})`,
          boxShadow: "0 10px 30px rgba(244,163,0,0.30)",
        }}
      >
        {end.card.cta}
      </div>
      {end.card.url ? <div style={{ marginTop: u * 0.022, fontSize: u * 0.03, color: T.inkSoft, opacity: k(0.55) }}>{end.card.url}</div> : null}
    </div>
  );
};

/** Burned-in captions: the line being spoken, on a white pill at the bottom. */
export const Captions: React.FC<{ cues: Cue[] }> = ({ cues }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const u = unitOf(width, height);
  const portrait = height > width;
  const cue = cues.find((c) => t >= c.start && t < c.end);
  if (!cue) return null;
  const op = interpolate(t, [cue.start, cue.start + 0.1, cue.end - 0.1, cue.end], [0, 1, 1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: portrait ? height * 0.06 : height * 0.035, display: "flex", justifyContent: "center", zIndex: 60, opacity: op }}>
      <div
        style={{
          maxWidth: portrait ? width * 0.88 : width * 0.7,
          padding: `${u * 0.012}px ${u * 0.028}px ${u * 0.014}px`,
          borderRadius: u * 0.018,
          background: "rgba(255,255,255,0.94)",
          border: `1px solid ${T.line}`,
          boxShadow: "0 8px 28px rgba(14,59,52,0.12)",
          fontFamily: T.sans,
          fontWeight: 600,
          fontSize: portrait ? u * 0.05 : u * 0.036,
          lineHeight: 1.3,
          color: T.ink,
          textAlign: "center",
        }}
      >
        {cue.text}
      </div>
    </div>
  );
};

/**
 * A punch line: big, stamped in with a little overshoot, for hooks and payoffs. One *word* in asterisks gets a
 * marigold highlight. Sits above the captions (portrait) or on the left (landscape).
 */
export const Punch: React.FC<{ punch: NonNullable<StageState["punch"]>; top?: number }> = ({ punch, top }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const u = unitOf(width, height);
  const portrait = height > width;
  const k = spring({ frame: Math.max(0, (t - punch.t) * fps), fps, config: { damping: 9, stiffness: 260, mass: 0.6 } });
  const parts = punch.text.split(/(\*[^*]+\*)/);
  return (
    <div
      style={{
        position: "absolute",
        left: portrait ? u * 0.06 : width * 0.05,
        right: portrait ? u * 0.06 : undefined,
        top: height * (top ?? (portrait ? 0.7 : 0.18)),
        width: portrait ? undefined : width * 0.4,
        textAlign: portrait ? "center" : "left",
        fontFamily: T.serif,
        fontWeight: 500,
        fontSize: portrait ? u * 0.1 : u * 0.085,
        lineHeight: 1.05,
        color: T.ink,
        zIndex: 55,
        opacity: Math.min(1, k * 1.5),
        transform: `scale(${interpolate(k, [0, 1], [1.35, 1])}) rotate(${interpolate(k, [0, 1], [-3, 0])}deg)`,
        transformOrigin: portrait ? "50% 50%" : "0% 50%",
      }}
    >
      {parts.map((p, i) =>
        p.startsWith("*") ? (
          <span key={i} style={{ background: T.marigold, padding: "0 0.12em", borderRadius: "0.12em", boxDecorationBreak: "clone" }}>
            {p.slice(1, -1)}
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </div>
  );
};
