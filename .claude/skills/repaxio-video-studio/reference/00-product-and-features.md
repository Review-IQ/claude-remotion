# Repaxio — Product & Feature Analysis (Evidence-Based Reference)

> **Author:** Product Marketing Manager (adversarial / evidence-first)
> **Date:** 2026-06-30
> **Product:** REPAXIO by FoundHex Inc. — currently self-described as an "AI-Native Customer Growth Platform for Local Businesses."
> **Method:** Synthesized from five evidence files (frontend code, backend/schema/DI, internal strategy docs, live-web competitor research, customer-voice research), then key claims re-verified against the original source repo at `C:/myStuff/Review/Review-BE`. **I did not trust marketing copy.** Every conclusion is tagged with Evidence, Confidence (0–100%), Business Impact, Effort, and Priority (1–10).
> **Codebase note:** The code namespace is still `ReviewHub.*` throughout; "Repaxio" is the brand layered on top. This naming fossil is itself a clue to the product's true origin (see §2).

---

## How to read the scorecards

Each recommendation/claim carries:
- **Evidence** — the file path or URL it is derived from.
- **Confidence** — 0–100%, how sure I am the claim is true.
- **Business Impact** — Low / Med / High (how much it moves revenue/positioning).
- **Effort** — Low / Med / High (cost to act on it or to message it).
- **Priority** — 1–10 (10 = do first), a blended judgment of impact ÷ effort × urgency.

---

# PART 1 — PRODUCT ANALYSIS

## 1.1 What Repaxio ACTUALLY does (the honest one-paragraph truth)

Repaxio is a **multi-location local-business reputation platform with three bolt-on growth modules (loyalty, messaging/CRM, social marketing) sharing one customer database, sold separately into the US (SMS + Stripe) and India (WhatsApp + Razorpay) with the messaging channel and billing rail forked by country.** Reputation is the spine: it owns the navigation, the entire onboarding narrative ("let's get your reviews flowing into one dashboard"), and the deepest feature set. The other three "pillars" are real and substantially built in code, but they are positioned in the UI as secondary "Growth" sections — and one of them (Marketing) ships **off by default** behind a per-org admin flag.

- **Evidence:** Onboarding welcome copy `client/src/pages/onboarding/OnboardingWizard.tsx:485-552`; nav grouping `client/src/components/Navigation.tsx:121-147` (Reputation at top level, Loyalty/Engagement/Marketing under collapsible "Growth"); Marketing gate `src/ReviewHub.Core/Entities/Organization.cs:157` (`IsMarketingEnabled = false`); channel fork `client/src/config/channelConfig.ts:17-26`.
- **Confidence:** 90%
- **Business Impact:** High · **Effort:** Med · **Priority:** 10

## 1.2 The true core product category — ranked possibilities

The founders' framing ("AI-Native Customer Growth Platform with four equal pillars") is **aspirational, not what the system's shape proves.** Below are the candidate categories, ranked by how strongly the *evidence* supports each. Do not default to the founders' label.

