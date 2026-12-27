/**
 * Which way when several work (docs/meta/plan-planner.md#which-way): the most specific tool, then the fewest calls, and
 * every way that is still level. On small descriptions, with the kinds of the taxonomy pack.
 */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { warmSolver } from "../interpret/solve-warm.js";
import { readPack } from "../knowledge/read-pack.js";
import type { Searched } from "./search.js";
import { doerName } from "./specific.js";
import { ASLEEP, bell, ben, BIG, door, fact, find, HERE, HOLDS, IF, me, ONLY, OPEN, opener, plansOf, table, tables, wanted } from "./test-tools.js";

before(warmSolver);

/** `name` opens O, and `needs` says what else it asks, about A (the doer) and O. */
const opens = (name: string, ...needs: string[]): string[] => [
  ...opener(name),
  ...needs.map((need, i) => `${name}.needs-${i}: z-tag.A | d-tag.O | v-open | ${ONLY} | ${need}`),
];
const DOOR = "z-←tag.O | g-box";
const HOLDS_ONE = "z-←tag.A | d-bell | v-hold";
const CARRY = ["carry.call: th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-carry", `carry.needs-size: z-tag.A | d-tag.O | v-carry | ${ONLY} | z-←tag.O | [g-big | g-not]`, `carry.gives: z-tag.A | d-tag.O | v-hold | ${IF} | z-←tag.A | d-←tag.O | v-carry`];
const facts = [...HERE, fact("z-tag.A | g-box", door), fact("z-tag.A | g-bell", bell)];
const goal = [wanted(OPEN, [door])];
const outdone = (found: Searched): string[] => found.outdone.map(({ step, by }) => `${doerName(step)} by ${by.map(doerName).sort().join(", ")}`);

describe("the choice between ways that work", () => {
  it("takes the tool that takes less, though it needs more calls", async () => {
    const found = await find([...opener("open"), ...opens("push", DOOR, HOLDS_ONE), ...CARRY], facts, goal);
    assert.deepEqual([plansOf(found), outdone(found)], [["carry(me, bell), push(me, door)"], ["open by push"]]);
  });

  it("takes the next one where the most specific can't be used", async () => {
    const lines = [...opener("open"), ...opens("push", DOOR), ...opens("burn", DOOR, HOLDS_ONE), ...CARRY];
    assert.deepEqual(plansOf(await find(lines, facts, goal)), ["carry(me, bell), burn(me, door)"]);
    // First one call is all that a plan may take, and then nobody can pick the bell up.
    const short = await find(lines, facts, goal, { limit: 1 });
    assert.deepEqual([plansOf(short), outdone(short)], [["push(me, door)"], ["open by burn, push"]]);
    assert.deepEqual(plansOf(await find(lines, [...facts, fact(BIG, bell)], goal)), ["push(me, door)"]);
    assert.deepEqual(plansOf(await find(lines, facts, goal, { banned: ({ tool }) => (tool.name === "burn" ? "never" : undefined) })), ["push(me, door)"]);
  });

  it("goes by which kind is inside which", async () => {
    const { entries } = readPack("taxonomy", tables);
    const penguin = [...HERE, fact("z-tag.A | g-penguin", bell)];
    const lines = [...opens("push", "z-←tag.O | g-animal"), ...opens("open", "z-←tag.O | g-bird"), ...opens("burn", "z-←tag.O | g-dog")];
    const found = await find(lines, penguin, [wanted(OPEN, [bell])], { kinds: entries });
    assert.deepEqual([plansOf(found), outdone(found)], [["open(me, bell)"], ["push by open"]]);
  });

  it("then takes the fewest calls, and gives each way that is still level", async () => {
    // Each of the two asks something that the other doesn't, so neither takes less.
    const awake = "z-←tag.A | [g-sleep | g-not]";
    const lines = [...opens("push", awake), ...opens("open", HOLDS_ONE), ...CARRY];
    const found = await find(lines, facts, goal);
    assert.deepEqual([plansOf(found), outdone(found)], [["push(me, door)"], []]);
    const level = await find(lines, [...facts, fact(HOLDS, me, bell)], goal);
    assert.deepEqual([plansOf(level), outdone(level)], [["open(me, door)", "push(me, door)"], []]);
    const same = await find([...opens("push", DOOR), ...opens("open", DOOR)], facts, goal);
    assert.deepEqual([plansOf(same), outdone(same)], [["open(me, door)", "push(me, door)"], []]);
  });

  it("sees through a rule that one tool asks for more than another", async () => {
    // Whoever holds the bell is awake, so `open` takes nothing that `push` doesn't.
    const awake = "z-←tag.A | [g-sleep | g-not]";
    const lines = [...opens("push", awake), ...opens("open", HOLDS_ONE), ...CARRY, `held.rule-awake: z-tag.A | [g-sleep | g-not] | ${IF} | z-←tag.A | d-bell | v-hold`];
    assert.deepEqual(plansOf(await find(lines, facts, goal)), ["carry(me, bell), open(me, door)"]);
  });

  it("gives both ways where each has the more specific tool for one thing, and no way has both", async () => {
    // The bell opens one thing, and is gone.
    const once = (name: string, thing: string): string[] => [...opens(name, thing, "z-←tag.A | g-big"), `${name}.gives-spent: z-tag.A | [g-big | g-not] | ${IF} | z-←tag.A | d-tag.O | v-open`];
    const lines = [...opener("open"), ...once("push", DOOR), ...once("burn", "z-←tag.O | g-table")];
    const found = await find(lines, [...facts, fact("z-tag.A | g-table", table), fact(BIG, me)], [...goal, wanted(OPEN, [table])]);
    assert.deepEqual(plansOf(found), ["open(me, door), burn(me, table)", "push(me, door), open(me, table)"]);
  });

  it("leaves a tool to a more specific one also where the shortest way left needs neither", async () => {
    // Ben sleeps once I give him something, for which the box has to be open, or once I tell him something, for which I hold the table.
    const wakes = (name: string, need: string): string[] => [`${name}.call: th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-${name}`, `${name}.needs: z-tag.A | d-tag.O | v-${name} | ${ONLY} | ${need}`, `${name}.gives: z-tag.O | g-sleep | ${IF} | z-tag.A | d-←tag.O | v-${name}`];
    const lines = [...opener("open"), ...opens("burn", DOOR, HOLDS_ONE, "z-←tag.A | g-red"), ...CARRY, "write.call: th-NOTIONAL-rehearse | z-tag.A | v-write", `write.gives: z-tag.A | g-red | ${IF} | z-←tag.A | v-write`, ...wakes("give", "z-box | g-openness"), ...wakes("tell", "z-←tag.A | d-table | v-hold")];
    const start = [...facts.filter((f) => f.of[0] !== table), fact("z-tag.A | g-table", table)];
    const rest = [wanted(ASLEEP, [ben])];
    const found = await find(lines, start, rest);
    assert.deepEqual([plansOf(found), outdone(found)], [["carry(me, table), tell(me, ben)"], ["open by burn"]]);
    const never = await find(lines, [...start, fact(BIG, bell)], rest);
    assert.deepEqual([plansOf(never), outdone(never)], [["carry(me, table), tell(me, ben)", "open(me, door), give(me, ben)"], []]);
  });
});
