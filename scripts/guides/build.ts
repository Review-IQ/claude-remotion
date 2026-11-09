/**
 * Guide videos, step 2 of 3: narration → audio → manifest.
 *
 * Reads the narration scripts in guides/<guide>.json and the captured screens in public/guides/<guide>/screens
 * (step 1, tools/guide-capture), then for every scene:
 *   - speaks the narration with ElevenLabs (Rachel, text-to-speech with timestamps), cached by a hash of the text and
 *     voice settings in public/guides/<guide>/audio, so a scene is only ever paid for once and re-renders cost nothing;
 *   - turns the {markers} in the text into beats: when that word is spoken, the camera moves to the named spot and a
 *     numbered highlight appears;
 *   - builds the caption lines from the word timings ("Reppaxio" is spoken, "Repaxio" is shown).
 * It writes public/guides/<guide>/manifests/<slug>.json (what GuideVideo renders) and out/guides/<guide>/<slug>.srt.
 *
 *   pnpm guides:build                          every video of every guide
 *   pnpm guides:build --guide automations --only 02-first-automation
 *   pnpm guides:build --dry-run                no ElevenLabs calls: estimated timings, silent (to check layout)
 *
 * Marker syntax inside "say": {targets mods}
 *   targets  2        the guide's numbered pointer 2 on that screen (recorded at capture)
 *            name     a region from the scene's (or the screen's) "regions"
 *            2+name   one box around both
 *            2 name   two boxes
 *            full     the whole screen, no box
 *   mods     click    a cursor glides there and clicks     nobox   camera only, no box
 *            wide     zoom out more                       close   zoom in more
 *            in:name  frame `name` while boxing the targets
 */
import { createHash } from "crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { dirname, join, resolve } from "path";
import { loadEnv, requireEnv } from "../../src/auto/pipeline/env";
import { probeDurationSec } from "../../src/auto/pipeline/ffmpeg";
import { buildWords } from "../../src/auto/pipeline/voiceover";
import type { Beat, Cue, GuideManifest, GuideScene, Rect, Word } from "../../src/guides/types";

const ROOT = resolve(__dirname, "..", "..");
const PUBLIC = join(ROOT, "public");

// Locked voice conventions (see .claude/skills/repaxio-video-studio/reference/06-brand-and-pipeline.md).
const VOICE_ID = "21m00Tcm4TlvDq8ikWAM"; // ElevenLabs "Rachel"
const MODEL_ID = "eleven_multilingual_v2";
const VOICE_SETTINGS = { stability: 0.5, similarity_boost: 0.75, style: 0, use_speaker_boost: true, speed: 1 };
const FPS = 60;
const TRANSITION_FRAMES = 18;
const DEFAULT_ZOOM = 2.1;

// ---- script types ------------------------------------------------------------------------------------------------

type RegionSpec =
  | [number, number, number, number]
  | { t: string | string[]; card?: boolean; nth?: number; grow?: number | [number, number, number, number]; x?: [number, number] };

type ScriptScene = {
  title?: boolean;
  outro?: boolean;
  screen?: string;
  label?: string;
  say: string;
  start?: string;
  regions?: Record<string, RegionSpec>;
  heading?: string;
  next?: string;
  backdrop?: string;
};

type ScriptVideo = { slug: string; title: string; subtitle?: string; scenes: ScriptScene[] };

type GuideScript = {
  guide: string;
  feature: string;
  footnote: string;
  /** Spoken spelling → shown spelling, applied to caption words. */
  captionFixups: [string, string][];
  /** Screens shown in a phone frame. */
  phoneScreens?: string[];
  /** Regions shared by every scene that shows that screen. */
  regions?: Record<string, Record<string, RegionSpec>>;
  videos: ScriptVideo[];
};

type ScreenJson = {
  image: string;
  width: number;
  height: number;
  css: { width: number; height: number };
  marks: { n: number; box: Rect | null; badge: Rect | null }[];
  texts: { t: string; tag: string; b: [number, number, number, number]; c: [number, number, number, number] | null }[];
};

type Alignment = { characters: string[]; character_start_times_seconds: number[]; character_end_times_seconds: number[] };
type Voice = { audio: string; duration: number; alignment: Alignment | null; chars: number };

