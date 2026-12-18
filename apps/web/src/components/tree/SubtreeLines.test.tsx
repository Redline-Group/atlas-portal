// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SubtreeLines } from "./SubtreeLines";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const hover = (counts: number[]) => {
  const { container } = render(<SubtreeLines counts={counts} />);
  fireEvent.mouseEnter(container.querySelector(".subtree-lines")!);
  act(() => { vi.advanceTimersByTime(250); });
  return screen.getByRole("tooltip");
};

describe("SubtreeLines tooltip", () => {
  it("explains the lines and lists each level's count", () => {
    const tip = hover([4, 30]);
    expect(tip).toHaveTextContent("Total34");
    expect(tip).toHaveTextContent("Each line is a level");
    expect([...tip.querySelectorAll("td")].map((c) => c.textContent)).toEqual(["4", "30", "34"]);
    expect(tip).not.toHaveTextContent("The plus");
  });

  it("explains the square when the deeper levels are folded", () => {
    expect(hover([1, 1, 1, 1, 1, 1, 1, 1, 1])).toHaveTextContent("The plus");
  });
});
