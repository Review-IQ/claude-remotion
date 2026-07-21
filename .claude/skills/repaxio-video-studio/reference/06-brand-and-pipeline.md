# Brand System & Production Pipeline (the "how to actually build it" doc)

This is the technical contract for turning a strategy idea into a finished, on-brand Repaxio MP4 with the Remotion auto-pipeline at `C:\myStuff\Remotion\claude-remotion`. The strategy docs (00–05) decide *what* to make and *why*; this doc decides *how* it renders. Everything here is locked — matching it is what makes every Repaxio video look like it came from one studio.

> Proven: `out/` already contains 12 rendered Repaxio promos (4 pillars × Landscape/Square/Portrait). The pipeline works; don't reinvent it.

---

## 1. The mental model

A video is **data, not code**: a `brief.json` + a `script.json` → one render command → an MP4 (+ a `.manifest.json`). The same renderer (`src/auto/AutoPromo.tsx`) consumes every manifest. To make a new video you author two small JSON files; you almost never touch `.tsx`.

```
brief.json ─┐
            ├─► generate.ts ─► script ─► ElevenLabs VO + captions ─► Wan AI footage ─► manifest ─► Remotion render ─► out/<slug>-<preset>.mp4
script.json ┘   (--script overrides Claude generation; deterministic, no ANTHROPIC_API_KEY needed)
```

Author the `script.json` by hand and pass `--script` so frames render exactly as written and there is **no Claude/LLM cost** at render time.

---

## 2. Brand kit (identical for every Repaxio video)

```json
"brandAssets": { "logo": "images/repaxio-logo.svg", "logoSize": 200 },
"musicSrc": "audio/sample-music.mp3",
"voiceId": "21m00Tcm4TlvDq8ikWAM",        // ElevenLabs "Rachel" — set explicitly so it can't drift
"footageMode": "ai", "videoProvider": "wan",
"preset": "Landscape-1080p", "targetSeconds": 34,
"captions": false
```

All videos run at **60fps**. Logo lives at `public/images/repaxio-logo.svg`.

### Captions are OFF by default
`brief.captions` defaults to **false** — videos render with **no burned-in CC**. The user adds captions at posting time (every social platform auto-captions, and hardcoded CC can cover footage/overlays). Set `"captions": true` only when an always-on baked-in caption is explicitly requested. The on-screen `heading`/`subheading` and `overlay` cards are the real message and are always shown regardless.

