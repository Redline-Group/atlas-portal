import { useState, type FormEvent } from "react";
import { useApiTokens } from "../../hooks/useApiTokens";
import { tokenExportLine, type NewApiToken } from "../../lib/apiTokens";
import { ConnectCodeBlock } from "./ConnectCodeBlock";
import { ConnectTokenList } from "./ConnectTokenList";

const ERRORS: Record<string, string> = {
  too_many_tokens: "You have the most tokens allowed. Revoke one first.",
  label_too_long: "Keep the name to 64 characters.",
  empty_label: "Give the token a name.",
  unauthenticated: "Your sign-in has expired. Reload the page and sign in again.",
  not_internal: "Personal tokens are for the Redline team.",
};

const control = { background: "var(--surface)", border: "1px solid var(--border)", color: "var(--tan-2)" };

function CreatedToken({ token, onDone }: { token: NewApiToken; onDone: () => void }) {
  return (
    <div className="mb-4" data-state="created">
      <p className="text-xs mb-2" style={{ color: "var(--tan-3)" }}>
        Copy “{token.label}” now: it is not shown again. Add this line to your shell profile; the setup snippets below read it.
      </p>
      <ConnectCodeBlock code={tokenExportLine(token.token)} />
      <button type="button" onClick={onDone} className="mono text-xs px-2 py-1 rounded" style={control}>
        done
      </button>
    </div>
  );
}

/** A team member's tokens: create one, see it once, revoke any. */
export function ConnectTokenManager() {
  const { tokens, created, error, create, revoke, dismissCreated } = useApiTokens(true);
  const [label, setLabel] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    void create(label.trim()).then((ok) => ok && setLabel(""));
  };
  return (
    <>
      <p className="text-sm mb-3" style={{ color: "var(--tan-2)" }}>
        One personal token works for the MCP server and every other token-gated Redline route. Name each after the
        machine or tool that uses it, so you can revoke just that one.
      </p>
      {created && <CreatedToken token={created} onDone={dismissCreated} />}
      <form onSubmit={submit} className="flex gap-2 mb-2">
        <label htmlFor="token-label" className="sr-only">Token name</label>
        <input id="token-label" value={label} onChange={(e) => setLabel(e.target.value)} maxLength={64}
          placeholder="e.g. work laptop" className="flex-1 text-sm rounded px-2 py-1" style={control} />
        <button type="submit" disabled={!label.trim()} className="mono text-xs px-3 py-1 rounded" style={control}>
          Create token
        </button>
      </form>
      {error && <p role="alert" className="text-xs mb-2" style={{ color: "var(--error-text)" }}>{ERRORS[error] ?? "That did not work. Try again."}</p>}
      <ConnectTokenList tokens={tokens} onRevoke={revoke} />
    </>
  );
}
