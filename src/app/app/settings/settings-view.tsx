"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Sparkles, Loader2, CheckCircle2, Gift } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { IntegrationConnector } from "@/components/app/integration-connector";
import { SlackDigestSchedule } from "@/components/app/slack-digest-schedule";
import { TeamManager } from "@/components/app/team-manager";
import { ApiKeysManager } from "@/components/app/api-keys-manager";
import { ConnectedApps } from "@/components/app/connected-apps";
import { ConnectDataPanel } from "@/components/app/connect-data-panel";
import { parseAudience } from "@/lib/sales-motion";
import type { DealIntelligenceProps } from "@/components/app/deal-intelligence";
import { ConnectPanel, type ConnectFirstLook, type ConnectLedgerRow } from "@/components/app/connect-panel";
import { WinLossEmailAddress } from "@/components/app/win-loss-email-address";
import { ReferralCodeManager } from "@/components/app/referral-code-manager";
import { CompetitorManager } from "@/components/app/competitor-manager";
import { SuggestedCompetitorsPanel } from "@/components/app/suggested-competitors-panel";
import { ThemeToggle } from "@/components/app/theme-toggle";
import { ReplayTourButton } from "@/components/app/product-tour";
import type { MomentumResult } from "@/lib/momentum";
import { BillingPeriodToggle, type BillingPeriod } from "@/components/marketing/billing-period-toggle";
import { TIERS } from "@/lib/tiers";
import { ANNUAL_DISCOUNT_PERCENT, annualPriceUsd } from "@/lib/pricing";
import { trackEvent } from "@/lib/analytics";
import { CRM_ALLOWED, CALL_INTEL_ALLOWED, INTERCOM_ALLOWED, API_ACCESS_ALLOWED, canUseMcp, effectiveTier } from "@/lib/tier-limits";
import { AlertTriangle } from "lucide-react";
import Link from "next/link";
import { TIER_BADGE } from "@/lib/tier-style";
import { disconnectIntegrationAction } from "./actions";
import { EmbeddedCheckoutModal } from "@/components/app/embedded-checkout-modal";
import { PurchaseTracker } from "@/components/app/purchase-tracker";
import type { Database } from "@/lib/supabase/types";

type Account = Pick<
  Database["public"]["Tables"]["accounts"]["Row"],
  | "id"
  | "sells_to"
  | "tier"
  | "status"
  | "subscription_status"
  | "contact_email"
  | "demo_mode"
  | "referral_code"
  | "slack_digest_day"
  | "slack_digest_hour"
  | "stripe_customer_id"
  | "stripe_subscription_id"
  | "timezone"
>;
type Competitor = Pick<
  Database["public"]["Tables"]["competitors"]["Row"],
  "id" | "name" | "domain" | "category" | "github_repo" | "created_at"
>;
type Suggestion = Pick<Database["public"]["Tables"]["suggested_competitors"]["Row"], "id" | "name" | "category" | "reasoning">;
type Integration = Pick<Database["public"]["Tables"]["integrations"]["Row"], "provider" | "connected">;
type Signal = Pick<
  Database["public"]["Tables"]["signals"]["Row"],
  "id" | "competitor_id" | "scored" | "relevance_level" | "relevance_reasoning" | "title"
>;
type ApiKey = Pick<
  Database["public"]["Tables"]["api_keys"]["Row"],
  "id" | "name" | "key_prefix" | "last_used_at" | "created_at"
>;
type Referral = Pick<Database["public"]["Tables"]["referrals"]["Row"], "id" | "referred_at" | "qualified_at">;

// Tabs that exist for each kind of account. A link to a tab the account does not have (for example the
// dashboard plans' ?tab=plan, opened by a Connect account) falls back to the default tab instead of
// selecting nothing and leaving an empty panel.
const CONNECT_TABS = ["connect", "manage", "data", "competitors", "team", "developer", "appearance"] as const;
const DASHBOARD_TABS = ["competitors", "integrations", "team", "plan", "referrals", "digest", "developer", "appearance"] as const;
const KNOWN_TABS = ["connect", "manage", "data", "competitors", "integrations", "team", "plan", "referrals", "digest", "developer", "appearance"] as const;

