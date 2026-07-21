import { writeFile } from "fs/promises";
import type { CaptionWord } from "../../components/Caption";
import { requireEnv } from "./env";
import { ensureParentDir, publicAbs } from "./paths";
import { probeDurationSec } from "./ffmpeg";

/**
 * Phase 1 — ElevenLabs Text-to-Speech WITH timestamps.
 *
 * One call returns the audio AND character-level timing, so a single request
 * gives us the voiceover clip, the exact scene duration, and word-synced
 * captions. See context/auto-pipeline-apis.md for the verified contract.
 */

type Alignment = {
  characters: string[];
  character_start_times_seconds: number[];
  character_end_times_seconds: number[];
};
type TtsResponse = {
  audio_base64: string;
  alignment: Alignment | null;
  normalized_alignment: Alignment | null;
};

export interface VoiceResult {
  /** Public-relative path to the mp3 (for staticFile / manifest). */
  audioRel: string;
  /** Word-level caption timings (seconds, relative to clip start). */
  words: CaptionWord[];
  /** Clip length in seconds (true media duration). */
  durationSec: number;
}

const ELEVEN_BASE = "https://api.elevenlabs.io";

/**
 * Group ElevenLabs' parallel per-character arrays into words by splitting on
 * whitespace. `alignment` matches the original input text verbatim (best for
 * captions); `normalized_alignment` matches the spoken/normalized text.
 */
export function buildWords(a: Alignment): CaptionWord[] {
  const {
    characters,
    character_start_times_seconds: starts,
    character_end_times_seconds: ends,
  } = a;
  const words: CaptionWord[] = [];
  let cur = "";
  let startIdx = -1;
  const flush = (endIdx: number) => {
    if (cur.length && startIdx !== -1 && endIdx >= startIdx) {
      words.push({ text: cur, start: starts[startIdx], end: ends[endIdx] });
    }
    cur = "";
    startIdx = -1;
  };
  for (let i = 0; i < characters.length; i++) {
    if (/\s/.test(characters[i])) {
      flush(i - 1);
    } else {
      if (startIdx === -1) startIdx = i;
      cur += characters[i];
    }
  }
  flush(characters.length - 1);
  return words;
}

export interface GenerateVoiceOptions {
  voiceId: string;
  text: string;
  /** Public-relative output path, e.g. "audio/<slug>/scene-1.mp3". */
  outRelPath: string;
  modelId?: string;
}

export async function generateVoice(opts: GenerateVoiceOptions): Promise<VoiceResult> {
  const apiKey = requireEnv("ELEVENLABS_API_KEY");
  const { voiceId, text, outRelPath, modelId = "eleven_multilingual_v2" } = opts;

  const res = await fetchWithRetry(
    `${ELEVEN_BASE}/v1/text-to-speech/${voiceId}/with-timestamps?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: {
        "xi-api-key": apiKey, // raw key, NOT "Bearer"
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text,
        model_id: modelId,
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
          style: 0,
          use_speaker_boost: true,
          speed: 1,
        },
      }),
    },
  );

  const data = (await res.json()) as TtsResponse;
  const audio = Buffer.from(data.audio_base64, "base64");
  const abs = publicAbs(outRelPath);
  ensureParentDir(abs);
  await writeFile(abs, audio);

  const align = data.alignment ?? data.normalized_alignment;
  const words = align ? buildWords(align) : [];

  // Prefer true media length (covers trailing silence the last word misses);
  // fall back to the last word's end + a small tail if ffprobe is unavailable.
  const lastWordEnd = words.length ? words[words.length - 1].end : 0;
  let durationSec = lastWordEnd + 0.5;
  try {
    durationSec = Math.max(await probeDurationSec(abs), lastWordEnd);
  } catch {
    // keep the word-timing-based estimate
  }
  return { audioRel: outRelPath, words, durationSec };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Retry only on 429 (concurrency limit) with exponential backoff. */
async function fetchWithRetry(
  url: string,
  init: RequestInit,
  attempts = 4,
): Promise<Response> {
  let lastErr: unknown;
  for (let i = 0; i < attempts; i++) {
    const res = await fetch(url, init);
    if (res.ok) return res;
    if (res.status === 429) {
      lastErr = new Error(`ElevenLabs 429 too_many_concurrent_requests (attempt ${i + 1})`);
      await sleep(2000 * 2 ** i);
      continue;
    }
    throw new Error(`ElevenLabs ${res.status}: ${await res.text()}`);
  }
  throw lastErr ?? new Error("ElevenLabs request failed");
}
