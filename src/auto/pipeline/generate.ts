import { readFileSync, writeFileSync } from "fs";
import { join } from "path";
import { loadEnv } from "./env";
import { parseBrief, presetAspect, type Brief } from "./brief";
import { ensureDir, OUT_DIR, publicRel, slugify } from "./paths";
import { resolveTheme } from "../theme";
import { generateScript, templateScript } from "./script";
import { scriptSchema } from "./types";
import { generateVoice, type VoiceResult } from "./voiceover";
import {
  resolveFootage,
  type FootageContext,
  type ResolvedFootage,
} from "./footage";
import { assembleManifest, estimateDuration, type AssembledScene } from "./assemble";
import { renderManifest } from "./render";
import type { ScriptScene } from "./types";

/**
 * Phase 4c — the one-command orchestrator. HeyGen-style: a brief (prompt +
 * uploaded brand assets) in, a finished MP4 out.
 *
 *   pnpm generate --brief briefs/example.json
 *   pnpm generate --brief briefs/example.json --dry-run   # no API spend
 *   pnpm generate --brief briefs/example.json --no-render  # stop at manifest
 *
 * Stages: brief -> script (Claude) -> voiceover+captions (ElevenLabs) ->
 * footage (Veo/Pexels) -> assemble manifest -> render (Remotion).
 */

// A safe default ElevenLabs voice ("Rachel") if none is set on brief/theme.
const DEFAULT_VOICE_ID = "21m00Tcm4TlvDq8ikWAM";

const SAMPLE_CLIPS = [
  "footage/sample/ev-driving.mp4",
  "footage/sample/ev-workshop.mp4",
  "footage/sample/ev-luxury.mp4",
  "footage/sample/ev-sunset-drive.mp4",
];

interface CliArgs {
  briefPath?: string;
  scriptPath?: string;
  outPath?: string;
  preset?: string;
  dryRun: boolean;
  noRender: boolean;
  /** Generate clips natively at the preset's aspect (extra cost) vs crop 16:9. */
  nativeAspect: boolean;
}

const PRESETS = ["Landscape-720p", "Landscape-1080p", "Square-1080p", "Portrait-1080p"];

function parseArgs(argv: string[]): CliArgs {
  const args: CliArgs = { dryRun: false, noRender: false, nativeAspect: false };
  // Read the value after a flag, but only if it exists and isn't itself a flag.
  const value = (i: number, flag: string): string => {
    const v = argv[i + 1];
    if (v === undefined || v.startsWith("--")) {
      throw new Error(`Missing value for ${flag}`);
    }
    return v;
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--brief") args.briefPath = value(i++, a);
    else if (a === "--script") args.scriptPath = value(i++, a);
    else if (a === "--out") args.outPath = value(i++, a);
    else if (a === "--preset") args.preset = value(i++, a);
    else if (a === "--dry-run") args.dryRun = true;
    else if (a === "--no-render") args.noRender = true;
    else if (a === "--native-aspect") args.nativeAspect = true;
  }
  if (args.preset && !PRESETS.includes(args.preset)) {
    throw new Error(`Invalid --preset "${args.preset}". One of: ${PRESETS.join(", ")}`);
  }
  return args;
}

/** Bounded-concurrency map (preserves order). */
async function mapPool<T, R>(
  items: T[],
  limit: number,
  fn: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  const workers = Array.from(
    { length: Math.max(1, Math.min(limit, items.length)) },
    async () => {
      while (next < items.length) {
        const idx = next++;
        try {
          results[idx] = await fn(items[idx], idx);
        } catch (err) {
          // Fail the whole run with context (Promise.all rejects on first throw).
          throw new Error(
            `Scene #${idx + 1} failed: ${err instanceof Error ? err.message : String(err)}`,
          );
        }
      }
    },
  );
  await Promise.all(workers);
  return results;
}

