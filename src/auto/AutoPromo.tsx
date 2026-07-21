import React, { useEffect } from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  OffthreadVideo,
  Series,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  type CalculateMetadataFunction,
} from "remotion";
import { preloadVideo } from "@remotion/preload";
import { Caption } from "../components/Caption";
import { Music } from "../components/Music";
import { secondsToFrames } from "../config";
import { VIDEO_PRESETS } from "../presets";
import type { Theme } from "./theme";
import {
  type ManifestInput,
  type Scene,
  type SceneVisual,
  type SceneOverlay,
  parseManifest,
  totalDurationInFrames,
} from "./manifest";

/**
 * AutoPromo renders an entire promo video from a single manifest object.
 *
 * It is intentionally a PURE function of its props: brief -> script ->
 * voiceover -> footage stages all just produce a manifest, and this component
 * turns any manifest into frames. That's what makes the project "software that
 * makes a video on its own" rather than per-video code generation.
 */

// --- Ken Burns helper -------------------------------------------------------

const useKenBurns = (zoomStart: number, zoomEnd: number): number => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const span = Math.max(durationInFrames, 1);
  if (span <= 1) return zoomStart;
  return interpolate(frame, [0, span], [zoomStart, zoomEnd], {
    easing: Easing.inOut(Easing.ease),
    extrapolateRight: "clamp",
  });
};

// --- Visual layer -----------------------------------------------------------

const SceneVisualLayer: React.FC<{ visual: SceneVisual; theme: Theme }> = ({
  visual,
  theme,
}) => {
  // Each branch is its own component so hooks (useKenBurns) are never called
  // conditionally — the parent just picks which to render.
  switch (visual.kind) {
    case "slide":
      return <SlideVisual theme={theme} />;
    case "image":
      return <ImageVisual visual={visual} theme={theme} />;
    case "video":
      return <VideoVisual visual={visual} theme={theme} />;
  }
};

const SlideVisual: React.FC<{ theme: Theme }> = ({ theme }) => (
  // Themed typographic background with a subtle accent glow.
  <AbsoluteFill
    style={{
      background: `radial-gradient(circle at 50% 35%, ${theme.colors.accent}22, ${theme.colors.background} 70%)`,
    }}
  />
);

const ImageVisual: React.FC<{
  visual: Extract<SceneVisual, { kind: "image" }>;
  theme: Theme;
}> = ({ visual, theme }) => {
  const scale = useKenBurns(visual.zoomStart, visual.zoomEnd);
  return (
    <AbsoluteFill style={{ backgroundColor: theme.colors.background }}>
      <div
        style={{
          width: "100%",
          height: "100%",
          transform: `scale(${scale})`,
          transformOrigin: "center center",
        }}
      >
        <Img
          src={staticFile(visual.src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: visual.objectFit,
          }}
        />
      </div>
      <GradeOverlay theme={theme} />
    </AbsoluteFill>
  );
};

const VideoVisual: React.FC<{
  visual: Extract<SceneVisual, { kind: "video" }>;
  theme: Theme;
}> = ({ visual, theme }) => {
  const { fps } = useVideoConfig();
  const scale = useKenBurns(visual.zoomStart, visual.zoomEnd);
  const src = staticFile(visual.src);

  useEffect(() => {
    const unpreload = preloadVideo(src);
    return () => unpreload();
  }, [src]);

  return (
    <AbsoluteFill style={{ backgroundColor: theme.colors.background }}>
      <div
        style={{
          width: "100%",
          height: "100%",
          transform: `scale(${scale})`,
          transformOrigin: "center center",
        }}
      >
        <OffthreadVideo
          src={src}
          startFrom={Math.floor(visual.startTime * fps)}
          // Inline styles (not Tailwind classes) so `object-fit: cover` is
          // GUARANTEED in the render bundle. With a Tailwind className the
          // utilities weren't reliably applied to the <video>, so non-16:9
          // presets (Portrait/Square) letterboxed the 16:9 footage instead of
          // cropping it to fill. Inline cover = footage always fills the frame.
          style={{ width: "100%", height: "100%", objectFit: visual.objectFit }}
          muted
          playbackRate={visual.playbackRate}
        />
      </div>
      <GradeOverlay theme={theme} />
    </AbsoluteFill>
  );
};

