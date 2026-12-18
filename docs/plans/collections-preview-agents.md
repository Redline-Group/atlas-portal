# Collections in preview, and collections from agents

Status: Phase 1 built, 2026-12-18. Phases 2 and 3 planned. Decisions are the owner's. A design consult with grok-4.7 informed them. Build on `origin/main`, because the personal API tokens from #649 and #651 exist only there.

## What we are building

1. Collections work inside `/preview/<id>/`: select documents, save, open, and share.
2. Agents create, list, update and delete collections over MCP. The in-app chat can also save a named collection.
3. The collections page gains a third tab, **Collections from agents**, next to My collections and Collections from conversations.
4. A collection shows a small label: **made for sky-ecosystem#256**, **made for owner#12**, **made for branch** or **made for owner:branch**.

## The model

**A collection is a list of document UUIDs. It is not tied to any atlas.** A reader shows the ids its atlas contains and hides the rest. A collection made on a PR therefore fills in on live once the PR merges.

**The link carries the target.**

| Link | Opens |
|---|---|
| `/c/<id>` | the live atlas, filtered to the collection |
| `/preview/<previewId>/c/<id>` | that preview, filtered to the collection |
| Open on the collections page | the atlas the viewer is in now, live or preview |

The share button copies the link for the atlas the viewer is in. An agent builds the link for the preview it names, or the live link when it names none.

**"Made for" is provenance only.** It is set once at creation: from the preview the reader is in, the preview id an agent passes, or the preview the chat page names. Update never changes it. It never decides where a link opens.

**Privacy comes from filtering on read.** A document id alone reveals nothing. Even so, the public read returns only the ids that exist in the atlas the request names. The live atlas returns only live ids. A preview returns only that preview's ids, and the preview's own access check already gates it. An id that exists only in a private preview therefore leaves the server only for people who can open that preview. No private-repo tag is stored, and the selection stays a plain list of ids.

The owner's own list returns the full id list. Open and Update need it: an owner who opens a collection on live and clicks Update must not lose the ids that only a preview has. A shared link clears the active collection id (`SharedCollectionOpener.tsx`), so a filtered read can never be saved back over the row.

**A private preview's label and name are gated.** "Made for owner#12" shows that a private repo and PR exist, and a name can describe private work. A collection made for a private preview stores `made_for_private = true`. Its public read shows the real label and name only to a **cleared viewer**: a signed-in user on `INTERNAL_GITHUB_LOGINS` (`isInternalUser`, `src/server/auth-me.ts`), or a signed-in user whose GitHub access to that repo passes `authorizeUserRepoAccess`. Every other viewer, signed out included, gets the label "made for Private" and no name. The owner always sees both on their own list.

The Selected pill shows the collection name today. For a viewer who gets no name, it shows "Shared collection", as the owner chose.

**Missing documents.** Every stored id is kept. The tree and the card list already hide ids the current atlas lacks (`selectedTree.ts`, `CollectionDocList.tsx`). Add one line under the list: "N documents are not in this atlas." Never fetch titles from another atlas to fill the gap.

**A preview that is gone.** A closed or merged PR still resolves, so its link still opens. A deleted branch, a deleted repo, or a private repo the viewer cannot read fails in `PreviewGate` with the existing error page. The collection stays. Open from the collections page still applies it to an atlas that exists.

## Phase 1: server data and access

One PR. No UI change except what the API returns.

**Migration `054_collections_origin.sql`** adds to `collections`:

- `origin TEXT NOT NULL DEFAULT 'user'`, with a check for `user` or `agent`.
- `agent_surface TEXT NULL`, with a check for `mcp` or `chat`. Set only when `origin = 'agent'`.
- `api_token_id UUID NULL REFERENCES api_tokens(id) ON DELETE SET NULL`. Revoking a token sets `revoked_at` and keeps the row, so the collection keeps its link to the token's label.
- `made_for TEXT NULL`: the normalized preview id (`pull-256`, `owner:branch`, `owner:repo:pull-N`, a branch, or a 40-hex SHA). Null means made on live.
- `made_for_repo TEXT NULL` and `made_for_private BOOLEAN NOT NULL DEFAULT false`: set by the server from the resolved preview, never by the client. The repo is what the cleared-viewer check asks GitHub about, because a bare SHA id does not name one.
- An index on `(user_id, origin, updated_at DESC)`.

