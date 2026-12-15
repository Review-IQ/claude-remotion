/**
 * Character videos: a music bed made for one video, at its exact length, with ElevenLabs Music (instrumental).
 *
 *   pnpm characters:build --video <slug>      first, so the length is known
 *   pnpm characters:music --video <slug>      → public/characters/music/<slug>-<hash>.mp3
 *   pnpm characters:build --video <slug>      again, to put the bed in the manifest
 *
 * The prompt is the script's "musicPrompt". The bible's energy rule: 120–130 bpm, upbeat, no sad beds, end on the
 * peak. The renderer dips the bed under every voice line, so write it as a full-energy track.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { dirname, join, resolve } from "path";
import { loadEnv, requireEnv } from "../../src/auto/pipeline/env";
import { musicTrackPath } from "./build";

const ROOT = resolve(__dirname, "..", "..");
const argv = process.argv.slice(2);
const slug = argv.includes("--video") ? argv[argv.indexOf("--video") + 1] : undefined;
if (!slug) {
  console.error("Usage: pnpm characters:music --video <slug>");
  process.exit(1);
}

async function main() {
  loadEnv();
  const script = JSON.parse(readFileSync(join(ROOT, "characters", "videos", `${slug}.json`), "utf8"));
  const manifest = JSON.parse(readFileSync(join(ROOT, "public", "characters", "manifests", `${slug}.json`), "utf8"));
  if (!script.musicPrompt) throw new Error(`${slug} has no "musicPrompt"`);
  const seconds = manifest.durationInSeconds as number;
  const rel = musicTrackPath(slug!, script.musicPrompt, seconds);
  const abs = join(ROOT, "public", rel);
  if (existsSync(abs)) {
    console.log(`= ${rel} (already made for this prompt and length)`);
    return;
  }
  const key = requireEnv("ELEVENLABS_API_KEY"); // never printed
  const res = await fetch("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128", {
    method: "POST",
    headers: { "xi-api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({
      prompt: `${script.musicPrompt} Instrumental only, no vocals. Exactly ${Math.ceil(seconds)} seconds, ending on a clean final hit.`,
      music_length_ms: Math.max(10000, Math.ceil(seconds) * 1000),
      model_id: "music_v1",
      force_instrumental: true,
    }),
  });
  if (!res.ok) throw new Error(`ElevenLabs Music ${res.status}: ${(await res.text()).slice(0, 300)}`);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, Buffer.from(await res.arrayBuffer()));
  console.log(`✓ ${rel} (${Math.ceil(seconds)} s)`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