/** Translucent color wash that unifies mismatched AI/stock clips into one look. */
const GradeOverlay: React.FC<{ theme: Theme }> = ({ theme }) => (
  <AbsoluteFill
    style={{
      backgroundColor: theme.colors.overlay,
      opacity: theme.gradeOpacity,
      pointerEvents: "none",
    }}
  />
);

// --- Text layer -------------------------------------------------------------

const TextScrim: React.FC<{ from: "bottom" | "full" }> = ({ from }) => (
  <AbsoluteFill
    style={{
      background:
        from === "bottom"
          ? "linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.25) 35%, rgba(0,0,0,0) 60%)"
          : "linear-gradient(to top, rgba(0,0,0,0.55), rgba(0,0,0,0.15))",
      pointerEvents: "none",
    }}
  />
);

const AccentBar: React.FC<{ theme: Theme }> = ({ theme }) => (
  <div
    style={{
      width: 96,
      height: 6,
      borderRadius: 999,
      backgroundColor: theme.colors.accent,
      marginBottom: 28,
    }}
  />
);

const SceneText: React.FC<{ scene: Scene; theme: Theme; logoSrc?: string }> = ({
  scene,
  theme,
  logoSrc,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const portrait = height > width;
  const { layout, heading, subheading } = scene;

  if (layout === "fullbleed" || (!heading && !subheading)) return null;

  // A "contained" screenshot/screencast fills the landscape frame, so a heading
  // would overlap the real UI. Show the heading only in PORTRAIT (where the
  // letterbox above the media has room for it); let landscape run fullbleed.
  const isContainedMedia =
    scene.visual.kind === "video" && scene.visual.objectFit === "contain";
  if (isContainedMedia && !portrait) return null;

  const opacity = interpolate(frame, [4, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rise = interpolate(frame, [4, 22], [24, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const Heading = heading ? (
    <h1
      style={{
        color: theme.colors.text,
        fontWeight: 800,
        lineHeight: 1.05,
        letterSpacing: "-0.02em",
        margin: 0,
      }}
      className={layout === "center" ? "text-8xl" : "text-7xl"}
    >
      {heading}
    </h1>
  ) : null;

  const Subheading = subheading ? (
    <p
      style={{ color: theme.colors.text, opacity: 0.82, marginTop: 24 }}
      className={layout === "center" ? "text-4xl" : "text-3xl"}
    >
      {subheading}
    </p>
  ) : null;

  // Layout-specific container placement. Portrait has no room for the landscape
  // side-by-side (heading left / overlay right), so it stacks vertically:
  // heading TOP → overlay MIDDLE → caption BOTTOM, nothing collides. Center
  // layout (intro/CTA) stays centered in every aspect.
  const containerClass =
    layout === "center"
      ? "items-center justify-center text-center px-24"
      : portrait
        ? "items-start justify-start px-12 pt-28"
        : layout === "left"
          ? "items-start justify-center px-28"
          : // lower-third: sit above the caption band
            "items-start justify-end px-28 pb-48";

  const showScrim = layout === "lower-third";

  return (
    <AbsoluteFill>
      {showScrim ? <TextScrim from="bottom" /> : null}
      <AbsoluteFill className={`flex flex-col ${containerClass}`}>
        <div
          style={{ opacity, transform: `translateY(${rise}px)`, maxWidth: "82%" }}
          className={`flex flex-col ${layout === "center" ? "items-center" : "items-start"}`}
        >
          {logoSrc ? (
            <Img
              src={staticFile(logoSrc)}
              style={{ height: 150, marginBottom: 40, objectFit: "contain" }}
            />
          ) : null}
          {layout !== "center" ? <AccentBar theme={theme} /> : null}
          {Heading}
          {Subheading}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// --- Real-text UI overlay layer ---------------------------------------------
// AI footage can't render legible text, so any product text is drawn here by
// Remotion and composited over the clip. A soft blur/veil behind it both adds
// cinematic depth-of-field and hides any garbled pseudo-text in the footage.

/** Staggered fade+rise for the i-th overlay item. Pure (takes the frame) so it
 *  can be used inside .map() without violating the rules of hooks. */
const stagger = (frame: number, index: number): React.CSSProperties => {
  const start = 10 + index * 6;
  const opacity = interpolate(frame, [start, start + 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rise = interpolate(frame, [start, start + 14], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return { opacity, transform: `translateY(${rise}px)` };
};

/** Soft-focus + slight darken over the footage — depth of field that also
 *  suppresses any residual AI gibberish behind the overlay. */
const FootageSoftener: React.FC = () => (
  <AbsoluteFill
    style={{
      backdropFilter: "blur(7px)",
      WebkitBackdropFilter: "blur(7px)",
      backgroundColor: "rgba(0,0,0,0.32)",
      pointerEvents: "none",
    }}
  />
);

const glassPanel = (theme: Theme): React.CSSProperties => ({
  background: "rgba(10,14,12,0.66)",
  border: `1px solid ${theme.colors.accent}55`,
  borderRadius: 32,
  padding: 36,
  backdropFilter: "blur(18px)",
  WebkitBackdropFilter: "blur(18px)",
  boxShadow: "0 30px 90px rgba(0,0,0,0.5)",
});

const ChatOverlay: React.FC<{
  overlay: Extract<SceneOverlay, { kind: "chat" }>;
  theme: Theme;
}> = ({ overlay, theme }) => {
  const frame = useCurrentFrame();
  return (
  <div style={{ ...glassPanel(theme), width: 720, maxWidth: "92%" }}>
    {overlay.title ? (
      <div
        style={{
          color: theme.colors.accent,
          fontWeight: 700,
          fontSize: 26,
          marginBottom: 22,
          letterSpacing: "0.02em",
        }}
      >
        {overlay.title}
      </div>
    ) : null}
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {overlay.bubbles.map((b, i) => {
        const s = stagger(frame, i);
        const mine = b.from === "us";
        return (
          <div
            key={i}
            style={{
              ...s,
              alignSelf: mine ? "flex-end" : "flex-start",
              maxWidth: "82%",
              background: mine ? theme.colors.accent : "rgba(255,255,255,0.12)",
              color: mine ? "#0a0e0c" : theme.colors.text,
              fontSize: 30,
              lineHeight: 1.25,
              fontWeight: 600,
              padding: "20px 26px",
              borderRadius: 26,
              borderBottomRightRadius: mine ? 8 : 26,
              borderBottomLeftRadius: mine ? 26 : 8,
            }}
          >
            {b.text}
          </div>
        );
      })}
    </div>
  </div>
  );
};

const CardsOverlay: React.FC<{
  overlay: Extract<SceneOverlay, { kind: "cards" }>;
  theme: Theme;
}> = ({ overlay, theme }) => {
  const frame = useCurrentFrame();
  return (
  <div style={{ ...glassPanel(theme), width: 760, maxWidth: "92%" }}>
    {overlay.title ? (
      <div
        style={{
          color: theme.colors.accent,
          fontWeight: 700,
          fontSize: 26,
          marginBottom: 22,
        }}
      >
        {overlay.title}
      </div>
    ) : null}
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {overlay.cards.map((c, i) => {
        const s = stagger(frame, i);
        return (
          <div
            key={i}
            style={{
              ...s,
              display: "flex",
              alignItems: "center",
              gap: 22,
              background: "rgba(255,255,255,0.07)",
              borderRadius: 22,
              padding: "22px 26px",
            }}
          >
            {c.badge ? (
              <div
                style={{
                  flexShrink: 0,
                  background: theme.colors.accent,
                  color: "#0a0e0c",
                  fontWeight: 800,
                  fontSize: 22,
                  padding: "10px 18px",
                  borderRadius: 14,
                  whiteSpace: "nowrap",
                }}
              >
                {c.badge}
              </div>
            ) : null}
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  color: theme.colors.text,
                  fontSize: 30,
                  fontWeight: 700,
                }}
              >
                {c.title}
              </div>
              {c.subtitle ? (
                <div
                  style={{
                    color: theme.colors.text,
                    opacity: 0.66,
                    fontSize: 24,
                    marginTop: 4,
                  }}
                >
                  {c.subtitle}
                </div>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  </div>
  );
};

const KpisOverlay: React.FC<{
  overlay: Extract<SceneOverlay, { kind: "kpis" }>;
  theme: Theme;
}> = ({ overlay, theme }) => {
  const frame = useCurrentFrame();
  return (
  <div style={{ display: "flex", gap: 24 }}>
    {overlay.items.map((it, i) => {
      const s = stagger(frame, i);
      return (
        <div
          key={i}
          style={{
            ...glassPanel(theme),
            ...s,
            padding: "32px 40px",
            textAlign: "center",
            minWidth: 220,
          }}
        >
          <div
            style={{
              color: theme.colors.accent,
              fontWeight: 800,
              fontSize: 72,
              lineHeight: 1,
            }}
          >
            {it.value}
          </div>
          <div
            style={{
              color: theme.colors.text,
              opacity: 0.8,
              fontSize: 26,
              marginTop: 12,
            }}
          >
            {it.label}
          </div>
        </div>
      );
    })}
  </div>
  );
};

const ChipsOverlay: React.FC<{
  overlay: Extract<SceneOverlay, { kind: "chips" }>;
  theme: Theme;
}> = ({ overlay, theme }) => {
  const frame = useCurrentFrame();
  return (
  <div style={{ ...glassPanel(theme), maxWidth: "92%" }}>
    {overlay.title ? (
      <div
        style={{
          color: theme.colors.accent,
          fontWeight: 700,
          fontSize: 26,
          marginBottom: 22,
          textAlign: "center",
        }}
      >
        {overlay.title}
      </div>
    ) : null}
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: 18,
        justifyContent: "center",
      }}
    >
      {overlay.chips.map((c, i) => {
        const s = stagger(frame, i);
        return (
          <div
            key={i}
            style={{
              ...s,
              background: `${theme.colors.accent}22`,
              border: `1px solid ${theme.colors.accent}aa`,
              color: theme.colors.text,
              fontSize: 30,
              fontWeight: 700,
              padding: "16px 30px",
              borderRadius: 999,
            }}
          >
            {c}
          </div>
        );
      })}
    </div>
  </div>
  );
};

const OverlayLayer: React.FC<{
  overlay: SceneOverlay;
  layout: Scene["layout"];
  theme: Theme;
}> = ({ overlay, layout, theme }) => {
  // Place opposite the heading: features (left layout) → right side; otherwise
  // centered, above the caption band. In PORTRAIT there's no horizontal room
  // for side-by-side, so overlays sit at the vertical MIDDLE (heading moves to
  // the top, caption stays at the bottom) — clean vertical stack, no collisions.
  const { width, height } = useVideoConfig();
  const portrait = height > width;
  const placement = portrait
    ? "items-center justify-center px-10"
    : layout === "left"
      ? "items-center justify-end pr-20 pl-[42%]"
      : layout === "lower-third"
        ? "items-center justify-center pb-56"
        : "items-center justify-center";

  const body =
    overlay.kind === "chat" ? (
      <ChatOverlay overlay={overlay} theme={theme} />
    ) : overlay.kind === "cards" ? (
      <CardsOverlay overlay={overlay} theme={theme} />
    ) : overlay.kind === "kpis" ? (
      <KpisOverlay overlay={overlay} theme={theme} />
    ) : (
      <ChipsOverlay overlay={overlay} theme={theme} />
    );

  return (
    <AbsoluteFill className={`flex ${placement}`} style={{ zIndex: 20 }}>
      {body}
    </AbsoluteFill>
  );
};

// --- A single scene ---------------------------------------------------------

type BrandLogo = NonNullable<ReturnType<typeof parseManifest>["brand"]["logo"]>;

const AutoScene: React.FC<{
  scene: Scene;
  theme: Theme;
  isFirst: boolean;
  isLast: boolean;
  brandLogo?: BrandLogo;
}> = ({ scene, theme, isFirst, isLast, brandLogo }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // Top-and-tail the whole video with a fade from/to the theme background.
  // Internal cuts are crisp (montage style), so no mid-video black flashes.
  const fadeFrames = 16;
  const fadeIn = isFirst
    ? interpolate(frame, [0, fadeFrames], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;
  const fadeOut = isLast
    ? interpolate(
        frame,
        [durationInFrames - fadeFrames, durationInFrames],
        [1, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      )
    : 1;
  const opacity = Math.min(fadeIn, fadeOut);

  return (
    <AbsoluteFill style={{ opacity }}>
      <SceneVisualLayer visual={scene.visual} theme={theme} />
      {scene.overlay ? <FootageSoftener /> : null}
      {scene.overlay ? (
        <OverlayLayer overlay={scene.overlay} layout={scene.layout} theme={theme} />
      ) : null}
      <SceneText
        scene={scene}
        theme={theme}
        logoSrc={scene.showLogo ? brandLogo?.src : undefined}
      />

      {scene.showCaptions && scene.captionWords && scene.captionWords.length ? (
        <Caption words={scene.captionWords} />
      ) : null}

      {brandLogo?.showOnAllScenes &&
      !scene.showLogo &&
      // A contained screenshot already shows the app's own header/branding —
      // skip the corner watermark so it doesn't double up over the UI.
      !(scene.visual.kind === "video" && scene.visual.objectFit === "contain") ? (
        <LogoWatermark logo={brandLogo} />
      ) : null}

      {scene.voiceover ? (
        <Audio
          src={staticFile(scene.voiceover)}
          volume={() => scene.voiceoverVolume}
        />
      ) : null}
    </AbsoluteFill>
  );
};

// --- Persistent brand watermark --------------------------------------------

const LogoWatermark: React.FC<{
  logo: NonNullable<NonNullable<ReturnType<typeof parseManifest>["brand"]>["logo"]>;
}> = ({ logo }) => {
  const pos =
    logo.position === "left"
      ? { left: 48, top: 40 }
      : { right: 48, top: 40 };
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 40 }}>
      <Img
        src={staticFile(logo.src)}
        style={{
          position: "absolute",
          ...pos,
          width: logo.size,
          height: logo.size,
          objectFit: "contain",
          opacity: 0.92,
        }}
      />
    </AbsoluteFill>
  );
};

// --- Top-level composition --------------------------------------------------

export const AutoPromo: React.FC<ManifestInput> = (props) => {
  const manifest = parseManifest(props);
  const { fps } = useVideoConfig();
  const { theme, scenes, brand, music } = manifest;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.colors.background,
        fontFamily: theme.fontFamily,
      }}
    >
      <Series>
        {scenes.map((scene, i) => (
          <Series.Sequence
            key={scene.id}
            durationInFrames={secondsToFrames(scene.durationInSeconds, fps)}
          >
            <AutoScene
              scene={scene}
              theme={theme}
              isFirst={i === 0}
              isLast={i === scenes.length - 1}
              brandLogo={brand?.logo}
            />
          </Series.Sequence>
        ))}
      </Series>

      {music ? (
        <Music
          src={music.src}
          volume={music.volume}
          loop={music.loop}
          fadeInSeconds={music.fadeInSeconds}
          fadeOutSeconds={music.fadeOutSeconds}
        />
      ) : null}
    </AbsoluteFill>
  );
};

/**
 * Derive composition metadata (duration + dimensions) from the manifest so the
 * video resizes/relengthens itself when the manifest changes — including live
 * edits in Remotion Studio and `--props` overrides from the CLI renderer.
 */
export const calculateAutoPromoMetadata: CalculateMetadataFunction<
  ManifestInput
> = ({ props }) => {
  const manifest = parseManifest(props);
  const preset = VIDEO_PRESETS[manifest.meta.preset];
  return {
    durationInFrames: totalDurationInFrames(manifest),
    fps: preset.fps,
    width: preset.width,
    height: preset.height,
  };
};
