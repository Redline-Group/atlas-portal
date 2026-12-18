import { Fragment } from "react";
import type { LevelCounts } from "../lib/subtreeLevels";

export const LINES_HINT = "Each line is a level; longer means more docs.";
export const FOLDED_HINT = "The plus marks the last two lines as holding all deeper levels.";
export const SQUARES_HINT = "Squares fill left to right; each square is worth 5× the last.";

const PER_ROW = 8;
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

// Level numbers over their counts, eight to a row; the row labels show once.
function LevelGrid({ counts }: { counts: LevelCounts }) {
  const rows = Array.from({ length: Math.ceil(counts.length / PER_ROW) }, (_, r) => counts.slice(r * PER_ROW, (r + 1) * PER_ROW));
  return (
    <table className="subtree-hint-levels">
      <tbody>
        {rows.map((row, r) => (
          <Fragment key={r}>
            <tr data-level-row>
              <th scope="row">{r === 0 ? "Level" : ""}</th>
              {row.map((_, i) => (
                <th key={i} scope="col">{r * PER_ROW + i + 1}</th>
              ))}
            </tr>
            <tr>
              <th scope="row">{r === 0 ? "Docs" : ""}</th>
              {row.map((n, i) => (
                <td key={i}>{fmt(n)}</td>
              ))}
            </tr>
          </Fragment>
        ))}
        <tr data-total-row>
          <th scope="row">Total</th>
          <td colSpan={PER_ROW}>{fmt(counts.reduce((sum, n) => sum + n, 0))}</td>
        </tr>
      </tbody>
    </table>
  );
}
