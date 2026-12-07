import { FAQ_CATEGORIES } from "@/lib/faq";
import { getAllPosts, type PostBlock } from "@/lib/posts";

// llms-full.txt is the long companion to llms.txt: the same site, but with the actual text of the FAQ and every blog
// post in one plain file, so an AI assistant or answer engine can read the substance without crawling page by page.
// Built from the same sources as the pages (the FAQ data and the blog table), so it cannot drift. Rebuilt hourly at most.
export const revalidate = 3600;

const SITE = "https://www.ripplewatch.ai";

function blocksToMarkdown(blocks: PostBlock[]): string {
  return blocks
    .map((b) => {
      if (b.type === "h2") return `### ${b.text}`;
      if (b.type === "ul") return b.items.map((i) => `- ${i}`).join("\n");
      return b.text;
    })
    .join("\n\n");
}

export async function GET() {
  const posts = await getAllPosts();
  const out: string[] = [];

  out.push(
    "# Ripplewatch: full text",
    "",
    `> The long version of ${SITE}/llms.txt. Ripplewatch is the memory and the watcher an AI assistant doesn't have: it checks competitors' pricing pages and job boards every day (and news, reviews and buzz every week), keeps the history, and scores each competitor's Momentum (Heating up, Steady, Cooling or Gone quiet) against the company's own won and lost deals and churn. It works inside Claude, ChatGPT and Cursor.`,
    "",
    "## Facts",
    "",
    "- Price: $29 a month platform fee plus usage the customer prepays for (minimum $50 balance). Usage is the real AI cost plus 50%, plus $0.02 per competitor per day for monitoring.",
    "- Free to try: a free competitor read with no card or signup (" + `${SITE}/free-read` + "), and a one-time $10 trial credit with no card, one per person.",
    "- Refund: the $29 and any unused balance are refundable within 30 days. Balance already spent is not.",
    "- Momentum is a score from -100 to +100 per competitor. Above +15 is Heating up, below -15 is Cooling, in between is Steady.",
    "- It reads public sources only. The deal side (which competitors cost you deals) comes from deals and churn the customer logs or imports through their assistant. There is no automatic CRM sync.",
    "",
    "## Frequently asked questions",
    ""
  );
  for (const category of FAQ_CATEGORIES) {
    out.push(`### ${category.title}`, "");
    for (const item of category.items) out.push(`**${item.question}**`, "", item.answer, "");
  }

  out.push("## Blog", "");
  for (const p of posts) {
    out.push(`### ${p.title}`, "", `URL: ${SITE}/blog/${p.slug}`, `Published: ${p.publishedAt}`, "", blocksToMarkdown(p.body), "");
  }

  return new Response(out.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=300, s-maxage=3600" },
  });
}
