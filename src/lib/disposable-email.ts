import "server-only";
import domainList from "@/data/disposable-email-domains.json";

// Throwaway inboxes (mailinator, 10minutemail and thousands of lookalikes). Free mail like gmail is allowed:
// plenty of one-person companies use it. The list lives in src/data and is refreshed with
// scripts/update-disposable-domains.mjs. Server only, so the 11k-domain list never ships to the browser.
const DISPOSABLE = new Set<string>(domainList);

export const DISPOSABLE_EMAIL_MESSAGE =
  "That looks like a temporary email address. Use your work email so we can reach you.";

// True when the address's domain, or any parent domain of it, is on the list (so mail.example-temp.com is
// caught when example-temp.com is listed).
export function isDisposableEmail(email: string | null | undefined): boolean {
  const at = (email ?? "").trim().toLowerCase().lastIndexOf("@");
  if (at < 0) return false;
  const labels = (email as string).trim().toLowerCase().slice(at + 1).replace(/\.$/, "").split(".");
  for (let i = 0; i < labels.length - 1; i++) {
    if (DISPOSABLE.has(labels.slice(i).join("."))) return true;
  }
  return false;
}
