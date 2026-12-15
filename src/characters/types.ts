/**
 * Character videos: the Repaxio cast (the R, Ghosted, …) on one continuous stage, with a phone that shows the real
 * product flow, narrated with ElevenLabs. scripts/characters/build.ts turns a script (characters/videos/<slug>.json)
 * into this manifest; CharacterVideo renders it. Everything that moves is an event at a time in seconds, so the
 * renderer is a pure function of (manifest, time).
 */

/** Where something sits: fractions of the frame. `h` is a height as a fraction of the frame's shorter side. */
export type Place = { x?: number; y?: number; h?: number };

export type EnterKind = "pop" | "drop" | "rise" | "slide-left" | "slide-right";
export type ExitKind = "pop" | "deflate" | "step-back" | "slide-left" | "slide-right";
export type EmoteKind = "bounce" | "wiggle" | "flinch" | "spin";

export type PhoneScreen = "visits" | "notification" | "review" | "drafted" | "replied" | "low-star" | "thread";

/** A text message in the phone's chat thread: "them" is the customer (left, grey), "us" the business (right). */
export type Bubble = { from: "them" | "us"; text: string };

export type Action = {
  /** Seconds after the marker. */
  delay?: number;
  // An actor: enter, change pose, move, emote or leave.
  actor?: string;
  pose?: string;
  enter?: EnterKind;
  exit?: ExitKind;
  emote?: EmoteKind;
  flip?: boolean;
  /** Placement for this actor, and its portrait override. */
  x?: number;
  y?: number;
  h?: number;
  portrait?: Place;
  // The phone.
  phone?: PhoneScreen | "off";
  tap?: boolean;
  /** On the "thread" screen: a message arrives, or the other side starts / stops typing. */
  bubble?: Bubble;
  typing?: boolean;
  // The ghost count: little ghosts around the business, one per unanswered review.
  ghosts?: number;
  // On-screen text.
  label?: string | null;
  title?: string | null;
  /** A big stamped line for hooks and punchlines. Wrap one word in *asterisks* to highlight it. */
  punch?: string | null;
  end?: EndCard | null;
  /**
   * A story scene: a full-frame picture of a place (public/characters/scenes/…) behind the cast, cross-faded in.
   * `sceneY` picks which band of a tall picture shows (0 top … 1 bottom, default 0.6).
   */
  scene?: string | null;
  sceneY?: number;
  /** The camera on the scene and the cast: zoom into the point x, y (fractions of the frame) over `dur` seconds. */
  cam?: { zoom: number; x?: number; y?: number; dur?: number };
  /** A full-frame clip (an AI clip or a screen recording) over everything until `clip: null`. */
  clip?: string | null;
  // Sound.
  sfx?: SfxName;
};

export type SfxName = "chime" | "wobble" | "deflate" | "swish" | "pop" | "tap";

export type EndCard = { headline: string; sub?: string; cta: string; url?: string };

export type TimedAction = Action & { t: number };

export type Cue = { text: string; start: number; end: number };

/** A sound on the timeline. Voice lines carry their length so the music can dip under them. */
export type AudioClip = { src: string; start: number; volume: number; dur?: number; voice?: boolean };

export type PoseAsset = { src: string; aspect: number };

export type CastMember = {
  name: string;
  /** Default height (fraction of the shorter side) and idle motion. */
  h: number;
  idle: "bob" | "float";
  poses: Record<string, PoseAsset>;
};

/** What the phone shows: the business, the customer and the words on each screen. */
export type PhoneStory = {
  channel: "sms" | "whatsapp";
  business: string;
  businessInitials: string;
  category: string;
  rating: string;
  reviewCount: string;
  customer: string;
  customerShort: string;
  visits: { name: string; status: string }[];
  request: string;
  reviewLink: string;
  review: string;
  draftReply: string;
  lowStar: { customer: string; review: string; note: string };
  lockTime: string;
  lockDate: string;
  /** The contact name at the top of the chat thread (default: customerShort). */
  threadName?: string;
};

/** Per-video stage layout. Fractions of the frame height; unset means the defaults (the explainer layout). */
export type StageLayout = {
  /** Phone height and top edge, per orientation. */
  phoneH?: number;
  phoneTop?: number;
  /** Where the punch line's top sits. */
  punchTop?: number;
  /** Centre the ghost counter at this height instead of top right (a reel keeps its top for the punch line). */
  chipTop?: number;
  /** Show the small logo top left. */
  brand?: boolean;
};

export type CharacterManifest = {
  slug: string;
  /** Which renders exist: both (the default) or a portrait-only reel. */
  formats: ("landscape" | "portrait")[];
  stage: StageLayout;
  title: string;
  fps: number;
  width: number;
  height: number;
  durationInSeconds: number;
  showCaptions: boolean;
  story: PhoneStory;
  cast: Record<string, CastMember>;
  events: TimedAction[];
  cues: Cue[];
  audio: AudioClip[];
  music?: { src: string; volume: number };
};
