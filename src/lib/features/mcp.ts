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
          "Step 1 is the same for every tool: sign in with GitHub and press Create token. Step 2 is the chosen tool's setup, ending with how to switch the connection on and check it.",
          "Ask your assistant to search, traverse, look up an address, or pull a report — it cites the Atlas directly.",
          "Monthly settlement dollar questions use `external_msc` (Soter Labs workbooks / Sky Forum) — that tool is labeled not-Atlas.",
          "Ask what open Atlas pull requests propose — `atlas_open_prs` lists them, and the preview tools read the changes of any whose public preview has been built on the Preview page.",
          "Ask your assistant to save documents as a collection, for example “save these search results as a collection called Rates”. It answers with a link that opens the reader filtered to those documents, or that PR preview's reader when you name a preview. Your assistant can also list, rename, change and delete the collections it made for you. They appear in your saved collections at /collections.",
          "The Connect page lists the live tool set, so it always matches what the server is actually serving.",
        ],
        note:
          "Where sign-in with GitHub is available, anyone signed in with GitHub creates their own token with the Create token button under Access tokens on the Connect page; it is shown once, and the same list revokes it. Where it is not, ask the Redline team for access. Saving collections needs your own token: a team access token cannot save them. Each person can keep a limited number of collections made by agents, and deletes old ones on /collections.",
      },
    ],
  };
