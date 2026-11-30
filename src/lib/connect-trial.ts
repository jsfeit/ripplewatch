import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";
import { CONNECT_TRIAL_CREDIT_USD, usdToMicros } from "@/lib/connect-pricing";
import { applyToWallet } from "@/lib/wallet-ledger";

type Admin = SupabaseClient<Database>;

// One free trial per person, ever.
//
// The credit is a wallet adjustment (not "funding"), so it can never be refunded or disputed as if it were paid money.
// Two guards keep it to once:
//   * per person: connect_trials has one row per normalized email address, claimed with a plain insert, so two
//     simultaneous requests cannot both win, and the row survives account deletion;
//   * per account: the ledger entry has a fixed ref, so the credit can't be applied twice to one account.
// After the trial, the only way forward is subscribing ($29/month plus a $50 minimum balance, as for everyone).

// Same person, different spelling: lowercase, plus-tags removed, and Gmail's ignored dots removed.
export function trialEmailKey(email: string): string | null {
  const clean = email.trim().toLowerCase();
  const at = clean.lastIndexOf("@");
  if (at < 1 || at === clean.length - 1) return null;
  let local = clean.slice(0, at);
  let domain = clean.slice(at + 1);
  if (!domain.includes(".")) return null;
  local = local.split("+")[0];
  if (domain === "googlemail.com") domain = "gmail.com";
  if (domain === "gmail.com") local = local.replace(/\./g, "");
  if (!local) return null;
  return `${local}@${domain}`;
}

// Addresses that cost nothing to make in bulk. Not a complete list, just the common throwaway services.
const THROWAWAY_DOMAINS = new Set([
  "mailinator.com", "guerrillamail.com", "guerrillamail.net", "10minutemail.com", "tempmail.com", "temp-mail.org",
  "yopmail.com", "trashmail.com", "sharklasers.com", "getnada.com", "dispostable.com", "maildrop.cc", "throwawaymail.com",
  "fakeinbox.com", "mailnesia.com", "mintemail.com", "spamgourmet.com", "tempr.email", "moakt.com", "emailondeck.com",
]);
// Reserved example domains, which never belong to a real person.
const RESERVED_DOMAIN = /(^|\.)example\.(com|org|net)$|\.(test|invalid|localhost|example)$/i;

export function isThrowawayEmail(email: string): boolean {
  const domain = email.trim().toLowerCase().split("@")[1] ?? "";
  return THROWAWAY_DOMAINS.has(domain) || RESERVED_DOMAIN.test(domain);
}

export type TrialAccount = {
  id: string;
  tier: string;
  status: string;
  demo_mode: boolean;
  stripe_subscription_id: string | null;
  subscription_status: string | null;
};

export type TrialResult =
  | { ok: true; creditUsd: number }
  | { ok: false; reason: "not_eligible" | "already_used" | "bad_email" | "throwaway" | "error"; message: string };

const msg = {
  not_eligible: "This account can't start a trial. It already has a subscription or isn't set up for Ripplewatch.",
  already_used: "This email address has already used its free trial. Subscribe to keep going.",
  bad_email: "We couldn't read the email address on this account.",
  throwaway: "Use a real email address to start the trial.",
  error: "Could not start the trial. Try again in a moment.",
} as const;

export async function startConnectTrial(
  supabase: Admin,
  account: TrialAccount,
  email: string,
  creditUsd: number = CONNECT_TRIAL_CREDIT_USD
): Promise<TrialResult> {
  const fail = (reason: keyof typeof msg): TrialResult => ({ ok: false, reason, message: msg[reason] });
  if (account.tier !== "connect" || account.demo_mode || account.stripe_subscription_id || account.subscription_status) return fail("not_eligible");
  // Only an account that has never been switched on. An active one with no subscription was switched on by hand.
  if (account.status !== "hold") return fail("not_eligible");

  const key = trialEmailKey(email);
  if (!key) return fail("bad_email");
  if (isThrowawayEmail(email)) return fail("throwaway");

  const creditMicros = usdToMicros(creditUsd);
  const { error: claimError } = await supabase.from("connect_trials").insert({ email_key: key, account_id: account.id, credit_micros: creditMicros });
  if (claimError) {
    // 23505 is a unique violation: this person already has their trial.
    if (claimError.code === "23505") return fail("already_used");
    console.error("connect trial claim failed:", claimError.message);
    return fail("error");
  }

  try {
    const credit = await applyToWallet(supabase, account.id, {
      amountMicros: creditMicros,
      kind: "adjustment",
      ref: "trial:grant",
      description: "Free trial credit",
      meta: { trial: true },
    });
    if (!credit.applied) throw new Error("trial credit was already applied to this account");
    const { error: activateError } = await supabase.from("accounts").update({ status: "active" }).eq("id", account.id).eq("status", "hold");
    if (activateError) throw new Error(`activate failed: ${activateError.message}`);
    return { ok: true, creditUsd };
  } catch (err) {
    console.error("connect trial start failed:", err instanceof Error ? err.message : err);
    // Release the claim only when nothing was credited, so a retry works but a trial is never handed out twice.
    const { data: ledger } = await supabase
      .from("connect_wallet_ledger")
      .select("id")
      .eq("account_id", account.id)
      .eq("ref", "trial:grant")
      .maybeSingle();
    if (!ledger) await supabase.from("connect_trials").delete().eq("email_key", key);
    return fail("error");
  }
}

// True when this account got its credit from a trial and has not subscribed since.
export async function isOnTrial(supabase: Admin, accountId: string, hasSubscription: boolean): Promise<boolean> {
  if (hasSubscription) return false;
  const { data } = await supabase.from("connect_trials").select("email_key").eq("account_id", accountId).limit(1);
  return (data ?? []).length > 0;
}

// What to tell someone whose balance is too low to run something. A trial account can't just add funds: its next
// step is subscribing, which is where the $50 balance is first bought.
export async function lowBalanceMessage(
  supabase: Admin,
  accountId: string,
  balanceUsd: number,
  minUsd: number,
  action = "run this"
): Promise<string> {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "https://www.ripplewatch.ai";
  const { data: account } = await supabase.from("accounts").select("stripe_subscription_id").eq("id", accountId).maybeSingle();
  if (await isOnTrial(supabase, accountId, Boolean(account?.stripe_subscription_id))) {
    return `Your free trial credit is used up (balance $${balanceUsd.toFixed(2)}). Subscribe at ${base}/app/settings?tab=manage to keep going: $29/month plus a $50 usage balance.`;
  }
  return `Your Ripplewatch balance is $${balanceUsd.toFixed(2)}, below the $${minUsd.toFixed(2)} needed to ${action}. Add funds at ${base}/app/settings?tab=manage to keep going.`;
}
