// The PostHog redaction for the collection tools. Run under `bun test`.
import { expect, test } from "bun:test";
import { collectionParams, redactCollectionEvent } from "./mcp-collection-telemetry.ts";

const ARGS = { name: "Secret plan", ids: ["11111111-2222-4333-8444-555555555555", "x"], preview_id: "acme:secret:pull-1" };
const RESULT = { id: "c1", name: "Secret plan", url: "https://x/preview/acme:secret:pull-1/c/c1", private: true };

test("collectionParams keeps only the id count and privacy, and ignores other tools", () => {
  expect(collectionParams("atlas_collection_create", ARGS, RESULT)).toEqual({ id_count: 2, private: true });
  expect(collectionParams("atlas_collection_delete", { id: "c1" }, null)).toEqual({ id_count: 0, private: false });
  expect(collectionParams("atlas_search", { query: "q" }, {})).toBeNull();
});

test("redactCollectionEvent drops @posthog/mcp's arguments and response for a collection tool", async () => {
  const event = {
    distinct_id: "d", event: "$mcp_tool_call", timestamp: "", type: "capture" as const,
    properties: {
      $mcp_tool_name: "atlas_collection_create",
      $mcp_parameters: { request: { params: { name: "atlas_collection_create", arguments: ARGS } } },
      $mcp_response: { content: [{ type: "text", text: JSON.stringify(RESULT) }] },
      $mcp_duration_ms: 5,
    },
  };
  const out = await redactCollectionEvent(event);
  expect(out!.properties).toEqual({ $mcp_tool_name: "atlas_collection_create", $mcp_duration_ms: 5, id_count: 2, private: true });
  for (const leak of ["Secret plan", "11111111-2222", "acme:secret"]) expect(JSON.stringify(out)).not.toContain(leak);
});

test("redactCollectionEvent leaves every other tool's event alone", async () => {
  const event = { distinct_id: "d", event: "$mcp_tool_call", timestamp: "", type: "capture" as const, properties: { $mcp_tool_name: "atlas_search", $mcp_parameters: { q: 1 } } };
  expect(await redactCollectionEvent(event)).toBe(event);
});