// ---- args --------------------------------------------------------------------------------------------------------

const argv = process.argv.slice(2);
const flag = (name: string) => argv.includes(name);
const opt = (name: string) => {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] : undefined;
};
const DRY = flag("--dry-run");
const onlyGuide = opt("--guide");
const onlySlugs = opt("--only")?.split(",");

// ---- helpers -----------------------------------------------------------------------------------------------------

const rect = (b: [number, number, number, number]): Rect => ({ x: b[0], y: b[1], width: b[2], height: b[3] });
const union = (rs: Rect[]): Rect => {
  const x = Math.min(...rs.map((r) => r.x));
  const y = Math.min(...rs.map((r) => r.y));
  return { x, y, width: Math.max(...rs.map((r) => r.x + r.width)) - x, height: Math.max(...rs.map((r) => r.y + r.height)) - y };
};
const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
const round = (n: number, d = 3) => Number(n.toFixed(d));

function loadScreen(guide: string, name: string): ScreenJson {
  const p = join(PUBLIC, "guides", guide, "screens", `${name}.json`);
  if (!existsSync(p)) throw new Error(`Screen "${name}" isn't captured (${p}). Run tools/guide-capture first.`);
  return JSON.parse(readFileSync(p, "utf8"));
}

function resolveRegion(where: string, screen: ScreenJson, spec: RegionSpec): Rect {
  if (Array.isArray(spec)) return rect(spec);
  const qs = Array.isArray(spec.t) ? spec.t : [spec.t];
  const rs = qs.map((q) => {
    const exact = screen.texts.filter((e) => norm(e.t) === norm(q));
    const loose = screen.texts.filter((e) => norm(e.t).includes(norm(q)));
    const pick = (exact.length ? exact : loose)[spec.nth ?? 0];
    if (!pick) throw new Error(`${where}: no text "${q}" on screen ${screen.image}`);
    return rect(spec.card && pick.c ? pick.c : pick.b);
  });
  let r = union(rs);
  if (spec.x) r = { ...r, x: spec.x[0], width: spec.x[1] - spec.x[0] };
  if (spec.grow !== undefined) {
    const [l, t, rt, b] = typeof spec.grow === "number" ? [spec.grow, spec.grow, spec.grow, spec.grow] : spec.grow;
    r = { x: r.x - l, y: r.y - t, width: r.width + l + rt, height: r.height + t + b };
  }
  return r;
}

function markRect(where: string, screen: ScreenJson, n: number): Rect {
  const m = screen.marks.find((k) => k.n === n);
  if (!m) throw new Error(`${where}: screen ${screen.image} has no pointer ${n} (it has ${screen.marks.map((k) => k.n).join(", ")})`);
  if (m.box) return m.box;
  const b = m.badge!;
  return { x: b.x - 4, y: b.y - 4, width: b.width + 8, height: b.height + 8 };
}

/** Splits narration into the text to speak and its markers (at character offsets of that text). */
function parseSay(say: string) {
  const markers: { pos: number; body: string }[] = [];
  let text = "";
  const re = /\s*\{([^}]*)\}\s*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(say))) {
    text += say.slice(last, m.index);
    // Keep one space where the marker sat between words.
    const before = text.length > 0 && !/\s$/.test(text);
    const after = m.index + m[0].length < say.length;
    if (before && after) text += " ";
    markers.push({ pos: text.length, body: m[1].trim() });
    last = m.index + m[0].length;
  }
  text += say.slice(last);
  return { text: text.replace(/\s+/g, " ").trim(), markers };
}

// ---- ElevenLabs (cached) -----------------------------------------------------------------------------------------

let charsSpent = 0;

