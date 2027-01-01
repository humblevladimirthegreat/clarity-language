/**
 * A number word's plural `-x` (numbers.ts): a digit string's plural label (digit-strings.md#plural-labels: `bl_90x`,
 * *the nineties*) keeps its `-x` in the realized gloss, so the sentence spells as it reads.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { realize } from "./realize.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

/** Each sentence of a text realized: its gloss and spelling, or its gap's detail. */
function realized(text: string): string[] {
  return project(readTurn(text, tables), tables).map((view) => {
    const result = realize(view, tables);
    return "ageben" in result ? `${result.gloss} → ${result.ageben}` : result.gap.detail;
  });
}

describe("realizer: a number word's plural -x (digit-strings.md#plural-labels)", () => {
  it("writes the plural label of a hosted number and of one in a role, and none on the bare one", () => {
    assert.deepEqual(
      [ab("zazozon vowurol herom bl_90x.", "zazozon vowurol herom"), ab("z_90x vowurol."), ab("z_90 vowurol.")].flatMap(realized),
      [ab("z-Azozon | v-walk | [h-while | bl-_90-x] → zazozon vowurol herom bl_90x.", "Azozon", "zazozon vowurol herom"), ab("z-_90-x | v-walk → z_90x vowurol.", "vowurol"), ab("z-_90 | v-walk → z_90 vowurol.", "z_90 vowurol")],
    );
  });
});
