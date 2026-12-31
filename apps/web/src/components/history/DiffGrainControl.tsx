import type { ComponentProps, CSSProperties, PointerEvent, SyntheticEvent } from "react";
import { DIFF_UNITS, type DiffUnit } from "../../lib/diffGrain";
import { setDiffGrain, useDiffGrainSetting } from "../../lib/diffGrainSetting";
import { CONTENT_INDENT } from "./Timeline";

const UNIT_LABEL: Record<DiffUnit, string> = { letter: "Letters", word: "Words", phrase: "Phrases", sentence: "Sentences", paragraph: "Paragraphs" };

const LAST_STOP = DIFF_UNITS.length - 1;
/** The handle's width in index.css: its centre stops half of this from each end. */
const HANDLE_W = 16;

/** Tells the CSS which stop the pointer is nearest, the one a click would pick. */
function markHoverStop({ currentTarget: slider, clientX }: PointerEvent<HTMLInputElement>) {
  const { left, width } = slider.getBoundingClientRect();
  const along = Math.min(1, Math.max(0, (clientX - left - HANDLE_W / 2) / (width - HANDLE_W)));
  slider.style.setProperty("--hover-stop", `${(Math.round(along * LAST_STOP) / LAST_STOP) * 100}%`);
}

export type DiffGrainControlProps = Omit<ComponentProps<"div">, "children">;

/** Sets how much text is marked around each change, for every diff below it. CSS shows it only over a diff it can change. */
export function DiffGrainControl(props: DiffGrainControlProps) {
  const { auto, unit } = useDiffGrainSetting();
  const pick = (e: SyntheticEvent<HTMLInputElement>) => setDiffGrain({ auto: false, unit: DIFF_UNITS[Number(e.currentTarget.value)] });
  return (
    <div role="group" aria-label="Diff granularity" className="diff-grain mono text-[11px]" style={{ paddingLeft: CONTENT_INDENT }} {...props}>
      <span>Diff granularity</span>
      <button
        type="button"
        aria-pressed={auto}
        data-active={auto ? "true" : undefined}
        className="scope-pill rounded px-2 py-0.5"
        title="Pick a size for each sentence: words for a small change, the whole sentence for a large one"
        onClick={() => setDiffGrain({ auto: !auto, unit })}
      >
        Auto
      </button>
      <input
        type="range"
        min={0}
        max={LAST_STOP}
        step={1}
        value={DIFF_UNITS.indexOf(unit)}
        style={{ "--steps": LAST_STOP } as CSSProperties}
        aria-label="Diff granularity"
        aria-valuetext={auto ? "Auto" : UNIT_LABEL[unit]}
        data-state={auto ? "inactive" : "active"}
        onPointerMove={markHoverStop}
        onChange={pick}
        // On Auto, a click on the last stop used changes no value, so it fires no change event.
        onClick={pick}
      />
      <span aria-hidden="true" className="diff-grain-unit">{auto ? "" : UNIT_LABEL[unit]}</span>
    </div>
  );
}
