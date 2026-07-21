import path from "path";
import { bundle } from "@remotion/bundler";
import { enableTailwind } from "@remotion/tailwind-v4";
import { renderMedia, selectComposition } from "@remotion/renderer";
import type { Manifest } from "../manifest";
import { optionalEnv } from "./env";

/**
 * Phase 4b — render a manifest to MP4 via the Node API. The manifest IS the
 * inputProps; AutoPromo's calculateMetadata derives duration/size from it.
 *
 * Note: remotion.config.ts does NOT apply to the Node API, so we re-apply the
 * Tailwind webpack override here.
 *
 * Concurrency defaults to 1: on this machine (Windows, local), OffthreadVideo's
 * frame extractor hangs at scene CUTS when ≥2 workers pull frames from two
 * different clips at once. Concurrency 1 renders one clip at a time and is
 * reliable. Cloud/Linux or Lambda can safely raise RENDER_CONCURRENCY for speed.
 */
export async function renderManifest(
  manifest: Manifest,
  outAbsPath: string,
): Promise<void> {
  const serveUrl = await bundle({
    entryPoint: path.join(process.cwd(), "src", "index.ts"),
    webpackOverride: enableTailwind,
  });

  const composition = await selectComposition({
    serveUrl,
    id: "AutoPromoSample", // generic data-driven composition; inputProps override defaults
    inputProps: manifest,
  });

  const concurrency = Number(optionalEnv("RENDER_CONCURRENCY") ?? "1");

  await renderMedia({
    composition,
    serveUrl,
    codec: "h264",
    outputLocation: outAbsPath,
    inputProps: manifest,
    concurrency: Number.isFinite(concurrency) && concurrency > 0 ? concurrency : 1,
    timeoutInMilliseconds: 120000,
  });
}
