// Reads the leads in the MCP angle test campaign from Instantly and prints
// reply rates cut by the Segment_Level and Segment_Pricing fields written onto
// each lead. Read-only. Pools variants A and B: the leads list does not say
// which variant a lead got, so use Instantly's own analytics for A versus B.
//
//   node --env-file=.env.local --import tsx scripts/outreach-segments.ts [campaignId]
type Lead = {
  email_reply_count?: number;
  email_open_count?: number;
  timestamp_last_contact?: string | null;
  lt_interest_status?: number | null;
  payload?: Record<string, string | number | null>;
};

const CAMPAIGN = process.argv[2] ?? "f6b963fb-515b-42db-88bb-81f9148c5ff8";
const KEY = process.env.INSTANTLY_API_KEY;
if (!KEY) throw new Error("INSTANTLY_API_KEY is not set in .env.local");

async function fetchAll(): Promise<Lead[]> {
  const out: Lead[] = [];
  let cursor: string | undefined;
  do {
    const res = await fetch("https://api.instantly.ai/api/v2/leads/list", {
      method: "POST",
      headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ campaign: CAMPAIGN, limit: 100, ...(cursor ? { starting_after: cursor } : {}) }),
    });
    if (!res.ok) throw new Error(`Instantly returned ${res.status}`);
    const j = (await res.json()) as { items: Lead[]; next_starting_after?: string };
    out.push(...j.items);
    cursor = j.next_starting_after;
  } while (cursor);
  return out;
}

function table(title: string, key: (l: Lead) => string, leads: Lead[]) {
  const rows = new Map<string, { sent: number; replied: number; positive: number }>();
  for (const l of leads) {
    const k = key(l);
    const r = rows.get(k) ?? { sent: 0, replied: 0, positive: 0 };
    if (l.timestamp_last_contact) r.sent++;
    if ((l.email_reply_count ?? 0) > 0) r.replied++;
    // Instantly marks interest manually or by label; 1 is "interested".
    if (l.lt_interest_status === 1) r.positive++;
    rows.set(k, r);
  }
  console.log(`\n${title}`);
  console.log("segment".padEnd(22), "sent".padStart(5), "replies".padStart(8), "reply%".padStart(7), "positive".padStart(9));
  for (const [k, r] of [...rows].sort()) {
    const pct = r.sent ? ((r.replied / r.sent) * 100).toFixed(1) : "-";
    console.log(k.padEnd(22), String(r.sent).padStart(5), String(r.replied).padStart(8), String(pct).padStart(7), String(r.positive).padStart(9));
  }
}

async function main() {
  const leads = await fetchAll();
  const sent = leads.filter((l) => l.timestamp_last_contact).length;
  console.log(`${leads.length} leads in campaign, ${sent} contacted so far.`);
  if (sent < 100) console.log("Fewer than 100 sends: read these as direction only, not a result.");
  table("By seniority", (l) => String(l.payload?.Segment_Level ?? "unknown"), leads);
  table("By pricing posture", (l) => String(l.payload?.Segment_Pricing ?? "unknown"), leads);
  table("Seniority x pricing", (l) => `${l.payload?.Segment_Level ?? "?"} / ${l.payload?.Segment_Pricing ?? "?"}`, leads);
}

void main();
