# Models and prices (checked 27 Nov 2026)

Keys in `.env`: `SILICONFLOW_API_KEY`, `ELEVENLABS_API_KEY`. Replicate is only wired as an MCP server, not as a key the
scripts can use; adding `REPLICATE_API_TOKEN` would unlock the cheaper Replicate options below (not wired yet).

## What each job uses

| Job | Default (cheapest that's good) | Price | Premium / fallback |
|---|---|---|---|
| New pose or master of a character | **FLUX.2 pro** on SiliconFlow, `black-forest-labs/FLUX.2-pro`, reference image as `input_image` | $0.03 / image | FLUX.1 Kontext pro ($0.04) for a small edit to an existing pose; Nano Banana Pro on Replicate ($0.15) |
| Cut-out to transparent PNG | **rembg + BiRefNet lite**, local (`scripts/characters/cutout.py`) | free | BiRefNet on Replicate (≈ $0.002) |
| Narration and character lines | **ElevenLabs Multilingual v2** with timestamps | $0.08 / 1,000 characters | Flash v2.5 ($0.04) for drafts; v3 for more acting (check the timestamps endpoint works with it first) |
| Sound kit | **synthesised in code** (`scripts/characters/sfx.ts`) | free | ElevenLabs sound effects ($0.12 / minute) |
| Motion, phone UI, captions, render | **Remotion**, local | free | — |
| AI clip from a still (rare) | **Wan 2.2 I2V** on SiliconFlow, `Wan-AI/Wan2.2-I2V-A14B` | $0.29 / 5 s 720p | Replicate `wan-video/wan-2.2-i2v-fast` $0.11 (720p, end frame); Seedance 1 Pro Fast $0.125 (720p) / $0.30 (1080p); Kling 2.5 Turbo Pro $0.35 |

ElevenLabs is billed against the subscription's credits; the dollar figures are the API rates, for comparison.

## What we learned testing (27 Nov 2026)

- **Qwen-Image-Edit on SiliconFlow stamps a visible "AI生成" label** in the corner, even with
  `X-Enable-Watermark: 0` (that header only works on the China endpoint). It also ignored half of a multi-part edit.
  The cut-out drops the label because it sits on the background, but don't use Qwen for masters.
- **FLUX.1 Kontext pro** edits cleanly (no label) but repainted the R's arms teal and kept the wrong sneakers.
- **FLUX.2 pro** with the old image as `input_image` and a full written description got every bible detail right
  (no cap, white sneakers with teal soles, the wink, emerald to cyan) at $0.03, with a plain white background that
  cuts out cleanly. It is the default.
- Describe the whole character every time (the prompts in `character-bible.md`), not just the change: the models
  keep identity much better from a full description plus the reference than from "change X".
- Side views break the R's silhouette (it stops reading as an R). Ask for front or three-quarter views.
- FLUX.2 pro and flex on SiliconFlow return 1024×1024 whatever `image_size` says, and save JPEG. Scenes are square:
  the renderer crops the band it needs (`sceneY`). A reference image that carries a watermark can get it copied into
  the output; use a clean pose as the reference.
- ElevenLabs `eleven_v3` works with the timestamps endpoint and takes acting tags (`[smug]`); its `stability` must be
  0, 0.5 or 1. Music: `POST /v1/music` with `music_length_ms` and `force_instrumental: true`.

## Cost per video

| Item | Typical | This repo's first video (how-it-works-us) |
|---|---|---|
| Voice: 600–900 characters | $0.05–$0.07 | $0.05 (595 characters) |
| Music: one composed bed per video | billed from the ElevenLabs plan's music credits; price not checked yet (the key can't read the account) | — |
| New poses: 0–5 at $0.03 + retries | $0–$0.20 | $0.26 once: 8 images while fixing the R and Ghosted masters |
| AI clips: usually none | $0 (or $0.29 each) | $0 |
| Sound, motion, render | $0 | $0 |
| **Total** | **$0.05–$0.35 + the music credits** | **≈ $0.31**, and $0.05 for each further video with the same cast |

Re-rendering after a script change costs nothing for unchanged lines (they're cached by text and voice).
