import type { ComponentProps } from "react";
import { missingDocsText } from "../../lib/missingDocs";

/** The line under a collection that says how many of its documents this atlas lacks. */
export function MissingDocsNote({ count, className, ...props }: { count: number } & ComponentProps<"p">) {
  if (count <= 0) return null;
  return (
    <p className={`text-xs text-tan-3 ${className ?? ""}`} data-missing-docs={count} {...props}>
      {missingDocsText(count)}
    </p>
  );
}
