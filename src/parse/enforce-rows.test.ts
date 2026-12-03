/**
 * The grammar rows the parser enforces through enforce-rows.ts: each row's `accept` witnesses parse, and each `reject`
 * witness fails with the row's rejection id (or the one the witness names).
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { GRAMMAR_FILES } from "../grammar/index.js";
import { createClassifyTables } from "./classify.js";
import { ConstructionError } from "./enforce.js";
import { slotMatches } from "./enforce-rows.js";
import { parse } from "./index.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tables = createClassifyTables(
  readFileSync(join(rootDir, "data", "lexicon-published.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-overlays.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-compounds.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "word-slots.csv"), "utf8"),
);

/** The rows the parser reads (enforce-word.ts, enforce-structure.ts). */
const PARSER_ROWS = ["holderHost", "holderSeamW", "holderTwice", "hookDiscourseStack", "hook.an", "hook.on", "hook.en", "hook.un", "hook.aon", "hook.aen", "hookBeforeJoin", "sameRoleSides"];

const rows = GRAMMAR_FILES.flatMap((file) => file.constructions ?? []);

function rejectionOf(text: string): string | undefined {
  try {
    parse(text, tables);
    return undefined;
  } catch (error) {
    return error instanceof ConstructionError ? error.rejection : `not a ConstructionError: ${String(error)}`;
  }
}

describe("enforce-rows: the rows' witnesses", () => {
  for (const id of PARSER_ROWS) {
    const row = rows.find((r) => r.id === id);
    // The -n hook rows (`hook.an`, …) share one rejection id.
    const rejection = id.startsWith("hook.") ? "discourseHookCall" : id;
    it(`${id}: the row exists, with its rejection`, () => assert.equal(row?.rejection, rejection));
    if (!row) continue;
    for (const text of row.accept) it(`${id} accepts ${text}`, () => assert.equal(rejectionOf(text), undefined));
    for (const reject of row.reject) {
      const text = typeof reject === "string" ? reject : reject.text;
      const expected = typeof reject === "string" ? row.rejection : reject.rejection;
      it(`${id} rejects ${text}`, () => assert.equal(rejectionOf(text), expected));
    }
  }
});

describe("enforce-rows: slotMatches", () => {
  it("reads a hook's vowels as its root and its last letter as its ending", () => {
    const word = { raw: "aor", pos: undefined, ending: "r", family: { kind: "hook", form: "aor" } } as never;
    assert.equal(slotMatches({ root: "ao", endings: ["r"] }, word), true);
    assert.equal(slotMatches({ root: "ao", endings: ["l"] }, word), false);
    assert.equal(slotMatches({ root: "oe" }, word), false);
    assert.equal(slotMatches({}, word), true);
  });
});
