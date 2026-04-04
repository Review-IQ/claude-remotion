import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

interface ContentSegmentProps {
  header: string;
  content: string;
  icon: string;
  accentColor: string;
}

export const ContentSegment: React.FC<ContentSegmentProps> = ({
  header,
  content,
  icon,
  accentColor,
}) => {
  const frame = useCurrentFrame();

  const iconScale = interpolate(frame, [0, 20], [0, 1], {
    extrapolateRight: "clamp",
  });
  const headerOpacity = interpolate(frame, [10, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const headerY = interpolate(frame, [10, 30], [30, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const contentOpacity = interpolate(frame, [25, 45], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const contentY = interpolate(frame, [25, 45], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{ backgroundColor: "rgba(0, 0, 0, 0.6)" }}
      className="flex items-center justify-center"
    >
      <div className="flex flex-col items-center text-center px-32 max-w-[1600px]">
        <div
          className="text-9xl mb-8"
          style={{ transform: `scale(${iconScale})` }}
        >
          {icon}
        </div>
        <h2
          className="text-6xl font-bold mb-8 drop-shadow-lg"
          style={{
            opacity: headerOpacity,
            transform: `translateY(${headerY}px)`,
            color: accentColor,
          }}
        >
          {header}
        </h2>
        <p
          className="text-white text-3xl leading-relaxed font-light drop-shadow-md"
          style={{
            opacity: contentOpacity,
            transform: `translateY(${contentY}px)`,
          }}
        >
          {content}
        </p>
      </div>
    </AbsoluteFill>
  );
};
