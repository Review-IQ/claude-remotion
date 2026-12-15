import React from "react";
import {
  AbsoluteFill,
  Audio,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  type CalculateMetadataFunction,
} from "remotion";
import { Actor } from "./components/Actor";
import { Phone } from "./components/Phone";
import { Backdrop, Brand, Captions, EndCardView, GhostCrowd, Punch, SceneBackdrop, StepLabel, Title } from "./components/Stage";
import { CHAR_THEME } from "./theme";
import { camAt, stageAt } from "./timeline";
import type { CharacterManifest } from "./types";

/**
 * CharacterVideo: the Repaxio cast on one continuous stage, a phone with the real product flow, narration, the
 * sound kit and captions. A pure function of the manifest that scripts/characters/build.ts writes.
 */
export type CharacterVideoProps = { manifestSrc: string; portrait?: boolean; thumbnail?: boolean } & Partial<CharacterManifest>;

const Stage: React.FC<{ m: CharacterManifest; captions: boolean }> = ({ m, captions }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const s = stageAt(m.events, t, height > width);
  // Actors behind the phone first (the ones further from the centre), so a peeking R overlaps it naturally.
  const behind = s.actors.filter((a) => (s.scene ? !(s.phone && a.id === "r") : a.id !== "r" || !s.phone));
  const front = s.actors.filter((a) => !behind.includes(a));
  // The camera moves the world (the scene and the cast); the phone, text and captions stay put on the glass.
  const c = camAt(s.cam, t);
  const tx = Math.min(0, Math.max(width - width * c.zoom, width / 2 - c.x * width * c.zoom));
  const ty = Math.min(0, Math.max(height - height * c.zoom, height / 2 - c.y * height * c.zoom));
  // In a story, the world dims behind a phone close-up so the product reads.
  const dim = s.scene && s.phone ? interpolate(t - s.phone.onT, [0, 0.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * (s.phone.offT !== undefined ? interpolate(t - s.phone.offT, [0, 0.4], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1) : 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `translate(${tx}px, ${ty}px) scale(${c.zoom})`, transformOrigin: "0 0" }}>
        {s.scene ? <SceneBackdrop scene={s.scene} /> : <Backdrop />}
        {behind.map((a, i) => (m.cast[a.id] ? <Actor key={a.id} actor={a} member={m.cast[a.id]} phase={i * 0.41} /> : null))}
      </AbsoluteFill>
      {dim > 0 ? <AbsoluteFill style={{ background: `rgba(14,59,52,${0.45 * dim})` }} /> : null}
      {m.stage?.brand === false || s.scene || s.end ? null : <Brand />}
      <GhostCrowd ghosts={s.ghosts} member={m.cast.ghosted} layout={m.stage} />
      {s.title ? <Title title={s.title} /> : null}
      {s.end ? <EndCardView end={s.end} /> : null}
      {s.phone ? <Phone phone={s.phone} story={m.story} layout={m.stage} /> : null}
      {front.map((a, i) => (m.cast[a.id] ? <Actor key={a.id} actor={a} member={m.cast[a.id]} phase={0.2 + i * 0.41} /> : null))}
      {s.label ? <StepLabel label={s.label} /> : null}
      {s.punch ? <Punch punch={s.punch} top={m.stage?.punchTop} /> : null}
      {s.clip ? (
        <AbsoluteFill style={{ opacity: interpolate(t - s.clip.t, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }), zIndex: 50 }}>
          <Sequence from={Math.round(s.clip.t * fps)} layout="none">
            <OffthreadVideo src={staticFile(s.clip.src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </Sequence>
        </AbsoluteFill>
      ) : null}
      {captions && m.showCaptions ? <Captions cues={m.cues} /> : null}
    </AbsoluteFill>
  );
};

export const CharacterVideo: React.FC<CharacterVideoProps> = (props) => {
  const { fps } = useVideoConfig();
  if (!props.events) return <AbsoluteFill style={{ background: CHAR_THEME.paper }} />;
  const m = props as CharacterManifest;
  return (
    <AbsoluteFill style={{ background: CHAR_THEME.paper, fontFamily: CHAR_THEME.sans }}>
      <Stage m={m} captions={!props.thumbnail} />
      {m.audio.map((a, i) => (
        <Sequence key={i} from={Math.round(a.start * fps)} layout="none">
          <Audio src={staticFile(a.src)} volume={() => a.volume} />
        </Sequence>
      ))}
      {m.music ? (
        <Audio
          src={staticFile(m.music.src)}
          loop
          volume={(f) => {
            const t = f / fps;
            const fade = interpolate(t, [0, 0.4, m.durationInSeconds - 1.2, m.durationInSeconds], [0, 1, 1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            // Duck to 35% under speech, easing in and out over a quarter second.
            let duck = 1;
            for (const a of m.audio) {
              if (!a.voice || a.dur === undefined) continue;
              const d = interpolate(t, [a.start - 0.25, a.start, a.start + a.dur, a.start + a.dur + 0.35], [0, 1, 1, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              duck = Math.min(duck, 1 - 0.65 * d);
            }
            return m.music!.volume * fade * duck;
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

/** Loads the manifest the build step wrote (public/<manifestSrc>) and sizes the composition from it. */
export const calculateCharacterMetadata: CalculateMetadataFunction<CharacterVideoProps> = async ({ props }) => {
  const m: CharacterManifest = props.events ? (props as CharacterManifest) : await (await fetch(staticFile(props.manifestSrc))).json();
  const [width, height] = props.portrait ? [1080, 1920] : [m.width, m.height];
  return {
    props: { ...m, width, height, manifestSrc: props.manifestSrc, portrait: props.portrait, thumbnail: props.thumbnail },
    durationInFrames: Math.max(1, Math.round(m.durationInSeconds * m.fps)),
    fps: m.fps,
    width,
    height,
  };
};
