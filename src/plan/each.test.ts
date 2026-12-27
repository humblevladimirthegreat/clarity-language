/** When a way for the one thing that stands for a whole set works for all of it (docs/meta/plan-planner.md#sets). */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { warmSolver } from "../interpret/solve-warm.js";
import { readText } from "../interpret/read.js";
import { wrongForEach, type Each } from "./each.js";
import { emptyCopy, revise } from "./trial-copy.js";
import { ASLEEP, HOLDS, IF, ONLY, OPEN, fact, SLEEPING, find, me, open, opener, spelled, tables, told, wanted, thing } from "./test-tools.js";

before(warmSolver);

const any = thing("any");
const TAKING = ["take.call: th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-carry", `take.gives: ${HOLDS} | ${IF} | z-←tag.A | d-←tag.O | v-carry`];
/** Whoever holds one thing holds no other. */
const ONE_HAND = `hand.rule-one: z-tag.A | d-tag.E | [v-hold | v-not] | ${IF} | z-←tag.A | d-tag.O | v-hold`;
/** Nobody sleeps before a box is open. */
const NEEDS_OPEN = `sleep.needs: z-tag.A | v-sleep | ${ONLY} | z-box | g-openness`;

/** Why the way to the goal for any one door is none for all of them. */
async function why(lines: readonly string[], goal = [wanted(OPEN, [any])]): Promise<string | undefined> {
  const { tools, rules } = told(lines);
  const facts = [fact("z-tag.O | g-box", any), open(OPEN, any), open(ASLEEP, me), open(HOLDS, me, any)];
  const found = await find(lines, facts, goal);
  assert.ok(found.kind === "plans", found.kind);
  const each: Each = {
    thing: any,
    other: thing("any2"),
    text: "",
    english: "every box",
    words: () => "",
    now: { why: "" },
    holding: { text: "", slots: {}, claim: readText(spelled("z-tag.A | d-box | v-hold"), tables)[0]!.claim, fit: { fn: tools[0]!, site: "object", inputs: new Map() } },
  };
  const { copy } = revise(emptyCopy(), facts, rules);
  return wrongForEach(found.plans[0]!, each, { copy, goal, rules, asking: { tables }, tables });
}

describe("a way for every one of a set", () => {
  it("works when a step with one of them leaves the others as they are", async () => {
    assert.equal(await why(opener("open")), undefined);
  });

  it("doesn't when it undoes what was done with the one before", async () => {
    assert.match((await why([...TAKING, ONE_HAND], [wanted(HOLDS, [me, any])]))!, /with two of them/);
  });

  it("keeps a step beside the set's that needs none of them, and refuses one that does", async () => {
    const both = [wanted(OPEN, [any]), wanted(ASLEEP, [me])];
    assert.equal(await why([...opener("open"), ...SLEEPING], both), undefined);
    assert.match((await why([...opener("open"), ...SLEEPING, NEEDS_OPEN], both))!, /with none of them/);
  });
});
