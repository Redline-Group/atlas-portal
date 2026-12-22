import { ENDPOINT } from "../connectData";
import { ConnectCodeBlock } from "./ConnectCodeBlock";

/** "Check it from a terminal": a raw tools/list call, for tools that show no connection status. */
export function ConnectVerify() {
  return (
    <>
      <h3 className="text-sm font-semibold mt-6 mb-2" style={{ color: "var(--tan)" }}>
        Check it from a terminal
      </h3>
      <p className="text-xs mb-2" style={{ color: "var(--tan-3)" }}>
        With <span className="mono">REDLINE_TOKEN</span> set (the export line shown when you create a token), this should list the
        server's tools; an error mentioning authentication means the token is wrong or revoked:
      </p>
      <ConnectCodeBlock
        code={`curl -s ${ENDPOINT} \\
  -H "Authorization: Bearer $REDLINE_TOKEN" \\
  -H 'Content-Type: application/json' \\
  -H 'Accept: application/json, text/event-stream' \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'`}
      />
    </>
  );
}
