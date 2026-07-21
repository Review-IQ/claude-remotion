# 04 — Content & SEO Opportunity (the "what to make and why it ranks/sells" doc)

> **Role of this doc:** Turn the five evidence files (`_evidence/01–05`) into a ranked, defensible map of **SEO keyword opportunity** and **content opportunity** for Repaxio/FoundHex — and explicitly flag **which themes are best suited to short video**, because this doc directly feeds the video strategy (`06-brand-and-pipeline.md` + the format library).
>
> **Client rules honored.** Nothing here trusts Repaxio marketing copy. Every recommendation cites evidence (a repo file path or a live URL), carries a **Confidence 0–100%**, a **Business Impact** (Low/Med/High), an **Effort** (Low/Med/High), and a **Priority 1–10**. Where the truth is uncomfortable for the founders, it is flagged (see §6 — most importantly, the product ships a **review-gating toggle** that contradicts the single best content moat).

---

## 0. How to read this doc (scoring legend)

Every opportunity in the master scorecard (§5) is scored on the four axes the brief requires, plus video fit:

| Axis | Meaning | Scale |
|---|---|---|
| **T — Traffic potential** | Organic search volume × breadth of the keyword cluster | Low / Med / High |
| **L — Lead-gen potential** | How close to "ready to buy" the searcher is (intent quality) | Low / Med / High |
| **R — Revenue impact** | How directly the theme converts to / expands paid accounts | Low / Med / High |
| **D — Difficulty** | SEO competition **+** production effort combined (Low = easy = good) | Low / Med / High |
| **V — Video fit** | How well the theme works as a 15–35s short | ★ (weak) → ★★★ (made for it) |
| **P — Priority** | Composite call: do-first ranking | 1–10 (10 = first) |
| **C — Confidence** | My confidence the opportunity is real and as described | 0–100% |

> **Hard dependency, read before acting:** Repaxio's **actual US prices ARE now code-verified** — `$79 / $169 / $399 / custom` (`Review-BE/src/ReviewHub.Infrastructure/Data/PricingPlanSeeder.cs:41,74,107`; India `₹2,999 / ₹6,499 / ₹14,999` `:173,206,239`). This *upgrades* the "cheaper than Podium/Birdeye" wedge from "founder-asserted" (`_evidence/04-competitors-web.md:189`) to **evidence-backed**, which is what makes the entire BOFU comparison play (§2.3, §5) viable. Use these numbers, not the stale `$49/$149` README figures (`_evidence/03-internal-strategy.md:51-52`).

---

## 1. Top-line conclusions (read first)

1. **The biggest SEO prize is BOFU competitor-frustration search, and Repaxio can finally back it.** Customers actively search "Podium alternative," "Birdeye pricing," "[competitor] cancel" because the incumbents hide pricing and trap people in contracts (`_evidence/05-customer-voice.md:421-426`, `:328-350`). With real prices now in code ($79 entry vs Podium ~$399 base / Birdeye ~$299-per-location), these pages are **low-difficulty, high-intent, high-revenue**. **Priority 10.** Confidence: **88%**.
2. **Compliance is the strongest authority/differentiation content theme in the whole market — AND Repaxio's most dangerous self-own.** "Is review gating illegal," "can I offer a discount for a Google review," "HIPAA patient reviews" are high-fear, low-competition queries the incumbents avoid (`_evidence/05-customer-voice.md:377-389`). BUT Repaxio's own **Smart Routing** feature literally says *"Send happy customers to public reviews"* and *"Only your happiest customers leave public reviews"* (`Review-BE/client/src/components/location/SmartRoutingConfig.tsx:37,92`) — textbook sentiment gating now banned by the FTC ($53,088/violation) and Google. **You cannot run a "we keep you compliant" campaign while shipping that toggle.** Fix/reframe the product first; then this becomes a moat. Confidence: **90%** (see §6.1).
3. **"Get me reviews, don't just monitor them" is the universal message-market fit** across all 11 verticals (`_evidence/05-customer-voice.md:32`). Every TOFU content/video should lead with *getting* + *proving ROI*, not dashboards. Confidence: **85%**.
4. **The dual-geo (US SMS / India WhatsApp) angle is genuine white space no competitor ranks for.** US incumbents have weak/absent India coverage; India BSPs (AiSensy/Wati) have no reputation/loyalty content (`_evidence/04-competitors-web.md:128-143`). "Get more Google reviews with WhatsApp" is the India language (`_evidence/05-customer-voice.md:397`). Confidence: **80%**.
5. **Do NOT lead any content with "AI-native."** It's table stakes — Birdeye headlines the identical phrase, Podium/AiSensy ship agents (`_evidence/04-competitors-web.md:149-152`). Lead with compliance + dual-geo + transparent pricing + cross-pillar data. Confidence: **85%**.
6. **Vertical "how to get more reviews for your [salon/dentist/restaurant]" pages are the highest-traffic evergreen play** and the most demoable on short video (the QR-at-the-counter trick). Confidence: **85%**.
7. **Two pillars are content-throttled by product reality:** Marketing/social is a default-OFF Beta (`_evidence/02-backend-integrations.md:150`), and Loyalty's competitive set (local punch-card apps) is under-researched (`_evidence/04-competitors-web.md:182`). Invest in their TOFU education content, but discount their BOFU/revenue confidence until GA. Confidence: **80%**.

