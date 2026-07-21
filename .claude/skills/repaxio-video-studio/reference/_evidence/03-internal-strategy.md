# 03 — Internal Strategy: Repaxio's Own Stated Thinking

**Method:** Extracted from Repaxio's internal docs (the team's OWN words), then lightly cross-checked against the codebase to tag each claim EVIDENCE-BACKED vs ASPIRATIONAL.
**Sources read (all under `C:/myStuff/Review/Review-BE/`):** `docs/marketing-pillar-complete.md`, `docs/engagement-pillar-usa.md`, `docs/engagement-pillar-india.md`, `docs/engagement-competitive-strategy.md`, `docs/loyalty-merchant-guide.md`, `docs/qa-test-plan-marketing.md`, `docs/BILLING_SYSTEM.md`, `COMPETITOR_RESEARCH_AND_ROADMAP.md`, `PROJECT_SUMMARY.md`, `README.md`, `GOOGLE_REPUTATION_MANAGER_STRATEGY.md`, `DELIVERABLES.md`. Plus quick code cross-checks (`client/src/pages/marketing/`, `src/ReviewHub.Core/Entities/Social/`, Stripe/Razorpay services).

**Tagging legend:**
- **[EVIDENCE]** = doc claim that I also confirmed in code/UI structure during this pass.
- **[DOC-ASSERTED]** = doc claims it is shipped/"Live" and cites file paths, but I did not open the implementation this pass (the code-vs-claim challenge is a separate evidence file).
- **[ASPIRATIONAL]** = doc itself marks it as planned / recommended / not-built, OR it only appears in docs.
- **[STALE]** = appears only in clearly outdated docs that contradict the current product story.

> **CMO's one-line read:** Repaxio's *current* internal story (the dated 2026 pillar docs) is a confident, well-articulated "AI-native, four-pillar, geo-aware growth platform for local SMBs, priced transparently against Podium/Birdeye." But the *root-level* docs (README, PROJECT_SUMMARY, DELIVERABLES) still describe a completely different, older product ("ReviewHub," a single-purpose review tool, 85% done, $49/$149). The two stories openly contradict each other on identity, scope, and **pricing** — and the code has already shipped features the strategy docs still call "not built." The founders are living in at least two narratives at once.

---

## 1. Stated Positioning / Category

### Current (2026 pillar docs) — the "live" story
- **Category claimed:** "**AI-Native Growth Engine for Local & Multi-Location Businesses**" (verbatim header in `engagement-pillar-usa.md`, `engagement-pillar-india.md`, and the footer of `loyalty-merchant-guide.md`). The task brief's variant — "AI-Native Customer Growth Platform for Local Businesses" — is the same positioning, paraphrased. **[DOC-ASSERTED across multiple current docs]**
- **Architecture story:** "**Four pillars feeding one CRM**" — Reviews + Loyalty + Referral + Feedback automatically populate a single Customer 360, and Engagement monetizes that audience (`engagement-competitive-strategy.md` §5; `engagement-pillar-*.md` §3). **[EVIDENCE — Social entities + Customer/Loyalty services exist in code]**
- **The Engagement pillar is explicitly framed as "the CRM at the centre of Repaxio"** and positioned as a **CRM-replacement** (`engagement-pillar-usa.md` §1). **[DOC-ASSERTED]**
- **"AI woven through every surface"** — Marketing pillar claims **14 specialized AI methods** on `IAIService` (`marketing-pillar-complete.md` §5). **[DOC-ASSERTED — file paths cited; not opened this pass]**
- **AI posture is deliberately "assistive → agentic":** they self-describe today as assistive (AI suggests, human approves) and bet the 2026 differentiator is *agentic* autonomy (`engagement-competitive-strategy.md` §2). **[ASPIRATIONAL — agent is a recommendation, not built]**

### CONTRADICTION — pillar naming
- Task brief / external framing uses **"Reputation"** as a pillar name. The internal canonical name is **"Reviews."** `marketing-pillar-complete.md` §2 literally says: *"Repaxio has three product pillars + a fourth (Marketing) added in this work: 1. Reviews, 2. Engagement, 3. Loyalty, 4. Marketing."* So internally the four pillars are **Reviews / Engagement / Loyalty / Marketing**, NOT Loyalty/Reputation/Marketing/Engagement. The "Reputation" label is a marketing rename that the engineering docs have not adopted.