**Every render still emits a sidecar `out/<name>-<preset>.srt`** (one cue per scene, word-timed to that render's voiceover) so captions can be uploaded separately when posting — clean video + optional captions, best of both.

### ⚠️ `name` — the ONE per-video field (REQUIRED), names the output
Every brief MUST set a unique **`name`** (kebab-case of the video title), e.g. `"name": "turn-one-visit-into-ten"`. It drives the output filename `out/<name>-<preset>.mp4` and the per-video asset caches (`public/footage/<name>`, `public/audio/<name>`).

```json
"product": "Repaxio Loyalty",
"name": "turn-one-visit-into-ten",   // ← unique per video
```

If you omit it, the slug falls back to `slugify(product)` (e.g. `repaxio-loyalty`) — so **two videos for the same pillar would overwrite each other's MP4 and share the wrong footage cache.** Always set `name`. (Implemented in `pipeline/brief.ts` + `generate.ts`: `slug = slugify(brief.name ?? brief.product)`.)

### Pillar themes (`src/auto/theme.ts`)
Pick the theme that matches the video's primary pillar — its accent color + `visualStylePrompt` are appended to every AI clip for a cohesive look.

| Pillar | `themeId` | Accent | Mood / style prompt gist |
|---|---|---|---|
| Loyalty | `repaxio` | pink `#ec4899` | warm cozy cafe/retail, soft natural light |
| Reputation | `repaxio-reputation` | amber `#f59e0b` | trustworthy, golden, professional |
| Marketing | `repaxio-marketing` | violet `#8b5cf6` | social-media energy, cool violet/indigo |
| Engagement | `repaxio-engagement` | emerald `#10b981` | friendly conversational, fresh emerald/teal |

Generic themes also exist (`midnight`, `aurora`, `daylight`) for non-pillar / cross-product videos. To add a new theme, append to `THEMES` in `theme.ts` (accent color + a `visualStylePrompt` ending in `no text, no signage, no readable text`).

---

## 3. The #1 rule: AI footage cannot render legible text

Wan/Veo **hallucinate garbled pseudo-text** onto any screen, phone, sign, or label in frame — no prompt fixes it; the `negative_prompt` only *reduces* it. Therefore:

- **Footage is cinematic, text-free background only.** Never rely on it for any word, number, logo, or UI.
- **Every real word of product text is drawn by Remotion via the scene `overlay`** — crisp, on-brand, frosted-glass cards composited over the clip, positioned over the device/screen region so they also *cover* residual gibberish.
- End every AI `prompt` with `..., no text, no signage, no readable text`.

### Overlay kinds (put real text here)
```json
"overlay": { "kind": "chat",  "title": "Optional", "bubbles": [ {"from":"them","text":"Any availability Saturday?"}, {"from":"us","text":"Yes — 2pm works. Book here ✨"} ] }
"overlay": { "kind": "cards", "title": "Optional", "cards": [ {"badge":"Google","title":"★★★★★ \"Best haircut in town\"","subtitle":"Auto-reply sent"} ] }
"overlay": { "kind": "kpis",  "items": [ {"value":"+312","label":"New reviews"}, {"value":"4.9★","label":"Avg rating"} ] }
"overlay": { "kind": "chips", "title": "Optional", "chips": ["Facebook","Instagram","TikTok","Google"] }
```
- `chat` → Engagement/messaging demos. `cards` → reviews/inbox/timeline. `kpis` → results/social-proof. `chips` → platform/feature lists.
- Author overlays in **real English** that mirrors the actual product UI. Intro/problem scenes (atmospheric people shots, no screens) usually need **no** overlay.

---

## 4. Script structure & rules

Scene roles (`pipeline/types.ts`): `intro · problem · feature · product · social-proof · cta · outro`. Layouts: `center · lower-third · left · fullbleed`. **Max 12 scenes.**

**Pillar promo (~32–34s, 8 scenes):** `intro` (center) → `problem` (lower-third) → 4–5 `feature` (left, each with an overlay) → optional `social-proof` (lower-third, kpis) → `cta` (center, slide, `showLogo:true`).

**Short-form social (~15–25s, 4–6 scenes):** hook beat → 1–3 value beats → CTA slide. Use Portrait.

Rules:
- **One short sentence of narration per scene, ≤ ~12 words.** Wan clips are a fixed ~5s; longer VO holds on the last frame.
- Each video scene: `"visual": { "kind": "video", "source": "ai", "prompt": "<camera + subject + lighting + mood>, ..., no text, no signage, no readable text" }` plus an `overlay` for any real text.
- **The CTA is ALWAYS `"visual": { "kind": "slide" }`** — a themed end card with crisp logo + headline. NEVER an AI clip. Costs $0.
- Product screenshots can be cut in as `"visual": { "kind": "image", "src": "images/..." }` when you want pixel-accurate UI instead of an overlay.

### "Repaxio" pronunciation trick (REQUIRED)
ElevenLabs mispronounces "Repaxio". **Anywhere the name is SPOKEN, write the phonetic "Reppaxio"** (double-p), then map it back in the caption:
```json
"narration": "Meet Reppaxio Reputation — reviews on autopilot.",
"captionFixups": [ { "match": ["Reppaxio"], "replace": "Repaxio" } ]
```
Spoken URL: `narration: "...at Reppaxio dot com."` + `"captionFixups": [{ "match": ["Reppaxio","dot","com"], "replace": "Repaxio.com" }]`. On-screen `heading`/`subheading` is **not** a caption — write "Repaxio" normally there. Matching is case/punctuation-insensitive. **Keep the spoken "Reppaxio" even with captions off** — it controls the ElevenLabs pronunciation; `captionFixups` only take effect if `captions:true`.

---

## 5. Rendering — three sizes from one footage batch

```bash
# Landscape (brief default) — YouTube, website, LinkedIn
pnpm generate --brief briefs/<name>.json --script briefs/<name>.script.json
# Square 1:1 — feed (Instagram/Facebook). REUSES the landscape footage cache → $0 new footage
pnpm generate --brief briefs/<name>.json --script briefs/<name>.script.json --preset Square-1080p
# Portrait 9:16 — Reels/TikTok/Shorts/Stories. Crops the same 16:9 master → $0 new footage
pnpm generate --brief briefs/<name>.json --script briefs/<name>.script.json --preset Portrait-1080p
```
Output: `out/<name>-<preset>.mp4` (+ `.manifest.json` + a sidecar **`.srt`** caption file), where `<name>` is the brief's `name` field (§2) — e.g. `out/turn-one-visit-into-ten-Portrait-1080p.mp4` + `.srt`.

- **Footage is generated ONCE at the 16:9 master** (cached under `public/footage/<slug>/16x9/`); every preset crops from it via `object-cover`. So all three sizes cost **one** ~$2 Wan batch, not three.
- Re-runs reuse cached clips → re-rendering after a script/overlay/code change is **$0 new Wan** (only local CPU + cents of ElevenLabs VO). Delete `public/footage/<slug>/` to force full regeneration.
- **Opt-in native vertical:** add `--native-aspect` to a Portrait render to generate a true 9:16 clip set (one extra ~$2 batch) when side-cropping ruins framing. Deliberate, not default.

---

## 6. Costs & gotchas (don't get burned)

- **~$2 Wan footage per video for ALL three sizes** + cents of ElevenLabs. No Claude cost with `--script`. (Veo is ~4× Wan; stay on Wan unless a hero shot demands it.)
- **CTA = slide, never a Wan clip** ($0).
- **Local render must stay `RENDER_CONCURRENCY=1`** — Windows OffthreadVideo hangs at scene cuts with >1 worker. Don't run two renders at once.
- No system ffmpeg — use `pnpm exec remotion ffmpeg|ffprobe`. Verify each MP4 with `pnpm exec remotion ffprobe out/<file>.mp4`.
- Required keys in `.env`: `ELEVENLABS_API_KEY` + `SILICONFLOW_API_KEY` (Wan) for a live all-AI run; `PEXELS_API_KEY` only for stock mode.
- **Always show the storyboard (`script.json`) to the user for approval before spending** on footage.
- Use **`pnpm`** for everything (not npm/npx). Don't start the dev server unless asked.

---

## 7. New-video checklist

1. Pick the video from `05-video-strategy-90day.md` (or a fresh idea) → note its **format**, **pillar/theme**, **ICP**, **hook**, **CTA**.
2. Copy the matching skeleton from `formats/FORMATS.md` → fill narration/headings/overlays from the strategy + real product UI (read `C:\myStuff\Review\Review-BE` to ground feature details).
3. Apply the **"Reppaxio"** pronunciation trick on every spoken name/URL.
4. Write `briefs/<file>.json` + `briefs/<file>.script.json` using the locked brand kit — and set the brief's **`name`** field (kebab title) so the output is `out/<name>-<preset>.mp4`, not a pillar-collision.
5. **Get user approval on the storyboard.**
6. Render Landscape → then Square + Portrait (same footage). `ffprobe` each output.
