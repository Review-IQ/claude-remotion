/**
 * The manifest a GuideVideo renders. scripts/guides/build.ts writes one per video (narration audio, word timings,
 * beat times and highlight boxes already resolved), so the composition is a pure function of it.
 *
 * Coordinates of a screen are CSS pixels of the captured page (the PNG is a multiple of that, see `px`).
 * Times are seconds from the start of the scene.
 */
export type Rect = { x: number; y: number; width: number; height: number };

export type Word = { text: string; start: number; end: number };

/** One caption line group, shown from `start` to `end`. */
export type Cue = { text: string; start: number; end: number };

export type Beat = {
  /** When the narration reaches this point. */
  at: number;
  /** What the camera frames (CSS px). null = the whole screen. */
  focus: Rect | null;
  /** Highest zoom for this beat, in screen pixels per CSS pixel. */
  maxZoom: number;
  /** Numbered highlight boxes (CSS px). */
  boxes: { rect: Rect; n: number }[];
  /** A cursor glides here and clicks (CSS px point). */
  click?: { x: number; y: number };
};

export type ScreenInfo = {
  /** staticFile() path of the PNG. */
  src: string;
  /** Size of the screen in CSS pixels. */
  css: { width: number; height: number };
  /** Size of the PNG in pixels. */
  px: { width: number; height: number };
  /** Show it inside a phone frame (narrow mobile pages). */
  phone?: boolean;
};

type SceneBase = {
  durationInSeconds: number;
  /** staticFile() path of the narration, and when it starts in the scene. */
  audio?: { src: string; start: number };
  words: Word[];
  cues: Cue[];
};

export type TitleScene = SceneBase & {
  kind: "title";
  /** A screen shown blurred behind the title. */
  backdrop?: string;
};

export type ScreenScene = SceneBase & {
  kind: "screen";
  screen: ScreenInfo;
  /** Small chip at the top left for the first seconds, e.g. "Step 2 of 7 · Details". */
  label?: string;
  /** The camera's first view (CSS px). null = the whole screen. */
  start: Rect | null;
  beats: Beat[];
};

export type OutroScene = SceneBase & {
  kind: "outro";
  heading: string;
  next?: string;
};

export type GuideScene = TitleScene | ScreenScene | OutroScene;

export type GuideManifest = {
  id: string;
  guide: string;
  slug: string;
  /** e.g. "Automations" */
  feature: string;
  /** e.g. "Video 2 of 10" */
  kicker: string;
  title: string;
  subtitle?: string;
  /** Closing-slide small print, e.g. who turns the feature on and which plans include it. */
  footnote: string;
  fps: number;
  width: number;
  height: number;
  /** Frames of crossfade between scenes. */
  transitionFrames: number;
  /** Optional soft music under the title and closing cards. */
  music?: { src: string; volume: number };
  scenes: GuideScene[];
};

/** Total frames, accounting for the crossfades that overlap neighbouring scenes. */
export function guideDurationInFrames(m: GuideManifest): number {
  const frames = m.scenes.reduce((sum, s) => sum + Math.round(s.durationInSeconds * m.fps), 0);
  return Math.max(1, frames - m.transitionFrames * Math.max(0, m.scenes.length - 1));
}
