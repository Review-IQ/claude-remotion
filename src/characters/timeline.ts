import type { Bubble, EmoteKind, EndCard, EnterKind, ExitKind, PhoneScreen, TimedAction } from "./types";

/**
 * Folds the events up to time `t` into what is on stage. Each state keeps the time it last changed, so components
 * animate from that moment (a pose swap squashes, a move glides, an exit plays out) without any state between frames.
 */

export type ActorState = {
  id: string;
  pose: string;
  poseT: number;
  enter: EnterKind;
  enterT: number;
  x: number;
  y: number;
  h: number | undefined;
  fromX: number;
  moveT: number;
  flip: boolean;
  emote?: EmoteKind;
  emoteT: number;
  exit?: ExitKind;
  exitT: number;
};

export type PhoneState = {
  screen: PhoneScreen;
  screenT: number;
  prev?: PhoneScreen;
  onT: number;
  offT?: number;
  tapT?: number;
  x: number;
  bubbles: (Bubble & { t: number })[];
  typingT?: number;
};

export type StageState = {
  actors: ActorState[];
  phone: PhoneState | null;
  ghosts: { count: number; t: number; prev: number };
  label: { text: string; t: number } | null;
  title: { text: string; t: number } | null;
  punch: { text: string; t: number } | null;
  end: { card: EndCard; t: number } | null;
  clip: { src: string; t: number } | null;
  scene: { src: string; y: number; t: number; prev?: { src: string; y: number } } | null;
  cam: { from: Cam; to: Cam; t: number; dur: number };
};

export type Cam = { zoom: number; x: number; y: number };
const CAM0: Cam = { zoom: 1, x: 0.5, y: 0.5 };

/** The camera at time t: eased from the last move's start to its target. */
export function camAt(c: StageState["cam"], t: number): Cam {
  const p = Math.max(0, Math.min(1, (t - c.t) / Math.max(0.01, c.dur)));
  const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  return {
    zoom: c.from.zoom + (c.to.zoom - c.from.zoom) * e,
    x: c.from.x + (c.to.x - c.from.x) * e,
    y: c.from.y + (c.to.y - c.from.y) * e,
  };
}

/** How long an exit takes to play before the actor is gone. */
export const EXIT_SECONDS = 1.1;

export function stageAt(events: TimedAction[], t: number, portrait: boolean): StageState {
  const actors = new Map<string, ActorState>();
  let phone = null as PhoneState | null;
  let ghosts = { count: 0, t: -10, prev: 0 };
  let label: StageState["label"] = null;
  let title: StageState["title"] = null;
  let punch: StageState["punch"] = null;
  let end: StageState["end"] = null;
  let clip: StageState["clip"] = null;
  let scene = null as StageState["scene"];
  let cam: StageState["cam"] = { from: CAM0, to: CAM0, t: -10, dur: 0.01 };

  for (const e of events) {
    if (e.t > t) break;
    const place = portrait && e.portrait ? { ...e, ...e.portrait } : e;
    if (e.actor) {
      const cur = actors.get(e.actor);
      if (e.exit) {
        if (cur && !cur.exit) actors.set(e.actor, { ...cur, exit: e.exit, exitT: e.t });
      } else if (!cur || cur.exit) {
        // Enters (or comes back after leaving).
        actors.set(e.actor, {
          id: e.actor,
          pose: e.pose ?? cur?.pose ?? "",
          poseT: -10,
          enter: e.enter ?? "pop",
          enterT: e.t,
          x: place.x ?? 0.5,
          y: place.y ?? 0.92,
          h: place.h,
          fromX: place.x ?? 0.5,
          moveT: -10,
          flip: e.flip ?? false,
          emote: e.emote,
          emoteT: e.emote ? e.t : -10,
          exitT: -10,
        });
      } else {
        const next = { ...cur };
        if (e.pose && e.pose !== cur.pose) {
          next.pose = e.pose;
          next.poseT = e.t;
        }
        if (place.x !== undefined && place.x !== cur.x) {
          next.fromX = cur.x;
          next.x = place.x;
          next.moveT = e.t;
        }
        if (place.y !== undefined) next.y = place.y;
        if (place.h !== undefined) next.h = place.h;
        if (e.flip !== undefined) next.flip = e.flip;
        if (e.emote) {
          next.emote = e.emote;
          next.emoteT = e.t;
        }
        actors.set(e.actor, next);
      }
    }
    if (e.phone) {
      const p: PhoneState | null = phone;
      if (e.phone === "off") {
        if (p && p.offT === undefined) phone = { ...p, offT: e.t };
      } else if (!p || p.offT !== undefined) {
        phone = { screen: e.phone, screenT: e.t, onT: e.t, x: place.x ?? 0.5, bubbles: [] };
      } else if (p.screen !== e.phone) {
        phone = { ...p, prev: p.screen, screen: e.phone, screenT: e.t, tapT: undefined, bubbles: e.phone === "thread" ? [] : p.bubbles };
      }
    }
    const cur: PhoneState | null = phone;
    if (e.tap && cur) phone = { ...cur, tapT: e.t };
    const cur2: PhoneState | null = phone;
    if (e.bubble && cur2) phone = { ...cur2, bubbles: [...cur2.bubbles, { ...e.bubble, t: e.t }], typingT: undefined };
    const cur3: PhoneState | null = phone;
    if (e.typing !== undefined && cur3) phone = { ...cur3, typingT: e.typing ? e.t : undefined };
    if (e.ghosts !== undefined) ghosts = { count: e.ghosts, t: e.t, prev: ghosts.count };
    if (e.label !== undefined) label = e.label ? { text: e.label, t: e.t } : null;
    if (e.title !== undefined) title = e.title ? { text: e.title, t: e.t } : null;
    if (e.punch !== undefined) punch = e.punch ? { text: e.punch, t: e.t } : null;
    if (e.end !== undefined) end = e.end ? { card: e.end, t: e.t } : null;
    if (e.clip !== undefined) clip = e.clip ? { src: e.clip, t: e.t } : null;
    if (e.scene !== undefined) {
      const prev = scene as StageState["scene"];
      const was = prev ? { src: prev.src, y: prev.y } : undefined;
      scene = e.scene ? { src: e.scene, y: e.sceneY ?? 0.6, t: e.t, prev: was } : null;
    }
    if (e.cam) {
      const now = camAt(cam, e.t);
      cam = { from: now, to: { zoom: e.cam.zoom, x: e.cam.x ?? 0.5, y: e.cam.y ?? 0.5 }, t: e.t, dur: e.cam.dur ?? 1.2 };
    }
  }

  const live = [...actors.values()].filter((a) => !a.exit || t - a.exitT < EXIT_SECONDS);
  if (phone && phone.offT !== undefined && t - phone.offT > 0.6) phone = null;
  return { actors: live, phone, ghosts, label, title, punch, end, clip, scene, cam };
}
