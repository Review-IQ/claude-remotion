/**
 * Character videos: the sound kit from the Character Bible, synthesised here so it costs nothing and never drifts.
 *
 *   pnpm characters:sfx            writes the missing files in public/characters/sfx/
 *   pnpm characters:sfx --force    rewrites them (the bible locks the kit once it's approved: don't, after that)
 *
 *   chime    the Reply Chime: three quick rising notes and a soft pop. Every time a reply goes out.
 *   wobble   the Ghost Wobble: the chime backwards, low and wobbly. Every time Ghosted appears.
 *   deflate  a balloon squeak running out of air. Every time Ghosted loses.
 *   swish    the Star Swish: a review being posted.
 *   pop      something popping onto the stage.
 *   tap      a thumb on glass (the owner presses Reply).
 */
import { existsSync, mkdirSync, writeFileSync } from "fs";
import { join, resolve } from "path";

const RATE = 44100;
const OUT = resolve(__dirname, "..", "..", "public", "characters", "sfx");
const force = process.argv.includes("--force");

type Buf = Float32Array;
const buf = (sec: number): Buf => new Float32Array(Math.ceil(sec * RATE));
const TAU = Math.PI * 2;

/** A soft bell note: a sine with a little octave and an inharmonic shimmer, quick attack, exponential decay. */
function bell(out: Buf, at: number, freq: number, gain: number, decay = 0.28, vibrato = 0) {
  const start = Math.floor(at * RATE);
  let phase = 0;
  for (let i = 0; start + i < out.length; i++) {
    const t = i / RATE;
    const env = Math.min(1, t / 0.004) * Math.exp(-t / decay);
    if (env < 1e-4 && t > 0.05) break;
    const f = freq * (1 + vibrato * Math.sin(TAU * 7 * t));
    phase += (TAU * f) / RATE;
    out[start + i] += gain * env * (Math.sin(phase) + 0.28 * Math.sin(2 * phase) + 0.08 * Math.sin(2.76 * phase));
  }
}

/** A pitch sweep (the pop, the squeak). */
function sweep(out: Buf, at: number, dur: number, f0: number, f1: number, gain: number, opts: { wobble?: number; harmonics?: number } = {}) {
  const start = Math.floor(at * RATE);
  const n = Math.floor(dur * RATE);
  let phase = 0;
  for (let i = 0; i < n && start + i < out.length; i++) {
    const p = i / n;
    const t = i / RATE;
    const f = (f0 * Math.pow(f1 / f0, p)) * (1 + (opts.wobble ?? 0) * Math.sin(TAU * 17 * t));
    phase += (TAU * f) / RATE;
    let s = Math.sin(phase);
    for (let h = 2; h <= (opts.harmonics ?? 1); h++) s += Math.sin(h * phase) / (h * 1.6);
    const env = Math.min(1, t / 0.006) * Math.pow(1 - p, 1.4);
    out[start + i] += gain * env * s;
  }
}

/** Filtered noise with a moving cutoff (air, a swish, a click). */
function noise(out: Buf, at: number, dur: number, gain: number, cut0: number, cut1: number, seed = 1) {
  const start = Math.floor(at * RATE);
  const n = Math.floor(dur * RATE);
  let x = seed;
  let lp = 0;
  for (let i = 0; i < n && start + i < out.length; i++) {
    x = (x * 1103515245 + 12345) & 0x7fffffff;
    const w = (x / 0x7fffffff) * 2 - 1;
    const p = i / n;
    const cut = cut0 + (cut1 - cut0) * p;
    const a = 1 - Math.exp((-TAU * cut) / RATE);
    lp += a * (w - lp);
    const env = Math.sin(Math.PI * p);
    out[start + i] += gain * env * lp;
  }
}

function wav(samples: Buf): Buffer {
  let peak = 0;
  for (const s of samples) peak = Math.max(peak, Math.abs(s));
  const norm = peak > 0 ? 0.8 / peak : 1;
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((s, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s * norm)) * 32767), i * 2));
  const h = Buffer.alloc(44);
  h.write("RIFF", 0);
  h.writeUInt32LE(36 + data.length, 4);
  h.write("WAVE", 8);
  h.write("fmt ", 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(RATE, 24);
  h.writeUInt32LE(RATE * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write("data", 36);
  h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}

const KIT: Record<string, () => Buf> = {
  chime: () => {
    const b = buf(0.95);
    // E6, G#6, B6: bright, major, rising. Then the soft pop of a ghost going away.
    bell(b, 0.0, 1318.5, 0.55);
    bell(b, 0.085, 1661.2, 0.55);
    bell(b, 0.17, 1975.5, 0.7, 0.4);
    sweep(b, 0.33, 0.05, 520, 140, 0.5);
    noise(b, 0.33, 0.03, 0.25, 3000, 800, 7);
    return b;
  },
  wobble: () => {
    const b = buf(1.2);
    // The chime backwards, an octave down, wobbling.
    bell(b, 0.0, 987.8, 0.5, 0.35, 0.035);
    bell(b, 0.16, 830.6, 0.5, 0.35, 0.035);
    bell(b, 0.32, 659.3, 0.6, 0.55, 0.045);
    return b;
  },
  deflate: () => {
    const b = buf(1.3);
    sweep(b, 0, 1.15, 950, 210, 0.6, { wobble: 0.08, harmonics: 3 });
    noise(b, 0, 1.2, 0.18, 2500, 400, 3);
    return b;
  },
  swish: () => {
    const b = buf(0.4);
    noise(b, 0, 0.38, 1, 600, 5000, 11);
    return b;
  },
  pop: () => {
    const b = buf(0.18);
    sweep(b, 0, 0.07, 700, 180, 0.8);
    noise(b, 0, 0.02, 0.3, 4000, 1500, 5);
    return b;
  },
  tap: () => {
    const b = buf(0.12);
    noise(b, 0, 0.018, 0.6, 6000, 3000, 9);
    sweep(b, 0, 0.04, 2200, 1400, 0.35);
    return b;
  },
};

mkdirSync(OUT, { recursive: true });
for (const [name, make] of Object.entries(KIT)) {
  const file = join(OUT, `${name}.wav`);
  if (existsSync(file) && !force) {
    console.log(`= ${name}.wav (kept; locked)`);
    continue;
  }
  writeFileSync(file, wav(make()));
  console.log(`✓ ${name}.wav`);
}
