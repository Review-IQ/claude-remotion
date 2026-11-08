import { Easing } from "remotion";
import type { Beat, Rect, ScreenScene } from "./types";

/** What the camera looks at: a point of the screen (CSS px) and a zoom (screen px per CSS px). */
export type View = { cx: number; cy: number; s: number };
export type Stage = { x: number; y: number; width: number; height: number };

/** The camera starts moving this long before the word it's timed to, and takes this long to arrive. */
export const LEAD = 0.45;
export const MOVE = 0.95;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const ease = Easing.inOut(Easing.cubic);

/** The whole screen, fitted to the stage. */
export function fullView(css: { width: number; height: number }, stage: Stage): View {
  return { cx: css.width / 2, cy: css.height / 2, s: Math.min(stage.width / css.width, stage.height / css.height) };
}

/** Frames `rect` with some room around it, no closer than `maxZoom`, and without showing past the screen's edges. */
export function focusView(rect: Rect, css: { width: number; height: number }, stage: Stage, maxZoom: number): View {
  const pad = clamp(Math.max(rect.width, rect.height) * 0.16, 28, 110);
  const w = rect.width + pad * 2;
  const h = rect.height + pad * 2;
  const sFull = fullView(css, stage).s;
  const s = Math.max(sFull, Math.min(stage.width / w, stage.height / h, maxZoom));
  const vw = stage.width / s;
  const vh = stage.height / s;
  const cx = vw >= css.width ? css.width / 2 : clamp(rect.x + rect.width / 2, vw / 2, css.width - vw / 2);
  const cy = vh >= css.height ? css.height / 2 : clamp(rect.y + rect.height / 2, vh / 2, css.height - vh / 2);
  return { cx, cy, s };
}

function mix(a: View, b: View, p: number): View {
  return {
    cx: a.cx + (b.cx - a.cx) * p,
    cy: a.cy + (b.cy - a.cy) * p,
    // Zoom moves evenly in log space, which reads as a steady push in or pull out.
    s: Math.exp(Math.log(a.s) + (Math.log(b.s) - Math.log(a.s)) * p),
  };
}

export function beatView(beat: Beat, scene: ScreenScene, stage: Stage): View {
  return beat.focus ? focusView(beat.focus, scene.screen.css, stage, beat.maxZoom) : fullView(scene.screen.css, stage);
}

export function startView(scene: ScreenScene, stage: Stage): View {
  return scene.start ? focusView(scene.start, scene.screen.css, stage, 2.4) : fullView(scene.screen.css, stage);
}

/** The camera at time t (seconds into the scene): each beat eases from wherever the camera is towards its own view. */
export function viewAt(t: number, scene: ScreenScene, stage: Stage): View {
  let v = startView(scene, stage);
  for (const beat of scene.beats) {
    const t0 = beat.at - LEAD;
    if (t < t0) break;
    v = mix(v, beatView(beat, scene, stage), ease(clamp((t - t0) / MOVE, 0, 1)));
  }
  return v;
}

/** A CSS-px point of the screen → frame pixels, for view v. */
export function toFrame(v: View, stage: Stage, x: number, y: number) {
  return { x: stage.x + stage.width / 2 + (x - v.cx) * v.s, y: stage.y + stage.height / 2 + (y - v.cy) * v.s };
}

export function rectToFrame(v: View, stage: Stage, r: Rect): Rect {
  const p = toFrame(v, stage, r.x, r.y);
  return { x: p.x, y: p.y, width: r.width * v.s, height: r.height * v.s };
}
