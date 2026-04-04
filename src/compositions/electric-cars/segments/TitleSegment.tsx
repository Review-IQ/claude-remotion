import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CONTENT } from "../content";

export const TitleSegment: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 30], [0, 1], {
    extrapolateRight: "clamp",
  });
  const scale = interpolate(frame, [0, 30], [0.9, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{ backgroundColor: "rgba(0, 0, 0, 0.55)" }}
      className="flex items-center justify-center"
    >
      <div
        style={{ opacity, transform: `scale(${scale})` }}
        className="text-center px-20"
      >
        <div className="text-blue-400 text-3xl font-medium tracking-widest uppercase mb-6">
          Explainer
        </div>
        <h1 className="text-white text-8xl font-bold leading-tight drop-shadow-lg">
          {CONTENT.title}
        </h1>
        <div
          className="h-1 bg-blue-500 mx-auto mt-10 rounded-full"
          style={{
            width: interpolate(frame, [20, 50], [0, 300], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