| Rank | Candidate category | Case FOR (evidence) | Case AGAINST | Confidence this is the *truest* label |
|---|---|---|---|---|
| **1** | **Multi-location reputation / review-management platform (with growth add-ons)** | Reputation is the IA spine (top-level Reviews/Feedback/Competitors/Action Feed; `Navigation.tsx:121-147`). Onboarding is reputation-only (`OnboardingWizard.tsx:485-552`). Code namespace is literally `ReviewHub.*`. Root docs still call it "ReviewHub — Multi-Platform Review Management SaaS" (`README.md`, `PROJECT_SUMMARY.md`). ~90 entities but the densest cluster is reputation (Review, ReviewResponse, ReviewAction, Competitor, ReviewAspect, RepaxioScore, AnalyticsInsight). | Three other fully-coded pillars exist; calling it "just reviews" undersells loyalty/messaging/social. | **70%** |
| **2** | **All-in-one local customer-growth suite (the founders' claim)** | Four pillars genuinely exist in code: dedicated entities, services, controllers, live integrations for all four (`02-backend-integrations.md` §8). "Four pillars feeding one Customer 360" is real — feedback/loyalty/referral auto-populate `Customer.cs`. | The four are **not co-equal**: Marketing default-OFF; nav demotes 3 of 4 to "Growth"; onboarding ignores 3 of 4. It's a suite *in capability* but a reputation tool *in posture*. | **55%** |
| **3** | **Dual-geo (US+India) compliance-native messaging/CRM platform** | The US/India fork is the single deepest architectural decision — it forks channels, billing, metering, templates, insights, compliance, and even plan-feature copy (`channelConfig.ts`, `MessageDispatcher.cs:438-443`, `PricingPlanSeeder.cs`). This is the hardest thing to copy and the clearest moat. | This is the *differentiator*, not the *category* a buyer searches for. Buyers search "review software," "Podium alternative," not "dual-geo CRM." | **45%** (truest *moat*, not truest *category label*) |
| **4** | **AI-native growth engine** | OpenAI is wired live and deep (`OpenAIService.cs`: `gpt-4o-mini` for classification, `gpt-4o` for copy; `IAIService` spans reputation/marketing/engagement). | "AI-native" is now table stakes — Birdeye headlines the identical phrase, Podium ships "AI Employee," AiSensy ships agents (`04-competitors-web.md` §5a). Zero differentiation value. The flagship *agentic* bet is unbuilt (`03-internal-strategy.md` §5). | **20%** (true that AI is real; false that it's the category or a differentiator) |

**Net recommendation on category:** Position Repaxio as **"the all-in-one local-business reputation + growth platform built natively for both the US and India"** — leading with reputation (what buyers search for and what the product does best), backed by the dual-geo + unified-customer-DB moat, and explicitly **NOT** leading with "AI-native."

- **Evidence:** Synthesis of `01-frontend-features.md` §0/§11, `02-backend-integrations.md` §0/§8, `03-internal-strategy.md` §1, `04-competitors-web.md` §5a/§7.
- **Confidence:** 75% · **Business Impact:** High · **Effort:** Low (messaging change) · **Priority:** 9

## 1.3 The system's real shape (architecture truth)

**Tenancy:** `Organization` (the company / billing + feature unit) → many `Location` (the physical store / messaging-quota unit) → `User` with `UserLocationAccess` RBAC. Auth0 for identity (MFA enforced). This is a **multi-tenant, multi-location B2B SaaS**, not a single-store tool.
- Evidence: `src/ReviewHub.Core/Entities/Organization.cs`, `Location.cs`, `UserLocationAccess.cs`, `Auth0Service.cs`. · Confidence: 95% · Impact: Med · Effort: Low · Priority: 6

**The geo-fork is the defining structural fact.** Country (derived address → billing country → location) determines messaging channel, billing gateway, metering model, compliance regime, and template behavior. WhatsApp is **fail-closed** — rejected unless the org is positively identified as India.
- Evidence: `client/src/config/channelConfig.ts:17-26` (verified: US=`['sms','email']`, India=`['whatsapp','email']`, else `['email']`); `MessageDispatcher.cs:438-443` (region guard). · Confidence: 95% · Impact: High · Effort: Low · Priority: 9

**Two monetization models in one product.** US SMS is **metered** (per-location 500/mo allowance + paid top-up bundles, atomic reservation in `LocationUsagePeriod`). India WhatsApp is **unmetered** — Repaxio is a Meta Tech Provider, the customer brings their own WABA and pays Meta directly, Repaxio takes no markup.
- Evidence: `MessageDispatcher.cs:138` (verified comment: "WhatsApp is UNMETERED by Repaxio"); `PricingPlanSeeder.cs` (verified `MonthlyMessagesLimit = 500` per location); `MessageBundleSeeder.cs`; ADR `docs/adr/0001-whatsapp-tech-provider-customer-pays-meta.md`. · Confidence: 90% · Impact: High · Effort: Med · Priority: 8

**Async, not request/response.** Hangfire runs ~20+ recurring pipelines: billing renewal (Stripe + Razorpay separately), invoice SFTP upload, auto-reply, action-feed SLA, campaign scheduler, social post-sync/metrics/publish/token-refresh, usage-period rollover, reconciliation jobs. This is a real operational platform.
- Evidence: `src/ReviewHub.API/Program.cs:432-559`. · Confidence: 95% · Impact: Med · Effort: Low · Priority: 5

**Pricing is DB-seeded, no free plan, 4 tiers × 2 regions, sold on scale not features.** Verified figures:

| Tier | US (Stripe, USD/mo) | India (Razorpay, INR/mo) | Locations | Users |
|---|---|---|---|---|
| Starter | **$79** | **₹2,999** | 1 | 1 |
| Growth | **$169** | **₹6,499** | 3 | 3 |
| Professional | **$399** | **₹14,999** | 10 | 10 |
| Enterprise | custom | custom | unlimited (-1) | unlimited |

New orgs start on a **14-day Trial** (no free plan). **AI replies are unlimited on every tier** (`MonthlyAiRepliesLimit = -1`). Competitor tracking, advanced analytics, SMS campaigns, and loyalty are **ON for every tier** — tiers differentiate on **# locations/users + priority support (Pro+) + dedicated manager/API/custom integrations (Enterprise only)**, i.e. they sell scale, not features.
- Evidence: `src/ReviewHub.Infrastructure/Data/PricingPlanSeeder.cs` (verified all figures above); `docs/BILLING_SYSTEM.md` (no free plan). · Confidence: 90% · Impact: High · Effort: Low · Priority: 9

## 1.4 The five truths the founders may have missed (ranked)

1. **It is not a symmetric four-pillar product — it's a reputation product with three growth wings.** The "four equal pillars" story conflicts with the nav, the onboarding, the default-OFF Marketing flag, and the `ReviewHub` namespace. Either fix the product to match the story, or fix the story to match the product. *(Evidence: §1.1–§1.2. Confidence 90% · Impact High · Effort Low · Priority 10.)*
2. **"AI-Native" is the weakest thing you can lead with** — every competitor claims it (Birdeye headlines the exact phrase). The defensible AI angle is **compliance-native autonomy**, not "AI-native." *(Evidence: `04-competitors-web.md` §5a. Confidence 85% · Impact High · Effort Low · Priority 9.)*
3. **The real moat is dual-geo + one customer DB + compliance-by-construction** — not the bundle (GoHighLevel/Zoho already bundle) and not AI. *(Evidence: `04-competitors-web.md` §6/§7. Confidence 80% · Impact High · Effort Low · Priority 9.)*
4. **A compliance landmine sits inside the product:** pairing a Loyalty pillar (points/QR) with a Reputation pillar (review collection) is one config away from "points-for-review" (banned by Google) and the Smart-Routing threshold *is* sentiment-based review gating (now an FTC-named violation, $53,088/violation in 2026). Verify the QR→Google flow does not sentiment-gate before any "5-star" marketing claim. *(Evidence: `client/src/components/location/SmartRoutingConfig.tsx:24,55-93`; `05-customer-voice.md` §15. Confidence 80% · Impact High · Effort Med · Priority 8.)*
5. **The docs lie in both directions** — root docs (README/PROJECT_SUMMARY) describe an old "ReviewHub, $49/$149, 85% done" product; strategy docs call shipped features "not built." Trust code, not docs. *(Evidence: `03-internal-strategy.md` §1/§5. Confidence 88% · Impact Med · Effort Low · Priority 6.)*

---

# PART 2 — FEATURE ANALYSIS

> Legend: **Status** = BUILT (real APIs, complete UI) · PARTIAL (core built, named gaps) · STUB (fabricated/placeholder) · GATED (built but off by default) · COMING-SOON (UI tile, no path). **Conf** = confidence the status is accurate. Marketing-potential and business-benefit columns are my PMM judgment, evidence-anchored.

## 2.0 Feature-portfolio scorecard (every meaningful feature, one row each)

| # | Feature | Pillar | What it does | Why it exists | Customer benefit | Business benefit | Competitive advantage | Marketing potential | Status | Conf | Evidence |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | **Unified Review Feed** | Reputation | One inbox across Google/Yelp/Facebook with sentiment, AI-suggested replies, reply posting, flag/read | Core JTBD: "monitor + respond in one place" | Stop tab-switching across platforms | Anchor product; daily-active surface | Parity feature vs Birdeye/Podium | Med — table-stakes, not a headline | BUILT (demo-mode mock only) | 90% | `client/src/pages/Reviews.tsx:129-225`; `GoogleBusinessService.cs`, `YelpService.cs`, `FacebookService.cs` |
| 2 | **AI Review Responses + Auto-Reply** | Reputation | Sentiment-aware, brand-voice-injected reply drafts; optional auto-reply to positive/neutral/questions | Owners have no time to reply | Saves hours; consistent voice | Stickiness; AI cost ~cheap (`gpt-4o`) | Real but table-stakes (NiceJob, Reviewflowz also do AI replies) | High — "replies write themselves in your voice" | BUILT | 90% | `client/src/pages/settings/AISettings.tsx:5-36`; `OpenAIService.cs`; verified `MonthlyAiRepliesLimit=-1` |
| 3 | **Brand Voice profile** | Cross | Persona + dos/don'ts/forbidden-words/emoji-policy/sign-off, shared by ALL AI generators | Make AI output sound like the business | One setup, consistent everywhere | Cross-pillar lock-in (voice powers replies, captions, campaigns) | Strong — most rivals scope voice to one surface | High — "teach it once, it writes everything in your voice" | BUILT | 88% | `client/src/pages/settings/AISettings.tsx:18-36`; `BrandVoiceProfile.cs`, `BrandVoiceResolver.cs` |
| 4 | **Action Feed (work queue + SLA)** | Reputation | Prioritized queue with priorityScore, slaDueAt, assign/dismiss/escalate, overdue tracking | Turn "dashboards" into "next actions" (the #1 universal pain) | Tells owner exactly what to do next | Operational stickiness; team workflows | Strong vs "dashboard-only" tools; matches their own roadmap P0 | High — "we tell you what to do, not just show charts" | BUILT | 90% | `client/src/pages/ActionFeed.tsx`; `ReviewAction.cs`, `ActionFeedService.cs` |
| 5 | **Feedback + Smart Routing (gating)** | Reputation | QR/landing feedback; per-location star threshold routes ≥threshold→Google, <→private form | Capture private feedback; lift public rating | Fewer public negatives | Higher ratings → more conversions | ⚠️ **DOUBLE-EDGED — this is review gating** | ⚠️ Do NOT market as "filter bad reviews" (FTC/Google violation) | BUILT | 92% | `client/src/components/location/SmartRoutingConfig.tsx:24,55-93`; `FeedbackSubmission.cs` |
| 6 | **Competitor Tracking** | Reputation | Composite score, rank-in-market, industry avg, radar/gap analysis, AI brief, per-competitor metrics | Benchmarking is a buying trigger | "Am I winning my street?" | Upsell-free differentiator (on all tiers) | Strong — Google-Places-backed, on every tier (rivals gate it) | High — "see exactly where you rank vs the shop next door" | BUILT | 88% | `client/src/pages/Competitors.tsx`; `GooglePlacesCompetitorService.cs` |
| 7 | **Analytics + Insights (5 tabs)** | Reputation | Overview/Sentiment&Topics/Platforms&Response/Locations/AI-Insights; CSV/PDF/Excel export; RepaxioScore | Prove the product works; multi-location rollups | ROI visibility; board-ready exports | Retention; Enterprise-grade feel | Strong vs "reports lag" complaints about Reputation.com | Med-High — "one score for your whole reputation" | BUILT | 88% | `client/src/pages/Analytics.tsx:59-65,283-353`; `AnalyticsInsight.cs`, `RepaxioScore.cs` |
| 8 | **Review Widgets (website embed)** | Reputation | Embeddable review widgets curated from real reviews | Turn reviews into on-site social proof | More conversions on their own site | Cross-pillar (reviews → web) | Med — common but useful | Med — "put your 5-stars on your website" | BUILT | 80% | `client/src/pages/marketing/MarketingWidgets.tsx`; `ReviewWidget.cs`, `WidgetCurationService.cs` |
| 9 | **Loyalty Program (points/tiers/catalog)** | Loyalty | Configurable point currency, reward catalog (6 types), tiers, challenges, promos | Retention engine; existing-customer revenue | "Bring them back" (retention > acquisition) | Increases LTV; cross-sell hook | Strong vs US reputation rivals (most lack true loyalty) | High — "loyalty that competitors charge extra for, included" | BUILT | 88% | `client/src/pages/LoyaltyProgram.tsx:281-289`; `CustomerPoints.cs`, `LoyaltyTier.cs`, `RewardCatalogItem.cs` |
| 10 | **Referrals** | Loyalty | Referral codes, dual-sided rewards, visitor tracking, landing pages | Word-of-mouth growth | Cheap acquisition channel | Viral loop; CAC reduction | Med — common, but unified-DB makes it clean | Med-High — "turn happy customers into a referral machine" | BUILT (2 follow-up actions stubbed) | 82% | `client/src/pages/Referrals.tsx:776-778`; `ReferralCode.cs`, `ReferralService.cs` |
| 11 | **Customer Loyalty Portal (OTP)** | Loyalty | Public per-org portal: email/phone OTP login, points/rewards/transactions, QR redemption, referral share, merchant branding | Customers self-serve their rewards | Branded, "your own app" feel | White-label-ish surface; engagement | Strong — "Powered by Repaxio" branded portal | High — "your customers get a branded rewards page, no app to build" | BUILT | 85% | `client/src/pages/customer/CustomerPortal.tsx`; `CustomerSession.cs`, `CustomerLoginOtp.cs` |
| 12 | **QR Code Designer + Staff Redeem** | Loyalty | Per-location QR posters for feedback/enrollment; staff counter redemption flow | In-store capture + redemption | Frictionless table/counter capture | Drives review + enrollment volume | Med — QR is common; the *unified* flow is the edge | High — "one QR at the counter does reviews AND rewards" | BUILT | 80% | `client/src/pages/RedeemPage.tsx`; `QRCodeService.cs` |
| 13 | **Customers / CRM (import, Customer 360)** | Engagement | Contact list, CSV import, single-customer 360 profile with loyalty + history | "Four pillars feeding one CRM" | One view of each customer | The unifying data asset (the moat) | **Strong — unified DB is the structural moat** | High — "every review, visit, and message in one customer record" | BUILT | 85% | `client/src/pages/CustomerEngagement/Customers.tsx`, `Customer360.tsx`; `Customer.cs` |
| 14 | **Unified Inbox (SMS+WhatsApp)** | Engagement | Merged conversation inbox, channel badge, 24h WhatsApp-window tracking, per-location, ad-hoc compose | Two-way conversations in one place | Reply to everyone in one screen | Daily-active surface; stickiness | Strong vs add-on-priced messaging (Birdeye charges extra) | High — "all your customer texts/WhatsApps in one inbox" | BUILT | 88% | `client/src/pages/CustomerEngagement/CustomerInbox.tsx:22-41`; `SmsConversation.cs`, `WhatsAppConversation.cs` |
| 15 | **Campaigns (email/SMS/WhatsApp) + AI generator** | Engagement | Multi-channel campaigns, WhatsApp approved-template enforcement, scheduling, quota integration, AI campaign drafts (Beta) | Proactive outreach / win-back | Fill slow days, win back lapsed | Recurring revenue (metered SMS) | Strong — messaging *included*, not a $100/mo add-on | High — "messaging included, not an add-on" (kills Birdeye objection) | BUILT (1 demo-only insight) | 85% | `client/src/pages/Campaigns.tsx:582`; `Campaign.cs`, `CampaignTrackingService.cs` |
| 16 | **Consent / Quiet-Hours / Compliance** | Engagement | TCPA consent records (phone/IP/UA/text/timestamp), STOP auto opt-out, quiet hours, WhatsApp template approval workflow | Don't get the customer fined/blocked | Safe-by-construction messaging | **The compliance moat** (A2P 10DLC + WhatsApp policy) | **Strong & on-trend** (carriers block 100% unregistered) | High — "compliant by design: we keep you out of trouble" | BUILT | 85% | `ConsentRecord.cs`, `ConsentService.cs`, `QuietHoursService.cs`; `MessageDispatcher.cs` |
| 17 | **Metered messaging + paid bundles (US)** | Engagement/Billing | Per-location 500/mo allowance, atomic reservation, top-up SKUs ($9.99–$299) | Monetize SMS usage | **Direct usage revenue stream** | Med — usage billing is standard | Low — internal monetization, not a sales line | BUILT (US); India unmetered | 88% | `MessageDispatcher.cs`; `MessageBundleSeeder.cs`; `LocationUsagePeriod.cs` |
| 18 | **WhatsApp (India, Tech-Provider, unmetered)** | Engagement | Embedded Signup, customer's own WABA, 24h window, approved templates, customer-pays-Meta | India needs WhatsApp, not SMS | No markup; native channel | Low cost to serve; pricing wedge | **Strong — US rivals have weak/no WhatsApp** | High (India) — "WhatsApp-native, you pay Meta at cost, no markup" | BUILT | 90% | `WhatsAppBusinessService.cs`; `WabaAccount.cs`; ADR 0001 |
| 19 | **Social Composer (Feed/Reel/Story/Short)** | Marketing | Multi-format composer, media upload, platform routing, AI captions/hashtags/score/perf-prediction (Beta) | "No time for social" (universal pain #3) | Draft + schedule in minutes | Expands surface area; cross-sell | Med — Buffer/Later beat it on depth | Med — "good enough + included," not "better than Buffer" | GATED (Beta, off by default) | 85% | `client/src/pages/marketing/MarketingComposer.tsx:67-87`; `SocialPublishingService.cs` |
| 20 | **Review→Social loop** | Marketing | Auto-draft a social post from a 5-star review (celebration card, per-location localization) | Turn reviews into content | Free content from happy customers | **Cross-pillar feature rivals can't easily copy** | **Strong — "no competitor has reviews in the same DB"** | High — "your 5-star reviews become social posts automatically" | BUILT but default-OFF, opt-in | 80% | `ReviewToSocialService.cs`; `Organization.ReviewToSocialEnabled=false`; `marketing-pillar-complete.md` §4.11 |
| 21 | **Social Calendar / Inbox / Analytics / Library / Categories / Bulk / Link-in-Bio** | Marketing | Scheduling calendar, social comment/mention inbox, post analytics, media library, content categories, bulk CSV scheduling, link-in-bio builder + public page | Full social-manager suite | One tool replaces Hootsuite-lite | Breadth play | Med — breadth, not depth | Med — "your whole social workflow, included" | BUILT (gated) | 80% | `client/src/pages/marketing/*`; `Entities/Social/*` |
| 22 | **Social Channels (FB/IG/TikTok/LinkedIn)** | Marketing | Connect buttons + per-location/brand assignment, bulk CSV mapping (50–500 channels) | Multi-platform publishing | Manage many locations' socials | Multi-location fan-out (`PublishTarget` per Location×Platform) | Strong (multi-location) — but LinkedIn publish unwired, YouTube enum-only | Med — "post to every location's socials at once" | PARTIAL — ⚠️ copy says IG/TikTok/LinkedIn "coming soon" yet buttons exist; LinkedIn has no publish provider | 70% | `MarketingChannels.tsx:763-814` vs `FeatureFlagsSettings.tsx:95`; DI has no LinkedIn `ISocialProvider` |
| 23 | **Onboarding wizard + persistent checklist** | Cross | 3-step wizard (location→connect→done), Google Places autocomplete, optional AI brand-voice capture; server-driven setup checklist | Activation / time-to-value | "Up in ~2 minutes" | Activation = retention | Med — but reputation-only framing is a tell | Med — "live in 2 minutes" | BUILT | 90% | `OnboardingWizard.tsx:485-552`; `OnboardingChecklist.tsx:137-151` |
| 24 | **Multi-location management** | Cross | Org→many locations, location selector, single-vs-org views, per-location config hub (QR/ReviewURL/SmartRouting/FeedbackPage) | Multi-location is the deliberate wedge | Manage a chain from one login | **Pricing wedge** — rivals bill per-location and "multiply fast" | **Strong** — underprice per-location incumbents | High — "manage all your locations without per-location gouging" | BUILT | 88% | `client/src/pages/Locations.tsx`, `LocationDetail.tsx:29-41`; `Location.cs` |
| 25 | **Billing (Stripe US / Razorpay India)** | Billing | 4 tiers × 2 regions, monthly/annual, proration preview, plan change, invoices, region-aware feature lists | Monetization, dual-geo | Pay in your currency, your way | Core revenue engine | Strong (dual-gateway, GST, no markup) | Med — "transparent, no quote wall" (IF prices get published) | PARTIAL — Free→Paid self-serve NOT wired | 90% | verified `BillingSettings.tsx:166-170`; `PricingPlanSeeder.cs`; `StripePaymentService.cs`, `RazorpayService.cs` |
| 26 | **Integrations catalog** | Cross | Connect Google Business, Yelp, Facebook-Reviews, WhatsApp; mapping wizard; TripAdvisor/Zomato "coming soon" | Get reviews flowing | One-click connect | Onboarding lever | Med — fewer sources than Birdeye's 200+ | Low-Med — breadth gap vs incumbents | BUILT (2 coming-soon) | 85% | `client/src/pages/Integrations.tsx:1396-1490` |
| 27 | **Team & Roles (RBAC)** | Cross | Owner/Admin/Member roles, invite flow, active/pending tabs | Multi-user businesses | Delegate safely | Enterprise readiness | Low — table stakes | Low | PARTIAL — ⚠️ **per-member location access is fabricated with `Math.random()`** | 95% | verified `TeamSettings.tsx:363,440`, `TeamManagement.tsx:351,428` |
| 28 | **Settings suite (Profile/Notifications/AI/Reports/Security/Org/SMS/Usage/Billing/Feature-flags)** | Cross | Account + admin settings, region-gated SMS/usage, feature flags | Configuration | Control | Self-serve admin | Low | Low | BUILT | 85% | `client/src/pages/Settings.tsx:66-89` |
| 29 | **Public customer surfaces** | Cross | Feedback page, customer portal, join-rewards, referral landing, campaign landing, bio page, data-deletion | Customer-facing capture/redemption | Branded customer touchpoints | Conversion surfaces | Med | Med — "branded pages, no dev needed" | BUILT | 85% | `01-frontend-features.md` §8 |
| 30 | **Enterprise (API keys, dedicated manager, custom integrations, support session/impersonation)** | Cross | Programmatic API access, white-glove tier, support impersonation | Move upmarket | Agencies/chains | ACV expansion | Med — agency angle | Med — "agency-ready" (but white-label not confirmed) | BUILT (tier-gated) | 75% | `ApiKey.cs`, `SupportSession.cs`; `PricingPlan` Enterprise flags |

## 2.1 BUILT vs PARTIAL/STUB ledger (the gaps a founder must know are shipping)

| Gap | Nature | Why it matters | Evidence | Conf | Impact | Effort to fix | Priority |
|---|---|---|---|---|---|---|---|
| **Team-member location access fabricated** | **STUB** — `Math.random()` invents which locations each member can access | The access UI shown next to every team member is fake data; a real security/trust gap that is shipping | verified `TeamSettings.tsx:363,440`; `TeamManagement.tsx:351,428` | 95% | High | Med | 9 |
| **Free→Paid self-serve upgrade not wired** | **PARTIAL** — UI tells Free/Trial users "isn't wired up yet — contact support" | Blocks self-serve conversion — the exact "transparent self-serve" wedge they tout | verified `BillingSettings.tsx:166-170` | 90% | High | Med | 9 |
| **India WhatsApp bundles orphaned** | Legacy seed data contradicts the ADR (WhatsApp is unmetered, so IN bundles shouldn't exist) | Could double-bill or confuse India pricing | `MessageBundleSeeder.cs:43-47` vs ADR 0001 | 85% | Med | Low | 7 |
| **Marketing IG/TikTok/LinkedIn status ambiguous** | Copy says "coming soon" but connect buttons exist; LinkedIn has no publish provider | Don't promise live social to channels that may not publish | `MarketingChannels.tsx:763-814` vs `FeatureFlagsSettings.tsx:95`; DI | 70% | Med | Low | 6 |
| **WhatsApp insights = placeholder UI (India)** | Real screen, fake/placeholder data | A "live" screen that isn't real | `engagement-pillar-india.md` §9.4 | 75% | Med | Med | 6 |
| **Rewards/Referrals follow-up actions** | "coming soon" toasts | Minor; engagement actions stubbed | `Rewards.tsx:654,657`; `Referrals.tsx:776-778` | 85% | Low | Low | 4 |
| **Listings/citation (NAP) management** | **ABSENT** — no Yext/Uberall-style directory sync | Multi-location buyers expect it; competitive gap | inferred (no service found); `04-competitors-web.md` §6 ❌#2 | 70% | Med | High | 5 |
| **Agentic engagement agent** | **NOT BUILT** — the flagship 2026 differentiator lives only in a recommendations doc | Don't market autonomy you haven't shipped | `03-internal-strategy.md` §5 | 88% | Med | High | 5 |
| **6 review platforms enum-only** | TripAdvisor/Zomato/Trustpilot/Amazon/Booking/OpenTable/Foursquare have no services | Don't imply coverage you lack | `ReviewPlatform.cs`; `02-backend-integrations.md` §3 | 85% | Low | High | 3 |
| **Yelp possibly deprecated** | Polling job removed in `Program.cs` | Verify before listing Yelp as live | `Program.cs:432` | 60% | Low | Low | 4 |

## 2.2 Highest-leverage features for marketing (ranked, with the angle to use)

| Rank | Feature(s) | Marketing angle (the line to actually use) | Why it wins (evidence) | Conf | Impact | Effort | Priority |
|---|---|---|---|---|---|---|---|
| 1 | **Dual-geo (US SMS+Stripe / India WhatsApp+Razorpay)** | "The only growth platform built natively for *both* the US and India." | US rivals have weak/no WhatsApp/INR; India BSPs have no reputation/loyalty suite (`04-competitors-web.md` §6 ✅#1). | 85% | High | Low | 10 |
| 2 | **Compliance-native messaging + review collection** | "Compliant by construction — no Google purges, no FTC fines, no carrier blocks." | A2P 10DLC blocks 100% unregistered; FTC enforcing review rule ($53,088/violation); incumbents bolt compliance on (`05-customer-voice.md` §15; `04-competitors-web.md` §5b). | 80% | High | Med | 9 |
| 3 | **Unified customer DB / Review→Social loop / Customer 360** | "Your reviews, visits, and messages in one customer record — and your 5-stars become social posts automatically." | Cross-pillar features rivals can't copy without a unified schema (`marketing-pillar-complete.md` §4.11; `Customer.cs`, `ReviewToSocialService.cs`). | 75% | High | Low | 9 |
| 4 | **No contract trap / messaging included / multi-location not gouged** | "Month-to-month. Cancel anytime. Keep your number and data. Messaging included — not a $100 add-on." | Directly weaponizes the #1 competitor complaint (billing/lock-in) with verbatim Capterra ammo (`05-customer-voice.md` §13). | 80% | High | Low | 9 |
| 5 | **Action Feed ("what to do," not "dashboards")** | "We tell you what to do next — not just show you charts." | Attacks universal pain #1 ("monitor but don't act"); matches their own P0 roadmap (`05-customer-voice.md` §1; `ActionFeed.tsx`). | 80% | Med | Low | 8 |
| 6 | **Loyalty + Referrals included** | "Loyalty and referrals that competitors charge extra for — built in." | US reputation rivals largely lack true loyalty; it's ON for every tier (`LoyaltyProgram.tsx`; `PricingPlanSeeder.cs`). | 75% | Med | Low | 7 |
| 7 | **Modern, focused UX** | "Built for the owner who hates enterprise complexity." | Birdeye "clunky like Salesforce," GHL/Zoho "dated/learning curve" (`04-competitors-web.md` §6 ✅#5). | 60% | Med | Low | 6 |

## 2.3 Claims to NOT make (anti-marketing guardrails)

| Do NOT say | Why it's wrong/risky | Evidence | Conf |
|---|---|---|---|
| "AI-Native" as the headline | Table stakes; Birdeye uses the identical phrase | `04-competitors-web.md` §5a | 85% |
| "Autonomous AI agent / AI employee" | **Not built** — recommendations doc only | `03-internal-strategy.md` §5 | 88% |
| "Filter out / suppress bad reviews" or "send happy customers to Google" | That's **review gating** — FTC-named violation + Google purge risk | `SmartRoutingConfig.tsx`; `05-customer-voice.md` §15 | 80% |
| "Earn points / get a discount for a review" | Google bans **all** review incentives incl. loyalty points | `05-customer-voice.md` §15 | 85% |
| "70–80% cheaper than Birdeye" / specific price claims | Prices ARE now known ($79–$399), but the comparative claim must be checked against current competitor prices before use | `PricingPlanSeeder.cs`; `04-competitors-web.md` §6 ⚠️ | 70% |
| "Four equal pillars" | Nav/onboarding/default-flags contradict it | §1.1 | 90% |
| "Post to LinkedIn / YouTube" | LinkedIn publish unwired; YouTube enum-only | `02-backend-integrations.md` §3 | 70% |
| "Beats Buffer/Later/Smile.io/Yext at their game" | Bundled depth < best-of-breed; honest pitch is "good enough, included" | `04-competitors-web.md` §6 ❌#4 | 75% |

---

## Appendix A — Confidence & coverage caveats

- **Highest confidence (90–98%):** pricing figures, channel geo-fork, AI provider, billing rails, the `Math.random()` team stub, the Free→Paid stub, Marketing default-OFF — all re-verified against original source this pass.
- **Medium (75–88%):** pillar-by-pillar BUILT status (UI implemented against real API calls in code; app not run), competitive moats, India placeholder insights.
- **Lower (60–70%):** LinkedIn/Yelp deprecation, listings-gap (absence inferred), comparative price claims.
- **Not independently verified:** that every "BUILT" endpoint works at runtime (no app run); Reddit/Quora verbatim (crawler blocked, per `05-customer-voice.md`).
- **Source-of-truth ranking when docs conflict:** code/schema/seed-data > current dated ADRs (`razorpay-architecture.md`, ADR 0001) > current pillar docs > root README/PROJECT_SUMMARY (STALE, describe the old "ReviewHub").

## Appendix B — Key evidence anchors

- Frontend: `client/src/components/Navigation.tsx`, `pages/onboarding/OnboardingWizard.tsx`, `config/channelConfig.ts`, `pages/settings/BillingSettings.tsx`, `pages/settings/TeamSettings.tsx`, `components/location/SmartRoutingConfig.tsx`.
- Backend: `src/ReviewHub.Core/Entities/Organization.cs`, `Location.cs`, `Customer.cs`, `PricingPlan.cs`; `src/ReviewHub.Infrastructure/Data/PricingPlanSeeder.cs`, `MessageBundleSeeder.cs`; `Services/MessageDispatcher.cs`, `OpenAIService.cs`, `WhatsAppBusinessService.cs`, `ReviewToSocialService.cs`; `src/ReviewHub.API/Program.cs`.
- Governing docs: `docs/adr/0001-whatsapp-tech-provider-customer-pays-meta.md`, `docs/razorpay-architecture.md`, `docs/BILLING_SYSTEM.md`, `docs/TWILIO_SMS_INTEGRATION.md`.
- Evidence syntheses: `_evidence/01-frontend-features.md` … `05-customer-voice.md` (this folder).
</content>
</invoke>
