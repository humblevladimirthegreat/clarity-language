/**
 * The `/w/` words right before a hook or an asked `har` (in-clause-hooks.md#hook-w), written before the word they grade:
 * an opening hook and a point-back one, which are links, a contrary-to zone, which is a frame, and `har`.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { realize } from "./realize.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

/** The last reading of a text realized: its spelling, or its gap's detail. */
function last(text: string): string {
  const out = realize(project(readTurn(text, tables), tables).at(-1)!, tables);
  return "ageben" in out ? out.ageben : out.gap.detail;
}

describe("the words that grade a hook", () => {
  it("are written right before it, each with its own hook", () => {
    for (const said of [ab("welazem al zalazun vowurol."), ab("wur al wamezem er zalazun vowurol."), ab("zogozel vezuvel wal ar.")]) assert.equal(last(ab(`zazozon vowurol. ${said}`)), said);
    for (const said of [ab("zazozon vowurol wamezem uom thagom."), ab("zazozon vowurol wal uom thagom."), ab("yel wamezem har zahelan vowurol.")]) assert.equal(last(said), said);
  });

  it("an asked restrictor there is a gap, never left out", () => {
    assert.equal(last(ab("yel wer hor zahelan vowurol.")), "edge:force: a lexReading:restrictor:nextDescriber frame on a hook");
  });
});