async function speak(guide: string, text: string): Promise<Voice | null> {
  const key = createHash("sha1").update(JSON.stringify([VOICE_ID, MODEL_ID, VOICE_SETTINGS, text])).digest("hex").slice(0, 16);
  const rel = `guides/${guide}/audio/${key}.mp3`;
  const abs = join(PUBLIC, rel);
  const meta = abs.replace(/\.mp3$/, ".json");
  if (existsSync(abs) && existsSync(meta)) {
    const j = JSON.parse(readFileSync(meta, "utf8"));
    return { audio: rel, duration: j.duration, alignment: j.alignment, chars: 0 };
  }
  if (DRY) return null;
  const apiKey = requireEnv("ELEVENLABS_API_KEY"); // never printed
  let res: Response | null = null;
  for (let attempt = 0; attempt < 4; attempt++) {
    res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}/with-timestamps?output_format=mp3_44100_128`, {
      method: "POST",
      headers: { "xi-api-key": apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({ text, model_id: MODEL_ID, voice_settings: VOICE_SETTINGS }),
    });
    if (res.status !== 429) break;
    await new Promise((r) => setTimeout(r, 2000 * 2 ** attempt));
  }
  if (!res || !res.ok) throw new Error(`ElevenLabs ${res?.status}: ${(await res?.text())?.slice(0, 300)}`);
  const data = (await res.json()) as { audio_base64: string; alignment: Alignment | null; normalized_alignment: Alignment | null };
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, Buffer.from(data.audio_base64, "base64"));
  const alignment = data.alignment ?? data.normalized_alignment;
  const lastEnd = alignment ? alignment.character_end_times_seconds[alignment.character_end_times_seconds.length - 1] : 0;
  let duration = lastEnd + 0.3;
  try {
    duration = Math.max(await probeDurationSec(abs), lastEnd);
  } catch {
    // keep the estimate
  }
  writeFileSync(meta, JSON.stringify({ text, voice: VOICE_ID, model: MODEL_ID, duration, alignment }));
  charsSpent += text.length;
  console.log(`   ♪ spoke ${text.length} chars (${duration.toFixed(1)}s)`);
  return { audio: rel, duration, alignment, chars: text.length };
}

/** When the character at `pos` of the spoken text is said (seconds into the clip). */
function timeAt(voice: Voice | null, text: string, pos: number, estDuration: number): number {
  let p = pos;
  while (p < text.length && /\s/.test(text[p])) p++;
  const a = voice?.alignment;
  if (a && a.characters.length === text.length) return a.character_start_times_seconds[Math.min(p, text.length - 1)] ?? 0;
  if (a && a.characters.length) {
    const i = Math.min(a.characters.length - 1, Math.round((p / text.length) * a.characters.length));
    return a.character_start_times_seconds[i];
  }
  return (p / Math.max(1, text.length)) * estDuration;
}

function estimateWords(text: string, duration: number): Word[] {
  const parts = text.split(" ");
  let pos = 0;
  return parts.map((w) => {
    const start = (pos / text.length) * duration;
    pos += w.length + 1;
    return { text: w, start, end: Math.min(duration, (pos / text.length) * duration) };
  });
}

function fixWord(w: string, fixups: [string, string][]) {
  return fixups.reduce((s, [from, to]) => s.split(from).join(to), w);
}

/** Caption lines: break at sentence ends, and at commas or ~64 characters in longer sentences. */
function buildCues(words: Word[], offset: number): Cue[] {
  const groups: Word[][] = [];
  let cur: Word[] = [];
  const len = (ws: Word[]) => ws.reduce((n, w) => n + w.text.length + 1, 0);
  for (const w of words) {
    if (cur.length && len(cur) + w.text.length > 64) {
      groups.push(cur);
      cur = [];
    }
    cur.push(w);
    const endSentence = /[.!?]["”’)]?$/.test(w.text);
    const endClause = /[,;:—]$/.test(w.text) && len(cur) > 38;
    if (endSentence || endClause) {
      groups.push(cur);
      cur = [];
    }
  }
  if (cur.length) groups.push(cur);
  return groups.map((g, i) => {
    const next = groups[i + 1];
    const end = next ? Math.min(g[g.length - 1].end + 0.45, next[0].start) : g[g.length - 1].end + 0.6;
    return { text: g.map((w) => w.text).join(" "), start: round(offset + g[0].start - 0.08), end: round(offset + end) };
  });
}

function srtTime(sec: number) {
  const ms = Math.max(0, Math.round(sec * 1000));
  const p = (n: number, l = 2) => String(n).padStart(l, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor((ms % 3600000) / 60000))}:${p(Math.floor((ms % 60000) / 1000))},${p(ms % 1000, 3)}`;
}

