---
name: repaxio-video-studio
description: Create research-backed Repaxio marketing videos with the Remotion auto-pipeline — short-form social/ads AND pillar promos, grounded in an evidence-based product/ICP/positioning/competitor analysis and a 90-day video plan. Use when the user says "make a Repaxio video", "create a video for <ICP/pillar/competitor angle>", "make this week's videos", "build the <Podium/Birdeye switch / QR review / WhatsApp> ad", or asks anything about Repaxio's positioning, ICP, competitors, or video strategy. Encodes hard guardrails (no review-gating/compliance-illegal claims, no "AI-native" hook, no false self-serve/free-plan promises) plus the locked pipeline conventions (Rachel voice, "Reppaxio" pronunciation, overlay text, slide CTA, three sizes from one footage batch).
---

# Repaxio Video Studio

Turn Repaxio's real story into on-brand marketing videos. This skill pairs an **evidence-based growth-intelligence library** (reverse-engineered from the actual `Review-BE` codebase + web research, in `reference/`) with the **proven Remotion auto-pipeline** in this repo, so every video is both *strategically right* and *technically renderable*.

It is the strategy-driven superset of the older `repaxio-promo` skill: that skill makes the four 32–34s pillar promos; this one makes the full program — short-form ads, switch/comparison videos, vertical demos, India/WhatsApp, founder POV, plus those promos — off a 90-day plan.

## What's the real product (read this — it overturns the brief)

The evidence contradicts the "four equal pillars / AI-Native Customer Growth Platform" framing. **Repaxio is a reputation-first (review-management) platform with Loyalty, Engagement/messaging, and Marketing as bolt-on growth modules** on one shared customer DB. Code namespace is literally `ReviewHub.*`; the Marketing pillar ships **OFF by default (Beta)**. Its defensible wedges are: **transparent price vs contract-trap incumbents ($79/$169/$399 US; ₹2,999/₹6,499/₹14,999 IN, code-verified), a review-growth engine that *gets* reviews (not just monitors), dual-geo US+India, and a unified customer record.** Full detail + confidence levels in `reference/`.

## ⛔ Hard guardrails — NEVER write a script that violates these

1. **No review-gating / incentive language.** Never "send happy customers to Google," "only your happiest customers leave reviews," or "earn points/discount for a review." These are now **FTC ($53,088/violation) and Google-banned**. Repaxio's own `SmartRoutingConfig.tsx` currently *does* gate, so **all compliance-themed videos (Pillar C, marked 🔒) are BUILD-BUT-HOLD-PUBLISH** until that product feature is fixed.
2. **Never lead with "AI-native."** It's table stakes — Birdeye headlines the identical phrase. Use AI as a *how*, not the *what*.
3. **No false promises.** Don't claim a free plan, self-serve/instant signup ("live in minutes"), listings/NAP sync, LinkedIn/YouTube publishing, or a shipped "AI agent" — all are stubbed/absent. CTAs say **"Start your trial,"** never "sign up free."
4. **Pronunciation:** every spoken "Repaxio" → write **"Reppaxio"** + add `captionFixups`. (On-screen text stays "Repaxio".)
5. **Real text only via overlays**, never the AI footage (it renders gibberish). CTA is always a `slide`.

When in doubt, prefer claims that are **code-verified** (pricing, month-to-month, texting-included) over aspirational ones.

## Reference library (the research — `reference/`)

