/**
 * Methods in the wizard's world (docs/meta/plan-planner.md#world): each method of the pack that its tools can follow is
 * used by a goal here and runs in the game, and the others are listed with the reason. The plan's text says a method's
 * order, its backups and its steps not to take, and each thing of it right.
 */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { readActions } from "../interpret/actions.js";
import { readText } from "../interpret/read.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { methodRecords } from "../knowledge/methods.js";
import { readPack } from "../knowledge/read-pack.js";
import { spellGloss } from "../knowledge/spell.js";
import { methodsFor } from "../plan/methods.js";
import type { Wanted } from "../plan/relevance.js";
import { clausesOf, truthOf } from "../plan/trial-copy.js";
import type { WrittenPlan } from "../plan/write-plan.js";
import type { ThingSpec } from "./scene.js";
import { thingOf } from "./test-copy.js";
import { here, manifest, SAID } from "./test-goals.js";
import { gameOf, planned, ranIn } from "./test-planned.js";
import { rules, tables } from "./test-walk.js";
import { ab } from "../ageben-marks.js";

before(warmSolver);

const spelled = (gloss: string): string => {
  const line = spellGloss(gloss, tables);
  assert.ok("text" in line, gloss);
  return line.text;
};
type Records = Parameters<typeof methodsFor>[0];
const PACK: Records = methodRecords(readPack("methods", tables).entries, tables);
/** A method from the gloss of its result and of its steps. */
const how = (label: string, result: string, steps: string): Records => readActions(`@ ${label}\n${spelled(`${result} | th-CAUSE | [th-if | bl-that-clause] | [${steps}]`)}\n`, tables);
const wanted = (gloss: string, ...ids: string[]): Wanted => ({ says: clausesOf(readText(spelled(gloss), tables)[0]!)![0]!.says, of: ids.map(thingOf), so: true });

const guard: ThingSpec = { id: "guard", thing: "guard", name: "lion", place: here, talks: true, knows: ["book"] };
const teacher: ThingSpec = { id: "teacher", thing: "teach", name: "hibiscus", place: here, talks: true };
const magnifier: ThingSpec = { id: "magnifier", thing: "magnify", place: here };
const book: ThingSpec = { id: "book", thing: "book", place: here, state: ["hidden"] };
const bell: ThingSpec = { id: "bell", thing: "bell", place: here };
const door: ThingSpec = { id: "door", thing: "door", place: here, joins: ["hall", "study"], state: ["closed"] };
const SEEN = "z-tag.A | h-already | d-tag.O | v-see";
/** What no tool speaks of. */
const SMILES = "z-tag.E | v-smile";

type Written = Extract<WrittenPlan, { kind: "written" }>;
type Way = { plan: Written; follows: string[] };
/** The plans for a goal, each run in a new game, where the queries then deny nothing of the goal; `follows`: the methods of each, with the numbers of their steps in the text. */
async function plansFor(things: readonly ThingSpec[], goal: readonly Wanted[], records: Records, limit?: number): Promise<Way[]> {
  const at = await planned(things, () => rules);
  const found = await at.find(goal, { methods: methodsFor(records, { tools: at.asking.tools, tables }), ...(limit === undefined ? {} : { limit }) });
  assert.ok(found.kind === "plans", found.kind);
  const out: Way[] = [];
  for (const [i, way] of found.plans.entries()) {
    const plan = await at.write(way, goal, found.followed[i]);
    assert.ok(plan.kind === "written", plan.kind === "misread" ? plan.why : plan.kind);
    const { end, told } = await ranIn(gameOf(things), plan.text, rules);
    assert.equal(end, "done", plan.text);
    const after = await told();
    for (const { says, of } of goal) assert.notEqual(truthOf(after, says, of), "no", plan.text);
    out.push({ plan, follows: plan.followed.map(({ track, at: places }) => `${track.method.entry.label} ${places.map((p) => p + 1).join()}`).sort() });
  }
  return out;
}
const said = (ways: readonly Way[]): [string, string[]][] => ways.map(({ plan, follows }) => [plan.text, follows]);

