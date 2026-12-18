import { SQUARES_HINT, SubtreeHint } from "../SubtreeHint";
import { Tooltip } from "../Tooltip";
import { describeLevels, meterSteps, type LevelCounts } from "../../lib/subtreeLevels";

const STEPS = 5;
const SLOTS = 5;

// A meter of every document inside: a square brightens through five steps and
// stays lit, then the square to its right starts, each worth five of the last.
// Five slots always show; unlit ones are outlines.
export function SubtreeSquares({ counts }: { counts: LevelCounts }) {
  const total = counts.reduce((sum, n) => sum + n, 0);
  const label = describeLevels(counts);
  const steps = meterSteps(total, STEPS);
  const slots = [...steps, ...Array<number>(Math.max(0, SLOTS - steps.length)).fill(0)];
  return (
    <Tooltip content={<SubtreeHint counts={counts} explain={[SQUARES_HINT]} />}>
      <span className="subtree-squares" role="img" aria-label={label}>
        {slots.map((step, i) => (
          <span key={i} className="subtree-square" data-step={step} />
        ))}
      </span>
    </Tooltip>
  );
}
