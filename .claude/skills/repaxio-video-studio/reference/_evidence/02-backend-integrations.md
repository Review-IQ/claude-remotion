# Repaxio — Backend, Integrations & Billing (Evidence Findings)

> Reverse-engineered from code/schema/DI/seed-data, NOT marketing copy.
> Source repo: `C:/myStuff/Review/Review-BE` (.NET 9, Clean Architecture: `ReviewHub.API` / `ReviewHub.Core` / `ReviewHub.Infrastructure`, EF Core + PostgreSQL/Npgsql, Hangfire for jobs).
> Each claim cites a file. Confidence in parentheses.

---

## 0. TL;DR — what the code actually proves

- **The 4-pillar story is real in code.** Loyalty, Reputation, Marketing, and Engagement all have dedicated entities, services, controllers, and (mostly) live external integrations. (95%)
- **Naming:** Code namespace is still `ReviewHub.*` throughout; "Repaxio" is the product/brand name layered on top. Operating company is **FoundHex Inc.** (US-incorporated) per `docs/razorpay-architecture.md` — though `docs/BILLING_SYSTEM.md` sample config still says "Repaxio Inc." (minor doc drift). (90%)
- **Billing is real and DB-driven**, not hard-coded: 4 tiers × 2 regions seeded with real Stripe price IDs and INR amounts. **No free plan — trial-gated.** US=Stripe/USD, India=Razorpay/INR. (95%)
- **AI provider is OpenAI** (`gpt-4o-mini` for cheap classification + `gpt-4o` for customer-facing copy), wired live as `IAIService` → `OpenAIService`. No Anthropic/Azure/Gemini. (98%)
- **WhatsApp is Meta Cloud API (WABA), NOT Twilio WhatsApp.** Twilio is US-SMS only. (95%)
- **Two docs are badly stale** and will mislead anyone trusting them: `docs/IMPLEMENTATION_STATUS.md` (Oct 2025) and parts of `docs/BILLING_SYSTEM.md`. See §9. (95%)
- **Biggest live contradiction:** the most recent ADR (2026-06-18) says **WhatsApp is unmetered / no bundles in India**, and the `MessageDispatcher` already implements that — yet `MessageBundleSeeder` still seeds **INR WhatsApp top-up bundles** and `PricingPlan` comments still say the quota "covers WhatsApp (IN)." Legacy seed data contradicts current direction. See §6.4. (88%)

---

## 1. Data model — what the DB actually stores

~90 entities in `src/ReviewHub.Core/Entities/` (+ `Entities/Social/`). Grouped by pillar:

### 1.1 Tenancy / identity (foundation)
- **`Organization.cs`** — top-level tenant ("company"). Holds subscription/billing state, brand voice, loyalty defaults, feature flags, Review-to-Social settings, customer-portal slug. This is the billing + feature unit (NOT the user).
- **`Location.cs`** — a physical store/branch under an Org. The messaging-quota unit.
- **`User.cs`**, **`UserLocationAccess.cs`**, **`UserInvitation.cs`**, **`LocationGroup.cs`** — RBAC + multi-location access. Auth via Auth0 (subject id stored on User).
- **`PlatformConnection.cs`** — OAuth token store, **Org-level**, keyed by `ReviewPlatform` + a `ConnectionPurpose` enum (Reviews vs Marketing) so one Facebook login can mint two independent connections. `LocationPlatformMapping.cs` maps a connection to specific locations.

### 1.2 Reputation pillar
- **`Review.cs`** — 1–5 star, platform, sentiment + `SentimentScore`, `AiSuggestedResponse`, `IsAutoReplied`, soft-delete, plus `SharedToSocialAt`/`SharedToSocialPostId` (the review→social loop hook). FB binary recommendations are mapped to 5/1 stars.
- **`ReviewResponse.cs`** (full reply thread), **`ReviewAction.cs` / `ActionActivityLog.cs` / `AutoAssignRule.cs`** (action feed / SLA workflow), **`Competitor.cs`**, **`ReviewAspect.cs` / `ReviewTopic.cs`** (aspect + topic clustering), **`AnalyticsInsight.cs` / `AnalyticsAlert.cs` / `IndustryBenchmark.cs`**, **`RepaxioScore.cs`** (a composite reputation score), **`ReputationAssessment`** cache (`AssessmentCache.cs`, `AssessmentLead.cs`), **`ReviewWidget.cs`** (embeddable review widget).

