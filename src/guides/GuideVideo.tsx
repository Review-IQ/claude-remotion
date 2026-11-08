import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useVideoConfig, type CalculateMetadataFunction } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { Backdrop } from "./components/Backdrop";
import { Captions } from "./components/Captions";
import { OutroCard, TitleCard } from "./components/Cards";
import { ScreenView } from "./components/ScreenView";
import { GUIDE_THEME } from "./theme";
import { guideDurationInFrames, type GuideManifest, type GuideScene } from "./types";

/**
 * GuideVideo: a narrated tutorial built from real app screens. A pure function of its manifest (see types.ts and
 * scripts/guides/build.ts): a title card, screens with a camera that pans and zooms to what the narration is about
 * and numbered highlights timed to the words, burned-in captions, and a closing card.
 */
/** `thumbnail` hides the captions (for the still rendered as the video's thumbnail). */
export type GuideVideoProps = { manifestSrc: string; portrait?: boolean; thumbnail?: boolean } & Partial<GuideManifest>;

const SceneBody: React.FC<{ manifest: GuideManifest; scene: GuideScene; captions: boolean }> = ({ manifest, scene, captions }) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Backdrop />
      {scene.kind === "title" ? <TitleCard manifest={manifest} scene={scene} /> : null}
      {scene.kind === "screen" ? <ScreenView scene={scene} /> : null}
      {scene.kind === "outro" ? <OutroCard manifest={manifest} scene={scene} /> : null}
      {captions ? <Captions cues={scene.cues} /> : null}
      {scene.audio ? (
        <Sequence from={Math.round(scene.audio.start * fps)} layout="none">
          <Audio src={staticFile(scene.audio.src)} />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};

/** Soft music under one card, faded in and out. */
const CardMusic: React.FC<{ src: string; volume: number; frames: number }> = ({ src, volume, frames }) => {
  const { fps } = useVideoConfig();
  const f = Math.round(0.5 * fps);
  return (
    <Audio
      src={staticFile(src)}
      volume={(i) => volume * interpolate(i, [0, f, frames - f * 2, frames], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
    />
  );
};

export const GuideVideo: React.FC<GuideVideoProps> = (props) => {
  if (!props.scenes) return <AbsoluteFill style={{ background: GUIDE_THEME.bg }} />;
  const m = props as GuideManifest;
  const frames = m.scenes.map((s) => Math.round(s.durationInSeconds * m.fps));
  // Where each scene starts once crossfades overlap them.
  const starts = frames.map((_, i) => frames.slice(0, i).reduce((a, b) => a + b, 0) - i * m.transitionFrames);
  return (
    <AbsoluteFill style={{ background: GUIDE_THEME.bg, fontFamily: GUIDE_THEME.font }}>
      <TransitionSeries>
        {m.scenes.map((scene, i) => (
          <React.Fragment key={i}>
            {i > 0 ? <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: m.transitionFrames })} /> : null}
            <TransitionSeries.Sequence durationInFrames={frames[i]}>
              <SceneBody manifest={m} scene={scene} captions={!props.thumbnail} />
            </TransitionSeries.Sequence>
          </React.Fragment>
        ))}
      </TransitionSeries>
      {m.music
        ? m.scenes.map((scene, i) =>
            scene.kind === "screen" ? null : (
              <Sequence key={`music-${i}`} from={starts[i]} durationInFrames={frames[i]} layout="none">
                <CardMusic src={m.music!.src} volume={m.music!.volume} frames={frames[i]} />
              </Sequence>
            ),
          )
        : null}
    </AbsoluteFill>
  );
};

/** Loads the manifest the build step wrote (public/<manifestSrc>) and sizes the composition from it. */
export const calculateGuideMetadata: CalculateMetadataFunction<GuideVideoProps> = async ({ props }) => {
  const m: GuideManifest = props.scenes ? (props as GuideManifest) : await (await fetch(staticFile(props.manifestSrc))).json();
  // The portrait variant is the same manifest on a turned frame.
  const [width, height] = props.portrait ? [Math.min(m.width, m.height), Math.max(m.width, m.height)] : [m.width, m.height];
  return {
    props: { ...m, width, height, manifestSrc: props.manifestSrc, portrait: props.portrait, thumbnail: props.thumbnail },
    durationInFrames: guideDurationInFrames(m),
    fps: m.fps,
    width,
    height,
  };
};
