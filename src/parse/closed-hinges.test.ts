/**
 * Closed hinges (because-and-iff.md#closed-hinges): a clause hinge's `-l` is the closed ending, its own reading plus
 * *and B is the only one*. `herol`, `thohel`, `thebel` and `thoval` take `blarl` like their `-m` forms.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { morphGlossLine, parse } from "./index.js";
import { loadDefaultTables } from "./default-tables.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

describe("closed hinges", () => {
  it(ab("parses each closed hinge and glosses its closed reading, and keeps thahul as because with fault", "thahul"), () => {
    const cases: [string, string][] = [
      [ab("zazozon vowurol herol blarl zalazun vezuvel."), ab("z-Azozon | v-walk | [h-while.only | bl-that-clause] | z-Alazun | v-sleep", "Azozon", "Alazun")],
      [ab("zazozon vowurol thohel blarl zalazun vezuvel."), ab("z-Azozon | v-walk | [th-iff.enough | bl-that-clause] | z-Alazun | v-sleep", "Azozon", "Alazun")],
      [ab("zazozon vowurol thebel blarl zalazun vezuvel."), ab("z-Azozon | v-walk | [th-iff.needed | bl-that-clause] | z-Alazun | v-sleep", "Azozon", "Alazun")],
      [ab("zazozon vowurol thoval blarl zalazun vezuvel."), ab("z-Azozon | v-walk | [th-so-that.only | bl-that-clause] | z-Alazun | v-sleep", "Azozon", "Alazun")],
      [ab("zerulal gohel blugalal."), "z-rain | [g-iff.enough | bl-cloud]"],
      [ab("zerulal gebel blugalal."), "z-rain | [g-iff.needed | bl-cloud]"],
      [ab("zazozon vowurol thahul blarl zalazun vezuvel."), ab("z-Azozon | v-walk | [th-because.fault | bl-that-clause] | z-Alazun | v-sleep", "Azozon", "Alazun")],
    ];
    // `parse` throws on a rejected sentence, which the gloss alone would gloss word by word.
    for (const [text] of cases) parse(text, tables);
    assert.deepEqual(
      cases.map(([text]) => morphGlossLine(text, tables)),
      cases.map(([, gloss]) => gloss),
    );
  });
});
