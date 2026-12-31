// Reading the segments of one edited ("~") line. Imports no other diff module,
// so every one of them can use it. Pure, no React.

import type { DiffLine, WordSegment } from "@/lib/history";
import { isHeadingLine } from "@/lib/previewHeading";

/** One side of a word diff, whole. */
export const sideOf = (segments: WordSegment[], side: "-" | "+"): string =>
  segments.filter(([op]) => op === "=" || op === side).map(([, text]) => text).join("");

export const dropEmpty = (segments: WordSegment[]): WordSegment[] => segments.filter(([, text]) => text !== "");

/** A stored diff can arrive damaged, so its segments are checked before use. */
export function isWellFormedTilde(line: unknown): line is ["~", WordSegment[]] {
  if (!Array.isArray(line) || line[0] !== "~") return false;
  const segs: unknown = line[1];
  if (!Array.isArray(segs)) return false;
  return segs.every(
    (seg) =>
      Array.isArray(seg) &&
      seg.length === 2 &&
      (seg[0] === "=" || seg[0] === "+" || seg[0] === "-") &&
      typeof seg[1] === "string",
  );
}

/** An edited line whose changes can be grouped another way. A heading's cannot: its diff is built field by field. */
export const isRegroupable = (line: DiffLine): line is ["~", WordSegment[]] =>
  isWellFormedTilde(line) && !isHeadingLine(sideOf(line[1], "-")) && !isHeadingLine(sideOf(line[1], "+"));
