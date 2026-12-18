import type { LevelCounts } from "../lib/subtreeLevels";

export const LINES_HINT = "Each line is a level; longer means more docs.";
export const FOLDED_HINT = "The plus marks the last two lines as holding all deeper levels.";
export const SQUARES_HINT = "Squares fill left to right; each square is worth 5× the last.";

const fmt = (n: number) => n.toLocaleString("en-US");

/** Tooltip body for the subtree indicators: what the symbol means, then the counts it draws. */
export function SubtreeHint({ counts, explain }: { counts: LevelCounts; explain: string[] }) {
  return (
    <div className="subtree-hint">
      <strong>How many docs are in this subtree?</strong>
      {explain.map((line) => (
        <span key={line}>{line}</span>
      ))}
      <LevelGrid counts={counts} />
    </div>
  );
}

// Level numbers over their counts in one row; the tooltip widens to fit.
function LevelGrid({ counts }: { counts: LevelCounts }) {
  return (
    <table className="subtree-hint-levels">
      <tbody>
        <tr>
          <th scope="row">Level</th>
          {counts.map((_, i) => (
            <th key={i} scope="col">{i + 1}</th>
          ))}
        </tr>
        <tr>
          <th scope="row">Docs</th>
          {counts.map((n, i) => (
            <td key={i}>{fmt(n)}</td>
          ))}
        </tr>
        <tr data-total-row>
          <th scope="row">Total</th>
          <td colSpan={counts.length}>{fmt(counts.reduce((sum, n) => sum + n, 0))}</td>
        </tr>
      </tbody>
    </table>
  );
}
