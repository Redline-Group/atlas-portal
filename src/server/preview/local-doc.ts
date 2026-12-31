// One document's Markdown in a local folder: the lines under its heading, up to
// the next heading. Reads and writes the raw lines, never the built `content`,
// which cleanContent has changed. The heading itself is never touched.

import fs from "node:fs";
import path from "node:path";
import { HEADING_RE, sha256 } from "../../../scripts/lib/atlas-parser.mjs";
import { contentFiles } from "./local-source.ts";

export interface LocalDoc {
  /** The body, without the blank lines around it. */
  text: string;
  /** Of the whole block, blank lines included: the document's `contentHash`. */
  hash: string;
  /** The file it is in, from the folder's root. */
  file: string;
}

export interface Refusal {
  status: 400 | 404 | 409;
  error: string;
}

interface Block {
  file: string;
  lines: string[];
  start: number;
  end: number;
}

const refuse = (status: Refusal["status"], error: string): Refusal => ({ status, error });
const isHeading = (line: string) => HEADING_RE.test(line);
const isBlank = (line: string) => line.trim() === "";

function blocksOf(root: string, docId: string): (Block | Refusal)[] {
  return contentFiles(root).flatMap((file): (Block | Refusal)[] => {
    const bytes = fs.readFileSync(path.join(root, file));
    if (!bytes.includes(docId)) return [];
    const text = bytes.toString("utf8");
    const lines = text.split("\n");
    const at = lines.flatMap((line, i) => (HEADING_RE.exec(line)?.[5] === docId ? [i + 1] : []));
    // Writing such a file back would change bytes the edit never touched.
    if (at.length && !Buffer.from(text).equals(bytes)) return [refuse(400, `${file} is not UTF-8 text, so it cannot be edited here.`)];
    return at.map((start) => {
      const next = lines.findIndex((line, i) => i >= start && isHeading(line));
      return { file, lines, start, end: next < 0 ? lines.length : next };
    });
  });
}

function findBlock(root: string, docId: string): Block | Refusal {
  const found = blocksOf(root, docId);
  if (found.length > 1) return refuse(409, "Two headings in this folder have this document's id. Remove one of them first.");
  return found[0] ?? refuse(404, "This document is not in the folder's files.");
}

const rawLines = (b: Block) => b.lines.slice(b.start, b.end);

/** `lines` without the blank ones at either end, and those ends. */
function trimBlank(lines: string[]) {
  const from = lines.findIndex((line) => !isBlank(line));
  if (from < 0) return { lead: [""], body: [], trail: [""] };
  const to = lines.findLastIndex((line) => !isBlank(line)) + 1;
  return { lead: lines.slice(0, from), body: lines.slice(from, to), trail: lines.slice(to) };
}

export function readDoc(root: string, docId: string): LocalDoc | Refusal {
  const block = findBlock(root, docId);
  if ("error" in block) return block;
  const lines = rawLines(block);
  return { text: trimBlank(lines).body.join("\n"), hash: sha256(lines.join("\n")), file: block.file };
}

// A rename, so a crash cannot leave half a file. The dot keeps the watch from reading the temporary one.
function replaceFile(file: string, text: string): void {
  const temp = path.join(path.dirname(file), `.${path.basename(file)}.${process.pid}.tmp`);
  try {
    fs.writeFileSync(temp, text, { mode: fs.statSync(file).mode });
    fs.renameSync(temp, file);
  } finally {
    fs.rmSync(temp, { force: true });
  }
}

/** Replace the body with `text` if the block still has `hash`. Synchronous, so nothing in this server writes in between. */
export function saveDoc(root: string, docId: string, text: string, hash: string): { hash: string } | Refusal {
  const block = findBlock(root, docId);
  if ("error" in block) return block;
  const before = rawLines(block);
  if (sha256(before.join("\n")) !== hash)
    return refuse(409, "This document changed on disk after you opened it, so your text was not saved. Copy your text, close the editor and open it again.");
  const { body } = trimBlank(text.split("\n"));
  const heading = body.findIndex(isHeading);
  if (heading >= 0) return refuse(400, `Line ${heading + 1} is a document heading. This editor changes one document's text and cannot add another document.`);
  const { lead, trail } = trimBlank(before);
  const after = body.length ? [...lead, ...body, ...trail] : [""];
  replaceFile(path.join(root, block.file), [...block.lines.slice(0, block.start), ...after, ...block.lines.slice(block.end)].join("\n"));
  return { hash: sha256(after.join("\n")) };
}
