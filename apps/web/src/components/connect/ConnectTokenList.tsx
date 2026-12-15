import type { ApiToken } from "../../lib/apiTokens";

export type ConnectTokenListProps = {
  /** null while the list loads. */
  tokens: ApiToken[] | null;
  onRevoke: (id: string) => void;
};

const day = (iso: string) => iso.slice(0, 10);

/** The signed-in member's live tokens, each with its last use and a revoke button. */
export function ConnectTokenList({ tokens, onRevoke }: ConnectTokenListProps) {
  if (!tokens) return null;
  if (tokens.length === 0) {
    return <p className="text-xs" style={{ color: "var(--tan-3)" }}>No tokens yet.</p>;
  }
  return (
    <ul className="text-sm" style={{ color: "var(--tan-2)" }}>
      {tokens.map((t) => (
        <li key={t.id} className="flex items-center gap-3 py-2" style={{ borderTop: "1px solid var(--border)" }}>
          <span className="flex-1">{t.label}</span>
          <span className="mono text-xs" style={{ color: "var(--tan-3)" }}>{t.hint}</span>
          <span className="mono text-xs" style={{ color: "var(--tan-3)" }}>
            {t.lastUsedAt ? `used ${day(t.lastUsedAt)}` : `created ${day(t.createdAt)}`}
          </span>
          <button
            type="button"
            onClick={() => window.confirm(`Revoke “${t.label}”? Anything using it stops working.`) && onRevoke(t.id)}
            className="mono text-xs px-2 py-1 rounded"
            style={{ background: "var(--hover)", color: "var(--tan-3)" }}
          >
            revoke
          </button>
        </li>
      ))}
    </ul>
  );
}
