import { existsSync, readFileSync } from "fs";
import { resolve } from "path";

/**
 * Dependency-free .env loader. The pipeline runs as a plain `tsx` script
 * (outside Remotion), so there is no bundler to inject env vars — we read a
 * `.env` at the repo root ourselves. Real values never get committed; see
 * `.env.example`.
 */
let loaded = false;

export function loadEnv(): void {
  if (loaded) return;
  loaded = true;
  const path = resolve(process.cwd(), ".env");
  if (!existsSync(path)) return;
  for (const rawLine of readFileSync(path, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    // Real environment wins over the file.
    if (!(key in process.env)) process.env[key] = val;
  }
}

export function requireEnv(name: string): string {
  loadEnv();
  const v = process.env[name];
  if (!v) {
    throw new Error(
      `Missing required env var ${name}. Add it to .env at the repo root (see .env.example).`,
    );
  }
  return v;
}

export function optionalEnv(name: string): string | undefined {
  loadEnv();
  return process.env[name];
}
