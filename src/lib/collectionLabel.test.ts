import { describe, it, expect } from "vitest";
import { madeForLabel } from "./collectionLabel";

describe("madeForLabel", () => {
  it.each([
    ["pull-256", "sky-ecosystem#256"],
    ["acme:atlas-mirror:pull-12", "acme#12"],
    ["acme:feat~rates", "acme:feat/rates"],
    ["acme:atlas-mirror:feat~rates", "acme:feat/rates"],
    ["feat~rates", "feat/rates"],
    ["0123456789ABCDEF0123456789abcdef01234567", "0123456"],
  ])("labels %s as %s", (id, label) => {
    expect(madeForLabel(id)).toBe(label);
  });
});
