# Auto-Promo Pipeline — Verified API Contracts

Reference for the automated SaaS-promo generator (brief → script → voiceover →
footage → manifest → render). Contracts below were researched against official
docs in June 2026 and adversarially re-verified; **corrections from verification
are folded in**. Keys live in `.claude/settings.local.json` today; move to env
vars (`ELEVENLABS_API_KEY`, `REPLICATE_API_TOKEN`, `PEXELS_API_KEY`) for the CLI.

The renderer (`src/auto/AutoPromo.tsx`) is a pure function of a manifest
(`src/auto/manifest.ts`). Each stage below writes part of that manifest.

---

## 1. ElevenLabs — Text-to-Speech WITH timestamps (voiceover + captions in one call)

This single call yields the audio **and** the timing — so we get scene duration
and word-level captions for free, no Deepgram round-trip for AI narration.

- **POST** `https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/with-timestamps`
- **Auth header:** `xi-api-key: <raw key>` — **NOT** `Authorization`/`Bearer`. (Wrong header = silent 401.)
- **Body:** `{ text }` is the only required field. `model_id` defaults to `eleven_multilingual_v2` (supports timestamps; so do `eleven_turbo_v2_5`, `eleven_flash_v2_5`). Optional `voice_settings { stability, similarity_boost, style, use_speaker_boost, speed }`.
- **Query:** `output_format` default `mp3_44100_128`.
- **Response (exact names):**
  ```jsonc
  {
    "audio_base64": "<base64 audio, NOT a URL>",
    "alignment":            { "characters": [...], "character_start_times_seconds": [...], "character_end_times_seconds": [...] },
    "normalized_alignment": { "characters": [...], "character_start_times_seconds": [...], "character_end_times_seconds": [...] }
  }
  ```
  Three **parallel, equal-length** arrays, one entry **per character**, times in **seconds**.

**Gotchas**
- `audio_base64` is base64 → `Buffer.from(audio_base64, "base64")`, write `.mp3`.
- There is **no `words[]`** — derive words yourself by splitting the character arrays on whitespace.
- Use **`alignment`** if captions must show the *original* text verbatim; `normalized_alignment` tracks what was *spoken* after normalization (`"$5"→"five dollars"`) and may differ in length. Both share the same timeline.
- `alignment`/`normalized_alignment` can each be `null` — guard.
- Changing `speed`/`style`/`stability` shifts all timestamps — never reuse old timings.
- Rate limit is by **concurrency**, not RPM (Free 2 … Pro 10). 429 = `too_many_concurrent_requests` → concurrency-limited queue + backoff.
- These word timings drop straight into `src/components/Caption.tsx` (`{ text, start, end }`, seconds) and a scene's `captionWords`.

```ts
const a = data.alignment ?? data.normalized_alignment; // prefer alignment for verbatim captions
// group parallel arrays on whitespace -> [{ text, start, end }]
```

Sources: elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps

---

## 2. Replicate — Veo 3.1 (primary footage; "heavily AI" engine)

