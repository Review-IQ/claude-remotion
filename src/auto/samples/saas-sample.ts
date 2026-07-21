import type { ManifestInput } from "../manifest";
import { resolveTheme } from "../theme";

/**
 * Hand-written sample manifest used to prove the data-driven core renders
 * end-to-end BEFORE any external APIs are wired up.
 *
 * It reuses assets already in public/ (the ev-*.mp4 clips stand in for what
 * Veo will generate, logo.png + sample-screenshot.png are "uploaded" brand
 * assets, sample-music.mp3 is the bed). Phases 1-3 replace these placeholders
 * with ElevenLabs voiceover, Pexels/Veo footage, and a generated script.
 *
 * The caption timings on the feature scene are illustrative placeholder values
 * (they won't perfectly match voiceover.mp3) — Phase 1 will derive real
 * word-level timings from ElevenLabs.
 */
export const saasSampleManifest: ManifestInput = {
  meta: {
    title: "Nimbus — Sample Promo",
    preset: "Landscape-1080p",
  },
  theme: resolveTheme("midnight"),
  brand: {
    logo: {
      src: "images/logo.png",
      position: "right",
      size: 96,
      showOnAllScenes: true,
    },
  },
  music: {
    src: "audio/sample-music.mp3",
    volume: 0.16,
    fadeInSeconds: 1,
    fadeOutSeconds: 2.5,
    // Looping requires Remotion to probe the bed's duration (headless-Chrome
    // duration load), which is fragile in render. Phase 1 will pre-probe the
    // duration with ffprobe and bake it in; for now the bed plays once.
    loop: false,
  },
  scenes: [
    {
      id: "intro",
      visual: { kind: "video", src: "footage/sample/ev-driving.mp4", source: "ai", zoomEnd: 1.08 },
      layout: "center",
      heading: "Meet Nimbus",
      subheading: "Analytics that runs itself.",
      durationInSeconds: 4,
    },
    {
      id: "problem",
      visual: { kind: "video", src: "footage/sample/ev-workshop.mp4", source: "ai" },
      layout: "lower-third",
      heading: "Drowning in dashboards?",
      subheading: "Your data is everywhere. Your answers aren't.",
      durationInSeconds: 4,
    },
    {
      id: "feature-insights",
      visual: { kind: "video", src: "footage/sample/ev-luxury.mp4", source: "ai" },
      layout: "left",
      heading: "Auto-insights",
      subheading: "Nimbus surfaces what changed, and why.",
      durationInSeconds: 5,
      voiceover: "audio/voiceover.mp3",
      voiceoverVolume: 1,
      captionWords: [
        { text: "Nimbus", start: 0.3, end: 0.9 },
        { text: "watches", start: 0.9, end: 1.4 },
        { text: "your", start: 1.4, end: 1.7 },
        { text: "metrics", start: 1.7, end: 2.3 },
        { text: "around", start: 2.3, end: 2.8 },
        { text: "the", start: 2.8, end: 3.0 },
        { text: "clock,", start: 3.0, end: 3.6 },
        { text: "automatically.", start: 3.7, end: 4.6 },
      ],
    },
    {
      id: "feature-alerts",
      visual: { kind: "video", src: "footage/sample/ev-sunset-drive.mp4", source: "ai" },
      layout: "left",
      heading: "Real-time alerts",
      subheading: "Know the moment something moves.",
      durationInSeconds: 5,
    },
    {
      id: "product",
      visual: {
        kind: "image",
        src: "images/sample-screenshot.png",
        source: "upload",
        objectFit: "cover",
        zoomEnd: 1.1,
      },
      layout: "lower-third",
      heading: "See it in action",
      subheading: "One workspace. Every signal.",
      durationInSeconds: 5,
    },
    {
      id: "cta",
      visual: { kind: "slide" },
      layout: "center",
      heading: "Start free today",
      subheading: "nimbus.app",
      durationInSeconds: 4,
    },
  ],
};
