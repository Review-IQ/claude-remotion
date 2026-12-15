/**
 * Character videos: a new pose (or a fixed master) of a cast member from a reference image, or a scene (--scene),
 * with FLUX.2 pro on SiliconFlow ($0.03 an image, no visible label, Nov 2026). Describe the whole character every
 * time (the prompts in the skill's references/character-bible.md). See references/models.md.
 *
 *   pnpm characters:pose --from characters/masters/r.png --out characters/raw/r-point.png \
 *     --prompt "Same character, same materials and colours. He points straight at the camera with his right hand ..."
 *
 * It asks for no visible "AI生成" label (X-Enable-Watermark: 0). The result is a raw image on a plain background;
 * run scripts/characters/cutout.py on it to get the transparent pose the videos use.
 */
import { randomInt } from "crypto";
import { mkdirSync, readFileSync, writeFileSync } from "fs";
import { dirname, extname, resolve } from "path";
import { loadEnv, requireEnv } from "../../src/auto/pipeline/env";

const argv = process.argv.slice(2);
const opt = (name: string) => {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] : undefined;
};

const from = opt("--from");
const out = opt("--out");
const prompt = opt("--prompt");
const model = opt("--model") ?? "black-forest-labs/FLUX.2-pro";
const seed = Number(opt("--seed") ?? randomInt(1e9));
const scene = argv.includes("--scene");
const size = opt("--size") ?? (scene ? "1024x576" : undefined);
if ((!from && !scene) || !out || !prompt) {
  console.error('Usage: pnpm characters:pose --from <image> --out <png> --prompt "<what changes>" [--model <id>] [--seed n]');
  console.error('       pnpm characters:pose --scene [--from <same room>] --out <png> --prompt "<the place>" [--size 1024x576|576x1024]');
  process.exit(1);
}

// Every pose is asked for the same way, so poses of one character stay alike and cut out cleanly.
const SCENE_SUFFIX =
  " Soft 3D toy diorama style, like a premium animated film set, matching cute 3D toy characters. Empty of people, " +
  "with open floor in the foreground where characters can stand. Eye-level wide shot, gentle depth of field. " +
  "No text, no letters, no readable signage, no logos, no watermark.";
const SUFFIX =
  " Keep the exact same character design, proportions, materials and colours as the reference. Soft 3D toy render, " +
  "studio lighting. Full body in frame with space around it. Plain flat solid white background, no floor, no shadow " +
  "on the background, no text, no letters, no watermark, no logo.";

async function main() {
  loadEnv();
  const key = requireEnv("SILICONFLOW_API_KEY"); // never printed
  const image = from
    ? `data:${extname(from).toLowerCase() === ".png" ? "image/png" : "image/jpeg"};base64,${readFileSync(resolve(from)).toString("base64")}`
    : undefined;
  const res = await fetch("https://api.siliconflow.com/v1/images/generations", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "X-Enable-Watermark": "0" },
    body: JSON.stringify({
      model,
      prompt: prompt + (scene ? SCENE_SUFFIX : SUFFIX),
      seed,
      ...(size ? { image_size: size } : {}),
      ...(image ? (model.includes("Kontext") || model.includes("FLUX.2") ? { input_image: image } : { image }) : {}),
    }),
  });
  if (!res.ok) throw new Error(`SiliconFlow ${res.status}: ${(await res.text()).slice(0, 400)}`);
  const data = (await res.json()) as { images?: { url: string }[]; data?: { url: string }[] };
  const url = (data.images ?? data.data)?.[0]?.url;
  if (!url) throw new Error(`No image in the response: ${JSON.stringify(data).slice(0, 300)}`);
  const img = await fetch(url);
  if (!img.ok) throw new Error(`Download failed: ${img.status}`);
  mkdirSync(dirname(resolve(out!)), { recursive: true });
  writeFileSync(resolve(out!), Buffer.from(await img.arrayBuffer()));
  console.log(`✓ ${out} (${model}, seed ${seed})`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
