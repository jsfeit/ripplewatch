// Counts free reads and signups by UTM campaign, straight from our own database.
//
// Vercel's UTM breakdown is a paid add-on, but the free read already stores utm_source / utm_medium / utm_campaign on
// every lead and saved read, and signups carry the same tag, so campaign results can be read for free. Counts only:
// no email addresses are printed.
//
//   node --env-file=.env.local scripts/campaign-results.mjs [utm_campaign]     (default: icp-first-gtm)
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!URL || !KEY) throw new Error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in .env.local");
const campaign = process.argv[2] ?? "icp-first-gtm";

async function rows(table, select, filter) {
  const res = await fetch(`${URL}/rest/v1/${table}?select=${select}&${filter}&order=created_at.desc&limit=1000`, {
    headers: { apikey: KEY, Authorization: `Bearer ${KEY}` },
  });
  if (!res.ok) throw new Error(`${table}: ${res.status} ${await res.text()}`);
  return res.json();
}

const enc = encodeURIComponent(campaign);
const leads = await rows("leads", "capture_point,created_at", `utm_campaign=eq.${enc}`);
const reads = await rows("live_reads", "created_at", `utm_campaign=eq.${enc}`);

const day = (r) => r.created_at.slice(0, 10);
const byDay = (list) => Object.entries(list.reduce((a, r) => ((a[day(r)] = (a[day(r)] ?? 0) + 1), a), {})).sort();

console.log(`Campaign: ${campaign}`);
console.log(`Leads captured with this tag: ${leads.length}`);
for (const [d, n] of byDay(leads)) console.log(`  ${d}: ${n}`);
console.log(`Free reads completed with this tag: ${reads.length}`);
for (const [d, n] of byDay(reads)) console.log(`  ${d}: ${n}`);
if (leads.length === 0 && reads.length === 0) console.log("Nothing yet. Replies are read in Instantly; this only counts people who started a free read.");
