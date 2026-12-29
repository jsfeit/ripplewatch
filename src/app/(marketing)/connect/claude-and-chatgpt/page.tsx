import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DemoVideo } from "@/components/marketing/demo-video";
import { JsonLd, breadcrumbs } from "@/components/marketing/json-ld";
import { buttonVariants } from "@/components/ui/button";
import { CHATGPT_PLUGIN_URL, CLAUDE_DIRECTORY_URL, CONNECT_EXAMPLES, CONNECT_MCP_URL, CONNECT_NAME } from "@/lib/connect";
import { CONNECT_BASE_FEE_USD, CONNECT_MIN_FUNDING_USD, CONNECT_TRIAL_CREDIT_USD } from "@/lib/connect-pricing";

const description =
  "Connect Ripplewatch to Claude, ChatGPT, Claude Code or Cursor over MCP: the server URL, the steps for each, and what to ask first.";

export const metadata = {
  title: { absolute: "Connect Ripplewatch to Claude, ChatGPT or Cursor" },
  description,
  alternates: { canonical: "/connect/claude-and-chatgpt" },
  openGraph: { title: "Connect Ripplewatch to Claude, ChatGPT or Cursor | Ripplewatch", description, images: ["/opengraph-image"] },
  twitter: {
    card: "summary_large_image",
    title: "Connect Ripplewatch to Claude, ChatGPT or Cursor | Ripplewatch",
    description,
    images: ["/opengraph-image"],
  },
};

const SITE = "https://www.ripplewatch.ai";

// One-click install for Cursor: the deeplink carries the server config as base64. Same link the
// in-app connect step uses, so a visitor who hasn't signed up yet can still try it.
const CURSOR_INSTALL_LINK = `cursor://anysphere.cursor-deeplink/mcp/install?name=ripplewatch&config=${Buffer.from(
  JSON.stringify({ url: CONNECT_MCP_URL })
).toString("base64")}`;
const CURSOR_CONFIG = JSON.stringify({ mcpServers: { ripplewatch: { url: CONNECT_MCP_URL } } }, null, 2);

// Mirrors the numbered steps on the page. Search engines no longer show HowTo
// rich results, but assistants that read structured data use it to lift steps.
const HOW_TO = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "Connect Ripplewatch to Claude, ChatGPT or Cursor over MCP",
  description,
  totalTime: "PT2M",
  tool: [{ "@type": "HowToTool", name: `MCP server URL: ${CONNECT_MCP_URL}` }],
  step: [
    { "@type": "HowToStep", name: "Add Ripplewatch from the Claude directory", text: `Open ${CLAUDE_DIRECTORY_URL} and add it. To add it by hand instead, go to Settings, then Connectors, then Add custom connector, name it Ripplewatch and paste ${CONNECT_MCP_URL}.` },
    { "@type": "HowToStep", name: "Sign in and approve", text: "Sign in to Ripplewatch and approve the connection when it asks." },
    { "@type": "HowToStep", name: "Ask your first question", text: "Ask what changed with your competitors this week, or ask it to start with Ripplewatch." },
  ],
};

const DEMO_VIDEO_ID = "fMO0-pta3js";
const DEMO_VIDEO_TITLE = "Ripplewatch in ChatGPT: your competitive analyst in about a minute";

const VIDEO_LD = {
  "@context": "https://schema.org",
  "@type": "VideoObject",
  name: DEMO_VIDEO_TITLE,
  description:
    "Add Ripplewatch from ChatGPT's plugin directory, sign in and approve, ask for this week's competitive briefing, and log a lost deal. Shown with a sample company.",
  thumbnailUrl: `${SITE}/video/chatgpt-demo-poster.jpg`,
  uploadDate: "2026-11-11",
  duration: "PT1M7S",
  embedUrl: `https://www.youtube-nocookie.com/embed/${DEMO_VIDEO_ID}`,
};

