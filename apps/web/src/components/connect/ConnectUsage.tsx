import { USAGE_EXAMPLES } from "../connectData";

const text = { color: "var(--tan-2)" };

/** Step 2, "Ask about the Atlas", shared by every tool: example questions, the tools they reach, and the usual fix. */
export function ConnectUsage() {
  return (
    <>
      <h2 className="text-base font-semibold mt-8 mb-3" style={{ color: "var(--tan)" }}>
        2. Ask about the Atlas
      </h2>
      <p className="text-sm mb-4" style={text}>
        Ask in plain language; your assistant picks the right Atlas tools itself. Ask it to <em>cite the exact sections</em>{" "}
        and you get references you can check rather than a paraphrase. Some questions to try:
      </p>
      <ul className="space-y-2 mb-4">
        {USAGE_EXAMPLES.map((e) => (
          <li key={e.ask} className="text-xs" style={text}>
            <span style={{ color: "var(--tan)" }}>“{e.ask}”</span>{" "}
            <span className="text-tan-3">
              <span className="enlargen">→</span> {e.tools.map((t) => (
                <span key={t} className="mono mcp-tool-name">
                  {t}{" "}
                </span>
              ))}
            </span>
          </li>
        ))}
      </ul>
      <p className="text-xs mb-8" style={{ color: "var(--tan-3)" }}>
        If your assistant says it cannot reach Redline or is not authorized, sign in again from its settings. If you
        gave it an access token, the token was pasted wrong or has been revoked: create a new one and do step 1 again.
      </p>
    </>
  );
}
