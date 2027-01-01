/**
 * The realizer on an asked degree (terms.ts `plainWord`, digitless-exponents.md#how-big): the blank on `/w/` (`wrar`)
 * right before its adverb, which comes first with it, as an asked word does (questions.md#fill-ask).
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

describe("realizer: an asked degree", () => {
  it(ab("writes wrar before its adverb, first in the question", "wrar"), () => {
    const text = ab("yel wrar hadurom zodozel veruvol.");
    assert.deepEqual(realized(text), [text]);
  });
});
