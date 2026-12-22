// Reads a provider's answer: its body, and the JSON-RPC errors inside it.

const MAX_ANSWER_BYTES = 50_000_000;

export interface RpcError {
  code?: number;
  message?: string;
}

/** Null when the body is longer than `max`; the rest is not downloaded. */
export async function bodyText(res: Response, max = MAX_ANSWER_BYTES): Promise<string | null> {
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of res.body ?? []) {
    size += chunk.length;
    if (size > max) return null;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}

/** The errors in a JSON-RPC answer, one per failed call of a batch. A body that names none is not parsed. */
export function rpcErrors(text: string): RpcError[] {
  if (!text.includes('"error"')) return [];
  try {
    const json: unknown = JSON.parse(text);
    const answers = Array.isArray(json) ? json : [json];
    return answers.flatMap((a) => (a?.error && typeof a.error === "object" ? [a.error as RpcError] : []));
  } catch {
    return [];
  }
}

/** The key is the last part of a keyed provider's URL; no answer may carry it out. */
export function withoutKey(text: string, target: string): string {
  const key = new URL(target).pathname.split("/").at(-1);
  return key ? text.replaceAll(key, "…") : text;
}
