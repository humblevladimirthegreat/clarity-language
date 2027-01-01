/** Parser tests: the adjectives on a topic word (topic.md#topic, `BodyClause.topicAdjs`). */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "./default-tables.js";
import { parse } from "./index.js";
import { isParseRejection } from "./try-parse.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

/** What the last sentence's topic word holds and what its clause starts with: `gadamul | np vp`. */
function shape(text: string): string {
  const body = parse(text, tables).utterances.at(-1)!.bodies.at(-1)!;
  const first = body.clause.units[0]!;
  const units = first.kind === "clauseCoord" ? first.coord.first!.units : body.clause.units;
  return `${(body.topicAdjs?.adjs ?? []).map((adj) => adj.word.raw).join(" ")}${body.topicAdjs?.adjCoord ? " joined" : ""} | ${units.map((unit) => unit.kind).join(" ")}`;
}

describe("the adjectives on a topic word", () => {
  it("are the word's, and the clause is what is left", () => {
    for (const [text, expected] of [
      [ab("xodozel gadamul zalen vezuvel."), ab("gadamul | np vp", "gadamul")],
      [ab("xodozel welazem gadamul gonumul zalen vezuvel."), ab("gadamul gonumul | np vp", "gadamul gonumul")],
      [ab("xodozel gadamul gonumul gal zalen vezuvel."), ab("gadamul gonumul joined | np vp", "gadamul gonumul")],
      [ab("xodozel gewem blazozon zalen vezuvel."), ab("gewem | np vp", "gewem")],
      [ab("xodozel gradol dalazun vayebel."), ab("gradol | np vp", "gradol")],
      [ab("xodozel gadamul zalen vezuvel xam zalen veruvol."), ab("gadamul | np vp", "gadamul")],
      [ab("zodozel vowurol. xodozer gadamul zalen vezuvel."), ab("gadamul | np vp", "gadamul")],
      // What is left may have no verb, where it says something by itself.
      [ab("xodozel gadamul zalen gelazem."), ab("gadamul | np predicate", "gadamul")],
      [ab("xodozel gadamul zalen el blohahal."), ab("gadamul | np hook np", "gadamul")],
    ] as const) assert.equal(shape(text), expected, text);
  });

  it("leave a hook after them the clause's first, which describes the topic word as with none", () => {
    for (const text of [ab("xodozel om blazozon zalen vezuvel."), ab("xodozel gadamul om blazozon zalen vezuvel.")]) {
      const hook = parse(text, tables).utterances[0]!.bodies[0]!.clause.units[0]!;
      assert.ok(hook.kind === "hook");
      assert.deepEqual([hook.job, hook.onLeft], ["genitive", true], text);
    }
  });

  it("are the sentence's own word where it says nothing without them", () => {
    for (const [text, expected] of [
      [ab("xazozon gonumul zodozel."), " | predicate np"],
      [ab("zazozon gamahum. xalazun gamahum."), " | predicate"],
    ] as const) assert.equal(shape(text), expected, text);
  });

  it(ab("are refused after a sentence linker, one resumed on -r too, which is no noun", "-r"), () => {
    for (const text of [ab("zazozon vowurol. xahom gonumul zalazun vowurol."), ab("zazozon vowurol. xahom zalazun vowurol. xahor gonumul zalazun vowurol.")]) {
      assert.throws(() => parse(text, tables), (error) => isParseRejection(error) && (error as { rejection?: string }).rejection === "predicateBeforeNoun", text);
    }
  });
});
