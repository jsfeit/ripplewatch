import { NextResponse } from "next/server";
import { DISPOSABLE_EMAIL_MESSAGE, isDisposableEmail } from "@/lib/disposable-email";

// Called by the signup forms just before supabase.auth.signUp(), which runs in the browser and would
// otherwise send a confirmation email to a throwaway inbox. The account-creation routes check again
// server side, so this is the friendly early stop, not the only one.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email : "";
  if (isDisposableEmail(email)) return NextResponse.json({ ok: false, error: DISPOSABLE_EMAIL_MESSAGE });
  return NextResponse.json({ ok: true });
}
