import { readFile } from "fs/promises";
import { publicAbs } from "../paths";

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Local public path -> base64 data URI; http(s) URL passed through unchanged.
 * (Veo accepts either form for reference/seed images.)
 */
export async function resolveImageRef(ref: string): Promise<string> {
  if (/^https?:\/\//.test(ref)) return ref;
  const buf = await readFile(publicAbs(ref));
  const ext = ref.split(".").pop()?.toLowerCase();
  const mime =
    ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
  return `data:${mime};base64,${buf.toString("base64")}`;
}