---

## 2. SEO Opportunities

### 2.1 The intent ladder (how local-SMB buyers search)

Derived from the keyword bank in `_evidence/05-customer-voice.md:404-426` (which is itself reverse-engineered from fetched Capterra/vertical-blog language). Three rungs, mapped to funnel + best pillar:

| Funnel rung | Representative queries | Intent | Best pillar | Best surface |
|---|---|---|---|---|
| **Problem-aware (TOFU)** | "how to get more google reviews for my [vertical]", "why did my google reviews disappear", "is review gating illegal", "I don't have time for social media", "how to respond to a fake review" | Pain, not yet shopping | Reputation / Compliance | Blog + **short video** |
| **Solution-aware (MOFU)** | "review management software", "automated review request software", "loyalty program app for small business", "business text messaging service", "HIPAA compliant patient reviews" | Comparing categories | All four | Pillar/category hub pages |
| **Vendor-aware (BOFU)** | "Podium alternative", "Birdeye pricing", "Weave alternative", "GoHighLevel alternative", "AiSensy alternative", "how to cancel Podium" | Ready to switch/buy | Reputation + Engagement | Comparison / alternative / pricing pages |

**Evidence:** `_evidence/05-customer-voice.md:404-426`. **Confidence: 82%.** **Business Impact: High. Effort: Low (the language is already mined). Priority: 9.**

> Honest caveat: I have **no live keyword-volume tooling** in this environment — "Traffic potential" ratings are *qualitative* inferences from breadth + how often a phrase recurred across the customer-voice sources, not Ahrefs/SEMrush numbers. Treat them as direction (±1 band), and validate exact volumes with a real keyword tool before committing a content calendar (see §7).

### 2.2 Keyword clusters BY PILLAR

#### Reputation (amber) — the spine of the product, and the strongest SEO pillar

| Cluster | Example head/long-tail terms | T | L | D | Best surface | V |
|---|---|---|---|---|---|---|
| Get-reviews (evergreen) | "how to get more google reviews", "+[restaurant/dentist/salon/HVAC]", "get more reviews without asking", "google review QR code" | High | Med | Med | Vertical spokes | ★★★ |
| Negative/fake reviews | "respond to a negative google review", "get a fake review removed", "how to respond to a 1-star review" | High | Med | Med | How-to + templates | ★★★ |
| Reviews disappearing | "why did my google reviews disappear", "google deleted my reviews 2026" | Med | Med | Low | News-jack post + video | ★★★ |
| Category/software | "reputation management software for small business", "review management software [vertical]", "AI review response generator" | Med | High | High | Pillar hub | ★ |
| BOFU competitor | "Podium/Birdeye/Weave/NiceJob/Reputation.com alternative", "Birdeye pricing", "cancel Podium" | Med | High | Low | Comparison pages | ★★ |

**Evidence:** terms from `_evidence/05-customer-voice.md:71,99,152,176,421-424`; product backs it (unified review feed, AI replies, QR designer, action feed — `_evidence/01-frontend-features.md:74-95,213`). **Confidence: 85%. Business Impact: High. Effort: Med. Priority: 9.**

#### Engagement (emerald) — messaging/CRM, and the dual-geo white space

| Cluster | Example terms | T | L | D | Surface | V |
|---|---|---|---|---|---|---|
| US business texting | "business text messaging service", "two-way texting for business", "appointment reminder texts", "SMS marketing small business" | Med | High | Med | Category hub | ★★ |
| Deliverability/compliance | "A2P 10DLC explained", "why are my business texts not delivering", "TCPA compliant texting" | Med | Med | Low | Authority post | ★★ |
| **India WhatsApp** | "WhatsApp marketing for restaurants India", "get more google reviews with WhatsApp", "WhatsApp Business API for small business" | Med | High | **Low** | India hub | ★★★ |
| Small-biz CRM | "small business CRM with texting", "free CRM for local business" | High | Med | High | Hub (careful — broad) | ★ |
| BOFU competitor | US: "Podium alternative", "Weave alternative". India: "AiSensy/Wati/Interakt/Zoho alternative" | Med | High | Low | Comparison | ★★ |

**Evidence:** geo-split is enforced in code (US SMS / India WhatsApp — `_evidence/02-backend-integrations.md:111-118`, `_evidence/01-frontend-features.md:168`); India language `_evidence/05-customer-voice.md:394-400`; A2P 10DLC blocking `_evidence/04-competitors-web.md:157`. **Confidence: 80%. Business Impact: High. Effort: Med. Priority: 8.**

#### Loyalty (pink) — real product, thin competitive intel

