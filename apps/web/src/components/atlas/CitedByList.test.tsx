// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, cleanup } from "@testing-library/react";
import { CitedByList } from "./CitedByList";
import { makeNode } from "../../test/fixtures";
import type { ResolvedEdge } from "@/types";

afterEach(cleanup);

const agent = makeNode({ id: "agent", doc_no: "A.6.1.1.2", title: "Grove" });
const agentDoc = makeNode({ id: "in-agent", doc_no: "A.6.1.1.2.5", title: "Routine Protocol" });
const scope = makeNode({ id: "scope", doc_no: "A.2", title: "The Support Scope" });
const scopeDoc = makeNode({ id: "in-scope", doc_no: "A.2.2.9", title: "Long Term Process" });
const docs = Object.fromEntries([agent, agentDoc, scope, scopeDoc].map((d) => [d.id, d]));
const docNoToId = new Map([agent, agentDoc, scope, scopeDoc].map((d) => [d.doc_no, d.id]));
const cite = (d: { id: string; doc_no: string }): ResolvedEdge =>
  ({ f: d.id, t: "target", ft: "doc", tt: "doc", e: "cites", s: [d.doc_no] });

describe("CitedByList", () => {
  it("puts the citer's agent, else its scope, beside its doc number", () => {
    const { getAllByRole } = render(
      <CitedByList citedBy={[cite(agentDoc), cite(scopeDoc)]} onNav={vi.fn()} docs={docs} docNoToId={docNoToId} />,
    );
    const [first, second] = getAllByRole("listitem");
    expect(first).toHaveTextContent("AGENTGrove");
    expect(first).toHaveTextContent("A.6.1.1.2.5");
    expect(second).toHaveTextContent("The Support Scope");
    expect(second).toHaveTextContent("A.2.2.9");
  });

  it("falls back to the bare doc number when the docs are not loaded", () => {
    const { getByRole } = render(<CitedByList citedBy={[cite(agentDoc)]} onNav={vi.fn()} />);
    expect(getByRole("listitem")).toHaveTextContent(/^A\.6\.1\.1\.2\.5$/);
  });
});
