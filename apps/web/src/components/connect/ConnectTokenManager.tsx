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
  not_github: "Personal tokens need a GitHub sign-in.",
};

const control = { background: "var(--surface)", border: "1px solid var(--border)", color: "var(--tan-2)" };

// The bare token leads because Claude's connector form takes it alone; pasting the export line there fails.
function CreatedToken({ token, onDone }: { token: NewApiToken; onDone: () => void }) {
  return (
    <div className="mb-4" data-state="created">
      <p className="text-sm mb-2" style={{ color: "var(--tan-2)" }}>
        Copy your token “{token.label}” now and keep it private: it is only shown once.
      </p>
      <ConnectCodeBlock code={token.token} />
      <details className="text-xs mb-3" style={{ color: "var(--tan-3)" }}>
        <summary className="cursor-pointer">Want it as an environment variable instead?</summary>
        <p className="mt-2 mb-2">For tools that read <span className="mono">REDLINE_TOKEN</span>, add this line to your shell profile.</p>
        <ConnectCodeBlock code={tokenExportLine(token.token)} />
      </details>
      <button type="button" onClick={onDone} className="mono text-xs px-2 py-1 rounded" style={control}>
        done
      </button>
    </div>
  );
}

/** A GitHub user's tokens: create one, see it once, revoke any. */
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
        Apps you signed in to and your tokens are listed here, and revoke turns off just that one. For a tool that
        cannot sign in by itself, type a name such as “Antigravity” and press Create token. Make one token per tool.
      </p>
      <p className="text-sm mb-3" style={{ color: "var(--tan-2)" }}>
        A connected app, or anyone who has one of your tokens, can save collections to your account. It can also see, rename, change or
        delete everything under Collections from agents. This includes collections for private pull requests you have
        access to, with their names and pull request numbers. Neither can read the documents in a private pull
        request. If you think someone else has a token, revoke it.
      </p>
      {created && <CreatedToken token={created} onDone={dismissCreated} />}
      <form onSubmit={submit} className="flex gap-2 mb-2">
        <label htmlFor="token-label" className="sr-only">Token name</label>
        <input id="token-label" value={label} onChange={(e) => setLabel(e.target.value)} maxLength={64}
          placeholder="e.g. Antigravity" className="flex-1 text-sm rounded px-2 py-1" style={control} />
        <button type="submit" disabled={!label.trim()} className="mono text-xs px-3 py-1 rounded" style={control}>
          Create token
        </button>
      </form>
      {error && <p role="alert" className="text-xs mb-2" style={{ color: "var(--error-text)" }}>{ERRORS[error] ?? "That did not work. Try again."}</p>}
      <ConnectTokenList tokens={tokens} onRevoke={revoke} />
    </>
  );
}
