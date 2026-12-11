// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, cleanup, fireEvent } from "@testing-library/react";
import { NodeCitedBy } from "./NodeCitedBy";
import { AtlasActionsContext } from "./AtlasActionsContext";
import { makeNode } from "../../test/fixtures";
import type { RowColumns } from "./nodeRowLayout";

afterEach(cleanup);

const columns: RowColumns = { parts: ["A", "1"], depths: [0, 1], annotates: null, chevron: "spacer" };
const agent = makeNode({ id: "agent", doc_no: "A.6.1.1.2", title: "Grove" });
const citer = makeNode({ id: "citer-1", doc_no: "A.6.1.1.2.1", title: "Routine Protocol" });
const docs = { [agent.id]: agent, [citer.id]: citer };
const docNoToId = new Map([[agent.doc_no, agent.id], [citer.doc_no, citer.id]]);

function setup(citers: string[]) {
  const navigate = vi.fn();
  const utils = render(
    <AtlasActionsContext.Provider value={{ navigate, toggle: vi.fn(), splitNavigate: vi.fn(), docs, docNoToId }}>
      <NodeCitedBy nodeId="target" citers={citers} columns={columns}>
        <div className="atlas-node-meta">meta</div>
      </NodeCitedBy>
    </AtlasActionsContext.Provider>,
  );
  return { ...utils, navigate };
}

describe("NodeCitedBy", () => {
  it("renders one link per citer, labelled with its number and title, ahead of the meta strip", () => {
    const { getByRole, container } = setup([citer.id, "unloaded"]);
    expect(getByRole("list", { name: "Cited by 2 documents" })).toBeInTheDocument();
    const links = container.querySelectorAll("a.atlas-cited-by-link");
    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAttribute("aria-label", "Cited By • A.6.1.1.2.1 • Routine Protocol • (Grove)");
    expect(links[0]).toHaveAttribute("href", "/atlas?id=citer-1");
    expect(links[1]).toHaveAttribute("aria-label", "Cited By");
    expect(container.querySelector(".atlas-cited-by > .atlas-node-meta")).toBeInTheDocument();
  });

  it("navigates to the citer on a plain click", () => {
    const { container, navigate } = setup([citer.id]);
    fireEvent.click(container.querySelector("a.atlas-cited-by-link")!);
    expect(navigate).toHaveBeenCalledWith("citer-1");
  });
});
