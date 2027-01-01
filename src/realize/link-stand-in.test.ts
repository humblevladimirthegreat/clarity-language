/** The stand-in link entries (link-stand-in.ts): written by the words that stand for the clause, so they add none. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { defaultFormInventory } from "../forms/inventory.js";
import type { ClassifyTables } from "../parse/classify.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { STAND_IN_BACK_LINKS } from "./link-stand-in.js";
import { project, type MeaningLink } from "./meaning.js";
import { realize } from "./realize.js";
import { ab } from "../ageben-marks.js";

const words = () => ({ front: [] as string[], resumes: [] as string[], polar: [] as string[], linkers: [] as string[] });
const run = (link: Partial<MeaningLink>): boolean =>
  STAND_IN_BACK_LINKS.value(link as MeaningLink, words(), { inventory: defaultFormInventory() } as ClassifyTables);

describe("STAND_IN_BACK_LINKS", () => {
  it(ab("is written by a point-back on -rth", "-rth"), () => {
    // With no earlier clause (`zazozon vaorn darth.` alone) the link has no `to`, and rereading the word gives none.
    assert.equal(run({ kind: "standInBack", values: { series: "a", ending: "standInBack" } }), true);
    assert.equal(run({ kind: "standInBack", to: "r1", values: { series: "a", ending: "standInLocked" } }), false);
  });

  it("writes a point-back after a speech verb, with or without an earlier clause, to a reading that trips", () => {
    const tables = loadDefaultTables();
    const views = (text: string) => project(readTurn(text, tables), tables);
    const cases: [string, string[]][] = [
      [ab("zazozon vaorn darth."), [ab("zazozon darth vaorn.")]],
      [ab("varn darth."), [ab("darth varn.")]],
      [ab("zalazun vehohel. zazozon vaorn darth."), [ab("zalazun vehohel."), ab("zazozon darth vaorn.")]],
    ];
    for (const [text, out] of cases) {
      const before = views(text);
      const spelled = before.map((view) => {
        const written = realize(view, tables);
        return "ageben" in written ? written.ageben : `gap: ${written.gap.detail}`;
      });
      assert.deepEqual(spelled, out, text);
      assert.equal(JSON.stringify(views(spelled.join(" "))), JSON.stringify(before), `${text} rereads as another reading`);
    }
  });
});
