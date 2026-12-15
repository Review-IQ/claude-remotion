import React from "react";
import { Composition, Folder } from "remotion";
import howItWorksIn from "../../characters/videos/how-it-works-in.json";
import howItWorksUs from "../../characters/videos/how-it-works-us.json";
import rescueWeekIn from "../../characters/videos/rescue-week-in.json";
import rescueWeekUs from "../../characters/videos/rescue-week-us.json";
import storyIn from "../../characters/videos/story-in.json";
import storyUs from "../../characters/videos/story-us.json";
import { CharacterVideo, calculateCharacterMetadata } from "./CharacterVideo";

/**
 * The character video scripts (characters/videos/*.json). Add a new script's import here. Each becomes two
 * compositions: char-<slug> (1920×1080) and char-<slug>-portrait (1080×1920), both from the manifest that
 * `pnpm characters:build --video <slug>` writes.
 */
export const CHARACTER_SCRIPTS = [storyUs, storyIn, howItWorksUs, howItWorksIn, rescueWeekUs, rescueWeekIn] as { slug: string; formats?: string[] }[];

export const characterCompositionId = (slug: string, portrait = false) => `char-${slug}${portrait ? "-portrait" : ""}`;

export const CharacterCompositions: React.FC = () => (
  <Folder name="Characters">
    {CHARACTER_SCRIPTS.flatMap((v) =>
      [false, true].filter((p) => (v.formats ?? ["landscape", "portrait"]).includes(p ? "portrait" : "landscape")).map((portrait) => (
        <Composition
          key={`${v.slug}-${portrait}`}
          id={characterCompositionId(v.slug, portrait)}
          component={CharacterVideo}
          defaultProps={{ manifestSrc: `characters/manifests/${v.slug}.json`, portrait }}
          calculateMetadata={calculateCharacterMetadata}
          durationInFrames={60}
          fps={30}
          width={portrait ? 1080 : 1920}
          height={portrait ? 1920 : 1080}
        />
      )),
    )}
  </Folder>
);
