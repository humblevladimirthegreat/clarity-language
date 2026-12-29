/** Parser tests: the adjectives on a topic word (topic.md#topic, `BodyClause.topicAdjs`). */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "./default-tables.js";
import { parse } from "./index.js";
import { isParseRejection } from "./try-parse.js";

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
      ["xodozel gadamul zalen vezuvel.", "gadamul | np vp"],
      ["xodozel welazem gadamul gonumul zalen vezuvel.", "gadamul gonumul | np vp"],
      ["xodozel gadamul gonumul gal zalen vezuvel.", "gadamul gonumul joined | np vp"],
      ["xodozel gewem blazozon zalen vezuvel.", "gewem | np vp"],
      ["xodozel gradol dalazun vayebel.", "gradol | np vp"],
      ["xodozel gadamul zalen vezuvel xam zalen veruvol.", "gadamul | np vp"],
      ["zodozel vowurol. xodozer gadamul zalen vezuvel.", "gadamul | np vp"],
      // What is left may have no verb, where it says something by itself.
      ["xodozel gadamul zalen gelazem.", "gadamul | np predicate"],
      ["xodozel gadamul zalen el blohahal.", "gadamul | np hook np"],
    ] as const) assert.equal(shape(text), expected, text);
  });

  it("leave a hook after them the clause's first, which describes the topic word as with none", () => {
    for (const text of ["xodozel om blazozon zalen vezuvel.", "xodozel gadamul om blazozon zalen vezuvel."]) {
      const hook = parse(text, tables).utterances[0]!.bodies[0]!.clause.units[0]!;
      assert.ok(hook.kind === "hook");
      assert.deepEqual([hook.job, hook.onLeft], ["genitive", true], text);
    }
  });

  it("are the sentence's own word where it says nothing without them", () => {
    for (const [text, expected] of [
      ["xazozon gonumul zodozel.", " | predicate np"],
      ["zazozon gamahum. xalazun gamahum.", " | predicate"],
    ] as const) assert.equal(shape(text), expected, text);
  });

  it("are refused after a sentence linker, one resumed on -r too, which is no noun", () => {
    for (const text of ["zazozon vowurol. xahom gonumul zalazun vowurol.", "zazozon vowurol. xahom zalazun vowurol. xahor gonumul zalazun vowurol."]) {
      assert.throws(() => parse(text, tables), (error) => isParseRejection(error) && (error as { rejection?: string }).rejection === "predicateBeforeNoun", text);
    }
  });
});
