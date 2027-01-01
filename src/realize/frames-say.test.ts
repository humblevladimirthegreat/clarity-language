/**
 * The realizer on a say word beside a denied verb list (frames-say.ts, say-tense.md): the say word the view shows
 * covering the verb's denial (`termOrder`) goes first in the body, so reading it again keeps that order.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { realize } from "./realize.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

/** Each reading of a text realized: its spelling, or its gap's detail. */
function realized(text: string): string[] {
  return project(readTurn(text, tables), tables).map((view) => {
    const out = realize(view, tables);
    return "ageben" in out ? out.ageben : out.gap.detail;
  });
}

describe("realizer: a say word beside a denied verb list", () => {
  it("writes the say word first in the body, before the denial it covers (say-tense.md)", () => {
    assert.deepEqual(realized(ab("zazozon hwuvam vowurol vul.")), [ab("hwuvam zazozon vowurol vul.")]);
  });
});
