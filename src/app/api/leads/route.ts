import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { isDisposableEmail, DISPOSABLE_EMAIL_MESSAGE } from "@/lib/disposable-email";
import { notifyLead } from "@/lib/lead-alerts";

// Shared lead-capture endpoint — not tied to any one funnel. Currently fed
// by onboarding's first step (before competitors, plan, password, or
// payment), the competitive-intel quiz's email-gated results, and the blog
// post newsletter form, so that abandoning any of them still leaves an
// email to retarget with. Writes to the "leads" table, tagged with
// capturePoint so the admin view can tell where each row came from.
const VALID_CAPTURE_POINTS = new Set(["onboarding", "quiz", "blog", "connect"]);

export async function POST(request: Request) {
  if (!checkRateLimit(`lead-capture:${getClientIp(request)}`, 5, 60_000)) {
    return NextResponse.json({ error: "Too many requests. Try again in a minute." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const companyName = typeof body?.company === "string" ? body.company.trim() : "";
  const utmSource = typeof body?.utm_source === "string" ? body.utm_source.trim().slice(0, 100) : "";
  const utmMedium = typeof body?.utm_medium === "string" ? body.utm_medium.trim().slice(0, 100) : "";
  const utmCampaign = typeof body?.utm_campaign === "string" ? body.utm_campaign.trim().slice(0, 100) : "";
  const capturePoint = typeof body?.capturePoint === "string" && VALID_CAPTURE_POINTS.has(body.capturePoint)
    ? body.capturePoint
    : null;
  // Free-form per-capture-point context (quiz score/tier/weakest area today)
  // — this only ever holds a handful of short fields, so anything past a
  // generous size cap is a malformed/abusive payload rather than legitimate
  // data, and is dropped outright rather than silently truncated (truncating
  // JSON text produces invalid JSON, not a smaller valid object).
  const isPlainMetadata = body?.metadata && typeof body.metadata === "object" && !Array.isArray(body.metadata);
  const metadata = isPlainMetadata && JSON.stringify(body.metadata).length <= 4000 ? body.metadata : null;

  const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!isValid) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  if (isDisposableEmail(email)) return NextResponse.json({ error: DISPOSABLE_EMAIL_MESSAGE }, { status: 400 });

  const supabase = createAdminClient();
  const { error } = await supabase.from("leads").insert({
    email,
    company_name: companyName || null,
    utm_source: utmSource || null,
    utm_medium: utmMedium || null,
    utm_campaign: utmCampaign || null,
    capture_point: capturePoint,
    metadata,
  });

  // Unique violation on email — this email was already captured (e.g. a
  // retry, or they left and came back). Not an error from the caller's POV.
  // A Connect request is the exception worth keeping: the email may already be
  // a lead from the quiz or snapshot, and dropping this would lose the one
  // thing that says they want the AI-assistant option, so it's recorded on
  // the existing row (first-touch capture point and UTMs are left alone).
  if (error?.code === "23505" && capturePoint === "connect") {
    const { data: existing } = await supabase.from("leads").select("id, metadata").eq("email", email).maybeSingle();
    if (existing) {
      await supabase
        .from("leads")
        .update({
          metadata: {
            ...((existing.metadata as Record<string, unknown> | null) ?? {}),
            connectInterest: { ...(metadata ?? {}), at: new Date().toISOString() },
          },
        })
        .eq("id", existing.id);
    }
    return NextResponse.json({ ok: true });
  }
  if (error && error.code !== "23505") {
    console.error("lead insert failed:", error);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }

  // Only a brand-new email: a repeat (unique violation) is not a new lead.
  if (!error) {
    const detail = metadata
      ? Object.entries(metadata as Record<string, unknown>)
          .filter(([, v]) => typeof v === "string" || typeof v === "number" || typeof v === "boolean")
          .map(([k, v]) => `${k}: ${v}`)
          .join(", ")
          .slice(0, 240)
      : "";
    await notifyLead({
      kind: "lead_captured",
      email,
      source: capturePoint ?? "unknown",
      company: companyName || null,
      utmSource: utmSource || null,
      utmMedium: utmMedium || null,
      utmCampaign: utmCampaign || null,
      detail: detail || null,
    });
  }

  return NextResponse.json({ ok: true });
}