| Cluster | Example terms | T | L | D | Surface | V |
|---|---|---|---|---|---|---|
| Program ideas | "loyalty program ideas for small business", "+[cafe/salon/restaurant]", "punch card vs points" | Med | Low | Low | Ideas/listicle | ★★ |
| Retention | "how to get customers to come back", "customer retention small business", "win back lapsed customers" | Med | Med | Med | How-to | ★★ |
| Referral | "referral program ideas small business", "referral software local business" | Med | Med | Low | How-to | ★★ |
| App/software | "digital loyalty card app", "QR code loyalty program", "Square Loyalty / Loopy Loyalty / Stamp Me alternative" | Med | Med | Med | Comparison | ★ |
| **Compliance crossover** | "can I give points for a google review", "is rewarding reviews allowed" | Low | Med | **Low** | Authority post | ★★★ |

**Evidence:** loyalty is fully built (points ledger, tiers, referrals, QR, customer portal — `_evidence/02-backend-integrations.md:35-38,186`); competitor set is a known research gap (`_evidence/04-competitors-web.md:182`). The compliance crossover is critical (§6.1). **Confidence: 70% (competitor gap drags it). Business Impact: Med. Effort: Med. Priority: 6.**

#### Marketing / Social (violet) — gated Beta; educate, don't over-promise

| Cluster | Example terms | T | L | D | Surface | V |
|---|---|---|---|---|---|---|
| Vertical post ideas | "[salon/restaurant/realtor] instagram post ideas", "reel ideas for [vertical]" | High | Low | Med | Ideas + video | ★★★ |
| Cadence | "how often should a [vertical] post on social media" | Med | Low | Low | Quick answer | ★★ |
| Time/burnout | "I don't have time for social media small business", "social media is a second job" | Med | Low | Low | Relatable post/video | ★★★ |
| Reviews→social | "how to turn reviews into social posts", "auto post 5-star reviews" | Low | Med | Low | Feature-led | ★★★ |
| Tool/software | "social media scheduling tool for local business", "AI caption generator" — (avoid head-to-head "Buffer/Hootsuite alternative"; we lose on depth) | Med | Med | High | Hub (cautious) | ★ |

**Evidence:** Marketing pillar is default-OFF Beta (`_evidence/02-backend-integrations.md:150`, `_evidence/01-frontend-features.md:125`); depth disadvantage vs Buffer/Later is explicit (`_evidence/04-competitors-web.md:106-110`); burnout language `_evidence/05-customer-voice.md:34`. **Confidence: 80% on the topics, 55% on revenue (pillar not GA). Business Impact: Med. Effort: Med. Priority: 5.**

### 2.3 Keyword clusters BY VERTICAL (cross-pillar)

Each vertical from `_evidence/05-customer-voice.md` carries its own high-intent search cluster. These map to **vertical landing pages** (SEO) and **vertical video cuts** (the pipeline renders one script across pillars). Best pillar hook + video fit noted.

| Vertical | Highest-intent searches (verbatim from evidence) | Best pillar hook | Video fit | C |
|---|---|---|---|---|
| **Restaurants/cafés** | "how to get more google reviews restaurant", "respond to negative restaurant reviews", "QR code google review table", "restaurant instagram post ideas" | Reputation + Social | ★★★ | 82% |
| **Dental/ortho** | "get more google reviews dental practice", "review gating FTC", "HIPAA compliant patient reviews", "Weave alternative" | Compliance + Reputation | ★★★ | 84% |
| **Med spa/aesthetics** | "med spa marketing ideas", "HIPAA before after photos consent", "med spa instagram reels", "get more med spa reviews" | Compliance + Social | ★★★ | 80% |
| **Auto repair/detailing** | "auto repair reputation management", "respond to negative google review auto shop", "car detailing instagram reels", "Podium alternative" | Reputation + BOFU | ★★ | 78% |
| **Home services (HVAC/plumb/elec)** | "automated review requests home services", "best reputation software for contractors", "ServiceTitan reviews tool" | Reputation + ROI | ★★ | 80% |
| **Salons/barbers** | "how to get more reviews barbershop/salon", "salon instagram marketing", "QR code google review salon", "salon loyalty program app" | Reputation + Loyalty | ★★★ | 80% |
| **Healthcare clinics (non-dental)** | "HIPAA compliant text messaging patients", "respond to patient reviews HIPAA", "Solutionreach/Tebra alternative" | Compliance + Engagement | ★★ | 78% |
| **Retail/boutiques** | "google business profile optimization retail", "get more foot traffic", "loyalty program app small business" | Reputation + Loyalty | ★★ | 72% |
| **Real estate agents** | "real estate reputation management", "social media for realtors", "automate review posts social media" | Reputation + Social | ★★ | 72% |
| **Fitness/gyms** | "gym member retention software", "get more google reviews gym", "text members fitness studio" | Engagement + Loyalty | ★★ | 74% |
| **Agencies (resellers)** | "GoHighLevel alternative", "white label reputation management", "review management software for agencies", "GHL deliverability problems" | BOFU + multi-location | ★ | 80% |

