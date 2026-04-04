import {
  AbsoluteFill,
  Audio,
  Video,
  prefetch,
  staticFile,
  useVideoConfig,
} from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { TitleSegment } from "./segments/TitleSegment";
import { ContentSegment } from "./segments/ContentSegment";
import { OutroSegment } from "./segments/OutroSegment";
import { secondsToFrames } from "../../config";
import {
  TITLE_DURATION,
  BATTERY_MOTOR_DURATION,
  INSTANT_POWER_DURATION,
  REGEN_BRAKING_DURATION,
  CHARGING_DURATION,
  OUTRO_DURATION,
  TRANSITION_DURATION,
  TOTAL_DURATION,
} from "./config";
import { CONTENT } from "./content";
import { createComposition } from "../../utils/createComposition";

prefetch(staticFile("audio/voiceover.mp3"));

// B-roll clips matched to each segment
const CLIPS = {
  title: "videos/ev-driving.mp4",
  batteryMotor: "videos/ev-workshop.mp4",
  instantPower: "videos/ev-luxury.mp4",
  regenBraking: "videos/ev-sunset-drive.mp4",
  charging: "videos/ev-charging.mp4",
  outro: "videos/ev-station-closeup.mp4",
};

const BRollWithOverlay: React.FC<{
  filename: string;
  children: React.ReactNode;
}> = ({ filename, children }) => {
  return (
    <AbsoluteFill>
      <AbsoluteFill>
        <Video
          src={staticFile(filename)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
          muted
        />
      </AbsoluteFill>
      {children}
    </AbsoluteFill>
  );
};

const ElectricCarsComposition: React.FC = () => {
  const { fps } = useVideoConfig();
  const t = (seconds: number) => secondsToFrames(seconds, fps);
  const transitionFrames = t(TRANSITION_DURATION);

  return (
    <>
      <Audio src={staticFile("audio/voiceover.mp3")} volume={1} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={t(TITLE_DURATION)}>
          <BRollWithOverlay filename={CLIPS.title}>
            <TitleSegment />
          </BRollWithOverlay>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={t(BATTERY_MOTOR_DURATION)}>
          <BRollWithOverlay filename={CLIPS.batteryMotor}>
            <ContentSegment
              header={CONTENT.batteryMotor.header}
              content={CONTENT.batteryMotor.content}
              icon="🔋"
              accentColor="#60a5fa"
            />
          </BRollWithOverlay>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={t(INSTANT_POWER_DURATION)}>
          <BRollWithOverlay filename={CLIPS.instantPower}>
            <ContentSegment
              header={CONTENT.instantPower.header}
              content={CONTENT.instantPower.content}
              icon="⚡"
              accentColor="#facc15"
            />
          </BRollWithOverlay>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={t(REGEN_BRAKING_DURATION)}>
          <BRollWithOverlay filename={CLIPS.regenBraking}>
            <ContentSegment
              header={CONTENT.regenBraking.header}
              content={CONTENT.regenBraking.content}
              icon="🔄"
              accentColor="#34d399"
            />
          </BRollWithOverlay>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={t(CHARGING_DURATION)}>
          <BRollWithOverlay filename={CLIPS.charging}>
            <ContentSegment
              header={CONTENT.charging.header}
              content={CONTENT.charging.content}
              icon="🔌"
              accentColor="#a78bfa"
            />
          </BRollWithOverlay>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={t(OUTRO_DURATION)}>
          <BRollWithOverlay filename={CLIPS.outro}>
            <OutroSegment />
          </BRollWithOverlay>
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </>
  );
};

export const ElectricCars = createComposition({
  name: "ElectricCars",
  component: ElectricCarsComposition,
  durationInSeconds: TOTAL_DURATION,
  preset: "Landscape-1080p",
});
