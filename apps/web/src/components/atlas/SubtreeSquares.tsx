import { carryDigits, describeLevels, type LevelCounts } from "../../lib/subtreeLevels";

const MIN_SQUARES = 5;
const STEPS = 5;

// A counter of every document inside: a square brightens through five steps,
// then dims to one and bumps the square to its right.
export function SubtreeSquares({ counts }: { counts: LevelCounts }) {
  const total = counts.reduce((sum, n) => sum + n, 0);
  const digits = carryDigits(total, STEPS);
  while (digits.length < MIN_SQUARES) digits.push(0);
  const label = describeLevels(counts);
  return (
    <span className="subtree-squares" role="img" aria-label={label} title={label}>
      {digits.map((digit, i) => (
        <span key={i} className="subtree-square" style={{ ["--step" as string]: digit }} />
      ))}
    </span>
  );
}