**Saves.** A save from inside a preview sends `madeFor`. The server resolves it as the saver. When the preview is private, the server checks the saver's access with `authorizeUserRepoAccess` (`src/server/preview/access.ts`). `forbidden` rejects the save with 404, and `unavailable` rejects it with 503. Nothing is written in either case. The stored ids are whatever the client sent. Nothing is dropped on write, because a PR may add documents that live does not have yet.

**Reads.**

- `GET /api/collections/:id/shared?sha=<preview sha>`: with no `sha`, filter the ids to the server's in-memory live index, which the chat tools already read. With `sha`, run `gateSha` (`src/server/preview/sha-gate.ts`), the same gate every sha-keyed preview response uses, and filter to the bundle's doc ids (`loadPreviewDocs`, `src/server/preview/bundle-read.ts`). The reader already knows its sha, so the server needs no GitHub resolve here. The gate runs before the collection lookup, so its denial never depends on whether the collection exists. A bundle that is not built answers 404, and the reader asks only after `PreviewGate` reports ready. The body gains `hiddenCount` (how many stored ids were dropped) and the label. When `made_for_private` is true, the answer carries `private, no-store`, and the server checks whether the viewer is cleared, as "The model" defines. A viewer inside the same private preview has already passed its gate and needs no second check. An uncleared viewer gets `name: null`, `madeFor: null` and the label "Private". The check runs on every read, so a viewer who loses repo access, or leaves the internal list, loses the name within the 60-second cache in `access.ts`.
- `GET /api/collections`: owner only, full id lists. It returns `origin`, `agentSurface`, `madeFor`, `madeForLabel` and `tokenLabel`. A private label shows to its owner, because they made it.
- The summary model (`collection-summary.ts`) is unchanged. It already sees only live titles.

**Label helper** in `src/lib/collectionLabel.ts`, shared by server and client:

- `pull-256` gives `sky-ecosystem#256`, from `CANONICAL_REPO` in `resolve.ts`.
- `owner:repo:pull-N` gives `owner#N`.
- `owner:branch` and `owner:repo:branch` give `owner:branch`. The URL `~` decodes back to `/`.
- A canonical branch gives the branch name.
- A SHA gives its first 7 characters.

**Tests.** The migration against a real Postgres. `/shared` on live drops an id that only a preview has. `/shared?sha=` drops ids the bundle lacks, and passes a gate denial through before any collection lookup. For a private-preview collection, a signed-out read and a read by a user without access both get `name: null` and "made for Private". An internal user and a user with repo access both get the real name and label. The save rejects a private `madeFor` the saver cannot read.

## Phase 2: collections inside preview

One PR. Front end only, plus the label on cards.

- Mount `SelectionProvider` inside `PreviewGate` with the **same** storage key. Remove the "intentionally not mounted" comment in `selection.tsx:34`. The live and preview readers then share one selection, as the owner chose.
- Show the document checkbox (`CollapsibleNode.tsx`) and the search-result checkbox (`SearchResult.tsx`) in preview. Show the Selected pill, Save and the collections button on the preview tree bar (`SelectionTreeToggle.tsx`).
- Check that `/collections` and `/c/:id` resolve under the preview router base. `src/lib/routes.ts` says `/preview` is picked from `window.location` before the router mounts. A client-side navigate therefore cannot enter a preview. Going from live into a preview needs `window.location.assign`.
- `SharedCollectionOpener` behaves the same in both places. Inside a preview it adds `?sha=<sha>` to the shared read. It loads the returned ids into the selection and goes to `atlas?subset=selected` under the current router base. It needs no redirect, because the link itself names the atlas. When `hiddenCount` is above zero, it shows "N documents are not in this atlas." When the read returns `name: null`, the pill shows the placeholder.
- `ShareLinkButton` copies `/preview/<currentPreviewId>/c/<id>` inside a preview and `/c/<id>` on live.
- **Subset parameter.** `subset=selected` and `subset=changed` share one URL parameter (`atlasSubset.ts`). Opening a collection sets `selected`. The change filter returns when the viewer picks it again, and the selection stays.
- Save inside a preview sends `madeFor`. Save on live sends none.
- Cards on every tab show "made for <label>" when `madeFor` is set.
- Add the "N documents are not in this atlas" line to the card and to the selected-only tree.
- Add the **Collections from agents** tab to `CollectionsViewToggle.tsx`. My collections lists `origin = user`. The new tab lists `origin = agent` and shows "via chat" or the token's label.

