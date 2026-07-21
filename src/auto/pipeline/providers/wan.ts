import { optionalEnv, requireEnv } from "../env";
import { sleep } from "./shared";
import type { ClipRequest, VideoProvider } from "./types";

/**
 * Alibaba Wan 2.2 (text-to-video) via SiliconFlow — the cheap default
 * (~$0.29/clip vs Veo ~$1.20). Async submit → poll. See
 * context/auto-pipeline-apis.md.
 *
 * Constraints: clips are a FIXED 5 seconds, 720p max, and SILENT (we add
 * ElevenLabs voiceover + music ourselves). `durationSec`/`resolution`/
 * `referenceImages` from the request are therefore ignored here; consistency
 * comes from the shared seed + the theme style prompt + the renderer's grade.
 */

// Host is account-region-specific: international accounts use .com, China
// accounts use .cn (keys are NOT interchangeable between them). Default to .com;
// override with SILICONFLOW_BASE_URL if your key is a .cn key.
const SF_BASE = (
  optionalEnv("SILICONFLOW_BASE_URL") ?? "https://api.siliconflow.com/v1"
).replace(/\/+$/, "");
const DEFAULT_MODEL = "Wan-AI/Wan2.2-T2V-A14B";

function imageSize(aspect: ClipRequest["aspect"]): string {
  return aspect === "9:16" ? "720x1280" : "1280x720";
}

/**
 * fetch that retries transient failures (network errors and 5xx, which
 * SiliconFlow returns intermittently as `{"code":60002,...}`). 4xx throws
 * immediately — those won't fix themselves.
 */
async function sfFetch(url: string, init: RequestInit, attempts = 4): Promise<Response> {
  let last: unknown;
  for (let i = 0; i < attempts; i++) {
    let res: Response;
    try {
      res = await fetch(url, init);
    } catch (e) {
      last = e;
      await sleep(2000 * 2 ** i);
      continue;
    }
    if (res.ok) return res;
    const body = await res.text();
    if (res.status >= 500 || res.status === 429) {
      last = new Error(`SiliconFlow ${res.status}: ${body}`);
      await sleep(2000 * 2 ** i);
      continue;
    }
    throw new Error(`SiliconFlow ${res.status}: ${body}`); // 4xx — don't retry
  }
  throw last instanceof Error ? last : new Error("SiliconFlow request failed");
}

export const wanProvider: VideoProvider = {
  name: "wan",
  async generateClipUrl(req: ClipRequest): Promise<string> {
    const key = requireEnv("SILICONFLOW_API_KEY");
    const headers = {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    };

    const submit = await sfFetch(`${SF_BASE}/video/submit`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: req.model ?? DEFAULT_MODEL,
        prompt: req.prompt,
        image_size: imageSize(req.aspect),
        // Aggressively suppress hallucinated on-screen text/signage — AI video
        // models love to render gibberish letters on signs, screens, and labels.
        // This REDUCES but does not eliminate it; real product text is rendered
        // by Remotion as a UI overlay (see manifest overlay / AutoPromo), never
        // trusted to the footage.
        negative_prompt:
          req.negativePrompt ??
          "text, letters, words, writing, typography, captions, subtitles, on-screen text, screen content, user interface, app interface, app screenshot, UI text, signage, signs, labels, posters, menus, billboards, watermark, logo, brand name, numbers, gibberish text, fake text, garbled text, distorted text, blurry, low quality, deformed",
        seed: req.seed,
      }),
    });
    const { requestId } = (await submit.json()) as { requestId?: string };
    if (!requestId) throw new Error("SiliconFlow submit returned no requestId");

    const startedAt = Date.now();
    for (;;) {
      if (Date.now() - startedAt > 10 * 60 * 1000) {
        throw new Error("Wan generation timed out after 10 minutes");
      }
      await sleep(4000);
      // NOTE: status is a POST with a JSON body, not a GET. sfFetch retries 5xx.
      const res = await sfFetch(`${SF_BASE}/video/status`, {
        method: "POST",
        headers,
        body: JSON.stringify({ requestId }),
      });
      const data = (await res.json()) as {
        status: string;
        reason?: string;
        results?: { videos?: { url: string }[] };
      };
      if (data.status === "Succeed") {
        const url = data.results?.videos?.[0]?.url;
        if (!url) throw new Error("Wan succeeded but returned no video URL");
        return url; // valid ~1h — caller downloads immediately
      }
      if (data.status === "Failed") {
        throw new Error(`Wan failed: ${data.reason ?? "unknown error"}`);
      }
      // InQueue | InProgress -> keep polling
    }
  },
};
