import { useEffect, useState } from "react";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { loadTools, type ToolInfo } from "../lib/tools";
import { ConnectClientPicker } from "./connect/ConnectClientPicker";
import { CONNECT_CLIENTS } from "./connect/connectClients";
import { ConnectTokens } from "./connect/ConnectTokens";
import { ConnectTools } from "./connect/ConnectTools";
import { ConnectUsage } from "./connect/ConnectUsage";

function Intro() {
  return (
    <>
      <p className="mono text-xs text-tan-3 mb-1">connect</p>
      <h1 className="text-xl font-semibold mb-4" style={{ color: "var(--tan)" }}>
        Connect your AI assistant to the Atlas
      </h1>
      <p className="text-sm mb-6" style={{ color: "var(--tan-2)" }}>
        Give your AI assistant direct access to the whole Sky Atlas: every document, how they relate, the named
        entities, on-chain addresses, and the change history. It can then look things up and cite the exact sections
        when it answers. Setup takes about five minutes and needs no coding.
      </p>
      <p className="text-sm mb-6" style={{ color: "var(--tan-2)" }}>
        <strong>Claude can sign in with OAuth, so there is no token to copy.</strong> Choose Claude Desktop or Claude CLI
        below, then follow “1. Add Redline”. At the end you sign in with GitHub and press Allow. For any other tool,
        choose it below and use an <a href="#connect-tokens" className="link-accent">access token</a>.
      </p>
    </>
  );
}

// Every tool's step 1 is rendered; the picker's CSS hides all but the chosen one (see connectClients.ts).
export function ConnectPage() {
  useDocumentTitle("Connect (MCP) — Redline Portal");
  const [tools, setTools] = useState<ToolInfo[] | null>(null);
  useEffect(() => {
    loadTools().then(setTools).catch(() => setTools([]));
  }, []);
  return (
    <div className="flex-1 overflow-y-auto px-6 py-8">
      <div className="max-w-3xl mx-auto">
        <Intro />
        <div className="connect-clients">
          <ConnectClientPicker />
          {CONNECT_CLIENTS.map(({ id, Setup }) => (
            <section key={id} data-client={id}>
              <Setup />
            </section>
          ))}
          <ConnectUsage />
          <ConnectTokens />
        </div>
        <ConnectTools tools={tools} />
      </div>
    </div>
  );
}
