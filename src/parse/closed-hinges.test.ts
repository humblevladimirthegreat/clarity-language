/**
 * Closed hinges (because-and-iff.md#closed-hinges): a clause hinge's `-l` is the closed ending, its own reading plus
 * *and B is the only one*. `herol`, `thohel`, `thebel` and `thoval` take `blarl` like their `-m` forms.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { morphGlossLine, parse } from "./index.js";
import { loadDefaultTables } from "./default-tables.js";

const tables = loadDefaultTables();

describe("closed hinges", () => {
  const cases: [string, string][] = [
    ["zazozon vowurol herol blarl zalazun vezuvel.", "z-Azozon | v-walk | [h-while.only | bl-that-clause] | z-Alazun | v-sleep"],
    ["zazozon vowurol thohel blarl zalazun vezuvel.", "z-Azozon | v-walk | [th-iff.enough | bl-that-clause] | z-Alazun | v-sleep"],
    ["zazozon vowurol thebel blarl zalazun vezuvel.", "z-Azozon | v-walk | [th-iff.needed | bl-that-clause] | z-Alazun | v-sleep"],
    ["zazozon vowurol thoval blarl zalazun vezuvel.", "z-Azozon | v-walk | [th-so-that.only | bl-that-clause] | z-Alazun | v-sleep"],
    ["zerulal gohel blugalal.", "z-rain | [g-iff.enough | bl-cloud]"],
    ["zerulal gebel blugalal.", "z-rain | [g-iff.needed | bl-cloud]"],
  ];
  for (const [text, gloss] of cases) {
    it(`reads ${text}`, () => {
      assert.doesNotThrow(() => parse(text, tables));
      assert.equal(morphGlossLine(text, tables), gloss);
    });
  }

  it("keeps thahul as because with fault", () => {
    assert.equal(morphGlossLine("zazozon vowurol thahul blarl zalazun vezuvel.", tables), "z-Azozon | v-walk | [th-because.fault | bl-that-clause] | z-Alazun | v-sleep");
  });
});
