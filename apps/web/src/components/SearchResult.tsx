import { memo } from "react";
import { AtlasLink } from "./AtlasLink";
import { SearchResultSelectBox } from "./SearchResultSelectBox";
import { SearchResultMatchNote } from "./SearchResultMatchNote";
import { realDepth, depthColor } from "@/lib/depth";
import { atlasHref } from "@/lib/routes";
import { useDataSource } from "../lib/dataSource";
import type { SearchHit } from "@/types";
import { HitLabelPill } from "./HitLabelPill";

interface Props {
  hit: SearchHit;
  rank: number; // 0-based position in the result list
  onResultClick: (hit: SearchHit, rank: number) => void;
}

export const SearchResult = memo(function SearchResult({ hit, rank, onResultClick }: Props) {
  const isPreview = !!useDataSource().preview;
  const color = depthColor(realDepth(hit.doc_no));
  return (
    <div className="search-result relative" data-semantic={hit.semantic ? "true" : undefined}>
      {/* Per-result selection checkbox — hidden until hover (or when checked),
          top-right like the reader's node checkbox. Adds this doc to the current
          selection. */}
      {!isPreview && <SearchResultSelectBox nodeId={hit.id} title={hit.title} />}
      {/* Provenance labels — float left on wide screens, inline on narrow */}
      {hit.labels && hit.labels.length > 0 && (
        <div className="lg:absolute lg:right-full lg:mr-3 lg:top-3 lg:w-[140px] lg:p-0 px-4 pt-2 mono flex flex-wrap lg:flex-col items-start lg:items-stretch justify-start gap-1">
          {hit.labels.map((label) => (
            <HitLabelPill key={label.kind + label.text} label={label} className="block text-center break-words" />
          ))}
        </div>
      )}
      {/* Match info — floats right on wide screens, inline on narrow */}
      <div className="lg:absolute lg:left-full lg:ml-3 lg:top-3 lg:flex-col lg:text-center flex items-center gap-1.5 mono px-4 pt-2 lg:p-0 lg:w-[96px]">
        <SearchResultMatchNote hit={hit} />
      </div>
      <AtlasLink
        to={atlasHref(hit.id)}
        className="search-result-link px-4 py-3"
        onClick={() => onResultClick(hit, rank)}
      >
        <h3
          className="text-sm font-semibold mb-1 text-tan"
          dangerouslySetInnerHTML={{ __html: hit.titleHtml }}
        />
        <div className="flex items-center gap-3 mb-1">
          <span
            className="text-[11px] font-medium px-1.5 py-0.5 rounded mono badge"
            style={{
              color,
              border: `1px solid color-mix(in srgb, ${color} 40%, transparent)`,
            }}
          >
            {hit.type}
          </span>
          <span className="text-xs mono text-tan-2">{hit.doc_no}</span>
          <span className="text-[10px] mono text-tan-3">{hit.id}</span>
        </div>
        {hit.snippet && (
          <p
            className="text-sm leading-snug line-clamp-2 text-tan-2"
            dangerouslySetInnerHTML={{ __html: hit.snippet }}
          />
        )}
      </AtlasLink>
    </div>
  );
});
