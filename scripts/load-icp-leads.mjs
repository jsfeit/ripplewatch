// Adds enriched Apollo people to the "ICP v1" Instantly campaign, after filtering to the ICP and skipping
// anyone already in Instantly (any campaign). Dry run by default.
//
//   node --env-file=.env.local scripts/load-icp-leads.mjs <enriched.csv>           (dry run)
//   node --env-file=.env.local scripts/load-icp-leads.mjs <enriched.csv> --apply   (adds leads)
//
// CSV columns: first,last,email,status,title,company,founded,emp,state,country,domain
// ICP: US, under 100 employees, verified email, founded 2022 or later (company under 5 years old).
// A missing founding year is allowed only when the company has 50 or fewer employees.
// The CSV holds prospect emails: keep it local, never commit it.
import { readFileSync } from "node:fs";

const KEY = process.env.INSTANTLY_API_KEY;
if (!KEY) throw new Error("INSTANTLY_API_KEY is not set");
const file = process.argv[2];
if (!file) throw new Error("usage: load-icp-leads.mjs <enriched.csv> [--apply]");
const APPLY = process.argv.includes("--apply");
const CAMPAIGN = "f79dbce3-f1ce-40cb-991c-aec5ac2f026b"; // ICP v1 - first GTM hire, free read (Dec 1)
const H = { Authorization: "Bearer " + KEY, "Content-Type": "application/json" };

function parse(t) {
  const lines = t.trim().split("\n");
  const head = lines.shift().split(",");
  return lines.map((l) => {
    const c = []; let cur = "", q = false;
    for (const ch of l) { if (ch === '"') q = !q; else if (ch === "," && !q) { c.push(cur); cur = ""; } else cur += ch; }
    c.push(cur);
    return Object.fromEntries(head.map((h, i) => [h, c[i]]));
  });
}

const all = parse(readFileSync(file, "utf8"));
const why = [];
const rows = all.filter((r) => {
  const founded = r.founded ? Number(r.founded) : null;
  const emp = r.emp ? Number(r.emp) : null;
  let reason = null;
  if (!r.email) reason = "no email";
  else if (r.status !== "verified") reason = "email not verified";
  else if (r.country && !/united states|usa|^us$/i.test(r.country)) reason = "not US";
  else if (emp != null && emp >= 100) reason = "100+ employees";
  else if (founded != null && founded < 2022) reason = "founded " + founded + ", over 5 years";
  else if (founded == null && (emp == null || emp > 50)) reason = "no founding year and not clearly small";
  if (reason) why.push(`${r.company}: ${reason}`);
  return !reason;
});
console.log(`${all.length} enriched, ${rows.length} match the ICP`);
for (const w of why) console.log("  excluded", w);

const have = new Set();
let cursor;
do {
  const r = await fetch("https://api.instantly.ai/api/v2/leads/list", { method: "POST", headers: H, body: JSON.stringify({ limit: 100, ...(cursor ? { starting_after: cursor } : {}) }) });
  if (!r.ok) throw new Error("Instantly list failed: " + r.status);
  const j = await r.json();
  for (const l of j.items) have.add(String(l.email).toLowerCase());
  cursor = j.next_starting_after;
} while (cursor);

let added = 0, skipped = 0;
for (const r of rows) {
  if (have.has(r.email.toLowerCase())) { console.log("  skip, already in Instantly:", r.company); skipped++; continue; }
  console.log(APPLY ? "  adding" : "  would add", r.company, "|", r.title);
  if (!APPLY) continue;
  const body = { campaign: CAMPAIGN, email: r.email, first_name: r.first, last_name: r.last || undefined, company_name: r.company, job_title: r.title, custom_variables: { segment: "icp-first-gtm-hire", lead_source: "Apollo", lead_method: "Apollo people search, founding marketing or sales title; company under 100 people" } };
  let res = await fetch("https://api.instantly.ai/api/v2/leads", { method: "POST", headers: H, body: JSON.stringify(body) });
  if (res.status === 400 || res.status === 422) { delete body.job_title; res = await fetch("https://api.instantly.ai/api/v2/leads", { method: "POST", headers: H, body: JSON.stringify(body) }); }
  if (res.ok) added++; else console.log("    failed", res.status);
}
console.log({ matched: rows.length, added, skipped, apply: APPLY });
