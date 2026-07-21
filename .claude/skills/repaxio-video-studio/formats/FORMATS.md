# Repaxio Video Format Library

Reusable storyboard patterns. Each one is a *shape* — copy the matching skeleton into `briefs/<name>.script.json`, then fill the narration / headings / overlays from `reference/05-video-strategy-90day.md` and the real product UI. Every skeleton already obeys the locked conventions in `reference/06-brand-and-pipeline.md`:

- One short sentence per scene (≤ ~12 words) — Wan clips are ~5s.
- AI footage = text-free background; **all real text lives in `overlay` or `heading`/`subheading`**.
- Speak the name as **"Reppaxio"** + add `captionFixups` to fix the on-screen caption.
- **CTA is always a `slide`** end card (`showLogo:true`), never an AI clip.
- Pick the `themeId` per the video's pillar (`repaxio` / `repaxio-reputation` / `repaxio-marketing` / `repaxio-engagement`).

> ⛔ **Before adapting any skeleton, obey the guardrails in `../SKILL.md`:** never write review-gating/sentiment language ("happy customers," "send happy customers to Google," "points for a review" — FTC/Google-illegal); never lead with "AI-native"; CTAs say **"Start your trial,"** never "free"/"sign up in minutes"; numbers in `kpis`/overlays must be **real or clearly illustrative**, never fabricated results. The placeholders below are written compliant — keep them that way.

| Format | Length | Roles arc | Best for | Default preset |
|---|---|---|---|---|
| **pillar-promo** | 32–34s | intro→problem→4–5 feature→social-proof→cta | top-of-funnel brand/feature overview | Landscape (+ Sq/Port) |
| **hook-explainer** | 18–25s | intro(hook)→feature×2–3→cta | "what is this / how it works" | Portrait |
| **problem-agitate-solve** | 15–22s | problem→problem→feature→social-proof→cta | pain-led social ad | Portrait |
| **feature-demo** | 15–20s | intro→feature→feature→cta | one capability, shown | Portrait/Square |
| **comparison** | 18–25s | problem→feature(vs)→feature(vs)→cta | "vs Podium/Birdeye/spreadsheets" | Portrait |
| **objection-handler** | 15–22s | problem(objection)→feature→social-proof→cta | kill a specific buying fear | Portrait |
| **testimonial** | 15–22s | intro→social-proof→feature→cta | proof / results story | Portrait/Square |
| **listicle-tips** | 20–28s | intro→feature×3 (tips)→cta | SEO/value, soft sell | Portrait |
| **founder-POV** | 18–25s | intro→problem→feature→cta | authentic founder voice | Portrait |
| **seasonal-local** | 15–22s | problem(seasonal)→feature→cta | timely hook (holiday/season) | Portrait |
| **retargeting-offer** | 10–15s | intro(offer)→feature→cta | bottom-funnel, warm audience | Square/Portrait |

> **pillar-promo** already exists as worked examples — see `briefs/repaxio-marketing.{json,script.json}` and the other three pillars. Use those as the gold reference for a full promo.

---

## Skeleton: problem-agitate-solve (Portrait short)
Pain-led, the workhorse social ad. Swap `themeId` + overlay text per pillar/ICP.

