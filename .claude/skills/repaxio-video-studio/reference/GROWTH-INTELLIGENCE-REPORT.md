# Repaxio — Executive Growth-Intelligence Report

> **Author:** VP of Growth (adversarial, evidence-first synthesis)
> **Date:** 2026-06-30
> **Product:** REPAXIO by FoundHex Inc. — currently self-described as an *"AI-Native Customer Growth Platform for Local Businesses"* (Loyalty · Reputation · Marketing · Engagement), sold into the USA (Stripe) and India (Razorpay).
> **What this is:** The front-door / table-of-contents for the Repaxio reference library. It ties together five deep analyses (product, ICP, positioning, competitors, content/SEO) plus the underlying evidence base, and converts them into one ranked, time-boxed growth plan. **Nothing here trusts Repaxio's own marketing copy.** Every conclusion is derived from code, schema, billing seeders, UI, internal docs, and live customer/competitor research — and re-verified against the source repo at `C:/myStuff/Review/Review-BE`.
> **Scope caveat:** Code-present ≠ runtime-verified (the app was not executed). Market-sizing is directional only. Confidence is stated per claim and capped where evidence is thin.

---

## How to read every recommendation in this report

Each ranked claim carries the five client-required tags:

| Tag | Meaning |
|---|---|
| **Evidence** | The file path or URL the conclusion is derived from. |
| **Confidence** | 0–100% — how sure we are the claim is *true*. |
| **Impact** | Low / Med / High — leverage on Repaxio's revenue or differentiation. |
| **Effort** | Low / Med / High — work to credibly deliver / message it *given the current build*. |
| **Priority** | 1–10 (10 = do first) — blended impact ÷ effort × urgency. |

Source-of-truth ranking when sources conflict: **code / schema / seed-data > current ADRs > current pillar docs > root README / PROJECT_SUMMARY (stale).**

---

# 1. Executive Summary — the truths that matter most

The product is stronger than its story, and its story is aimed at the wrong target. Repaxio has built a real, dual-geo, multi-pillar platform — but it is leading with its weakest, most commoditized claim ("AI-Native") while sitting on four genuinely defensible edges, and it is shipping two conversion-critical stubs and one legal landmine that quietly undermine the exact wedges it should own. The seven truths below are ranked by how much they should change what the company does next.

