// Static content for the /connect page (ConnectPage.tsx). Kept out of the
// component so the page stays a thin layout. All strings, no JSX.

export const ENDPOINT = "https://atlas.redline.support/mcp";

// Caveats under step 2's Claude connector steps (ConnectClaude.tsx), from Claude's custom-connector help page.
export const CLAUDE_NOTES: string[] = [
  "On the Free plan Claude allows one custom connector.",
  "Claude cannot edit a connector. To use a new token, remove Redline Atlas in the same settings page and add it again.",
];

// Setup snippets for developer clients; Claude itself is step 2 (ConnectClaude.tsx). `code` is copyable verbatim.
export const CLIENTS: { name: string; note: string; code: string }[] = [
  {
    name: "Claude Code (CLI)",
    note: "One command adds it as an HTTP server. Export `REDLINE_TOKEN` first: your shell fills the token in when the command runs, so after you change tokens run `claude mcp remove redline-atlas` and add it again. Check it with `claude mcp list`: a failed connection usually means the token is missing or revoked.",
    code: `claude mcp add --transport http redline-atlas ${ENDPOINT} --header "Authorization: Bearer $REDLINE_TOKEN"`,
  },
  {
    name: "Project config (.mcp.json, Cursor, Windsurf, …)",
    note: "Claude Code reads this from `.mcp.json` and fills in `${REDLINE_TOKEN}` from your environment. Other editors use a similar shape but their own syntax for environment variables, or none: check your editor's MCP docs, or paste the token in place of `${REDLINE_TOKEN}`.",
    code: `{
  "mcpServers": {
    "redline-atlas": {
      "type": "http",
      "url": "${ENDPOINT}",
      "headers": { "Authorization": "Bearer \${REDLINE_TOKEN}" }
    }
  }
}`,
  },
];

// Example prompts for the "Using it" section — natural-language asks paired
// with the tool(s) an assistant typically reaches for. Illustrative, not exact.
export const USAGE_EXAMPLES: { ask: string; tools: string[] }[] = [
  { ask: "What are the Operational Facilitator's responsibilities?", tools: ["atlas_entity", "atlas_search"] },
  { ask: "What did PR #256 change in the atlas?", tools: ["atlas_pr"] },
  { ask: "What Atlas changes are proposed but not merged yet?", tools: ["atlas_open_prs", "atlas_preview_diff"] },
  { ask: "Who controls address 0x…?", tools: ["atlas_get_address"] },
  { ask: "How does the facilitator → executor → prime chain work?", tools: ["atlas_describe", "atlas_traverse"] },
  { ask: "What Active Data is Spark responsible for, and has any of it changed recently?", tools: ["atlas_query"] },
  { ask: "How much did Spark send to Sky last cycle?", tools: ["external_msc"] },
  { ask: "Rank primes by To Sky in 2026-07", tools: ["external_msc"] },
];
