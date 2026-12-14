import type { CSSProperties } from "react";
import { decadeFill, describeLevels, foldLevels, magnitude, type LevelCounts } from "../../lib/subtreeLevels";

// 2px lines on a 3px pitch: eight fit a tree row with room to spare.
const MAX_LINES = 8;
const MAX_MAGNITUDE = 4;
/** Column width in px; must match .subtree-lines in index.css. */
export const SUBTREE_LINES_W = 23;

// One line per level below the document, nearest level on top; length is the
// count's power of ten plus 1px per level down, brightness how far the count
// is through that decade.
export function SubtreeLines({ counts }: { counts: LevelCounts | undefined }) {
  if (!counts) return null;
  const { levels } = foldLevels(counts, MAX_LINES);
  return (
    <span className="subtree-lines" role="img" aria-label={describeLevels(counts)}>
      {levels.map((count, i) => {
        const capped = magnitude(count) > MAX_MAGNITUDE;
        const style = {
          "--level": i,
          "--mag": Math.min(magnitude(count), MAX_MAGNITUDE),
          "--fill": capped ? 1 : decadeFill(count),
        } as CSSProperties;
        return <span key={i} className="subtree-line" style={style} />;
      })}
    </span>
  );
}
