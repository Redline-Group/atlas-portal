import { useMemo } from "react";
import type { WordSegment } from "@/lib/history";
import { wordDiff } from "@/lib/diffCore";
import { groupDiff, type DiffGrain } from "../../lib/diffGrain";
import { useDiffGrain } from "../../lib/diffGrainSetting";
import { IntralineDiff } from "./IntralineDiff";

/** Grouped as DiffView groups a body line, except that a title swapped whole
 *  stays on one line: the old one struck through, then the new one. */
function titleSegments(prev: string, next: string, grain: DiffGrain): WordSegment[] {
  const [line, ...rest] = groupDiff([["~", wordDiff(prev, next)]], grain);
  const segments = line?.[0] === "~" && rest.length === 0 ? (line[1] as WordSegment[]) : [];
  return segments.some(([op]) => op === "=") ? segments : [["-", prev], ["=", " "], ["+", next]];
}

/** A document's title change: removed words struck through, added words
 *  highlighted, with the same word and sentence diff a body line gets. */
export function TitleDiff({ prev, next }: { prev: string; next: string }) {
  const grain = useDiffGrain();
  const segments = useMemo(() => titleSegments(prev, next, grain), [prev, next, grain]);
  return (
    <p data-adjustable className="mt-2 text-[13px] leading-snug">
      <span className="sr-only">Title changed: </span>
      <IntralineDiff segments={segments} className="whitespace-pre-wrap break-words" />
    </p>
  );
}
