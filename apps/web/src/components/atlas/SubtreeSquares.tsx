import { describeLevels, meterSteps, type LevelCounts } from "../../lib/subtreeLevels";

const STEPS = 5;

// A meter of every document inside: a square brightens through five steps and
// stays lit, then the square to its right starts, each worth five of the last.
export function SubtreeSquares({ counts }: { counts: LevelCounts }) {
  const total = counts.reduce((sum, n) => sum + n, 0);
  const label = describeLevels(counts);
  return (
    <span className="subtree-squares" role="img" aria-label={label} title={label}>
      {meterSteps(total, STEPS).map((step, i) => (
        <span key={i} className="subtree-square" style={{ ["--step" as string]: step }} />
      ))}
    </span>
  );
}
