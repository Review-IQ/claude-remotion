import { spawn } from "child_process";
import { writeFile } from "fs/promises";
import { ensureParentDir } from "./paths";

/**
 * Thin wrappers over system ffmpeg/ffprobe (same binaries the /transcribe
 * command relies on) plus a downloader. Used to:
 *  - lock scene durations to the actual media length,
 *  - extract a clip's last frame to seed the NEXT Veo clip (consistency),
 *  - pull generated clips / stock footage into public/.
 */

/**
 * Run Remotion's BUNDLED ffmpeg/ffprobe (this machine has no system ffmpeg).
 * `pnpm exec remotion ffmpeg|ffprobe` proxies to the binary Remotion installs.
 */
function runFf(
  tool: "ffmpeg" | "ffprobe",
  args: string[],
): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolveRun, reject) => {
    const child = spawn("pnpm", ["exec", "remotion", tool, ...args], {
      windowsHide: true,
      shell: process.platform === "win32",
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => (stdout += d.toString()));
    child.stderr.on("data", (d) => (stderr += d.toString()));
    child.on("error", (err) =>
      reject(new Error(`Failed to run remotion ${tool}: ${(err as Error).message}`)),
    );
    child.on("close", (code) => {
      if (code === 0) resolveRun({ stdout, stderr });
      else reject(new Error(`remotion ${tool} exited ${code}: ${stderr || stdout}`));
    });
  });
}

/** Duration of an audio/video file in seconds (via Remotion's ffprobe). */
export async function probeDurationSec(absPath: string): Promise<number> {
  const { stdout } = await runFf("ffprobe", [
    "-v",
    "error",
    "-show_entries",
    "format=duration",
    "-of",
    "default=noprint_wrappers=1:nokey=1",
    absPath,
  ]);
  const sec = parseFloat(stdout.trim());
  if (!Number.isFinite(sec)) throw new Error(`Could not read duration of ${absPath}`);
  return sec;
}

/**
 * Extract a frame near the end of a clip as a PNG. Feed this into the next
 * Veo clip's `image` (first frame) to chain shots for visual continuity.
 * (Optional helper — the default consistency path uses reference_images + seed.)
 */
export async function extractLastFrame(videoAbs: string, outPngAbs: string): Promise<void> {
  ensureParentDir(outPngAbs);
  await runFf("ffmpeg", [
    "-y",
    "-sseof",
    "-0.1",
    "-i",
    videoAbs,
    "-frames:v",
    "1",
    "-q:v",
    "2",
    outPngAbs,
  ]);
}

/** Download a URL to an absolute path (creating parent dirs). */
export async function downloadTo(url: string, absPath: string): Promise<void> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Download failed ${res.status} for ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  ensureParentDir(absPath);
  await writeFile(absPath, buf);
}
