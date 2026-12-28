"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Circle, Copy, Check, Loader2, ArrowRight, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { CHATGPT_PLUGIN_URL, CLAUDE_DIRECTORY_URL, CONNECT_MCP_URL, CURSOR_INSTALL_URL } from "@/lib/connect";
import { timeAgo } from "@/lib/date";
import { ONBOARDING_VALUE } from "@/lib/onboarding-value";
import { FirstPromptPicker } from "@/components/app/first-questions";
import type { PromptContext } from "@/lib/first-prompts";
import { cn } from "@/lib/utils";

// Connecting the assistant, the step that makes the purchase actually do
// something. By now the business context and a competitor are saved (the
// first crawl is already running), so the moment it connects this shows the
// first question to ask: whether that competitor is heating up or cooling off.
export function McpConnectStep({
  mcpLastConnectedAt,
  connectedAssistants,
  stepNumber,
  totalSteps,
  promptContext,
  onContinue,
  onSkip,
  skipping,
  onBack,
}: {
  mcpLastConnectedAt: string | null;
  // The assistants this account has connected, so the first question only offers those.
  connectedAssistants?: string[];
  // Where this sits in the wizard, so the header can't fall behind when a step is added.
  stepNumber: number;
  totalSteps: number;
  // Who this is for, so the first things to try are about their company, their competitors and how they sell.
  promptContext: PromptContext;
  onContinue: () => void;
  // Finish setup now, leaving deals and Slack for later.
  onSkip: () => void;
  skipping: boolean;
  // Back to the competitors step, where more can be added and the business context edited.
  onBack?: () => void;
}) {
  const router = useRouter();
  const connected = Boolean(mcpLastConnectedAt);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [keyLoading, setKeyLoading] = useState(false);
  const [keyError, setKeyError] = useState("");
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedCommand, setCopiedCommand] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    // Poll for the moment /api/mcp records a real authenticated request,
    // same staggered pattern as the Connect settings tab — no socket, just
    // a few refreshes while this screen is actually being looked at.
    if (connected) return;
    // Every 4 seconds for the first 3 minutes, since the badge turning green by
    // itself is the first small win, then every 15 seconds for another half
    // hour so someone who comes back from an admin approval still sees it.
    let runs = 0;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      router.refresh();
      runs += 1;
      if (runs < 45) timer = setTimeout(tick, 4000);
      else if (runs < 45 + 120) timer = setTimeout(tick, 15000);
    };
    timer = setTimeout(tick, 4000);
    // Coming back from the assistant's tab is the moment it has just connected, so check at once.
    const onFocus = () => router.refresh();
    window.addEventListener("focus", onFocus);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [connected, router]);

  async function copyText(text: string, setCopied: (v: boolean) => void) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard blocked: the text is still selectable on screen
    }
  }

  async function copyField(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // clipboard blocked: the value is still selectable on screen
    }
  }

  async function ensureApiKey() {
    if (apiKey || keyLoading) return apiKey;
    setKeyLoading(true);
    setKeyError("");
    try {
      const res = await fetch("/api/settings/api-keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Get started" }),
      });
      const data = await res.json();
      if (!res.ok || !data.key) throw new Error(data.error ?? "Could not create a key.");
      setApiKey(data.key as string);
      return data.key as string;
    } catch (err) {
      setKeyError(err instanceof Error ? err.message : "Could not create a key.");
      return null;
    } finally {
      setKeyLoading(false);
    }
  }

  const [copiedConfig, setCopiedConfig] = useState<string | null>(null);
  async function copyConfig(which: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedConfig(which);
      setTimeout(() => setCopiedConfig(null), 1800);
    } catch {
      // clipboard blocked: the text is still selectable on screen
    }
  }

  // One-click installs. Cursor takes the server config as base64, VS Code as URL-encoded JSON.
  const cursorConfig = JSON.stringify({ mcpServers: { ripplewatch: { url: CONNECT_MCP_URL } } }, null, 2);
  const cursorLink = CURSOR_INSTALL_URL;
  const vscodeConfig = JSON.stringify({ servers: { ripplewatch: { type: "http", url: CONNECT_MCP_URL } } }, null, 2);
  const vscodeLink = `vscode:mcp/install?${encodeURIComponent(JSON.stringify({ name: "ripplewatch", type: "http", url: CONNECT_MCP_URL }))}`;

  const claudeCodeCommand = `claude mcp add --transport http ripplewatch ${CONNECT_MCP_URL} \\\n  --header "Authorization: Bearer ${apiKey ?? "<generate a key below>"}"`;

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Step {stepNumber} of {totalSteps}</p>
          <span
            className={cn(
              "flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
              connected ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground"
            )}
          >
            {connected ? <CheckCircle2 className="size-3.5" /> : <Circle className="size-3.5" />}
            {connected ? `Connected · active ${timeAgo(mcpLastConnectedAt!)}` : "Not connected yet"}
          </span>
        </div>
        <h1 className="text-xl font-semibold tracking-tight">Connect your assistant</h1>
        <p className="text-sm text-muted-foreground">
          Required to continue. This is what makes the rest of Ripplewatch work, so pick where you work and wire it
          up. Takes about a minute.
        </p>
        <p className="mt-2 rounded-md bg-primary/[0.06] px-3 py-2 text-sm">
          {connected ? ONBOARDING_VALUE.connect.unlocked() : ONBOARDING_VALUE.connect.unlocks}
        </p>
      </CardHeader>
      <CardContent>
        {connected ? <FirstPromptPicker context={promptContext} assistants={connectedAssistants} /> : null}
        {connected ? null : (
        <Tabs defaultValue="claude">
          <TabsList>
            <TabsTrigger value="claude">Claude</TabsTrigger>
            <TabsTrigger value="chatgpt">ChatGPT</TabsTrigger>
            <TabsTrigger value="cursor">Cursor</TabsTrigger>
            <TabsTrigger value="claude-code">Claude Code</TabsTrigger>
            <TabsTrigger value="vscode">VS Code</TabsTrigger>
            <TabsTrigger value="other">Other / API key</TabsTrigger>
          </TabsList>

          <TabsContent value="claude" className="mt-4">
            <OpenLink href={CLAUDE_DIRECTORY_URL} label="Open Ripplewatch in Claude" />
            <p className="mb-4 text-sm text-muted-foreground">
              Add Ripplewatch from the page that opens, then sign in to Ripplewatch and approve when it asks.
            </p>
            <details className="rounded-md border border-border px-3 py-2 text-sm">
              <summary className="cursor-pointer font-medium">Add it by hand instead</summary>
              <div className="mt-3">
            <OpenLink href="https://claude.ai/settings/connectors" label="Open Claude connector settings" />
            <Steps
              url={CONNECT_MCP_URL}
              copied={copiedUrl}
              onCopy={() => copyText(CONNECT_MCP_URL, setCopiedUrl)}
              clientSteps={[
                "Go to Settings → Connectors → Add custom connector.",
                "Paste the URL. If it shows Authentication/OAuth client options, leave the detected defaults and continue.",
                "Sign in to Ripplewatch and approve when it asks.",
              ]}
              note="Already added this once and it's not prompting you to sign in? Remove the existing connector first, then add it fresh. Editing an existing one can reuse a stale login."
            />
              </div>
            </details>
            <details className="mt-4 rounded-md border border-border p-3 text-sm">
              <summary className="cursor-pointer font-medium">Can&apos;t add a custom connector? Ask your admin</summary>
              <div className="mt-3 space-y-2">
                <p className="text-xs text-muted-foreground">
                  On Team and Enterprise plans an admin may need to allow custom connectors first. Send them this:
                </p>
                <p className="rounded-md border border-border bg-secondary/40 p-3 text-xs">
                  {`Could you add a custom connector in Claude for our team? Name: Ripplewatch. URL: ${CONNECT_MCP_URL}. It lets us ask Claude about our competitors. It only reads competitor data and logs deals we tell it about, and can't change billing or team settings.`}
                </p>
              </div>
            </details>
            <details className="mt-4 rounded-md border border-border p-3 text-sm">
              <summary className="cursor-pointer font-medium">Sign-in not working? Connect with a key instead</summary>
              <div className="mt-3 space-y-3">
                <p className="text-xs text-muted-foreground">
                  In the same dialog, open the advanced options, set Authentication to &quot;No sign-in&quot;, then fill
                  in the fields below. Nothing to approve afterwards.
                </p>
                {apiKey ? (
                  <>
                    <CopyField label="Name" value="Ripplewatch" copiedField={copiedField} onCopy={copyField} />
                    <CopyField label="URL" value={CONNECT_MCP_URL} copiedField={copiedField} onCopy={copyField} />
                    <CopyField label="Header name (Add header)" value="Authorization" copiedField={copiedField} onCopy={copyField} />
                    <CopyField
                      label="Header value"
                      value={`Bearer ${apiKey}`}
                      copiedField={copiedField}
                      onCopy={copyField}
                    />
                    <p className="text-xs text-muted-foreground">
                      Copy the header value now, it won&apos;t be shown again. Tip: set Ripplewatch&apos;s tools to
                      &quot;Always allow&quot; in the connector&apos;s settings so you aren&apos;t asked before every step.
                    </p>
                  </>
                ) : (
                  <div>
                    <Button type="button" variant="outline" size="sm" onClick={ensureApiKey} disabled={keyLoading}>
                      {keyLoading ? <Loader2 className="size-3.5 animate-spin" /> : null}
                      Generate my key and fields
                    </Button>
                    {keyError ? <p className="mt-2 text-sm text-destructive">{keyError}</p> : null}
                  </div>
                )}
              </div>
            </details>
          </TabsContent>

          <TabsContent value="chatgpt" className="mt-4">
            <OpenLink href={CHATGPT_PLUGIN_URL} label="Open Ripplewatch in ChatGPT" />
            <p className="mb-4 text-sm text-muted-foreground">
              Add Ripplewatch from the page that opens, then sign in to Ripplewatch and approve when it asks.
            </p>
            <details className="rounded-md border border-border px-3 py-2 text-sm">
              <summary className="cursor-pointer font-medium">Add it by hand instead</summary>
              <div className="mt-3">
                <OpenLink href="https://chatgpt.com/#settings/Connectors" label="Open ChatGPT connector settings" />
                <Steps
                  url={CONNECT_MCP_URL}
                  copied={copiedUrl}
                  onCopy={() => copyText(CONNECT_MCP_URL, setCopiedUrl)}
                  clientSteps={[
                    "Open Plugins and use the + button to add a custom MCP server.",
                    "Paste the URL and choose OAuth if it asks how to authenticate.",
                    "Sign in to Ripplewatch and approve when it asks.",
                  ]}
                  note="Don't see the option? Your ChatGPT plan or workspace may not allow custom MCP servers yet, and on some plans connections are read-only, so logging deals won't work."
                />
              </div>
            </details>
          </TabsContent>

          <TabsContent value="claude-code" className="mt-4 space-y-4">
            <div>
              <p className="text-sm">
                Run this in your terminal. It needs an API key, so generate one below if you haven&apos;t yet.
              </p>
              <div className="mt-2 flex items-start gap-2">
                <pre className="min-w-0 flex-1 overflow-x-auto rounded-md border border-border bg-secondary/40 px-3 py-2 text-xs">
                  <code>{claudeCodeCommand}</code>
                </pre>
                <Button
                  variant="outline"
                  size="sm"
                  className="shrink-0"
                  disabled={keyLoading}
                  onClick={async () => {
                    const key = apiKey ?? (await ensureApiKey());
                    if (key) copyText(claudeCodeCommand.replace("<generate a key below>", key), setCopiedCommand);
                  }}
                >
                  {keyLoading ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : copiedCommand ? (
                    <Check className="size-3.5" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                  {keyLoading ? "Generating" : copiedCommand ? "Copied" : "Copy"}
                </Button>
              </div>
            </div>
            <ApiKeyBlock
              apiKey={apiKey}
              keyLoading={keyLoading}
              keyError={keyError}
              copiedKey={copiedKey}
              onGenerate={ensureApiKey}
              onCopy={() => apiKey && copyText(apiKey, setCopiedKey)}
            />
          </TabsContent>

          <TabsContent value="cursor" className="mt-4">
            <OpenLink href={cursorLink} label="Add to Cursor" />
            <ol className="space-y-3 text-sm">
              {[
                "Click Add to Cursor. The Cursor app opens with an install box.",
                "Click Install in that box. Ripplewatch then shows up under MCPs in Cursor.",
                "Sign in to Ripplewatch and approve when Cursor opens your browser. Come back here and this page updates itself.",
              ].map((text, i) => (
                <li key={text} className="flex gap-3">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                    {i + 1}
                  </span>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
            <p className="mt-3 text-xs text-muted-foreground">
              Nothing opened? Cursor has to be installed on this computer, and your browser may ask permission to open it.
              Add it by hand below instead.
            </p>
            <details className="mt-4 rounded-md border border-border p-3 text-sm">
              <summary className="cursor-pointer font-medium">Add it by hand instead</summary>
              <div className="mt-3">
                <ConfigBlock
                  value={cursorConfig}
                  copied={copiedConfig === "cursor"}
                  onCopy={() => copyConfig("cursor", cursorConfig)}
                  note="In Cursor, open Settings, then MCP, then New MCP Server, and paste this into mcp.json."
                />
              </div>
            </details>
            <details className="mt-4 rounded-md border border-border p-3 text-sm">
              <summary className="cursor-pointer font-medium">Sign-in not working? Connect with a key instead</summary>
              <div className="mt-3 space-y-3">
                <p className="text-xs text-muted-foreground">
                  In Cursor&apos;s install box, add a header under HTTP headers using the fields below. Nothing to approve
                  afterwards.
                </p>
                {apiKey ? (
                  <>
                    <CopyField label="Header name (Key)" value="Authorization" copiedField={copiedField} onCopy={copyField} />
                    <CopyField label="Header value" value={`Bearer ${apiKey}`} copiedField={copiedField} onCopy={copyField} />
                    <p className="text-xs text-muted-foreground">Copy the header value now, it won&apos;t be shown again.</p>
                  </>
                ) : (
                  <div>
                    <Button type="button" variant="outline" size="sm" onClick={ensureApiKey} disabled={keyLoading}>
                      {keyLoading ? <Loader2 className="size-3.5 animate-spin" /> : null}
                      Generate my key and fields
                    </Button>
                    {keyError ? <p className="mt-2 text-sm text-destructive">{keyError}</p> : null}
                  </div>
                )}
              </div>
            </details>
          </TabsContent>

          <TabsContent value="vscode" className="mt-4 space-y-4">
            <p className="text-sm">One click adds Ripplewatch to VS Code. Sign in to Ripplewatch when it asks.</p>
            <OpenLink href={vscodeLink} label="Add to VS Code" />
            <ConfigBlock value={vscodeConfig} copied={copiedConfig === "vscode"} onCopy={() => copyConfig("vscode", vscodeConfig)} note="Or paste this into your VS Code mcp.json." />
          </TabsContent>

          <TabsContent value="other" className="mt-4 space-y-4">
            <div>
              <p className="text-sm">Any MCP-compatible client: point it at this URL with the key as a bearer token.</p>
              <div className="mt-2 flex items-center gap-2">
                <code className="min-w-0 flex-1 truncate rounded-md border border-border bg-secondary/40 px-3 py-2 text-xs">
                  {CONNECT_MCP_URL}
                </code>
                <Button variant="outline" size="sm" onClick={() => copyText(CONNECT_MCP_URL, setCopiedUrl)}>
                  {copiedUrl ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  {copiedUrl ? "Copied" : "Copy"}
                </Button>
              </div>
            </div>
            <ApiKeyBlock
              apiKey={apiKey}
              keyLoading={keyLoading}
              keyError={keyError}
              copiedKey={copiedKey}
              onGenerate={ensureApiKey}
              onCopy={() => apiKey && copyText(apiKey, setCopiedKey)}
            />
          </TabsContent>
        </Tabs>
        )}

        <div className="mt-8 flex items-center justify-between gap-3">
          {onBack ? (
            <Button type="button" variant="ghost" onClick={onBack}>
              <ArrowLeft className="size-4" />
              Back
            </Button>
          ) : null}
          <p className="flex-1 text-xs text-muted-foreground">
            {connected
              ? "You're set."
              : "Waiting for the connection. This updates on its own, no need to refresh."}
          </p>
          <Button onClick={onContinue} disabled={!connected}>
            {connected ? "Make it sharper" : "Continue"}
            <ArrowRight className="size-4" />
          </Button>
        </div>
        {connected ? (
          <p className="mt-3 text-right text-xs text-muted-foreground">
            Deals and Slack are optional.{" "}
            <button
              type="button"
              onClick={onSkip}
              disabled={skipping}
              className="underline underline-offset-2 hover:text-foreground disabled:opacity-50"
            >
              Skip to my account
            </button>
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}

function Steps({
  url,
  copied,
  onCopy,
  clientSteps,
  note,
}: {
  url: string;
  copied: boolean;
  onCopy: () => void;
  clientSteps: string[];
  note?: string;
}) {
  return (
    <>
      <ol className="space-y-3 text-sm">
        <li className="flex gap-3">
          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
            1
          </span>
          <div className="min-w-0 flex-1">
            <p>Copy this URL.</p>
            <div className="mt-1.5 flex items-center gap-2">
              <code className="min-w-0 flex-1 truncate rounded-md border border-border bg-secondary/40 px-3 py-2 text-xs">
                {url}
              </code>
              <Button variant="outline" size="sm" onClick={onCopy}>
                {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
          </div>
        </li>
        {clientSteps.map((step, i) => (
          <li key={step} className="flex gap-3">
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
              {i + 2}
            </span>
            <p>{step}</p>
          </li>
        ))}
      </ol>
      {note ? <p className="mt-4 text-xs text-muted-foreground">{note}</p> : null}
    </>
  );
}

function ApiKeyBlock({
  apiKey,
  keyLoading,
  keyError,
  copiedKey,
  onGenerate,
  onCopy,
}: {
  apiKey: string | null;
  keyLoading: boolean;
  keyError: string;
  copiedKey: boolean;
  onGenerate: () => void;
  onCopy: () => void;
}) {
  if (!apiKey) {
    return (
      <div>
        <Button type="button" variant="outline" size="sm" onClick={onGenerate} disabled={keyLoading}>
          {keyLoading ? <Loader2 className="size-3.5 animate-spin" /> : null}
          Generate an API key
        </Button>
        {keyError ? <p className="mt-2 text-sm text-destructive">{keyError}</p> : null}
      </div>
    );
  }
  return (
    <div>
      <p className="text-xs text-muted-foreground">Copy this now, it won&apos;t be shown again.</p>
      <div className="mt-1.5 flex items-center gap-2">
        <code className="min-w-0 flex-1 truncate rounded-md border border-border bg-secondary/40 px-3 py-2 text-xs">
          {apiKey}
        </code>
        <Button variant="outline" size="sm" onClick={onCopy}>
          {copiedKey ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          {copiedKey ? "Copied" : "Copy"}
        </Button>
      </div>
    </div>
  );
}

function CopyField({
  label,
  value,
  copiedField,
  onCopy,
}: {
  label: string;
  value: string;
  copiedField: string | null;
  onCopy: (label: string, value: string) => void;
}) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="mt-1 flex items-center gap-2">
        <code className="min-w-0 flex-1 truncate rounded-md border border-border bg-secondary/40 px-3 py-2 text-xs">
          {value}
        </code>
        <Button type="button" variant="outline" size="sm" onClick={() => onCopy(label, value)}>
          {copiedField === label ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          {copiedField === label ? "Copied" : "Copy"}
        </Button>
      </div>
    </div>
  );
}

function OpenLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="mb-4 inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:border-primary/50"
    >
      {label} <ExternalLink className="size-3.5" />
    </a>
  );
}

function ConfigBlock({ value, copied, onCopy, note }: { value: string; copied: boolean; onCopy: () => void; note: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{note}</p>
      <div className="mt-1.5 flex items-start gap-2">
        <pre className="min-w-0 flex-1 overflow-x-auto rounded-md border border-border bg-secondary/40 px-3 py-2 text-xs">
          <code>{value}</code>
        </pre>
        <Button variant="outline" size="sm" className="shrink-0" onClick={onCopy}>
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
    </div>
  );
}
