// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { wordDiff } from "@/lib/diffCore";
import type { DiffLine } from "@/lib/history";
import { setDiffGrain } from "../../lib/diffGrainSetting";
import { DiffGrainControl } from "./DiffGrainControl";
import { DiffView } from "./DiffView";

const OLD = "The vote lasts three days. It then closes.";
const NEW = "The vote lasts four days. It then closes.";
const lines: DiffLine[] = [["~", wordDiff(OLD, NEW)]];

const setup = () =>
  render(
    <>
      <DiffGrainControl />
      <DiffView lines={lines} />
      <DiffView lines={lines} />
    </>,
  );
const removed = (c: HTMLElement) => [...c.querySelectorAll("del")].map((el) => el.textContent);
const slide = (value: number) => fireEvent.change(screen.getByRole("slider"), { target: { value: String(value) } });

beforeEach(() => setDiffGrain({ auto: true, unit: "word" }));
afterEach(cleanup);

describe("DiffGrainControl", () => {
  it("starts on auto", () => {
    setup();
    expect(screen.getByRole("button", { name: "Auto" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "Auto");
  });

  it("regroups every diff as it slides", () => {
    const { container } = setup();
    slide(3);
    expect(removed(container)).toEqual(["The vote lasts three days. ", "The vote lasts three days. "]);
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "Sentences");
    slide(4);
    expect(removed(container)).toEqual([OLD, OLD]);
    slide(1);
    expect(removed(container)).toEqual(["three", "three"]);
  });

  it("goes back to the slider's stop when auto is turned off", () => {
    setup();
    slide(4);
    const auto = screen.getByRole("button", { name: "Auto" });
    fireEvent.click(auto);
    expect(auto).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(auto);
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "Paragraphs");
  });

  it("leaves auto when the stop it last stood on is clicked", () => {
    setup();
    const slider = screen.getByRole("slider");
    expect(slider).toHaveAttribute("data-state", "inactive");
    fireEvent.click(slider);
    expect(slider).toHaveAttribute("aria-valuetext", "Words");
    expect(slider).toHaveAttribute("data-state", "active");
  });

  it("offers itself where a removed and an added line pair up as one edited line", () => {
    const split: DiffLine[] = [["-", OLD], ["+", ""], ["+", NEW]];
    const { container } = render(<DiffView lines={split} />);
    expect(container.querySelector("[data-adjustable]")).not.toBeNull();
  });

  it("marks the stop nearest the pointer", () => {
    setup();
    const slider = screen.getByRole("slider");
    slider.getBoundingClientRect = () => new DOMRect(100, 0, 112, 16);
    const stopAt = (clientX: number) => {
      fireEvent.pointerMove(slider, { clientX });
      return slider.style.getPropertyValue("--hover-stop");
    };
    expect([100, 130, 150, 212].map(stopAt)).toEqual(["0%", "25%", "50%", "100%"]);
  });

  it("shows a choice another tab made while no diff was open", () => {
    const value = JSON.stringify({ auto: false, unit: "sentence" });
    localStorage.setItem("redline-sky-atlas:diff-grain", value);
    window.dispatchEvent(new StorageEvent("storage", { key: "redline-sky-atlas:diff-grain", newValue: value }));
    setup();
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "Sentences");
  });

  it("is kept in the browser", () => {
    setup();
    slide(2);
    expect(JSON.parse(localStorage.getItem("redline-sky-atlas:diff-grain")!)).toEqual({ auto: false, unit: "phrase" });
  });

  it("only offers itself over a diff with a line it can regroup", () => {
    const heading = (title: string) => `A.1 - ${title} [Core] <!-- UUID: 0a1b2c3d-0000-4000-8000-000000000000 -->`;
    const fixed: DiffLine[] = [["+", "Added."], ["~", wordDiff(heading("Old Title"), heading("New Title"))]];
    const { container } = render(<DiffView lines={fixed} />);
    expect(container.querySelector("[data-adjustable]")).toBeNull();
    cleanup();
    expect(setup().container.querySelectorAll("[data-adjustable]")).toHaveLength(2);
  });
});
