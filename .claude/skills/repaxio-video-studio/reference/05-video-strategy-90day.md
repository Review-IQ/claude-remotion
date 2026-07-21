# 05 — Repaxio 90-Day Video Strategy (Remotion pipeline)

> **Author:** Demand-Gen + Content Strategist (adversarial / evidence-first)
> **Date:** 2026-06-30 · **Horizon:** Weeks 1–13 (Q-length sprint)
> **Job:** Convert the strategy base (`00`–`04` reference docs + `_evidence/01–05`) into a *buildable* video calendar for the proven Remotion auto-pipeline (`reference/06-brand-and-pipeline.md`, `formats/FORMATS.md`). Every video maps onto a brief.json + script.json → MP4.
> **Method:** Conclusions are derived from product code, schema, billing, competitor verbatim, and customer-voice evidence — **not** Repaxio marketing copy. Every recommendation carries **Evidence · Confidence 0–100% · Business Impact L/M/H · Effort L/M/H · Priority 1–10**.

---

## 0. How to read this doc

- **Content pillars (§2)** are *video themes grounded in buyer pain*, deliberately NOT a 1:1 copy of the four product pillars (that mistake is called out in `02-positioning-and-messaging.md` §0 truth #2 and `01-icp-and-problems.md` §1.1).
- **Calendar (§3)** is the week-by-week table (Weeks 1–13, ≥3 videos/week → **39 videos**).
- **Video detail cards (§4)** give every required field per video: Goal · ICP · Hook · Core message · CTA · Why-it-works (with evidence path) · Format · Theme · Preset(s) · Length · the five scorecard tags.
- **Production batching (§5)**, **compliance hold-list (§6)**, and **confidence ledger (§7)** close the doc.

**Scoring legend:** Confidence = how sure the claim/idea is sound. Business Impact = revenue/positioning leverage. Effort = work to script+render *given the pipeline* (footage already cheap, so Effort is mostly scripting/overlay accuracy + whether the feature is demo-ready). Priority 1–10 (10 = build first).

**Hard guardrails inherited from the evidence base (do not break in any script):**
1. **Never script "AI-Native" as the hook** — table stakes; Birdeye headlines the identical phrase. (`03-competitors-and-market.md` §0.1; `04-content-and-seo.md` §6.2) Use AI as a *how*, not a *what*.
2. **Never script review-gating language** ("send happy customers to Google," "only your happiest customers leave reviews," "earn points for a review"). The product's own `SmartRoutingConfig.tsx` currently *does* gate — so all **compliance-themed videos are BUILD-BUT-HOLD-PUBLISH** until that feature is fixed (`02-positioning-and-messaging.md` §2 Option E; `04-content-and-seo.md` §6.1). See §6.
3. **Don't promise self-serve checkout, free plan, listings sync, LinkedIn/YouTube publish, or a built "AI agent"** — all are stubbed/absent (`00-product-and-features.md` §2.1; `01-icp-and-problems.md` §5). CTAs say "Start your trial," never "sign up free in minutes."
4. **Pronounce "Reppaxio"** in every narration + add `captionFixups` (`06-brand-and-pipeline.md` §4).

---

## 1. Strategy in one paragraph

Repaxio is **reputation-first with growth wings**, sold into **the US (SMS/Stripe) and India (WhatsApp/Razorpay)**, and its strongest, most code-verified wedges are: a **transparent $79 price against contract-trap incumbents**, a **review-growth engine that *gets* reviews (not just monitors)**, **compliance-by-design** (gated on a product fix), **WhatsApp-native India**, and a **unified customer record** rivals can't copy (`03-competitors-and-market.md` §5.5; `02-positioning-and-messaging.md` §2.8). The video program therefore front-loads **BOFU switch/pricing + TOFU review-growth** (cheapest to believe, fastest to convert), interleaves **India** and **automation/retention**, and *holds* the highest-upside **compliance** angle until the SmartRouting gating contradiction is resolved. — **Confidence 84% · Impact High · Effort Low-Med · Priority 10.**

---

## 2. The 6 Content Pillars (video themes)

> Grounded in ICP pains (`01`), content/SEO opportunity (`04`), and positioning (`02`) — **not** the product's four pillars. Each lists its dominant Remotion theme, but individual videos may switch theme to match the feature shown.

| # | Content pillar | What it's about | Maps to buyer pain / SEO | Dominant Remotion theme | Evidence | Conf | Impact | Effort | Priority |
|---|---|---|---|---|---|---|---|---|---|
| **A** | **The Switch — transparent price, no contract trap** | Weaponize incumbents' billing scandals + the verified $79/$169/$399 price; "month-to-month, keep your number." | Pains #6/#7 (price/lock-in); BOFU "Podium/Birdeye/Weave alternative + pricing + cancel" | `repaxio-reputation` (amber) | `05` §13,§18 (Capterra verbatim); `PricingPlanSeeder.cs`; `03` §3 Wins 2–3; `04` §2.4 | **88%** | High | **Low** | **10** |
| **B** | **Get Reviews, Don't Just Monitor — the review-growth engine** | The #1 universal promise: it *gets* reviews (QR, post-visit ask, AI replies, Action Feed), shown per vertical. | Pain #1 ("monitor but don't GET"); "how to get more google reviews for my [vertical]" | `repaxio-reputation` (amber) | `05` §1; `00` features #1,2,4,12; `04` §3.1 #1, §2.3 | **86%** | High | Low-Med | **9** |
| **C** | **Compliant by Design — the safe way to get reviews** *(GATED)* | FTC/Google/HIPAA fear → "ask everyone, no incentive, no gating." **Highest-upside, currently blocked by product.** | Pain #10 (compliance dread); "is review gating illegal," HIPAA reviews | `repaxio-reputation` (amber) | `05` §15; `04` §6.1; `02` Option E | **84%**\* | High | High | **8**→9 (post-fix) |
| **D** | **WhatsApp-First India — dual-geo whitespace** | Review-after-payment on WhatsApp, INR/GST/Razorpay, loyalty in one app. No credible all-in-one rival. | India owner desire ("review on WhatsApp," 98% open); "google reviews with WhatsApp" | `repaxio-engagement` (emerald) | `05` §16; `02` §4 (`MessageDispatcher` geo-fork); `04` §2.4 | **80%** | High | Med | **8** |
| **E** | **Win Your Time Back — AI does the busywork** | Owner overwhelm/burnout → AI drafts replies, captions, posts; "set it and forget it." | Pain #3 (social = second job, 70% burnt out) | `repaxio-marketing` (violet) / `repaxio-engagement` | `05` §1 #3; `00` features #2,3,19; `04` §3.1 #4 | **78%**\*\* | Med-High | Med | **7** |
| **F** | **One Customer, Every Channel — retention & the unified record** | Cross-pillar moat: 5★ review → social post + loyalty trigger; Customer 360; win-back. | Retention/LTV; fragmentation; "turn reviews into social posts" | `repaxio` (pink, loyalty) / cross | `00` features #9,13,20; `03` §3 Win 5; `04` §3.2 #4 | **74%**\*\*\* | Med-High | Med | **7** |

\* **C confidence is in the *theme's value*, not in publish-readiness** — publish is blocked until `SmartRoutingConfig.tsx` stops sentiment-gating (`04` §6.1). Build now, hold release.
\*\* **E revenue discounted** — the Marketing/social pillar is a default-OFF Beta (`00` §1.1, `02-backend` gate); lead E videos with reputation/engagement automation (shipped), treat social-posting as "now in beta."
\*\*\* **F's flagship feature (Review→Social) ships default-OFF/opt-in** (`00` feature #20) — demoable but needs setup; loyalty-points-for-review is **banned**, so F scripts never tie points to reviews.

**Pillar mix across the 39 videos:** A ≈ 9 · B ≈ 8 · C ≈ 5 (held) · D ≈ 5 · E ≈ 5 · F ≈ 7. Front of the calendar is weighted to **A + B** (highest evidence-to-claim, lowest effort); C is deliberately deferred to Weeks 5+.

---

## 3. The 90-Day Calendar (Weeks 1–13, ≥3 videos/week = 39 videos)

> Sequenced quick-win-first: BOFU switch + TOFU review-growth lead; India/automation/retention interleave; compliance (held) and flagship promos land later. **Preset rule:** every video renders all three sizes from ONE ~$2 footage batch (`06-brand-and-pipeline.md` §5); the "Primary" column = where it's *designed* to live (Portrait = social/ads, Landscape = YouTube/site, Square = feed).

| Wk | # | Working title | Pillar | Format | Theme | Primary preset | ~Sec | Pri |
|---|---|---|---|---|---|---|---|---|
| **1** | V1 | Everything Podium Does. None of the Lock-In. | A | comparison | reputation | Portrait | 22 | 10 |
| 1 | V2 | Your Tool Watches Reviews. Ours Gets Them. | B | hook-explainer | reputation | Portrait | 20 | 10 |
| 1 | V3 | One QR Sticker. More Google Reviews by Friday. | B | feature-demo | reputation | Portrait/Square | 18 | 9 |
| **2** | V4 | 3 Locations on Birdeye: ~$900. On Repaxio: $169. | A | comparison | reputation | Portrait/Landscape | 18 | 9 |
| 2 | V5 | Got Burned by Podium or Birdeye? | A | objection-handler | reputation | Portrait | 20 | 9 |
| 2 | V6 | Salon Owners: More Reviews, No Awkward Ask. | B | problem-agitate-solve | reputation | Portrait | 20 | 8 |
| **3** | V7 | Restaurants: Get the Review at the Table. | B | feature-demo | reputation | Portrait/Square | 18 | 8 |
| 3 | V8 | A Review Lands. Your Reply Writes Itself. | B/E | feature-demo | reputation | Portrait | 18 | 9 |
| 3 | V9 | Half Your Google Reviews Gone Overnight. Why? | B | hook-explainer (news-jack) | reputation | Portrait | 20 | 7 |
| **4** | V10 | A Google Review, 30 Seconds After They Pay. | D | feature-demo | engagement | Portrait | 20 | 8 |
| 4 | V11 | Running the Kitchen AND the Instagram? | E | problem-agitate-solve | marketing | Portrait | 20 | 7 |
| 4 | V12 | Review Requests the Moment the Job Closes. | B | feature-demo | reputation | Portrait | 18 | 8 |
| **5** | V13 | A Discount for a Review? A $53,000 Mistake. | C🔒 | hook-explainer | reputation | Portrait | 22 | 8 |
| 5 | V14 | Your Best Review Just Became Your Best Ad. | F | feature-demo | marketing | Portrait/Square | 18 | 7 |
| 5 | V15 | Weave Costs a Fortune and Freezes Your Phones. | A | comparison | reputation | Portrait | 20 | 8 |
| **6** | V16 | 3 Ways to Get More Reviews This Month. | B | listicle-tips | reputation | Portrait/Landscape | 26 | 8 |
| 6 | V17 | WhatsApp: 98% Open. Your Email: Not Close. | D | problem-agitate-solve | engagement | Portrait | 18 | 7 |
| 6 | V18 | Turn One Visit Into Ten. | F | hook-explainer | repaxio (loyalty) | Portrait | 20 | 7 |
| **7** | V19 | "I Don't Have Time for Another Tool." | E | objection-handler | engagement | Portrait | 18 | 7 |
| 7 | V20 | We Built This Because We Hated the Contract Trap. | A | founder-POV | reputation | Portrait | 22 | 8 |
| 7 | V21 | Med Spas: Fill the Calendar, Skip the Scare. | C🔒/E | problem-agitate-solve | marketing | Portrait | 20 | 7 |
| **8** | V22 | Every Location, Without the Per-Location Gouge. | A | feature-demo | reputation | Portrait/Landscape | 20 | 8 |
| 8 | V23 | Detailers: Reels Bring Reach. We Bring Reviews. | E | feature-demo | marketing | Portrait | 18 | 7 |
| 8 | V24 | Founding-Partner Offer — Lock In Your Price. | A | retargeting-offer | reputation | Square/Portrait | 12 | 6 |
| **9** | V25 | From 12 Reviews to 90 in One Season. | B/F | testimonial | reputation | Portrait/Square | 20 | 7 |
| 9 | V26 | More Reviews & Repeat Customers — On WhatsApp. | D | pillar-promo (India) | engagement | Landscape/Portrait | 32 | 8 |
| 9 | V27 | "Will Asking for Reviews Get Me Banned?" | C🔒 | objection-handler | reputation | Portrait | 20 | 7 |
| **10** | V28 | Holiday Rush Is Coming. So Are the Reviews. | B | seasonal-local | reputation | Portrait | 18 | 7 |
| 10 | V29 | 5 Texts That Win Back a Lapsed Customer. | F | listicle-tips | engagement | Portrait | 24 | 7 |
| 10 | V30 | Catch the At-Risk Member Before the Bad Review. | F | problem-agitate-solve | engagement | Portrait | 20 | 6 |
| **11** | V31 | The Old Way: Five Apps. The New Way: One Login. | A/F | comparison | repaxio (cross) | Portrait | 20 | 7 |
| 11 | V32 | Every Review, Visit & Text in One Record. | F | hook-explainer | engagement | Portrait/Landscape | 20 | 7 |
| 11 | V33 | GoHighLevel Outages? Meet the Calm Alternative. | A | comparison | reputation | Portrait | 20 | 6 |
| **12** | V34 | Is Review Gating Illegal? Yes — Here's the Safe Way. | C🔒 | hook-explainer (authority) | reputation | Portrait/Landscape | 24 | 8 |
| 12 | V35 | Reply to Patient Reviews Without Breaking HIPAA. | C🔒 | feature-demo | reputation | Portrait | 20 | 7 |
| 12 | V36 | India: Reviews After Every Bill, Loyalty in One App. | D | feature-demo | engagement | Portrait | 18 | 7 |
| **13** | V37 | More 5-Star Reviews on Autopilot — No Contract Trap. | A/B | pillar-promo (flagship US) | reputation | Landscape/Square/Portrait | 34 | 9 |
| 13 | V38 | Everything a Local Business Needs to Grow — One App. | F | pillar-promo (suite) | repaxio (cross) | Landscape | 34 | 7 |
| 13 | V39 | Start This Week. Keep Your Number. Cancel Anytime. | A | retargeting-offer | reputation | Square/Portrait | 14 | 8 |

🔒 = **HOLD-PUBLISH** (compliance pillar; build the asset, do not release until SmartRouting gating is fixed — §6).

---

## 4. Video detail cards (every video, all required fields)

> Each card: **Goal · ICP · Hook (first spoken line) · Core message · CTA · Why-it-works + Evidence · scorecard.** Narration written here in plain English — apply the "Reppaxio" phonetic + `captionFixups` when authoring `script.json`. CTAs default to **"Start your trial at repaxio.com"** (never "free"/"self-serve in minutes").

### WEEK 1 — Quick-win BOFU + the hero promise

**V1 · "Everything Podium Does. None of the Lock-In."** — comparison · `repaxio-reputation` · Portrait (+Land/Sq) · ~22s
- **Goal:** Capture high-intent "Podium alternative" switchers; convert frustration into a trial.
- **ICP:** Auto repair/detailing + any owner burned by Podium/Birdeye.
- **Hook:** "She paid $1,800 just to leave her review tool. You shouldn't have to."
- **Core message:** Same jobs — reviews, two-way texting, review-to-social — at $79/mo, month-to-month, texting included; no $399 base, no can't-cancel-ever.
- **CTA:** "See the difference at repaxio.com."
- **Why it works (evidence):** Attributed Capterra verbatim is the sharpest sword in the deck ("You CANNOT cancel ever," "$1800 to release my number") and the price is code-verified $79. `05` §13/§18; `PricingPlanSeeder.cs` (via `03` §2.6); positioning headline #2 `02` §3.1.
- **Conf 84% · Impact High · Effort Low · Priority 10.**

**V2 · "Your Tool Watches Reviews. Ours Gets Them."** — hook-explainer · `repaxio-reputation` · Portrait · ~20s
- **Goal:** Own the #1 universal pain in one line; top-of-funnel scroll-stopper.
- **ICP:** All local SMBs with a Google Business Profile.
- **Hook:** "Your reviews tool watches. Ours gets you reviews."
- **Core message:** Monitoring shows the problem; Repaxio fixes it — automatic post-visit review requests + AI replies.
- **CTA:** "Start your trial at repaxio.com."
- **Why it works (evidence):** "Tools monitor but don't help GET more" is the single most resonant cross-vertical pain. `05` §1 pain #1; `04` §5 video #5; features `00` #1,2,4.
- **Conf 85% · Impact High · Effort Low · Priority 10.**

**V3 · "One QR Sticker. More Google Reviews by Friday."** — feature-demo · `repaxio-reputation` · Portrait/Square · ~18s
- **Goal:** Demo the single most demoable moment (QR-at-the-counter); vertical-swappable master.
- **ICP:** Salons, cafés, retail, any counter/table business.
- **Hook:** "One QR sticker. More Google reviews by Friday."
- **Core message:** A counter/table QR sends customers straight to your review form — no awkward ask.
- **CTA:** "Get your QR at repaxio.com."
- **Why it works (evidence):** QR designer is shipped (`00` feature #12); the "QR at the counter/table" tactic is in owners' own words; maximally demoable per the video-fit ranking. `05` §2,§7; `04` §5 video #3.
- **Conf 85% · Impact High · Effort Low · Priority 9.**

### WEEK 2 — Pricing math + objection + vertical spoke

**V4 · "3 Locations on Birdeye: ~$900. On Repaxio: $169."** — comparison · `repaxio-reputation` · Portrait/Landscape · ~18s
- **Goal:** Land the multi-location price knockout (a single killer number).
- **ICP:** 3–10-location groups / small franchises.
- **Hook:** "Three locations on Birdeye? About nine hundred a month."
- **Core message:** Flat multi-location pricing — 3 locations = $169 total, not 3× per-location billing.
- **CTA:** "Do the math at repaxio.com."
- **Why it works (evidence):** Per-location billing "multiplies fast" is a verbatim complaint; the math is code-verified ($169/3 loc vs ~$299×3). `PricingPlanSeeder.cs`; `04` §2.4/§5 video #8; `03` §2.6.
- **Conf 85% · Impact High · Effort Low · Priority 9.** *(Overlay numbers are `kpis`, never spoken claims the AI footage must render.)*

**V5 · "Got Burned by Podium or Birdeye?"** — objection-handler · `repaxio-reputation` · Portrait · ~20s
- **Goal:** Kill the "is yours another contract trap?" fear for the angriest cohort.
- **ICP:** Auto repair/detailing switchers.
- **Hook:** "Got burned by Podium or Birdeye?"
- **Core message:** Month-to-month, keep your number and your data, texting included.
- **CTA:** "Switch in a week — repaxio.com."
- **Why it works (evidence):** Auto owners are the most vocal anti-incumbent cohort with attributed verbatim; "month-to-month / keep your number" is the validated rebuttal. `05` §5,§13,§14; `01` ICP-3.
- **Conf 84% · Impact High · Effort Low · Priority 9.**

**V6 · "Salon Owners: More Reviews Without the Awkward Ask."** — problem-agitate-solve · `repaxio-reputation` · Portrait · ~20s
- **Goal:** Vertical cut of the review-growth engine for the #1-fit ICP.
- **ICP:** Salons & barbershops.
- **Hook:** "Your chair's full, but your reviews aren't growing."
- **Core message:** Ask at peak fresh-cut happiness — automatic, not a text 3 days later.
- **CTA:** "Fill your reviews — repaxio.com."
- **Why it works (evidence):** Salons are the cleanest all-pillar fit; "right after the haircut, not 3 days later" is owner language. `01` ICP-1; `05` §7.
- **Conf 80% · Impact High · Effort Low-Med · Priority 8.**

### WEEK 3 — Restaurant + AI replies + news-jack

**V7 · "Restaurants: Get the Review at the Table."** — feature-demo · `repaxio-reputation` · Portrait/Square · ~18s
- **Goal:** Restaurant vertical cut; table-QR + AI reply demo.
- **ICP:** Restaurants & cafés.
- **Hook:** "Get the review at the table — before they leave."
- **Core message:** Table QR → Google review; AI drafts your reply in your voice.
- **CTA:** "Try it at repaxio.com."
- **Why it works (evidence):** "QR code google review at the table" + extortion/Local-Pack fear are restaurant-owner verbatim; loyalty pillar is literally built for cafés. `05` §2; `01` ICP-2.
- **Conf 82% · Impact High · Effort Low · Priority 8.**

**V8 · "A Review Lands. Your Reply Writes Itself."** — feature-demo · `repaxio-reputation` · Portrait · ~18s
- **Goal:** Show AI replies + auto-reply (shipped, unlimited on every tier) → time-saving.
- **ICP:** Time-starved owner-operators (all verticals).
- **Hook:** "A new five-star review just landed — and the reply's already written."
- **Core message:** AI drafts on-brand replies; tap send, or auto-reply while you work.
- **CTA:** "Never leave a review unanswered — repaxio.com."
- **Why it works (evidence):** Auto-reply + brand-voice replies are BUILT and unlimited (`MonthlyAiRepliesLimit=-1`); attacks the burnout/time pain. `00` features #2,3; `01-frontend` AISettings; `05` §1 #3.
- **Conf 88% · Impact High · Effort Low · Priority 9.**

**V9 · "Half Your Google Reviews Gone Overnight. Here's Why."** — hook-explainer (news-jack) · `repaxio-reputation` · Portrait · ~20s
- **Goal:** Scroll-stopping fear/news-jack → demand for *generation*, not just monitoring.
- **ICP:** All owners anxious about review volatility.
- **Hook:** "Half your Google reviews, gone overnight. Here's why."
- **Core message:** Purges happen — the fix is steady, compliant review *velocity* you control.
- **CTA:** "Protect your reviews at repaxio.com."
- **Why it works (evidence):** Feb-2025 global review-purge incident + "+600% deletions" is a recurring panic; news-jackable. `05` §1 pain #4; `04` §5 video #6, §2.2.
- **Conf 78% · Impact Med · Effort Low · Priority 7.** *(Keep the fix line "ask every customer" — never "5-star only.")*

### WEEK 4 — India launch + social-burnout + home services

**V10 · "A Google Review, 30 Seconds After They Pay — on WhatsApp."** — feature-demo · `repaxio-engagement` · Portrait · ~20s
- **Goal:** Open the India whitespace with the single most validated India play.
- **ICP:** India local businesses (salon/restaurant/retail/clinic).
- **Hook:** "A Google review, thirty seconds after they pay — on WhatsApp."
- **Core message:** Review request right after the bill, on the channel India actually opens.
- **CTA:** "Built for India — repaxio.com."
- **Why it works (evidence):** "Review request after bill payment converts 3× within 30 min," 98% WhatsApp open; geo-fork is enforced in `MessageDispatcher`. `05` §16; `02` §4; `01` ICP overlay.
- **Conf 78% · Impact High · Effort Med · Priority 8.** *(Use `chat` WhatsApp bubbles overlay.)*

**V11 · "Running the Kitchen AND the Instagram?"** — problem-agitate-solve · `repaxio-marketing` · Portrait · ~20s
- **Goal:** Relatable burnout hook → AI-drafts-it (social pillar in Beta → frame softly).
- **ICP:** Restaurants/cafés drowning in social.
- **Hook:** "Running the kitchen AND the Instagram?"
- **Core message:** Let AI draft the captions and posts; you approve in seconds.
- **CTA:** "Get your evenings back — repaxio.com."
- **Why it works (evidence):** "Running two businesses — the kitchen and managing social media" + "70% burnt out by content." AI caption gen exists. `05` §2,§1 #3; `00` feature #19 (Beta — say "now in beta").
- **Conf 78% · Impact Med-High · Effort Med · Priority 7.**

**V12 · "Review Requests the Moment the Job Closes."** — feature-demo · `repaxio-reputation` · Portrait · ~18s
- **Goal:** Home-services cut; "set it and forget it" automation.
- **ICP:** HVAC / plumbing / electrical.
- **Hook:** "The job's done. The review request is already sent."
- **Core message:** Automatic post-job review asks — no tech has to remember.
- **CTA:** "Automate it at repaxio.com."
- **Why it works (evidence):** "Set it and forget it… when the job closes, no marketing staff needed" is the framing home-services owners like; reviews are the conversion gate. `05` §6.
- **Conf 80% · Impact Med-High · Effort Low · Priority 8.** *(Don't mention FSM integrations — none exist; `01` ICP-7.)*

### WEEK 5 — Compliance (HELD) + cross-pillar + Weave

**V13 · "A Discount for a Review? That's a $53,000 Mistake." 🔒** — hook-explainer · `repaxio-reputation` · Portrait · ~22s
- **Goal:** Shock-stat authority hook on the lowest-competition theme.
- **ICP:** Dental, med spa, restaurants, all incentive-tempted owners.
- **Hook:** "Offer a discount for a Google review? That's a fifty-three-thousand-dollar mistake."
- **Core message:** Incentives + sentiment gating are now FTC/Google violations — Repaxio asks *everyone*, no incentive.
- **CTA:** "Get reviews the safe way — repaxio.com."
- **Why it works (evidence):** FTC $53,088/violation; Google bans ALL incentives incl. loyalty points. `05` §15; `04` §5 video #2.
- **Conf 84% · Impact High · Effort High · Priority 8.** 🔒 **HOLD until SmartRouting fixed** (§6). Until then the product contradicts the claim.

**V14 · "Your Best Review Just Became Your Best Ad."** — feature-demo (cross-pillar) · `repaxio-marketing` · Portrait/Square · ~18s
- **Goal:** Show the Review→Social loop only Repaxio can demo (unified DB moat).
- **ICP:** All owners who want free content from happy customers.
- **Hook:** "Your best review just became your best ad. Automatically."
- **Core message:** A 5★ review auto-drafts a branded social post — reviews and social on one customer record.
- **CTA:** "See the loop at repaxio.com."
- **Why it works (evidence):** Review→Social is a cross-pillar feature rivals can't copy without a unified schema. `00` feature #20; `03` §3 Win 5; `04` §3.2 #4.
- **Conf 70% · Impact Med · Effort Med · Priority 7.** *(Feature is default-OFF/opt-in — enable in a demo org before filming the overlay; `00` feature #20.)*

**V15 · "Weave Costs a Fortune and Freezes Your Phones."** — comparison · `repaxio-reputation` · Portrait · ~20s
- **Goal:** Dental "Weave alternative" capture.
- **ICP:** Dental / orthodontics / optometry on Weave.
- **Hook:** "Pricey, and the phones reset every other week?"
- **Core message:** Modern, transparent reputation + messaging without the reliability tax.
- **CTA:** "A calmer alternative — repaxio.com."
- **Why it works (evidence):** Weave verbatim: "cost a little high," "customer service difficult… closes out problems," "phones reset bi-weekly." `05` §3; `03` §2.1.
- **Conf 80% · Impact High · Effort Low · Priority 8.** *(Avoid HIPAA/PMS-integration claims — `01` ICP-6; no dental PMS integration exists.)*

### WEEK 6 — Listicle value + India + loyalty

**V16 · "3 Ways to Get More Reviews This Month."** — listicle-tips · `repaxio-reputation` · Portrait/Landscape · ~26s
- **Goal:** Evergreen SEO/value asset; soft sell; YouTube-friendly.
- **ICP:** All local SMBs.
- **Hook:** "Three ways to get more Google reviews this month — without being awkward."
- **Core message:** (1) Ask at the counter with a QR, (2) text right after the visit, (3) reply to every review. Repaxio does all three.
- **CTA:** "Start your trial — repaxio.com."
- **Why it works (evidence):** "Get reviews, don't just monitor" is the hero theme; listicle = high video-fit + SEO. `04` §3.1 #1, §5 video #10.
- **Conf 85% · Impact High · Effort Low · Priority 8.**

**V17 · "WhatsApp: 98% Open. Your Email: Not Close."** — problem-agitate-solve · `repaxio-engagement` · Portrait · ~18s
- **Goal:** India channel-reframe; agitate email/SMS underperformance.
- **ICP:** India local businesses.
- **Hook:** "Your email gets ignored. WhatsApp gets opened 98% of the time."
- **Core message:** Reach customers where they actually are — WhatsApp-native, INR, Razorpay.
- **CTA:** "WhatsApp-first growth — repaxio.com."
- **Why it works (evidence):** "98% open rate, people always check WhatsApp" is owner language; India BSPs lack reputation/loyalty. `05` §16; `04` §2.4.
- **Conf 76% · Impact High · Effort Med · Priority 7.**

**V18 · "Turn One Visit Into Ten."** — hook-explainer (loyalty) · `repaxio` (pink) · Portrait · ~20s
- **Goal:** Retention/loyalty intro; LTV story.
- **ICP:** Cafés, salons, retail (high-repeat).
- **Hook:** "A first visit is nice. Ten is a business."
- **Core message:** Points, tiers, and a branded rewards page bring customers back — included, not an add-on.
- **CTA:** "Build loyalty — repaxio.com."
- **Why it works (evidence):** Loyalty is BUILT and ON for every tier; "65% of revenue from existing customers." `00` feature #9,11; `05` §9; `02` value-ladder.
- **Conf 75% · Impact Med · Effort Low-Med · Priority 7.** *(Never tie points to reviews — banned; `05` §15.)*

### WEEK 7 — Objection + founder + med spa (held)

**V19 · "I Don't Have Time for Another Tool."** — objection-handler · `repaxio-engagement` · Portrait · ~18s
- **Goal:** Kill the time/learning-curve objection.
- **ICP:** Solo owner-operators.
- **Hook:** "I don't have time for another tool."
- **Core message:** The AI drafts the replies and posts; you just approve. Set it and forget it.
- **CTA:** "Two-minute setup — repaxio.com."
- **Why it works (evidence):** "No time to learn another tool" recurs across verticals; assistive AI is shipped (don't claim full autonomy — agent not built). `05` §14; `02` §3.5; `00` §2.1 (agent not built).
- **Conf 80% · Impact Med-High · Effort Low · Priority 7.**

**V20 · "We Built This Because We Hated the Contract Trap."** — founder-POV · `repaxio-reputation` · Portrait · ~22s
- **Goal:** Authentic first-person trust builder around the anti-incumbent wedge.
- **ICP:** All burned-by-vendor owners.
- **Hook:** "We got tired of watching local businesses get trapped in contracts."
- **Core message:** Transparent price, month-to-month, your data is yours — the platform we wished existed.
- **CTA:** "Join us — repaxio.com."
- **Why it works (evidence):** The category is losing on *trust* faster than features; the contract-trap wound is the cheapest converting message. `03` §5.1; `05` §13; `02` Option A.
- **Conf 80% · Impact High · Effort Low · Priority 8.**

**V21 · "Med Spas: Fill the Calendar, Skip the Scare." 🔒** — problem-agitate-solve · `repaxio-marketing` · Portrait · ~20s
- **Goal:** High-ticket med-spa demand; compliant content angle.
- **ICP:** Med spa & aesthetics.
- **Hook:** "A slow week at a med spa is an expensive week."
- **Core message:** Compliant captions + reviews that fill the calendar — without a medical claim or a gating fine.
- **CTA:** "Fill your calendar — repaxio.com."
- **Why it works (evidence):** Med spas afford Pro ($399); IG is the storefront; the $4.2M gating fine is top-of-mind. `01` ICP-4; `05` §4.
- **Conf 78% · Impact High · Effort Med · Priority 7.** 🔒 **HOLD on compliance line** + verify BAA/consent claims before any "HIPAA-safe" wording (`01` ICP-4; no BAA evidence).

### WEEK 8 — Multi-location + detailers + offer

**V22 · "Every Location, Without the Per-Location Gouge."** — feature-demo · `repaxio-reputation` · Portrait/Landscape · ~20s
- **Goal:** Multi-location management + flat pricing for highest-ACV ICP.
- **ICP:** 3–10-location groups / franchises.
- **Hook:** "Five locations shouldn't cost five times the software."
- **Core message:** Manage every location from one login, compare them, and pay flat.
- **CTA:** "Scale without the gouge — repaxio.com."
- **Why it works (evidence):** Multi-location is the deliberate architectural wedge; per-location billing is the universal incumbent complaint. `00` feature #24; `04` §2.4 #7; `01` ICP-5.
- **Conf 80% · Impact High · Effort Low · Priority 8.** *(Don't show team-member location-access UI — it's a `Math.random()` stub; `00` §2.1.)*

**V23 · "Detailers: Reels Bring Reach. We Bring Reviews."** — feature-demo · `repaxio-marketing` · Portrait · ~18s
- **Goal:** Auto-detailing content-native cut.
- **ICP:** Car detailers / content-native auto.
- **Hook:** "Your Reels bring the reach. We bring the reviews."
- **Core message:** Turn that reach into Google reviews and repeat bookings.
- **CTA:** "Convert the reach — repaxio.com."
- **Why it works (evidence):** "Snow foam Reels are the most loved format"; detailers are content-native but need the review/booking layer. `05` §5.
- **Conf 78% · Impact Med · Effort Med · Priority 7.**

**V24 · "Founding-Partner Offer — Lock In Your Price."** — retargeting-offer · `repaxio-reputation` · Square/Portrait · ~12s
- **Goal:** Bottom-funnel nudge for warm audiences.
- **ICP:** Trial-started / site-visited retargeting pool.
- **Hook:** "Founding partner — lock in your price."
- **Core message:** Early-adopter pricing, month-to-month, no contract.
- **CTA:** "Claim it — repaxio.com."
- **Why it works (evidence):** Retargeting + transparent-price wedge converts warm traffic; shortest format. `04` §5; format library retargeting-offer.
- **Conf 70% · Impact Med · Effort Low · Priority 6.** *(Verify the offer is real before publishing; don't imply a free plan.)*

### WEEK 9 — Testimonial + India promo + objection (held)

**V25 · "From 12 Reviews to 90 in One Season."** — testimonial · `repaxio-reputation` · Portrait/Square · ~20s
- **Goal:** Proof/results story (anonymized until real testimonials exist).
- **ICP:** Restaurants / salons.
- **Hook:** "Twelve reviews in three years. Ninety in one season."
- **Core message:** Steady, automatic review velocity changes who shows up in the Local Pack.
- **CTA:** "Your turn — repaxio.com."
- **Why it works (evidence):** Review-volume gap drives choice ("156 reviews chosen over 28"); proof content is rare in-category. `05` §9; format library testimonial (use role labels, no fabricated names).
- **Conf 70% · Impact Med-High · Effort Med · Priority 7.** *(Overlay the result as `kpis`; do NOT invent a person/quote — anonymized until a real customer signs off.)*

**V26 · "More Reviews & Repeat Customers — On WhatsApp."** — pillar-promo (India) · `repaxio-engagement` · Landscape/Portrait · ~32s
- **Goal:** Flagship India brand/feature promo (8 scenes).
- **ICP:** India local SMBs.
- **Hook:** "More Google reviews and repeat customers — over WhatsApp."
- **Core message:** Reviews after every bill, loyalty, and messaging in one app — INR, GST, Razorpay built in.
- **CTA:** "Built for India — repaxio.com."
- **Why it works (evidence):** The dual-geo edge is the most defensible asset and the clear #1 wedge inside India. `02` Option C; `03` §3 Win 1; `02` §4.
- **Conf 82% · Impact High · Effort Med · Priority 8.**

**V27 · "Will Asking for Reviews Get Me Banned?" 🔒** — objection-handler · `repaxio-reputation` · Portrait · ~20s
- **Goal:** Convert compliance dread into trust.
- **ICP:** Dental / restaurants / all compliance-anxious.
- **Hook:** "Will asking for reviews get me banned?"
- **Core message:** We ask every customer, after the visit, with no incentive — the way Google and the FTC allow.
- **CTA:** "Ask the safe way — repaxio.com."
- **Why it works (evidence):** "Is asking even legal?" is a top objection; compliant collection is the on-trend wedge. `05` §2,§15; `02` §3.5.
- **Conf 80% · Impact High · Effort Med · Priority 7.** 🔒 **HOLD until SmartRouting fixed** — claiming "no gating" while the product gates is a liability (§6).

### WEEK 10 — Seasonal + win-back + fitness

**V28 · "Holiday Rush Is Coming. So Are the Reviews."** — seasonal-local · `repaxio-reputation` · Portrait · ~18s
- **Goal:** Timely hook; reuse review-growth body with a seasonal frame.
- **ICP:** Retail / restaurants pre-holiday.
- **Hook:** "The holiday rush is coming — and so are the reviews."
- **Core message:** Capture the seasonal surge of happy customers as reviews, automatically.
- **CTA:** "Get ready — repaxio.com."
- **Why it works (evidence):** Holiday/season prep is a stated buying trigger for retail. `05` §9; format library seasonal-local.
- **Conf 72% · Impact Med · Effort Low · Priority 7.**

**V29 · "5 Texts That Win Back a Lapsed Customer."** — listicle-tips · `repaxio-engagement` · Portrait · ~24s
- **Goal:** Value/SEO listicle showcasing campaigns + win-back.
- **ICP:** Salons / fitness / retail.
- **Hook:** "Five texts that bring a lapsed customer back."
- **Core message:** Win-back campaigns (SMS US / WhatsApp India) reactivate quiet customers — compliantly.
- **CTA:** "Win them back — repaxio.com."
- **Why it works (evidence):** Win-back/reactivation is a high-value outcome; campaigns + consent are shipped. `00` feature #15,16; `01` §3 outcome #7.
- **Conf 74% · Impact Med · Effort Low · Priority 7.**

**V30 · "Catch the At-Risk Member Before the Bad Review."** — problem-agitate-solve · `repaxio-engagement` · Portrait · ~20s
- **Goal:** Fitness retention cut.
- **ICP:** Gyms & studios.
- **Hook:** "The bad review starts with a complaint you never saw."
- **Core message:** Two-way texting catches at-risk members early — before they churn or post.
- **CTA:** "Keep members — repaxio.com."
- **Why it works (evidence):** Equipment/cleanliness complaints become reviews; retention is the gym obsession. `05` §11; `01` ICP-8.
- **Conf 72% · Impact Med · Effort Med · Priority 6.**

### WEEK 11 — Consolidation + unified record + agency (careful)

**V31 · "The Old Way: Five Apps. The New Way: One Login."** — comparison · `repaxio` (cross) · Portrait · ~20s
- **Goal:** Tool-fragmentation consolidation pitch (use `chips` to contrast).
- **ICP:** Owners juggling reviews + social + SMS + loyalty in separate apps.
- **Hook:** "Five logins, a spreadsheet, and replies you forget to send."
- **Core message:** Reviews, social, messaging, and loyalty on one customer record, one login.
- **CTA:** "Replace the stack — repaxio.com."
- **Why it works (evidence):** Fragmentation is a top operational pain; unified DB is the moat. `05` §7; `00` feature #13; format library comparison skeleton.
- **Conf 80% · Impact Med-High · Effort Low · Priority 7.** *(Frame as "good enough, included" — never "beats Buffer/Smile.io"; `03` §6 #8.)*

**V32 · "Every Review, Visit & Text in One Record."** — hook-explainer · `repaxio-engagement` · Portrait/Landscape · ~20s
- **Goal:** Customer 360 / unified-record differentiator.
- **ICP:** Multi-pillar / data-conscious owners, multi-location.
- **Hook:** "Every review, visit, and message — in one customer record."
- **Core message:** One profile per customer, built from every interaction, that you own and can export.
- **CTA:** "See Customer 360 — repaxio.com."
- **Why it works (evidence):** Customer 360 + cross-pillar auto-population is the structural moat. `00` feature #13; `02` Option D; `03` §3 Win 5.
- **Conf 75% · Impact Med · Effort Med · Priority 7.** *(Verify self-serve export exists before saying "export" strongly; `04` §6.4.)*

**V33 · "GoHighLevel Outages? Meet the Calm Alternative."** — comparison · `repaxio-reputation` · Portrait · ~20s
- **Goal:** Capture GHL-frustration intent (treat agencies as a channel, not core ICP).
- **ICP:** Small agencies / multi-client managers shopping after a GHL failure.
- **Hook:** "Another GoHighLevel outage in front of your client?"
- **Core message:** Reliable delivery, transparent per-location pricing, responsive support.
- **CTA:** "A calmer platform — repaxio.com."
- **Why it works (evidence):** GHL "support is a lottery," deliverability drops, charges-after-cancel are a rich vein. `05` §12; `03` §2.3.
- **Conf 70% · Impact Med · Effort Low · Priority 6.** *(Do NOT promise white-label/sub-account resale — not built; `01` ICP-12. Sell reliability + pricing, not agency features.)*

### WEEK 12 — Compliance authority (HELD) + HIPAA + India

**V34 · "Is Review Gating Illegal? Yes — Here's the Safe Way." 🔒** — hook-explainer (authority) · `repaxio-reputation` · Portrait/Landscape · ~24s
- **Goal:** Definitive-answer authority asset on a fear-driven, low-competition query.
- **ICP:** Dental / med spa / healthcare / all.
- **Hook:** "Is review gating illegal? Yes — and here's the safe way."
- **Core message:** Routing only happy customers to Google is now a named FTC violation; ask everyone instead.
- **CTA:** "The compliant way — repaxio.com."
- **Why it works (evidence):** "Is review gating illegal" is a snippet-able, fear-driven query incumbents avoid; FTC warning letters Dec-2025. `04` §3.4, §6.1; `05` §15.
- **Conf 84% · Impact High · Effort Med · Priority 8.** 🔒 **HOLD — this is the exact claim the product currently contradicts** (§6). Highest-upside asset once unblocked.

**V35 · "Reply to Patient Reviews Without Breaking HIPAA." 🔒** — feature-demo · `repaxio-reputation` · Portrait · ~20s
- **Goal:** Healthcare reply-guardrail demo.
- **ICP:** Healthcare clinics / dental.
- **Hook:** "Replying to a patient review can break HIPAA in one sentence."
- **Core message:** AI replies built to never reveal someone is a patient; messaging is consent-tracked.
- **CTA:** "Reply safely — repaxio.com."
- **Why it works (evidence):** "Don't even acknowledge they're a patient" is the headline healthcare fear; a $25k fine is cited. `05` §8; `01` ICP-10.
- **Conf 78% · Impact Med · Effort Med · Priority 7.** 🔒 **HOLD + verify** the HIPAA-safe reply guardrail actually ships and whether a BAA is offered before any claim (`02` §3.5; `00` caveats).

**V36 · "India: Reviews After Every Bill, Loyalty in One App."** — feature-demo · `repaxio-engagement` · Portrait · ~18s
- **Goal:** India cross-pillar (reviews + loyalty) cut.
- **ICP:** India retail / salon.
- **Hook:** "One app: a review after every bill, and a reason to come back."
- **Core message:** Reviews on WhatsApp + a loyalty habit, in INR, on one record.
- **CTA:** "Grow in India — repaxio.com."
- **Why it works (evidence):** India owners want review-after-payment + repeat-customer mechanics; no all-in-one rival there. `05` §16; `04` §2.4.
- **Conf 76% · Impact Med-High · Effort Med · Priority 7.**

### WEEK 13 — Flagship promos + CTA push

**V37 · "More 5-Star Reviews on Autopilot — Without the Contract Trap."** — pillar-promo (flagship US) · `repaxio-reputation` · Landscape/Square/Portrait · ~34s
- **Goal:** The hero US brand promo (8 scenes), recommended headline #1.
- **ICP:** US local SMBs.
- **Hook:** "Get more five-star reviews on autopilot — without the contract trap."
- **Core message:** Reviews, customer texting, and your social proof in one place. From $79/mo, month-to-month, texting included.
- **CTA:** "Start your trial — repaxio.com."
- **Why it works (evidence):** This is the top-ranked headline in positioning (combines reputation pain + anti-incumbent + price). `02` §3.1 #1, §2.8.
- **Conf 85% · Impact High · Effort Low-Med · Priority 9.**

**V38 · "Everything a Local Business Needs to Grow — One App."** — pillar-promo (suite) · `repaxio` (cross) · Landscape · ~34s
- **Goal:** Honest all-in-one suite overview (reputation-led, not "4 equal pillars").
- **ICP:** All local & multi-location SMBs.
- **Hook:** "Reviews, repeat customers, and messaging — finally in one app."
- **Core message:** Built reputation-first, then loyalty, messaging, and social on one customer record.
- **CTA:** "See it all — repaxio.com."
- **Why it works (evidence):** Real cross-pillar unified DB is genuine; but lead reputation-first (don't claim 4 equal/GA pillars). `00` §1.1; `02` truth #2; `03` §3 Win 5.
- **Conf 75% · Impact Med · Effort Med · Priority 7.** *(Marketing/social shown as "now in beta"; no LinkedIn/YouTube; `00` §2.1.)*

**V39 · "Start This Week. Keep Your Number. Cancel Anytime."** — retargeting-offer / CTA push · `repaxio-reputation` · Square/Portrait · ~14s
- **Goal:** Closing nudge that re-states the anti-lock-in promise.
- **ICP:** Warm/BOFU retargeting pool.
- **Hook:** "Start this week. Keep your number. Cancel anytime."
- **Core message:** Transparent price, no contract, your data is yours.
- **CTA:** "Start your trial — repaxio.com."
- **Why it works (evidence):** Restates the validated wedges (transparent price, month-to-month, keep number/data) at the moment of decision. `05` §13,§14; `02` §3.5.
- **Conf 80% · Impact High · Effort Low · Priority 8.**

---

## 5. Production batching (share footage themes → save Wan $)

> Each video is its own ~$2 Wan batch that already yields all 3 presets. Two levers cut total spend further:

**Lever 1 — One master script → many vertical overlay cuts (biggest saver).** Build a single "review-growth" master (V2/V3 footage of *owner + phone + counter QR + glowing review card + rising-star KPIs*), render it, then produce **V6 (salon), V7 (restaurant), V12 (home services), V28 (seasonal)** by swapping only `overlay`/`heading` text and re-rendering against the **same cached footage** (`public/footage/<slug>/` copied/reused) — near-$0 incremental footage. The pipeline caches per slug; copy the master's `16x9` cache into each derivative slug before generating. Evidence: `04` §5 "one script → many ICP cuts"; `06-brand-and-pipeline.md` §5. **Conf 80%.**

**Lever 2 — Group by visual setting so prompts (and copied caches) are reusable.**

| Footage cluster | Visual setup (text-free) | Videos |
|---|---|---|
| **Counter/table QR + review card** | owner with phone, QR sticker, glowing 5★ card | V2, V3, V6, V7, V12, V16, V28 |
| **Auto shop bay** | mechanic/detailer, car, phone | V1, V5, V23 |
| **Generic owner-with-phone (calm)** | relaxed owner, soft AI-assist glow | V8, V19, V20, V37, V39 |
| **WhatsApp / India** | hands on phone, chat-bubble glow, market/shop | V10, V17, V26, V36 |
| **Abstract KPI / rising-star curve** | premium bokeh, rising glow, no numbers in footage | V4, V9, V25, V29 |
| **Cluttered "old way" desk** | several phones/screens late at night | V31, V33 |
| **Clinic / med-spa (clean, bright)** | front desk, tablet, treatment room (no faces/PHI) | V13, V15, V21, V27, V34, V35 |
| **Multi-location / map** | several storefronts, single dashboard glow | V22, V32 |
| **Social-energy (violet)** | phone with social glow, café/IG vibe | V11, V14, V23 |

Reuse a cluster's `prompt` text (and where framing matches, the cached clips) across its videos. Note: KPI/old-way/abstract clusters are the most reusable because they have no ICP-specific subject. — **Conf 78% · Impact Med (cost) · Effort Low · Priority 6.**

**Lever 3 — Promos last.** Flagship promos (V26, V37, V38) are 32–34s/8-scenes and the most expensive; build them in Weeks 9/13 after the short-form library has validated which hooks land, so the promo reuses proven beats and footage clusters. — **Conf 75%.**

---

## 6. Compliance HOLD-list (build now, publish after the product fix)

**Five videos are marked 🔒 and MUST NOT be published until `client/src/components/location/SmartRoutingConfig.tsx` is changed to stop sentiment-gating** (ask everyone, route nobody to Google by rating): **V13, V21 (compliance line), V27, V34, V35.**

- **Why:** The product currently ships review gating ("send happy customers to public reviews," default 4★ threshold). Running "we never gate / FTC-safe" content while that toggle exists turns the ad into a liability exhibit. `02` §0 truth #5, Option E; `04` §6.1; `05` §15. **Conf 90%.**
- **What to do meanwhile:** Script and storyboard them now (the copy is ready), get them rendered to draft, and **queue for release the day the gating fix ships** — at which point pillar C jumps from Priority 8 to 9 and becomes the most differentiated wedge into the highest-LTV verticals (dental/med-spa/healthcare). `01` §6; `03` §6 #4.
- **Also verify before any health-vertical claim:** that a HIPAA-safe reply guardrail truly ships and whether a BAA is offered (V35, V21) — no evidence either exists in code. `00` §2.1; `02` §5.

---

## 7. Confidence ledger & honest caveats

| Area | Confidence | Note |
|---|---|---|
| Pillar A (price/contract-trap) videos | **85–88%** | Strongest: code-verified prices + attributed Capterra verbatim (`05` §13; `PricingPlanSeeder.cs`). |
| Pillar B (review-growth) videos | **82–86%** | Universal pain #1 + shipped QR/AI-reply features (`05` §1; `00` #1,2,4,12). |
| Pillar D (India) videos | **76–82%** | Geo-fork is code-verified; owner verbatim is mostly vendor-blog (`05` §16 capped). |
| Pillar E (automation/social) videos | **74–78%** | Social pillar is Beta default-OFF — revenue discounted; lead with shipped reputation/engagement AI. |
| Pillar F (retention/unified) videos | **70–75%** | Review→Social is opt-in/default-OFF; loyalty rivals under-researched (`03` §4 #9). |
| Pillar C (compliance) videos | **84% value / 0% publish-ready** | Theme is the best in-market — but BLOCKED by the gating product reality until fixed (§6). |
| Calendar sequencing | **80%** | Quick-win-first ordering is sound; exact week placement is adjustable to ad-test results. |
| Footage-batching savings | **78%** | Cache-reuse across vertical cuts works in principle; validate the cache-copy step on the first master. |

**What I did NOT verify this pass:** that each "BUILT" feature works end-to-end at runtime (no app run); whether the SmartRouting fix has shipped (assume not — treat C as held); whether a self-serve data-export or BAA exists; real conversion/retention numbers (all lift figures in source are vendor claims, kept out of scripts). **Source-of-truth ranking when in doubt:** code/schema/seed-data > current ADRs/pillar docs > root README (stale). All testimonial videos use anonymized role labels until a real customer signs off — never fabricate a name or quote.

*End of 05-video-strategy-90day.md.*
