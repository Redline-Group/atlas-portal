import { PreviewFilterSections } from "../preview/PreviewFilterSections";
import { CollectionsMenuSection } from "./CollectionsMenuSection";
import { LiveViewSection } from "./TreeFilterMenu";

/** The Filter menu's sections: in a preview, the Presets, then Collections, then
 *  the change filters; on live, All and then Collections. */
export function TreeFilterSections({ preview }: { preview: boolean }) {
  if (!preview) {
    return (
      <>
        <LiveViewSection />
        <CollectionsMenuSection />
      </>
    );
  }
  return (
    <PreviewFilterSections>
      <CollectionsMenuSection />
    </PreviewFilterSections>
  );
}
