import { z } from "zod";

/**
 * A Theme is the brand kit applied to every generated video so an entire
 * library of promos looks like it came from one studio.
 *
 * The engine leans heavily on AI-generated (Veo) cinematic clips, so the
 * theme carries two flavors of data:
 *  - Render-time look: colors, font, grade overlay, applied by AutoPromo.
 *  - Pipeline hints (ignored by the renderer): `voiceId` for ElevenLabs and
 *    `visualStylePrompt`, which is appended to EVERY AI image/video prompt so
 *    a dozen separately-generated clips share one consistent look. Combined
 *    with the color grade, this is the main lever against AI-clip drift.
 */
export const themeSchema = z.object({
  id: z.string(),
  /** Human label, shown in tooling. */
  label: z.string().optional().default(""),

  colors: z.object({
    /** Background for slides and letterboxing. */
    background: z.string().default("#0b0f17"),
    /** Default text color for headings/body/captions. */
    text: z.string().default("#ffffff"),
    /** Brand accent (highlights, underlines, CTA). */
    accent: z.string().default("#3b82f6"),
    /**
     * Color washed over footage for cohesion. With `gradeOpacity` this is
     * the single biggest lever for making mismatched AI/stock clips feel
     * like one shoot.
     */
    overlay: z.string().default("#0b1220"),
  }),

  /** CSS font-family stack applied across the video. */
  fontFamily: z
    .string()
    .default("Inter, system-ui, -apple-system, sans-serif"),

  /** Strength (0-1) of the color grade washed over footage. */
  gradeOpacity: z.number().min(0).max(1).default(0.28),

  // --- Pipeline hints (not used by the renderer) ---------------------------
  /** ElevenLabs voice id used for voiceover generation. */
  voiceId: z.string().optional(),
  /** Appended to every AI image/video prompt for visual consistency. */
  visualStylePrompt: z.string().optional(),
});

export type Theme = z.infer<typeof themeSchema>;
/** Loosely-typed theme input (pre-defaults), handy when authoring themes. */
export type ThemeInput = z.input<typeof themeSchema>;

/**
 * Built-in themes. A brief references one by `id`; the pipeline resolves it
 * with `resolveTheme()` and embeds the full object into the manifest so the
 * renderer stays a pure function of its props.
 */
export const THEMES: Record<string, ThemeInput> = {
  midnight: {
    id: "midnight",
    label: "Midnight (default SaaS dark)",
    colors: {
      background: "#0b0f17",
      text: "#ffffff",
      accent: "#3b82f6",
      overlay: "#070b14",
    },
    gradeOpacity: 0.3,
    visualStylePrompt:
      "clean modern tech aesthetic, cool blue palette, soft cinematic lighting, shallow depth of field, premium product film",
  },
  aurora: {
    id: "aurora",
    label: "Aurora (vivid gradient)",
    colors: {
      background: "#0f0a1e",
      text: "#f5f3ff",
      accent: "#a855f7",
      overlay: "#160a2e",
    },
    gradeOpacity: 0.32,
    visualStylePrompt:
      "vibrant purple and magenta gradients, energetic, premium product feel, cinematic",
  },
  daylight: {
    id: "daylight",
    label: "Daylight (bright/airy)",
    colors: {
      background: "#f8fafc",
      text: "#0f172a",
      accent: "#2563eb",
      overlay: "#dbeafe",
    },
    gradeOpacity: 0.18,
    visualStylePrompt:
      "bright airy daylight, minimal, lots of white space, friendly and approachable, cinematic",
  },
  repaxio: {
    id: "repaxio",
    label: "Repaxio Loyalty (pink)",
    colors: {
      background: "#0f0a12",
      text: "#ffffff",
      accent: "#ec4899", // pink-500, the Loyalty pillar color
      overlay: "#1a0b18",
    },
    gradeOpacity: 0.26,
    visualStylePrompt:
      "warm inviting local-business atmosphere, cozy cafe/retail setting, soft natural light, modern premium SaaS brand feel, subtle pink and warm tones, cinematic, shallow depth of field",
  },
  "repaxio-reputation": {
    id: "repaxio-reputation",
    label: "Repaxio Reputation (amber)",
    colors: {
      background: "#0b0f17", // dark slate, matches the app UI
      text: "#ffffff",
      accent: "#f59e0b", // amber-500, the Reviews/Reputation pillar color
      overlay: "#170f02", // warm dark amber grade wash
    },
    gradeOpacity: 0.24,
    visualStylePrompt:
      "warm amber and golden tones, professional trustworthy small-business atmosphere, soft natural light, modern premium SaaS brand feel, cinematic, shallow depth of field",
  },
  "repaxio-marketing": {
    id: "repaxio-marketing",
    label: "Repaxio Marketing (violet)",
    colors: {
      background: "#0c0a14", // dark indigo-violet, matches the app UI
      text: "#ffffff",
      accent: "#8b5cf6", // violet-500, the Marketing pillar color
      overlay: "#120a22", // cool violet grade wash
    },
    gradeOpacity: 0.26,
    visualStylePrompt:
      "cool violet and indigo tones, modern social-media marketing energy, a local-business owner creating and scheduling content on phones and tablets, social posts and engagement flowing across glowing screens, soft cinematic light, premium AI-native SaaS brand feel, shallow depth of field, cinematic, no text, no signage, no readable text",
  },
  "repaxio-engagement": {
    id: "repaxio-engagement",
    label: "Repaxio Engagement (emerald)",
    colors: {
      background: "#08110d", // dark green-black, matches the app UI
      text: "#ffffff",
      accent: "#10b981", // emerald-500, the Engagement/messaging pillar color
      overlay: "#06140d", // cool emerald grade wash
    },
    gradeOpacity: 0.24,
    visualStylePrompt:
      "fresh emerald and teal-green tones, friendly conversational messaging energy, a local-business owner happily chatting with customers on a phone, soft glowing chat bubbles and notifications, warm natural light, premium AI-native SaaS brand feel, shallow depth of field, cinematic, no text, no signage, no readable text",
  },
};

/**
 * Resolve a theme by id (applying schema defaults). Falls back to `midnight`
 * if the id is unknown so the pipeline never hard-fails on a typo.
 */
export const resolveTheme = (id: string | undefined): Theme => {
  const raw = (id && THEMES[id]) || THEMES.midnight;
  return themeSchema.parse(raw);
};
