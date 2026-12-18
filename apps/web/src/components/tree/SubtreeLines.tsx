import type { CSSProperties } from "react";
import { FOLDED_HINT, LINES_HINT, SubtreeHint } from "../SubtreeHint";
import { Tooltip } from "../Tooltip";
import { decadeFill, describeLevels, foldLevels, magnitude, type LevelCounts } from "../../lib/subtreeLevels";

// 2px lines on a 3px pitch: eight fit a tree row.
const MAX_LINES = 8;
const MAX_MAGNITUDE = 4;

/** Column width in px; must match .subtree-lines in index.css (a folded stack adds the 5px fold square and its 1px gap). */
export function subtreeLinesWidth(counts: LevelCounts): number {
  return counts.length > MAX_LINES ? 26 : 20;
}

// One line per level below the document, nearest level on top. Four lengths,
// one per power of ten; each fades from bright to dim where the count sits in
// its decade (300 of 100–999 turns at 30%). Past eight levels the last two
// lines split the deeper levels in half and end just short of one square.
export function SubtreeLines({ counts }: { counts: LevelCounts | undefined }) {
  if (!counts) return null;
  const { levels, folded } = foldLevels(counts, MAX_LINES);
  const hint = <SubtreeHint counts={counts} explain={folded ? [LINES_HINT, FOLDED_HINT] : [LINES_HINT]} />;
  return (
    <Tooltip content={hint}>
      <span className="subtree-lines" data-folded={folded || undefined} role="img" aria-label={describeLevels(counts)}>
        {levels.map((count, i) => {
          const capped = magnitude(count) > MAX_MAGNITUDE;
          const style = {
            "--mag": Math.min(magnitude(count), MAX_MAGNITUDE),
            "--fill": capped ? 1 : decadeFill(count),
          } as CSSProperties;
          const sums = folded && i >= levels.length - 2;
          return <span key={i} className="subtree-line" data-folded={sums || undefined} style={style} />;
        })}
        {folded && <span className="subtree-more" />}
      </span>
    </Tooltip>
  );
}
