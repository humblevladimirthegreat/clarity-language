/**
 * Variant triage of the realizer (docs/meta/realizer.md#variants): a genitive on the noun to its left
 * (`hookJob:genitive`, social-ties.md#genitive) is written as the noun's hook, like a `unit:hook` (terms.ts `adjective`).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { realize } from "./realize.js";

const tables = loadDefaultTables();

/** Each reading of a text realized alone: its spelling, or its gap's detail. */
function realized(text: string): string[] {
  return project(readTurn(text, tables), tables).map((view) => {
    const out = realize(view, tables);
    return "ageben" in out ? out.ageben : out.gap.detail;
  });
}

describe("variants: a genitive on a term", () => {
  for (const text of ["zuwen danal om blawan vanalayebel hwever blawan.", "yel zodozel om bler vowurol."]) {
    it(`writes the genitive after its noun: ${text}`, () => {
      assert.deepEqual(realized(text), [text]);
    });
  }
});
