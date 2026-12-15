import type { AtlasNode } from "@/types";
import type { CousinDoc } from "../../lib/cousins";
import type { EdgeResult } from "../../lib/graph";
import { RelatedDocList } from "./RelatedDocList";
import { RelationsList } from "./RelationsList";
import type { Nav, PanelRelation } from "./panelSections";
import { SourceMark } from "../SourceMark";
import { CitedByList } from "./CitedByList";

interface PanelNotesProps {
  id: string;
  annotationDocs: AtlasNode[];
  linkedNodes: AtlasNode[];
  cousinDocs: CousinDoc[];
  citedBy: EdgeResult["inbound"];
  relations: PanelRelation[];
  onNav: Nav;
  selectable?: boolean;
  byParent?: Map<string | null, AtlasNode[]>;
  docNoToId?: Map<string, string>;
  docs?: Record<string, AtlasNode>;
}

const CARD_STACK = "flex flex-col gap-[10px]";

// The right panel's notes section: the doc's Element Annotations, the documents
// it links to, what cites it, its extracted relations, and last its cousins in
// related instances. Each list is omitted when empty.
export function PanelNotes(props: PanelNotesProps) {
  const { annotationDocs, linkedNodes, cousinDocs, citedBy, relations, onNav } = props;
  const list = { onNav, selectable: props.selectable, byParent: props.byParent };
  return (
    <>
      {/* Element Annotations — this document's OWN Annotation-type children
          (`<doc_no>.0.3.N`), the hardest to reach in the reader, so they lead. */}
      {annotationDocs.length > 0 && (
        <RelatedDocList {...list} label="annotated by" kind="annotation_doc" blurb="Element Annotations attached to this document."
          items={annotationDocs.map((node) => ({ node }))} className="mb-8 pb-5 border-b border-border" listClassName={CARD_STACK} />
      )}
      {linkedNodes.length > 0 && (
        <RelatedDocList {...list} label="linked documents" kind="linked_doc" items={linkedNodes.map((node) => ({ node }))} />
      )}
      {citedBy.length > 0 && <CitedByList citedBy={citedBy} onNav={onNav} docs={props.docs} docNoToId={props.docNoToId} />}
      {relations.length > 0 && <RelationsList {...props} />}
      {cousinDocs.length > 0 && (
        <RelatedDocList {...list} label="cousin documents" kind="cousin_doc"
          blurb="The same document in related instances: the same venue or integration, in this and the other Prime Agents."
          mark={<SourceMark source="derived" bare hint="Matched by primitive, by the venue each instance is filed under, and by document title; a directory entry follows the document it links to, and the artifact's outline matches by position." />}
          items={cousinDocs.map(({ node, agent, completed }) => ({
            node,
            eyebrow: <span className="atlas-agent-pill">{completed ? `${agent} · completed` : agent}</span>,
          }))}
          className="mt-8 pt-5 border-t border-border" listClassName={CARD_STACK} />
      )}
    </>
  );
}
