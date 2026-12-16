// One-off: writes a one-line cold-email icebreaker per lead and saves them to a
// local JSON file. Reads the leads exported from Instantly (raw API items) and,
// when present, the Finding pass from enrich-instantly-leads.ts for open-role
// counts. Writes nothing to Instantly or the app database.
//
//   node --env-file=.env.local --import tsx \
//     scripts/write-icebreakers.ts <leads_raw.json> <findings.json|-> <icebreakers.json>
import { readFileSync, writeFileSync, existsSync } from "node:fs";

type Lead = { id: string; email: string; first_name?: string; payload?: Record<string, string | number | null> };
type Finding = { id: string; roles: number | null };
type Out = { id: string; email: string; icebreaker: string; generated: boolean };

const [leadsPath, findingsPath, outPath] = process.argv.slice(2);
const MODEL = "claude-haiku-4-5-20251001";
const CONCURRENCY = 5;
// Resolved here, never left as the word FALLBACK or blank, so a lead without a
// real signal still gets an opener that makes no claim about them.
const FALLBACK_LINE = "Most SaaS founders I talk to are tracking competitors by hand until something forces the issue.";

const SYSTEM = `You write one-sentence cold-email icebreakers. Each one opens a cold email right after "Hey {{firstName}},", so it must read as a natural, specific first line from someone who spent five minutes on the lead's company.

The line states ONE concrete fact taken directly from the input: what the company's product does and for whom, a named customer or investor, a number (headcount, requests, customers, funding), or what the person's headline says they do. Say it plainly and specifically, then stop.

Rules:
- One sentence. 10-20 words.
- Only use facts that appear in the input. Never infer what their market, competitors, regulators or customers are doing. Never claim anything about competitors.
- Do not use the words "competitor", "competitors", "competition", "competing", "market", "racing", "noticed" or "saw that".
- Do not compliment, ask a question, pitch, or mention Ripplewatch.
- No em dashes. Contractions are fine. Plain words, no marketing language.
- Address the person as "you" or "your", and describe the company's product, not the founder's feelings.
- If the input has no specific fact to point to, return exactly: FALLBACK

OUTPUT: One sentence, or the literal string FALLBACK. Nothing else.`;

async function ask(lead: Lead, roles: number | null): Promise<string> {
  const p = lead.payload ?? {};
  const input = [
    `name: ${lead.first_name ?? p.firstName ?? ""}`,
    `company: ${p.companyName ?? ""}`,
    `headline: ${p.headline ?? ""}`,
    `company_description: ${String(p.companyDescription ?? "").slice(0, 700)}`,
    `company_headcount: ${p.companyHeadCount ?? "unknown"}`,
    `open_roles: ${roles ?? "null"} (from live careers-page check; null if unavailable)`,
  ].join("\n");
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": process.env.ANTHROPIC_API_KEY!,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({ model: MODEL, max_tokens: 80, system: SYSTEM, messages: [{ role: "user", content: input }] }),
    });
    if (res.ok) {
      const j = (await res.json()) as { content: { text: string }[] };
      return j.content[0]?.text.trim() ?? "FALLBACK";
    }
    await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
  }
  return "FALLBACK";
}

function clean(raw: string): string | null {
  const s = raw.replace(/^["']|["']$/g, "").replace(/\s+/g, " ").trim();
  if (!s || /^FALLBACK$/i.test(s) || s.includes("—") || s.includes("–")) return null;
  if (/\b(noticed|saw that|ripplewatch|competitive intelligence|competitors?|competition|competing|market|racing|regulators?)\b/i.test(s)) return null;
  const words = s.split(" ").length;
  if (words < 8 || words > 24) return null;
  return s;
}

async function main() {
  const seen = new Set<string>();
  const leads = (JSON.parse(readFileSync(leadsPath, "utf8")) as Lead[]).filter((l) => {
    const e = l.email.toLowerCase();
    if (seen.has(e)) return false;
    seen.add(e);
    return true;
  });
  const roles = new Map<string, number | null>();
  if (findingsPath !== "-" && existsSync(findingsPath)) {
    for (const f of JSON.parse(readFileSync(findingsPath, "utf8")) as Finding[]) roles.set(f.id, f.roles);
  }
  const out: Out[] = [];
  let next = 0;
  async function worker() {
    while (next < leads.length) {
      const lead = leads[next++];
      const line = clean(await ask(lead, roles.get(lead.id) ?? null));
      out.push({ id: lead.id, email: lead.email, icebreaker: line ?? FALLBACK_LINE, generated: line !== null });
      writeFileSync(outPath, JSON.stringify(out, null, 1));
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  const real = out.filter((o) => o.generated).length;
  console.log(`Done. ${real}/${out.length} icebreakers written from real signals, ${out.length - real} fell back.`);
}

void main();
