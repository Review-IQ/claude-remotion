/**
 * Provider abstraction so the footage stage is video-model-agnostic. Swapping
 * Veo (premium) for Wan/SiliconFlow (cheap) or any future model is just a new
 * `VideoProvider` — nothing downstream changes.
 */

export type ClipAspect = "16:9" | "9:16";

/** A uniform request; each provider uses the fields its model supports. */
export interface ClipRequest {
  /** Full prompt (theme style suffix already appended by the caller). */
  prompt: string;
  aspect: ClipAspect;
  resolution: "720p" | "1080p";
  /** Desired length; providers snap to their own allowed durations. */
  durationSec: number;
  /** Shared across all clips in a video for coherence. */
  seed: number;
  /** Optional explicit model id (else the provider's default). */
  model?: string;
  negativePrompt?: string;
  /** Brand/style reference images (provider-dependent support). */
  referenceImages?: string[];
}

export interface VideoProvider {
  readonly name: string;
  /** Generate one clip and return a (often short-lived) downloadable mp4 URL. */
  generateClipUrl(req: ClipRequest): Promise<string>;
}
