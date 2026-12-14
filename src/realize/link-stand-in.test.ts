/** The stand-in link entries (link-stand-in.ts): written by the words that stand for the clause, so they add none. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ClassifyTables } from "../parse/classify.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { STAND_IN_BACK_LINKS } from "./link-stand-in.js";
import { project, type MeaningLink } from "./meaning.js";
import { realize } from "./realize.js";

const words = () => ({ front: [] as string[], resumes: [] as string[], polar: [] as string[], linkers: [] as string[], topics: [] as string[] });
const run = (link: Partial<MeaningLink>): boolean => STAND_IN_BACK_LINKS.value(link as MeaningLink, words(), {} as ClassifyTables);

describe("STAND_IN_BACK_LINKS", () => {
  it("claims the standInBack kind", () => {
    assert.deepEqual(STAND_IN_BACK_LINKS.keys, ["standInBack"]);
  });

  it("is written by a point-back on -rth to an earlier clause", () => {
    assert.equal(run({ kind: "standInBack", to: "r1", values: { series: "a", ending: "rth", gloss: "that-same-claim" } }), true);
    // With no earlier clause (`zazozon vaorn darth.` alone) the link has no `to`, and rereading the word gives none.
    assert.equal(run({ kind: "standInBack", values: { series: "a", ending: "rth" } }), true);
    assert.equal(run({ kind: "standInBack", to: "r1", values: { series: "a", ending: "rl" } }), false);
  });

  it("writes a point-back after a speech verb, with or without an earlier clause, to a reading that trips", () => {
    const tables = loadDefaultTables();
    const views = (text: string) => project(readTurn(text, tables), tables);
    for (const text of ["zazozon vaorn darth.", "varn darth.", "zalazun vehohel. zazozon vaorn darth."]) {
      const before = views(text);
      const spelled = before.map((view) => {
        const out = realize(view, tables);
        return "ageben" in out ? out.ageben : `gap: ${out.gap.detail}`;
      });
      assert.ok(spelled.every((one) => !one.startsWith("gap: ")), `${text}: ${spelled.join(" ")}`);
      assert.ok(JSON.stringify(views(spelled.join(" "))) === JSON.stringify(before), `${text} rereads as another reading`);
    }
  });
});
