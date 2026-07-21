# Auto-Promo Generator

Turn a one-paragraph brief (plus your logo / screenshots) into a finished,
on-brand SaaS promo video — HeyGen-style, but cinematic-B-roll instead of an
avatar. One command:

```bash
pnpm generate --brief briefs/example.json
```

## How it works

The whole system is **data-driven**: every video is a `manifest.json`, and one
Remotion composition (`AutoPromo`) renders any manifest. The pipeline's job is
to produce a manifest + its assets.

```
 BRIEF ─▶ SCRIPT ─▶ VOICEOVER ─▶ FOOTAGE ─▶ ASSEMBLE ─▶ RENDER
(prompt+   (Claude)  (ElevenLabs   (Veo /     (manifest   (Remotion)
 uploads)            +timestamps)   Pexels)    .json)
```

| Stage | File | What it does |
|---|---|---|
| Brief | `pipeline/brief.ts` | Validates the input (product, value prop, features, theme, footage mode, brand assets). |
| Script | `pipeline/script.ts` | Claude turns the brief into a scene list (narration + on-screen text + per-scene visual plan). Offline `templateScript` for dry-runs. |
| Voiceover | `pipeline/voiceover.ts` | ElevenLabs `with-timestamps` → MP3 **and** word timings in one call. Scene duration locks to the audio; captions come for free. |
| Footage | `pipeline/footage.ts` | Veo 3.1-fast (AI) or Pexels (stock) per scene → clips in `public/footage/<slug>/`. |
| Assemble | `pipeline/assemble.ts` | Folds script + voiceover + footage into a validated `Manifest`. |
| Render | `pipeline/render.ts` | `bundle → selectComposition → renderMedia` to MP4. |
| Orchestrator | `pipeline/generate.ts` | The `pnpm generate` CLI that runs all stages. |
| Renderer | `AutoPromo.tsx` | Pure function of a manifest: footage + Ken Burns + theme color-grade, text layouts, captions, logo watermark, music. |
| Theme | `theme.ts` | Brand kit applied to every video (colors, grade, voice id, AI style prompt). |
| Manifest | `manifest.ts` | The Zod contract for a whole video. |

## Setup

```bash
cp .env.example .env   # then fill in the keys you need
```

- `ANTHROPIC_API_KEY` — script generation
- `ELEVENLABS_API_KEY` — voiceover + captions
- `SILICONFLOW_API_KEY` — Wan AI footage (the default, `videoProvider: "wan"`)
- `REPLICATE_API_TOKEN` — Veo AI footage (only if `videoProvider: "veo"`)
- `PEXELS_API_KEY` — stock footage (`footageMode: "stock" | "hybrid"`)

## Usage

```bash
# Full live run (spends on Veo + ElevenLabs + Claude)
pnpm generate --brief briefs/example.json

# Validate plumbing with NO API spend (template script, placeholder footage)
pnpm generate --brief briefs/example.json --dry-run

# Stop after writing the manifest (inspect/tweak before rendering)
pnpm generate --brief briefs/example.json --no-render

# Custom output path
pnpm generate --brief briefs/example.json --out out/my-promo.mp4
```

Outputs land in `out/`: `<slug>.manifest.json` and `<slug>.mp4`. You can also
open the manifest live in Remotion Studio (`pnpm dev` → `AutoPromo` →
`AutoPromoSample`) and edit it in the props panel.

## The brief

See `briefs/example.json`. Key fields:

- `product`, `valueProp`, `features[]` — the substance.
- `themeId` — `midnight` | `aurora` | `daylight` (see `theme.ts`). Same theme ⇒ same look across all your videos.
- `footageMode` — `ai` (mostly AI clips), `stock` (Pexels), or `hybrid`.
- `videoProvider` — `wan` (SiliconFlow Wan 2.2, cheap default) or `veo` (Replicate Veo 3.1, premium). `videoModel` overrides the model id.
- `preset` — `Landscape-1080p` | `Square-1080p` | `Portrait-1080p` | `Landscape-720p`.
- `targetSeconds` — script length scales to this.
- `brandAssets.logo` / `.screenshots[]` / `.referenceImages[]` — your uploads (paths under `public/`). `referenceImages` (≤3) are fed to Veo for consistency.
- `musicSrc`, `voiceId` — optional overrides.

## Keeping AI footage consistent

"Mostly AI" means stitching many separately-generated clips. We fight drift with:
1. one fixed `seed` across all clips,
2. the same `reference_images` (logo/product) on every Veo call,
3. the theme's `visualStylePrompt` appended to every prompt,
4. a theme **color-grade wash** over all footage in the renderer — the final unifier.

## Cost & time (live, `footageMode: ai`)

Per AI clip: **Wan/SiliconFlow ≈ $0.29** (default, 5s, 720p, silent) vs
**Veo/Replicate ≈ $1.20** (8s, 1080p). A ~30s promo ≈ 6 clips ≈ **~$1.70 with
Wan** vs **~$7 with Veo**. ElevenLabs/Claude are cents either way. Use `--dry-run`
to iterate on structure for free.

Note: Wan clips are a fixed **5 seconds** — keep per-scene narration ≤5s (the
script aims for this) or the clip ends before the voiceover does.

## Render note

Local rendering defaults to `RENDER_CONCURRENCY=1`: on Windows, OffthreadVideo
hangs at scene cuts when multiple workers decode different clips at once.
Raise it on Linux/Lambda for speed. See `context/auto-pipeline-apis.md`.
