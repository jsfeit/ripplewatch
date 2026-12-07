import Link from "next/link";
import { fitTitle } from "@/lib/seo";
import { ArrowRight, Check, Sparkles, X } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { GuideLinks } from "@/components/marketing/guide-links";
import { cn } from "@/lib/utils";
import {
  TOOL_PROFILES,
  LEADER_NOTES,
  LONG_TAIL_NOTE,
  COVERAGE_HEATMAP,
  ASSISTANT_ACCESS,
  ASSISTANT_NOT_FOUND,
  type ToolProfile,
} from "@/lib/ci-market-research";

const description =
  "A survey of competitive intelligence tools: what each costs, what each tracks, and which now work inside your AI assistant. Prices and assistant access re-checked December 2026.";

// Search snippet copy. The hero paragraph keeps the shorter `description` above.
const metaDescription =
  "We re-checked 17 competitive intelligence tools on December 6, 2026: what each costs and which now work inside Claude or ChatGPT. Prices, MCP access and gaps.";

// Re-checked hourly so the buying-guide links appear once those posts are published.
export const revalidate = 3600;

export const metadata = {
  title: fitTitle("Competitive Intelligence Tools 2026: Prices and AI Agents"),
  description: metaDescription,
  alternates: { canonical: "/state-of-competitive-intelligence" },
  openGraph: {
    title: "Competitive Intelligence Tools 2026: Prices and AI Agents | Ripplewatch",
    description,
  },
  twitter: {
    card: "summary_large_image",
    title: "Competitive Intelligence Tools 2026: Prices and AI Agents | Ripplewatch",
    description,
  },
};


// Plain-language findings pulled from the coverage grid below, so the numbers on this page can never
// disagree with the grid. Ripplewatch's own row is left out: these describe the rest of the market.
function keyFindings() {
  const others = COVERAGE_HEATMAP.filter((row) => row.name !== "Ripplewatch");
  const total = others.length;
  const count = (key: keyof Omit<(typeof COVERAGE_HEATMAP)[number], "name">) => others.filter((row) => row[key]).length;
  return {
    total,
    pricing: count("pricing"),
    hiring: count("hiring"),
    reviews: count("reviews"),
    fundingNews: count("fundingNews"),
    crmDealData: count("crmDealData"),
    seoTraffic: count("seoTraffic"),
    profiled: TOOL_PROFILES.length,
    // Tools that show no price on the pages we read (custom quote, not published, or no price on the homepage).
    quoteOnly: TOOL_PROFILES.filter((tool) => /^(custom quote|not published|no price)/i.test(tool.pricing)).length,
    withAssistant: ASSISTANT_ACCESS.length,
  };
}

function profilesFor(tier: ToolProfile["tier"]) {
  return TOOL_PROFILES.filter((p) => p.tier === tier);
}

const AI_NATIVE_NAMES = [
  "Parano.ai",
  "Compttr",
  "Competely",
  "RivalSense",
  "Caelian",
  "Seeto",
  "Analook",
  "Outmano",
  "Steve",
];

function Cell({ on }: { on: boolean }) {
  return on ? (
    <Check className="mx-auto size-4 text-primary" />
  ) : (
    <span className="mx-auto block text-muted-foreground/40">–</span>
  );
}