**Evidence:** the search-term lines are pulled verbatim from `_evidence/05-customer-voice.md` §§2–12 (e.g. restaurants `:70-72`, dental `:99-100`, salons `:199-200`, agencies `:319-320`). **Business Impact: High (restaurants/dental/salons), Med (rest). Effort: Med (one template, many spokes). Priority: 9 for the top 5 verticals, 6 for the long tail.**

> **Sequencing call (Confidence 80%):** lead the vertical program with **dental, restaurants, salons, med spa** — they have the highest review-intent + the cleanest video demos + (for dental/med spa) the compliance fear that only Repaxio is positioned to answer. Agencies are high-value but a *different buyer* (margin/white-label) — give them a dedicated track, not a vertical spoke.

### 2.4 Competitor SEO gaps (where the SERP is winnable)

| Gap | Why it's open | Repaxio play | T | L | D | C |
|---|---|---|---|---|---|---|
| **"[Competitor] alternative/pricing/cancel"** | Birdeye/Podium hide pricing behind "request a quote"; both have brutal cancellation complaints (Birdeye 113 BBB, Podium D-) → people search the frustration | Own a comparison hub: Podium/Birdeye/Thryv/Weave/NiceJob/GHL/AiSensy/Wati/Zoho "alternative" + "pricing (2026)" + "how to cancel" pages | Med | **High** | **Low** | 85% |
| **Compliance** | Incumbents avoid it — their own funnels are gating-adjacent (e.g. Signpost routes to a private site) | "Is review gating illegal," "FTC review rule for [dentists/med spas]," "Google incentive policy 2026" — *only after §6.1 product fix* | Med | Med | Low | 80% |
| **Dual-geo / India** | US giants have weak India/WhatsApp/INR; India BSPs have no reputation/loyalty content; Indian tools don't publish prices | India hub: "WhatsApp + Google reviews for [restaurant/salon] India," transparent INR pricing | Med | High | Low | 80% |
| **Cross-pillar workflow** | No rival has reviews + loyalty + social on one DB, so none write "turn a 5-star review into a social post" content | Workflow/feature content only Repaxio can credibly demo | Low | Med | Low | 70% |
| **Honest pricing/contract education** | Their model depends on opacity; they won't publish "what Birdeye really costs at 3 locations" | Calculator/comparison: "3 locations: Repaxio $169 vs Birdeye ~$897/mo" | Med | High | Low | 80% |

**Evidence:** Birdeye comparison real-estate + hidden pricing `_evidence/04-competitors-web.md:34,27,171`; cancellation/BBB complaints `_evidence/04-competitors-web.md:30,40`, `_evidence/05-customer-voice.md:328-343`; Signpost gating optics `_evidence/04-competitors-web.md:78`; dual-geo gap `:128-143`; cross-pillar moat `:169`. Multi-location math: Repaxio Growth $169/3 loc (`PricingPlanSeeder.cs:74`) vs Birdeye ~$299×3≈$897 (`_evidence/04-competitors-web.md:27`). **Business Impact: High. Effort: Low–Med. Priority: 10 (comparison hub), 8 (India), 8 (compliance, gated on §6.1).**

### 2.5 Quick-win pages vs Pillar (hub) pages

**Quick-win pages (Low difficulty, ship in weeks, ranks/converts fast):**
- Competitor "alternative" + "pricing" + "cancel" pages (§2.4). **Priority 10.**
- Vertical "how to get more google reviews for your [vertical]" spokes (§2.3). **Priority 9.**
- News-jack: "Why did my Google reviews disappear?" (Feb-2025 incident, +600% deletion post-Gemini — `_evidence/05-customer-voice.md:35`). **Priority 7.**
- Single-answer FAQs: "Can I offer a discount for a Google review?" / "How often should a [vertical] post?" **Priority 7.**

**Pillar/hub pages (Higher effort, foundational topical authority, slower to rank):**
- "Reputation management for local & multi-location business" hub → links to all vertical + competitor spokes. **Priority 6.**
- "Customer engagement / business texting" hub (US + India sub-hubs). **Priority 6.**
- "Local business loyalty program" hub. **Priority 5.**
- "Social media for local business" hub (cautious — pillar is Beta). **Priority 4.**

**Evidence/rationale:** hub-and-spoke is standard topical-authority SEO; the spokes already exist as customer-voice search terms (§2.1–2.3). **Confidence: 80%. Business Impact: High (compounding). Effort: High for hubs, Low for spokes. Priority: spokes first (8–10), hubs as the connective tissue (4–6).**

---

## 3. Content Opportunities

### 3.1 What customers SEARCH and ASK online (themes, ranked)