function placeholderFootage(scene: ScriptScene, idx: number): ResolvedFootage {
  if (scene.visual.kind === "slide") return { kind: "slide" };
  if (scene.visual.kind === "image") {
    return {
      kind: "image",
      src: scene.visual.src ?? "images/sample-screenshot.png",
      source: "upload",
    };
  }
  return {
    kind: "video",
    src: SAMPLE_CLIPS[idx % SAMPLE_CLIPS.length],
    source: scene.visual.source ?? "ai",
    prompt: scene.visual.prompt,
  };
}

const DEFAULT_BRIEF: Brief = parseBrief({
  product: "Nimbus",
  valueProp: "Analytics that runs itself.",
  features: ["Auto-insights", "Real-time alerts", "One unified workspace"],
  audience: "data-driven product teams",
  tone: "confident, modern, friendly",
  cta: "Start free today",
  website: "nimbus.app",
  themeId: "midnight",
  preset: "Landscape-1080p",
  targetSeconds: 30,
  footageMode: "ai",
});

/** Format seconds as an SRT timestamp: HH:MM:SS,mmm. */
function srtTime(totalSec: number): string {
  const ms = Math.max(0, Math.round(totalSec * 1000));
  const pad = (n: number, len = 2) => String(n).padStart(len, "0");
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  const s = Math.floor((ms % 60_000) / 1000);
  return `${pad(h)}:${pad(m)}:${pad(s)},${pad(ms % 1000, 3)}`;
}

/**
 * Build a sidecar .srt from the manifest — one cue per scene (its spoken line),
 * timed in ABSOLUTE video time (scene offset + the scene's word timings). Emitted
 * on every render so captions can be uploaded separately at posting time, even
 * though videos render with no burned-in CC by default.
 */
function buildSrt(manifest: {
  scenes: {
    captionWords?: { text: string; start: number; end: number }[];
    durationInSeconds: number;
  }[];
}): string {
  const cues: { start: number; end: number; text: string }[] = [];
  let offset = 0;
  for (const scene of manifest.scenes) {
    const words = scene.captionWords;
    if (words && words.length) {
      cues.push({
        start: offset + words[0].start,
        end: offset + words[words.length - 1].end,
        text: words.map((w) => w.text).join(" ").replace(/\s+/g, " ").trim(),
      });
    }
    offset += scene.durationInSeconds;
  }
  return (
    cues
      .map((c, i) => `${i + 1}\n${srtTime(c.start)} --> ${srtTime(c.end)}\n${c.text}`)
      .join("\n\n") + "\n"
  );
}

