// Refreshes src/data/disposable-email-domains.json from the public, community-maintained
// disposable-email-domains list (CC0) plus our own additions below. Run: node scripts/update-disposable-domains.mjs
import fs from "node:fs";

const SOURCE = "https://raw.githubusercontent.com/disposable-email-domains/disposable-email-domains/main/disposable_email_blocklist.conf";
const EXTRA = [
  // Seen on a real signup (Dec 2026) and flagged as disposable by other lists too.
  "euploading.com",
];
// Never block these, even if a list picks them up: mainstream providers real customers use.
const NEVER = new Set(["gmail.com", "googlemail.com", "outlook.com", "hotmail.com", "live.com", "yahoo.com", "icloud.com", "me.com",
  "proton.me", "protonmail.com", "pm.me", "fastmail.com", "hey.com", "aol.com", "zoho.com"]);

const text = await (await fetch(SOURCE)).text();
const domains = new Set([...text.split("\n"), ...EXTRA].map((s) => s.trim().toLowerCase()).filter((d) => d && !d.startsWith("#") && d.includes(".") && !NEVER.has(d)));
const out = [...domains].sort();
fs.writeFileSync(new URL("../src/data/disposable-email-domains.json", import.meta.url), JSON.stringify(out) + "\n");
console.log(out.length, "domains written");