| # | Theme | What they actually say / search | Why it matters | C |
|---|---|---|---|---|
| 1 | **"Get reviews, don't just monitor"** | "tools help monitor reviews but don't help GET more"; "I see dashboards but no next action" | The #1 universal pain across all verticals → the core promise | 88% |
| 2 | **"Is this even legal?"** | "is review gating illegal", "can I offer a discount for a review", "HIPAA patient reviews" | High-fear, low-competition; ties to the only durable moat | 86% |
| 3 | **"My reviews vanished"** | "why did my google reviews disappear", "review count cut in half" | Panic-driven, news-jackable, recurring | 80% |
| 4 | **"Social media is a second job"** | "70% of owners burnt out by content"; "post 5×, disappear 3 weeks" | Relatable hook; pairs with AI-drafting feature | 82% |
| 5 | **"Did it make me money?"** | "response rate ≠ revenue"; "owners don't track results" | ROI-proof content/calculators; rare in the category | 80% |
| 6 | **"I got burned by my last vendor"** | "Podium alternative", "can't cancel Birdeye", "$1800 to release my number" | BOFU switchers, highest intent | 85% |
| 7 | **"How do I ask without being spammy/awkward"** | "ask right after the haircut, not 3 days later"; "QR at the counter" | Tactic content + the demoable QR moment | 80% |
| 8 | **India: "review request on WhatsApp"** | "get google reviews with WhatsApp automation", "98% open rate" | Differentiated, under-served | 76% |

**Evidence:** all rows quote `_evidence/05-customer-voice.md` — universal pains table `:32-41`, compliance `:377-389`, vanishing reviews `:35`, burnout `:34`, ROI `:39`, competitor switch `:421-426`, ask-timing `:189`, India WhatsApp `:394-400`. **Business Impact: High (1–6), Med (7–8). Effort: Low. Priority: 9.**

### 3.2 What competitors IGNORE (white space to own)

1. **Compliance-forward content** — incumbents stay quiet because their flows are gating-adjacent; Repaxio *could* own "the compliant way to get reviews" — **conditional on §6.1.** (C: 80%)
2. **Honest pricing/contract content** — "what Birdeye/Podium actually cost," "how to cancel without a $1,800 surprise." Their business model can't publish this; Repaxio's transparent $79 entry can. (C: 85%)
3. **Dual-geo India content** — nobody covers "Google reviews + WhatsApp for an Indian salon." (C: 80%)
4. **Cross-pillar workflow content** — "a 5-star review auto-becomes a social post and a loyalty trigger" — structurally impossible for point tools to demo. (C: 70%)
5. **Multi-location-without-the-gouge content** — "why 5 locations shouldn't cost 5× the software" attacks per-location billing directly. (C: 78%)

**Evidence:** `_evidence/04-competitors-web.md:78` (gating optics), `:171,189` (pricing opacity + verified entry price), `:128-143` (India gap), `:169` (unified DB), `:37` (per-location pain). **Business Impact: High. Effort: Low–Med. Priority: 9 (pricing), 8 (India/compliance), 7 (cross-pillar/multi-loc).**

### 3.3 What DRIVES purchase decisions (BOFU content that closes)

From the objection matrix (`_evidence/05-customer-voice.md:363-373`) — these are the deal-makers/breakers; each deserves a content asset and a video.

| Decision driver | Buyer's words | Content/asset to make | C |
|---|---|---|---|
| **Transparent, lower price** | "absurd," "overpriced for what I paid" | Public pricing page + "vs Birdeye/Podium" calculator (now backable: $79 vs $399) | 85% |
| **No contract / easy cancel** | "forced us to stay the entire year"; "you CANNOT cancel ever" | "Month-to-month, keep your number & data" trust page | 85% |
| **Messaging included, not an add-on** | "mass texting is a separate, expensive cost" | "Texting included, not a $100/mo add-on" feature page | 82% |
| **Responsive human support** | "takes a week to hear back" | Support-promise page + proof | 75% |
| **Compliance/HIPAA safety** | "will you sign a BAA?"; "is asking even legal?" | Compliance + (where true) BAA page — **verify product reality first** | 80% |
| **Multi-location native** | per-location billing "multiplies fast" | Multi-location pricing comparison | 80% |

**Evidence:** objection matrix `_evidence/05-customer-voice.md:363-373`; validated wedges `:357`; prices `PricingPlanSeeder.cs:41,107`; messaging-included is real for US metered + India unmetered (`_evidence/02-backend-integrations.md:116`, `_evidence/01-frontend-features.md:198`). **Business Impact: High. Effort: Low. Priority: 10 (these convert).**

> ⚠️ **Don't write checks the product can't cash.** "Easy cancel / keep your data" is a great line **only if** export exists — agencies explicitly ask "will my data export if I leave?" (`_evidence/05-customer-voice.md:317`) and I found **no evidence of a self-serve data-export feature** in the frontend inventory. Also, **free→paid self-serve upgrade is a stub** today (`_evidence/01-frontend-features.md:228`) — so a "sign up and start in minutes, no sales call" claim is currently false. Verify both before publishing. (C: 80%)

### 3.4 What BUILDS AUTHORITY (E-E-A-T / topical trust)

Low commercial intent but high trust + backlink + featured-snippet value; these make the BOFU pages rank.