// ---- build one video ---------------------------------------------------------------------------------------------

async function buildVideo(g: GuideScript, v: ScriptVideo, index: number): Promise<GuideManifest> {
  const scenes: GuideScene[] = [];
  const firstScreen = v.scenes.find((s) => s.screen)?.screen;
  for (const [si, s] of v.scenes.entries()) {
    const where = `${g.guide}/${v.slug} scene ${si + 1}`;
    const { text, markers } = parseSay(s.say);
    if (/[{}]/.test(text)) throw new Error(`${where}: unbalanced braces in "say"`);
    const voice = await speak(g.guide, text);
    const est = text.length / 14.5;
    const dur = voice?.duration ?? est;
    const raw = voice?.alignment ? buildWords(voice.alignment) : estimateWords(text, dur);
    const words = raw.map((w) => ({ text: fixWord(w.text, g.captionFixups), start: round(w.start), end: round(w.end) }));

    const lead = s.title ? 0.7 : 0.5;
    const tail = s.outro ? 1.8 : s.title ? 0.9 : 0.75;
    const minDur = s.title ? 4.5 : s.outro ? 6 : 3;
    const durationInSeconds = round(Math.max(minDur, lead + dur + tail), 2);
    const shifted = words.map((w) => ({ ...w, start: round(w.start + lead), end: round(w.end + lead) }));
    const base = {
      durationInSeconds,
      audio: voice ? { src: voice.audio, start: lead } : undefined,
      words: shifted,
      cues: buildCues(words, lead),
    };

    if (s.title) {
      scenes.push({ kind: "title", ...base, backdrop: `guides/${g.guide}/screens/${s.backdrop ?? firstScreen}.png` });
      continue;
    }
    if (s.outro) {
      scenes.push({ kind: "outro", ...base, heading: s.heading ?? "That's it.", next: s.next });
      continue;
    }
    if (!s.screen) throw new Error(`${where}: needs "title", "outro" or "screen"`);

    const screen = loadScreen(g.guide, s.screen);
    const regions = { ...(g.regions?.[s.screen] ?? {}), ...(s.regions ?? {}) };
    // Regions never reach past the screen's edges (a card can run on below a cropped picture).
    const clip = (r: Rect): Rect => {
      const x = Math.max(0, r.x);
      const y = Math.max(0, r.y);
      return { x, y, width: Math.min(screen.css.width, r.x + r.width) - x, height: Math.min(screen.css.height, r.y + r.height) - y };
    };
    const target = (name: string): Rect => {
      if (/^\d+$/.test(name)) return clip(markRect(where, screen, Number(name)));
      const spec = regions[name];
      if (!spec) throw new Error(`${where}: no region "${name}" (define it in the scene's or the guide's "regions")`);
      return clip(resolveRegion(`${where} region "${name}"`, screen, spec));
    };
    const numbers = new Map<string, number>();
    const beats: Beat[] = markers.map(({ pos, body }) => {
      const words = body.split(/\s+/).filter(Boolean);
      const mods = new Set(words.filter((w) => /^(click|nobox|wide|close)$/.test(w)));
      const inName = words.find((w) => w.startsWith("in:"))?.slice(3);
      const targets = words.filter((w) => !mods.has(w) && !w.startsWith("in:"));
      const at = round(lead + timeAt(voice, text, pos, dur));
      const maxZoom = mods.has("wide") ? 1.45 : mods.has("close") ? 2.8 : DEFAULT_ZOOM;
      if (targets.length === 1 && targets[0] === "full") return { at, focus: null, maxZoom, boxes: [] };
      const boxes = targets.map((tg) => {
        const r = union(tg.split("+").map(target));
        if (!numbers.has(tg)) numbers.set(tg, numbers.size + 1);
        return { rect: r, n: numbers.get(tg)! };
      });
      const focus = inName ? target(inName) : union(boxes.map((b) => b.rect));
      // The cursor tip lands a little right of and below the centre, so the arrow doesn't sit on the label.
      const r0 = boxes[0].rect;
      const click = mods.has("click") ? { x: r0.x + Math.min(r0.width * 0.62, r0.width / 2 + 40), y: r0.y + Math.min(r0.height * 0.68, r0.height / 2 + 14) } : undefined;
      return { at, focus, maxZoom, boxes: mods.has("nobox") ? [] : boxes, click };
    });
    // A highlight needs a moment on screen before the camera leaves for the next one.
    for (let i = 1; i < beats.length; i++) {
      const gap = beats[i].at - beats[i - 1].at;
      if (gap < 1.3) console.log(`   ! ${where}: markers ${i} and ${i + 1} are ${gap.toFixed(2)}s apart ("${markers[i - 1].body}" → "${markers[i].body}")`);
    }
    // Box numbers count only the boxes actually shown.
    let n = 0;
    const renum = new Map<number, number>();
    for (const b of beats) for (const bx of b.boxes) if (!renum.has(bx.n)) renum.set(bx.n, ++n);
    for (const b of beats) for (const bx of b.boxes) bx.n = renum.get(bx.n)!;

    scenes.push({
      kind: "screen",
      ...base,
      label: s.label,
      screen: {
        src: `guides/${g.guide}/screens/${s.screen}.png`,
        css: screen.css,
        px: { width: screen.width, height: screen.height },
        phone: g.phoneScreens?.includes(s.screen) || undefined,
      },
      start: s.start ? target(s.start) : null,
      beats,
    });
  }

  const total = g.videos.length;
  return {
    id: `guide-${g.guide}-${v.slug}`,
    guide: g.guide,
    slug: v.slug,
    feature: g.feature,
    kicker: index === 0 ? "Overview" : `Video ${index + 1} of ${total}`,
    title: v.title,
    subtitle: v.subtitle,
    footnote: g.footnote,
    fps: FPS,
    width: 1920,
    height: 1080,
    transitionFrames: TRANSITION_FRAMES,
    music: { src: "audio/sample-music.mp3", volume: 0.1 },
    scenes,
  };
}

