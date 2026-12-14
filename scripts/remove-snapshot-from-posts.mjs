// One-off: removes mentions of the retired free competitor snapshot / free read from published blog posts.
//   node --env-file=.env.local scripts/remove-snapshot-from-posts.mjs            (dry run: prints before/after)
//   node --env-file=.env.local scripts/remove-snapshot-from-posts.mjs --apply    (writes to production)
// Each edit is an exact-string replacement inside one block; the script aborts if any old text is missing.
const apply = process.argv.includes("--apply");
const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const H = { apikey: key, Authorization: `Bearer ${key}`, "content-type": "application/json", Prefer: "return=representation" };

const EDITS = {
  "why-not-just-ask-claude-or-chatgpt-to-research-your-competitors": [
    [21, "You can [see what it says about one competitor for free](/competitor-snapshot) before deciding anything.", "And you get 30 days to decide, because the $29 is refundable if it's not for you."],
  ],
  "klue-vs-crayon-vs-ripplewatch-enterprise-grade-cost": [
    [18, "Run the [free competitor snapshot](/competitor-snapshot) on one rival and see whether that kind of answer is useful.", "Try Ripplewatch for 30 days and see whether that kind of answer is useful. The [$29 is refundable](/pricing) if it isn't."],
  ],
  "early-stage-saas-pricing-pages-study": [
    [17, "Try it on your own competitors", "See it on your own competitors"],
    [18, "The same reader powers our free [competitor snapshot](/competitor-snapshot). Enter a competitor's domain and your email, and you get a one-time read of what's public about them. Try it on the two or three companies you worry about most and see what's public and what isn't. If you want the same read inside the AI assistant you already use, with each move scored against your own deals, see [how Ripplewatch works](/connect).",
      "The same reader runs inside Ripplewatch, so you can point it at the two or three companies you worry about most and see what's public and what isn't. It's $29 a month, refundable for 30 days. To see the same read inside the AI assistant you already use, with each move scored against your own deals, read [how Ripplewatch works](/connect)."],
  ],
  "outmano-vs-ripplewatch-competitor-trackers-with-mcp": [
    [9, "Ripplewatch has a free one-time competitor snapshot that needs only your email, no card.", "Ripplewatch has no free trial, but it has a 30-day money-back guarantee: the $29 and any balance you haven't used come back."],
    [11, "Run Ripplewatch's [free competitor snapshot](/competitor-snapshot) on one rival, and start Outmano's trial on a few of the same ones.", "Start Outmano's 14-day trial and Ripplewatch's 30-day refund window on a few of the same rivals."],
  ],
};

const slugs = Object.keys(EDITS).join(",");
const res = await fetch(`${base}/rest/v1/blog_posts?select=id,slug,body&slug=in.(${slugs})`, { headers: H });
const posts = await res.json();
if (posts.length !== Object.keys(EDITS).length) throw new Error(`expected ${Object.keys(EDITS).length} posts, got ${posts.length}`);

for (const p of posts) {
  const body = structuredClone(p.body);
  for (const [i, oldS, newS] of EDITS[p.slug]) {
    const b = body[i];
    const s = JSON.stringify(b);
    if (!s.includes(JSON.stringify(oldS).slice(1, -1))) throw new Error(`${p.slug}[${i}]: old text not found`);
    const patch = (v) => (typeof v === "string" ? v.replace(oldS, newS) : v);
    if (b.type === "ul") b.items = b.items.map(patch);
    else b.text = patch(b.text);
    console.log(`\n${p.slug} [${i}]\n  - ${oldS}\n  + ${newS}`);
  }
  if (/competitor-snapshot|free (competitor )?snapshot|free read|sneak peek/i.test(JSON.stringify(body))) throw new Error(`${p.slug}: still mentions the snapshot after edits`);
  if (apply) {
    const r = await fetch(`${base}/rest/v1/blog_posts?id=eq.${p.id}`, { method: "PATCH", headers: H, body: JSON.stringify({ body, updated_at: new Date().toISOString() }) });
    console.log(`  applied: HTTP ${r.status}`);
    if (!r.ok) throw new Error(await r.text());
  }
}
console.log(apply ? "\nAPPLIED" : "\nDRY RUN only (add --apply to write)");