### 1.3 Loyalty pillar
- **`CustomerPoints.cs`** (running balance + lifetime earned/redeemed), **`PointTransaction.cs`** (ledger), **`LoyaltyTier.cs` / `CustomerTier.cs`**, **`RewardCatalogItem.cs`**, **`LoyaltyChallenge.cs` / `ChallengeProgress.cs`**.
- **Referrals:** `ReferralCode.cs`, `ReferralReward.cs`, `ReferralVisitor.cs`, `ReferenceReward.cs`.
- **Customer side:** `Customer.cs` (CRM record), `CustomerLocationActivity.cs`, `CustomerLoginOtp.cs`, `CustomerSession.cs`, `FeedbackSubmission.cs` (QR feedback gating), `RewardCatalogItem`.

### 1.4 Marketing pillar (`Entities/Social/`)
- **Connections/channels:** `SocialConnection.cs` (a Marketing-pillar OAuth grant, deliberately separate from `PlatformConnection`), `SocialChannel.cs`, `PublishTarget.cs`.
- **Content:** `SocialPost.cs`, `ScheduledPost.cs`, `PostMedia.cs`, `MediaAsset.cs`, `ContentCategory.cs`.
- **Engagement/inbox:** `SocialComment.cs`, `SocialReply.cs`, `SocialMention.cs`, `InboxMacro.cs`.
- **Analytics:** `SocialPostInsight.cs`, `SocialPostMetricSnapshot.cs`, `SocialPageMetricSnapshot.cs`.
- **Link-in-bio:** `LinkInBioPage.cs`, `LinkInBioLink.cs`.

### 1.5 Engagement pillar (messaging / CRM)
- **SMS (US/Twilio):** `TwilioAccount.cs` (per-Org subaccount + 10DLC brand/campaign), `TwilioPhoneNumber.cs`, `SmsMessage.cs`, `SmsConversation.cs`, `SmsTemplate.cs`.
- **WhatsApp (India/Meta):** `WabaAccount.cs` (Meta WhatsApp Business Account), `WhatsAppBusiness.cs` (phone number), `WhatsAppMessage.cs`, `WhatsAppConversation.cs`, `WhatsAppTemplate.cs`.
- **Email:** `EmailMessage.cs` (Mailgun).
- **Campaigns/CRM:** `Campaign.cs`, `CampaignRecipient.cs`, `ConsentRecord.cs` (TCPA/STOP), `NotificationPreference.cs`.
- **Brand voice:** `BrandVoiceProfile.cs`, `BrandVoiceContext.cs` (org-level, shared by all AI generators).

### 1.6 Billing / metering (see §5–6)
- **`PricingPlan.cs`** — DB-driven plan catalog (per region).
- **`BillingTransaction.cs`**, **`Invoice.cs`** (QuestPDF + Razorpay SFTP upload), **`MessageBundleSku.cs`** (top-up catalog), **`MessageBundleGrant.cs`** (audit of bundle credits), **`LocationUsagePeriod.cs`** (per-location, per-period quota counter — the heart of the reservation algorithm), `EnterpriseInquiry.cs`, `SignupSession.cs`.

### 1.7 Platform/ops
- `Notification.cs`, `AuditLog.cs`, `SupportSession.cs` (impersonation), `ApiKey.cs` (Enterprise programmatic access), `WebhookEvent.cs`, `AISettings.cs`, `DashboardLayout.cs` / `DashboardWidget.cs`, `ScheduledReportLog.cs`.

---

## 2. Core services (`src/ReviewHub.Infrastructure/Services/`, ~136 files)

All wired in `src/ReviewHub.API/Program.cs` (DI ~lines 181–359). Highlights:

