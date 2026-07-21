import { existsSync } from "fs";
import { requireEnv } from "./env";
import { downloadTo } from "./ffmpeg";
import { publicAbs, publicRel } from "./paths";
import type { ScriptScene } from "./types";
import { veoProvider } from "./providers/veo";
import { wanProvider } from "./providers/wan";
import type { ClipRequest, VideoProvider } from "./providers/types";

/**
 * Phase 2 — Footage. Sources each scene's visual:
 *   - "ai"    -> a pluggable VideoProvider (wan/SiliconFlow by default, or veo)
 *   - "stock" -> Pexels video search (filler / fallback)
 *   - image   -> an uploaded asset / screenshot (no fetch)
 *   - slide   -> no media
 *
 * Cross-clip CONSISTENCY (the hard part of "mostly AI") is handled via a shared
 * `seed`, the theme's style-prompt suffix, and (for Veo) `reference_images` —
 * NOT last-frame chaining, which would wrongly force unrelated scenes to look
 * continuous. Final cohesion comes from the renderer's color-grade wash.
 *
 * See context/auto-pipeline-apis.md for the verified API contracts.
 */

const PROVIDERS: Record<string, VideoProvider> = {
  veo: veoProvider,
  wan: wanProvider,
};

export type VideoProviderName = keyof typeof PROVIDERS;

export interface FootageContext {
  slug: string;
  footageMode: "ai" | "stock" | "hybrid";
  aspect: "16:9" | "9:16";
  resolution: "720p" | "1080p";
  /** Shared seed across all AI clips for coherence. */
  seed: number;
  /** Appended to every AI prompt (theme.visualStylePrompt). */
  stylePrompt?: string;
  /** Brand/style refs (used by providers that support them, e.g. Veo). */
  referenceImages?: string[];
  /** Which AI video model to use. */
  videoProvider: VideoProviderName;
  /** Optional explicit model id override for the chosen provider. */
  videoModel?: string;
  /**
   * Opt-in: generate clips NATIVELY at this preset's aspect instead of cropping
   * the 16:9 master. Better framing for 9:16 Portrait, but costs an extra Wan
   * batch (its own cache folder). Off by default — see clipRel.
   */
  nativeAspect?: boolean;
}

export interface ResolvedFootage {
  kind: "video" | "image" | "slide";
  src?: string; // public-relative
  source?: "ai" | "stock" | "upload";
  prompt?: string; // recorded into the manifest for traceability
  /** For uploaded video/image: how it fills the frame (default "cover"). */
  objectFit?: "cover" | "contain";
}

/**
 * Footage is generated ONCE at the 16:9 master and cached in a single folder;
 * EVERY preset (Landscape, Square, Portrait) renders from this same set via the
 * renderer's object-cover crop. This is deliberate: regenerating per aspect
 * ratio means paying the AI provider again for each format (a 9:16 Portrait was
 * doubling footage cost). Crop-from-master keeps it to one generation.
 * Delete public/footage/<slug>/ to force regeneration.
 *
 * Opt-in `nativeAspect` generates a separate set at the preset's own aspect
 * (e.g. 9x16/ for Portrait) — better framing, extra cost. Default crops 16:9.
 */
function clipRel(sceneId: string, ctx: FootageContext): string {
  const folder = ctx.nativeAspect && ctx.aspect === "9:16" ? "9x16" : "16x9";
  return publicRel("footage", ctx.slug, folder, `${sceneId}.mp4`);
}

export async function generateAiClip(
  sceneId: string,
  prompt: string,
  durationSec: number,
  ctx: FootageContext,
): Promise<string> {
  const rel = clipRel(sceneId, ctx);
  if (existsSync(publicAbs(rel))) return rel; // cached — already generated

  const provider = PROVIDERS[ctx.videoProvider] ?? wanProvider;
  // Default: generate the 16:9 master (other presets crop from it, see clipRel).
  // Opt-in nativeAspect: generate at the preset's own aspect for better framing.
  const genAspect = ctx.nativeAspect ? ctx.aspect : "16:9";
  const req: ClipRequest = {
    prompt: ctx.stylePrompt ? `${prompt}. ${ctx.stylePrompt}` : prompt,
    aspect: genAspect,
    resolution: genAspect === "9:16" ? "720p" : "1080p",
    durationSec,
    seed: ctx.seed,
    model: ctx.videoModel,
    referenceImages: ctx.referenceImages,
  };
  const url = await provider.generateClipUrl(req);
  await downloadTo(url, publicAbs(rel)); // download now — provider URLs expire fast
  return rel;
}

type PexelsFile = {
  quality: string;
  file_type: string;
  width: number | null;
  height: number | null;
  link: string;
};
type PexelsResp = { videos?: { video_files?: PexelsFile[] }[] };

export async function findStockClip(
  sceneId: string,
  query: string,
  ctx: FootageContext,
): Promise<string> {
  const key = requireEnv("PEXELS_API_KEY");
  const orientation = ctx.aspect === "9:16" ? "portrait" : "landscape";
  const params = new URLSearchParams({
    query,
    orientation,
    size: "medium",
    per_page: "15",
    page: "1",
  });
  // NOTE: the /v1/ prefix is required.
  const res = await fetch(`https://api.pexels.com/v1/videos/search?${params}`, {
    headers: { Authorization: key }, // raw key, NOT "Bearer"
  });
  if (!res.ok) throw new Error(`Pexels ${res.status}: ${await res.text()}`);
  const data = (await res.json()) as PexelsResp;

  const targetHeight = ctx.aspect === "9:16" ? 1920 : 1080;
  let best: PexelsFile | undefined;
  let bestScore = Infinity;
  for (const video of data.videos ?? []) {
    for (const f of video.video_files ?? []) {
      if (f.file_type !== "video/mp4" || f.quality === "hls" || f.height == null) {
        continue;
      }
      const score = Math.abs(f.height - targetHeight);
      if (score < bestScore) {
        bestScore = score;
        best = f;
      }
    }
  }
  if (!best) throw new Error(`No suitable stock clip found for "${query}"`);

  const rel = clipRel(sceneId, ctx);
  await downloadTo(best.link, publicAbs(rel)); // mp4 is in `link`, not `url`
  return rel;
}

/** Dispatch a scene's visual plan to the right source and return the result. */
export async function resolveFootage(
  scene: ScriptScene,
  durationSec: number,
  ctx: FootageContext,
): Promise<ResolvedFootage> {
  const v = scene.visual;

  if (v.kind === "slide") return { kind: "slide" };

  if (v.kind === "image") {
    if (!v.src) throw new Error(`Scene ${scene.id}: image visual missing "src"`);
    return { kind: "image", src: v.src, source: "upload" };
  }

  // kind === "video"
  // Uploaded local clip (e.g. a product screencast): use as-is, no generation.
  if (v.source === "upload") {
    if (!v.src) throw new Error(`Scene ${scene.id}: upload video visual missing "src"`);
    return { kind: "video", src: v.src, source: "upload", objectFit: v.objectFit };
  }

  const useStock = ctx.footageMode === "stock" || v.source === "stock";
  if (useStock) {
    const query = v.query ?? v.prompt ?? scene.heading ?? "modern technology";
    const src = await findStockClip(scene.id, query, ctx);
    return { kind: "video", src, source: "stock", prompt: query };
  }

  const prompt = v.prompt ?? scene.heading ?? "abstract modern technology, cinematic";
  const src = await generateAiClip(scene.id, prompt, durationSec, ctx);
  return { kind: "video", src, source: "ai", prompt };
}
