import { useAuth } from "../chat/auth";
import type { ConsentRequest } from "../../lib/oauthConsent";

export type ConsentCardProps = {
  request: ConsentRequest;
  sending: boolean;
  onAllow: () => void;
};

const text = { color: "var(--tan-2)" };
const button = "text-sm px-4 py-2 rounded";

function Powers({ team }: { team: boolean }) {
  return (
    <ul className="list-disc pl-5 space-y-1 text-sm mb-4" style={text}>
      <li>Read the Atlas, its history and the reports.</li>
      <li>
        Save collections to your account, and see, rename, change or delete everything under Collections from agents.
        This includes the names and pull request numbers of collections for private pull requests.
      </li>
      {team && <li>Create short-lived tokens for the Redline team's blockchain endpoint, because you are on the team.</li>}
    </ul>
  );
}

/** What an app asks for, who is allowing it, and the choice. */
export function ConsentCard({ request, sending, onAllow }: ConsentCardProps) {
  const { user, signOut } = useAuth();
  return (
    <section aria-label="Permission">
      <p className="text-sm mb-3" style={text}>
        An app that calls itself <strong>{request.client}</strong> wants to use Redline Portal as you. You will go
        back to <strong className="mono">{request.host}</strong>{request.loopback && ", which is this computer"}. It could:
      </p>
      <Powers team={user?.internal === true} />
      <p className="text-sm mb-4" style={text}>
        Only allow this if you just started connecting the app yourself. You can revoke it at any time on the Connect page.
      </p>
      <div className="flex gap-3 mb-4">
        <button type="button" onClick={onAllow} disabled={sending} className={button}
          style={{ background: "var(--hover)", border: "1px solid var(--accent)", color: "var(--tan)" }}>
          {sending ? "Connecting…" : "Allow"}
        </button>
        <a href={request.cancel} className={button} style={{ border: "1px solid var(--border)", color: "var(--tan-2)" }}>Cancel</a>
      </div>
      <p className="text-xs" style={{ color: "var(--tan-3)" }}>
        Signed in as {user?.name ?? "your GitHub account"}.{" "}
        <button type="button" className="link-accent" onClick={() => void signOut()}>Use another account</button>
      </p>
    </section>
  );
}
