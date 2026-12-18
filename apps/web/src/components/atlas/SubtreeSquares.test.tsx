// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import "@testing-library/jest-dom/vitest";
import { SubtreeSquares } from "./SubtreeSquares";

const steps = (counts: number[]) => {
  const { container } = render(<SubtreeSquares counts={counts} />);
  return [...container.querySelectorAll<HTMLElement>(".subtree-square")].map((el) => el.dataset.step);
};

describe("SubtreeSquares", () => {
  it("always shows five squares, unlit ones at step 0", () => {
    expect(steps([3])).toEqual(["3", "0", "0", "0", "0"]);
    expect(steps([5, 2])).toEqual(["5", "1", "0", "0", "0"]);
  });

  it("adds a sixth square past the fifth", () => {
    expect(steps([4000])).toHaveLength(6);
  });

  it("explains the squares and gives the counts on hover", () => {
    vi.useFakeTimers();
    const { container } = render(<SubtreeSquares counts={[3, 1200]} />);
    fireEvent.mouseEnter(container.querySelector(".subtree-squares")!);
    act(() => { vi.advanceTimersByTime(250); });
    const tip = screen.getByRole("tooltip");
    expect(tip).toHaveTextContent("Total1,203");
    expect(tip).toHaveTextContent("each square is worth 5× the last");
    expect(tip.querySelectorAll("td")[1]).toHaveTextContent("1,200");
    vi.useRealTimers();
  });
});
