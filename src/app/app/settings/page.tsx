import { redirect } from "next/navigation";
import type { DealIntelligenceProps } from "@/components/app/deal-intelligence";
import { loadDealCoverage } from "@/lib/deal-ingest";
import { listContextNotes } from "@/lib/context-notes";
import type { ImpactFinding } from "@/lib/deal-llm";
import { loadAllDeals, withDealDate } from "@/lib/deal-store";
import { createClient } from "@/lib/supabase/server";
import { resolveAccountContext } from "@/lib/impersonation";
import { computeMomentum, type MomentumResult } from "@/lib/momentum";
import { SettingsView } from "./settings-view";
import { winLossInboxAddress } from "@/lib/win-loss-inbox";
import type { ConnectLedgerRow } from "@/components/app/connect-panel";
import { FeedbackButton } from "@/components/app/feedback-button";
import { createAdminClient } from "@/lib/supabase/admin";
import { isOnTrial } from "@/lib/connect-trial";
import { loadFirstLook, type FirstLook } from "@/lib/first-look";

export const metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

// What happened on the way back from Slack. The callback only sends
// ?connected=slack or ?error=slack_..., so without this the person lands on
// Settings with no sign that anything happened.
function slackNoticeFrom(params: { connected?: string; error?: string }): { ok: boolean; text: string } | null {
  if (params.connected === "slack") {
    return { ok: true, text: "Slack is connected. Alerts and recaps will post to the channel you picked." };
  }
  const errors: Record<string, string> = {
    slack_not_configured: "Slack isn't set up on this site yet. Email hello@ripplewatch.ai and we'll sort it.",
    slack_cancelled: "Slack wasn't connected, because the request was cancelled. Nothing changed, and you can try again any time. Your alerts keep arriving by email in the meantime.",
    slack_blocked: "Slack wouldn't let this app in. That usually means your workspace needs an admin to approve it. Ask a Slack admin to approve Ripplewatch, or email hello@ripplewatch.ai and we'll sort it with you. Your alerts keep arriving by email in the meantime.",
    slack_state_mismatch: "That Slack connection expired, or started in a different tab. Try Connect Slack again.",
    slack_exchange_failed: "Slack didn't accept the connection. Try again, and email hello@ripplewatch.ai if it keeps failing. Your alerts keep arriving by email in the meantime.",
  };
  const text = params.error ? errors[params.error] : undefined;
  return text ? { ok: false, text } : null;
}

