/** A run's log (docs/meta/knowledge-store.md#runs): the hashes it used, and whether it reached its goal. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { PackError } from "./pack.js";
import { readRun, usedGloss } from "./runs.js";

const tables = loadDefaultTables();
/** The log with each gloss as an entry of its own. */
const run = (...glosses: string[]) => readRun(glosses.map((gloss, i) => `@ line.${i}\n${gloss}\n`).join("\n"), tables);
const hash = (digit: string): string => `1.${digit.repeat(64)}`;
const WANT = "z-speaker | th-WANT-these-days | d-{lion} | v-see";
const SEEN = "z-speaker | d-{lion} | v-see";

describe("a run's log", () => {
  it("names each hash the run says it used, once", () => {
    const { uses } = run(
      usedGloss(hash("a")),
      usedGloss(hash("b")),
      usedGloss(hash("a")),
      `z-speaker | d-OPAQUE["${hash("c")}"] | [v-have-in-use | v-not]`,
      `z-{lion} | d-OPAQUE["${hash("d")}"] | v-have-in-use`,
      `z-speaker | th-WANT-these-days | d-OPAQUE["${hash("e")}"] | v-have-in-use`,
      'z-speaker | d-OPAQUE["notes.txt"] | v-have-in-use',
      "z-speaker | d-book | v-have-in-use",
    );
    assert.deepEqual([...uses], [hash("a"), hash("b")]);
  });

  it("reached its goal when a later line states it", () => {
    const cases: [string[], boolean][] = [
      [[WANT, SEEN], true],
      [[WANT], false],
      // Said before it was wanted.
      [[SEEN, WANT], false],
      [[SEEN], false],
      [[WANT, "z-speaker | d-{lion} | [v-see | v-not]"], false],
      [[WANT, "z-speaker | [th-REPORTED | bl-{hibiscus}] | d-{lion} | v-see"], false],
      // Each thing it wanted.
      [[WANT, "z-door | th-WANT-these-days | g-openness", SEEN], false],
      [[WANT, "z-door | th-WANT-these-days | g-openness", SEEN, "z-door | g-openness"], true],
      [["z-door | th-WANT-these-days | [g-openness | g-not]", "z-door | g-openness"], false],
      [["z-door | th-WANT-these-days | [g-openness | g-not]", "z-door | [g-openness | g-not]"], true],
      // In its own roots, not a compound's head.
      [["z-speaker | th-WANT-these-days | d-book | v-hold", "z-speaker | d-textbook | v-hold"], false],
      [["z-speaker | th-WANT-these-days | d-book | v-hold", "z-speaker | d-book | v-hold"], true],
      // Another's want is no goal of the run.
      [["z-{lion} | [th-REPORTED | bl-{hibiscus}] | th-WANT-these-days | d-book | v-hold", "z-{lion} | d-book | v-hold"], false],
    ];
    for (const [glosses, reached] of cases) assert.equal(run(...glosses).reached, reached, glosses.join(" / "));
  });

  it("is refused whole, with every line that does not read", () => {
    assert.throws(() => run(WANT, "z-nothing-has-this-sense | v-see", "v-nor-this"), (e) => e instanceof PackError && e.problems.length === 2);
  });
});
