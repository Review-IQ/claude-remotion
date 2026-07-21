import { requireEnv } from "../env";
import { resolveImageRef, sleep } from "./shared";
import type { ClipRequest, VideoProvider } from "./types";

/**
 * Google Veo 3.1-fast via Replicate. Premium quality, 1080p, but ~$1.20/8s.
 * Consistency via fixed seed + up to 3 reference_images. See
 * context/auto-pipeline-apis.md.
 */

const REPLICATE_BASE = "https://api.replicate.com/v1";
const DEFAULT_MODEL = "google/veo-3.1-fast";

/** Veo only accepts 4|6|8 second clips; pick the shortest that covers the scene. */
function snapVeoDuration(sec: number): 4 | 6 | 8 {
  const ceil = Math.ceil(sec);
  return ceil <= 4 ? 4 : ceil <= 6 ? 6 : 8;
}

export const veoProvider: VideoProvider = {
  name: "veo",
  async generateClipUrl(req: ClipRequest): Promise<string> {
    const token = requireEnv("REPLICATE_API_TOKEN");
    const model = req.model ?? DEFAULT_MODEL;
    const headers = {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };

    const input: Record<string, unknown> = {
      prompt: req.prompt,
      aspect_ratio: req.aspect,
      duration: snapVeoDuration(req.durationSec),
      resolution: req.resolution,
      generate_audio: false, // we supply our own voiceover + music
      seed: req.seed,
    };
    if (req.negativePrompt) input.negative_prompt = req.negativePrompt;
    if (req.referenceImages?.length) {
      input.reference_images = await Promise.all(
        req.referenceImages.slice(0, 3).map(resolveImageRef),
      );
    }

    const create = await fetch(`${REPLICATE_BASE}/models/${model}/predictions`, {
      method: "POST",
      headers: { ...headers, Prefer: "wait" },
      body: JSON.stringify({ input }),
    });
    if (!create.ok) {
      throw new Error(`Replicate create ${create.status}: ${await create.text()}`);
    }
    let pred = (await create.json()) as {
      status: string;
      output: string | string[] | null;
      error?: string;
      urls: { get: string };
    };

    const terminal = new Set(["succeeded", "failed", "canceled"]);
    const startedAt = Date.now();
    while (!terminal.has(pred.status)) {
      if (Date.now() - startedAt > 10 * 60 * 1000) {
        throw new Error("Veo generation timed out after 10 minutes");
      }
      await sleep(5000);
      const get = await fetch(pred.urls.get, { headers });
      if (!get.ok) {
        throw new Error(`Replicate polling ${get.status}: ${await get.text()}`);
      }
      pred = await get.json();
    }
    if (pred.status !== "succeeded") {
      throw new Error(`Veo ${pred.status}: ${pred.error ?? "unknown error"}`);
    }
    const out = Array.isArray(pred.output) ? pred.output[0] : pred.output;
    if (!out) throw new Error("Veo succeeded but returned no output URL");
    return out;
  },
};
