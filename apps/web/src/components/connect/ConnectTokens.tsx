import { useAuth } from "../chat/auth";
import { usersEnabled } from "../../lib/usersEnabled";
import { authProviders } from "../../lib/authProviders";
import { ConnectTokenManager } from "./ConnectTokenManager";

const note = "text-sm mb-4";

// Personal tokens belong to GitHub accounts, so only GitHub sign-in is offered here.
function TokenGate() {
  const { user, loading, openAuth } = useAuth();
  if (!usersEnabled() || !authProviders().includes("github")) {
    return <p className={note} style={{ color: "var(--tan-2)" }}>Ask the Redline team for an access token.</p>;
  }
  if (loading) return null;
  if (user?.provider === "github") return <ConnectTokenManager />;
  return (
    <p className={note} style={{ color: "var(--tan-2)" }}>
      {user && "Tokens belong to GitHub accounts, not the one you are signed in with. "}
      <button type="button" className="link-accent" onClick={() => openAuth("github")}>
        Sign in with GitHub
      </button>{" "}
      to see your connected apps and create a token. No GitHub account? Making one at{" "}
      <a href="https://github.com/signup" target="_blank" rel="noopener noreferrer" className="link-accent">
        github.com/signup
      </a>{" "}
      is free and takes a minute.
    </p>
  );
}

/** Where a GitHub user sees and revokes their connected apps, and creates personal tokens for tools that cannot sign in. */
export function ConnectTokens() {
  return (
    <section aria-labelledby="connect-tokens" style={{ scrollMarginTop: "64px" }}>
      <h2 id="connect-tokens" style={{ color: "var(--tan)", scrollMarginTop: "64px" }} className="text-base font-semibold mt-8 mb-3">
        Connected apps and access tokens
      </h2>
      <TokenGate />
    </section>
  );
}