export default function ConnectGuidePage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-20">
      <JsonLd data={HOW_TO} />
      <JsonLd data={VIDEO_LD} />
      <JsonLd
        data={breadcrumbs(SITE, [
          { name: "Product", path: "/connect" },
          { name: "Connect to Claude, ChatGPT or Cursor", path: "/connect/claude-and-chatgpt" },
        ])}
      />
      <h1 className="text-3xl font-semibold tracking-tight text-balance">Connect Ripplewatch to Claude, ChatGPT or Cursor</h1>
      <p className="mt-4 leading-relaxed text-muted-foreground">
        {CONNECT_NAME} is an MCP server. MCP, the Model Context Protocol, is the open standard that lets an AI assistant
        call outside tools, so once Ripplewatch is added you ask about your competitors in the chat you already have
        open. Setup takes about two minutes and works the same way in any assistant that supports remote MCP servers.
      </p>

      <div className="mt-8">
        <DemoVideo videoId={DEMO_VIDEO_ID} title={DEMO_VIDEO_TITLE} poster="/video/chatgpt-demo-poster.jpg" />
        <p className="mt-2 text-sm text-muted-foreground">
          67 seconds: adding Ripplewatch in ChatGPT, asking for a briefing, and logging a deal. Shown with a sample
          company.
        </p>
      </div>

      <h2 className="mt-12 text-xl font-semibold tracking-tight">What you need</h2>
      <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-muted-foreground">
        <li>
          A {CONNECT_NAME} account. It starts with ${CONNECT_TRIAL_CREDIT_USD} of free credit and no card, then costs ${CONNECT_BASE_FEE_USD} a month plus usage you prepay for, from $
          {CONNECT_MIN_FUNDING_USD}.{" "}
          <Link href="/onboarding?path=connect" className="text-primary hover:underline">
            Get started
          </Link>
          .
        </li>
        <li>
          The server URL, which is the same in every assistant:{" "}
          <code className="rounded bg-secondary px-1.5 py-0.5 text-sm text-foreground">{CONNECT_MCP_URL}</code>. Use it
          exactly, including the <code>www</code>.
        </li>
      </ul>

      <h2 id="claude" className="mt-12 text-xl font-semibold tracking-tight">Claude</h2>
      <ol className="mt-4 list-decimal space-y-2 pl-5 leading-relaxed text-muted-foreground">
        <li>
          Open{" "}
          <a
            href={CLAUDE_DIRECTORY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-foreground"
          >
            Ripplewatch in Claude&apos;s directory
          </a>{" "}
          and add it.
        </li>
        <li>Sign in to Ripplewatch and approve the connection when it asks.</li>
      </ol>
      <p className="mt-4 leading-relaxed text-muted-foreground">
        If you&apos;d rather add it by hand, or your workspace needs an admin to allow it, this is the manual route:
      </p>
      <ol className="mt-3 list-decimal space-y-2 pl-5 leading-relaxed text-muted-foreground">
        <li>In Claude, go to Settings, then Connectors, then Add custom connector.</li>
        <li>Name it Ripplewatch and paste the server URL above.</li>
        <li>Sign in to Ripplewatch and approve the connection when it asks.</li>
      </ol>
      <p className="mt-4 leading-relaxed text-muted-foreground">
        If the sign-in window doesn&apos;t open, connect with an API key instead. Create a key in Ripplewatch under
        Settings, then in the same Claude dialog open the advanced options, set authentication to &quot;No sign-in&quot;,
        and add a header named <code>Authorization</code> with the value <code>Bearer</code> followed by your key. Keep
        the key private: it can read your competitive intelligence and log deals on your account.
      </p>

      <h2 id="chatgpt" className="mt-12 text-xl font-semibold tracking-tight">ChatGPT</h2>
      <ol className="mt-4 list-decimal space-y-2 pl-5 leading-relaxed text-muted-foreground">
        <li>
          Open{" "}
          <a
            href={CHATGPT_PLUGIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-foreground"
          >
            Ripplewatch in ChatGPT&apos;s plugin directory
          </a>{" "}
          and add it.
        </li>
        <li>Sign in to Ripplewatch and approve the connection.</li>
      </ol>
      <p className="mt-4 leading-relaxed text-muted-foreground">
        If you&apos;d rather add it by hand, or your workspace needs an admin to approve it, this is the manual route:
      </p>
      <ol className="mt-3 list-decimal space-y-2 pl-5 leading-relaxed text-muted-foreground">
        <li>In ChatGPT, open Plugins and use the + button to add a custom MCP server.</li>
        <li>Paste the server URL above and choose OAuth if it asks how to authenticate.</li>
        <li>Sign in to Ripplewatch and approve the connection.</li>
      </ol>
      <p className="mt-4 leading-relaxed text-muted-foreground">
        Whether you can add a custom MCP server depends on your ChatGPT plan and workspace settings. OpenAI&apos;s help
        center currently lists full support for Business, Enterprise and Edu workspaces, with more limited read access on
        some other plans, and an admin may need to enable it. On a read-only connection, logging deals won&apos;t work.
        If you don&apos;t see the option, your plan or workspace may not allow it yet. ChatGPT signs in through
        Ripplewatch instead of using an API key.
      </p>

      <h2 id="cursor" className="mt-12 text-xl font-semibold tracking-tight">Cursor</h2>
      <ol className="mt-4 list-decimal space-y-2 pl-5 leading-relaxed text-muted-foreground">
        <li>
          Click <strong className="font-medium text-foreground">Add to Cursor</strong> below. Cursor opens and asks you
          to confirm the install.
        </li>
        <li>Sign in to Ripplewatch and approve the connection when Cursor opens the browser.</li>
        <li>Open a chat in Cursor and ask what changed with your competitors this week.</li>
      </ol>
      <p className="mt-4">
        <a href={CURSOR_INSTALL_LINK} className={buttonVariants({ variant: "outline" })}>
          Add to Cursor
        </a>
      </p>
      <p className="mt-4 leading-relaxed text-muted-foreground">
        If the button does nothing, add it by hand: open Cursor&apos;s MCP settings and paste this into{" "}
        <code>mcp.json</code>.
      </p>
      <pre className="mt-3 overflow-x-auto rounded-md border border-border bg-secondary/40 px-4 py-3 text-sm">
        <code>{CURSOR_CONFIG}</code>
      </pre>

      <p className="mt-4 leading-relaxed text-muted-foreground">
        Ripplewatch is also listed in{" "}
        <a
          href="https://cursor.directory/plugins/ripplewatch"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 hover:text-foreground"
        >
          Cursor Directory
        </a>
        .
      </p>

      <h2 className="mt-12 text-xl font-semibold tracking-tight">Claude Code and other developer tools</h2>
      <p className="mt-4 leading-relaxed text-muted-foreground">
        Tools that can&apos;t open a sign-in window connect with an API key sent as a bearer token. Create a key in
        Ripplewatch under Settings. In Claude Code:
      </p>
      <pre className="mt-3 overflow-x-auto rounded-md border border-border bg-secondary/40 px-4 py-3 text-sm">
        <code>{`claude mcp add --transport http ripplewatch ${CONNECT_MCP_URL} \\
  --header "Authorization: Bearer rw_live_..."`}</code>
      </pre>

      <h2 className="mt-12 text-xl font-semibold tracking-tight">What to ask first</h2>
      <p className="mt-4 leading-relaxed text-muted-foreground">
        Ripplewatch also adds ready-made prompts to your assistant&apos;s own prompt menu, all starting with
        &quot;Ripplewatch:&quot; (weekly briefing, who&apos;s heating up, what&apos;s costing you deals, log a deal and more).
        Where your assistant shows them depends on the app; in Claude, look under the + button. For the full picture,
        including how to get your win/loss data in and what momentum means, see{" "}
        <Link href="/connect/guide" className="text-primary hover:underline">
          how to get the most out of Ripplewatch
        </Link>
        .
      </p>
      <ul className="mt-4 space-y-3">
        {CONNECT_EXAMPLES.map((q) => (
          <li key={q} className="rounded-lg border border-border bg-secondary/40 px-4 py-3 text-sm">
            &ldquo;{q}&rdquo;
          </li>
        ))}
      </ul>
      <p className="mt-4 leading-relaxed text-muted-foreground">
        If you&apos;re not sure where to begin, ask it to start with Ripplewatch. It will tell you what it already knows
        about your competitors and the one thing that would make its answers sharper, usually a deal you won or lost.
      </p>

      <h2 className="mt-12 text-xl font-semibold tracking-tight">If it doesn&apos;t connect</h2>
      <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-muted-foreground">
        <li>
          Remove the connector and add it again instead of editing it. An edited connector can reuse an old sign-in.
        </li>
        <li>Check the URL: it should start with https://www.ripplewatch.ai, not the bare domain.</li>
        <li>
          Still stuck? Email{" "}
          <a href="mailto:hello@ripplewatch.ai" className="text-primary hover:underline">
            hello@ripplewatch.ai
          </a>{" "}
          and a person will help.
        </li>
      </ul>

      <div className="mt-12">
        <Link href="/onboarding?path=connect" className={buttonVariants({ size: "lg" })}>
          Get {CONNECT_NAME}
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </div>
  );
}
