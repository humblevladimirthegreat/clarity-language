/**
 * Methods in the search (docs/meta/plan-planner.md#methods): a method's steps in the place of the task, its order, its
 * backups and its steps not to take, and which way is the most specific. On small descriptions; the methods of the pack
 * are held to the wizard's world by src/game/planner-methods.test.ts.
 */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { warmSolver } from "../interpret/solve-warm.js";
import { readPack } from "../knowledge/read-pack.js";
import { stepText, type Searched } from "./search.js";
import { doerName } from "./specific.js";
import { bell, ben, BIG, door, fact, find, HANDS, HERE, HOLDS, IF, me, namesOf, ONE_HOLDER, ONLY, OPEN, opener, plansOf, table, tables, thing, wanted } from "./test-tools.js";

before(warmSolver);

const SEES = "z-tag.A | d-tag.O | v-see";
/** Finding a thing shows it, and only what is seen is picked up. */
const FINDS = ["find.call: th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-find", `find.gives: ${SEES} | ${IF} | z-←tag.A | d-←tag.O | v-find`, `carry.needs-sight: z-tag.A | d-tag.O | v-carry | ${ONLY} | z-←tag.A | d-←tag.O | v-see`];
const TOOLS = [...HANDS, ONE_HOLDER, ...FINDS];
/** `gloss` as a method of the task `name`. */
const how = (name: string, result: string, steps: string): string => `${name}.how: ${result} | th-CAUSE | [th-if | bl-that-clause] | ${steps.includes(" x-") ? `[${steps}]` : steps}`;
const E_HOLDS = "z-tag.E | d-tag.O | v-hold";
const [FIND, CARRY, GIVE] = ["z-tag.A | d-←tag.O | v-find", "z-←tag.A | d-←tag.O | v-carry", "z-←tag.A | d-←tag.O | v-give | b-←tag.E"];
const THEN = " | x-and-then | ";
const BRING = how("bring", E_HOLDS, [FIND, CARRY, GIVE].join(THEN));
const followed = (found: Searched): string[][] => (found.kind === "plans" ? found.followed.map((f) => f.map(({ track }) => track.method.entry.label)) : []);
const left = (found: Searched): string[] => found.leftOut.map((l) => `${l.method.label}: ${"why" in l ? l.why : l.ended.need.label}`);
const goal = [wanted(HOLDS, [ben, bell])];

describe("a method in the search", () => {
  it("puts its steps in the place of the task", async () => {
    const found = await find([...TOOLS, BRING], HERE, goal);
    assert.deepEqual([plansOf(found), followed(found)], [["find(me, bell), carry(me, bell), give(me, bell, ben)"], [["bring.how"]]]);
  });

  it("leaves the task to fewer calls of the tools, since what a method sees to itself is nothing that it asks for", async () => {
    const found = await find([...TOOLS, BRING], [...HERE, fact(SEES, me, bell)], goal);
    assert.deepEqual([plansOf(found), followed(found), found.outdone], [["carry(me, bell), give(me, bell, ben)"], [[]], []]);
  });

  it("takes no tool for a step whose verb is only made from the tool's", async () => {
    const see = "see.call: th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-see";
    const found = await find([...TOOLS, see, how("learn", "z-tag.A | d-tag.O | v-knowledge", "z-←tag.A | d-←tag.O | v-read")], HERE, [wanted("z-tag.A | d-tag.O | v-knowledge", [me, bell])]);
    assert.equal(found.kind, "none");
    assert.match(left(found).join(), /^learn\.how: no tool does its step 1/);
  });

  it("gets the calls that make a need of a step hold", async () => {
    const found = await find([...TOOLS, how("bring", E_HOLDS, ["z-tag.A | d-←tag.O | v-carry", GIVE].join(THEN))], HERE, goal);
    assert.deepEqual([plansOf(found), followed(found)], [["find(me, bell), carry(me, bell), give(me, bell, ben)"], [["bring.how"]]]);
  });

  it("goes through a method inside it, and what it says comes about counts though no tool says so", async () => {
    const inner = ["send.call: th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-post-box | b-tag.E", how("send", E_HOLDS, [FIND, CARRY, GIVE].join(THEN))];
    const outer = how("inform", "z-tag.E | d-tag.O | v-knowledge", "z-tag.A | d-←tag.O | v-post-box | b-←tag.E | x-and-then | z-←tag.A | d-←tag.E | v-find");
    const found = await find([...TOOLS, ...inner, outer], HERE, [wanted("z-tag.A | d-tag.O | v-knowledge", [ben, bell])]);
    assert.deepEqual([plansOf(found), followed(found)], [["find(me, bell), carry(me, bell), give(me, bell, ben), find(me, ben)"], [["inform.how"]]]);
  });

  it("is used twice in a plan for two things, and two methods may share a thing", async () => {
    const box = thing("box");
    const twice = await find([...TOOLS, BRING], HERE, [...goal, wanted(HOLDS, [ben, box])]);
    assert.ok(twice.kind === "plans");
    assert.deepEqual([twice.plans[0]!.length, followed(twice)], [6, [["bring.how", "bring.how"]]]);
    const shown = how("show", "z-tag.A | d-tag.O | v-knowledge", "z-←tag.A | d-←tag.O | v-find");
    const both = await find([...TOOLS, how("bring", E_HOLDS, ["z-tag.A | d-←tag.O | v-carry", GIVE].join(THEN)), shown], HERE, [...goal, wanted("z-tag.A | d-tag.O | v-knowledge", [me, bell])]);
    assert.deepEqual([plansOf(both), followed(both).map((f) => f.sort())], [["find(me, bell), carry(me, bell), give(me, bell, ben)"], [["bring.how", "show.how"]]]);
  });

  it("keeps its backup, which has to do as well as the call it stands in for", async () => {
    const sends = ["send.call: th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-post-box | b-tag.E", `send.gives: ${E_HOLDS} | ${IF} | z-tag.A | d-←tag.O | v-post-box | b-←tag.E`];
    const method = how("bring", E_HOLDS, `z-tag.A | d-←tag.O | v-carry | x-and-then | SCOPE[${GIVE} | x-or-else | z-←tag.A | d-←tag.O | v-post-box | b-←tag.E]`);
    const needs = `send.needs: z-tag.A | d-tag.O | v-post-box | b-tag.E | ${ONLY} | z-←tag.A | d-←tag.O | v-hold`;
    const seen = [...HERE, fact(SEES, me, bell)];
    const found = await find([...TOOLS, ...sends, needs, method], seen, goal);
    assert.ok(found.kind === "plans");
    const at = found.followed.findIndex((f) => f.length);
    assert.deepEqual([found.plans[at]!.map(stepText), found.followed[at]!.map(({ track }) => track.steps.map((s) => s.backups.map(stepText)))], [["carry(me, bell)", "give(me, bell, ben)"], [[[], ["send(me, bell, ben)"]]]]);
    // Nobody can open the bell, so this backup is none.
    const open = `send.needs-open: z-tag.A | d-tag.O | v-post-box | b-tag.E | ${ONLY} | z-←tag.O | g-openness`;
    const none = await find([...TOOLS, ...sends, needs, open, method], seen, goal);
    assert.deepEqual([plansOf(none), followed(none), left(none)], [["carry(me, bell), give(me, bell, ben)"], [[]], ["bring.how: send.needs-open"]]);
  });

  it("keeps a step not to take out of the plan", async () => {
    const method = how("inform", "z-tag.E | d-tag.O | v-knowledge", `z-tag.A | d-←tag.O | v-carry | x-and-then-not | ${GIVE}`);
    const seen = [...HERE, fact(SEES, me, bell)];
    const knows = wanted("z-tag.A | d-tag.O | v-knowledge", [ben, bell]);
    const found = await find([...TOOLS, method], seen, [knows]);
    assert.ok(found.kind === "plans", left(found).join());
    assert.deepEqual([plansOf(found), found.followed[0]![0]!.track.nots.map((n) => stepText(n.step))], [["carry(me, bell)"], ["give(me, bell, ben)"]]);
    assert.equal((await find([...TOOLS, method], seen, [knows, ...goal])).kind, "none");
  });

  it("is left out with the reason where no plan is found", async () => {
    const lines = [...TOOLS, how("bring", E_HOLDS, ["z-tag.A | d-←tag.O | v-carry", GIVE].join(THEN)), how("relay", E_HOLDS, "z-tag.U | d-←tag.O | v-give | b-←tag.E"), how("send", E_HOLDS, "z-tag.A | d-←tag.O | v-post-box | b-←tag.E")];
    const found = await find(lines, [...HERE, fact(BIG, bell)], goal);
    assert.equal(found.kind, "none");
    assert.deepEqual(namesOf(found.kind === "none" ? found.unmet : []), ["carry.needs-size"]);
    const [relay, send, bring] = left(found);
    assert.match(relay!, /^relay\.how: somebody else does its step 1/);
    assert.match(send!, /^send\.how: no tool does its step 1, «.+»$/);
    assert.equal(bring, "bring.how: carry.needs-size");
  });
});

