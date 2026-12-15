/**
 * Character videos: render. Bundles once, then renders the landscape and portrait videos (or just stills to check).
 *
 *   pnpm characters:render --video how-it-works-us                     out/characters/<slug>.mp4 and <slug>-portrait.mp4
 *   pnpm characters:render --video how-it-works-us --stills 2,9.5,30   PNGs at those seconds (both orientations)
 *   pnpm characters:render --video how-it-works-us --only landscape    one orientation (landscape | portrait)
 *
 * Also writes a thumbnail (<slug>.png, captions hidden) at --thumb seconds (default: 1 s before the end).
 */
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync, readFileSync } from "fs";
import { join, resolve } from "path";
import { characterCompositionId } from "../../src/characters/registry";

const ROOT = resolve(__dirname, "..", "..");
const argv = process.argv.slice(2);
const opt = (n: string) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : undefined);
const slug = opt("--video");
const stills = opt("--stills")?.split(",").map(Number);
const only = opt("--only");
if (!slug) {
  console.error("Usage: pnpm characters:render --video <slug> [--stills 1,5.5] [--only landscape|portrait] [--thumb <s>]");
  process.exit(1);
}

async function main() {
  const out = join(ROOT, "out", "characters");
  mkdirSync(out, { recursive: true });
  console.log("Bundling…");
  const serveUrl = await bundle({ entryPoint: join(ROOT, "src", "index.ts"), publicDir: join(ROOT, "public") });
  for (const portrait of [false, true]) {
    if (only && only !== (portrait ? "portrait" : "landscape")) continue;
    const formats: string[] = JSON.parse(readFileSync(join(ROOT, "public", "characters", "manifests", `${slug}.json`), "utf8")).formats ?? ["landscape", "portrait"];
    if (!formats.includes(portrait ? "portrait" : "landscape")) continue;
    const id = characterCompositionId(slug!, portrait);
    const name = `${slug}${portrait ? "-portrait" : ""}`;
    const inputProps = { manifestSrc: `characters/manifests/${slug}.json`, portrait };
    const comp = await selectComposition({ serveUrl, id, inputProps });
    if (stills) {
      for (const s of stills) {
        const frame = Math.min(comp.durationInFrames - 1, Math.round(s * comp.fps));
        const output = join(out, "stills", `${name}-${s}.png`);
        await renderStill({ serveUrl, composition: comp, inputProps, frame, output, imageFormat: "png" });
        console.log(`✓ ${output}`);
      }
      continue;
    }
    const output = join(out, `${name}.mp4`);
    await renderMedia({
      serveUrl,
      composition: comp,
      inputProps,
      codec: "h264",
      crf: 20,
      concurrency: 1,
      outputLocation: output,
      onProgress: ({ progress }) => process.stdout.write(`\r${name}: ${Math.round(progress * 100)}%   `),
    });
    console.log(`\n✓ ${output}`);
    const thumbAt = Number(opt("--thumb") ?? comp.durationInFrames / comp.fps - 1);
    await renderStill({
      serveUrl,
      composition: comp,
      inputProps: { ...inputProps, thumbnail: true },
      frame: Math.min(comp.durationInFrames - 1, Math.round(thumbAt * comp.fps)),
      output: join(out, `${name}.png`),
      imageFormat: "png",
    });
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