export function SettingsView({
  account,
  competitors,
  suggestions,
  momentum,
  integrations,
  recentSignals,
  apiKeys,
  referrals,
  currentUserId,
  connect,
  winLossInbox,
  dealIntel,
}: {
  account: Account;
  competitors: Competitor[];
  suggestions: Suggestion[];
  momentum: Record<string, MomentumResult>;
  integrations: Integration[];
  recentSignals: Signal[];
  apiKeys: ApiKey[];
  referrals: Referral[];
  currentUserId: string;
  winLossInbox: string;
  // Connect only: deal history, findings and notes for the Data tab.
  dealIntel?: DealIntelligenceProps;
  // Present only for Ripplewatch Connect accounts (see the Connect tab).
  connect: {
    balanceUsd: number;
    hasSubscription: boolean;
    isActive: boolean;
    onTrial: boolean;
    slackNotice: { ok: boolean; text: string } | null;
    ledger: ConnectLedgerRow[];
    autoReload: { enabled: boolean; amountUsd: number; thresholdUsd: number; failed: boolean };
    mcpLastConnectedAt: string | null;
    slackConnected: boolean;
    timezone: string;
    slackDigestDay: number;
    slackDigestHour: number;
    dailyAlertEnabled: boolean;
    monthlyRecapEnabled: boolean;
    emailWithSlack: boolean;
    hasPositioning: boolean;
    competitorCount: number;
    hasDealHistory: boolean;
    firstLook: ConnectFirstLook;
    mcpAssistant: string | null;
  } | null;
}) {
  const [error, setError] = useState("");
  const [billingLoading, setBillingLoading] = useState<string | null>(null);
  const [billingPeriod, setBillingPeriod] = useState<BillingPeriod>("monthly");
  const [checkoutModal, setCheckoutModal] = useState<{
    tier: "plus";
    period: "monthly" | "annual";
  } | null>(null);

  const currentTier = TIERS.find((t) => t.id === account.tier) ?? TIERS[0];
  const isConnected = (provider: string) => integrations.some((i) => i.provider === provider && i.connected);
  // demo_mode accounts get the exact same app as any real account (full
  // Plus-tier access, see effectiveTier below) — the only restriction
  // is billing, blocked server-side in the Stripe routes and reflected in
  // the Plan tab UI below. No tabs are hidden and no data is faked.
  const demoMode = account.demo_mode;
  const gatingTier = effectiveTier(account.tier, demoMode);

  // Lets a direct/bookmarked link to /app/settings#referrals (or the older
  // ?tab=plan form, still used by existing emails/FAQ/CTAs) land on that
  // tab instead of always opening on Integrations. Read in an effect (not a
  // lazy useState initializer) so the server-rendered and first-client-render
  // markup always agree on "integrations", avoiding a hydration mismatch;
  // the effect then flips tabs post-mount. A second effect below follows ?tab=
  // after that, because a link to another tab of this same page (the sidebar's
  // Finish setup, or Add a deal on the Connect tab) keeps this component mounted:
  // without it the URL changes and nothing on screen does.
  const isConnectAccount = account.tier === "connect";
  const defaultTab = isConnectAccount ? "connect" : "integrations";
  const accountTabs: readonly string[] = isConnectAccount ? CONNECT_TABS : DASHBOARD_TABS;
  const urlTab = useSearchParams().get("tab");
  // The tab named in ?tab= is used on the very first render, on the server too (this page is rendered per
  // request, so the query string is known), so a deep link opens on the right tab with no flash of the default
  // tab and nothing waiting on an effect. Only the legacy #hash form needs the effect below, because a hash
  // never reaches the server.
  const [activeTab, setActiveTab] = useState(urlTab && accountTabs.includes(urlTab) ? urlTab : defaultTab);
  const sawFirstUrl = useRef(false);

  useEffect(() => {
    // Hash takes priority — it's the form worth sharing (short, no "?tab="
    // noise), but ?tab= links already exist in emails/FAQ/other pages, so
    // both keep working rather than picking one and breaking the other.
    const hashTab = window.location.hash.slice(1);
    const queryTab = new URLSearchParams(window.location.search).get("tab");
    const tab = [hashTab, queryTab].find((t) => t && accountTabs.includes(t));
    if (tab) {
      // Syncing one-time from an external system (the URL) on mount —
      // the case the rule's own guidance calls out as fine.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setActiveTab(tab);
    }
    // Runs once on mount: the tab list is fixed for the life of the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Follows ?tab= when an in-app link changes it after the page is already showing. Skipped on the first
  // run, so a bookmarked #hash (which wins on load, above) isn't overridden by the query. A link that also
  // carries an anchor (?tab=connect#setup) scrolls to it once that tab's content is on screen.
  useEffect(() => {
    if (!sawFirstUrl.current) {
      sawFirstUrl.current = true;
      return;
    }
    // A bare /app/settings link (the sidebar's Settings item) means the default tab, even from another tab.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!urlTab) return void setActiveTab(defaultTab);
    if (!accountTabs.includes(urlTab)) return void setActiveTab(defaultTab);
    // Syncing from an external system (the URL), which is what this effect is for.
    setActiveTab(urlTab);
    const anchor = window.location.hash.slice(1);
    if (anchor && !(KNOWN_TABS as readonly string[]).includes(anchor)) {
      window.setTimeout(() => document.getElementById(anchor)?.scrollIntoView({ block: "start" }), 60);
    }
  }, [urlTab, defaultTab, accountTabs]);

  // Keeps the address bar in sync with whichever tab is showing, so it is copy-pasteable and so a later
  // link to another tab is seen as a change. It writes ?tab= (not only a #hash): Next keeps useSearchParams in
  // step with the history API, which a hash-only change would not. Old #hash and ?tab= links still work on
  // load. replaceState rather than pushState, so switching tabs doesn't pollute back/forward history.
  function selectTab(tab: string) {
    setActiveTab(tab);
    window.history.replaceState(null, "", `${window.location.pathname}?tab=${tab}`);
  }

  async function handleManageBilling() {
    setBillingLoading("portal");
    const res = await fetch("/api/stripe/portal", { method: "POST" });
    const data = await res.json();
    setBillingLoading(null);
    if (res.ok) window.location.href = data.url;
    else setError(data.error ?? "Could not open billing portal.");
  }

  // Existing subscribers go through /api/stripe/change-plan — a deep link
  // straight into the Stripe Portal's "confirm this change" screen, already
  // pre-filled with their card and email. Routing them through /checkout
  // instead would create a second, simultaneous subscription rather than
  // changing the one they have. Brand-new customers (no subscription yet)
  // open the embedded Checkout modal instead — there's nothing to "change"
  // for them, and this is their first payment, not a plan switch.
  async function handleUpgrade(tier: "plus") {
    const hasActiveSubscription = Boolean(account.stripe_customer_id && account.stripe_subscription_id);

    if (!hasActiveSubscription) {
      const monthlyUsd = TIERS.find((t) => t.id === tier)?.monthlyUsd ?? 0;
      const value = billingPeriod === "annual" ? annualPriceUsd(monthlyUsd) : monthlyUsd;
      trackEvent("begin_checkout", { currency: "USD", value, item_name: tier, item_variant: billingPeriod });
      setCheckoutModal({ tier, period: billingPeriod });
      return;
    }

    setBillingLoading(tier);
    const res = await fetch("/api/stripe/change-plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tier }),
    });
    const data = await res.json();
    setBillingLoading(null);
    if (res.ok) {
      // Full navigation to Stripe Portal, not a client-side route change —
      // a plain click-handler side effect, not render/effect state.
      // eslint-disable-next-line react-hooks/immutability
      window.location.href = data.url;
    } else {
      setError(data.error ?? "Could not start checkout.");
    }
  }

  return (
    <>
      <PurchaseTracker />
      <EmbeddedCheckoutModal
        open={checkoutModal !== null}
        onOpenChange={(open) => {
          if (!open) setCheckoutModal(null);
        }}
        tier={checkoutModal?.tier ?? "plus"}
        period={checkoutModal?.period ?? "monthly"}
      />
      <Tabs value={activeTab} onValueChange={selectTab}>
      {/* Eight tabs run well past 375px — a plain w-fit TabsList has no
          wrap or scroll of its own, so without this it either forces the
          page wider than the viewport or silently clips under the app
          shell's overflow-x-hidden. A horizontal scroller keeps the same
          look on desktop (content narrower than the container) while
          staying reachable on mobile. */}
      <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:overflow-visible sm:px-0">
        {isConnectAccount ? (
          // Ripplewatch Connect has no dashboard plans, integrations, digest or
          // referrals: just its own billing tab plus the shared ones.
          <TabsList>
            <TabsTrigger value="connect">Connect</TabsTrigger>
            <TabsTrigger value="manage">Delivery &amp; billing</TabsTrigger>
            <TabsTrigger value="data">Data</TabsTrigger>
            <TabsTrigger value="competitors">Competitors</TabsTrigger>
            <TabsTrigger value="team">Team</TabsTrigger>
            <TabsTrigger value="developer">Developer</TabsTrigger>
            <TabsTrigger value="appearance">Appearance</TabsTrigger>
          </TabsList>
        ) : (
          <TabsList>
            <TabsTrigger value="competitors">Competitors</TabsTrigger>
            <TabsTrigger value="integrations">Integrations</TabsTrigger>
            <TabsTrigger value="team">Team</TabsTrigger>
            <TabsTrigger value="plan">Plan</TabsTrigger>
            <TabsTrigger value="referrals">Referrals</TabsTrigger>
            <TabsTrigger value="digest">Digest preview</TabsTrigger>
            <TabsTrigger value="developer">Developer</TabsTrigger>
            <TabsTrigger value="appearance">Appearance</TabsTrigger>
          </TabsList>
        )}
      </div>

      {connect ? (
        <TabsContent value="connect" className="mt-6">
          <ConnectPanel
            view="overview"
            balanceUsd={connect.balanceUsd}
            hasSubscription={connect.hasSubscription}
            isActive={connect.isActive}
            onTrial={connect.onTrial}
            slackNotice={connect.slackNotice}
            ledger={connect.ledger}
            autoReload={connect.autoReload}
            mcpLastConnectedAt={connect.mcpLastConnectedAt}
            slackConnected={connect.slackConnected}
            timezone={connect.timezone}
            slackDigestDay={connect.slackDigestDay}
            slackDigestHour={connect.slackDigestHour}
            dailyAlertEnabled={connect.dailyAlertEnabled}
            monthlyRecapEnabled={connect.monthlyRecapEnabled}
            emailWithSlack={connect.emailWithSlack}
            hasPositioning={connect.hasPositioning}
            competitorCount={connect.competitorCount}
            hasDealHistory={connect.hasDealHistory}
            firstLook={connect.firstLook}
            disconnectIntegrationAction={disconnectIntegrationAction}
            mcpAssistant={connect.mcpAssistant}
          />
        </TabsContent>
      ) : null}

      {connect ? (
        <TabsContent value="manage" className="mt-6">
          <ConnectPanel
            view="manage"
            balanceUsd={connect.balanceUsd}
            hasSubscription={connect.hasSubscription}
            isActive={connect.isActive}
            onTrial={connect.onTrial}
            slackNotice={connect.slackNotice}
            ledger={connect.ledger}
            autoReload={connect.autoReload}
            mcpLastConnectedAt={connect.mcpLastConnectedAt}
            slackConnected={connect.slackConnected}
            timezone={connect.timezone}
            slackDigestDay={connect.slackDigestDay}
            slackDigestHour={connect.slackDigestHour}
            dailyAlertEnabled={connect.dailyAlertEnabled}
            monthlyRecapEnabled={connect.monthlyRecapEnabled}
            emailWithSlack={connect.emailWithSlack}
            hasPositioning={connect.hasPositioning}
            competitorCount={connect.competitorCount}
            hasDealHistory={connect.hasDealHistory}
            firstLook={connect.firstLook}
            disconnectIntegrationAction={disconnectIntegrationAction}
            mcpAssistant={connect.mcpAssistant}
          />
        </TabsContent>
      ) : null}

      {connect ? (
        <TabsContent value="data" className="mt-6">
          <ConnectDataPanel
            inboxAddress={winLossInbox}
            competitors={competitors.map((c) => ({ id: c.id, name: c.name }))}
            dealIntel={dealIntel}
            sellsTo={parseAudience(account.sells_to)}
          />
        </TabsContent>
      ) : null}

      <TabsContent value="competitors" className="mt-6 space-y-6">
        <SuggestedCompetitorsPanel suggestions={suggestions} />
        <CompetitorManager
          competitors={competitors}
          tier={account.tier}
          demoMode={demoMode}
          momentum={momentum}
          showSide={parseAudience(account.sells_to) === "both"}
        />
      </TabsContent>

      <TabsContent value="team" className="mt-6">
        <Card>
          <CardHeader>
            <h2 className="font-medium">Team</h2>
            <p className="text-sm text-muted-foreground">
              Invite co-workers to your workspace; everyone shares the same competitors and updates.
            </p>
          </CardHeader>
          <CardContent>
            <TeamManager tier={account.tier} currentUserId={currentUserId} />
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="integrations" className="mt-6 space-y-6">
        <Card>
          <CardHeader>
            <h2 className="font-medium">Delivery</h2>
            <p className="text-sm text-muted-foreground">Where scored updates get sent.</p>
          </CardHeader>
          <CardContent className="space-y-3">
            <IntegrationConnector
              name="Slack"
              description="Deliver scored updates to a channel"
              connected={isConnected("slack")}
              connectHref="/api/integrations/slack/connect"
              provider="slack"
              disconnectAction={disconnectIntegrationAction}
            />
            {isConnected("slack") ? (
              <SlackDigestSchedule
                initialTimezone={account.timezone}
                initialDay={account.slack_digest_day}
                initialHour={account.slack_digest_hour}
              />
            ) : null}
            <IntegrationConnector
              name="Email"
              description={`Digests delivered to ${account.contact_email ?? "your signup email"}`}
              connected={Boolean(account.contact_email)}
              connectHref="#"
              provider="email"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="font-medium">CRM</h2>
            <p className="text-sm text-muted-foreground">
              Read-only pull of closed-lost deal and churn reasons.
            </p>
          </CardHeader>
          <CardContent className="space-y-3">
            <IntegrationConnector
              name="HubSpot"
              description={
                CRM_ALLOWED[gatingTier]
                  ? "Read-only pull of closed-lost deal reasons"
                  : "Read-only pull of closed-lost deal reasons, Plus only"
              }
              connected={isConnected("hubspot")}
              connectHref="/api/integrations/hubspot/connect"
              provider="hubspot"
              disconnectAction={disconnectIntegrationAction}
              requiresUpgrade={!CRM_ALLOWED[gatingTier]}
              onUpgradeClick={() => selectTab("plan")}
            />
            <IntegrationConnector
              name="Intercom"
              description={
                INTERCOM_ALLOWED[gatingTier]
                  ? "Read-only pull of churn and cancellation reasons"
                  : "Read-only pull of churn and cancellation reasons, Plus only"
              }
              connected={isConnected("intercom")}
              connectHref="/api/integrations/intercom/connect"
              provider="intercom"
              disconnectAction={disconnectIntegrationAction}
              requiresUpgrade={!INTERCOM_ALLOWED[gatingTier]}
              onUpgradeClick={() => selectTab("plan")}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="font-medium">Sales</h2>
            <p className="text-sm text-muted-foreground">
              Competitor mentions pulled from sales call transcripts.
            </p>
          </CardHeader>
          <CardContent className="space-y-3">
            <IntegrationConnector
              name="Gong"
              description="Pull competitor mentions from recent sales calls"
              connected={false}
              connectHref="#"
              provider="gong"
              comingSoon
            />
            <IntegrationConnector
              name="Zoom"
              description={
                CALL_INTEL_ALLOWED[gatingTier]
                  ? "Pull competitor mentions from recorded meeting transcripts"
                  : "Pull competitor mentions from recorded meeting transcripts, Plus only"
              }
              connected={isConnected("zoom")}
              connectHref="/api/integrations/zoom/connect"
              provider="zoom"
              disconnectAction={disconnectIntegrationAction}
              requiresUpgrade={!CALL_INTEL_ALLOWED[gatingTier]}
              onUpgradeClick={() => selectTab("plan")}
            />
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="plan" className="mt-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="font-medium">Current plan</h2>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${TIER_BADGE[account.tier] ?? TIER_BADGE.plus}`}
              >
                {currentTier.name}
              </span>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {demoMode ? (
              <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                <p>Billing is disabled on this demo account. Everything else works exactly like a real one.</p>
              </div>
            ) : null}
            {account.subscription_status && !["active", "trialing"].includes(account.subscription_status) ? (
              <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                <p>
                  Your subscription is <strong>{account.subscription_status.replace("_", " ")}</strong>.{" "}
                  {account.subscription_status === "past_due"
                    ? "Update your payment method to avoid losing access."
                    : "Manage billing to resolve this."}
                </p>
              </div>
            ) : null}
            <div className="rounded-lg border border-border bg-secondary/30 p-4">
              <p className="text-3xl font-semibold tracking-tight">
                {currentTier.price}
                <span className="text-sm font-normal text-muted-foreground">{currentTier.priceNote}</span>
              </p>
              <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                {[currentTier.competitors, currentTier.signalSources, currentTier.relevanceScoring, "Slack + email delivery"].map(
                  (line) => (
                    <li key={line} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary" />
                      {line}
                    </li>
                  )
                )}
              </ul>
            </div>
            {error ? <p className="text-sm text-destructive">{error}</p> : null}
            {!demoMode && !account.stripe_customer_id ? (
              <BillingPeriodToggle
                period={billingPeriod}
                onChange={setBillingPeriod}
                discountPercent={ANNUAL_DISCOUNT_PERCENT}
              />
            ) : null}
            <div className="flex flex-wrap gap-2">
              {demoMode
                ? null
                : TIERS.filter((t) => t.id !== account.tier).map((t) => {
                    const isUpgrade = TIERS.findIndex((x) => x.id === t.id) > TIERS.findIndex((x) => x.id === account.tier);
                    return (
                      <Button
                        key={t.id}
                        type="button"
                        variant={isUpgrade ? "default" : "outline"}
                        onClick={() => handleUpgrade(t.id)}
                        disabled={billingLoading !== null}
                      >
                        {billingLoading === t.id ? <Loader2 className="size-4 animate-spin" /> : null}
                        {isUpgrade ? "Upgrade to" : "Downgrade to"} {t.name}
                      </Button>
                    );
                  })}
              {!demoMode && account.stripe_customer_id ? (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleManageBilling}
                  disabled={billingLoading !== null}
                >
                  {billingLoading === "portal" ? <Loader2 className="size-4 animate-spin" /> : null}
                  Manage billing
                </Button>
              ) : null}
              <Link href="/app/settings?tab=plan" className={buttonVariants({ variant: "ghost" })}>
                Compare plans
              </Link>
            </div>
          </CardContent>
        </Card>

        {account.status === "active" ? (
          <Card className="mt-6">
            <CardContent className="flex flex-wrap items-center justify-between gap-3 py-5">
              <div className="flex items-center gap-2.5">
                <Gift className="size-4 text-primary" />
                <div>
                  <p className="text-sm font-semibold">Refer & earn</p>
                  <p className="text-xs text-muted-foreground">
                    {referrals.length > 0
                      ? `${referrals.length} referral${referrals.length === 1 ? "" : "s"} sent, ${referrals.filter((r) => r.qualified_at).length} confirmed.`
                      : "Get 2 months free for every company you refer."}
                  </p>
                </div>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={() => selectTab("referrals")}>
                View referrals
              </Button>
            </CardContent>
          </Card>
        ) : null}
      </TabsContent>

      <TabsContent value="referrals" className="mt-6">
        {account.status === "active" ? (
          <Card>
            <CardHeader>
              <h2 className="font-medium">Refer & earn</h2>
            </CardHeader>
            <CardContent>
              <ReferralCodeManager initialCode={account.referral_code} referrals={referrals} />
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="py-8 text-center text-sm text-muted-foreground">
              Referrals aren&apos;t available while your account is on hold.
            </CardContent>
          </Card>
        )}
      </TabsContent>

      <TabsContent value="digest" className="mt-6 space-y-6">
        {recentSignals.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-sm text-muted-foreground">
              No signals yet; once crawling picks something up, this tab will preview exactly what
              gets sent to Slack and email.
            </CardContent>
          </Card>
        ) : (
          <>
            {(() => {
              const topScored = recentSignals.find((s) => s.scored) ?? recentSignals[0];
              const competitorName =
                competitors.find((c) => c.id === topScored.competitor_id)?.name ?? "A competitor";
              return (
                <Card>
                  <CardHeader>
                    <h2 className="font-medium">Slack digest preview</h2>
                  </CardHeader>
                  <CardContent>
                    <div className="rounded-lg border border-border bg-[#1a1d21] p-4 font-sans text-sm text-white">
                      <div className="flex items-center gap-2 font-semibold">
                        <span className="flex size-6 items-center justify-center rounded bg-primary text-[10px] text-primary-foreground">
                          R
                        </span>
                        Ripplewatch
                        <span className="text-xs font-normal text-white/50">APP</span>
                      </div>
                      <p className="mt-2 flex items-center gap-1 font-medium">
                        {topScored.scored ? (
                          <>
                            <Sparkles className="size-3.5 text-primary" />
                            {topScored.relevance_level} relevance update on {competitorName}
                          </>
                        ) : (
                          `Raw signal on ${competitorName}`
                        )}
                      </p>
                      <p className="mt-1 text-white/80">
                        {topScored.scored ? topScored.relevance_reasoning : topScored.title}
                      </p>
                      <p className="mt-2 text-xs text-white/50">View in Ripplewatch →</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })()}

            <Card>
              <CardHeader>
                <h2 className="font-medium">Email digest preview</h2>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg border border-border p-5">
                  <p className="text-xs text-muted-foreground">Your competitive landscape</p>
                  <h3 className="mt-1 text-lg font-semibold">
                    {recentSignals.length} signal{recentSignals.length === 1 ? "" : "s"},{" "}
                    {recentSignals.filter((s) => s.scored).length} worth acting on
                  </h3>
                  <div className="mt-4 space-y-3 text-sm">
                    {recentSignals.slice(0, 5).map((signal) => {
                      const competitorName =
                        competitors.find((c) => c.id === signal.competitor_id)?.name ?? "Unknown";
                      return signal.scored ? (
                        <div key={signal.id} className="rounded-md border border-primary/20 bg-accent/50 p-3">
                          <p className="font-medium">
                            {competitorName} · {signal.title}
                          </p>
                          <p className="text-muted-foreground">
                            {signal.relevance_level} relevance: {signal.relevance_reasoning}
                          </p>
                        </div>
                      ) : (
                        <div key={signal.id} className="rounded-md border border-border p-3 text-muted-foreground">
                          {competitorName} · {signal.title}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </TabsContent>

      <TabsContent value="developer" className="mt-6">
        <Card>
          <CardHeader>
            <h2 className="font-medium">API access</h2>
          </CardHeader>
          <CardContent>
            {API_ACCESS_ALLOWED[account.tier] ? (
              <ApiKeysManager initialKeys={apiKeys} />
            ) : (
              <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-400">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                <p>
                  API access is a Plus feature.{" "}
                  <button
                    type="button"
                    onClick={() => selectTab("plan")}
                    className="underline underline-offset-2"
                  >
                    Upgrade
                  </button>{" "}
                  to generate keys.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {canUseMcp(account.tier, account.demo_mode) && (
          <Card className="mt-6">
            <CardHeader>
              <h2 className="font-medium">Connected AI assistants</h2>
              <p className="text-sm text-muted-foreground">
                Let Claude, ChatGPT or Cursor read your competitive intel and log deals and feedback for you.
              </p>
            </CardHeader>
            <CardContent>
              <ConnectedApps />
            </CardContent>
          </Card>
        )}

        <Card className="mt-6">
          <CardHeader>
            <h2 className="font-medium">Audit log</h2>
            <p className="text-sm text-muted-foreground">
              A record of who connected an assistant, created a key, invited a teammate or changed your competitors and
              deals. Visible to the account owner only.
            </p>
          </CardHeader>
          <CardContent>
            <Link href="/app/settings/audit-log" className="text-sm font-medium text-primary hover:underline">
              Open the audit log
            </Link>
          </CardContent>
        </Card>

        {API_ACCESS_ALLOWED[account.tier] && (
          <Card className="mt-6">
            <CardHeader>
              <h2 className="font-medium">Email win/loss data in</h2>
              <p className="text-sm text-muted-foreground">
                Forward a deal-closed email, or CC this address from your CRM, and we&apos;ll pull the outcome
                straight into Momentum. No login, no export, nothing to remember.
              </p>
            </CardHeader>
            <CardContent>
              <WinLossEmailAddress address={winLossInbox} />
            </CardContent>
          </Card>
        )}
      </TabsContent>

      <TabsContent value="appearance" className="mt-6">
          <Card>
            <CardHeader>
              <h2 className="font-medium">Appearance</h2>
              <p className="text-sm text-muted-foreground">
                Light and dark are built in. System matches your device automatically.
              </p>
            </CardHeader>
            <CardContent>
              <ThemeToggle />
            </CardContent>
          </Card>

          {!isConnectAccount && (
            // The tour walks through dashboard DOM (competitor cards, relevance
            // badges, Ask) that a Connect account's middleware redirect never
            // lets it reach, so "Replay tour" would just bounce it straight
            // back here — not shown at all rather than offering a dead link.
            <Card className="mt-6">
              <CardHeader>
                <h2 className="font-medium">Product tour</h2>
                <p className="text-sm text-muted-foreground">
                  The 3-step walkthrough you saw right after signing up: your tracked competitors, relevance
                  scoring, and Ask.
                </p>
              </CardHeader>
              <CardContent>
                <ReplayTourButton />
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </>
  );
}
