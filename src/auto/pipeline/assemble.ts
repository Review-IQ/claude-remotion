import {
  type Manifest,
  type ManifestInput,
  manifestSchema,
} from "../manifest";
import { resolveTheme } from "../theme";
import { toPublicRel } from "./paths";
import type { CaptionWord } from "../../components/Caption";
import type { Brief } from "./brief";
import type { ResolvedFootage } from "./footage";
import type { ScriptScene } from "./types";
import type { VoiceResult } from "./voiceover";

/** Normalize for matching: lowercase, strip punctuation. */
const normCaption = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/**
 * Rewrite caption DISPLAY text without touching the spoken audio: collapse a
 * run of consecutive spoken tokens into one display token (keeping the run's
 * combined timing). Lets a phonetic respelling read back as the real word.
 */
function applyCaptionFixups(
  words: CaptionWord[],
  fixups?: { match: string[]; replace: string }[],
): CaptionWord[] {
  if (!fixups?.length) return words;
  let result = words;
  for (const { match, replace } of fixups) {
    if (!match.length) continue;
    const m = match.map(normCaption);
    const out: CaptionWord[] = [];
    for (let i = 0; i < result.length; ) {
      let hit = i + m.length <= result.length;
      for (let j = 0; hit && j < m.length; j++) {
        if (normCaption(result[i + j].text) !== m[j]) hit = false;
      }
      if (hit) {
        out.push({
          text: replace,
          start: result[i].start,
          end: result[i + m.length - 1].end,
        });
        i += m.length;
      } else {
        out.push(result[i]);
        i++;
      }
    }
    result = out;
  }
  return result;
}

/**
 * Phase 4a — fold the script + voiceover + footage for every scene into one
 * render-ready, schema-validated Manifest. Scene durations lock to the
 * voiceover length so audio and visuals stay in sync.
 */

export interface AssembledScene {
  script: ScriptScene;
  voice?: VoiceResult;
  footage: ResolvedFootage;
}

/** Rough fallback duration when a scene has no voiceover (≈2.5 words/sec + tail). */
export const estimateDuration = (text: string): number => {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return words ? Math.max(2.5, words / 2.5 + 0.8) : 3.5;
};

export function assembleManifest(brief: Brief, scenes: AssembledScene[]): Manifest {
  const theme = resolveTheme(brief.themeId);

  const manifestScenes: ManifestInput["scenes"] = scenes.map(
    ({ script, voice, footage }) => {
      const visual: ManifestInput["scenes"][number]["visual"] =
        footage.kind === "slide"
          ? { kind: "slide" }
          : footage.kind === "image"
            ? {
                kind: "image",
                src: toPublicRel(footage.src as string),
                source: "upload",
                // Screenshots shouldn't be cropped — default to "contain".
                objectFit:
                  (script.visual.kind === "image" ? script.visual.objectFit : undefined) ??
                  "contain",
              }
            : {
                kind: "video",
                src: toPublicRel(footage.src as string),
                source: footage.source ?? "ai",
                prompt: footage.prompt,
                objectFit: footage.objectFit ?? "cover",
                // Uploaded screencasts: no Ken Burns zoom (keep the UI readable).
                ...(footage.source === "upload"
                  ? { zoomStart: 1, zoomEnd: 1 }
                  : {}),
              };

      const durationInSeconds =
        voice?.durationSec ?? estimateDuration(script.narration);

      const captionWords = voice
        ? applyCaptionFixups(voice.words, script.captionFixups)
        : undefined;

      return {
        id: script.id,
        visual,
        heading: script.heading,
        subheading: script.subheading,
        layout: script.layout,
        overlay: script.overlay,
        durationInSeconds: Math.max(1.5, Number(durationInSeconds.toFixed(2))),
        voiceover: voice?.audioRel,
        captionWords,
        // Captions are OFF by default (brief.captions=false) — the user adds
        // them at posting time. Only burn them in when explicitly enabled.
        showCaptions: brief.captions && Boolean(captionWords?.length),
        showLogo: script.showLogo ?? false,
      };
    },
  );

  const manifest: ManifestInput = {
    meta: { title: `${brief.product} — Promo`, preset: brief.preset },
    theme,
    brand: brief.brandAssets.logo
      ? {
          logo: {
            src: toPublicRel(brief.brandAssets.logo),
            position: "right",
            size: brief.brandAssets.logoSize ?? 140,
            showOnAllScenes: true,
          },
        }
      : {},
    music: brief.musicSrc
      ? {
          src: toPublicRel(brief.musicSrc),
          volume: 0.16,
          fadeInSeconds: 1,
          fadeOutSeconds: 2.5,
          loop: false,
        }
      : undefined,
    scenes: manifestScenes,
  };

  // Validate + apply defaults; throws with a clear message if anything is off.
  return manifestSchema.parse(manifest);
}