| Authority asset | Why it earns trust/links | T | D | V | C |
|---|---|---|---|---|---|
| **FTC review-rule explainer** (16 CFR 465, $53,088/violation, Dec-2025 warning letters) | Timely, cited by lawyers/associations, evergreen | Med | Low | ★★★ | 86% |
| **"Is review gating illegal?" definitive guide** | Direct-answer query, snippet-able, fear-driven | Med | Low | ★★★ | 86% |
| **HIPAA-compliant review response guide** (+ templates) | Dental/med-spa/clinic buyers desperate for this | Med | Low | ★★ | 84% |
| **A2P 10DLC / SMS deliverability explainer** | Technical credibility; "why aren't my texts delivering" | Med | Low | ★★ | 78% |
| **"State of local reviews" data report** (review counts, Local Pack, "47% avoid <20 reviews") | Linkable stat asset; PR potential | Low | Med | ★★ | 72% |
| **India WhatsApp playbook** (24h window, template approval, "review after payment") | Owns the India education gap | Low | Low | ★★ | 76% |

**Evidence:** FTC rule + penalty + warning letters `_evidence/04-competitors-web.md:155-158`, `_evidence/05-customer-voice.md:382-384`; HIPAA `_evidence/05-customer-voice.md:88,211-214`; 10DLC `_evidence/04-competitors-web.md:157`; review-count stat `_evidence/05-customer-voice.md:231`; India window/templates `_evidence/02-backend-integrations.md:116`, `_evidence/05-customer-voice.md:396`. **Business Impact: Med (direct) / High (it lifts everything else). Effort: Med. Priority: 8 — but compliance assets are gated on §6.1.**

---

## 4. MASTER SCORECARD — every opportunity, ranked

Sorted by **Priority**. T/L/R/D per the §0 legend (D: Low = easy = good). Evidence column is compact; full evidence in §2–3.

| # | Opportunity | T | L | R | D | V | Biz Impact | Effort | **P** | C | Evidence |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | **Competitor "alternative / pricing / cancel" hub** (Podium, Birdeye, Thryv, Weave, GHL, NiceJob; India: AiSensy, Wati, Zoho) | Med | High | High | **Low** | ★★ | High | Low | **10** | 88% | 04-comp:27,40,171; 05-voice:421-426 |
| 2 | **BOFU pricing/contract trust pages** (transparent $79; "no $7K exit bill") | Med | High | High | Low | ★★★ | High | Low | **10** | 85% | PricingPlanSeeder:41; 05-voice:363-373 |
| 3 | **Vertical "get more Google reviews for your [dental/restaurant/salon/med-spa]" spokes** | High | Med | High | Med | ★★★ | High | Med | **9** | 85% | 05-voice:71,99,199; 01-front:74 |
| 4 | **"Get reviews, don't just monitor" core message** (TOFU hero theme) | High | Med | High | Med | ★★★ | High | Low | **9** | 88% | 05-voice:32 |
| 5 | **Compliance authority cluster** (FTC gating, Google incentives, HIPAA) — *gated on §6.1 product fix* | Med | Med | Med | Low | ★★★ | High | Med | **8** | 84% | 04-comp:155-158; 05-voice:377-389 |
| 6 | **India WhatsApp + Google-reviews hub** | Med | High | Med | Low | ★★★ | High | Med | **8** | 80% | 04-comp:128-143; 05-voice:394-400 |
| 7 | **Multi-location pricing-comparison content** ("$169 vs ~$897 at 3 loc") | Med | High | High | Low | ★★ | High | Low | **8** | 80% | PricingPlanSeeder:74; 04-comp:27 |
| 8 | **"Why did my Google reviews disappear?" news-jack** | Med | Med | Med | Low | ★★★ | Med | Low | **7** | 80% | 05-voice:35 |
| 9 | **"Social media is a second job" / AI-drafts-it theme** (Beta-discounted revenue) | Med | Low | Med | Low | ★★★ | Med | Low | **7** | 80% | 05-voice:34; 02-back:150 |
| 10 | **Negative/fake-review response guides + templates** | High | Med | Med | Med | ★★★ | Med | Med | **7** | 82% | 05-voice:38,134 |
| 11 | **Reputation pillar hub page** | Med | High | High | High | ★ | High | High | **6** | 82% | 01-front:74-95 |
| 12 | **Loyalty for local business** (QR/punch-card/retention) | Med | Med | Med | Med | ★★ | Med | Med | **6** | 70% | 02-back:186; 04-comp:182 |
| 13 | **Engagement/business-texting hub (US)** | Med | High | Med | Med | ★★ | Med | Med | **6** | 78% | 02-back:111-118 |
| 14 | **Agency / white-label track** (GHL-frustration capture) | Low | High | High | Low | ★ | Med | Med | **6** | 78% | 04-comp:99-104; 05-voice:304-320 |
| 15 | **ROI-proof content & calculators** ("did it make money?") | Low | Med | High | Med | ★★ | High | Med | **6** | 75% | 05-voice:39 |
| 16 | **Cross-pillar workflow content** ("review → social post → loyalty") | Low | Med | Med | Low | ★★★ | Med | Low | **6** | 70% | 04-comp:169; 02-back:32 |
| 17 | **HIPAA-compliant review/response guide (health verticals)** | Med | Med | Med | Low | ★★ | Med | Med | **6** | 84% | 05-voice:88,211 |
| 18 | **A2P 10DLC / deliverability authority** | Med | Med | Low | Low | ★★ | Med | Med | **5** | 78% | 04-comp:157 |
| 19 | **Social-media pillar hub** (Beta — educate only) | High | Med | Low | High | ★ | Low | High | **4** | 80% | 02-back:150 |
| 20 | **"State of local reviews" data/PR asset** | Low | Low | Low | Med | ★★ | Med | Med | **4** | 72% | 05-voice:231 |

