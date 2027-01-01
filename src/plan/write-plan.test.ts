/**
 * A way to the goal as a plan's text (docs/meta/plan-planner.md#written), in the wizard's world: what it says, what its
 * things are called, and what the gate and the rehearsal say of it. The runs of such plans are in the planner's own test.
 */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { LEAVE, planned, type Planned } from "../game/test-planned.js";
import { SANDBOX, type ThingSpec } from "../game/scene.js";
import { VOWEL } from "../grammar/jobs.generated.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { valueKey } from "../generic-ui/values.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import type { Ground, Wanted } from "./relevance.js";
import { rulesOf } from "./trial-copy.js";
import type { Part } from "./unknowns.js";
import { writeForked, type WrittenPlan } from "./write-plan.js";
import { ab } from "../ageben-marks.js";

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
    assert.equal(plan.text, ab("yol dumewel velobal. yol xan dumewel vewal balazun."));
    assert.deepEqual(plan.steps.map(({ row }) => row.ahead.kind === "call" && [row.ahead.name, row.ahead.args]), [
      ["carry", { what: "wizard:magnifier" }],
      ["give", { what: "wizard:magnifier", to: "wizard:guard" }],
    ]);
  });

  it("joins steps that need nothing of one another in either order", async () => {
    const at = await world([of("guard", HALL), of("magnifier", HALL), of("bell", HALL)]);
    assert.deepEqual(textsOf(await written(at, [at.wanted(HOLDS, ["player", "bell"]), at.wanted(HOLDS, ["guard", "magnifier"])])), [ab("yol dumewel velobal xan dumewel vewal balazun xam deboral velobal.")]);
  });

  it("gives a tool that takes a word the word", async () => {
    const at = await world([of("guard", { ...HALL, knows: ["book"] }), of("book", { ...HALL, state: ["hidden"] })]);
    const plans = await written(at, [at.wanted("z-tag.A | d-tag.O | v-knowledge", ["player", "book"])]);
    assert.deepEqual(textsOf(plans), [ab("yol d<book> vezuyol balazun.")]);
  });

  it("says which of two bells it means, and gives no plan where nothing tells them apart", async () => {
    const bells = (a: string[], b: string[]): ThingSpec[] => [of("bell", { ...HALL, props: a }), of("bell", { ...HALL, id: "bell2", props: b })];
    const goal = (at: Planned): Wanted[] => [at.wanted(HOLDS, ["player", "bell2"])];
    const colours = await world(bells(["red"], ["blue"]));
    assert.deepEqual(textsOf(await written(colours, goal(colours))), [ab("yol deboral gobulol velobal.")]);
    const both = await world([...bells(["red"], ["red", "blue"]), of("bell", { ...HALL, id: "bell3", props: ["blue"] })]);
    assert.deepEqual(textsOf(await written(both, goal(both))).map((t) => t.split(" ").length), [5]);
    const same = await world(bells(["red"], ["red"]));
    const [alike] = await written(same, goal(same));
    assert.ok(alike?.kind === "alike");
    assert.deepEqual([valueKey(alike.thing), alike.others.map(valueKey)].flat().map((k) => k.split(":").at(-1)), ["bell2", "bell"]);
  });

  it("finds one of two like bells by who holds it, where that is all they hold and no rule bans the look", async () => {
    const GONE = "z-tag.A | v-exist";
    const things = [of("guard", HALL), of("bell", HALL), of("bell", { id: "bell2", place: { heldBy: "guard" } })];
    const burned = async (more: ThingSpec[], ...policy: string[]): Promise<WrittenPlan[]> => { const at = await world([...things, ...more], ...policy); return written(at, [at.wanted(GONE, ["bell2"], false)]); };
    const [found] = await burned([]);
    assert.ok(found?.kind === "written");
    assert.equal(found.text, ab("yel zalazun dar dwel vohurol. yol dwer verewul."));
    assert.deepEqual([found.asked?.finds, found.steps[0]!.row.ahead.kind], [found.steps[0]!.step.step.things[VOWEL.back], "later"]);
    const kinds = async (...from: Parameters<typeof burned>): Promise<string[]> => (await burned(...from)).map((p) => p.kind);
    assert.deepEqual(await kinds([], LEAVE.join(" ")), ["written"]);
    assert.deepEqual(await kinds([of("magnifier", { place: { heldBy: "guard" } })]), ["alike"], "the guard holds something else too");
    assert.deepEqual(await kinds([], LEAVE[0]!.replace(ab("hwuval."), ab("hwuvul."))), ["alike"]);
    const at = await world(things);
    assert.deepEqual((await written(at, [at.wanted(GONE, ["bell"], false)])).map((p) => p.kind), ["alike"], "nobody holds the other one");
  });

  it("asks the gate about each step, goes round a ban, and names one that is in every way", async () => {
    const things = [of("guard", HALL), of("magnifier", HALL), of("door", { state: ["open"] })];
    const go = await world(things, ab("zezuyon vavobol hwuvul."));
    const there = await go.find([go.wanted("z-tag.A | [in | bl-tag.O]", ["player", "study"])]);
    assert.deepEqual(there.kind === "plans" && there.plans.map((p) => p.map((s) => s.tool.name).join()).sort(), ["run", "walk"]);
    const give = await world(things, ab("zezuyon dual vewal hwuvul."));
    const none = await give.find([give.wanted(HOLDS, ["guard", "magnifier"])]);
    assert.ok(none.kind === "banned");
    assert.deepEqual([...new Set(none.bans.map((b) => `${b.step.tool.name}: ${b.ban}`))], [ab("give: zezuyon dual vewal hwuvul.", "zezuyon dual vewal hwuvul")]);
    // A ban over one kind of thing holds for the thing itself.
    const kind = await world(things, ab("zezuyon dual gumewel vewal hwuvul."));
    assert.equal((await kind.find([kind.wanted(HOLDS, ["guard", "magnifier"])])).kind, "banned");
  });
});

