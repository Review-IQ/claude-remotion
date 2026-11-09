import React from "react";
import { Composition, Folder } from "remotion";
import automations from "../../guides/automations.json";
import commerceConnect from "../../guides/commerce-connect.json";
import sellingInChat from "../../guides/selling-in-chat.json";
import { GuideVideo, calculateGuideMetadata } from "./GuideVideo";

/** The narration scripts (guides/*.json). Each video becomes a composition: guide-<guide>-<slug>. */
export const GUIDE_SCRIPTS = [automations, commerceConnect, sellingInChat] as { guide: string; videos: { slug: string }[] }[];

export const guideCompositionId = (guide: string, slug: string, portrait = false) =>
  `guide-${guide}-${slug}${portrait ? "-portrait" : ""}`;

/**
 * Landscape (1920×1080) videos, plus a 1080×1920 variant of each: the same manifest with the frame turned, so the
 * camera frames the same spots on a tall stage. Each needs `pnpm guides:build` to have written its manifest.
 */
export const GuideCompositions: React.FC = () => (
  <Folder name="Guides">
    {GUIDE_SCRIPTS.map((g) => (
      <Folder key={g.guide} name={g.guide}>
        {g.videos.flatMap((v) =>
          [false, true].map((portrait) => (
            <Composition
              key={`${v.slug}-${portrait}`}
              id={guideCompositionId(g.guide, v.slug, portrait)}
              component={GuideVideo}
              defaultProps={{ manifestSrc: `guides/${g.guide}/manifests/${v.slug}.json`, portrait }}
              calculateMetadata={calculateGuideMetadata}
              durationInFrames={60}
              fps={60}
              width={portrait ? 1080 : 1920}
              height={portrait ? 1920 : 1080}
            />
          )),
        )}
      </Folder>
    ))}
  </Folder>
);
