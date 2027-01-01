/**
 * The realizer on sake and feeling words (frames-sake.ts): a feeling word on `/ɡ/` as the predicate, with its `bl-` word
 * as whose stake it is (for-a-sake.md#whose-stake) or as its urge's landmark (how-you-feel.md#urge-landmark), which the
 * reader puts on the adjective rather than on its sake frame.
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

describe("realizer: sake words", () => {
  it("spells a feeling word with its bl- word or none, and a /th/ one's degree word right before it", () => {
    const texts = [
      // A /ɡ/ feeling word with its urge's landmark right after it (how-you-feel.md#urge-landmark), with whose stake it is, and with no bl- word.
      ab("zonal gawethumem blalazun."),
      ab("zonal gawethumam blalazun."),
      ab("zonal gawethumem."),
      // A /th/ feeling word's degree word right before it (feelings.md#feeling-strength).
      ab("wamezem thawethumem."),
      ab("wohalal thawethumoem."),
      ab("zazozon wamezem thawethumem vowurol."),
    ];
    for (const text of texts) assert.deepEqual(realized(text), [text], text);
  });
});
