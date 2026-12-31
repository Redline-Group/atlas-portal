import { describe, expect, it } from "vitest";
import { localRedline } from "./localRedline";

describe("localRedline", () => {
  it("shows the edited line and the lines around it", () => {
    const saved = ["One.", "Two.", "Three.", "The vote lasts three days.", "Five."].join("\n");
    expect(localRedline(saved, saved.replace("three", "four"))).toEqual([
      ["=", "Two."],
      ["=", "Three."],
      ["~", [["=", "The vote lasts "], ["-", "three"], ["+", "four"], ["=", " days."]]],
      ["=", "Five."],
    ]);
  });

  it("is empty when nothing changed, or only blank lines at the ends that saving drops", () => {
    expect(localRedline("One.", "One.")).toEqual([]);
    expect(localRedline("One.", "\n  \nOne.\n\n")).toEqual([]);
    expect(localRedline("", " \n")).toEqual([]);
  });

  it("marks a first text as all added, and a cleared one as all removed", () => {
    expect(localRedline("", "One.\nTwo.")).toEqual([["+", "One."], ["+", "Two."]]);
    expect(localRedline("One.", "\n")).toEqual([["-", "One."]]);
  });
});
