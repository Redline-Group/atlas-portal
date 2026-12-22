import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { useConsent } from "../../hooks/useConsent";
import { useAuth } from "../chat/auth";
import { ConsentCard } from "./ConsentCard";

const ERRORS: Record<string, string> = {
  unknown_client: "This sign-in link is not valid. Go back to your app, remove Redline and add it again.",
  bad_redirect: "This sign-in link returns to an address the app did not register, so it was stopped. Go back to your app and start again.",
  too_many_connections: "You have the most connected apps allowed. Revoke one on the Connect page, then try again.",
  unauthenticated: "Your sign-in has expired. Reload the page and sign in again.",
  not_github: "Connecting an app needs a GitHub sign-in.",
};

const button = "text-sm px-4 py-2 rounded";
const plain = { background: "var(--surface)", border: "1px solid var(--border)", color: "var(--tan-2)" };

function SignInFirst({ google }: { google: boolean }) {
  const { openAuth } = useAuth();
  return (
    <>
      <p className="text-sm mb-4" style={{ color: "var(--tan-2)" }}>
        {google ? "Connecting an app needs a GitHub account, not the one you are signed in with." : "Sign in first. You then come back to this page."}
      </p>
      <button type="button" onClick={() => openAuth("github")} className={button} style={plain}>
        Sign in with GitHub
      </button>
    </>
  );
}

/** /connect/authorize: where a person signs in and lets an app such as Claude use the MCP server as them. */
export function AuthorizePage() {
  useDocumentTitle("Connect an app — Redline Portal");
  const { user, loading } = useAuth();
  // Not wouter's useSearch, which decodes: the app must get its state back unchanged.
  const { request, error, sending, allow } = useConsent(window.location.search.slice(1));
  const github = user?.provider === "github";
  return (
    <div className="flex-1 overflow-y-auto px-6 py-8">
      <div className="max-w-xl mx-auto">
        <h1 className="text-xl font-semibold mb-4" style={{ color: "var(--tan)" }}>Connect an app to Redline Portal</h1>
        {error && (
          <p role="alert" className="text-sm mb-4" style={{ color: "var(--error-text)" }}>
            {ERRORS[error] ?? "That did not work. Try again."}
          </p>
        )}
        {request && !loading && !github && <SignInFirst google={user !== null} />}
        {request && !loading && github && <ConsentCard request={request} sending={sending} onAllow={() => void allow()} />}
      </div>
    </div>
  );
}
