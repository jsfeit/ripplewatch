// Browser side of the disposable-address check. Returns an error message to show, or null when the address
// is fine. Fails open: if the check can't be reached, signup proceeds and the server checks again when the
// account is created.
export async function checkSignupEmail(email: string): Promise<string | null> {
  try {
    const res = await fetch("/api/auth/check-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    return data?.ok === false && typeof data.error === "string" ? data.error : null;
  } catch {
    return null;
  }
}
