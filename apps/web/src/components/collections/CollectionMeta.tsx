import type { Collection } from "../../lib/collectionsApi";

/** Where an agent's collection came from: "via chat", or the MCP token's label. */
function agentSource(c: Collection): string | null {
  if (c.origin !== "agent") return null;
  if (c.agentSurface === "chat") return "via chat";
  return c.tokenLabel ? `via ${c.tokenLabel}` : "via MCP";
}

/** A card's count line: how many documents, the preview it was made for, and the agent that made it. */
export function CollectionMeta({ collection }: { collection: Collection }) {
  const count = collection.ids.length;
  const source = agentSource(collection);
  return (
    <p className="text-xs text-tan-3 mb-2">
      {count} {count === 1 ? "document" : "documents"}
      {collection.madeForLabel && <span data-made-for=""> · made for <span className="mono">{collection.madeForLabel}</span></span>}
      {source && <span data-agent-source=""> · {source}</span>}
    </p>
  );
}
