// Reply results by persona for the "Persona test - risk free" Instantly campaign.
// Read-only. Run from the repo root:
//   node --env-file=.env.local scripts/persona-results.mjs [campaignId]
// The API key only has leads scope, so this counts leads and replies from the lead rows
// (email_reply_count, lt_interest_status). Read the actual replies in Instantly Unibox to
// tell positive from out-of-office or "no": counts here are not the same as interest.
const CAMPAIGN = process.argv[2] ?? "fd2482b3-765f-4c2c-ac5f-8dac59fd7fd7";
const KEY = process.env.INSTANTLY_API_KEY;
if (!KEY) throw new Error("INSTANTLY_API_KEY is not set in .env.local");
const H = { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" };

const leads = [];
let cursor;
do {
  const r = await fetch("https://api.instantly.ai/api/v2/leads/list", {
    method: "POST",
    headers: H,
    body: JSON.stringify({ campaign: CAMPAIGN, limit: 100, ...(cursor ? { starting_after: cursor } : {}) }),
  });
  if (!r.ok) throw new Error(`Instantly returned ${r.status}`);
  const j = await r.json();
  leads.push(...j.items);
  cursor = j.next_starting_after;
} while (cursor);

const rows = new Map();
for (const l of leads) {
  const k = String(l.payload?.persona ?? "(untagged)");
  const x = rows.get(k) ?? { loaded: 0, contacted: 0, replied: 0, interested: 0, bounced: 0 };
  x.loaded++;
  if (l.timestamp_last_contact) x.contacted++;
  if ((l.email_reply_count ?? 0) > 0) x.replied++;
  if (l.lt_interest_status === 1) x.interested++;
  if (l.status === -1) x.bounced++;
  rows.set(k, x);
}
const total = [...rows.values()].reduce((a, x) => ({ loaded: a.loaded + x.loaded, contacted: a.contacted + x.contacted, replied: a.replied + x.replied, interested: a.interested + x.interested, bounced: a.bounced + x.bounced }), { loaded: 0, contacted: 0, replied: 0, interested: 0, bounced: 0 });
console.log(`Campaign ${CAMPAIGN.slice(0, 8)}: ${leads.length} leads loaded, ${total.contacted} contacted so far.`);
if (total.contacted < 100) console.log("Fewer than 100 contacted: direction only, not a result. Judge by positive replies, not reply rate.");
console.log("\npersona".padEnd(12), "loaded".padStart(7), "contacted".padStart(10), "replied".padStart(8), "reply%".padStart(7), "interested".padStart(11), "bounced".padStart(8));
for (const [k, x] of [...rows].sort()) {
  const pct = x.contacted ? ((x.replied / x.contacted) * 100).toFixed(1) : "-";
  console.log(k.padEnd(11), String(x.loaded).padStart(7), String(x.contacted).padStart(10), String(x.replied).padStart(8), String(pct).padStart(7), String(x.interested).padStart(11), String(x.bounced).padStart(8));
}