- **AI:** `OpenAIService` (impl of `IAIService`), `AspectAnalysisService`, `TopicClusteringService`, `InsightGenerationService`, `ReputationAssessmentService`, `BrandVoiceResolver`.
- **Reputation ingest:** `GoogleBusinessService`, `YelpService`, `FacebookService`, `GooglePlacesCompetitorService` (competitor service is **Google Places-backed**), `ReportService`, `ActionFeedService`.
- **Marketing (`Services/Social/`):** `SocialIngestionService`, `SocialPublishingService`, `MediaService`, `ReviewToSocialService` (+`ReviewCardRenderer`), `WidgetCurationService`, `BestTimeService`, `SocialPostInsightsService`, and `ISocialProvider` impls: **FacebookSocialProvider, InstagramSocialProvider, GoogleBusinessPostsProvider, TikTokSocialProvider** (DI lines 216–219).
- **Engagement:** `TwilioSmsService` (`ISmsService`), `WhatsAppBusinessService`, `MailgunEmailService`, `MessageDispatcher` (`IMessageDispatcher` — quota reservation), `ConsentService`, `QuietHoursService`, `PhoneValidationService`, `TwilioOnboardingService`, `TwilioPhoneNumberService`, `CampaignTrackingService`, `LoyaltyNotificationService`.
- **Loyalty:** `LoyaltyService`, `RewardCatalogService`, `ReferralService`, `ReferenceRewardService`, `CustomerService`, `CustomerPortalService`, `CustomerActivityService`, `QRCodeService`, `FeedbackService`, `LoyaltyKeywordHandler`.
- **Billing:** `StripePaymentService`, `RazorpayService`, `BillingService` (gateway-agnostic plan-change/proration), `BundlePurchaseService`, `InvoiceService`, `RazorpayInvoiceCollectionService`, `BillingRenewalJob`, `InvoiceUploadJob`.
- **Auth/infra:** `Auth0Service`, `Auth0ManagementService`, `AzureBlobStorageService` (`IFileStorageService`), `WebhookSecurityService`, `AuditLogService`, `SupportSessionService`, `SignupService`, `WaitlistService`.

**Background jobs (Hangfire `RecurringJob`, `Program.cs` ~432–559):** billing renewal (Stripe + Razorpay separately), invoice SFTP upload, reward expiry, auto-reply, action feed, campaign scheduler + response tracking, scheduled reports, alert monitor, daily digest, review reconciliation, **location-usage-period rollover**, message-status reconciliation, bundle-purchase reconciliation, and 5 social jobs (post sync, metric snapshot, page-insights snapshot, publish, token refresh, weekly digest). This confirms the platform runs real async pipelines, not just request/response. (95%)

---

## 3. External integrations (every one found)

| Integration | Purpose | Evidence | Confidence it's real |
|---|---|---|---|
| **Auth0** | Identity (login, MFA enforced, Management API user CRUD) | `Auth0Service.cs` (`Auth0.ManagementApi`, MFA via `EnforceMFAAsync`, connection `Username-Password-Authentication`) | 95% |
| **Google Business Profile** | Reviews read/reply + GBP posts (Marketing) | `GoogleBusinessService.cs` — real OAuth (`accounts.google.com`), scope `business.manage`, hits `mybusinessaccountmanagement`, `mybusinessbusinessinformation`, `mybusiness/v4` | 90% |
| **Google Places** | Competitor discovery/metrics | `GooglePlacesCompetitorService.cs` registered as `ICompetitorService` | 85% |
| **Yelp** | Review sync | `YelpService.cs` (note: a `yelp-polling` recurring job is explicitly **removed** in `Program.cs:432`) | 70% (may be deprecated) |
| **Facebook / Instagram (Meta Graph)** | FB reviews + Marketing publish/ingest; IG Business | `FacebookService.cs`, `InstagramLoginService.cs`, providers in DI; `graph.facebook.com/v25.0` | 90% |
| **TikTok** | Marketing publish | `TikTokService.cs` + `TikTokSocialProvider` | 80% |
| **LinkedIn** | Marketing publish | `LinkedInService.cs` registered — **but no `ISocialProvider` registered for LinkedIn** (only FB/IG/GBP/TikTok). Likely connect-only, publish not wired. | 60% (partial) |
| **WhatsApp Business (Meta Cloud API)** | India messaging | `WhatsAppBusinessService.cs` → `graph.facebook.com/v25.0`; `WabaAccount`/`WhatsAppBusiness` entities. **Meta Tech Provider model** (customer brings own WABA via Embedded Signup) | 90% |
| **Twilio** | US SMS only (subaccount-per-org + 10DLC + Messaging Service) | `TwilioSmsService.cs`, `TwilioOnboardingService.cs`, `TwilioAccount` entity; A2P 10DLC handling (errors 30024/30034) | 90% |
| **Mailgun** | Email (universal both regions) | `MailgunEmailService.cs` (`IEmailService`) | 90% |
| **OpenAI** | All AI/LLM | `OpenAIService.cs` (`OpenAI`/`OpenAI.Chat` SDK) | 98% |
| **Stripe** | US billing (USD) | `StripePaymentService.cs`, real price IDs in seeder, webhook in `WebhookController` | 95% |
| **Razorpay** | India billing (INR) | `RazorpayService.cs` (Import Flow), `RazorpayInvoiceCollectionService.cs` (SFTP) | 95% |
| **Azure Blob Storage** | Media + invoice PDF storage | `AzureBlobStorageService.cs` | 90% |

