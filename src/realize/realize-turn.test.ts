/** A turn realized reading by reading (realize-turn.ts): a resume spells after the lines realized before it. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { realizeTurn } from "./realize-turn.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

/** Each reading of a text realized in turn: its spelling, or its gap's kind. */
function realized(text: string): string[] {
  return realizeTurn(project(readTurn(text, tables), tables), tables).map((out) => ("ageben" in out ? out.ageben : `gap:${out.gap.kind}`));
}

describe("realizeTurn", () => {
  it("spells a resume after the turn's earlier lines (resume-sense.md), and a call that resumes a house name after the call it resumes (glosses.md#house-cast)", () => {
    assert.deepEqual(realized(ab("zazozon varowem. zalazun hazozor vemowul.")), [ab("zazozon varowem."), ab("zalazun hazozor vemowul.")]);
    assert.deepEqual(realized(ab("yazozon. yazozor.")), [ab("yazozon."), ab("yazozor.")]);
    // A call to the people already addressed is the listener root under `/y/` (collectives.md#vocatives-y).
    assert.deepEqual(realized(ab("yazozon. yawanx.")), [ab("yazozon."), ab("yawanx.")]);
  });
});