**Tests.** The share button copies the right link in live and in preview. Opening a collection in a preview filters the preview tree. The label helper covers every id form.

## Phase 3: agent tools for MCP and chat

One PR.

**Carrying the caller.** `mcp-route.ts` drops the principal today. Pass it into `createMcpServer` and on into a new `ToolCallContext` field, `principal?: { userId: string; tokenId: string }`. Do **not** set `userId` on the MCP context. The comment in `tool-context.ts` says it is never set on MCP. The preview tools choose the MCP path by `surface` (`openPreviewForTool`, `tool-access.ts:187`), and `bundleAccess` reads `userId`. Keeping the two fields apart means the existing preview tools cannot start reading private bundles or starting builds. Add a test that pins this: an MCP call with a principal still gets `not-found` for a private preview from `atlas_preview_get` and `atlas_preview_diff`.

Chat sets `principal` from its signed-in user, and its `tokenId` is null.

**Tools**, in a new `registry-collections.ts`, listed in the shared tool registry so chat and MCP both get them. Each tool requires `ctx.principal`. A service token, or a chat with no signed-in user, gets `personal_token_required` and nothing is written. Annotations: `readOnlyHint: false`. Delete also gets `destructiveHint: true`.

- `atlas_collection_create`: `name` (1 to 32 characters), `ids` (1 to 8,000 UUID strings, first-seen order kept), optional `preview_id`.
  - When `preview_id` is set, resolve it as the principal's user. Denial, an unknown id, and a private repo the user cannot read all return `not-found`. Nothing builds.
  - The preview sets `made_for` and `made_for_private`.
  - Ids are stored as sent. Unknown ids are not dropped, because a PR may add them. Reads filter them, as Phase 1 defines.
  - Cap: 100 collections with `origin = agent` per user. Past that, `agent_collection_limit`, and the text tells the agent the person must delete some on the collections page.
  - Returns `{ id, name, count, url, madeFor, private }`. `url` is the link for `preview_id`, or the live link, built from `config.appUrl`. When `private` is true, the text says only people with access to that repo can open it.
- `atlas_collection_list`: the caller's agent collections, newest first. Each item has id, name, count, url, label and `updatedAt`. It returns no id lists and no titles.
- `atlas_collection_update`: `id`, optional `name`, optional `ids` (replace) and optional `preview_id`. A `preview_id` here only picks the returned link, after the same access check. It never changes `made_for`. Only `origin = agent` rows owned by the principal's user can be updated. Anything else returns `not-found`.
- `atlas_collection_delete`: `id`. The same ownership rule applies.

**Analytics.** `mcp.ts` logs tool arguments to PostHog. For the collection tools, log the tool name, the id count and whether the collection is private. Leave out the name, the ids and the preview id. Chat's content capture is already off for turns that touched a private repo.

**Docs and chores in the same PR:**

- `src/server/preview/CLAUDE.md`: amend "MCP never builds and sees only public canonical PRs". Collection tools resolve a preview as the token's owner, never build, and never return preview content.
- `tool-context.ts`: document `principal`.
- The MCP registry pin test in `src/server/mcp-tools.test.ts`.
- `src/lib/featuresData.ts`: a collections-in-preview entry and an agent-collections entry. Name the real controls.
- `patch-notes.md`: one bullet per public change, dated on the day it deploys.
- The `/connect` page text, if it lists what a token allows.

**Tests.** A service token is refused. Create for a private preview without access writes nothing and returns `not-found`. The cap holds. Update and delete refuse a user-made collection. The PostHog payload of a private create holds no name or ids.

## Order and size

Phase 1 must land first. Phases 2 and 3 touch different files and can run in parallel after it. Each new file stays within the advisory size limits (file 120 lines, function 24 lines, `.tsx` function 36 lines).

## Risks

- **Last save wins.** Two tabs can hold the same active collection, and both Update buttons write one row.
- **An agent loop** can fill its 100-row cap with junk. The person deletes rows on the collections page.
- **A merged PR's link** keeps opening the PR view, not live. The PR's own banner shows that it merged.