export default function MarketResearchPage() {
  const midMarket = profilesFor("mid-market");

  return (
    <div className="mx-auto max-w-4xl px-6 py-20">
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-muted-foreground">
          Market research · updated December 2026
        </span>
        <h1 className="mt-6 text-4xl font-semibold tracking-tight text-balance">
          The state of competitive intelligence tools in 2026
        </h1>
        <p className="mt-4 text-muted-foreground">{description}</p>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: "The state of competitive intelligence tools in 2026",
            description,
            datePublished: "2026-07-01",
            dateModified: "2026-12-06",
            author: { "@type": "Person", name: "Jeremy Feit", url: "https://www.ripplewatch.ai/about" },
            publisher: { "@type": "Organization", name: "Ripplewatch", url: "https://www.ripplewatch.ai" },
            mainEntityOfPage: "https://www.ripplewatch.ai/state-of-competitive-intelligence",
            about: {
              "@type": "ItemList",
              name: "Competitive intelligence tools surveyed",
              itemListElement: TOOL_PROFILES.map((tool, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: tool.name,
                url: `https://${tool.domain}`,
              })),
            },
          }),
        }}
      />

      {(() => {
        const f = keyFindings();
        return (
          <Panel className="mx-auto mt-10 max-w-2xl p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Key findings</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed">
              <li>
                The interface is moving into the assistant: {f.withAssistant} of the {f.profiled} tools profiled below now describe an MCP server or
                a Claude or ChatGPT connection, from the cheapest newcomers to Crayon, Klue and AlphaSense.
              </li>
              <li>The market splits into three tiers: enterprise and category leaders, a mid-market tier, and a newer group of AI-native tools.</li>
              <li>
                Of the {f.total} other tools in the coverage grid below, {f.pricing} track competitor pricing and {f.hiring} track hiring.
                Review sentiment ({f.reviews}) and website traffic ({f.seoTraffic}) are covered by fewer.
              </li>
              <li>
                Only {f.crmDealData} of the {f.total} connect to deal data from a CRM, which is how a finding gets weighed against the deals a team
                actually wins and loses.
              </li>
              <li>
                {f.quoteOnly} of the {f.profiled}{" "}
                tools profiled below show no price on the pages we read, so a buyer can&apos;t see one without
                talking to sales.
              </li>
            </ul>
            <p className="mt-3 text-xs text-muted-foreground">Prices and assistant access re-read from each company&apos;s own site on December 6, 2026. The coverage grid is from July 2026 with December additions, and the tool summaries are from July.</p>
          </Panel>
        );
      })()}

      <section className="mx-auto mt-16 max-w-2xl">
        <h2 className="text-2xl font-semibold tracking-tight">The interface is moving into the assistant</h2>
        <p className="mt-3 leading-relaxed text-muted-foreground">
          When we re-read the sites of the {TOOL_PROFILES.length} tools profiled here on December 6, 2026,{" "}
          {ASSISTANT_ACCESS.length} of them described an MCP server or a Claude or ChatGPT connection. MCP, the Model Context
          Protocol, is the open standard that lets an assistant call outside tools. It turns a monitoring product into
          something you ask in a chat instead of something you log into.
        </p>
        <ul className="mt-5 space-y-2 text-sm leading-relaxed text-muted-foreground">
          {ASSISTANT_ACCESS.map((tool) => (
            <li key={tool.name} className="flex gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>
                <strong className="text-foreground">{tool.name}:</strong> {tool.how}.
              </span>
            </li>
          ))}
          <li className="flex gap-2">
            <Check className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong className="text-foreground">Ripplewatch (ours):</strong> a remote MCP connector for Claude, ChatGPT and Cursor
              that holds your deal history.
            </span>
          </li>
        </ul>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Outside this list, Clozd, which runs win/loss interviews, describes AI-assisted interviews and its own MCP. Pages that did
          not describe an assistant connection: {ASSISTANT_NOT_FOUND.join(", ")}.
        </p>

        <h3 className="mt-10 text-lg font-semibold tracking-tight">What stays different once everyone is in the chat</h3>
        <p className="mt-3 leading-relaxed text-muted-foreground">
          When every tool can be reached from Claude, the connection stops being the point. Three things still separate them.
        </p>
        <ul className="mt-4 space-y-3 leading-relaxed text-muted-foreground">
          <li>
            <strong className="text-foreground">Memory.</strong> A chat reads a page once. A tool that checks it every day and keeps
            what it saw can tell you what changed since last month. Ask any vendor how far back its history goes.
          </li>
          <li>
            <strong className="text-foreground">Your deals.</strong> A connector that returns the same feed to everyone saves you a tab.
            One that knows which competitors you lose to can say which move matters. In the coverage grid below, only{" "}
            {COVERAGE_HEATMAP.filter((row) => row.name !== "Ripplewatch" && row.crmDealData).length} of the{" "}
            {COVERAGE_HEATMAP.length - 1} other tools connect to deal data at all.
          </li>
          <li>
            <strong className="text-foreground">Who starts the conversation.</strong> Most connectors wait to be asked. A digest or an
            alert still earns its place for the things you would never think to ask about.
          </li>
        </ul>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          The limit of this list: we read each company&apos;s own description, not the product. A listed connection says it exists, not how
          deep it goes, and we have not tested every one.
        </p>
      </section>

      <GuideLinks className="mx-auto mt-10 max-w-2xl" />

      <section className="mt-20">
        <h2 className="text-2xl font-semibold tracking-tight">Three tiers of the market</h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">
          Competitive intelligence tooling roughly splits into three tiers. At the top, enterprise
          research platforms like <strong className="text-foreground">AlphaSense</strong> and category
          leaders like <strong className="text-foreground">Crayon</strong> and{" "}
          <strong className="text-foreground">Klue</strong> serve larger sales and product-marketing
          orgs with analyst-grade research and battlecard workflows. Below that sits a mid-market tier
          (tools like Kompyte, Contify, Similarweb, Owler, and LinkedIn Sales Navigator), priced for
          teams with a real budget but not enterprise scale, custom quotes and a sales process included.
          And further down, a crowded new wave of cheap, AI-native monitoring tools has emerged in the
          last two years. Across all three tiers the newest feature is the same one: a way to ask from inside Claude or ChatGPT.
        </p>
      </section>

      <section className="mt-16 rounded-2xl border border-primary/25 bg-primary/[0.03] p-8">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
          <Sparkles className="size-3.5" />
          Where Ripplewatch fits
        </div>
        <p className="mt-3 max-w-2xl leading-relaxed text-foreground">
          Ripplewatch is built for the SMB and early-stage teams the mid-market tier below was never
          priced for: transparent pricing and, via Ripplewatch, self-serve setup with no
          minimum contract or sales call, while still scoring every signal against your own context
          instead of just surfacing raw changes.
        </p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="rounded-xl border border-primary/40 bg-card p-5 shadow-sm shadow-primary/10">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-medium text-primary">Ripplewatch</h3>
              <span className="text-xs text-muted-foreground">
                $29/mo plus usage, self-serve
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Every signal scored against your own positioning, ICP, and actual lost-deal and churn
              history, not a generic severity scale. With Ripplewatch, there&apos;s no sales
              call and no onboarding project: connect your competitors and you&apos;re live in
              minutes, at a price you can see before you talk to anyone.
            </p>
          </div>
          {midMarket.map((tool) => (
            <Panel key={tool.name} className="p-5">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-medium">{tool.name}</h3>
                <span className="text-xs text-muted-foreground">{tool.pricing}</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{tool.summary}</p>
            </Panel>
          ))}
        </div>
      </section>

      <section className="mt-16">
        <h2 className="text-lg font-medium text-muted-foreground">Category leaders</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          At the top of the market, <strong className="text-foreground">Crayon</strong> and{" "}
          <strong className="text-foreground">Klue</strong> serve larger sales and
          product-marketing orgs with analyst-grade research and battlecard workflows, and{" "}
          <strong className="text-foreground">AlphaSense</strong> covers enterprise financial
          research; all three are custom-quoted and sales-led, a different buyer than Ripplewatch is
          built for today. {LEADER_NOTES.crayon} {LEADER_NOTES.klue} {LEADER_NOTES.alphaSense}
        </p>
      </section>

      <section className="mt-16">
        <h2 className="text-lg font-medium text-muted-foreground">AI-native and lean</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Further down market, a crowded new wave has emerged in the last two years, most starting under
          $100/mo and leaning on AI generation instead of an analyst team: {AI_NATIVE_NAMES.join(", ")}.
        </p>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">{LONG_TAIL_NOTE}</p>
      </section>

      <section className="mt-16">
        <h2 className="text-lg font-medium text-muted-foreground">Where G2, Gartner, Capterra, and TrustRadius fit</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          None of the tools above are review platforms, and none of the review sites are monitoring
          tools, so they&apos;re not really competing with each other. G2, Gartner Peer Insights,
          Capterra, and TrustRadius aggregate buyer ratings and are genuinely useful for a first-pass
          shortlist of vendors in this category. They don&apos;t track what a specific competitor
          changes day to day, and they can&apos;t tell you why your company specifically is losing
          deals, since a review is a snapshot of general sentiment, not a live feed. We wrote about
          that distinction in more depth in{" "}
          <Link href="/blog/g2-vs-gartner-vs-building-your-own-win-loss-process" className="text-primary hover:underline">
            G2 vs. Gartner vs. building your own win/loss process
          </Link>
          .
        </p>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-semibold tracking-tight">The anatomy of a CI dashboard</h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">
          Across all 20+ tools surveyed, four structural elements recur; almost every product is some
          arrangement of these.
        </p>
        <div className="mt-6 space-y-5">
          {[
            {
              title: "A per-competitor feed",
              body: "A list or set of cards, one per tracked competitor, as the primary navigation structure, nearly universal from Crayon's Compete Hub to Owler's company profiles.",
            },
            {
              title: "A reverse-chronological change stream",
              body: "Signals ordered newest-first: pricing changes, launches, hiring spikes. The raw material every tool starts from, whether shown continuously or bundled into a digest.",
            },
            {
              title: "A \"why it matters\" layer (sometimes)",
              body: "Present in Crayon's Sparks, Caelian's priority scoring, Outmano's per-angle AI summaries. Absent in pure data terminals like Similarweb and Owler, which leave interpretation to the human reading it.",
            },
            {
              title: "A discrete output artifact",
              body: "Battlecards (Crayon, Klue, Kompyte), PDF reports (Compttr, Seeto), or a Monday email (Outmano). The dashboard itself is often just scaffolding toward this exportable end product.",
            },
          ].map((item, i) => (
            <div key={item.title} className="flex gap-4">
              <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                {i + 1}
              </div>
              <div>
                <h3 className="font-medium">{item.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-semibold tracking-tight">Data coverage, at a glance</h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">
          What each tool actually tracks, compiled from public pricing and product pages in July 2026. In December 2026 we added 14 cells where a company&apos;s own site describes coverage the grid had missed, and removed none: a homepage that doesn&apos;t mention a feature isn&apos;t proof it&apos;s absent.
        </p>
        <p className="mt-4 text-xs text-muted-foreground sm:hidden">Swipe to see the full table →</p>
        <div className="mt-2 overflow-x-auto rounded-xl border border-border sm:mt-6">
          <table className="w-full min-w-[640px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/40 text-left">
                <th className="sticky left-0 z-10 bg-secondary/40 p-3 font-medium">Tool</th>
                <th className="p-3 text-center font-medium">Pricing</th>
                <th className="p-3 text-center font-medium">Features</th>
                <th className="p-3 text-center font-medium">SEO/Traffic</th>
                <th className="p-3 text-center font-medium">Hiring</th>
                <th className="p-3 text-center font-medium">Reviews</th>
                <th className="p-3 text-center font-medium">Social</th>
                <th className="p-3 text-center font-medium">Funding/News</th>
                <th className="p-3 text-center font-medium">CRM/Deal</th>
              </tr>
            </thead>
            <tbody>
              {COVERAGE_HEATMAP.map((row, i) => {
                const isRipplewatch = row.name === "Ripplewatch";
                return (
                <tr
                  key={row.name}
                  className={cn(
                    "border-b border-border last:border-0",
                    isRipplewatch ? "bg-primary/[0.06]" : i % 2 === 1 && "bg-secondary/20"
                  )}
                >
                  <td
                    className={cn(
                      "sticky left-0 z-10 p-3 font-medium",
                      isRipplewatch ? "bg-primary/[0.06] text-primary" : i % 2 === 1 ? "bg-secondary/20" : "bg-background"
                    )}
                  >
                    {row.name}
                  </td>
                  <td className="p-3"><Cell on={row.pricing} /></td>
                  <td className="p-3"><Cell on={row.features} /></td>
                  <td className="p-3"><Cell on={row.seoTraffic} /></td>
                  <td className="p-3"><Cell on={row.hiring} /></td>
                  <td className="p-3"><Cell on={row.reviews} /></td>
                  <td className="p-3"><Cell on={row.social} /></td>
                  <td className="p-3"><Cell on={row.fundingNews} /></td>
                  <td className="p-3"><Cell on={row.crmDealData} /></td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-16 rounded-2xl border border-border bg-secondary/30 p-8">
        <h2 className="text-2xl font-semibold tracking-tight">What&apos;s still missing</h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">
          Ripplewatch&apos;s core bet, score signals for relevance, not just severity, isn&apos;t entirely
          unprecedented. A few tools have started reaching for it:
        </p>
        <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
          <li className="flex gap-2">
            <X className="mt-0.5 size-4 shrink-0 text-muted-foreground/60" />
            <span>
              <strong className="text-foreground">Caelian&apos;s P0/P1/P2 framework</strong>: a generic
              severity scale, not tied to the reader&apos;s own business context.
            </span>
          </li>
          <li className="flex gap-2">
            <X className="mt-0.5 size-4 shrink-0 text-muted-foreground/60" />
            <span>
              <strong className="text-foreground">RivalSense&apos;s downvote button</strong>: genuine
              feedback-loop personalization, but reactive: it learns what you don&apos;t want only after
              you&apos;ve told it, not upfront from your context.
            </span>
          </li>
          <li className="flex gap-2">
            <X className="mt-0.5 size-4 shrink-0 text-muted-foreground/60" />
            <span>
              <strong className="text-foreground">Klue&apos;s Ask Klue</strong>: answers drawn strictly
              from validated internal data, a trust mechanism rather than a relevance-to-you mechanism.
            </span>
          </li>
          <li className="flex gap-2">
            <X className="mt-0.5 size-4 shrink-0 text-muted-foreground/60" />
            <span>
              <strong className="text-foreground">Crayon&apos;s Sparks</strong>: importance-scoring that
              filters noise before it reaches the dashboard, but general-purpose rather than keyed to a
              specific customer&apos;s lost-deal history.
            </span>
          </li>
        </ul>
        <p className="mt-5 max-w-2xl leading-relaxed text-muted-foreground">
          None of these tie a signal&apos;s priority to the specific reasons a given company has actually
          lost deals or churned customers. That&apos;s the gap Ripplewatch is built around: an AI that reads
          every signal against your own positioning, ICP, and deal history, and tells you why it matters
          before you ever have to ask.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Link href="/pricing" className={buttonVariants()}>
            Get started
            <ArrowRight className="size-4" />
          </Link>
          <Link href="/competitive-intelligence-quiz" className="text-sm text-primary hover:underline">
            Or take the 2-minute competitive intelligence questionnaire
          </Link>
        </div>
      </section>

      <p className="mt-16 text-center text-xs text-muted-foreground">
        Compiled from public pricing pages, product marketing, and review aggregators, July 2026.
        Corrections welcome at{" "}
        <a href="mailto:hello@ripplewatch.ai" className="text-primary hover:underline">
          hello@ripplewatch.ai
        </a>
        .
      </p>
    </div>
  );
}
