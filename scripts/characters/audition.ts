/**
 * Character videos: voice auditions. Every candidate voice speaks its role's real lines, and an HTML page lets the
 * owner listen and pick. Claude can't hear audio, so the owner's ear decides; the winner goes into cast.json
 * (`voices`) or a script's own `voices`.
 *
 *   pnpm characters:audition                      reads characters/auditions.json
 *   → out/characters/auditions/index.html (open it in a browser) and one mp3 per candidate and line
 *
 * auditions.json: { "<role>": { "model": "eleven_v3", "lines": ["…"], "candidates": [{ "name": "…", "id": "…" }] } }
 * Lines are cached by voice + model + text, so re-running only pays for new ones.
 */
import { createHash } from "crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { join, resolve } from "path";
import { loadEnv, requireEnv } from "../../src/auto/pipeline/env";

const ROOT = resolve(__dirname, "..", "..");
const OUT = join(ROOT, "out", "characters", "auditions");
type Role = { model: string; note?: string; lines: string[]; candidates: { name: string; id: string; why?: string }[] };

async function main() {
  loadEnv();
  const key = requireEnv("ELEVENLABS_API_KEY"); // never printed
  const roles = JSON.parse(readFileSync(join(ROOT, "characters", "auditions.json"), "utf8")) as Record<string, Role>;
  mkdirSync(OUT, { recursive: true });
  let chars = 0;
  const sections: string[] = [];
  for (const [role, r] of Object.entries(roles)) {
    const rows: string[] = [];
    for (const c of r.candidates) {
      const clips: string[] = [];
      for (const line of r.lines) {
        const file = `${role}-${createHash("sha1").update(JSON.stringify([c.id, r.model, line])).digest("hex").slice(0, 10)}.mp3`;
        if (!existsSync(join(OUT, file))) {
          const settings = r.model === "eleven_v3" ? { stability: 0.5 } : { stability: 0.45, similarity_boost: 0.75, style: 0.3, use_speaker_boost: true };
          const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${c.id}?output_format=mp3_44100_128`, {
            method: "POST",
            headers: { "xi-api-key": key, "Content-Type": "application/json" },
            body: JSON.stringify({ text: line, model_id: r.model, voice_settings: settings }),
          });
          if (!res.ok) {
            console.error(`! ${role} / ${c.name}: ${res.status} ${(await res.text()).slice(0, 160)}`);
            continue;
          }
          writeFileSync(join(OUT, file), Buffer.from(await res.arrayBuffer()));
          chars += line.length;
        }
        clips.push(`<div class="clip"><span>${line.replace(/</g, "&lt;")}</span><audio controls preload="none" src="${file}"></audio></div>`);
      }
      rows.push(`<div class="cand"><h3>${c.name}</h3>${c.why ? `<p>${c.why}</p>` : ""}${clips.join("")}</div>`);
    }
    sections.push(`<section><h2>${role}</h2>${r.note ? `<p class="note">${r.note}</p>` : ""}${rows.join("")}</section>`);
    console.log(`✓ ${role}: ${r.candidates.length} voices`);
  }
  const html = `<!doctype html><meta charset="utf-8"><title>Repaxio voice auditions</title>
<style>body{font:16px/1.5 system-ui,sans-serif;max-width:980px;margin:32px auto;padding:0 16px;color:#0e3b34;background:#faf7f2}
h2{font-size:22px;margin:36px 0 4px;text-transform:none}.note{color:#3d5f58;margin:0 0 12px}
.cand{background:#fff;border:1px solid rgba(14,59,52,.12);border-radius:14px;padding:12px 16px;margin:10px 0}
.cand h3{margin:0 0 4px;font-size:17px}.cand p{margin:0 0 8px;color:#3d5f58;font-size:14px}
.clip{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:6px 0}.clip span{flex:1;min-width:220px;font-size:14px}</style>
<h1>Voice auditions</h1><p>Listen, then tell Claude the pick for each role (for example "US narrator: Christina").</p>${sections.join("")}`;
  writeFileSync(join(OUT, "index.html"), html);
  console.log(`→ ${join(OUT, "index.html")}  (${chars} new characters ≈ $${((chars / 1000) * 0.08).toFixed(3)})`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