describe("a plan that deals with what isn't known, as it is written", () => {
  const OPEN = "z-tag.A | g-openness";
  /** The steps of the one plan for a goal. */
  const stepsTo = async (at: Planned, ...goal: Wanted[]): Promise<Ground[]> => {
    const found = await at.find(goal);
    assert.ok(found.kind === "plans");
    return found.plans[0]!;
  };
  const texts = async (at: Planned, ...plans: Part[][]): Promise<string[]> => textsOf(await Promise.all(plans.map((parts) => writeForked(parts, at.asking))));

  it("asks each condition again for each step, two of them joined by and", async () => {
    const at = await world([of("guard", HALL), of("magnifier", HALL), of("door", {})]);
    const steps = await stepsTo(at, at.wanted(HOLDS, ["guard", "magnifier"]));
    const free = at.wanted(HOLDS, ["guard", "magnifier"], false);
    assert.deepEqual(await texts(at, [{ kind: "steps", if: [free, at.wanted(OPEN, ["door"])], steps }]), [
      ab("yol dumewel velobal thohem blarl zalazun dumewel vohurol vul xam zohel gowobam. yol xan dumewel vewal balazun thohem blarl zalazun dumewel vohurol vul xam zohel gowobam."),
    ]);
  });

  it("puts a trial and its backup in one sentence, and what follows both in the next", async () => {
    const at = await world([of("guard", HALL), of("magnifier", HALL), of("bell", HALL)]);
    const [carry, give] = await stepsTo(at, at.wanted(HOLDS, ["guard", "magnifier"]));
    const [bell] = await stepsTo(at, at.wanted(HOLDS, ["player", "bell"]));
    const part = (steps: Ground[], backup: Ground[], after: Ground[] = []): Part[] => [{ kind: "steps", if: [], tried: { steps, backup }, steps: after }];
    assert.deepEqual(await texts(at, part([carry!, give!], [bell!]), part([bell!], [carry!, give!]), part([carry!], [bell!], [give!])), [
      ab("yol deboral velobal xen { dumewel velobal xan dumewel vewal balazun }."),
      ab("yol dumewel velobal xan dumewel vewal balazun xen deboral velobal."),
      ab("yol dumewel velobal xen deboral velobal. yol xan dumewel vewal balazun."),
    ]);
  });

  it("points a condition back to a thing that the first question finds", async () => {
    const at = await world([of("guard", HALL), of("bell", HALL), of("bell", { id: "bell2", place: { heldBy: "guard" } })]);
    const steps = await stepsTo(at, at.wanted("z-tag.A | v-exist", ["bell2"], false));
    assert.deepEqual(await texts(at, [{ kind: "steps", if: [at.wanted(HOLDS, ["guard", "bell2"])], steps }]), [ab("yel zalazun dar dwel vohurol. yol dwer verewul thohem blarl zalazun dwer vohurol.")]);
  });

  it("is not given where a condition is about a thing that nothing tells from another", async () => {
    const at = await world([of("magnifier", HALL), of("bell", { ...HALL, props: ["red"] }), of("bell", { ...HALL, id: "bell2", props: ["red"] })]);
    const steps = await stepsTo(at, at.wanted(HOLDS, ["player", "magnifier"]));
    const plan = await writeForked([{ kind: "steps", if: [at.wanted(HOLDS, ["player", "bell"], false)], steps }], at.asking);
    assert.deepEqual(plan.kind === "alike" && plan.others.map(valueKey), [valueKey(at.wanted(HOLDS, ["player", "bell2"]).of[1]!)]);
  });

  it("is not given where a condition comes back as one about another thing", async () => {
    const at = await world([of("guard", HALL), of("magnifier", HALL), of("bell", HALL), of("door", {})]);
    const steps = await stepsTo(at, at.wanted(HOLDS, ["player", "magnifier"]));
    const free = at.wanted(HOLDS, ["guard", "bell"], false);
    const [bell, door] = [free.of[1]!, at.wanted(OPEN, ["door"]).of[0]!].map((v) => at.asking.things.find((k) => valueKey(k.thing) === valueKey(v))!);
    // The bell goes by the door's noun, and nobody says that there is a door.
    const things = at.asking.things.flatMap((k) => (k === door ? [] : k === bell ? [{ ...k, noun: door!.noun! }] : [k]));
    const plan = await writeForked([{ kind: "steps", if: [free], steps }], { ...at.asking, things });
    assert.match(plan.kind === "misread" ? plan.why : plan.kind, /was meant, and it may be about .*wizard:door/);
  });
});
