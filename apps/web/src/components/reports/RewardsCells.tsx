import { Link } from "../Link";
import { actorHref } from "@/lib/routes";
import { shortAddr } from "../../lib/format";
import { Address } from "../Address";
import { resolveAddressName, hasResolvedName } from "../../lib/addressName";
import { infoFor } from "../../lib/addressTooltip";
import { useSharedAddressMap } from "../../hooks/useSharedAddressMap";
import type { EntityRef } from "@/lib/rewardsIndex";

export function EntityChip({ e }: { e: EntityRef }) {
  return (
    <Link
      to={actorHref(e.slug)}
      className="text-[11px] text-accent hover:underline mono"
    >
      {e.name}
    </Link>
  );
}

// InProgress and Failed are Invocation statuses (not Instance statuses) per
// atlas A.2.2.1.4. Their pills are dashed outlines so they don't read as peers
// of Active/Suspended/Completed — those are operational, invocations are not.
const STATUS_STYLE: Record<string, string> = {
  Active: "bg-[color-mix(in_srgb,var(--accent)_18%,transparent)] text-tan",
  Completed: "bg-[var(--hover)] text-tan-3 border border-[var(--tan-3)]",
  Suspended: "bg-[color-mix(in_srgb,var(--red)_18%,transparent)] text-tan-2",
  InProgress: "bg-transparent text-accent border border-dashed border-[var(--accent)]",
  Failed: "bg-transparent text-tan-3 border border-dashed border-[var(--red)]",
  Inactive: "bg-transparent text-tan-3 opacity-60 border border-[var(--border)]",
};

/** `label` replaces the status text; the style still follows `s`. */
export function StatusPill({ s, label = s }: { s: string; label?: string }) {
  return (
    <span className={`mono text-[10px] px-1.5 py-0.5 rounded ${STATUS_STYLE[s] ?? ""}`}>{label}</span>
  );
}

export function AddressLink({ addr, chain }: { addr: string; chain?: string }) {
  const addrMap = useSharedAddressMap();
  const short = shortAddr(addr);
  const info = infoFor(addr, addrMap);
  const name = resolveAddressName(addr, info);
  return (
    <Address address={addr} chain={chain} className="text-[11px]">
      {hasResolvedName(info) ? `${name} · ${short}` : short}
    </Address>
  );
}
