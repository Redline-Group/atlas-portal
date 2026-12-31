// @vitest-environment jsdom
import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { setDiffGrain } from "../../lib/diffGrainSetting";
import { TitleDiff } from "./TitleDiff";

afterEach(() => {
  cleanup();
  setDiffGrain({ auto: true, unit: "word" });
});

describe("TitleDiff", () => {
  it("strikes only the changed word when most of the title stays", () => {
    const { container } = render(<TitleDiff prev="Rate Limits For Prime Agent Vaults" next="Rate Limits For Executor Agent Vaults" />);
    expect([...container.querySelectorAll("del")].map((e) => e.textContent)).toEqual(["Prime"]);
    expect([...container.querySelectorAll("ins")].map((e) => e.textContent)).toEqual(["Executor"]);
    expect(container.querySelector("p")?.textContent).toBe("Title changed: Rate Limits For PrimeExecutor Agent Vaults");
  });

  it("swaps the whole title when most of its words changed, as a body line would", () => {
    const { container } = render(<TitleDiff prev="First Loss Capital" next="Junior Risk Capital" />);
    expect(container.querySelector("del")?.textContent).toBe("First Loss Capital");
    expect(container.querySelector("ins")?.textContent).toBe("Junior Risk Capital");
  });

  it("follows the slider, and shows it", () => {
    setDiffGrain({ auto: false, unit: "letter" });
    const { container } = render(<TitleDiff prev="Rate Limit" next="Rate Limits" />);
    expect(container.querySelector("[data-adjustable]")).not.toBeNull();
    expect(container.querySelector("del")).toBeNull();
    expect(container.querySelector("ins")?.textContent).toBe("s");
    cleanup();
    setDiffGrain({ auto: false, unit: "paragraph" });
    expect(render(<TitleDiff prev="Rate Limit" next="Rate Limits" />).container.querySelector("del")?.textContent).toBe("Rate Limit");
  });

  it("keeps a rename with no shared word on one inline line", () => {
    const { container } = render(<TitleDiff prev="Operational GovOps" next="Sky Primitives" />);
    expect(container.querySelectorAll("p")).toHaveLength(1);
    expect(container.querySelector("del")?.textContent).toBe("Operational GovOps");
    expect(container.querySelector("ins")?.textContent).toBe("Sky Primitives");
  });
});
