import { z } from "zod";
import { overlaySchema } from "../manifest";

/**
 * Shared pipeline types. The script stage emits `ScriptScene[]` (validated by
 * these schemas); the voiceover and footage stages enrich each scene; assemble
 * folds everything into a render-ready manifest.
 */

export const sceneRoleSchema = z.enum([
  "intro",
  "problem",
  "feature",
  "product",
  "social-proof",
  "cta",
  "outro",
]);

export const layoutSchema = z.enum(["center", "lower-third", "left", "fullbleed"]);

/** How a scene's footage should be sourced. */
export const visualPlanSchema = z.object({
  kind: z.enum(["video", "image", "slide"]),
  /** For kind="video": where the clip comes from. "upload" = a local mp4 already
   *  under public/ (given via `src`) — used as-is, no AI generation / stock fetch. */
  source: z.enum(["ai", "stock", "upload"]).optional(),
  /** Veo prompt (kind="video", source="ai"). */
  prompt: z.string().optional(),
  /** Pexels search query (kind="video", source="stock"). */
  query: z.string().optional(),
  /** Public-relative path to an uploaded asset / screenshot (kind="image"). */
  src: z.string().optional(),
  /** How an image fills the frame: "contain" (no crop, letterboxed — best for
   *  screenshots) or "cover" (fill + crop). Defaults to "contain" for uploads. */
  objectFit: z.enum(["cover", "contain"]).optional(),
});

export const scriptSceneSchema = z.object({
  id: z.string(),
  role: sceneRoleSchema,
  /** Spoken narration for this scene (may be empty for a silent visual beat). */
  narration: z.string(),
  /** On-screen headline. */
  heading: z.string().optional(),
  /** On-screen supporting line. */
  subheading: z.string().optional(),
  layout: layoutSchema,
  visual: visualPlanSchema,
  /** Crisp Remotion-rendered UI overlay (real text) composited over footage. */
  overlay: overlaySchema.optional(),
  /** Show the brand logo centered on this scene (e.g., the CTA end card). */
  showLogo: z.boolean().optional(),
  /**
   * Rewrite caption DISPLAY text without changing the spoken audio. Each rule
   * replaces a run of consecutive caption tokens with one token (e.g. map the
   * phonetic respelling spoken as "Reppaxio dot com" back to "Repaxio.com").
   * Matching is case- and punctuation-insensitive.
   */
  captionFixups: z
    .array(z.object({ match: z.array(z.string()), replace: z.string() }))
    .optional(),
});

export const scriptSchema = z.object({
  scenes: z.array(scriptSceneSchema).min(1).max(12),
});

export type SceneRole = z.infer<typeof sceneRoleSchema>;
export type VisualPlan = z.infer<typeof visualPlanSchema>;
export type ScriptScene = z.infer<typeof scriptSceneSchema>;
export type Script = z.infer<typeof scriptSchema>;
