import { FreeReadTool } from "@/components/marketing/free-read-tool";

// Short version for search results and share cards; the page itself says more below.
const description = "Name up to three competitors. Ripplewatch reads their pricing, hiring and news and tells you who is heating up. About a minute, no card.";
const intro =
  "Name up to three competitors. Watch Ripplewatch read their pricing (with a year of history), hiring and news, then tell you who is heating up and who is cooling off. Connect your won and lost deals later to see which moves are costing you.";

export const metadata = {
  title: "Free competitor read",
  description,
  alternates: { canonical: "/free-read" },
  openGraph: { title: "Free competitor read | Ripplewatch", description, images: ["/opengraph-image"] },
  twitter: { card: "summary_large_image" as const, title: "Free competitor read | Ripplewatch", description, images: ["/opengraph-image"] },
};

export default function FreeReadPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-16 sm:py-20">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-wide text-primary">Free, about a minute</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Who&apos;s heating up, who&apos;s cooling off, and what changed?
        </h1>
        <p className="mt-4 text-muted-foreground">{intro}</p>
      </div>
      <div className="mt-10">
        <FreeReadTool />
      </div>

      <section className="mt-16 space-y-6 text-sm leading-relaxed text-muted-foreground">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground">What the free read does</h2>
          <p className="mt-2">
            You tell it what you sell and name up to three competitors by website. Ripplewatch then looks at each one the way
            it does for its customers: the pricing page and what it said about a year ago, the open job listings, recent news
            and funding, and what people are saying on Reddit and Hacker News. It puts those together into a short read for
            each competitor and says which one is heating up, which is cooling off, and which is holding steady.
          </p>
        </div>
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground">What you get back</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>A call on each competitor: heating up, cooling off, steady, or not enough to tell.</li>
            <li>What changed, in a sentence, with the evidence it came from.</li>
            <li>Why it matters for what you sell, and one thing you could do about it.</li>
            <li>A question worth answering from your own won and lost deals.</li>
          </ul>
          <p className="mt-2">A copy is emailed to you, so you can forward it to your team.</p>
        </div>
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground">What it can&apos;t tell you</h2>
          <p className="mt-2">
            The free read only sees what is public. It does not know which competitors cost you deals, because it has not seen
            your deals. That part comes when you connect Ripplewatch to Claude or ChatGPT and tell it how recent deals went:
            it then checks each competitor move against the deals you won and lost and scores every competitor on a Momentum
            scale from -100 to +100. Some pricing pages hide their prices or block automated reads, and when that happens the
            read says so instead of guessing.
          </p>
        </div>
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground">What it costs</h2>
          <p className="mt-2">
            The read is free and needs no card. If you want Ripplewatch to keep watching, you can start with $10 of free
            credit, no card, one trial per person. After that it is $29 a month plus a usage balance you prepay for, with a
            30-day money-back guarantee on the subscription.
          </p>
        </div>
      </section>
    </div>
  );
}