**Not integrated despite enum slots:** `ReviewPlatform` enum lists TripAdvisor, Zomato, Trustpilot, Amazon, BookingCom, OpenTable, Foursquare (`ReviewPlatform.cs`) — **no services exist for these**; they're aspirational. `SocialPlatform` enum includes `YouTubeChannel` (`SocialPlatform.cs`) but **no YouTube provider/service** — not built. (85%)

### 3.1 AI detail (OpenAI) — high signal for the "AI-Native" claim
`OpenAIService.cs` constructor: two models — `OpenAI:Model` default **`gpt-4o-mini`** (classifiers/analytics) and `OpenAI:CopyModel` default **`gpt-4o`** (customer-facing copy). `IAIService.cs` is large and concrete — far beyond "draft a review reply":
- Reputation: `GenerateReviewResponseAsync` (sentiment-aware, brand-voice-injected, follow-up intent routing), sentiment/keyword/summary, competitor + analytics insights.
- Marketing: multi-platform Composer (`GenerateMultiPlatformCaptionsAsync`), `GenerateReelHooksAsync` (Reels/Stories/TikTok hooks), comment classification, per-post "why this worked" insights, caption scoring, hashtag recs, content ideas, pre-publish performance prediction, weekly AI digest.
- Engagement: email content gen/improve, **WhatsApp template generation/improvement + Meta category-reclassification heuristics**.
- Review→Social moat: `GenerateReviewCelebrationAsync`, `LocalizeCaptionForLocationAsync`.

This is the strongest evidence that "AI-Native" is genuinely built, not veneer. (95%)

---

## 4. Messaging architecture (the geo-split is enforced in code)

- **`docs/adr/0001-whatsapp-tech-provider-customer-pays-meta.md` (2026-06-18, "Accepted"):** India = **WhatsApp + Email**; US = **SMS + Email**; Email universal.
- **`MessageDispatcher.cs`** enforces this server-side: `GuardChannelForRegionAsync` derives channel availability from the **Org's country** (address → billing country → location). **WhatsApp is fail-closed** — rejected unless org is positively identified as India (`MessageDispatcher.cs:438-443`).
- **US SMS is metered**: `SendSmsAsync` calls `TryReserveAsync` against `LocationUsagePeriod` (atomic SQL reservation, allowance + bundle credits; reserved→used on delivery, reserved→released on failure).
- **WhatsApp is NOT metered**: `SendWhatsAppAsync` comment (`MessageDispatcher.cs:138-140`): *"WhatsApp is UNMETERED by Repaxio... does NOT consume the location message quota."* Plus a 24-hour service-window check (`IsInsideServiceWindowAsync`) — service-window messages are free per Meta.
- **Twilio model** (`docs/TWILIO_SMS_INTEGRATION.md`): Repaxio is the ISV parent account; **one Twilio subaccount per Org** with its own 10DLC brand + campaign + Messaging Service; one phone number per location (explicit `From`).
- **WhatsApp model** (`WabaAccount.cs`, ADR): **Tech Provider** — customer brings own WABA, **pays Meta directly at cost**, Repaxio takes no markup. Meta caps numbers/WABA at 2 (unverified) / 20 (verified).

