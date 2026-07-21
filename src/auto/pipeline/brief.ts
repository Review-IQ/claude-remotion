import { z } from "zod";

/**
 * A Brief is the human input to the whole pipeline — the "prompt + uploads"
 * that, like HeyGen, turns an idea into a video. The orchestrator expands it
 * into a script, voiceover, footage, and finally a manifest.
 */
export const briefSchema = z.object({
  /** Product / SaaS name. */
  product: z.string().min(1),
  /**
   * Optional unique video name (kebab-case), e.g. "turn-one-visit-into-ten".
   * Drives the output filename (`out/<name>-<preset>.mp4`) and the per-video
   * asset cache dirs (`public/footage/<name>`, `public/audio/<name>`). Falls
   * back to `slugify(product)` when omitted — so ALWAYS set it per video, or
   * different videos for the same product collide on filename AND footage cache.
   */
  name: z.string().optional(),
  /** One-line value proposition. */
  valueProp: z.string().min(1),
  /** 1-6 headline features/benefits to cover. */
  features: z.array(z.string()).min(1).max(6),
  audience: z.string().optional().default("prospective customers"),
  tone: z.string().optional().default("confident, modern, friendly"),
  cta: z.string().optional().default("Get started today"),
  website: z.string().optional(),

  /** Brand theme id (see src/auto/theme.ts THEMES). */
  themeId: z.string().optional().default("midnight"),
  preset: z
    .enum(["Landscape-720p", "Landscape-1080p", "Square-1080p", "Portrait-1080p"])
    .optional()
    .default("Landscape-1080p"),
  /** Target total runtime in seconds (script length scales to this). */
  targetSeconds: z.number().min(8).max(120).optional().default(30),

  /**
   * Burn word-level captions into the rendered video. Defaults to FALSE — the
   * user adds captions at posting time (every social platform auto-captions),
   * and burned-in CC can cover the footage/overlays. Set true only when an
   * always-on hardcoded caption is explicitly wanted.
   */
  captions: z.boolean().optional().default(false),

  /**
   * Footage strategy: "ai" = mostly AI clips (default), "stock" = Pexels only,
   * "hybrid" = AI hero shots + stock filler.
   */
  footageMode: z.enum(["ai", "stock", "hybrid"]).optional().default("ai"),

  /**
   * Which AI video model to use (footageMode "ai"/"hybrid"):
   * "wan" = Alibaba Wan 2.2 via SiliconFlow (~$0.29/5s clip, the cheap default),
   * "veo" = Google Veo 3.1-fast via Replicate (~$1.20/8s clip, premium).
   */
  videoProvider: z.enum(["wan", "veo"]).optional().default("wan"),
  /** Optional explicit model id override for the chosen provider. */
  videoModel: z.string().optional(),

  /** Uploaded brand assets (paths under public/, or http URLs for references). */
  brandAssets: z
    .object({
      /** Logo path under public/, shown as a persistent watermark. */
      logo: z.string().optional(),
      /** Logo watermark size in px (default 140). */
      logoSize: z.number().optional(),
      /** Up to 3 images passed to Veo `reference_images` for consistency. */
      referenceImages: z.array(z.string()).max(3).optional(),
      /** Product screenshots (public/ paths) to cut in as `image` scenes. */
      screenshots: z.array(z.string()).optional(),
    })
    .optional()
    .default({}),

  /** Background music bed (path under public/). */
  musicSrc: z.string().optional(),
  /** ElevenLabs voice id (overrides the theme's voiceId). */
  voiceId: z.string().optional(),
});

export type Brief = z.infer<typeof briefSchema>;
export type BriefInput = z.input<typeof briefSchema>;

export const parseBrief = (value: unknown): Brief => briefSchema.parse(value);

/** Map a preset to the Veo aspect ratio it implies. */
export const presetAspect = (preset: Brief["preset"]): "16:9" | "9:16" =>
  preset === "Portrait-1080p" ? "9:16" : "16:9";
