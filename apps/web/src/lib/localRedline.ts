import type { DiffLine } from "@/lib/history";
import { lineDiff } from "@/lib/diffCore";

/** Without the blank lines at either end, as the server saves it (src/server/preview/local-doc.ts). */
function asSaved(text: string): string {
  const lines = text.split("\n");
  const filled = (line: string) => line.trim() !== "";
  const from = lines.findIndex(filled);
  return from < 0 ? "" : lines.slice(from, lines.findLastIndex(filled) + 1).join("\n");
}

const allOf = (op: "+" | "-", text: string): DiffLine[] => (text ? text.split("\n").map((line): DiffLine => [op, line]) : []);

/** What saving `text` would change in the file: the edited lines and two on each side, or [] for nothing. */
export function localRedline(saved: string, text: string): DiffLine[] {
  const next = asSaved(text);
  if (!saved || !next) return allOf(saved ? "-" : "+", saved || next);
  return lineDiff(saved, next);
}
