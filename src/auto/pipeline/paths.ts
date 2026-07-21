import { mkdirSync } from "fs";
import { join, resolve, dirname } from "path";

/** Absolute path to the Remotion public/ dir (where staticFile() resolves). */
export const PUBLIC_DIR = resolve(process.cwd(), "public");
/** Absolute path to the render output dir. */
export const OUT_DIR = resolve(process.cwd(), "out");

export function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "video"
  );
}

export function ensureDir(dir: string): string {
  mkdirSync(dir, { recursive: true });
  return dir;
}

export function ensureParentDir(filePath: string): string {
  mkdirSync(dirname(filePath), { recursive: true });
  return filePath;
}

/**
 * Join path segments into a public-RELATIVE path (forward slashes), the form
 * stored in the manifest and passed to Remotion's staticFile().
 */
export function publicRel(...parts: string[]): string {
  return parts.join("/");
}

/** Resolve a public-relative path to an absolute filesystem path. */
export function publicAbs(rel: string): string {
  return join(PUBLIC_DIR, ...rel.split("/"));
}

/**
 * Normalize a user-provided path to the forward-slash form Remotion's
 * staticFile() requires on every platform (Windows briefs may use backslashes).
 */
export function toPublicRel(p: string): string {
  return p.replace(/\\/g, "/");
}