---

## 5. Billing model — the source of truth (`PricingPlanSeeder.cs`)

**No free plan.** New orgs start on **Trial** (14-day default, admin-configurable) → must convert to a paid tier or go **Expired** (`Organization.SubscriptionPlan` default `"Trial"`; `docs/BILLING_SYSTEM.md`).

Plans are **seeded into the DB** (changeable without deploy) — 4 tiers × 2 regions:

### USA (Stripe, USD) — real Stripe price IDs present
| Plan (`PlanCode`) | Monthly | Annual | Locations | Users | Notes |
|---|---|---|---|---|---|
| Starter | **$79** | $790 | 1 | 1 | `price_1Sh2Jq…` / `price_1Sv9v3…` |
| Growth | **$169** | $1,690 | 3 | 3 | `price_1Sh2KC…` / `price_1Sv9yG…` |
| Professional (`pro`) | **$399** | $3,990 | 10 | 10 | priority support; `price_1Sv9yy…` / `price_1Sv9zH…` |
| Enterprise | **custom** ($0 seeded) | custom | unlimited (-1) | unlimited | `IsCustomPlan=true`, contact sales, API access |

### India (Razorpay, INR) — amounts in paise
| Plan | Monthly | Annual | Locations | Users |
|---|---|---|---|---|
| Starter | **₹2,999** | ₹29,990 | 1 | 1 |
| Growth | **₹6,499** | ₹64,990 | 3 | 3 |
| Professional | **₹14,999** | ₹1,49,990 | 10 | 10 |
| Enterprise | custom | custom | unlimited | unlimited |

**Cross-cutting plan facts (all from `PricingPlanSeeder.cs` / `PricingPlan.cs`):**
- **AI replies are UNLIMITED on every plan** (`MonthlyAiRepliesLimit = -1`). Contradicts older "Free 10 / Pro limited" docs.
- **`MonthlyMessagesLimit = 500` per location** on every paid tier (Enterprise = -1 / per-location override).
- **Competitor tracking, Advanced analytics, SMS campaigns, Loyalty are ON for every tier** (universal). Differentiators are really: **# locations/users, priority support (Pro+), dedicated manager + custom integrations + API access (Enterprise only)**. So tiers sell on scale, not features. (90%)
- Email limits scale 2k → 10k → 50k → unlimited.
- WhatsApp is explicitly **country-based, not plan-gated** (`PricingPlan.cs:110` comment).
- **Marketing pillar is gated by `Organization.IsMarketingEnabled` (default false)** — flipped on per-org by super-admins "until the feature reaches general availability." So Marketing is built but in controlled rollout, NOT default-on. (90%)

---

## 6. Top-ups, metering & gateway mechanics

### 6.1 Message bundles (`MessageBundleSeeder.cs`)
Server-authoritative top-up SKUs when a location exhausts its 500/mo allowance:
- **US (Stripe, USD):** 500=$9.99, **1500=$24.99 (default/"most popular")**, 5000=$74.99, 10000=$129, 25000=$299.
- **IN (Razorpay, INR):** 500=₹599, 1500=₹1,499, **5000=₹3,999 (default)**, 10000=₹6,999, 25000=₹15,999.
- Grants tracked in `MessageBundleGrant` (unique on BillingTransactionId+Source to prevent double-grant from duplicate webhooks). `BundlePurchaseService` uses Razorpay **Standard Integration** one-time order (NOT recurring).

### 6.2 Per-location quota engine
`LocationUsagePeriod` (allowance + bundle credits + reserved/used/released) is the metering source of truth; rolled over monthly by `LocationUsagePeriodRolloverJob`; reconciled by `MessageStatusReconciliationJob` + `BundlePurchaseReconciliationJob`.

