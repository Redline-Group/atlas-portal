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
        what: "Give Claude, or any MCP client such as Claude Code or Cursor, direct access to the Atlas.",
        how: [
          "Open the Connect page and follow its three steps: sign in with GitHub and press Create token, add Redline Atlas as a custom connector in Claude (Sign-in method: API key, paste the token), then switch it on in a chat from the + button under Connectors.",
          "Developers: the For developers section has the Claude Code command and an `.mcp.json` snippet, which read the token from `REDLINE_TOKEN`.",
          "Ask your assistant to search, traverse, look up an address, or pull a report — it cites the Atlas directly.",
          "Monthly settlement dollar questions use `external_msc` (Soter Labs workbooks / Sky Forum) — that tool is labeled not-Atlas.",
          "Ask what open Atlas pull requests propose — `atlas_open_prs` lists them, and the preview tools read the changes of any whose public preview has been built on the Preview page.",
          "The Connect page lists the live tool set, so it always matches what the server is actually serving.",
        ],
        note:
          "Where sign-in with GitHub is available, anyone signed in with GitHub creates their own token with the Create token button under Access tokens on the Connect page; it is shown once, and the same list revokes it. Where it is not, ask the Redline team for access.",
      },
    ],
  };