describe("the choice between methods, and between methods and tools", () => {
  const kinds = readPack("taxonomy", tables).entries;
  const BOX = "g-box";
  const facts = [...HERE, fact("z-tag.A | g-box", door)];
  const outdone = (found: Searched): string[] => found.outdone.map(({ step, by }) => `${doerName(step)} by ${by.map(doerName).join(", ")}`);
  const things = how("push", OPEN, "z-tag.A | d-←tag.O | v-find | x-and-then | z-←tag.A | d-←tag.O | v-see");
  const boxes = how("shove", `[z-box | z-tag.O] | g-openness`, "z-tag.A | d-←tag.O | v-find | x-and-then | z-←tag.A | d-←tag.O | v-see | x-and-then | z-←tag.A | d-←tag.O | v-monkey");
  const more = ["see.call: th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-see", "copy.call: th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-monkey", ...FINDS.slice(0, 2)];

  it("takes a method for boxes before one for things, and the one for things elsewhere", async () => {
    const found = await find([...more, things, boxes], facts, [wanted(OPEN, [door])], { kinds });
    assert.deepEqual([plansOf(found), followed(found), outdone(found)], [["find(me, door), see(me, door), copy(me, door)"], [["shove.how"]], ["push.how by shove.how"]], BOX);
    const other = await find([...more, things, boxes], facts, [wanted(OPEN, [table])], { kinds });
    assert.deepEqual([plansOf(other), followed(other), outdone(other)], [["find(me, table), see(me, table)"], [["push.how"]], []]);
  });

  it("takes a tool that does in one call what a method does in three, unless the method takes less", async () => {
    const three = how("push", OPEN, "z-tag.A | d-←tag.O | v-find | x-and-then | z-←tag.A | d-←tag.O | v-see | x-and-then | z-←tag.A | d-←tag.O | v-monkey");
    const tool = await find([...more, ...opener("open"), three], facts, [wanted(OPEN, [door])], { kinds });
    assert.deepEqual([plansOf(tool), followed(tool), outdone(tool)], [["open(me, door)"], [[]], []]);
    const method = await find([...more, ...opener("open"), boxes], facts, [wanted(OPEN, [door])], { kinds });
    assert.deepEqual([plansOf(method), followed(method), outdone(method)], [["find(me, door), see(me, door), copy(me, door)"], [["shove.how"]], ["open by shove.how"]]);
  });
});
