import { z } from "zod";
import { captionWordSchema } from "../components/Caption";
import { themeSchema } from "./theme";
import { VIDEO_PRESETS, type PresetName } from "../presets";
import { secondsToFrames } from "../config";

/**
 * The manifest is the single data structure the whole pipeline produces and
 * the AutoPromo renderer consumes. Brief -> script -> voiceover -> footage all
 * write into a manifest; rendering is then a pure function of it.
 *
 * Keeping this as DATA (not generated .tsx) is what turns the project into
 * "software that makes a video on its own": every video is a different
 * manifest, the same renderer.
 */

const presetNameSchema = z.enum([
  "Landscape-720p",
  "Landscape-1080p",
  "Square-1080p",
  "Portrait-1080p",
]);

/** Where a piece of footage came from. Renderer ignores it; pipeline/UI uses it. */
const assetSourceSchema = z.enum(["ai", "stock", "upload"]);

// --- Visual layer (discriminated by `kind`) ---------------------------------

/**
 * A video clip living under public/. For AI clips, `prompt` is the Veo prompt
 * that produced it and `seedImage` is the first-frame image used to chain it to
 * the previous clip for consistency — both are metadata the renderer ignores
 * but the footage stage reads/writes.
 */
const videoVisualSchema = z.object({
  kind: z.literal("video"),
  /** Path relative to public/, e.g. "footage/scene-01.mp4". */
  src: z.string(),
  source: assetSourceSchema.optional().default("ai"),
  /** Veo prompt used to generate this clip (AI only). */
  prompt: z.string().optional(),
  /** First-frame seed image used for cross-clip consistency (AI only). */
  seedImage: z.string().optional(),
  /** Trim in: seconds into the source clip to start from. */
  startTime: z.number().optional().default(0),
  /** Slow Ken-Burns push: scale at scene start -> scene end. */
  zoomStart: z.number().optional().default(1),
  zoomEnd: z.number().optional().default(1.06),
  playbackRate: z.number().optional().default(1),
  /**
   * How the clip fills the frame. "cover" (default) fills + crops — right for
   * cinematic AI b-roll. "contain" shows the whole frame letterboxed — right for
   * an uploaded product screencast/screenshot where cropping would lose UI.
   */
  objectFit: z.enum(["cover", "contain"]).optional().default("cover"),
});

/** A still image (uploaded asset, AI image, or product screenshot). */
const imageVisualSchema = z.object({
  kind: z.literal("image"),
  src: z.string(),
  source: assetSourceSchema.optional().default("upload"),
  prompt: z.string().optional(),
  zoomStart: z.number().optional().default(1),
  zoomEnd: z.number().optional().default(1.08),
  objectFit: z.enum(["cover", "contain"]).optional().default("cover"),
});

/** No media — a themed typographic slide (intro/outro/CTA, feature bullets). */
const slideVisualSchema = z.object({
  kind: z.literal("slide"),
});

const visualSchema = z.discriminatedUnion("kind", [
  videoVisualSchema,
  imageVisualSchema,
  slideVisualSchema,
]);

export type SceneVisual = z.infer<typeof visualSchema>;

// --- Real-text UI overlay ---------------------------------------------------

/**
 * AI video models hallucinate garbled pseudo-text onto any screen/sign/phone in
 * frame — they cannot render legible copy. So any product text the video needs
 * is drawn HERE, crisply, by Remotion and composited over the (cinematic)
 * footage. The overlay is positioned over the device/screen region of the clip,
 * which also hides the AI's fake text. NEVER rely on the footage for real text.
 */
const overlayChatSchema = z.object({
  kind: z.literal("chat"),
  title: z.string().optional(),
  bubbles: z
    .array(z.object({ from: z.enum(["them", "us"]), text: z.string() }))
    .min(1),
});
const overlayCardsSchema = z.object({
  kind: z.literal("cards"),
  title: z.string().optional(),
  cards: z
    .array(
      z.object({
        badge: z.string().optional(),
        title: z.string(),
        subtitle: z.string().optional(),
      }),
    )
    .min(1),
});
const overlayKpisSchema = z.object({
  kind: z.literal("kpis"),
  items: z.array(z.object({ value: z.string(), label: z.string() })).min(1),
});
const overlayChipsSchema = z.object({
  kind: z.literal("chips"),
  title: z.string().optional(),
  chips: z.array(z.string()).min(1),
});

