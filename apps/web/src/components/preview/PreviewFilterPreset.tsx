import type { ComponentProps } from "react";
import type { PreviewPreset } from "../../lib/previewPresets";
import { FILTER_ROW_CLASS } from "./PreviewFilterGroup";
import { PreviewFilterCount } from "./PreviewFilterCount";

interface PresetProps extends Omit<ComponentProps<"input">, "type" | "children"> {
  preset: PreviewPreset;
  /** Docs the preset shows; null while the count is not known. */
  count: number | null;
}

/** One preset row in the preview filter menu: a radio, its name, and the
 *  count it would show. Rows share one `name`, so they form a radio group. */
export function PreviewFilterPreset({ preset, count, ...props }: PresetProps) {
  return (
    <label className={`${FILTER_ROW_CLASS} cursor-pointer`} title={preset.description}>
      <input type="radio" className="shrink-0 accent-accent" {...props} />
      <span className="w-3 shrink-0" aria-hidden="true" />
      <span className="flex-1 truncate">{preset.label}</span>
      <PreviewFilterCount count={count} />
    </label>
  );
}
