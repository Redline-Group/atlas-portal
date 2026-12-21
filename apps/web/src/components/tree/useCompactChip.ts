import { useLayoutEffect, useRef, useState, type RefObject } from "react";

// Room the word needs beside the number, past its own shortest width (the gap).
const WORD_GAP = 4;

/** The word's shortest width, "sel…": "sel" plus the min-width of the "ected" part. */
function shortestWordWidth(word: HTMLElement): number {
  const [sel, rest] = [word.firstElementChild, word.lastElementChild] as (HTMLElement | null)[];
  const restMin = rest ? parseFloat(getComputedStyle(rest).minWidth) : 0;
  return (sel?.offsetWidth ?? 0) + (Number.isFinite(restMin) ? restMin : 0);
}

/** The next compact state, from the bar as laid out now. The chip shrinks first,
 *  so a cut-off Filter label means the word is already down to "sel…": drop it.
 *  It comes back once the bar's free space holds "sel…" again. */
export function nextCompact(was: boolean, bar: ParentNode, wordWidth: number): boolean {
  if (!was) {
    const label = bar.querySelector<HTMLElement>("[data-tree-filter-label]");
    return !!label && label.scrollWidth > label.clientWidth + 1;
  }
  const spacer = bar.querySelector<HTMLElement>("[data-tree-bar-spacer]");
  return !spacer || spacer.clientWidth < wordWidth + WORD_GAP;
}

/** Whether the "N selected" chip shows only "N": "N selected" shortens to "N sel…",
 *  then drops to "N", and the Filter label is shortened only after that. `key`
 *  re-checks when the label or the count changes. */
export function useCompactChip(barRef: RefObject<HTMLElement | null>, key: string): boolean {
  const [compact, setCompact] = useState(false);
  const wordWidth = useRef(0);
  useLayoutEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const check = () => {
      const word = bar.querySelector<HTMLElement>("[data-chip-word]");
      if (word) wordWidth.current = shortestWordWidth(word);
      setCompact((was) => nextCompact(was, bar, wordWidth.current));
    };
    check();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(check);
    observer.observe(bar);
    return () => observer.disconnect();
  }, [barRef, key]);
  return compact;
}
