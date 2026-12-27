/**
 * A way to the goal as a plan's text (docs/meta/plan-planner.md#written), in the wizard's world: what it says, what its
 * things are called, and what the gate and the rehearsal say of it. The runs of such plans are in the planner's own test.
 */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { planned, type Planned } from "../game/test-planned.js";
import { SANDBOX, type ThingSpec } from "../game/scene.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { valueKey } from "../generic-ui/values.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import type { Wanted } from "./relevance.js";
import { rulesOf } from "./trial-copy.js";
import type { WrittenPlan } from "./write-plan.js";

before(warmSolver);

const tables = loadDefaultTables();
const HOLDS = "z-tag.A | d-tag.O | v-hold";
const of = (id: string, more: Partial<ThingSpec> = {}): ThingSpec => ({ ...SANDBOX.things.find((t) => t.id === id)!, ...more });
const HALL = { place: { room: "hall" } } as const;
const world = (things: readonly ThingSpec[], ...policy: string[]): Promise<Planned> => planned(things, (records) => rulesOf(records, tables), ...policy);
const written = async (at: Planned, goal: readonly Wanted[]): Promise<WrittenPlan[]> => {
  const found = await at.find(goal);
  assert.equal(found.kind, "plans", JSON.stringify(found.kind === "plans" ? "" : found.kind));
  const before = JSON.stringify(found.kind === "plans" && found.plans);
  const out = await Promise.all((found.kind === "plans" ? found.plans : []).map((plan) => at.write(plan, goal)));
  assert.deepEqual(at.calls, [], "no tool is called, and no query without leave");
  assert.equal(JSON.stringify(found.kind === "plans" && found.plans), before, "the host puts no name into the things of the plan");
  return out;
};
const textsOf = (plans: readonly WrittenPlan[]): string[] => plans.map((p) => (p.kind === "written" ? p.text : JSON.stringify(p))).sort();

describe("a plan as it is written", () => {
  it("names each thing, joins what has an order with and then, and reads back as the calls that were meant", async () => {
    const at = await world([of("guard", HALL), of("magnifier", HALL), of("bell", HALL)]);
    const [plan] = await written(at, [at.wanted(HOLDS, ["guard", "magnifier"])]);
    assert.ok(plan?.kind === "written");
    assert.equal(plan.text, "yol dumewel velobal. yol xan dumewel vewal balazun.");
    assert.deepEqual(plan.steps.map(({ row }) => row.ahead.kind === "call" && [row.ahead.name, row.ahead.args]), [
      ["carry", { what: "wizard:magnifier" }],
      ["give", { what: "wizard:magnifier", to: "wizard:guard" }],
    ]);
  });

  it("joins steps that need nothing of one another in either order", async () => {
    const at = await world([of("guard", HALL), of("magnifier", HALL), of("bell", HALL)]);
    assert.deepEqual(textsOf(await written(at, [at.wanted(HOLDS, ["player", "bell"]), at.wanted(HOLDS, ["guard", "magnifier"])])), ["yol dumewel velobal xan dumewel vewal balazun xam deboral velobal."]);
  });

  it("gives a tool that takes a word the word", async () => {
    const at = await world([of("guard", { ...HALL, knows: ["book"] }), of("book", { ...HALL, state: ["hidden"] })]);
    const plans = await written(at, [at.wanted("z-tag.A | d-tag.O | v-knowledge", ["player", "book"])]);
    assert.deepEqual(textsOf(plans), ["yol d<book> vezuyol balazun."]);
  });

  it("says which of two bells it means, and gives no plan where nothing tells them apart", async () => {
    const bells = (a: string[], b: string[]): ThingSpec[] => [of("bell", { ...HALL, props: a }), of("bell", { ...HALL, id: "bell2", props: b })];
    const goal = (at: Planned): Wanted[] => [at.wanted(HOLDS, ["player", "bell2"])];
    const colours = await world(bells(["red"], ["blue"]));
    assert.deepEqual(textsOf(await written(colours, goal(colours))), ["yol deboral gobulol velobal."]);
    const both = await world([...bells(["red"], ["red", "blue"]), of("bell", { ...HALL, id: "bell3", props: ["blue"] })]);
    assert.deepEqual(textsOf(await written(both, goal(both))).map((t) => t.split(" ").length), [5]);
    const same = await world(bells(["red"], ["red"]));
    const [alike] = await written(same, goal(same));
    assert.ok(alike?.kind === "alike");
    assert.deepEqual([valueKey(alike.thing), alike.others.map(valueKey)].flat().map((k) => k.split(":").at(-1)), ["bell2", "bell"]);
  });

  it("asks the gate about each step, goes round a ban, and names one that is in every way", async () => {
    const things = [of("guard", HALL), of("magnifier", HALL), of("door", { state: ["open"] })];
    const go = await world(things, "zezuyon vavobol hwuvul.");
    const there = await go.find([go.wanted("z-tag.A | [in | bl-tag.O]", ["player", "study"])]);
    assert.deepEqual(there.kind === "plans" && there.plans.map((p) => p.map((s) => s.tool.name).join()).sort(), ["run", "walk"]);
    const give = await world(things, "zezuyon dual vewal hwuvul.");
    const none = await give.find([give.wanted(HOLDS, ["guard", "magnifier"])]);
    assert.ok(none.kind === "banned");
    assert.deepEqual([...new Set(none.bans.map((b) => `${b.step.tool.name}: ${b.ban}`))], ["give: zezuyon dual vewal hwuvul."]);
    // A ban over one kind of thing holds for the thing itself.
    const kind = await world(things, "zezuyon dual gumewel vewal hwuvul.");
    assert.equal((await kind.find([kind.wanted(HOLDS, ["guard", "magnifier"])])).kind, "banned");
  });
});
