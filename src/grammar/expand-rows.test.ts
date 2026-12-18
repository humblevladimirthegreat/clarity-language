// The golden of the expanded rows: `expandRows` over every grammar file writes the rows `fixtures/expand-rows.jsonl`
// holds, one row a line with its file, field for field (epic `trait-tables.md`, *Checks for every story*). A row a trait
// or a table writes out must equal the row it replaces, and any other change to a row shows in the golden's diff, row
// by row. Rewrite the golden with `UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts` when the change is meant.
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";

import { expandRows } from "./expand.js";
import { GRAMMAR_FILES } from "./index.js";
import type { ConstructionRow } from "./types.js";

const GOLDEN = join(dirname(fileURLToPath(import.meta.url)), "fixtures", "expand-rows.jsonl");

type Entry = { file: string; row: ConstructionRow };

const keyOf = (e: Entry): string => `${e.file} ${e.row.id}`;

/** The names of the fields whose values differ between two rows. */
function fieldsThatDiffer(a: ConstructionRow, b: ConstructionRow): string[] {
  const of = (row: ConstructionRow, key: string): unknown => (row as Record<string, unknown>)[key];
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((key) => !isDeepStrictEqual(of(a, key), of(b, key))).sort();
}

describe("expandRows over the grammar files", () => {
  it("writes the rows of its golden, field for field", () => {
    const now: Entry[] = GRAMMAR_FILES.flatMap((f) => expandRows(f.constructions ?? []).map((row) => ({ file: f.file, row })));
    if (process.env["UPDATE_GOLDEN"]) {
      mkdirSync(dirname(GOLDEN), { recursive: true });
      writeFileSync(GOLDEN, now.map((e) => JSON.stringify(e)).join("\n") + "\n");
    }
    const golden = readFileSync(GOLDEN, "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line) as Entry);
    const was = new Map(golden.map((e) => [keyOf(e), e.row]));
    const is = new Map(now.map((e) => [keyOf(e), e.row]));
    const diffs = [
      ...[...was.keys()].filter((key) => !is.has(key)).map((key) => `${key}: gone`),
      ...[...is.keys()].filter((key) => !was.has(key)).map((key) => `${key}: new`),
      ...[...is].flatMap(([key, row]) => {
        const fields = was.has(key) ? fieldsThatDiffer(was.get(key)!, row) : [];
        return fields.length ? [`${key}: ${fields.join(", ")}`] : [];
      }),
    ];
    assert.equal(
      diffs.length,
      0,
      `${diffs.length} rows differ from the golden; rerun with UPDATE_GOLDEN=1 if the change is meant:\n${diffs.slice(0, 20).join("\n")}`,
    );
  });
});