- **POST** `https://api.replicate.com/v1/models/google/veo-3.1-fast/predictions` (full quality: `.../google/veo-3.1/predictions`). Official models → **omit `version`**; all inputs go under top-level `input`.
- **Auth:** `Authorization: Bearer <REPLICATE_API_TOKEN>` (token starts `r8_`), `Content-Type: application/json`. Optional `Prefer: wait` (best-effort, ≤60s).
- **Input fields:** `prompt`, `aspect_ratio` (`"16:9"|"9:16"`), `duration` (**integer 4|6|8 sec; 8 = MAX per clip**), `resolution` (`"720p"|"1080p"`; 1080p ≈ 16:9 only), `generate_audio` (bool, native synced audio), `negative_prompt`, `seed`, `image` (first/seed frame), `last_frame` (target end frame), **`reference_images`** (array, up to 3 — **supported on the fast model**; verification corrected the earlier "full-model-only" claim).
- **Output:** a **single mp4 URL string** (not an array — don't assume `output[0]`). 24 fps, audio muxed in. `replicate.delivery` URLs **expire ~1h → download promptly**.
- **Polling:** create returns `status: "starting"`; poll `urls.get` until `succeeded|failed|canceled`. `Prefer: wait` rarely finishes in time (gen ~60–90s) — still poll.

**Consistency strategy (the central problem for "mostly AI"):**
1. Reuse one **`seed`** across all clips.
2. Pass `reference_images` (logo/product/character, up to 3) on every clip.
3. **Chain:** extract clip N's last frame (`ffmpeg -sseof -0.1 -i clipN.mp4 -frames:v 1 q.png`), host it, pass as clip N+1's `image`.
4. The theme's `visualStylePrompt` is appended to every `prompt`.
5. Final unifier: the `GradeOverlay` color wash in `AutoPromo`.

**Cost (verify on live model page):** veo-3.1-fast ≈ **$0.15/sec ⇒ ~$1.20 per 8s clip**; full veo-3.1 ≈ 2×. A 30s promo of mostly-AI footage ≈ 4–5 clips ≈ **$5–6** + ~5–10 min generation.

Sources: replicate.com/google/veo-3.1-fast · replicate.com/docs/reference/http

---

## 3. Pexels — Video search (stock fallback / filler footage)

- **GET** `https://api.pexels.com/v1/videos/search` — **the `/v1/` prefix is required** (verification corrected a missing-`/v1/` bug).
- **Auth:** `Authorization: <raw key>` — raw key as the literal value, **no `Bearer`/scheme**.
- **Query:** `query` (required), `orientation` (`landscape|portrait|square`), `size` (`large|medium|small` = min source res; `medium` ≈ Full HD), `per_page` (default 15, max 80), `page`.
- **Response:** `{ page, per_page, total_results, videos: [...] }`. Each video → `video_files[]` with `{ quality: "sd"|"hd"|"hls", file_type, width, height, fps?, link }`.
- **Pick the file:** filter `file_type === "video/mp4"` and `quality !== "hls"`, then choose the `height` closest to 1080. **Download URL is `link`** (not `url` — `url` is the web page). `quality: "uhd"` is **not** a documented value (4K appears as `"hd"`); `fps`/`size` are optional — treat as maybe-absent.
- **Limits:** 200 req/hr, 20k/mo (headers `x-ratelimit-*`, lowercase).
- **Attribution:** link to Pexels + credit `Video by <user.name> on Pexels` (`video.url`).

Sources: pexels.com/api/documentation

---

## 4. Remotion — programmatic render from the manifest (`inputProps`)

The manifest **is** `inputProps`. `AutoPromo` already derives duration/size via
`calculateAutoPromoMetadata`, so the CLI/Node renderer just passes the manifest.

**CLI (works today on Windows — pass a file, inline JSON quoting is unsupported in PS):**
```
pnpm exec remotion render AutoPromoSample out/video.mp4 --props=./manifest.json --codec=h264
```
Render flags learned the hard way on this machine: **`--timeout=120000 --concurrency=4`**
(default 28s `delayRender` timeout at concurrency 8 makes `OffthreadVideo`
frame-extraction time out).

**Node API (for the Phase-4 CLI orchestrator):**
```ts
import path from "path";
import { bundle } from "@remotion/bundler";
import { selectComposition, renderMedia } from "@remotion/renderer";

const serveUrl = await bundle({ entryPoint: path.join(process.cwd(), "src/index.ts") });
const composition = await selectComposition({ serveUrl, id: "AutoPromoSample", inputProps: manifest });
await renderMedia({ composition, serveUrl, codec: "h264", outputLocation: "out/video.mp4", inputProps: manifest });
```
- Pass `inputProps` to **both** `selectComposition` and `renderMedia`.
- `inputProps` must be plain JSON (no functions/Dates) — it crosses into the browser bundle. It merges **over** `defaultProps` (shallow, top-level).
- `calculateMetadata({ props })` returns `durationInFrames/fps/width/height` from the manifest — already implemented.

**Scale later:** `renderMediaOnLambda` — `deploySite()` → `serveUrl`, `deployFunction()` → `functionName`; here `composition` is the **id string**, not a VideoConfig. AWS creds via `REMOTION_AWS_ACCESS_KEY_ID/_SECRET` env vars.

Sources: remotion.dev/docs/renderer · /docs/calculate-metadata · /docs/lambda/rendermediaonlambda

---

### Known render gotchas (from Phase 0)
- **Looping `<Audio loop>`** makes Remotion probe the bed's duration via headless Chrome and **times out** in render. Pre-probe duration with `ffprobe` and bake it into the manifest, or keep `loop:false` (current sample). 
- Raise `--timeout` and lower `--concurrency` whenever `OffthreadVideo` "Fetching … from server" times out.

---

## 5. SiliconFlow — Wan 2.2 (the cheap DEFAULT video provider)

Pluggable alternative to Veo, ~4× cheaper. Wired as the `wan` provider
(`src/auto/pipeline/providers/wan.ts`). **Async submit → poll.**

- **Auth:** `Authorization: Bearer <SILICONFLOW_API_KEY>`, `Content-Type: application/json`.
- **Base:** `https://api.siliconflow.cn/v1` (global; `.com` is being phased out, `api-st.siliconflow.cn` is the overseas failover).
- **Submit:** `POST /video/submit` → `{ "requestId": "..." }` (only field).
- **Poll:** `POST /video/status` (**POST, not GET**) body `{ "requestId": "..." }` → `{ status, reason, results: { videos: [{ url }] } }`. Output mp4 at **`results.videos[0].url`**.
- **Status enum (case-sensitive):** `Succeed` | `InQueue` | `InProgress` | `Failed`.
- **Request body:** `model`, `prompt`, `image_size` (`"1280x720"` | `"720x1280"` | `"960x960"` — note: **not** `size`/`resolution`/`aspect_ratio`), `negative_prompt?`, `seed?`. For I2V models add `image` (base64 **data-URI**, not a URL).
- **Model ids (exact casing, `Wan-AI/` prefix):** `Wan-AI/Wan2.2-T2V-A14B` (default), `Wan-AI/Wan2.2-I2V-A14B`, `Wan-AI/Wan2.1-T2V-14B-720P(-Turbo)` (deprecated). 

**Gotchas / constraints**
- Clips are a **fixed 5 seconds** (no `duration` field) and **720p max**. Keep per-scene narration ≤5s, or the clip ends before the voiceover.
- **Silent** — Wan 2.1/2.2 produce no audio (perfect: we add ElevenLabs + music). Native audio only exists in **Wan 2.5/2.6, which are NOT on SiliconFlow** (they live on Alibaba DashScope / fal / Atlas Cloud).
- Output URL valid **~1h**, results must be fetched within **~10 min** of submit → download immediately (the provider does).
- **Pricing (2026):** Wan2.2 **$0.29/clip**, Wan2.1 **$0.21/clip** (flat per 5s clip). vs Veo ~$1.20/8s.

### Provider comparison (footageMode "ai")
| Provider | Cost | Res | Clip | Audio | Best for |
|---|---|---|---|---|---|
| `wan` (SiliconFlow) | ~$0.29 | 720p | 5s | no | cheap graded background b-roll (default) |
| `veo` (Replicate) | ~$1.20 | 1080p | 4/6/8s | no* | premium hero shots |
| MiniMax/Hailuo (not yet wired) | ~$0.10–0.56 | up to 1080p | 6/10s | no | mid-tier quality |

\*Veo can emit audio; we disable it. To add MiniMax later: 3-call async flow on `https://api.minimax.io/v1` — `POST /video_generation` → `task_id`; `GET /query/video_generation?task_id` → `file_id`; `GET /files/retrieve?file_id` → `file.download_url`. Models `MiniMax-Hailuo-02`, `MiniMax-Hailuo-2.3(-Fast)`.
