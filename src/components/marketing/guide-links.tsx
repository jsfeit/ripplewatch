import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPost } from "@/lib/posts";

// The two buying guides that the comparison, alternatives and market-survey pages point to. Each link only renders once
// its post exists in the blog table, so these pages can ship before the posts go live and never link to a missing page.
// The pages that use this re-check hourly (revalidate), so the links appear on their own after a post is published.
const GUIDES = [
  { slug: "best-competitive-intelligence-tools-for-startups", blurb: "Tools grouped by the job they do, and which a small team can skip." },
  { slug: "klue-alternatives-for-small-teams", blurb: "What to use instead of Klue, by what you actually need." },
];

export async function GuideLinks({ className = "" }: { className?: string }) {
  const posts = await Promise.all(GUIDES.map((g) => getPost(g.slug)));
  const shown = GUIDES.map((g, i) => ({ ...g, post: posts[i] })).filter((g) => g.post);
  if (shown.length === 0) return null;
  return (
    <aside className={`rounded-xl border border-border bg-secondary/30 p-5 ${className}`}>
      <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Comparing tools? Start here</h2>
      <ul className="mt-3 space-y-3">
        {shown.map((g) => (
          <li key={g.slug}>
            <Link href={`/blog/${g.slug}`} className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline">
              {g.post!.title}
              <ArrowRight className="size-3.5" />
            </Link>
            <p className="mt-0.5 text-sm text-muted-foreground">{g.blurb}</p>
          </li>
        ))}
      </ul>
    </aside>
  );
}