### CONTRADICTION — old identity still in the repo's front door
- `README.md`, `PROJECT_SUMMARY.md`, `DELIVERABLES.md` all still call the product **"ReviewHub — Multi-Platform Review Management SaaS,"** "Manage all your business reviews from one unified dashboard," **"85% Complete,"** "8 entities / 7 pages / 11 controllers," delivered "October 2, 2025… Total Development Time: 1 day." **[STALE]** These are the *first* docs a new reader/investor opens, and they describe a single-pillar review tool, not a four-pillar AI growth platform. The rebrand to Repaxio and the pillar expansion never propagated to the top-level README.

---

## 2. Stated Target Audience / ICP(s)

- **Primary ICP:** "**Local & multi-location businesses**," SMB segment (every current doc). **[DOC-ASSERTED]**
- **Vertical examples they themselves use:** cafés / coffee shops, salons, restaurants, retail, "higher-ticket" service businesses (`loyalty-merchant-guide.md` — recommends "1 pt/visit for cafes, 5–10 for salons"). **[DOC-ASSERTED]**
- **Multi-location is a deliberate wedge:** "Multi-location native — incumbents' per-location billing is a pain point we can underprice" (`engagement-competitive-strategy.md` §4). Marketing pillar is built around per-location fan-out (`PublishTarget` = one row per Location×Platform). **[EVIDENCE — `PublishTarget.cs` exists]**
- **Two geographies as first-class ICP split:** US businesses and India businesses are treated as distinct ICPs with different channels, billing, and compliance (see §6). **[EVIDENCE — Stripe + Razorpay services both exist]**
- **UNRESOLVED ICP question (founders' own words):** `GOOGLE_REPUTATION_MANAGER_STRATEGY.md` asks *"What's your target customer? Small businesses (1-3 locations)? → manual OAuth per user is acceptable. Agencies managing 100+ locations? → need full automation."* — i.e., the SMB-vs-agency ICP boundary is **explicitly open** in their own notes. **[ASPIRATIONAL / unresolved]**
- **GAP:** No firm-size, revenue band, employee count, or buyer-persona (owner vs. marketing manager vs. agency) is defined anywhere. "Local SMB" is as specific as it gets.

---

## 3. Stated Pricing

This is the **most contradictory** area in the docs.

| Source | Plans stated | Notes |
|---|---|---|
| `BILLING_SYSTEM.md` (current) | **Trial (14-day) / Pro / Enterprise / Expired**, explicitly **"There is no free plan"** | No dollar figures. Org-level billing. Stripe (USD) + Razorpay (INR/GST). **[EVIDENCE — both gateways in code]** |
| `README.md` (stale) | **Free $0 / Pro $49/mo / Enterprise $149/mo** | Also self-contradicts: one section says "Free Tier: 1 business, 100 reviews/month," another says "Free $0, 10 SMS/month." **[STALE]** |
| `PROJECT_SUMMARY.md` (stale) | Free $0 / Pro $49/mo / Enterprise $149/mo | Same old ReviewHub tiers. **[STALE]** |
| `COMPETITOR_RESEARCH_AND_ROADMAP.md` (Jan 2025) | "**$49–299/mo**" and "**70-80% cheaper**" than enterprise competitors | A positioning range, not a live price card. **[ASPIRATIONAL]** |
| `engagement-pillar-usa.md` | "e.g. **500 SMS/mo on Pro**" | Confirms a metered Pro tier with SMS allowance. **[DOC-ASSERTED]** |
| `loyalty-merchant-guide.md` | "**Enterprise plan** adds custom AI offers, paid VIP sub-tiers, white-label wallet pass, dedicated CSM" | Enterprise = premium/white-label tier. **[DOC-ASSERTED]** |

**Net stated pricing model:** No-free-trial-then-paid, **Pro + Enterprise**, monthly or annual, **metered SMS (US) with add-on bundles**, **unmetered WhatsApp (India, customer-pays-Meta)**, email checked against plan limit. **[DOC-ASSERTED + EVIDENCE for the metering model]**

**CONTRADICTIONS / GAPS:**
1. **"No free plan" (BILLING_SYSTEM) directly contradicts "Free $0" (README + PROJECT_SUMMARY).** A prospect reading the README would expect a free tier that the billing system says doesn't exist.
2. **No current dollar amounts exist anywhere.** The only concrete numbers ($49/$149) are in the stale ReviewHub docs. The current Repaxio pricing is undefined in docs.
3. **GTM strategy depends on price but price isn't set:** `engagement-competitive-strategy.md` makes "**transparent, self-serve pricing (no 'request a quote' wall)**" Wedge #1 vs Podium/Birdeye — yet Repaxio has no published price to be transparent about.

---

## 4. Named Competitors (and how they're framed)

**Reviews/reputation comparison set** (`COMPETITOR_RESEARCH_AND_ROADMAP.md`):
- **Birdeye** — "#1 on G2, 200K+ customers," ~$299–400/mo per location; knocked for offshore support, "clunky like Salesforce," 113 BBB complaints.
- **Podium** — SMS/text-first; "$5,000/year… extremely high," "$399/month" start, "dishonest business practices / contract traps."
- **Yext** — listings leader; $500–2,000/mo; "talk a big talk but can't deliver."
- Tier 2: **ReviewTrackers, Chatmeter**. Tier 3 SMB: **GatherUp, NiceJob, HiFiveStar**. README also name-checks **Grade.us, Reputation.com**.

**Engagement/CRM comparison set** (`engagement-competitive-strategy.md`, dated 2026-06-25, "22 sources, 96 claims, 25 fact-checked"):
- **Podium "AI Employee"** — autonomous; headlined "30% more sales."
- **RingCentral "AI Receptionist (AIR)"** — extended Apr 2026 into SMS + call overflow.
- **Gupshup "Autonomous AI Agents"** — sales/marketing/support with human escalation; visual journey builder.
- Also named as the market to beat: **Thryv, Broadly**.

**How competitors are framed (their exploitable weaknesses, per Repaxio):** opaque/"request-a-quote" pricing; messaging sold as costly **add-ons** (Birdeye mass-texting "$100/mo add-on"); per-location billing that "multiplies fast" ($299–449/location + $5K–15K onboarding); 12-month lock-in contracts; weak/absent international (non-US) messaging.

**INTELLECTUAL-HONESTY NOTE (rare and worth flagging):** `engagement-competitive-strategy.md` §6 explicitly lists **9 of 25 claims it REJECTED** after fact-checking (e.g., "agentic AI does RFM end-to-end," "triggered campaigns = 77% of automation ROI," "+41% conversion velocity," "most ex-Podium users used only ~20% of features"). The team flags competitor "30% more sales / always-on" figures as **"marketing positioning, not independently benchmarked."** This is a genuinely disciplined internal doc — and a useful contrast point when we later challenge their *own* marketing claims (§7), some of which are equally un-benchmarked.

---

## 5. Roadmap (as Repaxio states it)

### Reviews-pillar roadmap (`COMPETITOR_RESEARCH_AND_ROADMAP.md`, Jan 2025) — 6 epics
P0/P1: **Daily Action Feed**, **Exceptions Inbox**, **Compliance Guardrails** (frequency caps, quiet hours, blocked-phrase, audit log), **Deliverability Dashboard** (SPF/DKIM/DMARC, bounce handling). P2: **Enhanced AI Workflow** (human-in-the-loop approval, AIResponseDraft), **Location Leaderboard & Benchmarks** (outlier alerts). **[ASPIRATIONAL — presented as build-ready spec; shipment status not confirmed in this pass; note FTC/$51,744-penalty framing drives the compliance items]**

### Engagement-pillar roadmap (`engagement-competitive-strategy.md`, Jun 2026) — ranked, the current strategic bet
1. **Guardrailed Autonomous Engagement Agent** ("compliance-native autonomy" as the moat vs Podium/RingCentral/Gupshup) — *Strategic.*
2. **Event-triggered / journey automation + multi-step drips** + **POS integration** (cites `pos-integration-plan.md`) — *Next.*
3. **In-Inbox AI Co-Pilot** (thread summarization on top of existing AI-suggest) — *Now, low-risk.*
4. **RFM segmentation** (transparent/explainable; predictive churn kept separate) — *Now.*
5. **Revenue / ROI attribution** (attach dollars via POS spend + redemption value) — *Next.*
- Parallel GTM track: **transparent pricing + messaging-included packaging.**
All **[ASPIRATIONAL — explicitly "recommended / not yet planned"]**

### Engagement near-term "Planned (not yet shipped)" (`engagement-pillar-*.md` §12.1)
- **SMS/WhatsApp channel consolidation** (channel-aware Templates page, unified geo-gated Insights page — this is where the *real* WhatsApp analytics dashboard replaces today's **placeholder UI**).
- **Feedback → wallet rewards redesign** (decouple consent from feedback; deliver reward as wallet link not raw code; one-reward-per-customer). **[ASPIRATIONAL — on roadmap; WhatsApp insights is a known placeholder]**

### Marketing-pillar deferred list (`marketing-pillar-complete.md` §8)
Explicitly **NOT built:** LinkedIn / YouTube / Threads providers, Customer Journey visualization, carousel frame analytics, conversational "ask-your-data" chatbot, video-repurposing AI, fuzzy name matching, real-time collaboration, brand-voice training, per-org AI usage cap, drag-to-reschedule, email render for Weekly Digest. **[ASPIRATIONAL / by-design-deferred]**

### CONTRADICTION — code is AHEAD of the roadmap docs
Code cross-check found **shipped marketing features the strategy docs say are NOT built or never mention:**
- `MarketingBulkSchedule.tsx` exists — but `marketing-pillar-complete.md` §8 lists **"Bulk CSV scheduling … not built."**
- `MarketingLinkInBio.tsx`, `MarketingWidgets.tsx`, `MarketingWidgetEditor.tsx`, `MarketingCategories.tsx`, `MarketingChannels.tsx` exist — **none appear in the "complete reference" doc at all.**
- Extra entities exist beyond the doc's data model: `InboxMacro.cs`, `LinkInBioLink/Page.cs`, `ContentCategory.cs`, `SocialChannel.cs`, `SocialConnection.cs`.
→ The "single source of truth" marketing doc (dated 2026-05-17) is **already behind the code.** Docs lag reality; treat every "not built" as *verify-in-code* rather than fact.

---

## 6. USA vs India Strategy Differences (clearly articulated, and the strongest part of their thinking)

| Dimension | USA | India |
|---|---|---|
| **Primary messaging channel** | **SMS (Twilio)** + Email (Mailgun); WhatsApp hidden | **WhatsApp (Meta)** + Email; SMS hidden |
| **Billing gateway** | **Stripe** (USD) | **Razorpay** (INR, GST handled) **[EVIDENCE — both services in code]** |
| **Metering / economics** | SMS is **metered**: plan allowance + bundle credits, `Remaining = (Allowance+Bundle) − (Used+Reserved)`; over-quota = HTTP 429, prompt to buy bundle | WhatsApp is **unmetered**: business brings own WABA, **pays Meta directly**; Repaxio is **Tech Provider, not reseller**; no in-app quota |
| **Compliance regime** | **TCPA** — prior express consent, full audit trail (phone/IP/UA/text/timestamp), auto opt-out on **STOP**, consent re-checked at send time | **WhatsApp policy** — **24-hour service window** (free-form only inside 24h of customer's last message; outside = approved template only), **Meta template approval** workflow (APPROVED/PENDING/REJECTED/IN_APPEAL, quality GREEN/YELLOW/RED, category MARKETING/UTILITY/AUTHENTICATION) |
| **AI campaign builder behavior** | SMS draft ≤160 chars, free text; SMS⇄Email toggle | AI **auto-selects an approved template** (read-only preview — no free text in business-initiated sends); **falls back to Email** if no number/approved template |
| **Consent label** | `SmsConsent` | `WhatsAppConsent` |
| **Loyalty notification fallback** | default channel order `email → whatsapp → sms`; country-aware fallback prefers **SMS for US** | same default order; country-aware fallback prefers **WhatsApp for India** |

**Stated structural advantage built on this split** (`engagement-competitive-strategy.md` §5): "**Geo-gating done right** — SMS=US, WhatsApp=India, Email=both… Most US-centric competitors have weak/absent international messaging." Framed as a moat as A2P 10DLC enforcement tightens ("carriers now **block** 100% of unregistered traffic"). **[DOC-ASSERTED, well-reasoned; EVIDENCE for dual-gateway + WhatsApp/Twilio/Razorpay/Stripe services existing]**

---

## 7. Messaging / Claims They Already Use (the copy to later challenge)

**Identity / category claims:**
- "AI-Native Growth Engine for Local & Multi-Location Businesses." **[DOC-ASSERTED]**
- "The Engagement pillar **is the CRM**" / CRM-replacement. **[DOC-ASSERTED]**
- "Four pillars feeding one CRM" / "every pillar populates Customer 360 automatically." **[EVIDENCE]**

**"Moat" claims (highest-risk, most quotable):**
- **Review-to-Social loop:** "**No competitor offers this — they don't have reviews in the same DB**" (`marketing-pillar-complete.md` §4.11). **[DOC-ASSERTED — strong claim, unverified vs market]**
- **Cross-pillar analytics:** "Two analytics tiles **only Repaxio can produce**" (Social↔Reviews, Loyalty Engagement). **[DOC-ASSERTED]**
- **Per-location auto-localization:** "**SOCi-class feature at SMB pricing.**" **[DOC-ASSERTED]**
- **"Compliance-native architecture… an autonomous agent constrained by this is safe-by-construction, a genuine moat."** **[ASPIRATIONAL — agent not built; compliance primitives partly real]**

**GTM / pricing claims:**
- "Transparent, self-serve pricing (no 'request a quote' wall)." **[ASPIRATIONAL — no live price exists]**
- "Geo-aware messaging **included** — not a $100/mo add-on." **[DOC-ASSERTED]**
- "70-80% cheaper than enterprise competitors," "$49–299/mo," "month-to-month, no lock-in." **[STALE/ASPIRATIONAL — numbers from old roadmap table]**

**Quantified business-value claims (loyalty guide — un-sourced, ripe for challenge):**
- "12–18% lift in visit frequency (members vs non-members)."
- "20–35% lift on member ARPU."
- "73% of customers churn from programs that text too much."
- "Acquiring a new customer costs 5–7× more than retaining one."
- "Expiration is the #1 reason customers churn out of loyalty programs."
→ All stated as fact with **no citation**. **[ASPIRATIONAL/UNVERIFIED — note the irony vs the disciplined fact-checking in `engagement-competitive-strategy.md`]**

**AI scale/cost claim:** "~$1.00–$2.00 per active org per month" AI cost at "50 orgs, 200 posts, 1000 comments" (`marketing-pillar-complete.md` §5). **[DOC-ASSERTED estimate]**

---

## 8. Contradictions & Gaps — Consolidated (start here when challenging the founders)

1. **Two product identities in one repo.** Current pillar docs = "Repaxio, AI-native, 4 pillars." Root docs = "ReviewHub, review tool, 85% done, 1-day build." The README (front door) is the wrong story. **[STALE vs CURRENT]**
2. **Pricing is undefined and self-contradictory.** "No free plan" (billing) vs "Free $0" (README); only stale $49/$149 numbers exist; yet "transparent pricing" is GTM wedge #1. **The single biggest gap.**
3. **Pillar naming drift.** Internal = "Reviews"; external/brief = "Reputation." Engineering never adopted the rebrand.
4. **Docs lag code.** Marketing "complete reference" omits shipped features (Link-in-bio, Widgets, Bulk Schedule, Categories, Inbox Macros) and labels a built feature "not built." Don't trust "Live/not-built" tags without code check.
5. **Two separate competitive analyses, ~18 months apart, only loosely reconciled.** Jan-2025 Reviews roadmap (Action Feed/Exceptions/Deliverability/Compliance) vs Jun-2025/26 Engagement roadmap (agentic AI/journeys/RFM/attribution). Unclear which P0s from the first ever shipped.
6. **The flagship 2026 bet (Autonomous Engagement Agent) is not built** — it's the headline differentiator but lives entirely in a recommendations doc, gated behind unresolved "how much autonomy is TCPA/WhatsApp-safe" questions.
7. **ICP is under-specified** (SMB-vs-agency explicitly unresolved; no persona/firm-size).
8. **Un-benchmarked claims coexist with a doc that prides itself on rejecting un-benchmarked claims** — internal inconsistency in evidentiary standards (loyalty stats & "moat" claims vs the fact-checked engagement strategy).
9. **Known live-but-fake surface:** India WhatsApp insights ship a **placeholder UI** today (`engagement-pillar-india.md` §9.4) — a real gap behind a real screen.

**Confidence in this extraction:** High (~88%). All positioning, geo-strategy, competitor, and roadmap items are quoted directly from the named docs; the contradictions are concrete and reproducible. The one area I did NOT independently verify is whether each "✅ Live" feature truly works in code (that is the next evidence file's job) — so DOC-ASSERTED items should be treated as the team's *claim*, not confirmed reality.
