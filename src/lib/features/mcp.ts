import type { FeatureGroup } from "../features-types.ts";

export const mcp: FeatureGroup = {
    key: "mcp",
    title: "Connect (MCP)",
    route: "/connect",
    blurb:
      "Connect your own AI assistant to the Atlas over MCP — tools for search, traversal, entities, history, and reports.",
    features: [
      {
        name: "Connecting a client",
        what: "Give your AI assistant (Claude Desktop, the Claude CLI, Antigravity, or any MCP client) direct access to the Atlas.",
        how: [
          "Open the Connect page and pick your AI tool under “Which AI tool do you use?”; the page then shows only that tool's steps.",
          "Claude signs in by itself: add the Redline address, sign in with GitHub on the page that opens, and press Allow. Other tools use an access token, which you make with the Create token button under Connected apps and access tokens. Claude can use a token too.",
          "Ask your assistant to search, traverse, look up an address, or pull a report — it cites the Atlas directly.",
          "Monthly settlement dollar questions use `external_msc` (Soter Labs workbooks / Sky Forum) — that tool is labeled not-Atlas.",
          "Ask what open Atlas pull requests propose — `atlas_open_prs` lists them, and the preview tools read the changes of any whose public preview has been built on the Preview page.",
          "Ask your assistant to save documents as a collection, for example “save these search results as a collection called Rates”. It answers with a link that opens the reader filtered to those documents, or that PR preview's reader when you name a preview. Your assistant can also list, rename, change and delete the collections it made for you. They appear in your saved collections at /collections.",
          "The Connect page lists the live tool set, so it always matches what the server is actually serving.",
        ],
        note:
          "Where sign-in with GitHub is available, anyone signed in with GitHub can connect Claude or create a token. A token is shown once. The list under Connected apps and access tokens on the Connect page shows both, and its revoke button turns off just that one. An app you do not use for 30 days is disconnected. Where it is not, ask the Redline team for access. Saving collections needs your own sign-in or token: a team access token cannot save them. Each person can keep a limited number of collections made by agents, and deletes old ones on /collections.",
      },
    ],
  };
