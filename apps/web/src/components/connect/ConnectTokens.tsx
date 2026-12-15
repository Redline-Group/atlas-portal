import { useAuth } from "../chat/auth";
import { usersEnabled } from "../../lib/usersEnabled";
import { authProviders } from "../../lib/authProviders";
import { ConnectTokenManager } from "./ConnectTokenManager";

const note = "text-sm mb-4";

// Personal tokens are for team accounts, which are always GitHub logins
// (INTERNAL_GITHUB_LOGINS), so only GitHub sign-in is offered here.
function TokenGate() {
  const { user, loading, openAuth } = useAuth();
  if (!usersEnabled() || !authProviders().includes("github")) {
    return <p className={note} style={{ color: "var(--tan-2)" }}>Ask the Redline team for an access token.</p>;
  }
  if (loading) return null;
  if (!user) {
    return (
      <p className={note} style={{ color: "var(--tan-2)" }}>
        Redline team members{" "}
        <button type="button" className="link-accent" onClick={() => openAuth("github")}>
          sign in with GitHub
        </button>{" "}
        to create a personal token. Everyone else, ask the Redline team for access.
      </p>
    );
  }
  if (!user.internal) {
    return <p className={note} style={{ color: "var(--tan-2)" }}>Personal tokens are for the Redline team. Ask the team for access.</p>;
  }
  return <ConnectTokenManager />;
}

/** "Access tokens": where a team member creates and revokes their personal tokens. */
export function ConnectTokens() {
  return (
    <section aria-labelledby="connect-tokens" style={{ scrollMarginTop: "64px" }}>
      <h2 id="connect-tokens" style={{ color: "var(--tan)", scrollMarginTop: "64px" }} className="text-base font-semibold mt-8 mb-3">
        Access tokens
      </h2>
      <TokenGate />
    </section>
  );
}
