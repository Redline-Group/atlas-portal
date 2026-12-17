import { USAGE_EXAMPLES } from "../connectData";

const text = { color: "var(--tan-2)" };

/** Step 3, "Ask Claude about the Atlas": turning the connector on, example questions, and the tools they reach. */
export function ConnectUsage() {
  return (
    <>
      <h2 className="text-base font-semibold mt-8 mb-3" style={{ color: "var(--tan)" }}>
        3. Ask Claude about the Atlas
      </h2>
      <p className="text-sm mb-3" style={text}>
        In a new chat, click the <strong>+</strong> button at the bottom left, choose <strong>Connectors</strong>, and
        switch on <strong>Redline Atlas</strong>. Turn it on in each chat where you want it. When Claude asks to use a
        Redline tool, allow it.
      </p>
      <p className="text-sm mb-4" style={text}>
        Then ask in plain language; Claude picks the right Atlas tools itself. Ask it to <em>cite the exact sections</em>{" "}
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
        If Claude says it cannot reach Redline or is not authorized, the token was pasted wrong or has been revoked.
        Create a new token in step 1, remove Redline Atlas in Claude, and add it again.
      </p>
    </>
  );
}
