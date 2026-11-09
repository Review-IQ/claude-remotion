/**
 * Guide videos, step 3 of 3: render.
 *
 *   pnpm guides:render                                     every video → out/guides/<guide>/<slug>.mp4 + .png thumbnail
 *   pnpm guides:render --guide automations --only 02-first-automation
 *   pnpm guides:render --portrait                          the 1080×1920 variants → <slug>-portrait.mp4
 *   pnpm guides:render --qa <dir>                          no MP4s: a still just after every highlight, for review
 *   pnpm guides:render --thumbs-only                       only the thumbnails (title card, no captions)
 *
 * Needs the manifests from `pnpm guides:build`. Renders only stills and audio (no video decoding), so it runs with
 * several workers (RENDER_CONCURRENCY, default 8).
 */
import { spawnSync } from "child_process";
import { existsSync, mkdirSync, readFileSync, renameSync, statSync } from "fs";
import { join, resolve } from "path";
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { enableTailwind } from "@remotion/tailwind-v4";
import { loadEnv, optionalEnv } from "../../src/auto/pipeline/env";
import type { GuideManifest } from "../../src/guides/types";

const ROOT = resolve(__dirname, "..", "..");
const argv = process.argv.slice(2);
const opt = (n: string) => (argv.indexOf(n) >= 0 ? argv[argv.indexOf(n) + 1] : undefined);
const onlyGuide = opt("--guide");
const onlySlugs = opt("--only")?.split(",");
const qaDir = opt("--qa");
const portrait = argv.includes("--portrait");
const thumbsOnly = argv.includes("--thumbs-only");

/** Remotion's bundled ffmpeg (this machine has no system ffmpeg). */
function ffmpeg(args: string[]): string {
  const r = spawnSync("pnpm", ["exec", "remotion", "ffmpeg", "-hide_banner", ...args], { cwd: ROOT, encoding: "utf8", shell: process.platform === "win32" });
  if (r.status !== 0) throw new Error(`ffmpeg failed: ${(r.stderr || r.stdout).slice(-800)}`);
  return r.stderr;
}

/**
 * Two-pass loudness normalisation to -16 LUFS (speech for the web), true peak -1.5 dB. The narration comes out of the
 * render near -25 LUFS; this lifts it evenly. The video stream is copied, only the audio is re-encoded.
 */
function normalizeLoudness(mp4: string) {
  const target = "I=-16:TP=-1.5:LRA=11";
  const out = ffmpeg(["-i", mp4, "-af", `loudnorm=${target}:print_format=json`, "-vn", "-f", "null", "-"]);
  const j = JSON.parse(out.slice(out.lastIndexOf("{"), out.lastIndexOf("}") + 1));
  const tmp = mp4.replace(/\.mp4$/, ".norm.mp4");
  ffmpeg([
    "-y", "-i", mp4, "-c:v", "copy",
    "-af", `loudnorm=${target}:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true`,
    "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", tmp,
  ]);
  renameSync(tmp, mp4);
}

async function main() {
  loadEnv();
  const concurrency = Number(optionalEnv("RENDER_CONCURRENCY") ?? "8");
  console.log("Bundling…");
  const serveUrl = await bundle({ entryPoint: join(ROOT, "src", "index.ts"), webpackOverride: enableTailwind });
  for (const guide of ["automations", "commerce-connect", "selling-in-chat"]) {
    if (onlyGuide && guide !== onlyGuide) continue;
    const script = JSON.parse(readFileSync(join(ROOT, "guides", `${guide}.json`), "utf8")) as { videos: { slug: string }[] };
    for (const { slug } of script.videos) {
      if (onlySlugs && !onlySlugs.includes(slug)) continue;
      const manifestFile = join(ROOT, "public", "guides", guide, "manifests", `${slug}.json`);
      if (!existsSync(manifestFile)) throw new Error(`No manifest for ${guide}/${slug}: run pnpm guides:build first.`);
      const m: GuideManifest = JSON.parse(readFileSync(manifestFile, "utf8"));
      const id = `guide-${guide}-${slug}${portrait ? "-portrait" : ""}`;
      const inputProps = { manifestSrc: `guides/${guide}/manifests/${slug}.json`, portrait };
      const composition = await selectComposition({ serveUrl, id, inputProps });
      const outDir = join(ROOT, "out", "guides", guide);
      mkdirSync(outDir, { recursive: true });

      if (qaDir) {
        // A still ~0.9 s after each beat (camera arrived, highlight in), plus the title and closing cards.
        mkdirSync(qaDir, { recursive: true });
        let start = 0;
        const frames: { f: number; tag: string }[] = [];
        m.scenes.forEach((s, si) => {
          const len = Math.round(s.durationInSeconds * m.fps);
          if (s.kind === "screen") {
            frames.push({ f: start + Math.round(0.3 * m.fps), tag: `s${si}-start` });
            s.beats.forEach((b, bi) => frames.push({ f: start + Math.round((b.at + 0.9) * m.fps), tag: `s${si}-b${bi}` }));
          } else frames.push({ f: start + Math.round(Math.min(2.4, s.durationInSeconds - 0.6) * m.fps), tag: `s${si}-${s.kind}` });
          start += len - m.transitionFrames;
        });
        for (const { f, tag } of frames) {
          await renderStill({
            composition,
            serveUrl,
            inputProps,
            frame: Math.min(f, composition.durationInFrames - 1),
            output: join(qaDir, `${guide}-${slug}-${tag}.jpeg`),
            imageFormat: "jpeg",
            jpegQuality: 70,
            scale: 0.5,
          });
        }
        console.log(`${guide}/${slug}: ${frames.length} QA stills`);
        continue;
      }

      const name = `${slug}${portrait ? "-portrait" : ""}`;
      const mp4 = join(outDir, `${name}.mp4`);
      // Thumbnail: the title card once everything has come in, without captions.
      const thumbnail = async () => {
        const thumbProps = { ...inputProps, thumbnail: true };
        const thumbComp = await selectComposition({ serveUrl, id, inputProps: thumbProps });
        await renderStill({ composition: thumbComp, serveUrl, inputProps: thumbProps, frame: Math.round(2.4 * m.fps), output: join(outDir, `${name}.png`) });
      };
      if (thumbsOnly) {
        await thumbnail();
        console.log(`${guide}/${name}: thumbnail`);
        continue;
      }
      const t0 = Date.now();
      let lastPct = -1;
      await renderMedia({
        composition,
        serveUrl,
        codec: "h264",
        outputLocation: mp4,
        inputProps,
        concurrency,
        timeoutInMilliseconds: 120000,
        onProgress: ({ progress }) => {
          const pct = Math.floor(progress * 4) * 25;
          if (pct !== lastPct) console.log(`   ${guide}/${name} ${(lastPct = pct)}%`);
        },
      });
      normalizeLoudness(mp4);
      await thumbnail();
      const secs = composition.durationInFrames / composition.fps;
      console.log(`${guide}/${name}: ${secs.toFixed(1)}s, ${(statSync(mp4).size / 1e6).toFixed(1)} MB, rendered in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
