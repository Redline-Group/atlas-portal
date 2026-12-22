// Static content for the /connect page (ConnectPage.tsx). Kept out of the
// component so the page stays a thin layout. All strings, no JSX.

export const ENDPOINT = "https://atlas.redline.support/mcp";

// Caveats under the Claude Desktop steps (clients/ClaudeDesktopSetup.tsx), from Claude's custom-connector help page.
export const CLAUDE_NOTES: string[] = [
  "On the Free plan Claude allows one custom connector.",
  "Claude cannot edit a connector. To change how it signs in or use a new token, remove Redline Atlas in the same settings page and add it again.",
];

// Example prompts for step 2, "Ask about the Atlas" — natural-language asks paired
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
