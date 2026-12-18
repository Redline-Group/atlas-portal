// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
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
});