// Only the assistants we can name. "other" and "unknown" stay unnamed, so the page says plain "Connected".
const ASSISTANT_LABEL: Record<string, string> = { claude: "Claude", chatgpt: "ChatGPT", cursor: "Cursor", glama: "Glama" };

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ connected?: string; error?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Uses resolveAccountContext (not a plain profiles.account_id lookup) so
  // an admin's "View as" session shows the impersonated account's own
  // Settings instead of the admin's own — this page previously ignored
  // impersonation entirely and always rendered the real logged-in user's
  // account, which is what made demo_mode invisible during a View as
  // session even with the flag correctly set on the target account.
  const { accountId, db } = await resolveAccountContext(supabase, user.id);
  if (!accountId) redirect("/onboarding");

  // account/competitors/integrations/suggestions/apiKeys/referrals only
  // depend on accountId, not on each other — previously fetched one at a
  // time, which meant paying every round trip's latency in serial on every
  // Settings page load. Batched the same way dashboard/page.tsx already
  // does, since Supabase has no way to bundle unrelated table reads into
  // one request itself.
  const [
    { data: account },
    { data: competitors },
    { data: integrations },
    { data: suggestions },
    { data: apiKeys },
    { data: referrals },
    { data: notificationPrefs },
  ] = await Promise.all([
    db
      .from("accounts")
      .select(
        "id, sells_to, tier, status, subscription_status, contact_email, demo_mode, referral_code, slack_digest_day, slack_digest_hour, stripe_customer_id, stripe_subscription_id, timezone, mcp_last_connected_at, positioning, icp"
      )
      .eq("id", accountId)
      .single(),
    db
      .from("competitors")
      .select("id, name, domain, category, github_repo, sells_to, created_at")
      .eq("account_id", accountId)
      .order("created_at", { ascending: true }),
    db.from("integrations").select("provider, connected").eq("account_id", accountId),
    db
      .from("suggested_competitors")
      .select("id, name, category, reasoning")
      .eq("account_id", accountId)
      .eq("status", "pending")
      .order("discovered_at", { ascending: false }),
    // Never selects key_hash — the plaintext key is shown once at creation
    // and this list only ever needs the prefix/metadata to render.
    db
      .from("api_keys")
      .select("id, name, key_prefix, last_used_at, revoked_at, created_at")
      .eq("account_id", accountId)
      .is("revoked_at", null)
      .order("created_at", { ascending: false }),
    db
      .from("referrals")
      .select("id, referred_account_id, referred_at, qualified_at")
      .eq("referrer_account_id", accountId)
      .order("referred_at", { ascending: false }),
    // Read on its own so the page still loads if the notification columns
    // haven't been migrated yet: an error here just means "both on".
    db
      .from("accounts")
      .select("connect_daily_alert_enabled, connect_monthly_recap_enabled, connect_email_with_slack")
      .eq("id", accountId)
      .maybeSingle(),
  ]);
  if (!account) redirect("/onboarding");

  // Same momentum sort the competitor list already offers on its own
  // fact-sheet page (see /app/competitors/[id]) — kept for parity now that
  // the list itself lives here. 180-day lookback (not just the 60
  // days the recent/prior comparison itself needs) so computeMomentum's
  // per-competitor reliability weighting has real history to judge from —
  // see computeReliability in momentum.ts.
  const competitorIds = (competitors ?? []).map((c) => c.id);
  const reliabilityLookbackStart = new Date();
  reliabilityLookbackStart.setUTCDate(reliabilityLookbackStart.getUTCDate() - 180);
  // Started here, before the Connect queries below, so the two groups run at
  // the same time instead of one after the other.
  const momentumQueries = competitorIds.length
    ? Promise.all([
        db
          .from("signals")
          .select("id, competitor_id, scored, relevance_level, relevance_reasoning, title")
          .in("competitor_id", competitorIds)
          .order("occurred_on", { ascending: false })
          .limit(10),
        db
          .from("signals")
          .select("competitor_id, type, sentiment, occurred_on, scored, relevance_score")
          .in("competitor_id", competitorIds)
          .gte("occurred_on", reliabilityLookbackStart.toISOString().slice(0, 10)),
        loadAllDeals(db, accountId).then((rows) => ({ data: withDealDate(rows).filter((r) => r.competitor_id && competitorIds.includes(r.competitor_id)) })),
        db
          .from("competitor_state_history")
          .select("competitor_id, metric, value, recorded_at")
          .in("competitor_id", competitorIds)
          .gte("recorded_at", reliabilityLookbackStart.toISOString()),
      ])
    : Promise.resolve([{ data: [] }, { data: [] }, { data: [] }, { data: [] }]);

  // Ripplewatch Connect accounts see their prepaid balance and its history in
  // Settings. Read through the caller's own session (RLS lets a customer read
  // their own wallet), same as everything else on this page.
  let connect: {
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
    firstLook: Pick<FirstLook, "companyName" | "crawl" | "topSignals" | "starterPrompts">;
    mcpAssistant: string | null;
  } | null = null;
  if (account.tier === "connect") {
    const [{ data: wallet }, { data: ledgerRows }, firstLook, { data: lastConnection }, { count: dealCount }] = await Promise.all([
      db
        .from("connect_wallets")
        .select("balance_micros, auto_reload_enabled, reload_amount_cents, reload_threshold_cents, reload_failed_at")
        .eq("account_id", accountId)
        .maybeSingle(),
      db
        .from("connect_wallet_ledger")
        .select("id, kind, amount_micros, balance_after_micros, description, created_at")
        .eq("account_id", accountId)
        .order("created_at", { ascending: false })
        .limit(25),
      // Admin client: crawl_runs/crawl_jobs aren't customer-readable, and
      // accountId here is already resolved server-side, so this stays scoped.
      loadFirstLook(createAdminClient(), accountId),
      // Which assistant connected most recently (Claude, ChatGPT, Cursor...). Admin client: the table has
      // no customer policies, and accountId is already resolved server-side.
      createAdminClient()
        .from("mcp_connections")
        .select("assistant")
        .eq("account_id", accountId)
        .order("last_seen_at", { ascending: false, nullsFirst: false })
        .limit(1)
        .maybeSingle(),
      db.from("competitor_win_loss").select("id", { count: "exact", head: true }).eq("account_id", accountId),
    ]);
    connect = {
      balanceUsd: Number(wallet?.balance_micros ?? 0) / 1_000_000,
      hasSubscription: Boolean(account.stripe_subscription_id) && account.subscription_status !== "canceled",
      isActive: account.status === "active",
      onTrial: await isOnTrial(createAdminClient(), accountId, Boolean(account.stripe_subscription_id) && account.subscription_status !== "canceled"),
      slackNotice: slackNoticeFrom(params),
      autoReload: {
        enabled: wallet?.auto_reload_enabled ?? true,
        amountUsd: (wallet?.reload_amount_cents ?? 5000) / 100,
        thresholdUsd: (wallet?.reload_threshold_cents ?? 1000) / 100,
        failed: Boolean(wallet?.reload_failed_at),
      },
      ledger: (ledgerRows ?? []).map((r) => ({
        id: r.id,
        kind: r.kind,
        amountUsd: Number(r.amount_micros) / 1_000_000,
        balanceUsd: Number(r.balance_after_micros) / 1_000_000,
        description: r.description,
        createdAt: r.created_at,
      })),
      mcpLastConnectedAt: account.mcp_last_connected_at,
      slackConnected: (integrations ?? []).some((i) => i.provider === "slack" && i.connected),
      timezone: account.timezone,
      slackDigestDay: account.slack_digest_day,
      slackDigestHour: account.slack_digest_hour,
      dailyAlertEnabled: notificationPrefs?.connect_daily_alert_enabled ?? true,
      monthlyRecapEnabled: notificationPrefs?.connect_monthly_recap_enabled ?? true,
      emailWithSlack: notificationPrefs?.connect_email_with_slack ?? false,
      hasPositioning: Boolean(account.positioning?.trim() || account.icp?.trim()),
      competitorCount: (competitors ?? []).length,
      hasDealHistory: (dealCount ?? 0) > 0,
      mcpAssistant: ASSISTANT_LABEL[lastConnection?.assistant ?? ""] ?? null,
      firstLook: {
        companyName: firstLook.companyName,
        crawl: firstLook.crawl,
        topSignals: firstLook.topSignals,
        starterPrompts: firstLook.starterPrompts,
      },
    };
  }

  const [
    { data: recentSignals },
    { data: momentumSignals },
    { data: momentumWinLoss },
    { data: momentumStateHistory },
  ] = await momentumQueries;
  const momentumByCompetitorId: Record<string, MomentumResult> = {};
  for (const c of competitors ?? []) {
    momentumByCompetitorId[c.id] = computeMomentum(
      (momentumSignals ?? []).filter((s) => s.competitor_id === c.id),
      (momentumWinLoss ?? []).filter((e) => e.competitor_id === c.id),
      (momentumStateHistory ?? []).filter((e) => e.competitor_id === c.id)
    );
  }

  // Connect's Data tab shows deal history, what is costing deals, and the team's own notes.
  let dealIntel: DealIntelligenceProps | undefined;
  if (connect) {
    const [coverage, notes, { data: brief }] = await Promise.all([
      loadDealCoverage(db, accountId),
      listContextNotes(db, accountId, 8),
      db
        .from("deal_impact_briefs")
        .select("findings, generated_at")
        .eq("account_id", accountId)
        .order("generated_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);
    dealIntel = {
      initialCoverage: coverage,
      initialFindings: (brief?.findings as ImpactFinding[] | undefined) ?? [],
      initialGeneratedAt: brief?.generated_at ?? null,
      initialNotes: notes,
    };
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-10 sm:py-10">
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your tracked competitors, integrations, your team, and your plan.
          </p>
        </div>
        <FeedbackButton />
      </div>
      <SettingsView
        account={account}
        competitors={competitors ?? []}
        suggestions={suggestions ?? []}
        momentum={momentumByCompetitorId}
        integrations={integrations ?? []}
        recentSignals={recentSignals ?? []}
        apiKeys={apiKeys ?? []}
        referrals={referrals ?? []}
        currentUserId={user.id}
        connect={connect}
        winLossInbox={winLossInboxAddress(accountId)}
        dealIntel={dealIntel}
      />
    </div>
  );
}
