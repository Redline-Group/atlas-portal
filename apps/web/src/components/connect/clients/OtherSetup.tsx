import { ENDPOINT } from "../../connectData";
import { ConnectCodeBlock } from "../ConnectCodeBlock";
import { ConnectVerify } from "../ConnectVerify";
import { StepHeading, TokenLink, stepList, stepNotes } from "./steps";

export const OTHER_CONFIG = `{
  "mcpServers": {
    "redline-atlas": {
      "type": "http",
      "url": "${ENDPOINT}",
      "headers": { "Authorization": "Bearer PASTE_YOUR_TOKEN_HERE" }
    }
  }
}`;

// mcp-remote's own README passes the header through env: some tools split args containing a space.
export const MCP_REMOTE_CONFIG = `{
  "mcpServers": {
    "redline-atlas": {
      "command": "npx",
      "args": ["mcp-remote", "${ENDPOINT}", "--header", "Authorization:\${AUTH_HEADER}"],
      "env": { "AUTH_HEADER": "Bearer PASTE_YOUR_TOKEN_HERE" }
    }
  }
}`;

/** Step 1 for any other MCP client: the three settings, a config file shape, a stdio bridge, and a raw check. */
export function OtherSetup() {
  return (
    <>
      <StepHeading>1. Add Redline to your AI tool</StepHeading>
      <ol className={stepList.className} style={stepList.style}>
        <li><TokenLink>Create an access token</TokenLink> below and copy it.</li>
        <li>
          Find where your tool adds an MCP server (often called a remote, HTTP, or custom server) and enter:
          <ul className="list-disc pl-5 mt-1 space-y-1">
            <li>URL: <span className="mono">{ENDPOINT}</span></li>
            <li>Transport: <strong>Streamable HTTP</strong> (sometimes just “HTTP”)</li>
            <li>
              Header <span className="mono">Authorization</span> with the value <span className="mono">Bearer</span>, a
              space, and your token
            </li>
          </ul>
        </li>
        <li>
          If your tool uses a JSON config file instead, add this and replace the placeholder with your token:
          <ConnectCodeBlock code={OTHER_CONFIG} />
        </li>
        <li>
          If your tool can only run local servers, bridge with mcp-remote (needs Node.js):
          <ConnectCodeBlock code={MCP_REMOTE_CONFIG} />
        </li>
      </ol>
      <ul className={stepNotes.className} style={stepNotes.style}>
        <li>Key names differ between tools (url, serverUrl, httpUrl): check your tool's MCP documentation.</li>
      </ul>
      <ConnectVerify />
    </>
  );
}
