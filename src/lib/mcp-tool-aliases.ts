// Tools renamed on 2026-12-30. Assistants cache the tool list, and directory reviews hold a snapshot of it, so a
// call under an old name still has to work. The old names are accepted but no longer listed.
export const TOOL_ALIASES: Record<string, string> = {
  ask: "ask_about_competitors",
  start_here: "get_started",
  how_to_use: "get_product_help",
};

type RpcMessage = { method?: unknown; params?: { name?: unknown } };

/** The same JSON-RPC body with old tool names swapped for new ones, or null when nothing needed changing. */
export function renameAliasedCalls(body: string): string | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(body);
  } catch {
    return null;
  }
  let changed = false;
  for (const message of (Array.isArray(parsed) ? parsed : [parsed]) as RpcMessage[]) {
    const name = message?.method === "tools/call" ? message.params?.name : undefined;
    if (typeof name === "string" && Object.hasOwn(TOOL_ALIASES, name)) {
      message.params!.name = TOOL_ALIASES[name];
      changed = true;
    }
  }
  return changed ? JSON.stringify(parsed) : null;
}