export const overlaySchema = z.discriminatedUnion("kind", [
  overlayChatSchema,
  overlayCardsSchema,
  overlayKpisSchema,
  overlayChipsSchema,
]);

export type SceneOverlay = z.infer<typeof overlaySchema>;

// --- Scene ------------------------------------------------------------------

/** Where the heading/body text sits over the footage. */
const layoutSchema = z.enum([
  "center", // big centered headline (intro/outro)
  "lower-third", // headline + body near the bottom, over footage
  "left", // headline + body, left-aligned (feature explainer)
  "fullbleed", // no text — let the footage breathe
]);

const sceneSchema = z.object({
  id: z.string(),
  visual: visualSchema,
  /** Headline shown on screen. */
  heading: z.string().optional(),
  /** Supporting line / body text. */
  subheading: z.string().optional(),
  layout: layoutSchema.optional().default("lower-third"),
  /** Crisp Remotion-rendered UI overlay (real text) composited over footage. */
  overlay: overlaySchema.optional(),
  /**
   * Authoritative length of the scene. In later phases this is set equal to
   * the voiceover clip's duration so audio and visuals stay locked in sync.
   */
  durationInSeconds: z.number().positive(),
  /** Path under public/ to this scene's voiceover clip. */
  voiceover: z.string().optional(),
  voiceoverVolume: z.number().min(0).max(1).optional().default(1),
  /**
   * Word-level caption timings, RELATIVE to the scene start (seconds). Each
   * scene mounts in its own Sequence, so local time = frame / fps.
   */
  captionWords: z.array(captionWordSchema).optional(),
  showCaptions: z.boolean().optional().default(true),
  /** Show the brand logo centered on this scene (e.g., the CTA end card). */
  showLogo: z.boolean().optional().default(false),
});

export type Scene = z.infer<typeof sceneSchema>;

// --- Brand & music ----------------------------------------------------------

const brandSchema = z
  .object({
    logo: z
      .object({
        src: z.string(),
        position: z.enum(["left", "right"]).optional().default("right"),
        size: z.number().optional().default(120),
        /** Persist the logo across every scene as a corner watermark. */
        showOnAllScenes: z.boolean().optional().default(true),
      })
      .optional(),
  })
  .optional()
  .default({});

const musicTrackSchema = z
  .object({
    src: z.string(),
    volume: z.number().min(0).max(1).optional().default(0.18),
    fadeInSeconds: z.number().optional().default(1),
    fadeOutSeconds: z.number().optional().default(2),
    loop: z.boolean().optional().default(true),
  })
  .optional();

const metaSchema = z.object({
  title: z.string(),
  preset: presetNameSchema.optional().default("Landscape-1080p"),
  /** Reserved for cross-fade duration once transitions land (see Phase 1+). */
  transitionSeconds: z.number().optional().default(0.4),
});

// --- Manifest ---------------------------------------------------------------

export const manifestSchema = z.object({
  meta: metaSchema,
  theme: themeSchema,
  brand: brandSchema,
  music: musicTrackSchema,
  scenes: z.array(sceneSchema).min(1),
});

export type Manifest = z.infer<typeof manifestSchema>;
/** Loosely-typed manifest input (pre-defaults), for hand-authoring. */
export type ManifestInput = z.input<typeof manifestSchema>;

// --- Derived timing ---------------------------------------------------------

/** Total runtime = sum of scene durations (scenes play back-to-back). */
export const totalDurationInSeconds = (manifest: Manifest): number =>
  manifest.scenes.reduce((sum, scene) => sum + scene.durationInSeconds, 0);

export const presetFps = (preset: PresetName): number =>
  VIDEO_PRESETS[preset].fps;

/** Total runtime in frames at the manifest's preset fps (min 1). */
export const totalDurationInFrames = (manifest: Manifest): number => {
  const fps = presetFps(manifest.meta.preset);
  return Math.max(1, secondsToFrames(totalDurationInSeconds(manifest), fps));
};

/**
 * Parse + default an unknown value (e.g. JSON from disk or Studio inputProps)
 * into a fully-resolved Manifest.
 */
export const parseManifest = (value: unknown): Manifest =>
  manifestSchema.parse(value);