> Reading the table: the **top-left of the priority list is deliberately BOFU + vertical + compliance**, because Repaxio is early-stage with no domain authority or backlink moat (`_evidence/04-competitors-web.md:180`). High-volume head terms ("review management software," "small business CRM") are **High-Difficulty** against Birdeye's 200K-customer domain — fighting there now is low-ROI. Win the **low-difficulty, high-intent** edges first (#1, #2, #7, #14), then build hubs (#11, #13, #19) for compounding authority.

---

## 5. Best themes for SHORT VIDEO (this section feeds the video strategy)

The pipeline (`06-brand-and-pipeline.md`) renders 15–35s shorts where **AI footage is text-free background** and **all real words are Remotion overlays** (`chat` / `cards` / `kpis` / `chips`). So the best video themes are ones with (a) a punchy spoken hook, (b) a single demoable UI moment, (c) a clear CTA. Ranked:

| Rank | Video theme | Hook line (spoken) | Overlay kind | Pillar/theme | Why it wins | C |
|---|---|---|---|---|---|---|
| 1 | **The contract-trap switch** | "She paid $1,800 just to leave her review tool. You shouldn't have to." | `cards` (quotes) → `kpis` ($79, no contract) | Reputation (amber) | Real verbatim pain + verified price counter; pure BOFU | 85% |
| 2 | **"Is a discount-for-review legal?"** | "Offer a discount for a Google review? That's a $53,000 mistake." | `cards` (FTC rule) → `chips` (compliant flow) | Reputation/Compliance | Shock-stat hook, low competition — *only after §6.1* | 84% |
| 3 | **The QR-at-the-counter trick** | "One QR sticker. More Google reviews by Friday." | `cards` (5-star) → `kpis` (+reviews) | Reputation (amber) | Maximally demoable; vertical-swappable | 85% |
| 4 | **India: review-on-WhatsApp** | "A Google review, 30 seconds after they pay — on WhatsApp." | `chat` (WhatsApp bubbles) → `kpis` | Engagement (emerald) | Owns a gap no rival shows; 98% open-rate stat | 78% |
| 5 | **"Monitor vs GET"** | "Your tool watches reviews. Ours gets them." | `cards` → `kpis` | Reputation | The universal #1 pain in one line | 85% |
| 6 | **"Reviews vanished overnight"** | "Half your Google reviews gone overnight. Here's why." | `cards` (alert) → CTA | Reputation | Fear/news-jack; high scroll-stop | 78% |
| 7 | **Social-media burnout → AI drafts it** | "Running the kitchen AND the Instagram? Let the AI post." | `chat`/`cards` (caption) | Marketing (violet) | Relatable; **discount revenue (Beta)** | 78% |
| 8 | **Multi-location math** | "Three locations on Birdeye: ~$900. On Repaxio: $169." | `kpis` (side-by-side) | Reputation | Single killer number; verified | 80% |
| 9 | **5-star → social post (cross-pillar)** | "Your best review just became your best ad. Automatically." | `cards` → `chips` | Marketing/Reputation | Only Repaxio can show this | 70% |
| 10 | **Vertical cuts** (dental/salon/restaurant/med-spa) of #3/#5 | "[Salon] owners: more reviews without the awkward ask." | `cards` → `kpis` | per-vertical theme | One script → many ICP cuts | 82% |

**Production note (Confidence 85%):** themes #1, #2, #8 lean on **verbatim competitor quotes and hard numbers** — both are *overlay text*, never spoken claims the AI footage must render, which fits the pipeline's #1 rule (`06-brand-and-pipeline.md:50-56`). Use the `Reppaxio` phonetic spelling on every spoken name/URL (`06:84-89`). For #2 and #5, **the CTA must not contradict §6.1** — say "ask every customer, no incentive," never "send happy customers to Google."

---

## 6. Adversarial flags — truths the founders may have missed

### 6.1 🚨 The compliance content moat is blocked by the product's own Smart Routing toggle (Confidence 90%)

