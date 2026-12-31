// The atlas text of a local folder, as it is on disk: saved, staged or not.

import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { LocalGit } from "./local-git.ts";

export type SourceFile = [rel: string, text: Buffer];

/** Every Markdown file under content/, sorted. An editor's swap and backup files are not among them. */
export function contentFiles(root: string): string[] {
  const dir = path.join(root, "content");
  return fs
    .readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith(".md") && !e.name.startsWith("."))
    .map((e) => path.relative(root, path.join(e.parentPath, e.name)))
    .sort();
}

export const hasContent = (root: string): boolean => fs.existsSync(path.join(root, "content")) && contentFiles(root).length > 0;

/** Changes whenever a content file is written, added or removed. Reads no file. */
export function sourceMark(root: string): string {
  return contentFiles(root)
    .map((rel) => {
      const st = fs.statSync(path.join(root, rel));
      return `${rel}:${st.size}:${st.mtimeMs}`;
    })
    .join("\n");
}

export const readSource = (root: string): SourceFile[] => contentFiles(root).map((rel) => [rel, fs.readFileSync(path.join(root, rel))]);

export function writeSource(files: SourceFile[], dir: string): void {
  for (const [rel, text] of files) {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), text);
  }
}

/** The bundle's key: 40 hex like a commit's, over the text and every commit the redline is made against. */
export function sourceKey(root: string, git: LocalGit, files: SourceFile[]): string {
  const h = createHash("sha1").update(JSON.stringify([root, git]));
  for (const [rel, text] of files) h.update(`\0${rel}\0${text.byteLength}\0`).update(text);
  return h.digest("hex");
}
