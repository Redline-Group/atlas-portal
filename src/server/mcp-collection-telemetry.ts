// What PostHog may learn about a collection tool call: the tool, how many ids it
// sent, and whether the collection is private. Never its name, ids, preview id
// or link, since a name can describe private work.
import type { BeforeSendFn } from "@posthog/mcp";
import { COLLECTION_TOOL_NAMES } from "./chat/tools/registry-collections.ts";

export interface CollectionCallSummary {
  id_count: number;
  private: boolean;
}

export function collectionCallSummary(args: Record<string, unknown>, result: Record<string, unknown> | null): CollectionCallSummary {
  return { id_count: Array.isArray(args.ids) ? args.ids.length : 0, private: result?.private === true };
}

/** The `params` mcp.ts logs for a collection tool call; null for any other tool. */
export function collectionParams(tool: string, args: Record<string, unknown>, result: Record<string, unknown> | null) {
  return COLLECTION_TOOL_NAMES.has(tool) ? collectionCallSummary(args, result) : null;
}

function responseOf(props: Record<string, unknown>): Record<string, unknown> | null {
  const content = (props.$mcp_response as { content?: { text?: unknown }[] } | undefined)?.content;
  try {
    return typeof content?.[0]?.text === "string" ? (JSON.parse(content[0].text) as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function argumentsOf(props: Record<string, unknown>): Record<string, unknown> {
  const req = (props.$mcp_parameters as { request?: { params?: { arguments?: unknown } } } | undefined)?.request;
  const args = req?.params?.arguments;
  return args && typeof args === "object" ? (args as Record<string, unknown>) : {};
}

/** beforeSend for @posthog/mcp's own events: a collection tool's arguments and response become the summary. */
export const redactCollectionEvent: BeforeSendFn = (event) => {
  const props = event.properties;
  if (!COLLECTION_TOOL_NAMES.has(String(props.$mcp_tool_name ?? ""))) return event;
  const { $mcp_parameters: _p, $mcp_response: _r, ...rest } = props;
  return { ...event, properties: { ...rest, ...collectionCallSummary(argumentsOf(props), responseOf(props)) } };
};
