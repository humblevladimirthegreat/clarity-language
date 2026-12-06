import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { GRAMMAR_FILES } from "../grammar/index.js";
import type { GrammarFile } from "../grammar/types.js";
import { PREDICATE_FNS } from "./predicate-fns.js";

/** Every `predicate` a row gives, with the file and row that give it. */
function predicateNames(files: readonly GrammarFile[]): { file: string; row: string; predicate: string }[] {
  return files.flatMap((file) => (file.constructions ?? []).flatMap((row) => (row.predicate ? [{ file: file.file, row: row.id, predicate: row.predicate }] : [])));
}

describe("predicate-fns", () => {
  it("registers every predicate a grammar row gives", () => {
    const unknown = predicateNames(GRAMMAR_FILES).filter((n) => !Object.hasOwn(PREDICATE_FNS, n.predicate));
    assert.deepEqual(unknown, [], unknown.map((n) => `${n.file} ${n.row}: predicate ${n.predicate} is not a key of PREDICATE_FNS`).join("\n"));
  });

  it("holds no name that no row gives", () => {
    const given = new Set(predicateNames(GRAMMAR_FILES).map((n) => n.predicate));
    const unnamed = Object.keys(PREDICATE_FNS).filter((name) => !given.has(name));
    assert.deepEqual(unnamed, [], unnamed.map((name) => `${name}: no row gives it as predicate`).join("\n"));
  });

  it("holds a function and a reason under every name", () => {
    const bad = Object.entries(PREDICATE_FNS).filter(([, e]) => typeof e.fn !== "function" || !e.why).map(([name]) => name);
    assert.deepEqual(bad, []);
  });
});
