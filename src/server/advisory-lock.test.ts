import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { LOCK_KEYS } from "./advisory-lock.ts";

const ROOT = join(import.meta.dir, "../..");
const KEY_LITERAL = /\b4711_\d{4}\b/;

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (name === "node_modules") return [];
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(ts|mjs|js)$/.test(name) ? [path] : [];
  });
}

describe("LOCK_KEYS", () => {
  test("every key is distinct", () => {
    const values = Object.values(LOCK_KEYS);
    expect(new Set(values).size).toBe(values.length);
  });

  test("no lock key is written outside the table", () => {
    const strays = ["src/server", "scripts"]
      .flatMap((d) => sourceFiles(join(ROOT, d)))
      .filter((f) => !f.endsWith("advisory-lock.ts") && !f.endsWith("advisory-lock.test.ts"))
      .filter((f) => KEY_LITERAL.test(readFileSync(f, "utf8")))
      .map((f) => relative(ROOT, f));
    expect(strays).toEqual([]);
  });
});