### 6.3 Gateway mechanics
- **Stripe:** off-session recurring charges (`StripePaymentService.ChargeOffSessionAsync`, idempotency keys, 3DS `requires_action` handling), SubscriptionSchedule for downgrades. Webhooks: `checkout.session.completed`, `customer.subscription.*`, `invoice.payment_*`.
- **Razorpay (Import Flow — `docs/razorpay-architecture.md`):** FoundHex is US-incorporated, uses Razorpay **Import Flow** (international merchant), **NOT** Indian Standard and **NOT** Razorpay's server-managed Subscriptions API. Two distinct flows: **Subscriptions = Recurring Payments API** (UPI Autopay mandate via token block — `frequency`/`recurring_type`/`recurring_value`), **Bundles = Standard Integration** (one-time). Renewals are charged by **`BillingRenewalJob`** against the stored `Organization.RazorpayTokenId` (`/payments/create/recurring`) — Repaxio drives renewals itself, Razorpay does not. India B2B GST invoicing + SFTP **Invoice Collection** upload for compliance.
- **Org carries both gateways' refs** (`Organization.cs`): `StripeCustomerId/SubscriptionId`, `RazorpayCustomerId/SubscriptionId/TokenId/PaymentMethod/TokenMaxAmount/TokenExpiresAt`, `RenewalFailureCount` + `RenewalGracePeriodEnd` (dunning), `GstNumber`, `PendingPricingPlanId`/`PendingBillingCycle` (deferred downgrades).

### 6.4 ⚠️ Live contradiction — India WhatsApp bundles vs the ADR
- ADR 0001 (2026-06-18) + `MessageDispatcher` say **WhatsApp is unmetered, India gets no quota and no bundle flow**.
- BUT `MessageBundleSeeder.cs:43-47` still seeds **`in-bundle-500…25000` (INR)** and `PricingPlan.cs:76`/seeder comments still say the 500/mo quota "covers SMS (US) / **WhatsApp (IN)**."
- Since India's only metered-style channel would be WhatsApp, and WhatsApp is now unmetered, **the seeded India bundles appear to be orphaned/legacy data that contradicts the current product direction.** Founders should confirm whether IN bundles should be removed/deactivated. (Confidence this is a genuine inconsistency: 85%.)

---

## 7. Webhooks & security (`WebhookController.cs`)
Single controller fans out to: Stripe billing, Razorpay billing (captures `token_id` from `payment.authorized`), **Google Business Profile review push**, **Facebook/Meta** (incl. social ingestion + data-deletion), **Twilio status callbacks + inbound SMS** (STOP/keyword via `LoyaltyKeywordHandler` + `ConsentService`), **WhatsApp inbound**. Signatures verified via `WebhookSecurityService`. Setup guides: `docs/GBP-Webhook-Setup-Guide.md`, `docs/WhatsApp-TechProvider-Setup-Guide.md`, `docs/meta-app-review*.md`.

---

## 8. Pillar story: CONFIRM / CONTRADICT / NOT-YET

| Pillar | Verdict | Evidence |
|---|---|---|
| **Loyalty** | **CONFIRMED, default-ON** | Full point ledger + tiers + referrals + challenges + reward catalog + QR + customer portal; `HasLoyaltyProgram=true` all plans. |
| **Reputation** | **CONFIRMED** | Reviews/responses, GBP+Yelp+FB ingest, AI replies, aspect/topic/insight services, competitor (Google Places), action feed/SLA, widgets, RepaxioScore. |
| **Marketing** | **CONFIRMED but GATED (rollout, not GA)** | Rich Social entities/services/providers (FB, IG, GBP posts, TikTok) + AI Composer/Reels/insights; **`IsMarketingEnabled` default false**. LinkedIn connect-only (no publish provider); YouTube enum-only (not built). |
| **Engagement** | **CONFIRMED** | Twilio US-SMS (10DLC), WhatsApp Meta WABA, Mailgun email, campaigns, consent/quiet-hours, conversational inbox (`SmsConversation`/`WhatsAppConversation`), CRM (`Customer`), MessageDispatcher quota engine. |