- The single most valuable, lowest-competition content/video territory is **"the compliant way to get reviews"** (FTC $53,088/violation, Google bans incentives **including loyalty points**, review-gating now a named violation with Dec-2025 warning letters — `_evidence/04-competitors-web.md:155-158`, `_evidence/05-customer-voice.md:381-389`).
- **But Repaxio ships sentiment gating.** `SmartRoutingConfig.tsx` (verified directly): subtitle *"Send happy customers to public reviews"* (`:37`); the 5-star option reads *"Only your happiest customers leave public reviews"* (`:92`); a positive-rating threshold routes at/above → Google, below → private feedback (`_evidence/01-frontend-features.md:83`). That is the exact pattern the FTC and Google now prohibit, and it mirrors **Signpost's** complaint pattern (`_evidence/04-competitors-web.md:78`).
- **Consequence for content/SEO:** you cannot publish "we keep you FTC/Google-safe" while the product's default-recommended config is gating. Worse, any "we get you 5-star reviews" claim becomes a liability admission. **Action: neutralize/relabel Smart Routing (collect private feedback for service recovery, but never suppress a customer's right to post publicly) BEFORE launching the compliance cluster (#5, video #2).** Until then, the compliance theme is **build-the-content-but-hold-publish**.
- **Upside if fixed:** this flips from liability to the most defensible differentiator in the category — "compliant-by-design" is a claim the incumbents *can't* make and DIY owners desperately need.

### 6.2 "AI-native" as a headline is a wasted keyword (Confidence 85%)
Birdeye literally headlines "AI-native"; Podium AI Employee + AiSensy agents shipped (`_evidence/04-competitors-web.md:149-152`). Targeting "AI-native [anything]" is a me-too SERP fight. Reframe AI as *compliance-native autonomy* and bury it under the four real wedges (price, contract-freedom, dual-geo, cross-pillar data).

### 6.3 Two pillars can't carry full content weight yet (Confidence 80%)
- **Marketing/social** is default-OFF Beta (`_evidence/02-backend-integrations.md:150`) and loses on depth to Buffer/Later (`_evidence/04-competitors-web.md:106-110`). Run its TOFU education content, but don't promise scheduling-tool superiority or build a "Buffer alternative" page you'll lose.
- **Loyalty's** real competitors (Loopy Loyalty, Square Loyalty, Stamp Me) are **under-researched** (`_evidence/04-competitors-web.md:182`) — fill that gap before writing loyalty BOFU/comparison pages.

### 6.4 Don't promise what's stubbed (Confidence 80%)
- **Free→paid self-serve upgrade is not wired** ("contact support to upgrade" — `_evidence/01-frontend-features.md:228`). A "sign up and you're live in minutes, no sales call" message is currently false → fix before using it against Podium/Thryv's "no free trial / pushy demo" pain (`_evidence/05-customer-voice.md:350`).
- **No self-serve data-export** surfaced in the inventory, yet "will my data export if I leave?" is a top agency objection (`_evidence/05-customer-voice.md:317`). Verify before claiming "keep your data."
- **Listings/citation management appears absent** (`_evidence/04-competitors-web.md:179`) — do NOT create "listings management" content; "why your NAP matters" educational content is fine, selling a feature you lack is not.

### 6.5 The dual-geo edge needs two content engines, not one (Confidence 78%)
US and India fork on channel, billing, compliance, and even buyer language (`_evidence/02-backend-integrations.md:111-118`). "WhatsApp" content won't rank or convert in the US; "SMS/TCPA" content is irrelevant in India. Budget for **two localized content tracks**, and note India's extra burden: the market is normalized to policy-violating "Buy Google Reviews" shortcuts (`_evidence/05-customer-voice.md:398`), so India content must *educate* against shortcuts, not just sell.

---

## 7. Confidence & coverage caveats

- **No live keyword-volume data.** This environment had no Ahrefs/SEMrush/Search-Console access; "Traffic potential" bands are qualitative inferences from the customer-voice keyword bank, not measured volumes. **Before committing the calendar, validate volume + difficulty for the top-20 scorecard rows with a real tool.** (Confidence in *relative* ranking: high; in *absolute* volume: low.)
- **Customer-voice verbatims are strongest for competitor pain (Capterra, attributed) and weakest for raw Reddit/Quora** (crawler-blocked — `_evidence/05-customer-voice.md:14-18`). The keyword themes built on competitor pain (#1, #2, #14) are the most defensible; the vertical long-tail (retail/real-estate/fitness) rests on marketing-blog snippets (C: 72–74%).
- **Prices, Smart Routing, geo-split, pillar build-state are code-verified** (this pass re-opened `PricingPlanSeeder.cs` and `SmartRoutingConfig.tsx`; the rest cite the evidence files' file-level citations). Where a claim depends on a feature *working* end-to-end (vs merely being coded), confidence is capped — see §6.4.
- **Everything in §3.3/§3.4 marked "verify product reality first" is a publish-gate, not a research gap** — the content is ready; the product claim must be confirmed.

*End of 04-content-and-seo.md. Highest-confidence, do-first plays: the competitor-alternative/pricing hub (#1–2), vertical review spokes (#3), and the "get-not-just-monitor" hero theme (#4). Highest-upside-but-blocked play: the compliance moat (#5 / video #2), pending the Smart Routing fix in §6.1.*
