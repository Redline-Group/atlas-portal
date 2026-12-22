// The AI tools the Connect page has setup steps for, in picker order; the first is selected by default.
// Adding a tool is one entry here plus its step-1 component under ./clients/.
import type { ComponentType } from "react";
import { ClaudeDesktopSetup } from "./clients/ClaudeDesktopSetup";
import { ClaudeCliSetup } from "./clients/ClaudeCliSetup";
import { AntigravitySetup } from "./clients/AntigravitySetup";
import { OtherSetup } from "./clients/OtherSetup";

export interface ConnectClient {
  id: string;
  label: string;
  /** Step 1 for this tool, ending with how to turn the connection on and check it. */
  Setup: ComponentType;
}

export const CONNECT_CLIENTS: ConnectClient[] = [
  { id: "claude-desktop", label: "Claude Desktop", Setup: ClaudeDesktopSetup },
  { id: "claude-cli", label: "Claude CLI", Setup: ClaudeCliSetup },
  { id: "antigravity", label: "Antigravity", Setup: AntigravitySetup },
  { id: "other", label: "Other", Setup: OtherSetup },
];

// Every tool's steps stay in the page, so an agent reading it gets all of them; CSS shows the picked one.
export const clientVisibilityCss = (clients: ConnectClient[]): string =>
  clients
    .map(
      (c) =>
        `.connect-clients:has(input[name="connect-client"][value="${c.id}"]:checked) [data-client]:not([data-client="${c.id}"]){display:none}`,
    )
    .join("\n");
