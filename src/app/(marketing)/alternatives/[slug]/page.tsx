import type { Metadata } from "next";
import { aOrAn, fitTitle } from "@/lib/seo";
import { notFound } from "next/navigation";
import Link from "next/link";
import { } from "lucide-react";
import { COMPARISONS, getComparison } from "@/lib/comparisons";
import { QuizCta } from "@/components/marketing/quiz-cta";
import { TrialCta } from "@/components/marketing/trial-cta";
import { GuideLinks } from "@/components/marketing/guide-links";
import { TIERS } from "@/lib/tiers";
import { CONNECT_BASE_FEE_USD, CONNECT_MIN_FUNDING_USD } from "@/lib/connect-pricing";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

// Re-checked hourly so the buying-guide links appear once those posts are published.
export const revalidate = 3600;

export function generateStaticParams() {
  return COMPARISONS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = getComparison(slug);
  if (!entry) return {};

  // Plural because that is what people type ("seeto.ai alternatives"), per Search Console, 2026-12-30.
  let title = `${entry.name} alternatives: self-serve, from $${CONNECT_BASE_FEE_USD}/mo`;
  let description = `${aOrAn(entry.name) === "an" ? "An" : "A"} ${entry.name} alternative that lives in Claude and ChatGPT, scores each change against your deals, and publishes its price: $${CONNECT_BASE_FEE_USD}/month plus usage.`;

  // Outmano gets ~1,000 impressions a month for "outmano alternatives" and no clicks, so its snippet
  // names the search term and the price gap. $79 is Outmano's own listed starting price, read on
  // 2026-12-06; update this line when its pricing is re-checked.
  if (entry.slug === "outmano") {
    title = `Outmano alternatives: $${CONNECT_BASE_FEE_USD}/mo plus usage vs $79/mo`;
    description = `Outmano lists from $79 a month for 5 competitors. Ripplewatch is $${CONNECT_BASE_FEE_USD} a month plus usage, works in Claude and ChatGPT, and scores changes against your deals.`;
  }

  return {
    title: fitTitle(title),
    description,
    alternates: { canonical: `/alternatives/${entry.slug}` },
    openGraph: { title: `${title} | Ripplewatch`, description },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Ripplewatch`,
      description,
    },
  };
}

export default async function AlternativePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = getComparison(slug);
  if (!entry) notFound();

  const faqs = [
    { q: `Why look for ${aOrAn(entry.name)} ${entry.name} alternative?`, a: entry.switchGain },
    { q: `What does ${entry.name} do well?`, a: entry.whatTheyDoWell },
    {
      q: `Is Ripplewatch self-serve, and what does it cost?`,
      a: `Yes. There is no sales call. Pricing is published: a $${CONNECT_BASE_FEE_USD} per month platform fee plus a prepaid balance (from $${CONNECT_MIN_FUNDING_USD}) that pays for usage, and unused balance can be refunded.`,
    },
    { q: `When should I stay with ${entry.name}?`, a: entry.switchConsider },
  ];
  const related = COMPARISONS.filter((c) => c.slug !== entry.slug && ["kompyte", "crayon", "klue", "valona-intelligence"].includes(c.slug));

  return (
    <div className="mx-auto max-w-3xl px-6 py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: "Ripplewatch",
            applicationCategory: "BusinessApplication",
            operatingSystem: "Web",
            description: `Looking for ${aOrAn(entry.name)} ${entry.name} alternative? Ripplewatch watches every competitor every day and scores their Momentum against your deals, with pricing published up front.`,
            offers: TIERS.map((tier) => ({
              "@type": "Offer",
              name: tier.name,
              price: String(tier.monthlyUsd),
              priceCurrency: "USD",
              description: tier.tagline,
            })),
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: APP_URL },
              { "@type": "ListItem", position: 2, name: "Alternatives", item: `${APP_URL}/alternatives` },
              {
                "@type": "ListItem",
                position: 3,
                name: `${entry.name} Alternative`,
                item: `${APP_URL}/alternatives/${entry.slug}`,
              },
            ],
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          }),
        }}
      />
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-muted-foreground">
          {entry.name} alternative
        </span>
        <h1 className="mt-6 text-4xl font-semibold tracking-tight text-balance">
          Looking for a {entry.name} alternative?
        </h1>
        <p className="mt-4 text-muted-foreground">{entry.tagline}</p>
        <div className="mt-6">
          <TrialCta />
        </div>
      </div>

      <div className="mt-12 overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-secondary/50 text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium"> </th>
              <th className="px-4 py-3 font-medium">Ripplewatch</th>
              <th className="px-4 py-3 font-medium">{entry.name}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border align-top">
            <tr>
              <th className="px-4 py-3 font-medium">Best for</th>
              <td className="px-4 py-3 text-muted-foreground">Small teams who want to see what changed at competitors and what to do about it, without an enterprise rollout</td>
              <td className="px-4 py-3 text-muted-foreground">{entry.bestFor}</td>
            </tr>
            <tr>
              <th className="px-4 py-3 font-medium">How changes are prioritized</th>
              <td className="px-4 py-3 text-muted-foreground">Scored against your positioning and your win/loss history</td>
              <td className="px-4 py-3 text-muted-foreground">{entry.howPrioritized}</td>
            </tr>
            <tr>
              <th className="px-4 py-3 font-medium">Where you use it</th>
              <td className="px-4 py-3 text-muted-foreground">Inside Claude, ChatGPT, Cursor and other assistants over MCP, plus Slack</td>
              <td className="px-4 py-3 text-muted-foreground">
                {entry.connectsToAssistants ? "Its own product, plus a connection to AI assistants" : "Its own product"}
              </td>
            </tr>
            <tr>
              <th className="px-4 py-3 font-medium">Pricing</th>
              <td className="px-4 py-3 text-muted-foreground">${CONNECT_BASE_FEE_USD}/month plus a prepaid balance from ${CONNECT_MIN_FUNDING_USD}, published</td>
              <td className="px-4 py-3 text-muted-foreground">
                See <span className="font-medium">{entry.domain}</span> for current pricing
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="mt-16 space-y-10">
        <div>
          <h2 className="text-lg font-medium">What you&apos;d gain by switching</h2>
          <p className="mt-2 leading-relaxed text-muted-foreground">{entry.switchGain}</p>
        </div>
        <div>
          <h2 className="text-lg font-medium">What to consider before switching</h2>
          <p className="mt-2 leading-relaxed text-muted-foreground">{entry.switchConsider}</p>
        </div>
        <div>
          <h2 className="text-lg font-medium">What to look for in a {entry.name} alternative</h2>
          <ul className="mt-3 space-y-3 text-muted-foreground">
            <li className="flex gap-2">
              <span className="text-primary">·</span>
              <span>
                <span className="font-medium text-foreground">Relevance scoring tied to your business</span>,
                not a generic severity or priority scale that rates the same signal the same way for every
                company reading it.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-primary">·</span>
              <span>
                <span className="font-medium text-foreground">Fast, self-serve setup</span>: you should be
                able to sign up yourself and be running on your own competitors in minutes, with no sales
                call first.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-primary">·</span>
              <span>
                <span className="font-medium text-foreground">Transparent, published pricing</span> instead
                of a &quot;contact us&quot; page that hides what you&apos;ll actually pay.
              </span>
            </li>
          </ul>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            Ripplewatch does all of these. If it turns out not to be for you, the $29 comes back within 30
            days.
          </p>
        </div>
      </div>

      <div className="mt-16">
        <h2 className="text-lg font-medium">Questions about switching from {entry.name}</h2>
        <dl className="mt-4 space-y-5">
          {faqs.map((f) => (
            <div key={f.q}>
              <dt className="font-medium">{f.q}</dt>
              <dd className="mt-1 leading-relaxed text-muted-foreground">{f.a}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-16 rounded-xl border border-dashed border-border p-6 text-center">
        <p className="text-sm text-muted-foreground">
          Not sure yet? You get 30 days to decide, and the $29 plus any balance you haven&apos;t used comes back if it&apos;s not for you.{" "}
          <Link href="/pricing" className="font-medium text-primary hover:underline">
            See pricing and the refund terms
          </Link>
          .
        </p>
      </div>

      <GuideLinks className="mx-auto mt-16 max-w-2xl" />

      <div className="mt-10 space-y-3 text-center">
        <TrialCta />
        <QuizCta variant="inline" />
        <p className="text-sm text-muted-foreground">
          Prefer a feature-by-feature breakdown?{" "}
          <Link href={`/compare/${entry.slug}`} className="text-primary hover:underline">
            See Ripplewatch vs. {entry.name} in detail
          </Link>
          .
        </p>
        {related.length > 0 ? (
          <p className="text-sm text-muted-foreground">
            Also comparing:{" "}
            {related.map((c, i) => (
              <span key={c.slug}>
                {i > 0 ? ", " : ""}
                <Link href={`/alternatives/${c.slug}`} className="text-primary hover:underline">
                  {c.name}
                </Link>
              </span>
            ))}
          </p>
        ) : null}
      </div>
    </div>
  );
}