async function main() {
  loadEnv();
  const args = parseArgs(process.argv.slice(2));

  const brief: Brief = args.briefPath
    ? parseBrief(JSON.parse(readFileSync(args.briefPath, "utf8")))
    : DEFAULT_BRIEF;

  // --preset overrides the brief (lets one brief render all aspect ratios).
  if (args.preset) brief.preset = args.preset as Brief["preset"];

  const slug = slugify(brief.name ?? brief.product);
  const theme = resolveTheme(brief.themeId);
  const voiceId = brief.voiceId ?? theme.voiceId ?? DEFAULT_VOICE_ID;

  console.log(`\n▶ Generating promo for "${brief.product}" (slug: ${slug})`);
  console.log(`  mode: ${args.dryRun ? "DRY RUN (no API spend)" : "LIVE"} · footage: ${brief.footageMode} · target: ${brief.targetSeconds}s\n`);

  // 1) Script ---------------------------------------------------------------
  // Priority: an explicit --script file (bring your own, no Anthropic key) >
  // dry-run template > Claude generation.
  console.log("① Script…");
  const script = args.scriptPath
    ? scriptSchema.parse(JSON.parse(readFileSync(args.scriptPath, "utf8")))
    : args.dryRun
      ? templateScript(brief)
      : await generateScript(brief);
  console.log(
    `   ${script.scenes.length} scenes${args.scriptPath ? " (from --script)" : ""}: ${script.scenes.map((s) => s.id).join(", ")}`,
  );

  // 2) Voiceover + captions -------------------------------------------------
  console.log("② Voiceover + captions…");
  const voices = await mapPool<ScriptScene, VoiceResult | undefined>(
    script.scenes,
    args.dryRun ? 1 : 2, // ElevenLabs free tier ≈ 2 concurrent
    async (scene) => {
      if (args.dryRun || !scene.narration.trim()) return undefined;
      const v = await generateVoice({
        voiceId,
        text: scene.narration,
        outRelPath: publicRel("audio", slug, `${scene.id}.mp3`),
      });
      console.log(`   ✓ ${scene.id}: ${v.durationSec.toFixed(1)}s, ${v.words.length} words`);
      return v;
    },
  );

  // 3) Footage --------------------------------------------------------------
  const ctx: FootageContext = {
    slug,
    footageMode: brief.footageMode,
    aspect: presetAspect(brief.preset),
    resolution: presetAspect(brief.preset) === "16:9" ? "1080p" : "720p",
    seed: 42, // fixed across clips for visual coherence
    stylePrompt: theme.visualStylePrompt,
    referenceImages: brief.brandAssets.referenceImages,
    videoProvider: brief.videoProvider,
    videoModel: brief.videoModel,
    nativeAspect: args.nativeAspect,
  };

  if (!args.dryRun) {
    const aiCount = script.scenes.filter(
      (s) => s.visual.kind === "video" && brief.footageMode !== "stock" && s.visual.source !== "stock",
    ).length;
    if (aiCount > 0) {
      const perClip = brief.videoProvider === "veo" ? 1.2 : 0.29;
      console.log(
        `③ Footage… generating ${aiCount} AI clip(s) via ${brief.videoProvider} (~$${(aiCount * perClip).toFixed(2)}, several minutes)`,
      );
    } else {
      console.log("③ Footage…");
    }
  } else {
    console.log("③ Footage… (placeholders)");
  }

  const footages = await mapPool<ScriptScene, ResolvedFootage>(
    script.scenes,
    args.dryRun ? 4 : 2,
    async (scene, idx) => {
      if (args.dryRun) return placeholderFootage(scene, idx);
      const durationSec = voices[idx]?.durationSec ?? estimateDuration(scene.narration);
      const f = await resolveFootage(scene, durationSec, ctx);
      console.log(`   ✓ ${scene.id}: ${f.kind}${f.source ? ` (${f.source})` : ""}`);
      return f;
    },
  );

  // 4) Assemble manifest ----------------------------------------------------
  console.log("④ Assembling manifest…");
  const assembled: AssembledScene[] = script.scenes.map((s, idx) => ({
    script: s,
    voice: voices[idx],
    footage: footages[idx],
  }));
  const manifest = assembleManifest(brief, assembled);

  ensureDir(OUT_DIR);
  const baseName = `${slug}-${brief.preset}`; // e.g. repaxio-Square-1080p
  const manifestPath = join(OUT_DIR, `${baseName}.manifest.json`);
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  const totalSec = manifest.scenes.reduce((s, sc) => s + sc.durationInSeconds, 0);
  console.log(`   manifest → ${manifestPath} (${totalSec.toFixed(1)}s)`);

  // Sidecar .srt for separate caption upload (videos render with no burned-in CC).
  const srtPath = join(OUT_DIR, `${baseName}.srt`);
  writeFileSync(srtPath, buildSrt(manifest), "utf8");
  console.log(`   captions → ${srtPath}`);

  // 5) Render ---------------------------------------------------------------
  if (args.noRender) {
    console.log("\n✅ Done (manifest only; --no-render).");
    return;
  }
  const outPath = args.outPath ?? join(OUT_DIR, `${baseName}.mp4`);
  console.log(`⑤ Rendering → ${outPath} …`);
  await renderManifest(manifest, outPath);
  console.log(`\n✅ Done. Video → ${outPath}`);

  const stockUsed = footages.some((f) => f.source === "stock");
  if (stockUsed) {
    console.log("ℹ Stock footage from Pexels — credit the videographers and link Pexels where you publish.");
  }
}

main().catch((err) => {
  console.error("\n✗ Generation failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
