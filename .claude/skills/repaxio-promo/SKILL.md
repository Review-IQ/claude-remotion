---
name: repaxio-promo
description: Generate an on-brand Repaxio pillar promo video (Loyalty / Reputation / Marketing / Engagement) with the auto-promo pipeline. Use when the user says "create a video for the <pillar> pillar", "make a Repaxio <pillar> promo", or wants another pillar video matching the existing ones. Encodes the locked conventions — Rachel voice, "Repaxio" pronunciation trick, three render sizes, per-pillar theme color, and the --script authoring workflow.
---

# Repaxio Pillar Promo Videos

Repaxio (by FoundHex) is an "AI-Native Customer Growth Platform for Local Businesses" with four product pillars. Each gets a cinematic, all-AI-B-roll promo built on this repo's `src/auto/` pipeline. **All pillar videos must match each other** in voice, logo, structure, pronunciation, and the three output sizes. This skill captures those locked conventions so a new pillar video looks like it came from the same studio.

## The real product source (research here, NOT the website)

The actual Repaxio app lives at **`C:\myStuff\Review\Review-BE`** (`ReviewHub.sln`). Read it to ground a pillar's features — `repaxio.com` is a client-rendered SPA (WebFetch only sees the title) and the app is behind login. Azure DevOps MCP tools are auth-denied.

- Frontend per pillar: `client/src/pages/<pillar>/` + `client/src/components/<pillar>/`
- Backend: `src/ReviewHub.Core/Entities/...` + `src/ReviewHub.Infrastructure/Services/...`

## Pillars & theme colors

| Pillar | `themeId` | Accent | What it is |
|---|---|---|---|
| Loyalty | `repaxio` | pink `#ec4899` | QR rewards, points/tiers, referrals |
| Reputation | `repaxio-reputation` | amber `#f59e0b` | Review monitoring + AI replies |
| Marketing | `repaxio-marketing` | violet `#8b5cf6` | AI social media manager (Composer, Reels/Stories, calendar, inbox, analytics) |
| Engagement | `repaxio-engagement` | emerald `#10b981` (proposed) | Conversational SMS/WhatsApp/email, campaigns, CRM replacement |

Each pillar has a theme in `src/auto/theme.ts` with its accent color + a `visualStylePrompt` (appended to every AI clip prompt for cohesion). End the style prompt with `no text, no signage, no readable text` AND rely on the Wan `negative_prompt` (in `providers/wan.ts`) — but know this only REDUCES gibberish. See **Real text & no gibberish** below for the actual guarantee.

## Real text & no gibberish (REQUIRED — read this)

AI video models (Wan/Veo) **cannot render legible text** — they hallucinate garbled pseudo-text onto any screen, phone, sign, or label in frame, no matter what the prompt says. The `negative_prompt` + "no text" suffix reduce it but never eliminate it. So:

- **Never rely on the footage for any text.** Footage is cinematic, text-free background only.
- **Real product text is drawn by Remotion via the scene `overlay` field** (defined in `manifest.ts`, threaded through `pipeline/types.ts` → `assemble.ts`, rendered in `AutoPromo.tsx`). Overlays are crisp, on-brand, frosted-glass UI cards composited over the clip — positioned over the device/screen region so they also **cover** any residual gibberish. A `FootageSoftener` (blur + dark veil) sits behind the overlay for depth-of-field and to hide stray garbled text.
- Overlay kinds available: `chat` (bubbles `{from:"us"|"them", text}`), `cards` (`{badge?, title, subtitle?}` — inbox/timeline), `kpis` (`{value, label}` tiles), `chips` (string pills). Add to any video scene in the `.script.json`:
  ```json
  "overlay": { "kind": "kpis", "items": [{"value":"98%","label":"Open rate"}] }
  ```
- Author overlays with **real English** matching the real product UI. Intro/problem scenes (atmospheric people shots, no screens) usually need no overlay.

## Locked conventions

### Voice — ElevenLabs Rachel
Always set `"voiceId": "21m00Tcm4TlvDq8ikWAM"` in the brief (it's also the pipeline `DEFAULT_VOICE_ID`, but set it explicitly so it can't drift).

### "Repaxio" pronunciation
ElevenLabs mispronounces "Repaxio". **Anywhere the name is SPOKEN in narration, write the phonetic "Reppaxio"** (double-p), then map it back in the caption with `captionFixups` on that scene:
- Spoken product name → `narration: "...Reppaxio Marketing..."` + `"captionFixups": [{ "match": ["Reppaxio"], "replace": "Repaxio" }]`
- Spoken URL → `narration: "...at Reppaxio dot com."` + `"captionFixups": [{ "match": ["Reppaxio", "dot", "com"], "replace": "Repaxio.com" }]`

On-screen `heading`/`subheading` text is NOT a caption — write "Repaxio" normally there. Caption matching is case/punctuation-insensitive; a single-word `match` array works.

### Authoring — hand-write the script, don't let Claude generate it
Each pillar has **two** files in `briefs/`:
- `briefs/repaxio-<pillar>.json` — the brief (product, valueProp, 3-5 features, cta, themeId, voiceId, logo, music).
- `briefs/repaxio-<pillar>.script.json` — the exact scene list (frames + narration), reviewed with the user before rendering.

The pipeline's `--script` flag feeds the script file in, overriding Claude generation (priority in `generate.ts`: `--script` > dry-run template > Claude). This means **no `ANTHROPIC_API_KEY` is needed** and the frames render exactly as authored.

