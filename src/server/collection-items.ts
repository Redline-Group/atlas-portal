// collection_items reads and writes, shared by the owner routes (collections.ts)
// and the public read (collections-shared.ts).
import { sql } from "./db.ts";

export async function itemsFor(collectionId: string): Promise<string[]> {
  const rows = (await sql`
    SELECT doc_id FROM collection_items WHERE collection_id = ${collectionId} ORDER BY position
  `) as { doc_id: string }[];
  return rows.map((r) => r.doc_id);
}

// Drop duplicate doc ids (keeping first-seen order): the caller-supplied list
// can repeat, and (collection_id, doc_id) is a primary key — an unfiltered
// re-insert would throw mid-loop and, for a PATCH, leave the collection emptied.
export function dedupe(ids: string[]): string[] {
  return [...new Set(ids)];
}

// `exec` is either the pooled `sql` or a transaction handle from sql.begin().
// Batched multi-row insert: at MAX_COLLECTION_DOCS this is a handful of
// statements instead of thousands of round-trips. Chunked so bind-param count
// stays well under Postgres' ~65k limit (3000 rows × 2 params + 1 shared = ~6k).
const INSERT_CHUNK = 3000;
export async function insertItems(exec: typeof sql, collectionId: string, ids: string[]): Promise<void> {
  for (let i = 0; i < ids.length; i += INSERT_CHUNK) {
    const chunk = ids.slice(i, i + INSERT_CHUNK);
    const params: unknown[] = [collectionId]; // $1, reused for every row
    const valuesSql = chunk
      .map((docId, j) => {
        params.push(docId, i + j);
        return `($1, $${params.length - 1}, $${params.length})`;
      })
      .join(",");
    await exec.unsafe(
      `INSERT INTO collection_items (collection_id, doc_id, position) VALUES ${valuesSql}`,
      params,
    );
  }
}