describe("the methods of the pack, in the wizard's world", () => {
  const FINDABLE = [guard, teacher, magnifier, book];
  const GOALS: Record<string, Wanted[]> = { "bring.how": [wanted(SAID.holds, "teacher", "book")], "look-over.how": [wanted(SAID.holds, "teacher", "book"), wanted(SEEN, "player", "book")] };

  it("are each followed for a goal, or listed with the reason", async () => {
    const { fitted, unfit } = methodsFor(PACK, { tools: manifest.functions, tables });
    assert.deepEqual(unfit.map(({ entry, why }) => `${entry.label}: ${why.replace(/, «.*/, "")}`), [
      "unlock.how: no tool does its step 2",
      "get-file.how: no tool does its step 2",
      "safe-change.how: no tool does its step 1",
      "copy-out.how: no tool does its step 1",
      "tell-absent.how: no tool does its step 1",
      "grow.how: no tool does its step 1",
      "agree-day.how: its result says something that no fact can hold",
      "find-out.how: no tool does its step 1",
      "relay.how: somebody else does its step 2, and a plan has only what its own doer does",
      "hand-over.how: no tool does its step 3",
    ]);
    assert.deepEqual([...new Set(fitted.map((m) => m.entry.label))].sort(), Object.keys(GOALS));
    const ways = await Promise.all(Object.values(GOALS).map((goal) => plansFor(FINDABLE, goal, PACK)));
    Object.keys(GOALS).forEach((label, i) => assert.ok(ways[i]!.some(({ follows }) => follows.some((f) => f.startsWith(`${label} `))), label));
    // Its steps are in its own order, among the calls that make their needs hold. The last way peeks at the book, which no method has as a step.
    const talk = ab("yol d<book> vezuyol balazun xam dumewel velobal. yol xan danal vumewel.");
    assert.deepEqual(ways.map(said), [
      [[ab(`${talk} yol xan danal velobal. yol xan danal vewal bahelan.`), ["bring.how 3,4,5"]]],
      [
        [ab(`${talk} yol xan danal velobal xam danal vayebel. yol xan danal vewal bahelan.`), ["look-over.how 3,5,4,6"]],
        [ab(`${talk} yol xan danal velobal xan danal vewal bahelan xam danal vebumol.`), ["bring.how 3,4,5"]],
      ],
    ]);
  });

  it("may be one method twice, or two that share a thing, with more things than there are tags", async () => {
    const things: ThingSpec[] = [{ ...guard, knows: ["book", "bell"] }, teacher, magnifier, book, { ...bell, state: ["hidden"] }];
    const twice = await plansFor(things, [wanted(SAID.holds, "teacher", "book"), wanted(SAID.holds, "guard", "bell")], PACK, 9);
    assert.deepEqual(said(twice), [
      [ab("yol d<book> vezuyol balazun xam d<bell> vezuyol balazun xam dumewel velobal. yol xan deboral vumewel xam danal vumewel. yol xan deboral velobal xam danal velobal. yol xan deboral vewal balazun xam danal vewal bahelan."), ["bring.how 4,6,8", "bring.how 5,7,9"]],
    ]);
    const cheer = how("cheer.how", SMILES, "z-tag.A | v-tell | b-←tag.E | x-and-then | z-←tag.A | v-sit");
    const both = await plansFor(FINDABLE, [wanted(SAID.holds, "teacher", "book"), wanted(SMILES, "teacher")], [...PACK, ...cheer]);
    assert.deepEqual(said(both), [
      [ab("yol vezuyol bahelan xam d<book> vezuyol balazun xam dumewel velobal. yol xan danal vumewel xan danal velobal xan danal vewal bahelan xam vehohel."), ["bring.how 4,5,6", "cheer.how 1,7"]],
    ]);
  });

  it("have no plan where a thing of theirs can't be told from another", async () => {
    const things: ThingSpec[] = [{ ...guard, knows: ["bell"] }, teacher, magnifier, { ...bell, state: ["hidden"] }, { ...bell, id: "bell2", state: ["hidden"] }];
    const at = await planned(things, () => rules);
    const goal = [wanted(SAID.holds, "teacher", "bell")];
    const found = await at.find(goal, { methods: methodsFor(PACK, { tools: at.asking.tools, tables }) });
    assert.ok(found.kind === "plans" && found.followed[0]!.length === 1);
    const alike = await at.write(found.plans[0]!, goal, found.followed[0]);
    assert.ok(alike.kind === "alike");
    assert.deepEqual([alike.thing, ...alike.others].map((v) => v.type === "handle" && v.id), ["wizard:bell", "wizard:bell2"]);
  });
});

const go = (verb: string): string => `z-←tag.A | v-${verb} | [toward | bl-←tag.E]`;
it("says a method's backup and its step not to take, each in its place", async () => {
  const steps = `[z-←tag.A | d-tag.O | v-open | x-and-then | SCOPE[${go("go")} | x-or-else | ${go("walk")}]] | x-and-then-not | z-←tag.A | d-←tag.O | v-burn`;
  const ways = await plansFor([door], [wanted(SAID.in, "player", "study")], how("enter.how", "z-tag.A | [in | bl-tag.E] | v-exist", steps));
  assert.deepEqual(said(ways), [[ab("yol dohel vohel. yol xan vavobol oel blurahal xen vowurol oel blurahal xun dohel vavulul."), ["enter.how 1,2"]]]);
  assert.deepEqual(ways[0]!.plan.steps.map(({ step, at, row }) => [step.tool.name, at, row.ahead.kind]), [["open", 0, "call"], ["go", 1, "call"], ["walk", "backup", "call"], ["burn", "not", "keeps"]]);
});
