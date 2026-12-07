import type { Metadata } from "next";

// Search results cut a title off at about 60 characters, and the site-wide template adds
// " | Ripplewatch" (14). A title that would run past that goes in on its own instead, so
// the words that matter (the competitor, the question) aren't what gets clipped.
const TEMPLATE_SUFFIX = " | Ripplewatch";
const MAX_TITLE = 60;

export function fitTitle(base: string): Metadata["title"] {
  return base.length + TEMPLATE_SUFFIX.length > MAX_TITLE ? { absolute: base } : base;
}

// Blog posts live in the database with their on-page headline as the title. Some headlines are long enough that
// search results cut them off (up to 100 characters), so these posts get a shorter title for the browser tab and search
// results only. The headline on the page itself is unchanged. Keyed by slug.
export const BLOG_SEO_TITLES: Record<string, string> = {
  "battlecard-sales-team-will-actually-use": "How to Build a Battlecard Your Sales Team Will Use",
  "competitive-intelligence-for-solo-founders": "Competitive Intelligence for Solo Founders",
  "competitor-analysis-101-before-you-buy-a-tool": "Competitor Analysis 101: Do This Before Buying a Tool",
  "connect-competitive-data-to-your-ai-assistant-with-mcp": "Connect Competitive Data to Your AI Assistant With MCP",
  "early-stage-saas-pricing-pages-study": "Half of Early-Stage SaaS Hides Its Pricing Page",
  "how-to-run-a-win-loss-interview": "How to Run a Win/Loss Interview (Questions Included)",
  "ripplewatch-vs-seo-competitor-research-tools": "Ripplewatch vs. Moz, SpyFu and SE Ranking",
  "the-weekly-competitive-intelligence-review": "The 30-Minute Weekly Competitive Intelligence Review",
  "what-a-competitive-intelligence-dashboard-should-track": "8 Things a Competitive Intelligence Dashboard Should Track",
  "what-competitive-intelligence-software-actually-automates": "What Competitive Intelligence Software Really Automates",
  "what-slack-native-competitive-intelligence-actually-looks-like": "What Slack-Native Competitive Intelligence Looks Like",
  "who-to-track-and-who-to-ignore": "Which Competitors to Track and Which to Ignore",
  "why-not-just-ask-claude-or-chatgpt-to-research-your-competitors": "Why Not Just Ask Claude or ChatGPT About Competitors?",
  "why-some-pricing-pages-cant-be-scraped": "Why Some Competitor Pricing Pages Can't Be Scraped",
};

export const blogSeoTitle = (slug: string, title: string): string => BLOG_SEO_TITLES[slug] ?? title;

// Search results show about 160 characters of a description. Longer ones are cut mid-sentence, so trim at the last
// sentence end that leaves a useful snippet, else at a word boundary with an ellipsis.
const MAX_DESCRIPTION = 158;

export function fitDescription(text: string, max: number = MAX_DESCRIPTION): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const head = clean.slice(0, max);
  const sentenceEnd = Math.max(head.lastIndexOf(". "), head.lastIndexOf("? "), head.lastIndexOf("! "));
  if (sentenceEnd >= 70) return head.slice(0, sentenceEnd + 1);
  const wordEnd = head.lastIndexOf(" ", max - 1);
  return `${head.slice(0, wordEnd > 0 ? wordEnd : max - 1).replace(/[,;:\-]+$/, "")}\u2026`;
}

// "a" or "an" for a product name in running copy ("an Outmano alternative", "a Klue alternative"). Names that start with a
// vowel letter take "an", except the few that start with a "you" sound (Unique, Uni..., Use..., USA...).
export function aOrAn(name: string): "a" | "an" {
  const n = name.trim();
  if (/^(uni|use|usa|ute|uk|ubi)/i.test(n)) return "a";
  return /^[aeiou]/i.test(n) ? "an" : "a";
}
