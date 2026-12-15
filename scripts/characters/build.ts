/**
 * Character videos: script → voices → timed manifest.
 *
 * Reads characters/cast.json (who exists, their poses and voices) and characters/videos/<slug>.json (the script),
 * speaks every line with ElevenLabs (text-to-speech with timestamps), cached by a hash of voice + text in
 * public/characters/audio, so a line is paid for once and re-renders cost nothing. Then it turns the {markers} in
 * each line into timed stage events, builds the captions from the word timings, and writes
 * public/characters/manifests/<slug>.json (what CharacterVideo renders) and out/characters/<slug>.srt.
 *
 *   pnpm characters:build --video how-it-works-us
 *   pnpm characters:build --video how-it-works-us --dry-run     no ElevenLabs calls: estimated timings, silent
 *
 * A line:   { "voice": "narrator", "say": "Meet {r}Reppaxio. Here's how it {w}works.", "do": { "r": [...], "w": [...] } }
 *           `do` keys are the markers in `say`, plus "start" and "end" (the line's first and last moment).
 *           A marker fires on the word right after it. Each action may add "delay" seconds.
 * A pause:  { "wait": 0.8, "do": { "start": [...] } }   silence with things still happening.
 * Options:  "gap" (seconds before this line, default 0.2), "volume".
 */
import { createHash } from "crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "fs";
import { dirname, join, resolve } from "path";
import { loadEnv, requireEnv } from "../../src/auto/pipeline/env";
import { probeDurationSec } from "../../src/auto/pipeline/ffmpeg";
import { buildWords } from "../../src/auto/pipeline/voiceover";
import type { Action, AudioClip, CastMember, CharacterManifest, Cue, PhoneStory, StageLayout, TimedAction } from "../../src/characters/types";

const ROOT = resolve(__dirname, "..", "..");
const PUBLIC = join(ROOT, "public");
const argv = process.argv.slice(2);
const opt = (n: string) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : undefined);
const DRY = argv.includes("--dry-run");

type VoiceCfg = { id: string; model: string; settings: Record<string, number | boolean> };
type Cast = {
  voices: Record<string, VoiceCfg>;
  captionFixups: [string, string][];
  launched: string[];
  actors: Record<string, { name: string; h: number; idle: "bob" | "float"; poses: Record<string, string> }>;
};
type Line = { voice?: string; say?: string; wait?: number; gap?: number; volume?: number; do?: Record<string, Action | Action[]> };
type Script = {
  slug: string;
  formats?: ("landscape" | "portrait")[];
  stage?: StageLayout;
  title: string;
  captions?: boolean;
  music?: { src: string; volume: number };
  tail?: number;
  story: PhoneStory;
  lines: Line[];
  /** Voices for this video only, merged over cast.json's: a voice, or the name of another cast voice ("narrator-in"). */
  voices?: Record<string, VoiceCfg | string>;
  /** Music made for this video (pnpm characters:music), or a fixed file (`src`). */
  musicPrompt?: string;
  musicVolume?: number;
};
type Alignment = { characters: string[]; character_start_times_seconds: number[]; character_end_times_seconds: number[] };
type Spoken = { audio: string; duration: number; alignment: Alignment | null };

let charsSpent = 0;
const round = (n: number) => Number(n.toFixed(3));

/** PNG width/height from the IHDR chunk, so each pose knows its shape without loading it. */
function pngAspect(rel: string): number {
  const abs = join(PUBLIC, rel);
  if (!existsSync(abs)) throw new Error(`Pose image missing: public/${rel}`);
  const b = readFileSync(abs);
  return b.readUInt32BE(16) / b.readUInt32BE(20);
}

