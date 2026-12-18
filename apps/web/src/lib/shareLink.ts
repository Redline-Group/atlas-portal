import type { PreviewInfo } from "./dataSource";

/** The public link to a shared collection in the atlas the viewer is in:
 *  `/preview/<id>/c/<id>` inside a preview, `/c/<id>` on live. */
export function collectionShareUrl(id: string, preview: PreviewInfo | null, origin = window.location.origin): string {
  const atlas = preview ? `preview/${encodeURIComponent(preview.id)}/` : "";
  return `${origin}${import.meta.env.BASE_URL}${atlas}c/${encodeURIComponent(id)}`;
}