| # | Truth (several challenge the founders' assumptions) | Evidence | Conf. | Impact | Effort | Priority |
|---|---|---|---|---|---|---|
| 1 | **It is NOT a symmetric four-pillar product — it is a reputation platform with three growth wings.** The IA puts Reputation at the top level and demotes Loyalty/Engagement/Marketing to a collapsible "Growth" section; onboarding is reputation-only ("let's get your reviews flowing"); Marketing ships **off by default**; the code namespace is still literally `ReviewHub.*`. Either fix the product to match the "4 equal pillars" story or fix the story to match the product. | `00-product-and-features.md` §1.1–§1.2; `Navigation.tsx:121-147`; `OnboardingWizard.tsx:485-552`; `Organization.cs:157` (`IsMarketingEnabled=false`) | 90% | High | Low | 10 |
| 2 | **"AI-Native" is the single weakest thing to lead with.** Birdeye headlines the *identical* phrase; Podium ships an "AI Employee"; AiSensy runs agents in India. It is table stakes — zero differentiation. The defensible wedge is structural: **dual-geo (US SMS/Stripe + India WhatsApp/Razorpay) + one unified customer DB + compliance-by-construction + transparent pricing.** | `02-positioning-and-messaging.md` §0; `03-competitors-and-market.md` §0.1, §5.5; Birdeye AI-native press release | 88% | High | Low | 10 |
| 3 | **The pricing advantage is real and CODE-VERIFIED — and the sharpest sword is the incumbents' billing scandals, not the feature list.** Seeded prices: US **$79 / $169 / $399**; India **₹2,999 / ₹6,499 / ₹14,999** — ~74% cheaper than Birdeye at 1 location, ~87% at 10. Against this sit attributed Capterra quotes: "You CANNOT cancel ever" (Podium, D- BBB), "$1,800 to release my number," "forced us to stay the entire year" (Birdeye, 113 BBB complaints). | `PricingPlanSeeder.cs:36-262`; `03-competitors-and-market.md` §2.6; `05-customer-voice.md` §13 | 90% | High | Low | 10 |
| 4 | **A compliance LANDMINE sits inside the product — simultaneously the biggest risk and the biggest differentiation opportunity.** SmartRouting routes ≥-threshold customers to Google ("Only your happiest customers leave public reviews") = sentiment gating; the loyalty merchant guide literally suggests "Free coffee with 5★ feedback" = incentive-on-sentiment. **Both are now banned** (FTC $53,088/violation 2026; Google bans all review incentives incl. loyalty points). Fix it and "compliant-by-design" becomes the #1 wedge into the highest-LTV verticals; ignore it and it becomes a lawsuit exhibit. | `SmartRoutingConfig.tsx:36-38,55-93`; `docs/loyalty-merchant-guide.md:35`; `05-customer-voice.md` §15 | 86% | High | Med | 10 |
| 5 | **Two conversion-critical defects are SHIPPING today.** (a) Free→Paid self-serve upgrade is not wired — the UI tells trial users "isn't wired up yet — contact support." (b) Team-member location-access is **fabricated with `Math.random()`** — fake RBAC data rendered next to every team member. Both directly undercut the self-serve and multi-location wedges the GTM depends on. | `BillingSettings.tsx:166-171`; `TeamSettings.tsx:363,440`; `TeamManagement.tsx:351,428` | 90% | High | Med | 9 |
| 6 | **The defensible India play is the least-contested arena in the whole market.** US incumbents have weak/no WhatsApp/INR/Razorpay; India BSPs (AiSensy/Wati) have no reputation/loyalty suite; Zoho is broad-but-dated. The validated owner desire — "Google review request on WhatsApp right after bill payment converts 3× within 30 min" — maps directly to shipped features. | `02-backend-integrations.md` §4; `03-competitors-and-market.md` §3 (Win #1); `05-customer-voice.md` §16 | 82% | High | Med | 8 |
| 7 | **The docs lie in both directions — trust code, not docs.** Root docs (README/PROJECT_SUMMARY) still describe an old "ReviewHub, $49/$149" product; strategy docs call shipped features "not built" and pitch an agentic agent that exists only in a recommendations doc. Internal misalignment is a real GTM risk (sales will repeat stale claims). | `00-product-and-features.md` §1.4(5); `03-internal-strategy.md` §1, §5 | 88% | Med | Low | 6 |

**The one-paragraph strategic read:** Stop leading with "AI-Native, four equal pillars." Lead the **US** with a reputation-first, anti-contract-trap wedge ("Get more 5-star reviews on autopilot — without the contract trap, from $79/mo, texting included"); lead **India** with WhatsApp-native review-and-loyalty; carry **dual-geo + unified customer DB** as the investor/corporate umbrella; and unlock **compliance-by-design** as the high-LTV vertical accelerator — but only *after* fixing the SmartRouting gating that currently makes that claim false. Fix the two shipping stubs (self-serve checkout, RBAC) before scaling any motion that depends on them.

---

# 2. Customer Research Findings (synthesized)

Synthesized from `05-customer-voice.md` (11 verticals, June 2026 web research + attributed Capterra verbatim) and cross-checked against shipped features in `00`/`01`. **Evidence-quality note:** the strongest material is *attributed Capterra* competitor-pain verbatim (✅, ~88% conf.); Reddit/Quora bodies were crawler-blocked, so vertical long-tail leans on secondary snippets (◻️, 72–80%).

## 2.1 Frustrations — the 10 universal pains (ranked by recurrence × intensity)

| # | Pain | How owners say it | Repaxio's shipped answer | Conf. |
|---|---|---|---|---|
| 1 | **Tools *monitor* reviews but don't help me *GET* more** | "I see dashboards but no clear next action" | QR/feedback flow + review-request campaigns + Action Feed | 88% |
| 2 | **Contracts trap you; cancellation is a nightmare** | "impossible to cancel"; "$1,800 to release my number"; "forced us to stay the entire year" | Month-to-month positioning (claim — see risk #2) | 88% |
| 3 | **No time for social; it's a "second job"** | "running two businesses — the kitchen and the social media"; "70% of owners burnt out by content" | AI drafts replies/captions/Reels; auto-reply | 85% |
| 4 | **Software too expensive / nickel-and-dimes** | "absurd compared to other products"; "mass texting is a separate cost" | Messaging *included*; transparent low base | 80% |
| 5 | **Reviews vanish without warning → panic** | "review count cut in half"; +600% deletions post-Gemini moderation | Monitoring, alerts, Action Feed, flag-fake | 84% |
| 6 | **Fear of fake / extortion / sabotage reviews** | "scammers flooding restaurants with 1-stars to extort" | Flag spam/fake + alerts | 84% |
| 7 | **Compliance dread — "am I allowed to do this?"** | "is review gating illegal?"; "will Google ban me?"; "will you sign a BAA?" | Consent/quiet-hours/10DLC/WA-template guardrails (but gating feature contradicts — risk #1) | 83% |
| 8 | **No proof it made money (no ROI attribution)** | "response rate ≠ revenue"; "owners don't track results" | Analytics + RepaxioScore (dollar ROI is roadmap, not built) | 75% |
| 9 | **Fragmented tools (5 apps for reviews/text/loyalty/social)** | "another monthly fee on top of [ServiceTitan/POS]" | 4 pillars on one customer DB | 80% |
| 10 | **Deliverability is invisible** | "texts/emails silently filtered"; SMS blocks +340% 2022–24 | 10DLC registration + consent re-check (no deliverability dashboard) | 70% |

## 2.2 FAQs they repeat (the questions every landing page / video must answer)

- "How do I get more Google reviews for my [restaurant / dentist / salon / HVAC]?" (universal, highest-traffic)
- "Can I respond to / get removed a fake or 1-star review?"
- "Why did my Google reviews disappear?"
- **"Is review gating illegal? Can I offer a discount / points for a Google review?"** (high-fear, low-competition — *only Repaxio is positioned to answer, once gating is fixed*)
- "Is asking for reviews even legal for a medical practice? Will you sign a BAA?" (health verticals)
- "How often should a [vertical] post on social media?" (answer they hear: 3–5×/week)
- "Does it work in India / over WhatsApp?"
- **Evidence:** `05-customer-voice.md` §2–§12, §17; `04-content-and-seo.md` §3.1. **Conf 85%.**

## 2.3 Objections that kill deals (and the rebuttal — verify before using)

| Objection (their words) | Repaxio rebuttal | Truth-check before claiming |
|---|---|---|
| "It's overpriced / absurd" | "Published, starts at $79/mo, pay only for the locations you have" | Verified prices; don't say "70–80% cheaper" above Starter |
| "I got burned by a contract — can I cancel?" | "Month-to-month, keep your number + data, no 90-day notice" | **Confirm month-to-month terms are actually offered** |
| "Will asking get me banned by Google?" | "We ask every customer, after the visit, no incentive" | **FALSE until SmartRouting gating is fixed** |
| "Is it HIPAA-safe? Will you sign a BAA?" | "AI replies never reveal someone is a patient; consent-tracked" | **Verify BAA availability — none found in code** |
| "I don't have time for another tool" | "AI drafts, you approve — set it and forget it" | True (assistive AI); don't claim full autonomy (agent unbuilt) |
| "My POS / FSM already does this" | "Those send one review request; we unify 4 pillars + prove revenue" | Cross-pillar real; "prove revenue" (ROI) is roadmap — soften |
| "Will my data export if I leave?" (agencies) | (intended: "yes, you own + export it") | **No self-serve export feature surfaced — verify before claiming** |

- **Evidence:** `05-customer-voice.md` §14; `02-positioning-and-messaging.md` §3.5; `04-content-and-seo.md` §3.3. **Conf 82%.**

## 2.4 Desired outcomes (ranked by value to the customer × evidence Repaxio delivers it)

1. **More reviews + higher rating → Local Pack visibility → more customers found** (shipped; Conf 82%).
2. **Time saved / "set it and forget it"** (AI drafting shipped; Conf 85%).
3. **Compliance safety** — avoid FTC $53k/violation, Google purges, TCPA/HIPAA exposure (partial; must de-risk gating first; Conf 80%).
4. **Retention + ARPU lift** via loyalty/referrals/win-back (shipped; lift figures are un-benchmarked vendor claims, Conf 62%).
5. **Reputation/crisis protection** (shipped; Conf 80%).
6. **Consolidation — one tool, one bill, one customer view** (shipped; Conf 78%).
- **Two outcomes customers value but Repaxio CANNOT yet deliver:** listings/local-SEO breadth (absent) and **proven dollar ROI** (roadmap). Do not lead marketing with either. **Evidence:** `01-icp-and-problems.md` §3. **Conf 78%.**

## 2.5 Customer-language swipe file (mirror these — ✅ = quotable attributed Capterra, ◻️ = paraphrase)

- ✅ "You CANNOT call or write in and cancel ever!" *(Podium)*
- ✅ "It took over three months for them to release my phone number ($1800)." *(Podium)*
- ✅ "BirdEye refused to cooperate and forced us to stay for the entire year."
- ✅ "Mass texting campaigns are a separate cost and are kind of expensive." *(Birdeye)*
- ✅ "The amount of money they charge is absurd compared to other similar products." *(Podium)*
- ✅ "I received less than 10 reviews in the 5 months I was under contract." *(Birdeye — ROI miss)*
- ◻️ "running two businesses — the kitchen and managing social media." *(restaurants)*
- ◻️ "ask right after the haircut… not via text 3 days later when they've moved on." *(salons)*
- ◻️ (India) "WhatsApp review request after bill payment converts 3× within 30 minutes."
- **Evidence:** `05-customer-voice.md` §13, §18. **Conf 88% (✅) / 70% (◻️).**

## 2.6 Market trends shaping demand (tailwinds & the trust crisis)

| Trend | Why it matters to Repaxio | Conf. |
|---|---|---|
| **FTC fake-review enforcement** ($53,088/violation 2026; Dec-2025 warning letters; gating now a named violation) | Raises the value of *compliant* collection; makes gating a liability | 84% |
| **A2P 10DLC hard-blocking** (carriers block 100% of unregistered traffic; SMS blocks +340%) | Rewards registered, consent-native senders — Repaxio is built for this | 80% |
| **WhatsApp commerce boom in India** (98% open rate; review-after-payment converts 3×) | The India wedge's underlying demand | 76% |
| **AI commoditization** — agentic AI shipped across all leaders in 2025–26 | "AI-native" is table stakes; the new battleground is *trustworthy* autonomy | 85% |
| **Trust crisis as the #1 buying driver** — contract/billing/lock-in rage (Podium D-, Birdeye 113 BBB, Thryv penalties) | The category is losing on trust faster than on features — a transparent entrant can wedge here | 88% |

- **Evidence:** `03-competitors-and-market.md` §5.1, §5.3; `05-customer-voice.md` §15–§16.

---

# 3. 90-Day Growth Plan

Sequenced by time-box, each item prioritized by expected business impact. **Messaging/content moves dominate days 0–30** (the platform is already built — the fastest ROI is telling the truth better). **Product fixes that unlock wedges land in days 30–60. Compounding + high-LTV plays land in days 60–90.**

## 3.1 Quick Wins (0–30 days) — highest ROI, lowest effort

| # | Action | Evidence | Conf. | Impact | Effort | Priority |
|---|---|---|---|---|---|---|
| QW-1 | **Reposition the homepage/ads headline** from "AI-Native…" to reputation-first + anti-contract-trap: *"Get more 5-star reviews on autopilot — without the contract trap. From $79/mo, month-to-month, texting included."* | `02-positioning-and-messaging.md` §2.8, §3.1; `03-competitors-and-market.md` §6(1) | 85% | High | Low | 10 |
| QW-2 | **Publish real prices openly** ($79/$169/$399; ₹2,999/₹6,499/₹14,999) + a multi-location calculator ("3 locations: Repaxio $169 vs Birdeye ~$897") — weaponize the quote-wall. | `PricingPlanSeeder.cs:36-262`; `04-content-and-seo.md` §2.4 | 90% | High | Low | 10 |
| QW-3 | **Ship the competitor "alternative / pricing / cancel" comparison hub** (Podium, Birdeye, Thryv, Weave, NiceJob, GHL; India: AiSensy, Wati, Zoho) using attributed Capterra verbatim. Low-difficulty, high-intent BOFU SEO. | `04-content-and-seo.md` §2.4, §4(#1); `05-customer-voice.md` §13 | 88% | High | Low | 10 |
| QW-4 | **Enforce honesty guardrails across all copy** — kill "AI-Native" as headline, "free plan," "we never gate," "live in minutes self-serve," "earn points for a review," "listings synced to 100+ directories." | `02-positioning-and-messaging.md` §3.6; `00-product-and-features.md` §2.3 | 85% | High | Low | 9 |
| QW-5 | **Produce the first 3 videos** with the existing Remotion pipeline: *contract-trap switch*, *QR-at-the-counter*, *multi-location math* — all use overlay text (verbatim quotes + verified numbers), zero new claims for AI footage to render. | `04-content-and-seo.md` §5; `06-brand-and-pipeline.md` | 84% | High | Low | 9 |
| QW-6 | **Audit & relabel SmartRouting + the loyalty "5★ reward" example** so the product stops sentiment-gating and stops tying incentives to review sentiment. (Audit + copy this sprint; full redesign in 3.2.) | `SmartRoutingConfig.tsx:55-93`; `loyalty-merchant-guide.md:35`; `05-customer-voice.md` §15 | 86% | High | Med | 9 |
| QW-7 | **Stand up per-ICP landing pages for the beachhead** (auto repair, restaurants, salons) mirroring owner language; auto repair first ("Podium/Birdeye alternative" capture — highest purchase intent). | `01-icp-and-problems.md` §4.2; `02-positioning-and-messaging.md` §3.3 | 80% | High | Med | 8 |

## 3.2 Growth Opportunities (30–60 days) — unlock the wedges

| # | Action | Evidence | Conf. | Impact | Effort | Priority |
|---|---|---|---|---|---|---|
| GO-1 | **Wire Free→Paid self-serve checkout** so "transparent, self-serve, no quote wall" is literally true (today it routes to "contact support"). This closes the leak at the exact step that defines the owner-operator ICP. | `BillingSettings.tsx:166-171`; `01-icp-and-problems.md` §5(2) | 90% | High | Med | 9 |
| GO-2 | **Redesign SmartRouting to "ask everyone, route nobody by sentiment"** (collect private feedback for service recovery but never suppress a public-post option). Unlocks the compliance position (Option E) and removes the legal exposure. | `SmartRoutingConfig.tsx`; `02-positioning-and-messaging.md` §2 Option E; `05-customer-voice.md` §15 | 90% | High | High | 9 |
| GO-3 | **Launch the India WhatsApp-native GTM** — dedicated India site + WhatsApp campaigns: *"More Google reviews and repeat customers — over WhatsApp. Built for India: INR, GST, Razorpay."* | `02-positioning-and-messaging.md` §2 Option C; `05-customer-voice.md` §16 | 84% | High | Med | 8 |
| GO-4 | **Fix the team-member location-access RBAC stub** (replace `Math.random()` with real per-member access) before scaling the multi-location/franchise motion — it is a franchise admin's first audit question. | `TeamSettings.tsx:363,440`; `TeamManagement.tsx:351,428` | 90% | Med-High | Med | 7 |
| GO-5 | **Ship the compliance authority content cluster** (FTC gating explainer, "can I offer a discount/points for a review," HIPAA review-response guide) — *build now, publish only after GO-2 lands.* | `04-content-and-seo.md` §3.4, §6.1; `05-customer-voice.md` §15 | 84% | High | Med | 8 |
| GO-6 | **Render vertical video cuts** (dental, salon, restaurant, med-spa) of the QR/monitor-vs-get scripts — one script, many ICP cuts, $0 incremental footage. | `04-content-and-seo.md` §5(#10); `06-brand-and-pipeline.md` §5 | 82% | Med | Low | 7 |
| GO-7 | **Publish per-ICP pages for dental, home services, med-spa** (dental/med-spa compliance-led, gated on GO-2). | `02-positioning-and-messaging.md` §3.3; `01-icp-and-problems.md` §4.3 | 80% | High | Med | 7 |

## 3.3 Strategic Opportunities (60–90 days) — high-LTV & compounding

| # | Action | Evidence | Conf. | Impact | Effort | Priority |
|---|---|---|---|---|---|---|
| SO-1 | **Launch compliance-led healthcare/med-spa/dental vertical pages** ("Get more reviews the FTC- and HIPAA-safe way") — only after GO-2 + BAA confirmation. Highest-LTV, least-contested high-anxiety verticals. | `02-positioning-and-messaging.md` §2 Option E; `01-icp-and-problems.md` §4.3 | 65→90% | High | High | 7→9 |
| SO-2 | **Build dollar/revenue ROI attribution** (the gap between "looks like it worked" and "made me $X"). Every ICP asks "did it make money?"; closing it is a top differentiator. | `01-icp-and-problems.md` §2.3 ($3); `03-internal-strategy.md` §5 | 75% | High | High | 7 |
| SO-3 | **Build the "unified customer record / Customer OS" differentiator layer** (Review→Social loop, Customer 360) as the under-the-fold moat story + cross-pillar workflow content only Repaxio can demo. | `02-positioning-and-messaging.md` §2 Option D; `03-internal-strategy.md` §7 | 70% | High | Med | 7 |
| SO-4 | **Resolve the listings/NAP gap** — either build a sync feature or explicitly de-scope it ("we don't do listings — here's why") before multi-location buyers raise it. | `03-competitors-and-market.md` §4(#2); `01-icp-and-problems.md` §3(#9) | 72% | Med | High / Low | 6 |
| SO-5 | **Scale the multi-location / franchise motion** (highest ACV) — only after GO-1 + GO-4 + a listings answer (SO-4) are in place. | `01-icp-and-problems.md` §4.3 ICP-5 | 66% | High (ACV) | High | 6 |
| SO-6 | **Fill the local-loyalty intelligence gap** (Loopy/Square/Stamp Me) before any loyalty-vs-competitor claim; then graduate Marketing pillar out of default-OFF Beta with calibrated "good enough, included" messaging. | `03-competitors-and-market.md` §2.4, §6(#10); `00-product-and-features.md` §2.2 | 55% | Med | Low | 5 |
| SO-7 | **(Watch-list) Evaluate the agentic engagement agent** — the founders' flagship 2026 differentiator that exists only in a recommendations doc. Do not market until built; treat as a deliberate roadmap bet, not a claim. | `03-internal-strategy.md` §5; `00-product-and-features.md` §2.1 | 88% | Med | High | 5 |

---

# 4. Highest-ROI Opportunities (ranked)

Pooled across all phases, sorted by Priority then impact-to-effort. This is the single "do-first" list if forced to choose.

| Rank | Opportunity | Phase | Evidence | Conf. | Impact | Effort | Priority |
|---|---|---|---|---|---|---|---|
| 1 | **Publish real prices + multi-location calculator** (weaponize the quote wall) | 0–30d | `PricingPlanSeeder.cs:36-262`; `04` §2.4 | 90% | High | Low | 10 |
| 2 | **Reposition headline → reputation-first + anti-contract-trap** (drop "AI-Native" lead) | 0–30d | `02` §2.8, §3.1 | 85% | High | Low | 10 |
| 3 | **Competitor "alternative/pricing/cancel" SEO hub** (verbatim-fueled BOFU) | 0–30d | `04` §2.4; `05` §13 | 88% | High | Low | 10 |
| 4 | **Fix SmartRouting gating** → removes legal exposure + unlocks compliance wedge | 0–30d audit → 30–60d fix | `SmartRoutingConfig.tsx`; `05` §15 | 88% | High | Med-High | 9 |
| 5 | **Wire Free→Paid self-serve checkout** (close the funnel leak) | 30–60d | `BillingSettings.tsx:166-171` | 90% | High | Med | 9 |
| 6 | **Honesty guardrails across all copy** (protect credibility in a litigious category) | 0–30d | `02` §3.6; `00` §2.3 | 85% | High | Low | 9 |
| 7 | **First 3 brand videos** (contract-trap, QR-counter, multi-location math) | 0–30d | `04` §5; `06` | 84% | High | Low | 9 |
| 8 | **India WhatsApp-native GTM + site** | 30–60d | `02` Option C; `05` §16 | 84% | High | Med | 8 |
| 9 | **Per-ICP landing pages** (auto/restaurant/salon first; dental/med-spa post-fix) | 0–30d → 30–60d | `02` §3.3; `01` §4 | 80% | High | Med | 8 |
| 10 | **Compliance authority content cluster** (build now, publish post-fix) | 30–60d | `04` §3.4, §6.1 | 84% | High | Med | 8 |
| 11 | **Fix team RBAC `Math.random()` stub** (before franchise motion) | 30–60d | `TeamSettings.tsx:363,440` | 90% | Med-High | Med | 7 |
| 12 | **Build dollar ROI attribution** | 60–90d | `01` §2.3; `03-internal-strategy.md` §5 | 75% | High | High | 7 |
| 13 | **"Unified customer record" moat layer + cross-pillar content** | 60–90d | `02` Option D | 70% | High | Med | 7 |
| 14 | **Resolve listings/NAP gap (build or de-scope)** | 60–90d | `03` §4(#2) | 72% | Med | High/Low | 6 |

---

# 5. Biggest Risks

Ranked by combined legal/financial/trust exposure. The top three are *shipping today*.

| # | Risk | Why it's dangerous | Evidence | Conf. | Impact | Effort to fix | Priority |
|---|---|---|---|---|---|---|---|
| 1 | **Review-gating + incentive-on-sentiment are shipped and now illegal.** SmartRouting routes ≥-threshold to Google; loyalty guide suggests "Free coffee with 5★ feedback." | The verticals most drawn to Repaxio (dental, med-spa, healthcare, restaurants) are exactly where FTC/Google scrutinize hardest. As-built, Repaxio could *create* the liability it claims to solve ($53,088/violation). One screenshot turns a compliance ad into a lawsuit exhibit. | `SmartRoutingConfig.tsx:36-38,55-93`; `loyalty-merchant-guide.md:35`; `05` §15 | 86% | High | Med | 10 |
| 2 | **Free→Paid self-serve upgrade is not wired.** | The entire owner-operator self-serve ICP is built on "no quote wall." If a trial can't convert without contacting support, the funnel leaks at the step that defines the ICP — and "transparent self-serve" becomes a false claim. | `BillingSettings.tsx:166-171` | 90% | High | Med | 9 |
| 3 | **Team-member location-access RBAC is a `Math.random()` stub.** | Fake access data renders next to every team member — a real security/trust gap that the highest-ACV multi-location/franchise buyer hits in their first audit. | `TeamSettings.tsx:363,440`; `TeamManagement.tsx:351,428` | 90% | High | Med | 9 |
| 4 | **Leading with "AI-Native" loses.** | Me-too against Birdeye/Podium/AiSensy; wastes the homepage on a commoditized claim while the defensible wedges go unsaid. | `03` §4(#1); `02` §0 | 88% | High | Low | 8 |
| 5 | **GoHighLevel + incumbents bundling downward erode "all-in-one."** | GHL owns "all-in-one + AI + flat-unlimited + white-label" with an agency flywheel; the bundle alone is not a moat. Differentiate on geo + compliance + UX, not breadth. | `03` §2.3, §4(#3) | 80% | High | Med | 8 |
| 6 | **Over-claiming maturity.** Marketing is default-OFF Beta; LinkedIn publish unwired; YouTube enum-only; India WhatsApp insights are placeholder UI. | "Complete 4-pillar suite / post to LinkedIn" over-promises GA reality and erodes trust when a demo exposes the gap. | `00` §2.0–§2.1; `02-positioning-and-messaging.md` §1.2 | 88% | Med-High | Med | 7 |
| 7 | **No listings/NAP-citation sync.** | Multi-location & retail buyers expect it; absence weakens those ICPs and any "local SEO domination" claim. | `03` §4(#2); `01` §3(#9) | 72% | Med | High | 6 |
| 8 | **Trust deficit in a billing-scarred, high-churn category with no track record.** | Buyers are burned and litigious; even small vendors fail at support (Broadly "horrendous"). "Fast human support" is a promise, not yet a proven capability — don't advertise it before it can be delivered. | `05` §13–§14; `03` §4(#8) | 72% | High | High | 7 |
| 9 | **No dollar ROI attribution (roadmap).** | Every ICP asks "did it make money?" Until built, "proven ROI" over-promises; lead with reviews/time/compliance outcomes instead. | `01` §2.3; `03-internal-strategy.md` §5 | 75% | High | High | 6 |
| 10 | **Internal misalignment — docs contradict the code.** | Stale README ($49/$149, "Free $0"), strategy docs calling shipped features "unbuilt." Sales/marketing will repeat stale claims; founders may not know what actually ships. | `00` §1.4(5); `03-internal-strategy.md` §1 | 88% | Med | Low | 6 |

---

# 6. Immediate Next Steps (this week)

Concrete, owner-assignable actions to start within the next 7 days. These de-risk the company and unlock everything in §3.

1. **Founders: resolve the product-story contradiction.** Decide officially — is Repaxio "four equal pillars" or "reputation-first with growth wings"? Every downstream message depends on this. *(Owner: CEO/CPO. Evidence: `00` §1.1–§1.2. Conf 90%.)*
2. **Legal + Product: open a P0 ticket to audit and disable sentiment gating.** Review `SmartRoutingConfig.tsx` and the loyalty "5★ reward" example; route nobody to Google by sentiment; remove any incentive-tied-to-review copy. This is the single highest legal exposure. *(Owner: Eng lead + counsel. Evidence: `SmartRoutingConfig.tsx:55-93`; `loyalty-merchant-guide.md:35`. Conf 86%.)*
3. **Growth: publish the real price table on the website** ($79/$169/$399; ₹2,999/₹6,499/₹14,999) + a 3-location vs Birdeye comparison. Verified, zero-build, high-intent. *(Owner: Growth/Web. Evidence: `PricingPlanSeeder.cs:36-262`. Conf 90%.)*
4. **Growth: draft the first 2 comparison pages** — "Podium alternative" and "Birdeye pricing (2026)" — using the attributed Capterra swipe file. *(Owner: Content. Evidence: `04` §2.4; `05` §13, §18. Conf 88%.)*
5. **Video: approve storyboards for the first 3 shorts** (contract-trap switch, QR-at-the-counter, multi-location math) and render Landscape→Square→Portrait from one footage batch. *(Owner: Growth + studio. Evidence: `04` §5; `06` §5. Conf 84%.)*
6. **Verify the three load-bearing claims before they ship in any copy:** (a) actual month-to-month contract terms; (b) self-serve data export exists; (c) whether a BAA is offered for health verticals. All three are currently *assumed*, not confirmed. *(Owner: Ops/Legal. Evidence: `02` §5; `04` §6.4; `05` §14. Conf 80%.)*
7. **Eng: scope and estimate the two shipping-stub fixes** — Free→Paid self-serve checkout and the RBAC `Math.random()` replacement — and slot them into the 30–60d window. *(Owner: Eng lead. Evidence: `BillingSettings.tsx:166-171`; `TeamSettings.tsx:363,440`. Conf 90%.)*
8. **Sales/Marketing enablement: retire stale collateral** that repeats the old "ReviewHub / $49 / Free $0" story; align talk-tracks to code-verified facts. *(Owner: GTM. Evidence: `03-internal-strategy.md` §1. Conf 88%.)*

---

# 7. Reference Library Index

The detailed analyses behind this report. Read this summary first, then drill into the doc you need. All paths are relative to `C:/myStuff/Remotion/claude-remotion/.claude/skills/repaxio-video-studio/reference/`.

| Doc | Title | What it gives you | Read it when |
|---|---|---|---|
| [`00-product-and-features.md`](./00-product-and-features.md) | **Product & Feature Analysis** | Honest one-paragraph truth of what Repaxio *is*; ranked candidate categories; full 30-row feature scorecard (BUILT/PARTIAL/STUB/GATED); the BUILT-vs-stub ledger; highest-leverage marketing features; anti-marketing guardrails. | You need to know what's real, what's stubbed, and which feature to lead a campaign with. |
| [`01-icp-and-problems.md`](./01-icp-and-problems.md) | **Customer Problems & ICP Analysis** | Ranked customer problems (functional/emotional/financial/operational); desired outcomes; 12 scored ICP segments (beachhead = salons, restaurants, auto); the cross-cutting risks that reshape ICP selection. | You're choosing who to target and what pain to lead with. |
| [`02-positioning-and-messaging.md`](./02-positioning-and-messaging.md) | **Positioning & Messaging** | Six evaluated positioning options + the recommended *layered* positioning; ranked headlines; the value-prop ladder; per-ICP messages; the verbatim swipe file; objection-handling lines; copy-desk guardrails. | You're writing homepage, ads, landing pages, or video scripts. |
| [`03-competitors-and-market.md`](./03-competitors-and-market.md) | **Competitor & Market Analysis** | Full competitor teardown (Birdeye/Podium/Thryv/Weave/NiceJob/GHL/AiSensy/Zoho); master comparison matrix; code-verified pricing reality; where Repaxio wins/loses; TAM/SAM intuition; the single most defensible wedge. | You need competitive ammo, pricing math, or market context. |
| [`04-content-and-seo.md`](./04-content-and-seo.md) | **Content & SEO Opportunity** | Intent ladder; keyword clusters by pillar and by vertical; competitor SEO gaps; quick-win vs hub pages; the master content scorecard (20 ranked opportunities); **best themes for short video** (feeds the video pipeline). | You're planning the content calendar or picking video topics. |
| `05-video-strategy-90day.md` *(companion — video production plan)* | **90-Day Video Strategy** | The prioritized slate of videos to produce (format, pillar/theme, ICP, hook, CTA) derived from §3 of this report and §5 of `04`. *Note: authored alongside this report; if not yet present, the video themes in `04` §5 and the pipeline contract in `06` are the interim source of truth.* | You're producing the actual videos. |
| [`06-brand-and-pipeline.md`](./06-brand-and-pipeline.md) | **Brand System & Production Pipeline** | The locked technical contract: brand kit, pillar themes/accent colors, the #1 rule (AI footage = text-free background, real text via Remotion overlays), script structure, the "Reppaxio" pronunciation trick, render commands, costs/gotchas. | You're building an MP4 with the Remotion auto-pipeline. |
| [`_evidence/`](./_evidence/) | **Raw evidence base** | The five primary-research files every synthesis above is built on. | You need to verify a claim at its source. |

### `_evidence/` folder contents
- [`_evidence/01-frontend-features.md`](./_evidence/01-frontend-features.md) — frontend code inventory (pages, components, nav, onboarding, billing UI, the stubs).
- [`_evidence/02-backend-integrations.md`](./_evidence/02-backend-integrations.md) — backend/schema/DI: entities, services, the geo-fork, billing rails, OpenAI wiring, pricing seeder.
- [`_evidence/03-internal-strategy.md`](./_evidence/03-internal-strategy.md) — what the founders' own docs/roadmap claim (and where they contradict the code).
- [`_evidence/04-competitors-web.md`](./_evidence/04-competitors-web.md) — live-web competitor research (pricing, complaints, positioning, SEO plays).
- [`_evidence/05-customer-voice.md`](./_evidence/05-customer-voice.md) — how owners actually talk across 11 verticals; attributed Capterra verbatim; the compliance landmine; keyword bank.

---

## Appendix — Confidence & coverage caveats (carried from the source docs)

- **Highest confidence (88–95%):** code-verified pricing, the channel geo-fork, the AI provider, the `Math.random()` RBAC stub, the Free→Paid self-serve stub, Marketing default-OFF, and the SmartRouting gating contradiction — all re-verified against original source.
- **Medium (70–88%):** pillar-by-pillar BUILT status (UI coded against real APIs; app not run), competitive moats, the unified-DB advantage, India placeholder insights.
- **Lower (45–70%):** TAM/SAM (directional intuition — the evidence base has *no* market-sizing data), the listings-gap (absence inferred), local-loyalty competitor set (research gap), and the durability of the price advantage above the Starter tier.
- **Not independently verified (flag for a human pass):** whether every "BUILT" endpoint works end-to-end at runtime; actual month-to-month contract terms; BAA availability; self-serve data export; and raw Reddit/Quora owner verbatim (crawler-blocked — `05` §0, §19).

*End of GROWTH-INTELLIGENCE-REPORT.md — the front door to the Repaxio reference library.*