### Script structure (~32-34s, 8 scenes)
`intro` (center, product + value prop) → `problem` (lower-third) → 4-5 `feature` scenes (left) → optional `social-proof` (lower-third, e.g. analytics/results) → `cta` (center, slide, `showLogo: true`).
- Narration: ONE short sentence per scene. **Keep it ≤ ~12 words** — Wan AI clips are a fixed **5 seconds**; longer VO holds on the clip's last frame.
- Video scenes: `"visual": { "kind": "video", "source": "ai", "prompt": "<cinematic camera/subject/lighting/mood>, ..., no text, no signage, no readable text" }`, plus an `overlay` for any real text (see Real text section).
- **The CTA is ALWAYS `"visual": { "kind": "slide" }` — a themed Remotion end card, NEVER a Wan clip.** It costs $0 and shows a crisp logo + headline. Do not let the CTA become an AI video.

### Brand assets (same for every pillar)
```json
"brandAssets": { "logo": "images/repaxio-logo.svg", "logoSize": 200 },
"musicSrc": "audio/sample-music.mp3",
"footageMode": "ai", "videoProvider": "wan", "targetSeconds": 34, "preset": "Landscape-1080p"
```

## Rendering — three sizes (every pillar gets all three)

Render each pillar in **Landscape, Square, and Portrait** 1080p:

```bash
# Landscape (brief default)
pnpm generate --brief briefs/repaxio-<pillar>.json --script briefs/repaxio-<pillar>.script.json
# Square (16:9 — REUSES landscape footage cache, no new footage spend)
pnpm generate --brief briefs/repaxio-<pillar>.json --script briefs/repaxio-<pillar>.script.json --preset Square-1080p
# Portrait (9:16 — generates fresh vertical clips, ~$2 Wan)
pnpm generate --brief briefs/repaxio-<pillar>.json --script briefs/repaxio-<pillar>.script.json --preset Portrait-1080p
```

Outputs: `out/repaxio-<pillar>-<preset>.mp4` (+ `.manifest.json`).

### Footage is generated ONCE — all sizes crop from it (no repeat SiliconFlow)
Footage is generated a single time at the **16:9 master** and cached under `public/footage/<slug>/16x9/`. **Every** preset (Landscape, Square, Portrait) renders from that same set — the renderer's `object-cover` crops 16:9 down to 1:1 or 9:16 locally. So all three sizes cost **one** footage batch (~$2), not three. (`footage.ts` `clipRel` always points to `16x9` and forces 16:9 generation; the renderer crops.)
- **Do NOT regenerate per aspect** — that was the old behavior and it doubled cost (a 9:16 Portrait re-billed Wan). Fixed now; keep it that way.
- Re-runs reuse cached clips (`footage.ts` skips if the file exists), so re-rendering after a code/overlay/script change is **$0 new Wan** — only local CPU + cents of ElevenLabs VO (re-recorded each run, slight timing variance).
- Delete `public/footage/<slug>/` to force full regeneration.

**Opt-in: native vertical Portrait (`--native-aspect`).** Cropping 16:9 → 9:16 trims the sides. When a Portrait cut needs proper vertical framing, add `--native-aspect` to the Portrait render only: it generates a separate 9:16 clip set (cached in `9x16/`) — **costs one extra ~$2 Wan batch**, so it's deliberate, not default. Real text still comes from overlays; the strengthened `negative_prompt` keeps the native footage cleaner.
```bash
pnpm generate --brief briefs/repaxio-<pillar>.json --script briefs/repaxio-<pillar>.script.json --preset Portrait-1080p --native-aspect
```
If regenerating to clear old gibberish clips, delete `public/footage/<slug>/9x16/` first so they rebuild with the current prompts.

## Costs & gotchas
- Per all-AI pillar: **~$2 Wan footage total for ALL THREE sizes** (one 16:9 master, cropped for Square/Portrait) + cents of ElevenLabs. No Claude cost when using `--script`. (Historically Portrait doubled this — that bug is fixed; if you ever see Wan generating during a Portrait render, the single-master change in `footage.ts` regressed.)
- Real product text comes from Remotion `overlay`s, NOT the footage — AI video renders gibberish text. Always add overlays to feature scenes.
- CTA is a `slide`, never a Wan clip ($0).
- **Local render must stay `RENDER_CONCURRENCY=1`** (Windows OffthreadVideo hangs at scene cuts with >1 worker). Don't run two renders simultaneously.
- No system ffmpeg — use `pnpm exec remotion ffmpeg|ffprobe`.
- Keys in `.env`: `ELEVENLABS_API_KEY` + `SILICONFLOW_API_KEY` are required for a live all-AI run.

## Workflow for a new pillar
1. Read the pillar's code under `C:\myStuff\Review\Review-BE` to get the real feature set.
2. Add a `repaxio-<pillar>` theme (accent color + visualStylePrompt) to `src/auto/theme.ts`.
3. Write `briefs/repaxio-<pillar>.json` (brief) using the locked brand assets + Rachel voice.
4. Write `briefs/repaxio-<pillar>.script.json` (8-scene storyboard) — apply the "Reppaxio" pronunciation trick. **Show the storyboard to the user for approval before spending.**
5. Render all three sizes (commands above). Verify each MP4 with `remotion ffprobe`.