```json
{
  "scenes": [
    {
      "id": "pain1", "role": "problem", "layout": "lower-third",
      "narration": "<Verbatim ICP pain — e.g. 'Your competitor has 400 reviews. You have 12.'>",
      "heading": "<Punchy restatement>",
      "visual": { "kind": "video", "source": "ai", "prompt": "<ICP person looking discouraged at a phone in their business, moody low light, cinematic>, no text, no signage, no readable text" }
    },
    {
      "id": "pain2", "role": "problem", "layout": "lower-third",
      "narration": "<Agitate: why it's getting worse / what it costs them.>",
      "visual": { "kind": "video", "source": "ai", "prompt": "<same person, busy/overwhelmed at the counter, several glowing screens>, no text, no signage, no readable text" }
    },
    {
      "id": "solve", "role": "feature", "layout": "left",
      "narration": "Reppaxio asks every customer for a review — automatically.",
      "heading": "Reviews on autopilot", "subheading": "One tap. Every customer.",
      "visual": { "kind": "video", "source": "ai", "prompt": "<calm hand on a phone, soft glowing card blooming outward>, shallow focus, cinematic, no text, no signage, no readable text" },
      "overlay": { "kind": "chat", "bubbles": [ {"from":"us","text":"Thanks for visiting! Mind leaving a quick review? ⭐"}, {"from":"them","text":"Done — 5 stars!"} ] },
      "captionFixups": [ { "match": ["Reppaxio"], "replace": "Repaxio" } ]
    },
    {
      "id": "proof", "role": "social-proof", "layout": "lower-third",
      "narration": "Most owners see more reviews in the first month.",
      "visual": { "kind": "video", "source": "ai", "prompt": "<abstract rising glowing star curve, premium bokeh>, cinematic, no text, no numbers, no readable text" },
      "overlay": { "kind": "kpis", "items": [ {"value":"+87","label":"New reviews"}, {"value":"4.9★","label":"Avg rating"} ] }
    },
    {
      "id": "cta", "role": "cta", "layout": "center",
      "narration": "Start your trial at Reppaxio dot com.",
      "heading": "Get more reviews this week", "subheading": "Start your trial · repaxio.com",
      "visual": { "kind": "slide" }, "showLogo": true,
      "captionFixups": [ { "match": ["Reppaxio","dot","com"], "replace": "Repaxio.com" } ]
    }
  ]
}
```

---

## Skeleton: feature-demo (short)
One capability, shown crisply via an overlay that mirrors the real UI.

```json
{
  "scenes": [
    {
      "id": "intro", "role": "intro", "layout": "center",
      "narration": "Watch Reppaxio reply to a review in one tap.",
      "heading": "AI replies, instantly", "subheading": "Every review, on-brand.",
      "visual": { "kind": "video", "source": "ai", "prompt": "<owner relaxed with a phone in a bright modern shop>, cinematic, no text, no signage, no readable text" },
      "captionFixups": [ { "match": ["Reppaxio"], "replace": "Repaxio" } ]
    },
    {
      "id": "demo1", "role": "feature", "layout": "left",
      "narration": "A new five-star review lands — Repaxio drafts the reply.",
      "heading": "It drafts the reply",
      "visual": { "kind": "video", "source": "ai", "prompt": "<close-up hand on phone, soft glowing card>, shallow focus, cinematic, no text, no readable text" },
      "overlay": { "kind": "cards", "cards": [ {"badge":"Google","title":"★★★★★ \"Fast and friendly!\"","subtitle":"AI reply ready ✨"} ] }
    },
    {
      "id": "demo2", "role": "feature", "layout": "left",
      "narration": "You tap send — or let it auto-reply while you work.",
      "heading": "Tap send. Done.",
      "visual": { "kind": "video", "source": "ai", "prompt": "<owner smiling, pocketing phone, getting back to work>, warm light, cinematic, no text, no readable text" },
      "overlay": { "kind": "chat", "bubbles": [ {"from":"us","text":"Thank you so much! See you again soon 🙌"} ] }
    },
    {
      "id": "cta", "role": "cta", "layout": "center",
      "narration": "Try it at Reppaxio dot com.",
      "heading": "Never leave a review unanswered", "subheading": "Start your trial · repaxio.com",
      "visual": { "kind": "slide" }, "showLogo": true,
      "captionFixups": [ { "match": ["Reppaxio","dot","com"], "replace": "Repaxio.com" } ]
    }
  ]
}
```

---

## Skeleton: comparison ("vs" — old way / competitor)
Use `chips`/`cards` to contrast. Keep it classy; imply, don't bash.

