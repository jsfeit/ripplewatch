import { after } from "next/server";
import { createMcpHandler, withMcpAuth } from "mcp-handler";
import type { AuthInfo } from "@modelcontextprotocol/server";
import { authenticateApiKey } from "@/lib/api-auth";
import { looksLikeApiKey } from "@/lib/api-keys";
import { authenticateOAuthAccessToken, bearerChallenge } from "@/lib/mcp-oauth";
import { canUseMcp } from "@/lib/tier-limits";
import { registerRipplewatchTools } from "@/lib/mcp-tools";
import { renameAliasedCalls, TOOL_ALIASES } from "@/lib/mcp-tool-aliases";
import { createAdminClient } from "@/lib/supabase/admin";
import { touchConnection } from "@/lib/mcp-attribution";

// Add-competitor and Ask can each take several seconds (domain check, URL
// discovery, an LLM call), same budget as their REST equivalents.
export const maxDuration = 120;

const handler = createMcpHandler(
  (server) => {
    registerRipplewatchTools(server);
  },
  {
    serverInfo: { name: "ripplewatch", version: "0.1.0" },
    instructions:
      "Ripplewatch is a competitive intelligence service. It keeps a company's won and lost deals and churn, checks competitor pricing pages and job boards daily and press, reviews and buzz weekly, and gives each competitor a Momentum score (Heating up, Steady, Cooling or Gone quiet) judged against that company's own data. Momentum compares 30-day windows, so a recently added competitor reads \"Not enough history yet\" for about a month; recent signals are available before then. Its tools cover competitor briefings and detail, deal and churn analysis, onboarding and product help, and saving information the user provides. Saved records hold what the user reported or what was read from a named source.",
  }
);

// Credentials are checked once per request in the wrapper below (so a
// rate-limited or downgraded caller gets its real status, not a generic 401),
// and handed to withMcpAuth's verifier through this map instead of being
// looked up a second time.
const verified = new WeakMap<Request, AuthInfo>();

const authedHandler = withMcpAuth(
  handler,
  (req, bearerToken) => {
    const info = verified.get(req);
    return info && info.token === bearerToken ? info : undefined;
  },
  { required: true }
);

// Two ways in: an rw_ API key (developer tools, Claude Code) or an OAuth
// access token issued through the connector flow (Claude and ChatGPT custom
// connectors, where the user signs in and approves instead of pasting a key).
// Both resolve to the same account-scoped identity.
async function handleRequest(req: Request): Promise<Response> {
  const header = req.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice("Bearer ".length).trim() : "";

  const auth = token
    ? looksLikeApiKey(token)
      ? await authenticateApiKey(token)
      : await authenticateOAuthAccessToken(token)
    : ({ ok: false, status: 401, error: "Authentication required." } as const);

  if (!auth.ok) {
    // A 401 carries the challenge that lets an OAuth-capable client discover
    // where to sign in; without a token at all that's the whole point.
    return Response.json(
      { error: auth.error },
      {
        status: auth.status,
        headers: auth.status === 401 ? { "WWW-Authenticate": bearerChallenge(req, token ? "invalid_token" : undefined) } : undefined,
      }
    );
  }

  // The MCP server is Ripplewatch Connect's product: a dashboard plan (with
  // its REST API) doesn't include it.
  if (!canUseMcp(auth.tier, auth.demoMode)) {
    return Response.json({ error: `Connecting an AI assistant requires an active Ripplewatch subscription. Sign up at ${new URL(req.url).origin}/onboarding?path=connect` }, { status: 403 });
  }

  // Fire-and-forget: Settings reads this to show a real "connected" status
  // instead of assuming a copied URL was ever pasted anywhere. Never worth
  // adding latency to an actual tool call for.
  void createAdminClient()
    .from("accounts")
    .update({ mcp_last_connected_at: new Date().toISOString() })
    .eq("id", auth.accountId)
    .then(undefined, () => {});

  const clientId = "clientId" in auth && typeof auth.clientId === "string" ? auth.clientId : "api-key";
  // Which assistant this is, for attribution. API keys aren't an assistant, so they're skipped.
  if (clientId !== "api-key") after(touchConnection(auth.accountId, clientId));

  verified.set(req, {
    token,
    clientId,
    scopes: ["read", "write"],
    extra: { accountId: auth.accountId, tier: auth.tier, clientId },
  });
  return authedHandler(req);
}

// Claude and ChatGPT call this from their own servers, so they never needed CORS. Browser-based
// MCP clients (the MCP Inspector web app, third-party web tools) do. The endpoint takes a bearer
// token and no cookies, so allowing any origin does not expose a signed-in session, and
// WWW-Authenticate has to be readable for such a client to find the sign-in metadata.
const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Authorization, Content-Type, Accept, Mcp-Session-Id, Mcp-Protocol-Version, Last-Event-ID",
  "Access-Control-Expose-Headers": "WWW-Authenticate, Mcp-Session-Id",
  "Access-Control-Max-Age": "86400",
};

async function withCurrentToolNames(req: Request): Promise<Request> {
  if (req.method !== "POST") return req;
  const renamed = renameAliasedCalls(await req.clone().text());
  if (renamed === null) return req;
  const headers = new Headers(req.headers);
  headers.delete("content-length");
  // Newer clients repeat the tool name in this header, and the server rejects a call where the two differ.
  const named = headers.get("mcp-name");
  if (named && Object.hasOwn(TOOL_ALIASES, named)) headers.set("mcp-name", TOOL_ALIASES[named]);
  return new Request(req.url, { method: "POST", headers, body: renamed, signal: req.signal });
}

async function handle(req: Request): Promise<Response> {
  const res = await handleRequest(await withCurrentToolNames(req));
  const headers = new Headers(res.headers);
  for (const [key, value] of Object.entries(CORS_HEADERS)) headers.set(key, value);
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}

function preflight(): Response {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export { handle as GET, handle as POST, handle as DELETE, preflight as OPTIONS };
