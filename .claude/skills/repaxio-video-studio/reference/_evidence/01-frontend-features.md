# Repaxio Frontend — Evidence-Based Feature Inventory

> Source of truth: `C:/myStuff/Review/Review-BE/client/src` (React + Vite + TypeScript).
> Method: read routing (`App.tsx`), nav (`Navigation.tsx`), context providers, every page under `pages/**`, and supporting components under `components/**`. Conclusions are derived from code/UI/routes — NOT from marketing copy. Confidence noted per section. Partial/stubbed features explicitly flagged with file+line evidence.

---

## 0. Top-line conclusions (read first)

1. **The "four pillars" framing is real in the UI, but the navigation does NOT present four equal pillars.** The sidebar (`components/Navigation.tsx`) groups nav into *Daily*, *Reputation*, *Growth* (3 collapsibles: Engagement, Loyalty, Marketing), *Insights*, *Admin*. **Reputation is the spine of the product** (Reviews, Feedback, Competitors, Action Feed, Analytics all sit at top level / Daily), while Loyalty, Engagement, and Marketing are collapsible "Growth" sections. Confidence: **95%**.
2. **Marketing is a gated Beta add-on, not a default pillar.** It only appears when an admin flips `IsMarketingEnabled` (`contexts/FeaturesContext.tsx`, `pages/settings/FeatureFlagsSettings.tsx`). Confidence: **98%**.
3. **The product is built around a US (SMS) vs India (WhatsApp) geo-split at nearly every layer** — channels, billing, settings, templates, insights all branch on country (`config/channelConfig.ts`). Confidence: **98%**.
4. **The vast majority of screens are fully BUILT against real APIs.** Mock data is almost entirely gated behind `VITE_DEMO_MODE`. The notable genuine stub is **team-member location access (randomly fabricated client-side)**. Confidence: **90%**.

---

## 1. Information Architecture & Navigation

**Evidence:** `client/src/App.tsx` (routing), `client/src/components/Navigation.tsx` (sidebar), `client/src/components/AppLayout.tsx`.

### Global chrome
- Fixed top bar: Repaxio logo (`/repaxio-logo.svg`), Org name + **Location Selector** (`components/LocationSelector.tsx`), Notifications bell with unread badge (polls `getUnreadNotificationCount` every 30s), User profile dropdown, dark/light theme toggle. (`Navigation.tsx:196-260`)
- Left sidebar (desktop) / slide-over (mobile), grouped with thin dividers.

### Sidebar groups (desktop) — `Navigation.tsx:121-147`
- **Daily:** Dashboard (`/dashboard`), Action Feed (`/action-feed`), Redeem (`/redeem`).
- **Reputation:** Reviews (`/reviews`), Feedback (`/feedback`), Competitors (`/competitors`).
- **Growth (collapsibles):**
  - **Engagement** (orange, `Zap`): Customers, Inbox, Campaigns, Channels, + Templates & Insights (only when a messaging channel is available). (`Navigation.tsx:62-75`)
  - **Loyalty** (pink, `Heart`): Program & Setup (`/loyalty`), Rewards (`/rewards`), Referrals (`/referrals`). (`Navigation.tsx:81-85`)
  - **Marketing** (emerald→cyan, `Megaphone`): Social (`/marketing`), Widgets (`/marketing/widgets`) — **rendered only if `features.marketing`**. (`Navigation.tsx:144-147,379`)
- **Insights:** Analytics (`/analytics`).
- **Admin:** Locations (`/locations`), Integrations (`/integrations`).
- **Settings** pinned to the bottom.

> **Pillar color note vs. brief:** brief says Loyalty=pink, Reputation=amber, Marketing=violet, Engagement=emerald. The *nav* uses Engagement=orange, Loyalty=pink, Marketing=emerald/cyan. The *Dashboard Pulse* uses Reputation=indigo, Loyalty=amber, Engagement=teal (`Dashboard.tsx:416-430`). The brand colors are **not applied consistently** across surfaces. Confidence: **85%**.

