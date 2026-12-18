import type { LevelCounts } from "../lib/subtreeLevels";

export const LINES_HINT = "Each line is a level; longer means more docs.";
export const FOLDED_HINT = "The square marks the last two lines as holding all deeper levels.";
export const SQUARES_HINT = "Squares fill left to right; each square is worth 5× the last.";

/** Tooltip body for the subtree indicators: what the symbol means, then the counts it draws. */
export function SubtreeHint({ counts, explain }: { counts: LevelCounts; explain: string[] }) {
  const total = counts.reduce((sum, n) => sum + n, 0);
  return (
    <span className="subtree-hint">
      <strong>How many docs are in this subtree?</strong>
      {explain.map((line) => (
        <span key={line}>{line}</span>
      ))}
      <span className="subtree-hint-levels">
        <span>Total: {total.toLocaleString("en-US")}</span>
        {counts.map((n, i) => (
          <span key={i}>
            Level {i + 1}: {n.toLocaleString("en-US")}
          </span>
        ))}
      </span>
    </span>
  );
}
