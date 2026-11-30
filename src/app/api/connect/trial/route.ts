import { NextResponse, after } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { checkRateLimit } from "@/lib/rate-limit";
import { startConnectTrial } from "@/lib/connect-trial";
import { notifyLead } from "@/lib/lead-alerts";

// Starts the one-time free trial for the signed-in person's Connect account: a small wallet credit, no card, once per
// person (see connect-trial.ts). The account has to exist already (created by /api/connect/account, on hold), and the
// email must be a confirmed one, so a typo or someone else's address can't claim it.
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !user.email) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!user.email_confirmed_at) return NextResponse.json({ error: "Confirm your email first, then start the trial." }, { status: 403 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!checkRateLimit(`connect-trial:${ip}`, 5, 60 * 60_000) || !checkRateLimit(`connect-trial-user:${user.id}`, 5, 60 * 60_000)) {
    return NextResponse.json({ error: "Too many tries. Wait a little and try again." }, { status: 429 });
  }

  const { data: profile } = await supabase.from("profiles").select("account_id").eq("id", user.id).single();
  if (!profile?.account_id) return NextResponse.json({ error: "Create your account first." }, { status: 400 });

  const admin = createAdminClient();
  const { data: account } = await admin
    .from("accounts")
    .select("id, name, tier, status, demo_mode, stripe_subscription_id, subscription_status")
    .eq("id", profile.account_id)
    .single();
  if (!account) return NextResponse.json({ error: "Account not found." }, { status: 404 });

  const result = await startConnectTrial(admin, account, user.email);
  if (!result.ok) {
    const status = result.reason === "error" ? 500 : result.reason === "already_used" ? 409 : 400;
    return NextResponse.json({ error: result.message, reason: result.reason }, { status });
  }

  after(() =>
    notifyLead({ kind: "account_created", accountId: account.id, email: user.email ?? null, companyName: `${account.name} (free trial started)`, method: "Free trial" })
  );
  return NextResponse.json({ ok: true, creditUsd: result.creditUsd });
}