| File | What it answers |
|---|---|
| `GROWTH-INTELLIGENCE-REPORT.md` | **Start here.** Exec summary, 90-day growth plan, highest-ROI, risks, next steps, + index to all docs. |
| `00-product-and-features.md` | What Repaxio actually does; true category; full feature inventory (built vs stub). |
| `01-icp-and-problems.md` | Ranked ICPs w/ confidence (auto-repair, salons, restaurants, India, med spa…), problems, outcomes, objections. |
| `02-positioning-and-messaging.md` | 6 ranked positioning options, messaging pillars, customer-language swipe file, honesty guardrails. |
| `03-competitors-and-market.md` | Competitor matrix (Podium, Birdeye, Weave, GoHighLevel, AiSensy…), where Repaxio wins/loses, market. |
| `04-content-and-seo.md` | Keyword/content opportunities ranked by traffic/lead/revenue/difficulty; best short-video themes. |
| `05-video-strategy-90day.md` | **The video plan:** 6 content pillars, the 39-video calendar, and a detail card per video (goal/ICP/hook/core msg/CTA/why+evidence/format/theme/preset/length). |
| `06-brand-and-pipeline.md` | **The production contract:** brand kit, themes, overlay system, render commands, costs, gotchas. |
| `_evidence/01–05` | Raw findings (frontend, backend, internal docs, web competitors, customer voice) with file/URL citations. |

`formats/FORMATS.md` — 11 copy-paste, schema-correct `script.json` skeletons (problem-agitate-solve, feature-demo, comparison, objection-handler, testimonial, listicle, founder-POV, hook-explainer, seasonal-local, retargeting-offer, pillar-promo).

## How to make a video (the loop)

1. **Pick the video.** If the user names one ("the Podium switch ad", "QR review demo", "this week's videos"), find it in `05-video-strategy-90day.md` (§3 calendar, §4 detail cards). If it's a new idea, choose the closest **content pillar (A–F)**, **ICP** (`01`), and **format** (`formats/FORMATS.md`). Check it against the ⛔ guardrails — if it's a 🔒 compliance video, build it but flag hold-publish.
2. **Ground the feature.** When the script demos a capability, confirm it's real by reading `C:\myStuff\Review\Review-BE` (`reference/00` + `06` §0 say where) so overlays mirror the actual UI. Don't dramatize features that are stubbed/Beta.
3. **Author the two files** in `briefs/`: `<file>.json` (brief — set a unique kebab **`name`** field that names the output `out/<name>-<preset>.mp4`, plus brand kit, theme, preset, voice from `06` §2) + `<file>.script.json` (scenes — copy the format skeleton, fill narration/headings/overlays from the detail card, apply the "Reppaxio" trick).
4. **Show the storyboard for approval BEFORE rendering.** Present the scene-by-scene script (narration + on-screen text + visual intent + which claims are code-verified). This is the cost gate — everything before it is free.
5. **Render** per `06` §5: Landscape first, then Square + Portrait (all from one ~$2 Wan footage batch). `pnpm exec remotion ffprobe out/<file>.mp4` to verify each.
6. Output lands in `out/<slug>-<preset>.mp4` (next to the 12 existing promos). Re-renders after script tweaks are **$0 new footage**.

## Defaults & conventions (from `06-brand-and-pipeline.md`)
- `pnpm` only. Voice = ElevenLabs **Rachel** (`21m00Tcm4TlvDq8ikWAM`). Logo `images/repaxio-logo.svg`. 60fps.
- Theme per primary pillar: `repaxio-reputation` (amber) · `repaxio-marketing` (violet) · `repaxio-engagement` (emerald) · `repaxio` (pink/loyalty). Generic: `midnight`/`aurora`/`daylight`.
- One short sentence per scene (≤ ~12 words; Wan clips ~5s). Overlay kinds: `chat` · `cards` · `kpis` · `chips`.
- **Burned-in captions are OFF by default** (`brief.captions:false`) — the user adds captions at posting time. The real on-screen message lives in `heading`/`subheading` + `overlay`. Set `"captions": true` only if explicitly asked. Every render emits a matching `out/<name>-<preset>.srt` to upload alongside.
- `RENDER_CONCURRENCY=1` locally (Windows). Required `.env` keys: `ELEVENLABS_API_KEY`, `SILICONFLOW_API_KEY`.

## Strategy questions (no video needed)
Because the research lives here, answer positioning/ICP/competitor/content questions directly from `reference/` — cite the doc + confidence, and surface the assumption-challenging findings (reputation-first, not 4 pillars; compliance landmine; "AI-native" is me-too) rather than parroting old marketing copy.
