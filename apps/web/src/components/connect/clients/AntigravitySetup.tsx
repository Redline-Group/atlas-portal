import { ENDPOINT } from "../../connectData";
import { ConnectCodeBlock } from "../ConnectCodeBlock";
import { StepHeading, TokenLink, stepList, stepNotes } from "./steps";

// Antigravity reads remote servers from `serverUrl`; it rejects the older `url` and `httpUrl` keys.
export const ANTIGRAVITY_CONFIG = `{
  "mcpServers": {
    "redline-atlas": {
      "serverUrl": "${ENDPOINT}",
      "headers": { "Authorization": "Bearer PASTE_YOUR_TOKEN_HERE" }
    }
  }
}`;

/** Step 1 for Google Antigravity: an entry in its raw MCP config. */
export function AntigravitySetup() {
  return (
    <>
      <StepHeading>1. Add Redline to Antigravity</StepHeading>
      <ol className={stepList.className} style={stepList.style}>
        <li><TokenLink>Create an access token</TokenLink> below and copy it.</li>
        <li>
          Open the MCP settings: in the agent panel click the <strong>…</strong> menu, then{" "}
          <strong>MCP Servers</strong>, <strong>Manage MCP Servers</strong>, and <strong>View raw config</strong>. In
          Antigravity 2.0 the same list is under Settings, <strong>Installed MCP Servers</strong>.
        </li>
        <li>
          Paste this in, then replace <span className="mono">PASTE_YOUR_TOKEN_HERE</span> with your token.
          Keep the word <span className="mono">Bearer</span> and the space after it.
          <ConnectCodeBlock code={ANTIGRAVITY_CONFIG} />
        </li>
        <li>Save the file. Redline Atlas should appear in the MCP server list with its tools; if not, restart Antigravity.</li>
        <li>Ask your question in the agent chat.</li>
      </ol>
      <ul className={stepNotes.className} style={stepNotes.style}>
        <li>
          If the file already lists other servers, add only the <span className="mono">"redline-atlas": {"{ … }"}</span>{" "}
          entry inside the existing <span className="mono">mcpServers</span>, with a comma after the entry before it.
        </li>
        <li>The file is mcp_config.json, in ~/.gemini/config/ for all projects or .agents/ in one project.</li>
      </ul>
    </>
  );
}