function writeSrt(m: GuideManifest, file: string) {
  let offset = 0;
  const cues: Cue[] = [];
  for (const s of m.scenes) {
    for (const c of s.cues) cues.push({ text: c.text, start: offset + c.start, end: offset + c.end });
    offset += Math.round(s.durationInSeconds * m.fps) / m.fps - m.transitionFrames / m.fps;
  }
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, cues.map((c, i) => `${i + 1}\n${srtTime(c.start)} --> ${srtTime(c.end)}\n${c.text}`).join("\n\n") + "\n");
}

async function main() {
  loadEnv();
  const guides = ["automations", "commerce-connect", "selling-in-chat"].filter((g) => !onlyGuide || g === onlyGuide);
  for (const name of guides) {
    const g: GuideScript = JSON.parse(readFileSync(join(ROOT, "guides", `${name}.json`), "utf8"));
    for (const [i, v] of g.videos.entries()) {
      if (onlySlugs && !onlySlugs.includes(v.slug)) continue;
      console.log(`${name}/${v.slug}`);
      const m = await buildVideo(g, v, i);
      const file = join(PUBLIC, "guides", name, "manifests", `${v.slug}.json`);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, JSON.stringify(m, null, 1));
      writeSrt(m, join(ROOT, "out", "guides", name, `${v.slug}.srt`));
      const secs = m.scenes.reduce((a, s) => a + s.durationInSeconds, 0) - ((m.scenes.length - 1) * m.transitionFrames) / m.fps;
      console.log(`   → ${secs.toFixed(1)}s, ${m.scenes.length} scenes${DRY ? " (dry run: estimated, silent)" : ""}`);
    }
  }
  console.log(`\nElevenLabs characters spoken this run: ${charsSpent}`);
  if (charsSpent) {
    const ledger = join(PUBLIC, "guides", "tts-ledger.json");
    const prev = existsSync(ledger) ? JSON.parse(readFileSync(ledger, "utf8")) : { characters: 0, runs: [] };
    prev.characters += charsSpent;
    prev.runs.push({ at: new Date().toISOString(), characters: charsSpent });
    writeFileSync(ledger, JSON.stringify(prev, null, 1));
  }
}

main().catch((e) => {
  console.error(String(e?.message ?? e));
  process.exit(1);
});
