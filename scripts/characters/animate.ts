/**
 * Character videos: an AI clip from a still (image-to-video), for the rare full-frame moment the stage can't do
 * (the R walking down a real street, Ghosted haunting a shop). The stage animation is free and crisp; use this
 * only where a real environment matters. Shown with `{ "clip": "characters/clips/<name>.mp4" }` in a script.
 *
 *   pnpm characters:animate --from characters/raw/r-stride.png --out public/characters/clips/r-walk.mp4 \
 *     --prompt "The letter-R mascot walks cheerfully toward the camera along a sunny shopping street, ..." [--portrait]
 *
 * Model: Wan 2.2 image-to-video on SiliconFlow (Wan-AI/Wan2.2-I2V-A14B, $0.29 a 5 s 720p clip, Nov 2026), the
 * cheapest we have a key for. Replicate's wan-video/wan-2.2-i2v-fast is $0.11 a clip and takes an end frame, if a
 * REPLICATE_API_TOKEN is added (see the skill's references/models.md). AI video can't write: never put text in it.
 */
import { mkdirSync, readFileSync, writeFileSync } from "fs";
import { dirname, extname, resolve } from "path";
import { loadEnv, requireEnv } from "../../src/auto/pipeline/env";

const argv = process.argv.slice(2);
const opt = (n: string) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : undefined);
const from = opt("--from");
const out = opt("--out");
const prompt = opt("--prompt");
const portrait = argv.includes("--portrait");
if (!from || !out || !prompt) {
  console.error('Usage: pnpm characters:animate --from <still> --out public/characters/clips/<name>.mp4 --prompt "<motion and scene>" [--portrait]');
  process.exit(1);
}
const BASE = "https://api.siliconflow.com/v1";
const NEGATIVE =
  "text, letters, words, captions, subtitles, signage, labels, watermark, logo, gibberish text, deformed, extra limbs, " +
  "melting, morphing, changing colours, blurry, low quality";

async function sf(path: string, key: string, body: unknown) {
  for (let i = 0; i < 4; i++) {
    const res = await fetch(`${BASE}${path}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) return res.json();
    if (res.status < 500) throw new Error(`SiliconFlow ${res.status}: ${(await res.text()).slice(0, 300)}`);
    await new Promise((r) => setTimeout(r, 3000 * (i + 1)));
  }
  throw new Error("SiliconFlow kept failing (5xx)");
}

async function main() {
  loadEnv();
  const key = requireEnv("SILICONFLOW_API_KEY"); // never printed
  const mime = extname(from!).toLowerCase() === ".png" ? "image/png" : "image/jpeg";
  const image = `data:${mime};base64,${readFileSync(resolve(from!)).toString("base64")}`;
  const { requestId } = (await sf("/video/submit", key, {
    model: "Wan-AI/Wan2.2-I2V-A14B",
    prompt: `${prompt} Keep the character exactly as in the image: same shape, colours and face. Smooth, bouncy, cheerful motion.`,
    negative_prompt: NEGATIVE,
    image_size: portrait ? "720x1280" : "1280x720",
    image,
  })) as { requestId?: string };
  if (!requestId) throw new Error("No requestId from SiliconFlow");
  console.log(`Submitted (${requestId}); this takes a few minutes…`);
  const started = Date.now();
  for (;;) {
    if (Date.now() - started > 15 * 60 * 1000) throw new Error("Timed out after 15 minutes");
    await new Promise((r) => setTimeout(r, 5000));
    const s = (await sf("/video/status", key, { requestId })) as { status: string; reason?: string; results?: { videos?: { url: string }[] } };
    if (s.status === "Failed") throw new Error(`Failed: ${s.reason ?? "unknown"}`);
    if (s.status === "Succeed") {
      const url = s.results?.videos?.[0]?.url;
      if (!url) throw new Error("Succeeded without a video URL");
      const v = await fetch(url);
      mkdirSync(dirname(resolve(out!)), { recursive: true });
      writeFileSync(resolve(out!), Buffer.from(await v.arrayBuffer()));
      console.log(`✓ ${out} (Wan 2.2 I2V, ≈ $0.29)`);
      return;
    }
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
