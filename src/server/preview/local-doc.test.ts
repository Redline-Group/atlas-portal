// Editing one document of a local folder: only its own lines may change, and
// never over a newer version on disk.
// Run via `bun test src/server/preview/local-doc.test.ts`.

import { afterAll, beforeEach, expect, test } from "bun:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { parse } from "../../../scripts/lib/atlas-parser.mjs";
import { readDoc, saveDoc, type LocalDoc } from "./local-doc.ts";

const UUID = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const head = (no: string, n: number) => `## ${no} - Title ${n} [Core]  <!-- UUID: ${UUID(n)} -->`;
const root = fs.mkdtempSync(path.join(os.tmpdir(), "local-doc-"));
const dir = path.join(root, "content");
const file = path.join(dir, "A.0 - One.md");
const ATLAS = `${head("A.0.1", 1)}\n\nFirst body.\n\n\`code\nmore\`\n\n${head("A.0.2", 2)}\n\n${head("A.0.3", 3)}\n\nLast – body.\n`;

beforeEach(() => {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(file, ATLAS);
});
afterAll(() => fs.rmSync(root, { recursive: true, force: true }));

const text = () => fs.readFileSync(file, "utf8");
const open = (n: number) => readDoc(root, UUID(n)) as LocalDoc;
const save = (n: number, body: string) => saveDoc(root, UUID(n), body, open(n).hash);

test("a document opens as its raw source, with the hash the build gives it", () => {
  expect(open(1)).toMatchObject({ text: "First body.\n\n`code\nmore`", file: "content/A.0 - One.md" });
  for (const n of [1, 2, 3]) expect(open(n).hash).toBe(parse(ATLAS).nodeMap[UUID(n)].contentHash);
});

test("a save changes that document's lines and no others", () => {
  const saved = save(1, "New body.\n\n- item  \n");
  expect(text()).toBe(ATLAS.replace("First body.\n\n`code\nmore`", "New body.\n\n- item  "));
  expect(saved).toEqual({ hash: open(1).hash });
  expect(fs.readdirSync(dir)).toEqual([path.basename(file)]);
});

test("the last document keeps the file's final newline", () => {
  save(3, "Changed.");
  expect(text()).toBe(ATLAS.replace("Last – body.", "Changed."));
});

test("an empty document can be filled and emptied again", () => {
  save(2, "Now it has text.");
  expect(text()).toContain(`${head("A.0.2", 2)}\n\nNow it has text.\n\n${head("A.0.3", 3)}`);
  save(2, "\n  \n");
  expect(text()).toBe(ATLAS);
});

test("a document that changed on disk is not overwritten", () => {
  const { hash } = open(1);
  const newer = ATLAS.replace("First body.", "Changed elsewhere.");
  fs.writeFileSync(file, newer);
  expect(saveDoc(root, UUID(1), "Mine.", hash)).toMatchObject({ status: 409 });
  expect(text()).toBe(newer);
});

test("another document's change does not block a save, and is kept", () => {
  const { hash } = open(1);
  fs.writeFileSync(file, ATLAS.replace("Last – body.", "Changed elsewhere."));
  expect(saveDoc(root, UUID(1), "Mine.", hash)).toHaveProperty("hash");
  expect(text()).toContain("Mine.");
  expect(text()).toContain("Changed elsewhere.");
});

test("text that would add a document is refused", () => {
  expect(save(1, `Body.\n\n${head("A.0.9", 9)}`)).toMatchObject({ status: 400, error: expect.stringContaining("Line 3") });
  expect(text()).toBe(ATLAS);
});

test("a missing id, a repeated id and a file that is not UTF-8 are refused", () => {
  expect(readDoc(root, UUID(8))).toMatchObject({ status: 404 });
  fs.writeFileSync(path.join(dir, "A.1 - Two.md"), `${head("A.1", 1)}\n`);
  expect(readDoc(root, UUID(1))).toMatchObject({ status: 409 });
  fs.rmSync(path.join(dir, "A.1 - Two.md"));
  fs.writeFileSync(file, Buffer.concat([Buffer.from(ATLAS), Buffer.from([0xff, 0x0a])]));
  expect(readDoc(root, UUID(1))).toMatchObject({ status: 400 });
});