async function speak(v: VoiceCfg, text: string): Promise<Spoken | null> {
  const key = createHash("sha1").update(JSON.stringify([v.id, v.model, v.settings, text])).digest("hex").slice(0, 16);
  const rel = `characters/audio/${key}.mp3`;
  const abs = join(PUBLIC, rel);
  const meta = abs.replace(/\.mp3$/, ".json");
  if (existsSync(abs) && existsSync(meta)) {
    const j = JSON.parse(readFileSync(meta, "utf8"));
    return { audio: rel, duration: j.duration, alignment: j.alignment };
  }
  if (DRY) return null;
  const apiKey = requireEnv("ELEVENLABS_API_KEY"); // never printed
  let res: Response | null = null;
  for (let attempt = 0; attempt < 4; attempt++) {
    res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${v.id}/with-timestamps?output_format=mp3_44100_128`, {
      method: "POST",
      headers: { "xi-api-key": apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({ text, model_id: v.model, voice_settings: v.settings }),
    });
    if (res.status !== 429) break;
    await new Promise((r) => setTimeout(r, 2000 * 2 ** attempt));
  }
  if (!res || !res.ok) throw new Error(`ElevenLabs ${res?.status} for voice ${v.id}: ${(await res?.text())?.slice(0, 300)}`);
  const data = (await res.json()) as { audio_base64: string; alignment: Alignment | null; normalized_alignment: Alignment | null };
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, Buffer.from(data.audio_base64, "base64"));
  const alignment = data.alignment ?? data.normalized_alignment;
  const lastEnd = alignment ? alignment.character_end_times_seconds[alignment.character_end_times_seconds.length - 1] : 0;
  let duration = lastEnd + 0.2;
  try {
    duration = Math.max(await probeDurationSec(abs), lastEnd);
  } catch {
    // keep the estimate
  }
  writeFileSync(meta, JSON.stringify({ text, voice: v.id, model: v.model, duration, alignment }));
  charsSpent += text.length;
  console.log(`   ♪ ${text.length} chars, ${duration.toFixed(1)}s: ${text.slice(0, 50)}`);
  return { audio: rel, duration, alignment };
}

function parseSay(say: string) {
  const markers: { name: string; pos: number }[] = [];
  let text = "";
  for (const part of say.split(/(\{[\w-]+\})/)) {
    const m = part.match(/^\{([\w-]+)\}$/);
    if (m) markers.push({ name: m[1], pos: text.length });
    else text += part;
  }
  return { text: text.replace(/\s+/g, " ").trim(), markers, lead: text.length - text.trimStart().length };
}

/** Seconds into the clip when the character at `pos` is spoken (the start of the next non-space character). */
function timeAt(sp: Spoken | null, text: string, pos: number, est: number): number {
  if (!sp?.alignment) return (pos / Math.max(1, text.length)) * est;
  const a = sp.alignment;
  let i = Math.min(pos, a.characters.length - 1);
  while (i < a.characters.length - 1 && /\s/.test(a.characters[i])) i++;
  return a.character_start_times_seconds[i] ?? 0;
}

/** Caption lines: one sentence each; a long sentence splits into even halves (never one word left alone). */
function buildCues(words: { text: string; start: number; end: number }[]): Cue[] {
  type W = (typeof words)[number];
  const len = (ws: W[]) => ws.reduce((n, w) => n + w.text.length + 1, 0) - 1;
  const sentences: W[][] = [];
  let cur: W[] = [];
  for (const w of words) {
    cur.push(w);
    if (/[.!?…]["”’)]?$/.test(w.text)) {
      sentences.push(cur);
      cur = [];
    }
  }
  if (cur.length) sentences.push(cur);
  const groups: W[][] = [];
  const split = (ws: W[]) => {
    if (len(ws) <= 46 || ws.length < 4) return void groups.push(ws);
    // Prefer a break after a comma near the middle, else the word boundary closest to half the length.
    let best = 1;
    let score = Infinity;
    for (let k = 2; k <= ws.length - 2; k++) {
      const s = Math.abs(len(ws.slice(0, k)) - len(ws.slice(k))) - (/[,;:—]$/.test(ws[k - 1].text) ? 12 : 0);
      if (s < score) {
        score = s;
        best = k;
      }
    }
    split(ws.slice(0, best));
    split(ws.slice(best));
  };
  sentences.forEach(split);
  return groups.map((g, i) => {
    const next = groups[i + 1];
    const end = next ? Math.min(g[g.length - 1].end + 0.4, next[0].start) : g[g.length - 1].end + 0.6;
    return { text: g.map((w) => w.text).join(" "), start: round(g[0].start - 0.06), end: round(end) };
  });
}

function srtTime(sec: number) {
  const ms = Math.max(0, Math.round(sec * 1000));
  const p = (n: number, l = 2) => String(n).padStart(l, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor((ms % 3600000) / 60000))}:${p(Math.floor((ms % 60000) / 1000))},${p(ms % 1000, 3)}`;
}

/** The bed: a track made for this video (by prompt and length, from pnpm characters:music), else a fixed file. */
export function musicTrackPath(slug: string, prompt: string, seconds: number) {
  const key = createHash("sha1").update(JSON.stringify([prompt, Math.ceil(seconds)])).digest("hex").slice(0, 10);
  return `characters/music/${slug}-${key}.mp3`;
}
function musicFor(script: Script, total: number): CharacterManifest["music"] {
  if (script.musicPrompt) {
    const rel = musicTrackPath(script.slug, script.musicPrompt, total);
    if (existsSync(join(PUBLIC, rel))) return { src: rel, volume: script.musicVolume ?? 0.22 };
    console.warn(`! ${script.slug}: no music yet for this length; run pnpm characters:music --video ${script.slug}, then build again`);
    return undefined;
  }
  return script.music;
}

async function buildVideo(cast: Cast, script: Script): Promise<void> {
  const events: TimedAction[] = [];
  const audio: AudioClip[] = [];
  const words: { text: string; start: number; end: number }[] = [];
  const used = new Set<string>();
  let t = 0.3;

  const push = (where: string, at: number, acts: Action | Action[] | undefined) => {
    for (const a of acts ? (Array.isArray(acts) ? acts : [acts]) : []) {
      const when = round(at + (a.delay ?? 0));
      if (a.actor) {
        if (!cast.actors[a.actor]) throw new Error(`${where}: unknown actor "${a.actor}"`);
        if (a.pose && !cast.actors[a.actor].poses[a.pose]) throw new Error(`${where}: ${a.actor} has no pose "${a.pose}"`);
        used.add(a.actor);
      }
      events.push({ ...a, t: when });
      if (a.sfx) audio.push({ src: `characters/sfx/${a.sfx}.wav`, start: when, volume: a.sfx === "chime" ? 0.75 : 0.55 });
    }
  };

  for (const [i, line] of script.lines.entries()) {
    const where = `${script.slug} line ${i + 1}`;
    t += line.gap ?? 0.2;
    if (line.wait !== undefined) {
      push(where, t, line.do?.start);
      push(where, t + line.wait, line.do?.end);
      t += line.wait;
      continue;
    }
    if (!line.say) throw new Error(`${where}: needs "say" or "wait"`);
    const pick = { ...cast.voices, ...script.voices }[line.voice ?? "narrator"];
    const voice = typeof pick === "string" ? cast.voices[pick] : pick;
    if (!voice) throw new Error(`${where}: unknown voice "${line.voice}"`);
    const { text, markers } = parseSay(line.say);
    for (const k of Object.keys(line.do ?? {})) {
      if (k !== "start" && k !== "end" && !markers.some((m) => m.name === k)) throw new Error(`${where}: "do.${k}" has no {${k}} in the line`);
    }
    const sp = await speak(voice, text);
    const dur = sp?.duration ?? Math.max(0.8, text.length / 14);
    if (sp) audio.push({ src: sp.audio, start: round(t), volume: line.volume ?? 1, dur: round(dur), voice: true });
    push(where, t, line.do?.start);
    for (const m of markers) push(where, t + timeAt(sp, text, m.pos, dur), line.do?.[m.name]);
    push(where, t + dur, line.do?.end);
    // Words for the captions (spoken spelling → shown spelling).
    const lineWords = sp?.alignment
      ? buildWords(sp.alignment)
      : text.split(" ").map((w, k, all) => ({ text: w, start: (k / all.length) * dur, end: ((k + 1) / all.length) * dur }));
    let inTag = false;
    for (const w of lineWords) {
      // eleven_v3 acting tags ("[smug]", "[wailing dramatically]") are spoken directions, not words.
      if (w.text.startsWith("[")) inTag = true;
      const skip = inTag;
      if (w.text.includes("]")) inTag = false;
      if (skip) continue;
      let shown = w.text;
      for (const [from, to] of cast.captionFixups) shown = shown.split(from).join(to);
      words.push({ text: shown, start: t + w.start, end: t + w.end });
    }
    t += dur;
  }
  const total = round(t + (script.tail ?? 2));

  for (const a of used) {
    if (!cast.launched.includes(a)) console.warn(`! ${script.slug}: ${a} hasn't launched yet (characters/cast.json "launched", the bible's launch order)`);
  }
  const castOut: Record<string, CastMember> = {};
  for (const id of new Set([...used, "ghosted"].filter((a) => cast.actors[a]))) {
    const c = cast.actors[id];
    castOut[id] = {
      name: c.name,
      h: c.h,
      idle: c.idle,
      poses: Object.fromEntries(Object.entries(c.poses).map(([k, src]) => [k, { src, aspect: pngAspect(src) }])),
    };
  }
  events.sort((a, b) => a.t - b.t);
  const cues = buildCues(words);
  const manifest: CharacterManifest = {
    slug: script.slug,
    formats: script.formats ?? ["landscape", "portrait"],
    stage: script.stage ?? {},
    title: script.title,
    fps: 30,
    width: 1920,
    height: 1080,
    durationInSeconds: total,
    showCaptions: script.captions ?? true,
    story: script.story,
    cast: castOut,
    events,
    cues,
    audio,
    music: musicFor(script, total),
  };
  const mPath = join(PUBLIC, "characters", "manifests", `${script.slug}.json`);
  mkdirSync(dirname(mPath), { recursive: true });
  writeFileSync(mPath, JSON.stringify(manifest, null, 1));
  const srt = cues.map((c, i) => `${i + 1}\n${srtTime(c.start)} --> ${srtTime(c.end)}\n${c.text}\n`).join("\n");
  const sPath = join(ROOT, "out", "characters", `${script.slug}.srt`);
  mkdirSync(dirname(sPath), { recursive: true });
  writeFileSync(sPath, srt);
  console.log(`✓ ${script.slug}: ${total.toFixed(1)}s, ${events.length} events, ${cues.length} caption lines${DRY ? " (dry run, silent)" : ""}`);
}

async function main() {
  loadEnv();
  const cast = JSON.parse(readFileSync(join(ROOT, "characters", "cast.json"), "utf8")) as Cast;
  const dir = join(ROOT, "characters", "videos");
  const only = opt("--video");
  const files = readdirSync(dir).filter((f) => f.endsWith(".json") && (!only || f === `${only}.json`));
  if (!files.length) throw new Error(`No script ${only ? `characters/videos/${only}.json` : "in characters/videos"}`);
  for (const f of files) await buildVideo(cast, JSON.parse(readFileSync(join(dir, f), "utf8")) as Script);
  if (charsSpent) console.log(`ElevenLabs: ${charsSpent} new characters this run (≈ $${((charsSpent / 1000) * 0.08).toFixed(3)} at API rates)`);
  else console.log("ElevenLabs: nothing new to speak (all lines cached)");
}

if (require.main === module) {
  main().catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  });
}
