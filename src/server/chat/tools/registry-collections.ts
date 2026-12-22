// Collections an agent saves for the person it works for: a named list of
// document UUIDs that opens in the reader as a filtered tree. The only tools
// that write. They act for the personal token's owner (MCP) or the signed-in
// user (chat), never for a service token, and never touch a collection the
// person made in the reader.
import { z } from "zod";
import type { ToolAnnotations } from "@modelcontextprotocol/sdk/types.js";
import { readOnlyAtlasTool, type AtlasTool } from "./tool-types.ts";
import { MAX_COLLECTION_DOCS } from "../../../lib/collectionsLimits.ts";
import { MAX_AGENT_COLLECTIONS } from "../../agent-collections.ts";
import { createCollection, deleteCollection, listCollections, updateCollection } from "./tools-collections.ts";

const annotations = (title: string, extra: Partial<ToolAnnotations> = {}): ToolAnnotations => ({
  readOnlyHint: false,
  destructiveHint: false,
  idempotentHint: false,
  openWorldHint: false,
  title,
  ...extra,
});

const ID = z.string().describe("The collection's id, as atlas_collection_create or atlas_collection_list returned it.");
const NAME = z.string().describe("The collection's name, 1 to 32 characters. The person sees it on their collections page.");
const IDS = z
  .array(z.string())
  .describe(
    `Document UUIDs (the \`id\` of atlas_get / atlas_search results), 1 to ${MAX_COLLECTION_DOCS}. ` +
      "Order is kept and repeats are dropped. Ids are stored as sent: a reader shows the ones its atlas has and hides the rest, " +
      "so ids a PR adds appear on live once it merges.",
  );
const PREVIEW_ID = z
  .union([z.string(), z.number().int()])
  .describe(
    "A PR preview the collection is for: a PR number on sky-ecosystem/next-gen-atlas (412, '#412', 'pull-412' or its GitHub URL), " +
      "or any /preview id ('owner:branch', 'owner:repo:pull-N', a 40-hex sha). The link then opens that preview. " +
      "It is checked as the person: a private repo they cannot read answers not-found. Nothing is built.",
  );

const OWNERSHIP =
  "Only collections an agent made for this person can be changed; one the person made in the reader, or anyone else's, answers not-found. ";
const NEEDS_TOKEN =
  "Requires a signed-in connection or a personal access token (MCP), or a signed-in chat; otherwise it answers personal_token_required and saves nothing.";

export const COLLECTION_TOOLS: AtlasTool[] = [
  {
    name: "atlas_collection_create",
    description:
      "Saves a named collection of Atlas documents for the person, and returns a link that opens the reader filtered to them. " +
      `Returns { id, name, count, url, madeFor, madeForLabel, private }. url opens the preview given by preview_id, or the live atlas. ` +
      "A collection made for a private repository has private: true, and only people with access to that repository can open its link. " +
      `A person can hold ${MAX_AGENT_COLLECTIONS} collections made by agents; past that it answers agent_collection_limit and they must delete some on their collections page. ${NEEDS_TOKEN}`,
    whenToUse:
      "The person asks to save, bookmark, collect or share a set of documents, such as the results of a search or the documents a PR changes. " +
      "In chat on a preview page, the collection is made for that preview unless preview_id names another.",
    shape: { name: NAME, ids: IDS, preview_id: PREVIEW_ID.optional() },
    annotations: annotations("Create collection"),
    emptyArgsAbsent: true,
    handler: (_ix, a, ctx) => createCollection(a, ctx),
  },
  {
    name: "atlas_collection_list",
    description:
      "Lists the collections agents have made for the person, newest first: { total, limit, collections: [{ id, name, count, url, madeForLabel, private, updatedAt }] }. " +
      `Gives no document ids or titles; url opens the collection. Collections the person made in the reader are not listed. ${NEEDS_TOKEN}`,
    whenToUse: "Before updating or deleting a collection, to find its id, or when the person asks which collections exist.",
    shape: {},
    annotations: readOnlyAtlasTool("List collections"),
    handler: (_ix, a, ctx) => listCollections(a, ctx),
  },
  {
    name: "atlas_collection_update",
    description:
      "Renames a collection and/or replaces its document ids in one step. Returns the same shape as atlas_collection_create. " +
      "preview_id here only chooses which preview the returned link opens, after the same access check; the preview the collection was made for never changes. " +
      OWNERSHIP +
      NEEDS_TOKEN,
    whenToUse: "The person asks to rename a saved collection, or to add or remove documents in it. Send the full new id list, not a difference.",
    shape: { id: ID, name: NAME.optional(), ids: IDS.optional(), preview_id: PREVIEW_ID.optional() },
    annotations: annotations("Update collection", { idempotentHint: true }),
    emptyArgsAbsent: true,
    handler: (_ix, a, ctx) => updateCollection(a, ctx),
  },
  {
    name: "atlas_collection_delete",
    description: `Deletes a collection and its link for good. Returns { deleted: true, id }. ${OWNERSHIP}${NEEDS_TOKEN}`,
    whenToUse: `The person asks to delete or remove a saved collection, or to make room under the ${MAX_AGENT_COLLECTIONS}-collection limit.`,
    shape: { id: ID },
    annotations: annotations("Delete collection", { destructiveHint: true, idempotentHint: true }),
    handler: (_ix, a, ctx) => deleteCollection(a, ctx),
  },
];

export const COLLECTION_TOOL_NAMES: ReadonlySet<string> = new Set(COLLECTION_TOOLS.map((t) => t.name));
