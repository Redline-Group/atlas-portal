import type { CSSProperties } from "react";
import { decadeFill, describeLevels, magnitude, pairLevels, type LevelCounts } from "../../lib/subtreeLevels";

// 2px lines on a 3px pitch: eight fit a tree row, which covers sixteen levels.
const MAX_LINES = 8;
const MAX_MAGNITUDE = 4;
/** Column width in px; must match .subtree-lines in index.css. */
export const SUBTREE_LINES_W = 20;

// One line per two levels below the document (1–2, 3–4, …), nearest on top.
// Four lengths, one per power of ten; each fades from bright to dim where the
// count sits in its decade (300 of 100–999 turns at 30%).
export function SubtreeLines({ counts }: { counts: LevelCounts | undefined }) {
  if (!counts) return null;
  return (
    <span className="subtree-lines" role="img" aria-label={describeLevels(counts)}>
      {pairLevels(counts, MAX_LINES).map((count, i) => {
        const capped = magnitude(count) > MAX_MAGNITUDE;
        const style = {
          "--mag": Math.min(magnitude(count), MAX_MAGNITUDE),
          "--fill": capped ? 1 : decadeFill(count),
        } as CSSProperties;
        return <span key={i} className="subtree-line" style={style} />;
      })}
    </span>
  );
}
