import type { CSSProperties } from "react";
import { decadeFill, describeLevels, foldLevels, magnitude, type LevelCounts } from "../../lib/subtreeLevels";

// 2px lines on a 3px pitch: eight fit a tree row with room to spare.
const MAX_LINES = 8;
const MAX_MAGNITUDE = 4;
/** Column width in px; must match .subtree-lines in index.css. */
export const SUBTREE_LINES_W = 16;

// One line per level below the document, nearest level on top. Four lengths,
// one per power of ten; two tones, the brighter from half a decade up (5, 50, 500, 5,000).
export function SubtreeLines({ counts }: { counts: LevelCounts | undefined }) {
  if (!counts) return null;
  const { levels } = foldLevels(counts, MAX_LINES);
  return (
    <span className="subtree-lines" role="img" aria-label={describeLevels(counts)}>
      {levels.map((count, i) => {
        const high = magnitude(count) > MAX_MAGNITUDE || decadeFill(count) >= 0.5;
        const style = { "--mag": Math.min(magnitude(count), MAX_MAGNITUDE) } as CSSProperties;
        return <span key={i} className="subtree-line" data-tone={high ? "high" : "low"} style={style} />;
      })}
    </span>
  );
}