```json
{
  "scenes": [
    {
      "id": "oldway", "role": "problem", "layout": "lower-third",
      "narration": "Five logins, a spreadsheet, and replies you forget to send.",
      "heading": "The old way", "visual": { "kind": "video", "source": "ai", "prompt": "<owner juggling several phones late at night, cluttered counter>, moody, cinematic, no text, no signage, no readable text" },
      "overlay": { "kind": "chips", "chips": ["Reviews app","Social tool","SMS tool","Spreadsheet","Loyalty punch cards"] }
    },
    {
      "id": "newway1", "role": "feature", "layout": "left",
      "narration": "Reppaxio puts reviews, social, and messaging in one place.",
      "heading": "One platform", "subheading": "Reviews · Social · Messaging · Loyalty",
      "visual": { "kind": "video", "source": "ai", "prompt": "<single tablet on a tidy desk, soft glowing panels converging>, calm, cinematic, no text, no readable text" },
      "overlay": { "kind": "chips", "chips": ["Reviews","Social","Messaging","Loyalty","One login"] },
      "captionFixups": [ { "match": ["Reppaxio"], "replace": "Repaxio" } ]
    },
    {
      "id": "newway2", "role": "feature", "layout": "left",
      "narration": "And AI does the busywork, so you don't.",
      "heading": "AI does the busywork",
      "visual": { "kind": "video", "source": "ai", "prompt": "<owner relaxed, AI assist glow around a phone>, warm, cinematic, no text, no readable text" },
      "overlay": { "kind": "kpis", "items": [ {"value":"1","label":"Login"}, {"value":"5+","label":"Tools replaced"} ] }
    },
    {
      "id": "cta", "role": "cta", "layout": "center",
      "narration": "See the difference at Reppaxio dot com.",
      "heading": "Replace the stack", "subheading": "Start your trial · repaxio.com",
      "visual": { "kind": "slide" }, "showLogo": true,
      "captionFixups": [ { "match": ["Reppaxio","dot","com"], "replace": "Repaxio.com" } ]
    }
  ]
}
```

---

## Skeletons: the rest (scene arcs — build like the patterns above)

- **hook-explainer** — `intro`(center, the hook question) → `feature`×2–3(left, each one overlay) → `cta`(slide). Hook examples: *"The fastest way to get Google reviews without asking awkwardly."*
- **objection-handler** — `problem`(name the fear: "Worried about fake reviews / Google bans?") → `feature`(how Repaxio stays compliant — real customers only) → `social-proof`(kpis) → `cta`. One objection per video.
- **testimonial** — `intro`(center, who they are) → `social-proof`(lower-third, kpis of their result) → `feature`(what they used) → `cta`. Overlay the quote as `cards` (`title` = the quote). No fabricated names — use anonymized/role labels until real testimonials exist.
- **listicle-tips** — `intro`("3 ways to get more reviews this month") → `feature`×3(left, each a numbered tip, `heading`: "1 …" / "2 …" / "3 …") → `cta`. Value-first, soft sell; great for SEO/YouTube.
- **founder-POV** — `intro`(center, founder framing) → `problem`(the "I built this because…") → `feature`(the fix) → `cta`. Warmer, first-person narration.
- **seasonal-local** — `problem`(timely: "Holiday rush is coming — and so are the reviews") → `feature` → `cta`. Swap the seasonal hook; reuse the body.
- **retargeting-offer** — `intro`(center, the offer: "Founding partner — 20% off for life") → `feature`(one reason to act) → `cta`(slide with the offer + deadline). Shortest format, warm audience only.

---

## Brief pairing

Each `script.json` needs a `brief.json` sibling. Minimal brief for any format:

```json
{
  "product": "Repaxio Reputation",
  "name": "<video-title-kebab>",
  "valueProp": "Get more reviews and reply to every one — automatically.",
  "features": ["Auto-request reviews", "AI-drafted replies", "All sites in one inbox"],
  "audience": "<the ICP for this video>",
  "tone": "confident, modern, AI-native",
  "cta": "Start your trial at repaxio.com",
  "website": "repaxio.com",
  "themeId": "repaxio-reputation",
  "preset": "Portrait-1080p",
  "targetSeconds": 22,
  "footageMode": "ai", "videoProvider": "wan",
  "voiceId": "21m00Tcm4TlvDq8ikWAM",
  "brandAssets": { "logo": "images/repaxio-logo.svg", "logoSize": 200 },
  "musicSrc": "audio/sample-music.mp3"
}
```
The `--script` file is authoritative for scenes; the brief supplies brand kit + theme + preset + voice. Render per `reference/06-brand-and-pipeline.md` §5.
