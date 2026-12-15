import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { unitOf } from "../theme";
import { EXIT_SECONDS, type ActorState } from "../timeline";
import type { CastMember } from "../types";

/**
 * One cast member: a cut-out pose standing on the stage. Nobody ever just stands there (the bible's energy rule), so
 * every actor always has an idle motion, and every change (enter, pose, move, emote, exit) is a physical beat:
 * overshoot on the way in, a squash on a pose swap, a hop on the way out.
 */
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const Actor: React.FC<{ actor: ActorState; member: CastMember; phase: number }> = ({ actor, member, phase }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const unit = unitOf(width, height);
  const pose = member.poses[actor.pose] ?? Object.values(member.poses)[0];
  if (!pose) return null;

  const h = (actor.h ?? member.h) * unit;
  const w = h * pose.aspect;
  const sp = (from: number, config = { damping: 12, stiffness: 170, mass: 0.8 }) =>
    spring({ frame: Math.max(0, (t - from) * fps), fps, config });

  // Position, gliding on a move.
  const mv = actor.moveT > 0 ? sp(actor.moveT, { damping: 16, stiffness: 120, mass: 1 }) : 1;
  let cx = interpolate(mv, [0, 1], [actor.fromX, actor.x]) * width;
  let ty = 0;
  let sx = 1;
  let sy = 1;
  let rot = 0;
  let opacity = 1;

  // Entrance.
  const e = sp(actor.enterT);
  switch (actor.enter) {
    case "pop":
      sx *= e;
      sy *= e;
      break;
    case "drop":
      ty += (1 - e) * -height;
      break;
    case "rise":
      ty += (1 - e) * h * 1.1;
      opacity *= interpolate(t - actor.enterT, [0, 0.15], [0, 1], clamp);
      break;
    case "slide-left":
      cx += (1 - e) * -(cx + w);
      break;
    case "slide-right":
      cx += (1 - e) * (width - cx + w);
      break;
  }

  // Idle: the R bobs mid-stride, Ghosted floats and ripples.
  const it = t + phase;
  if (member.idle === "float") {
    ty += Math.sin(it * Math.PI * 2 * 0.7) * h * 0.035 - h * 0.05;
    rot += Math.sin(it * Math.PI * 2 * 0.45) * 3;
  } else {
    ty += -Math.abs(Math.sin(it * Math.PI * 2 * 0.9)) * h * 0.018;
    rot += Math.sin(it * Math.PI * 2 * 0.45) * 1.5;
  }

  // Pose swap: a quick squash and stretch.
  const pd = t - actor.poseT;
  if (pd >= 0 && pd < 0.4) {
    const k = Math.sin((pd / 0.4) * Math.PI) * (1 - pd / 0.4);
    sy *= 1 - 0.14 * k;
    sx *= 1 + 0.1 * k;
  }

  // Emotes.
  const ed = t - actor.emoteT;
  if (actor.emote && ed >= 0 && ed < 0.7) {
    const p = ed / 0.7;
    if (actor.emote === "bounce") ty -= Math.sin(p * Math.PI) * h * 0.16;
    if (actor.emote === "wiggle") rot += Math.sin(p * Math.PI * 8) * 9 * (1 - p);
    if (actor.emote === "flinch") {
      sx *= 1 + 0.08 * (1 - p);
      sy *= 1 - 0.08 * (1 - p);
      cx += Math.sin(p * Math.PI * 10) * h * 0.02 * (1 - p);
    }
    if (actor.emote === "spin") sx *= Math.cos(p * Math.PI * 2);
  }

  // Exit.
  if (actor.exit) {
    const d = Math.min(1, (t - actor.exitT) / EXIT_SECONDS);
    if (actor.exit === "pop") {
      const k = interpolate(d, [0, 0.12, 0.35], [1, 1.12, 0], clamp);
      sx *= k;
      sy *= k;
    } else if (actor.exit === "deflate") {
      const k = Easing.in(Easing.cubic)(d);
      sx *= 1 - 0.85 * k + Math.sin(d * 40) * 0.06 * (1 - d);
      sy *= 1 - 0.9 * k;
      rot += Math.sin(d * 30) * 14 * (1 - d);
      ty -= k * h * 0.5;
      opacity *= interpolate(d, [0.6, 1], [1, 0], clamp);
    } else {
      const dir = actor.exit === "slide-left" ? -1 : actor.exit === "slide-right" ? 1 : actor.x < 0.5 ? -1 : 1;
      const k = Easing.inOut(Easing.cubic)(d);
      cx += dir * k * (width * 0.7);
      ty -= actor.exit === "step-back" ? Math.abs(Math.sin(d * Math.PI * 3)) * h * 0.08 : 0;
    }
  }

  const flip = actor.flip ? -1 : 1;
  const floorY = actor.y * height;
  const lift = member.idle === "float" ? h * 0.08 : 0;
  const shadowK = Math.max(0, Math.min(1, sx));
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: cx - w * 0.32,
          top: floorY - h * 0.03,
          width: w * 0.64,
          height: h * 0.06,
          borderRadius: "50%",
          background: "radial-gradient(closest-side, rgba(14,59,52,0.22), rgba(14,59,52,0))",
          opacity: opacity * shadowK * (lift ? 0.6 : 1),
          transform: `scaleX(${shadowK})`,
        }}
      />
      <Img
        src={staticFile(pose.src)}
        style={{
          position: "absolute",
          left: cx - w / 2,
          top: floorY - h - lift,
          width: w,
          height: h,
          opacity,
          transformOrigin: "50% 100%",
          transform: `translateY(${ty}px) rotate(${rot}deg) scale(${sx * flip}, ${sy})`,
        }}
      />
    </>
  );
};
