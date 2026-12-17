import { ENDPOINT } from "../connectData";
import type { ToolInfo } from "../../lib/tools";
import { ConnectClients } from "./ConnectClients";
import { ConnectCodeBlock } from "./ConnectCodeBlock";
import { ConnectTools } from "./ConnectTools";
import { ConnectVerify } from "./ConnectVerify";

export type ConnectDevelopersProps = {
  /** The live tool list: null while it loads, empty when the load failed. */
  tools: ToolInfo[] | null;
};

/** "For developers": the protocol details, terminal and editor setup, a raw check, and the tool list. */
export function ConnectDevelopers({ tools }: ConnectDevelopersProps) {
  return (
    <section aria-labelledby="connect-developers">
      <h2 id="connect-developers" className="text-base font-semibold mt-10 mb-3" style={{ color: "var(--tan)" }}>
        For developers
      </h2>
      <p className="text-sm mb-4" style={{ color: "var(--tan-2)" }}>
        The server speaks the{" "}
        <a href="https://modelcontextprotocol.io" target="_blank" rel="noopener noreferrer" className="link-accent">
          Model Context Protocol
        </a>{" "}
        over streamable HTTP. It is read-only and needs your token as{" "}
        <span className="mono">Authorization: Bearer &lt;token&gt;</span>; the snippets below read it from{" "}
        <span className="mono">REDLINE_TOKEN</span>.
      </p>
      <p className="mono text-xs text-tan-3 uppercase tracking-wider mb-2">endpoint</p>
      <ConnectCodeBlock code={ENDPOINT} />
      <ConnectClients />
      <ConnectVerify tools={tools} />
      <ConnectTools tools={tools} />
    </section>
  );
}
