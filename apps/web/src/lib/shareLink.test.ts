import { describe, it, expect } from "vitest";
import { collectionShareUrl } from "./shareLink";

describe("collectionShareUrl", () => {
  it("links to /c/<id> on live", () => {
    expect(collectionShareUrl("abc", null, "https://x.test")).toBe("https://x.test/c/abc");
  });

  it("links to /preview/<preview id>/c/<id> inside a preview, encoding the preview id as the preview links do", () => {
    const preview = { id: "owner:repo:pull-12", sha: "f".repeat(40) };
    expect(collectionShareUrl("abc", preview, "https://x.test")).toBe("https://x.test/preview/owner%3Arepo%3Apull-12/c/abc");
  });
});
