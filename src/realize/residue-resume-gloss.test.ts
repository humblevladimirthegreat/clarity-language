/**
 * A resume on **-r** of a word the reader glosses (terms.ts `plainWord`): `←` and that word's label, not its root's on
 * **-l** (glosses.md#round-trip), as a `/ɡ/` predicate, a `slot:nextDescriber` degree and a `unit:adverb` adverb, each spelled after the
 * turn's earlier line (say-people-places.md).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { realizeTurn } from "./realize-turn.js";

const tables = loadDefaultTables();

/** Each reading of a text realized after the turn's earlier lines, joined back into one turn. */
function inTurn(text: string): string {
  return realizeTurn(project(readTurn(text, tables), tables), tables)
    .map((out) => ("ageben" in out ? out.ageben : out.gap.detail))
    .join(" ");
}

const SAME = [
  "zalazun hewem blazozon vemowul. zuzewel gewer.",
  "zalazun hewem blazozon vemowul. zarowel wewer gelazem.",
  "zalazun hewem blazozon vemowul. zahelan hewer varowem.",
];

describe("a resume of a glossed word", () => {
  it("realizes each text as written", () => {
    for (const text of SAME) assert.equal(inTurn(text), text);
  });
});
