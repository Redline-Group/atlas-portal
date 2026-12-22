// Who is calling a tool, for the few handlers whose answer depends on it (the
// preview tools: MCP is anonymous and read-only, chat may build and may reach a
// private repo its signed-in user is a collaborator on). Every other handler
// ignores it. A missing context is the anonymous MCP caller, so least privilege
// is the default for any call site that does not pass one.

import type { LargeRead } from "../large-read.ts";

/** The person a write acts for: the owner of a personal token or connected app on MCP, the signed-in user in chat (tokenId null). */
export interface ToolPrincipal {
  userId: string;
  tokenId: string | null;
}

export interface ToolCallContext {
  surface: "chat" | "mcp";
  /** users.id of the signed-in chat user. Never set on MCP: the preview tools read it to open private bundles. */
  userId?: string;
  /** Who the collection tools write for. Set on MCP for a personal token or connected app, and in chat; a service token has none.
   *  Only the collection tools read it, so it grants no preview access. */
  principal?: ToolPrincipal;
  /** Chat only: the /preview id the page is inside, which a new collection is made for by default. */
  pagePreviewId?: string;
  /** Bounds how long a handler waits (a preview build); chat passes the request's. */
  signal?: AbortSignal;
  /** Chat only. A handler awaits this before returning private-repo content, and
   *  a throw means the content must not be returned. Absent ⇒ no private content. */
  onPrivateAccess?: (repo: string) => Promise<void>;
  /** Chat only: the turn's large-read allowance (chat/large-read.ts). Absent ⇒ ordinary budget. */
  largeRead?: LargeRead | null;
  /** Chat only: the chars this result may take before the transport cuts it.
   *  invokeTool makes it the handler's result budget, so fitToBudget cuts whole
   *  rows to it (output-budget.ts). Absent ⇒ MCP_MAX_RESULT_CHARS. */
  resultChars?: number;
}

export const ANON_MCP_CTX: ToolCallContext = Object.freeze({ surface: "mcp" });