### Route map (from `App.tsx`)
- **Public (no auth):** `/feedback/:shortCode`, `/bio/:slug`, `/data-deletion`, `/r/:shortCode`→feedback, `/refer/:code`, `/join/:locationShortCode`, `/campaign/:trackingCode` (+legacy offer/review redirects), `/campaign/not-found`, `/c/:slug` (customer portal), `/login`, `/signup`, `/signup/enterprise`, `/signup/complete`, `/accept-invitation`.
- **Auth, pre-onboarding:** `/verify-email`, `/onboarding` (+legacy redirects).
- **Protected app** (wrapped by `ProtectedRoute` → `OnboardingGuard` → `LocationProvider` → `FeaturesProvider` → `CommandPaletteProvider`, `App.tsx:105-121`): dashboard, reviews, action-feed, integrations, analytics, competitors, marketing/*, settings/*, notifications, locations, locations/:id, feedback, rewards, referrals, loyalty, redeem, customer-engagement/* .
- **Lazy-loaded** heavy pages via `React.lazy` for code-splitting (`App.tsx:33-77`).
- **Backward-compat redirects** are pervasive (old campaign routes, `/ai-insights`→`/analytics?tab=insights`, `/location-comparison`→`/analytics?tab=locations`, `/campaign-analytics`→`/customer-engagement/campaigns?tab=analytics`, standalone sms/whatsapp pages → unified inbox). Signals heavy IA churn/consolidation. Confidence: **95%**.

### Providers / global state (`App.tsx:148-156`)
ThemeProvider, TimezoneProvider, ToastProvider, AuthProvider (Auth0-backed), UpgradeProvider, QuotaProvider (+ global `QuotaExceededModal`), LocationProvider, FeaturesProvider, CommandPaletteProvider. A global `UpgradeModal` and `QuotaExceededModal` confirm a freemium/metered model wired throughout.

---

## 2. Onboarding

**Evidence:** `pages/onboarding/OnboardingWizard.tsx`, `components/OnboardingGuard.tsx`, `components/OnboardingChecklist.tsx`, `components/ConnectionWizard.tsx`.

### Wizard (`/onboarding`) — 3 steps + welcome + done
Steps: **welcome → location → connect → done** (`OnboardingWizard.tsx:23,80-94`).
- **Welcome:** "Let's get your reviews flowing into one dashboard… ~2 minutes." Three promises: Add location / Connect reviews / Start managing. Framing is **reputation-first**, NOT four-pillar. (`OnboardingWizard.tsx:485-552`)
- **Location:** full address form with **Google Places autocomplete** (`components/address/AddressAutocomplete.tsx`), country selector (US/IN/GB/CA/AU, `OnboardingWizard.tsx:38-44`), country-aware ZIP/PIN + state/province labels & validation. Plus an **optional "Tell us about your business" AI brand-voice capture**: business description → `Organization.Description`; persona dropdown (Professional/Warm/Casual/Playful/Empathetic/Bold) → seeds `BrandVoiceProfile.Persona`. Best-effort, never blocks. (`OnboardingWizard.tsx:771-820,324-356`)
- **Connect:** OAuth platform cards for **Google Business Profile, Facebook, Yelp** (`OnboardingWizard.tsx:903-931`). On OAuth return, opens `ConnectionWizard` modal to map platform locations. WhatsApp is explicitly NOT auto-discovered here (separate door). (`:399-409`)
- **Done:** confetti, summary of what was set up, "Go to My Dashboard."
- Resumes from server `getOnboardingStatus` (hasLocations/hasIntegrations) and OAuth callback params. (`:288-314`)

### Persistent onboarding checklist (on Dashboard) — `components/OnboardingChecklist.tsx`
Server-driven setup progress (`getSetupProgress`). Tasks grouped by pillar **Reviews → Engagement → Loyalty → Team** (`OnboardingChecklist.tsx:137-151`):
- Reviews: connect_platform, map_locations, upload_logo, reply_review (with not-applicable fallback "Get your first review"), setup_ai_auto_reply, generate_qr.
- Engagement: setup_messaging_channel (SMS US / WhatsApp India), import_customers.
- Loyalty: configure_loyalty, enable_loyalty_locations, configure_referrals, send_first_promo.
- Team: invite_team.
Dismissible per-item + whole-checklist (localStorage, 7-day re-show), celebration state on completion, Owner/Admin-only. **BUILT.** Confidence: **95%**.

---

## 3. Pillar — REPUTATION (the core)

### 3.1 Reviews (`/reviews`) — `pages/Reviews.tsx`
- Unified review feed across platforms with `ReviewCard`, `ReviewFilters`, `ReviewQuickStats`. Filtering (sentiment/platform/unresponded/negative via query params), pagination, AI-suggested responses, reply posting, flagging, read/unread, auto-reply indicators. Review shape includes `aiSuggestedResponse`, `sentiment`, `sentimentScore`, `isAutoReplied`. (`Reviews.tsx:132-218` mock schema)
- **PARTIAL flag:** mock reviews only when `import.meta.env.VITE_DEMO_MODE === 'true'` AND server returns none (`Reviews.tsx:129-225`). Production path uses real API. So **BUILT for production; demo-mode fallback only.**

### 3.2 Action Feed (`/action-feed`) — `pages/ActionFeed.tsx`, `components/ActionFeed/*`
A reputation **work queue**: `ActionCard`, `ActionDetailModal`, `ActionFeedFilters`, `ActionFeedStats`, plus workflow modals **AssignModal, DismissModal, EscalateModal**. Items carry `priorityScore`, `slaDueAt`, `isOverdue`, `assignedToName`, `status` (Pending…). Dismiss reasons include "Spam / fake review". Surfaced on Dashboard "Today's Focus" with high-priority/overdue/completed-today counts. **BUILT** (full assign/dismiss/escalate/SLA workflow). Confidence: **90%**.

### 3.3 Feedback / Smart Routing (`/feedback`) — `pages/Feedback.tsx` + `components/location/SmartRoutingConfig.tsx`
- Tabs: **Overview, All Feedback, Analytics** (`Feedback.tsx:38`). Tracks private feedback: rating, `internalFeedback`, `wasRedirectedToGoogle`, `googleRedirects`, `pendingRewards`, positive rate. (`Feedback.tsx:40-60`)
- **Smart Routing** is the review-gating mechanism: a per-location toggle + **positive-rating threshold (3/4/5 stars, 4 recommended)**. Customers at/above threshold are routed to public Google review; below threshold are intercepted into private feedback. (`SmartRoutingConfig.tsx:24,55-93`) This is the classic "review gating" pattern. **BUILT.** Confidence: **92%**.

### 3.4 Competitors (`/competitors`) — `pages/Competitors.tsx`, `components/competitors/*`
Components: `CompetitiveHealthBanner`, `CompetitorLeaderboard`, `RadarComparison`, `GapAnalysis`, `ThemeGapAnalysis`, `CompetitorProfile`, `AddCompetitorPanel`. Shows composite score, rank-in-market, industry average, performance-vs-industry, per-competitor rating/review counts, AI brief text, manual re-sync. Add competitors by platform/business ID. **BUILT.** Confidence: **88%**.

### 3.5 Analytics (`/analytics`) — `pages/Analytics.tsx`, `components/analytics/*`
- 5 tabs: **Overview, Sentiment & Topics, Platforms & Response, Locations, AI Insights** (`Analytics.tsx:59-65`).
- View-mode toggle (single location / all locations), date-range picker, **export to CSV / PDF / Excel** (real `exportOrgReport`/`exportLocationReport` blob download, `Analytics.tsx:283-353`).
- Rich analytics components present: `RepaxioScoreCard`, `NetSentimentGauge`, `ReviewVelocity`, `SentimentTab`, `PlatformsTab`, `LocationsTab`, `InsightsTab`, `GrowthOpportunities`, `ActionQueue`, `DailyPulse`, `WeeklyDigest`.
- **PARTIAL flag:** mock analytics dataset only in demo mode (`Analytics.tsx:245-268`). Production uses real endpoints. **BUILT for production.**

### 3.6 AI Responses settings (`/settings/ai`) — `pages/settings/AISettings.tsx`
Config object: `enableAutoReply`, `autoReplyToPositiveReviews`, `autoReplyToNeutralReviews`, `autoReplyToQuestions`, `enableAISuggestions`, `enableSentimentAnalysis`, `enableCompetitorAnalysis`, `enableInsightsGeneration`, `responseTone`, `responseLength` (`AISettings.tsx:5-16`). Plus **Brand Voice** editor: persona, dos/donts/forbiddenWords chip lists, emojiPolicy, signOff, samplePhrases (`AISettings.tsx:18-36`). **BUILT.** Confidence: **90%**.

---

## 4. Pillar — LOYALTY

### 4.1 Loyalty Program hub (`/loyalty`) — `pages/LoyaltyProgram.tsx`
Tabs: **Overview, Reward Catalog, Tiers, Run a Promo, Insights, Settings** (`LoyaltyProgram.tsx:281-289`).
- **Configurable point currency name** (points/stars/coins/beans/punches/drops/smiles/rewards + custom, `:17-26`).
- **Reward catalog** with reward types: free_item, free_service, discount_percent, discount_fixed, bogo, custom (`:72-79`); usage contexts: loyalty_redemption, referral_friend, referral_referrer, feedback_reward, welcome, anniversary, winback (`:82-89`).
- **Tiers** (points-based).
- **Run a Promo** templates: invite_customers, win_back, slow_day_boost, anniversary, custom (`:833-873`) — one-shot SMS/WhatsApp blasts to enrolled customers (channel-aware via `getAvailableChannels`).
- Industry templates were intentionally removed (`:13-14`). **BUILT.** Confidence: **88%**.

### 4.2 Rewards (`/rewards`) — `pages/Rewards.tsx`
Reward-code analytics & management. **PARTIAL flag:** two actions are stubbed toasts — "Reminder flow for N customers — coming soon" and "Open activity for {name} — coming soon" (`Rewards.tsx:654,657`). Core listing is built; these two follow-up actions are placeholders.

### 4.3 Referrals (`/referrals`) — `pages/Referrals.tsx`
Referral program tracking. **PARTIAL flag:** "Thank-you flow — coming soon" and "Pending-rewards reminder — coming soon" toasts (`Referrals.tsx:776-778`). Core tracking built; two engagement actions stubbed.

### 4.4 Redeem (`/redeem`) — `pages/RedeemPage.tsx`
Top-level **staff counter redemption** flow (enter/scan reward code → redeem). Rendered without AppLayout chrome for fast counter use. **BUILT** (route + page present). Confidence: **75%** (didn't deep-read).

### 4.5 Loyalty location surfaces — `components/location/LoyaltyPageCard.tsx`, `ReferralPageCard.tsx`, `components/loyalty/CustomerLoyaltyPanel.tsx`, `components/insights/useReferralInsights.ts`/`useRewardInsights.ts`, `Leaderboard.tsx`
Per-location loyalty/referral public-page cards + QR; customer loyalty panel; referral/reward insight hooks and leaderboard. **BUILT.**

---

## 5. Pillar — MARKETING (gated Beta add-on)

**Gate:** `MarketingLayout` redirects to `/settings/features` unless `features.marketing` is on (`pages/marketing/MarketingLayout.tsx:52-55`). Enabled per-org by admin toggle (`FeatureFlagsSettings.tsx:33-46`), labeled **Beta**.

### Marketing tab bar (`MarketingLayout.tsx:61-71`)
Home, **Calendar (default landing)**, Inbox (unread badge), Analytics, Posts, Library, Channels, Categories, Link in bio + Settings gear + header actions "Bulk" and "New post."

### 5.1 Composer (`/marketing/compose`) — `pages/marketing/MarketingComposer.tsx`
- **Content formats: Feed / Reel / Story / Short** (`:67-68`) with platform routing — Reel→Facebook/Instagram/TikTok, Story→Facebook/Instagram (`:86-87`).
- Media upload (image/video, drag-reorder, `:471,546`), media-required enforcement for non-Feed kinds (Meta rejects text-only Stories/Reels, `:764-784`).
- AI assist: `AISuggestionPanel`, `CaptionScoreBadge`, `HashtagRecommender`, `PerformancePredictionBar` (with honest "Uncertain"/"Not enough history" states, `:911`), `Beta` badge (`:738`). **BUILT.** Confidence: **85%**.

### 5.2 Calendar (`/marketing` & `/marketing/calendar`) — `MarketingCalendar.tsx`
Proactive scheduling calendar (default landing). **BUILT.**

### 5.3 Inbox (`/marketing/inbox`) — `MarketingInbox.tsx`
Unified **social** inbox for comments/mentions on connected Facebook Pages (per FeatureFlags description). Unread count polled (`MarketingLayout.tsx:30-42`). **BUILT.**

### 5.4 Posts / Post Detail (`/marketing/posts`, `/posts/:id`) — `MarketingPosts.tsx`, `MarketingPostDetail.tsx`
Post list + per-post insight panel (`components/marketing/PostInsightPanel.tsx`). **BUILT.**

### 5.5 Analytics (`/marketing/analytics`) — `MarketingAnalytics.tsx`
Trends, leaderboards, sentiment. **BUILT.**

### 5.6 Media Library (`/marketing/library`) — `MarketingMediaLibrary.tsx`. **BUILT.**

### 5.7 Channels (`/marketing/channels`) — `MarketingChannels.tsx`
- Connect buttons for **Facebook, Instagram (direct, no FB page needed), TikTok, LinkedIn** (`:763-798`).
- **"Soon" tiles: Google Business posting, YouTube** (`:799-814`).
- Channel→location assignment (single-location or brand-level), discover-then-assign banner, **bulk CSV mapping** for 50–500 channels (download template / upload, `:835-859`). **BUILT** (assignment + bulk). Confidence: **85%**.

### 5.8 Categories (`/marketing/categories`) — content categories. **BUILT.**
### 5.9 Bulk Schedule (`/marketing/bulk`) — `MarketingBulkSchedule.tsx`. **BUILT.**
### 5.10 Link-in-Bio (`/marketing/link-in-bio`) + public `BioPage` (`/bio/:slug`) — `MarketingLinkInBio.tsx`, `BioPage.tsx`. Builder + public render. **BUILT.**
### 5.11 Widgets (`/marketing/widgets`, `/widgets/:id`) — `MarketingWidgets.tsx`, `MarketingWidgetEditor.tsx`. Website-embed widgets (review widgets), separate surface from social (rendered outside MarketingLayout). **BUILT.**
### 5.12 Marketing Settings (`/marketing/settings`) — `MarketingSettings.tsx`. **BUILT.**

> **CONTRADICTION (surprise):** FeatureFlags + Marketing Dashboard copy say *"Instagram, TikTok, and LinkedIn coming soon"* (`FeatureFlagsSettings.tsx:95`, `MarketingDashboard.tsx:82`), yet **MarketingChannels.tsx has live connect buttons for all of Facebook/Instagram/TikTok/LinkedIn** (`:763-798`). The copy lags the code, OR the connect handlers are not fully wired. Worth verifying with backend. Confidence in contradiction existing: **90%**.

---

## 6. Pillar — ENGAGEMENT (Customer Engagement / CRM-replacement)

**Evidence:** `pages/CustomerEngagement/*`, `pages/Campaigns.tsx`, `components/messaging/*`, `config/channelConfig.ts`.

**Geo-split core:** `getAvailableChannels(country)` → US: `['sms','email']`; India: `['whatsapp','email']`; unknown: `['email']` (`channelConfig.ts:17-26`). SMS is US-only (Twilio A2P/10DLC); WhatsApp is India-only (Meta WABA). This branches nav, templates, settings, billing.

### 6.1 Customers (`/customer-engagement/customers`) — `Customers.tsx`
Contact list / CRM, with `CustomerImportModal` (CSV import). **BUILT.**

### 6.2 Customer 360 (`/customer-engagement/customers/:id`) — `Customer360.tsx`
Single-customer CRM profile (loyalty panel, history). **BUILT.**

### 6.3 Unified Inbox (`/customer-engagement/inbox`) — `CustomerInbox.tsx`
**Merged SMS + WhatsApp conversation inbox** (`:22-41`): channel badge, unread, response-window tracking (`windowExpiresAt`, `isWithinResponseWindow` — the WhatsApp 24h window), per-location, ad-hoc compose via `NewMessageCompose`. Standalone SMS/WhatsApp pages were consolidated here (App.tsx redirects). **BUILT.** Confidence: **88%**.

### 6.4 Campaigns (`/customer-engagement/campaigns`) — `Campaigns.tsx`
- Two views in one page: **Campaigns** + **Analytics** (`?tab=analytics`, `:259-262`); `/campaign-analytics` redirects here.
- Multi-channel: **email / sms / whatsapp** with WhatsApp APPROVED-template enforcement (`:582`), email rich/code editor, recipient management, statuses (draft/scheduled/sent/active/sending/completed/paused/cancelled/failed), scheduling.
- **AI campaign generator** via `AICampaignModal` (`components/campaigns/AICampaignModal.tsx`) — labeled **Beta** (`:4103`).
- **Quota integration:** `QuotaCard`, `QuotaBadge`, `QuotaWarningBanner`, `useLocationUsage` (`:42-45`). **BUILT.** Confidence: **85%**.
- **PARTIAL flag:** Campaign Analytics has one demo-only fake insight (VIP segment) gated by `IS_DEMO_MODE` (`CampaignAnalytics.tsx:484-492`); the rest computes from real data.

### 6.5 Channels (`/customer-engagement/channels`) — `Channels.tsx`
Region-aware channel setup cards (SMS registration for US, WhatsApp Embedded Signup for India). **BUILT.**

### 6.6 Templates (`/customer-engagement/templates`) — `TemplatesDispatch` → `Templates.tsx` (WhatsApp, India) or `SmsTemplates.tsx` (US)
Channel-aware template library; falls back to Channels if no channel. (`App.tsx:126-135`) **BUILT.**

### 6.7 Messaging Insights (`/customer-engagement/insights`) — `MessagingInsights.tsx`
Geo-aware (SMS for US, WhatsApp for India). Only shown when a messaging channel exists. **BUILT.**

### 6.8 Email (`/customer-engagement/email`) — `Email.tsx`. Email channel surface. **BUILT.**

### 6.9 Messaging quota/bundle system — `components/messaging/*`
`QuotaCard`, `QuotaBadge`, `QuotaExceededModal`, `QuotaWarningBanner`, `BundlePurchaseModal`, `BundleSkuCard`, `OrgUsageTable`, `PaymentMethodMissingState`, `DashboardMessagingKpi`, `WhatsAppTemplatePreview`, `NewMessageCompose`. Full US SMS metering + paid top-up bundles. `pages/BundlePurchaseVerify.tsx` confirms a bundle-purchase payment-verify flow. **BUILT** for US; India WhatsApp is explicitly **unmetered** (billed by Meta directly). Confidence: **88%**.

---

## 7. Cross-cutting surfaces

### 7.1 Dashboard (`/dashboard`) — `pages/Dashboard.tsx`
- **Onboarding checklist** at top.
- Single-location vs all-locations view toggle + scope banner (`:463-521`).
- **"Today's Focus"** widget: Action Feed stats + recent items + **synthesized cross-pillar heads-up** items (low rating, messaging cap reached/near, loyalty point liability) (`:283-345`).
- **"Pulse"** — three pillar KPI rows: **Reputation** (Rating, Reviews, Response Rate), **Loyalty** (Active members, Redemption Rate, ARPU lift; collapses to setup CTA if unconfigured), **Engagement** (New customers, Feedback→Google, Messaging KPI) (`:694-819`).
- **Trends** (lazy Recharts, per-pillar tabs) + **Location comparison chart** (org-view, ≥2 locations) (`:823-845`). **BUILT.** Confidence: **90%**.

### 7.2 Multi-location — `pages/Locations.tsx`, `pages/LocationDetail.tsx`, `components/LocationModal.tsx`, `components/LocationSelector.tsx`, `contexts/LocationContext.tsx`, `pages/LocationComparison.tsx` (now redirect)
- Org has many locations; global Location Selector switches scope; most pages support single-location vs org-wide view.
- **LocationDetail** is a per-location hub embedding: **QRCodeDesigner** (QR feedback posters), **ReviewURLManager** (per-platform review URLs), **SmartRoutingConfig** (gating threshold), **FeedbackPageCustomizer** (+ `FeedbackPagePreview`), **LoyaltyPageCard**, **ReferralPageCard**, logo upload + crop. (`LocationDetail.tsx:29-41`)
- `MULTI_LOCATION_*` docs confirm this is a first-class concern. **BUILT.** Confidence: **88%**.

### 7.3 Integrations (`/integrations`) — `pages/Integrations.tsx`
- Platform **catalog is a hardcoded list** (`mockPlatforms`, `:1396-1490`) — but it is the *real supported-platform catalog*, not fake data; live connections load from `getOrganizationConnections`.
- Connectable: **Google Business Profile** (OAuth, reviews), **Yelp** (API-key, "Search & Connect"), **Facebook Reviews** (OAuth — reviews-pillar door, separate from Marketing FB door), **WhatsApp Business** (Embedded Signup, India-gated via `isChannelAvailable('whatsapp')`).
- **Coming Soon: TripAdvisor, Zomato** (`isComingSoon:true`, `:1462-1485` → "Coming Soon" pill `:1197-1201`).
- Connection→location mapping wizard (`ConnectionWizard`), remap/unmap confirms, sync, SMS registration status, WhatsApp number assignment. **BUILT** (with 2 coming-soon platforms). Confidence: **85%**.

### 7.4 Billing (`/settings/billing`) — `pages/settings/BillingSettings.tsx`
- Tabs: **Overview, Plans, Usage & Bundles, History** (`:372-382`).
- **Plans:** monthly/annual toggle ("Save ~17%"), per-region pricing (`getPricingPlans(countryCode)`), upgrade/downgrade with **proration preview modal** (`previewPlanChange` → `upgradePlan`/`scheduleDowngrade`), "Recommended" upsell always points to a higher tier, Enterprise = "Contact Sales" → `/enterprise-inquiry`. Feature lists adapt US (metered SMS) vs India (unmetered WhatsApp). (`:597-812`)
- **Usage & Bundles:** US shows `OrgUsageTable` (metered + top-ups); India shows "WhatsApp unlimited — billed by Meta directly." (`:464-482`)
- **History:** transactions table, invoice PDF download/generate, pagination. (`:485-595`)
- **Gateway split:** Stripe (US) vs Razorpay (India) resolved from billing country (`:232-249`); `components/RazorpayCheckout.tsx` present.
- **PARTIAL flag (notable):** **Free→Paid self-serve upgrade is NOT wired up.** On `NO_PAYMENT_METHOD`, the UI tells Free users *"Setting up a paid plan from here isn't wired up yet — for now, please contact support to upgrade."* (`:166-171`). So plan *changes* between paid tiers work, but the **initial paid conversion is a stub** in the UI. Confidence: **90%**.

### 7.5 Settings (`/settings/*`) — `pages/Settings.tsx` + `pages/settings/*`
Grouped nav:
- **Account:** Profile, Notifications, AI Responses, Reports, Security.
- **Admin (owner/admin only):** Organization, Team & Roles, Action Feed, **SMS** (US-SMS-only), **Messaging Usage** (US-SMS-only), Plan & Billing, **Modules & Beta** (feature flags). (`Settings.tsx:66-89`)
- SMS settings + Messaging Usage are region-gated (`smsAvailable`). `pages/settings/SmsSettings.tsx` + `components/TwilioRegistrationWizard.tsx` = Twilio A2P/10DLC registration. **BUILT.**

### 7.6 Notifications (`/notifications`) — `pages/Notifications.tsx`. Notification center + bell badge polling. **BUILT.**

### 7.7 Team & Roles (`/settings/team`) — `pages/settings/TeamSettings.tsx`, `components/TeamManagement.tsx`
Roles (Owner/Admin/Member), invite flow (`pages/AcceptInvitation.tsx`), active members + pending invitations tabs.
- **GENUINE STUB (most important partial):** per-member **location access is fabricated client-side with `Math.random()`** — *"Mock location access - randomly assign 1-3 locations"* (`TeamSettings.tsx:438-442`, `TeamManagement.tsx:426-430`, and same for invitations `:349-353`). The location-access UI shown next to each team member is **not real data**. Confidence: **95%**.

---

## 8. Customer-facing public surfaces (no staff chrome)

| Route | File | What it does | State |
|---|---|---|---|
| `/feedback/:shortCode` (+ `/r/:shortCode`) | `PublicFeedbackPage.tsx` | Public QR/landing feedback form; smart-routes happy customers to Google, intercepts unhappy. | BUILT |
| `/c/:slug` | `customer/CustomerPortal.tsx` | **Customer loyalty portal** — email/phone **OTP login**, session token per-org, view points/rewards/transactions, QR redemption codes, referral sharing, merchant branding (logo/primaryColor), "Powered by Repaxio". | BUILT |
| `/join/:locationShortCode` | `JoinRewardsPage.tsx` | Public rewards-program enrollment. | BUILT |
| `/refer/:code` | `ReferralLandingPage.tsx` | Referral invite landing → reward both sides. | BUILT |
| `/campaign/:trackingCode` | `CampaignPage.tsx` (+ `CampaignNotFound.tsx`) | Unified campaign offer/review landing (legacy offer/review routes redirect here). | BUILT |
| `/bio/:slug` | `BioPage.tsx` | Public link-in-bio page. | BUILT |
| `/redeem` | `RedeemPage.tsx` | Staff-side counter redemption (authed, no chrome). | BUILT |
| `/data-deletion` | `DataDeletionStatus.tsx` | Meta-required data-deletion status callback page. | BUILT |
| `/signup/enterprise` | `EnterpriseInquiry.tsx` | Enterprise/sales-led inquiry form. | BUILT |

Confidence on this table: **85%** (routes + files confirmed; portal deep-read).

---

## 9. Feature flags, gating & empty states

- **Operational flag:** `features.marketing` (`IsMarketingEnabled`) — the only operational flag today; gates the entire Marketing pillar (nav + layout + integrations Instagram/TikTok/LinkedIn). Default OFF. (`FeaturesContext.tsx`, `FeatureFlagsSettings.tsx`)
- **Billing-driven flags:** PricingPlan `Has*` (hasApiAccess, hasDedicatedManager, hasCustomIntegrations) drive Enterprise-only plan features (`BillingSettings.tsx:751-768`).
- **Region gating:** SMS settings/usage, WhatsApp connect tile, templates, insights all gate on country.
- **Role gating:** admin-only settings, Owner/Admin-only onboarding checklist, backend-authoritative WhatsApp manage gate.
- **Quota gating:** global `QuotaExceededModal`, warning banners, `PaymentMethodMissingState`, "buy bundle" CTAs (US only).
- **Empty/setup-CTA states:** Dashboard pillar sections collapse to "Set up loyalty"/dashed-border CTAs when unconfigured; billing "No pricing plans for your region"; history "No billing history yet."
- **"Coming Soon" / "Soon":** TripAdvisor, Zomato (Integrations); Google Business posting, YouTube (Marketing Channels); copy says Instagram/TikTok/LinkedIn "coming soon" (contradicts live buttons — §5).

---

## 10. BUILT vs PARTIAL/STUBBED — explicit ledger

### Fully BUILT (real APIs, complete UI)
Dashboard, Onboarding wizard + checklist, Reviews, Action Feed (assign/dismiss/escalate/SLA), Feedback + Smart Routing, Competitors, Analytics (+CSV/PDF/Excel export), AI Responses + Brand Voice, Loyalty Program (catalog/tiers/promos/insights), Customer Portal (OTP), Locations/LocationDetail config (QR/ReviewURL/SmartRouting/FeedbackPage customizer), Integrations (Google/Yelp/Facebook-reviews/WhatsApp), Billing plan-change (paid↔paid) + invoices + bundles (US), Settings suite, Team invite/roles, Customer Engagement (Customers/360/Inbox/Campaigns/Channels/Templates/Insights/Email), Marketing Composer (Feed/Reel/Story/Short)/Calendar/Inbox/Posts/Analytics/Library/Channels/Categories/Bulk/Link-in-bio/Widgets, all public landing pages.

### PARTIAL / STUBBED (evidence)
| Feature | Evidence | Nature |
|---|---|---|
| **Team-member location access** | `TeamSettings.tsx:438-442`, `TeamManagement.tsx:426-430,349-353` | **Hard stub** — `Math.random()` fabricates which locations each member can access. Not real. |
| **Free→Paid self-serve upgrade** | `BillingSettings.tsx:166-171` | UI admits "isn't wired up yet — contact support." Only paid↔paid changes work self-serve. |
| **Rewards follow-up actions** | `Rewards.tsx:654,657` | "Reminder flow… coming soon", "Open activity… coming soon" toasts. |
| **Referrals follow-up actions** | `Referrals.tsx:776-778` | "Thank-you flow… coming soon", "Pending-rewards reminder… coming soon" toasts. |
| **Marketing IG/TikTok/LinkedIn** | `FeatureFlagsSettings.tsx:95`, `MarketingDashboard.tsx:82` vs `MarketingChannels.tsx:763-798` | Copy says "coming soon" but connect buttons exist — status ambiguous. |
| **Integrations: TripAdvisor, Zomato** | `Integrations.tsx:1462-1485` | `isComingSoon:true` → "Coming Soon" pill, not connectable. |
| **Marketing Channels: Google Business posting, YouTube** | `MarketingChannels.tsx:799-814` | "Soon" tiles, no connect path. |
| **Demo-mode mock data** | `Reviews.tsx:129-225`, `Analytics.tsx:245-268`, `CampaignAnalytics.tsx:484-492` | Only under `VITE_DEMO_MODE`; production uses real APIs. Not a production stub. |

---

## 11. Surprises / things that challenge the assumed story

1. **Not a symmetric four-pillar product.** Reputation dominates the IA and the *entire onboarding narrative* ("get your reviews flowing"). Loyalty/Engagement/Marketing are secondary "Growth" collapsibles; Marketing is an off-by-default Beta. The "AI-Native Customer Growth Platform with four pillars" is more aspiration than the navigation reflects. Confidence: **85%**.
2. **Engagement is branded "Engagement" but is functionally a CRM + multi-channel messaging suite** (Customers, Customer 360, unified SMS/WhatsApp inbox, campaigns, quotas). The brief's "CRM-replacement" claim is well-supported by code.
3. **Brand colors are inconsistent** across nav vs dashboard vs brief (§1 note) — there isn't one enforced pillar palette.
4. **Heavy IA consolidation/churn** — many legacy routes redirect to new unified surfaces (campaign routes, sms/whatsapp→inbox, ai-insights→analytics). The product has been refactored repeatedly toward fewer, unified surfaces.
5. **The US/India split is deeper than "two billing providers"** — it forks channels, settings, templates, insights, quota model, and even plan feature copy. India WhatsApp is explicitly **unmetered/no-markup**, a fundamentally different monetization than US metered SMS+bundles.
6. **Team location-access is the one place the UI actively fabricates data with `Math.random()`** — a real gap a founder may not realize is shipping.
7. **Facebook appears as TWO separate connect doors** (Reviews-pillar on Integrations vs Marketing-pillar on Marketing→Channels) with different OAuth scopes — an intentional but easy-to-miss architectural decision.

---

### Coverage / confidence caveats
- Deep-read: App routing, Navigation, Onboarding, Dashboard, Billing, Integrations (catalog), Feature flags, Marketing layout/composer/channels/dashboard, Loyalty hub, Analytics, Feedback/Smart Routing, Team mock, Customer Portal, Channel config.
- Lighter-read (structure + grep only, ~75% confidence): RedeemPage internals, MarketingCalendar/Inbox/Analytics/Widgets/LinkInBio internals, Email.tsx, Customer360 internals, Notifications internals, Security/Report/Org/Profile settings internals.
- I did not run the app; "BUILT" means the UI is implemented against real API calls in code, not that every endpoint is verified working.
