import { describeLevels, foldLevels, magnitude, type LevelCounts } from "../../lib/subtreeLevels";

const MAX_SQUARES = 5;
const MAX_TIER = 3;

// One square per level below the document; brightness steps at 10 and 100 documents.
export function SubtreeSquares({ counts }: { counts: LevelCounts }) {
  const { levels, folded } = foldLevels(counts, MAX_SQUARES);
  const label = describeLevels(counts);
  return (
    <span className="subtree-squares" role="img" aria-label={label} title={label}>
      {levels.map((count, i) => (
        <span key={i} className="subtree-square" data-tier={Math.min(magnitude(count), MAX_TIER)}>
          {folded && i === levels.length - 1 ? "+" : null}
        </span>
      ))}
    </span>
  );
}
