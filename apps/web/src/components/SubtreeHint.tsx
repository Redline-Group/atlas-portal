import type { LevelCounts } from "../lib/subtreeLevels";

// Word joiners keep each range on one line.
const RANGES = ["1–9", "10–99", "100–999"].map((r) => r.replace("–", "\u2060–\u2060")).concat("1,000+").join(", ");

export const LINES_HINT =
  `Each line is one level below this document, nearest level on top. Its length is the count's power of ten (${RANGES}), and the bright part shows how far through that range the count is.`;
export const FOLDED_HINT =
  "Past eight levels, the last two lines beside the small square each add up half of the deeper levels.";
export const SQUARES_HINT =
  "Each square brightens in five steps and stays lit, then the next one starts. A step of each square is worth five of the one before, so more and brighter squares mean more documents. Empty squares are outlines.";

/** Tooltip body for the subtree indicators: what the symbol means, then the counts it draws. */
export function SubtreeHint({ counts, explain }: { counts: LevelCounts; explain: string[] }) {
  const total = counts.reduce((sum, n) => sum + n, 0);
  return (
    <span className="subtree-hint">
      <strong>
        {total.toLocaleString("en-US")} {total === 1 ? "document" : "documents"} inside
      </strong>
      {explain.map((line) => (
        <span key={line}>{line}</span>
      ))}
      <span className="subtree-hint-levels">
        {counts.map((n, i) => (
          <span key={i}>
            Level {i + 1}: {n.toLocaleString("en-US")}
          </span>
        ))}
      </span>
    </span>
  );
}
