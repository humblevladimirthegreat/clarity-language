/** Which steps of a plan have an order (docs/meta/plan-planner.md#order), on small descriptions of tools. */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { warmSolver } from "../interpret/solve-warm.js";
import { orderOf, type Ordered } from "./order.js";
import { stepText, type SearchAsking } from "./search.js";
import type { Wanted } from "./relevance.js";
import { bell, ben, BIG, door, fact, find, HANDS, HERE, HOLDS, IF, me, ONE_HOLDER, ONLY, OPEN, opener, table, tables, told, wanted } from "./test-tools.js";
import { emptyCopy, revise, type Fact } from "./trial-copy.js";

before(warmSolver);

const shape = (one: Ordered): string => (one.kind === "step" ? `${one.at === "not" ? "not " : ""}${stepText(one.step)}` : `${one.kind}[${one.members.map(shape).join("; ")}]`);
const ordersOf = async (lines: readonly string[], facts: readonly Fact[], goal: readonly Wanted[], more: Partial<SearchAsking> = {}): Promise<string[]> => {
  const found = await find(lines, facts, goal, more);
  assert.ok(found.kind === "plans");
  const { rules } = told(lines);
  const copy = revise(emptyCopy(true), facts, rules).copy;
  return Promise.all(found.plans.map(async (plan, i) => shape(await orderOf(plan, { copy, goal, rules, asking: { tables } }, found.followed[i]))));
};
const red = (thing: typeof bell): Fact => fact("z-tag.A | g-red", thing);

describe("the order of a plan's steps", () => {
  const LINES = [...HANDS, ...opener("open"), ONE_HOLDER];

  it("puts a step before another only where that one needs it", async () => {
    assert.deepEqual(await ordersOf(LINES, [...HERE, red(bell)], [wanted(HOLDS, [ben, bell])]), ["order[carry(me, bell); give(me, bell, ben)]"]);
    assert.deepEqual(await ordersOf(LINES, [...HERE, red(bell)], [wanted(HOLDS, [me, bell]), wanted(OPEN, [door])]), ["anyOrder[carry(me, bell); open(me, door)]"]);
    assert.deepEqual(await ordersOf(LINES, [...HERE, red(bell)], [wanted(HOLDS, [ben, bell]), wanted(OPEN, [door])]), ["anyOrder[order[carry(me, bell); give(me, bell, ben)]; open(me, door)]"]);
  });

  it("puts a step first that another one would undo the need of", async () => {
    // Opening the door makes me big, and who is big can carry nothing.
    const lines = ["carry.call: th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-carry", `carry.needs: z-tag.A | d-tag.O | v-carry | ${ONLY} | z-←tag.A | [g-big | g-not]`, `carry.gives: z-tag.A | d-tag.O | v-hold | ${IF} | z-←tag.A | d-←tag.O | v-carry`, ...opener("open"), `open.gives-big: z-tag.A | g-big | ${IF} | z-←tag.A | d-tag.O | v-open`];
    assert.deepEqual(await ordersOf(lines, [...HERE, red(bell)], [wanted(OPEN, [door]), wanted(HOLDS, [me, bell])]), ["order[carry(me, bell); open(me, door)]"]);
  });

  it("does first all that waits for nothing, where two rows of steps would have to stand side by side", async () => {
    const facts = [...HERE.filter((f) => !(f.of[0] === table && f.says.key === fact(BIG, table).says.key)), red(bell), red(table)];
    const [order] = await ordersOf(LINES, facts, [wanted(HOLDS, [ben, bell]), wanted(HOLDS, [ben, table])]);
    assert.equal(order, "order[anyOrder[carry(me, bell); carry(me, table)]; anyOrder[give(me, bell, ben); give(me, table, ben)]]");
  });

  it("has a method's backups beside the step, one such step to a sentence, and what it says not to do where all before that is done", async () => {
    const act = (verb: string, tag = "←tag.O"): string => `z-←tag.A | d-${tag} | v-${verb}`;
    const tools = ["find", "see", "monkey", "point"].map((verb) => `${verb}.call: th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-${verb}`);
    const method = (steps: string): string => `know.how: z-tag.A | d-tag.O | v-knowledge | th-CAUSE | [th-if | bl-that-clause] | [${steps}]`;
    const knows = [wanted("z-tag.A | d-tag.O | v-knowledge", [me, bell])];
    assert.deepEqual(await ordersOf([...tools, method(`[${act("find")} | x-or-else | ${act("see")}] | x-and.open | SCOPE[${act("monkey")} | x-or-else | ${act("point")}]`)], HERE, knows), ["order[backup[find(me, bell); see(me, bell)]; backup[monkey(me, bell); point(me, bell)]]"]);
    assert.deepEqual(await ordersOf([...tools, method(`[${act("find")} | x-or-else | ${act("see")}] | x-and.open | ${act("monkey")}`)], HERE, knows), ["anyOrder[backup[find(me, bell); see(me, bell)]; monkey(me, bell)]"]);
    assert.deepEqual(await ordersOf([...tools, method(`[${act("find")} | x-and-then | ${act("see")}] | x-and-then-not | ${act("point")}`)], HERE, knows), ["order[find(me, bell); thenNot[see(me, bell); not point(me, bell)]]"]);
  });
});
