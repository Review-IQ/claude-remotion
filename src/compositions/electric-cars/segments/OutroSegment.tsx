import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CONTENT } from "../content";

export const OutroSegment: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 30], [0, 1], {
    extrapolateRight: "clamp",
  });
  const scale = interpolate(frame, [0, 30], [0.95, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{ backgroundColor: "rgba(0, 0, 0, 0.55)" }}
      className="flex items-center justify-center"
    >
      <div
        style={{ opacity, transform: `scale(${scale})` }}
        className="text-center"
      >
        <div className="text-green-400 text-7xl font-bold tracking-wide drop-shadow-lg">
          {CONTENT.outro}
        </div>
        <div
          className="h-1 bg-green-500 mx-auto mt-10 rounded-full"
          style={{
            width: interpolate(frame, [20, 50], [0, 250], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