**Brand colors** (pink/amber/violet/emerald) are a frontend concern — not in backend; out of scope here.

---

## 9. ⚠️ Stale / misleading docs (do NOT trust these)
1. **`docs/IMPLEMENTATION_STATUS.md` (Last Updated Oct 2, 2025) — GROSSLY STALE.** Claims: "Free, Pro **$49**, Enterprise **$149**"; "AI Features **0%**"; "Email Service **0%**"; "Free(10)/Pro(500)/Enterprise(unlimited) SMS"; only ~11 controllers / 7 frontend pages; "10 entities." Reality: ~90 entities, ~60 controllers, OpenAI fully wired, Mailgun wired, new 4-tier pricing ($79–$399 / ₹2,999–₹14,999), unlimited AI replies. **Treat as historical only.**
2. **`docs/BILLING_SYSTEM.md` — partially stale.** Internally inconsistent: schema diagram says plans are "Free/Pro/Enterprise" while prose says "no free plan"; example transaction shows "Pro $29.99" (real Starter is $79). Company config says "Repaxio Inc." while `razorpay-architecture.md` says operator is **FoundHex Inc.** Architecture narrative (entities, Stripe/Razorpay split, SFTP invoice upload) is still accurate.
3. **`razorpay-architecture.md`** is current and authoritative (May–June 2026); prefer it over BILLING_SYSTEM for Razorpay specifics.

---

## 10. Things that look NOT-YET-BUILT / risk flags
- **Marketing pillar default-OFF** (`IsMarketingEnabled=false`) — GA gating, per-org manual enablement. (90%)
- **Review→Social "moat" default-OFF** (`Organization.ReviewToSocialEnabled=false`, `ReviewToSocialAutoSchedule=false`) — built but opt-in, human-in-loop by default. (90%)
- **LinkedIn publish** not wired (service exists, no `ISocialProvider`). **YouTube** enum-only. (70%)
- **India Razorpay plan IDs are empty strings** in seeder (`RazorpayPlanIdMonthly/Annual = ""`) — consistent with token-based renewals (no Razorpay plan object needed) but worth verifying nothing reads them. (70%)
- **6 review platforms in enum with no integration** (TripAdvisor/Zomato/Trustpilot/Amazon/Booking/OpenTable/Foursquare). (85%)
- **Yelp possibly deprecated** — its polling recurring job is removed in `Program.cs`. (60%)
- **India WhatsApp bundle seed data contradicts ADR** (§6.4). (85%)

---

## 11. Key file index (evidence anchors)
- Plans/prices: `src/ReviewHub.Infrastructure/Data/PricingPlanSeeder.cs`, `Entities/PricingPlan.cs`
- Bundles: `Data/MessageBundleSeeder.cs`, `Entities/MessageBundleSku.cs` / `MessageBundleGrant.cs`
- Quota engine: `Services/MessageDispatcher.cs`, `Entities/LocationUsagePeriod.cs`
- Billing orchestration: `Services/BillingService.cs`, `StripePaymentService.cs`, `RazorpayService.cs`, `BillingRenewalJob.cs`, `InvoiceService.cs`, `RazorpayInvoiceCollectionService.cs`
- AI: `Services/OpenAIService.cs`, `Services/IAIService.cs`
- Messaging: `Services/TwilioSmsService.cs`, `Services/WhatsAppBusinessService.cs`, `Entities/TwilioAccount.cs`, `Entities/WabaAccount.cs`
- Identity: `Services/Auth0Service.cs`
- Reviews/GBP: `Services/GoogleBusinessService.cs`
- DI + jobs: `src/ReviewHub.API/Program.cs`
- Webhooks: `src/ReviewHub.API/Controllers/WebhookController.cs`
- Governing docs: `docs/razorpay-architecture.md`, `docs/adr/0001-whatsapp-tech-provider-customer-pays-meta.md`, `docs/BILLING_SYSTEM.md`, `docs/TWILIO_SMS_INTEGRATION.md`
- Stale (caution): `docs/IMPLEMENTATION_STATUS.md`
