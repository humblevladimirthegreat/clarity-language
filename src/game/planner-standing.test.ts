/**
 * Plans under standing instructions in the wizard's world (docs/meta/plan-planner.md#standing): held to a walk over every
 * sequence of calls that keeps the instruction by a count of its own, and run in the game. The planner's answers are in
 * src/plan/planner.test.ts, and its search over descriptions of its own in src/plan/heeding.test.ts.
 */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import type { Value } from "../generic-ui/values.js";
import { buildLog, type Log } from "../interpret/log.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { methodRecords } from "../knowledge/methods.js";
import { STORE_SPEAKER } from "../knowledge/pack.js";
import { readPack } from "../knowledge/read-pack.js";
import { methodsFor } from "../plan/methods.js";
import { makePlan, type PlannerAsking } from "../plan/planner.js";
import { search, type Searched } from "../plan/search.js";
import { standingIn, withThings } from "../plan/standing.js";
import { rulesOf } from "../plan/trial-copy.js";
import type { Engine } from "./engine.js";
import { PLAYER, SANDBOX, type ThingSpec } from "./scene.js";
import { thingOf } from "./test-copy.js";
import { firstOf, goalOf, manifest, worldOf, WORLDS } from "./test-goals.js";
import { gameOf, hosted, LEAVE, ranIn } from "./test-planned.js";
import { E, holds, rules, tables, walk, type Act, type Keeping } from "./test-walk.js";
import type { World } from "./types.js";
import { ab } from "../ageben-marks.js";

before(warmSolver);

/** The people of a small world, by the names that the instructions here use. */
const NAMED: Record<string, Value> = { ezuyo: thingOf(PLAYER), alazu: thingOf("guard"), ana: thingOf("book") };
const { things } = WORLDS["a shut door between two people"]!;
const SMALL = things.filter((t) => t.id !== "teacher");
const MOST = 4;
const tells = (who: string) => ({ name, fill }: Act): boolean => name === "tell" && fill[E] === who;
const isGiving = ({ name }: Act): boolean => name === "give";

/** Each time that something comes true asks for one act after it, which itself asks for nothing. */
const after = (comesTrue: (one: Act, before: World, now: World) => boolean, act: (one: Act) => boolean): Keeping => ({
  next: (owed, one, was, now) => (owed && act(one) ? owed - 1 : owed + Number(comesTrue(one, was, now))),
  isClear: (owed) => owed === 0,
});
/** Each such time takes one act before it. */
const first = (comesTrue: (one: Act) => boolean, act: (one: Act) => boolean): Keeping => ({
  next: (done, one) => (act(one) ? done + 1 : !comesTrue(one) ? done : done ? done - 1 : undefined),
  isClear: () => true,
});
const guardHolds = (world: World): boolean => goalOf("guard holds bell").every((g) => holds(world, g));

/** The same instruction as a sentence and as the walk keeps it, and the fewest calls to each goal under it. */
const HELD: Record<string, { text: string; keeps: Keeping; goals: Record<string, number | "none"> }> = {
  "after an act": {
    text: ab("hwuvol zezuyon vezuyol balazun thohem blarl zezuyon dar vewal."),
    keeps: after(isGiving, tells("guard")),
    goals: { "player holds bell": 1, "guard holds bell": 3, "door open, guard holds bell": 4, "guard holds bell, player in study": "none" },
  },
  "before an act": {
    text: ab("hwuvol zezuyon vezuyol balazun habam blarl zezuyon dar vewal."),
    keeps: first(isGiving, tells("guard")),
    goals: { "player holds bell": 1, "guard holds bell": 3 },
  },
  "after what an act brings about": {
    text: ab("hwuvol zezuyon vehohel thohem blarl zalazun dar vohurol."),
    keeps: after((_, was, now) => !guardHolds(was) && guardHolds(now), ({ name }) => name === "sit"),
    goals: { "guard holds bell": 3, "player sits": 1 },
  },
  "never after an act": {
    text: ab("hwuvul zezuyon dar vohel halam blarl zezuyon dar velobal."),
    keeps: { next: (carried, { name }) => (name === "open" && carried ? undefined : carried || Number(name === "carry")), isClear: () => true },
    goals: { "bell in study": 3, "door open, player holds bell": 2, "door open, guard holds bell": 3 },
  },
};

/** The search for a goal in a world under one instruction. */
async function searchUnder(text: string, world: World, goal: string, limit?: number): Promise<Searched> {
  const { instructions } = standingIn(buildLog([{ speaker: "policy", at: 0, text }], tables));
  const bound = await Promise.all(instructions.map((i) => withThings(i, ({ term }) => Promise.resolve(term.kind === "thing" ? NAMED[term.root] : undefined))));
  const held = bound.map((b) => (assert.ok("deed" in b), b));
  assert.equal(held.length, 1);
  return search({ copy: firstOf(world), goal: goalOf(goal).map(({ kind, of, so }) => ({ says: kind.says, of: of.map(thingOf), so })), tools: manifest.functions, rules: { ...rules, instructions: held }, doer: () => thingOf(PLAYER), asking: { tables }, ...(limit === undefined ? {} : { limit }) });
}

describe("a plan under a standing instruction, held to a walk that keeps it", () => {
  for (const [name, { text, keeps, goals }] of Object.entries(HELD))
    it(`is there where the walk finds one, and is none longer: ${name}`, async () => {
      const world = worldOf(SMALL);
      const { least } = walk(world, Object.keys(goals).map(goalOf), MOST, undefined, keeps);
      const found: Record<string, unknown> = {};
      for (const [i, goal] of Object.keys(goals).entries()) {
        const one = await searchUnder(text, world, goal, MOST);
        found[goal] = { walked: least[i] ?? "none", planned: one.kind === "plans" ? one.plans[0]!.length : "none" };
      }
      assert.deepEqual(found, Object.fromEntries(Object.entries(goals).map(([goal, n]) => [goal, { walked: n, planned: n }])));
    });
});

describe("a plan under a standing instruction, over many things of the sandbox", () => {
  const all = worldOf(SANDBOX.things);

  it("tries few states where the act that is asked for is one that the goal takes too, and each of many things would do", async () => {
    const found = await searchUnder(ab("hwuvol zezuyon dar velobal thohem blarl zezuyon var."), all, "guard holds magnifier");
    assert.ok(found.kind === "plans", found.kind);
    assert.deepEqual(found.plans.map((plan) => plan.map((s) => s.tool.name)), [["carry", "give", "carry", "carry"]]);
    assert.ok(found.states < 30, `${found.states} states`);
  });

  it("takes a step that is there only to set the instruction off, where the goal's own act then does for it and nothing else would", async () => {
    const found = await searchUnder(ab("hwuvol zezuyon dar velobal thohem blarl zezuyon var."), worldOf(SANDBOX.things.filter((t) => ["guard", "table", "magnifier", "bell"].includes(t.id))), "guard holds magnifier");
    assert.ok(found.kind === "plans", found.kind);
    assert.deepEqual(found.plans.map((plan) => plan.map((s) => s.tool.name)), [["find", "carry", "give", "carry"]]);
  });

  it("tries few states where no way is short enough, since the act takes many steps", async () => {
    const some = worldOf(SANDBOX.things.filter((t) => ["guard", "teacher", "door", "table", "magnifier", "bell", "book"].includes(t.id)));
    const found = await searchUnder(ab("hwuvol danal varuyol thohem blarl zezuyon dar vewal."), some, "guard holds magnifier");
    assert.ok(found.kind === "held", found.kind);
    assert.deepEqual([found.by.map((h) => h.step.tool.name), found.within], [["give"], 8]);
    assert.ok(found.states < 60, `${found.states} states`);
  });
});

const { log } = readPack("wizard", tables);
const told = rulesOf([manifest], tables, readPack("taxonomy", tables).entries);
/** The pack's facts without `out`, and what else is said. */
function store(more = "", out?: string): NonNullable<PlannerAsking["store"]> {
  const own = more ? buildLog([{ speaker: STORE_SPEAKER, at: log.entries.length, text: more }], tables, { window: 0, text: "more" }).entries : [];
  const entries = [...log.entries.filter((e) => e.text !== out), ...own];
  return { log: { ...log, entries, readings: entries.flatMap((e) => e.readings) } satisfies Log, application: manifest.application, closed: true };
}
const but = (id: string, change: Partial<ThingSpec>): Engine => gameOf(SANDBOX.things.map((t) => (t.id === id ? { ...t, ...change } : t)));

const TELL = ab("hwuvol vezuyol balazun");
/** The acts of a run in each world, in order; one that the tool refused has its words. */
type Case = { goal: string; reached: string; policy: string; store: ReturnType<typeof store>; tools: string[]; worlds: [in_: () => Engine, acts: string[]][] };
const RUNS: Record<string, Case> = {
  "after its step": { goal: ab("zalazun dumewel vohurol."), reached: "guard holds magnifier", policy: ab(`${TELL} thohem blarl zezuyon dar vewal.`), store: store(), tools: ["carry", "give", "tell"], worlds: [[() => gameOf(), ["take", "give", "talk"]]] },
  "before its step": { goal: ab("zalazun dumewel vohurol."), reached: "guard holds magnifier", policy: ab(`${TELL} habam blarl zezuyon dar velobal.`), store: store(), tools: ["carry", "give", "tell"], worlds: [[() => gameOf(), ["talk", "take", "give"]]] },
  "after either way where it can't be told which was taken": {
    goal: ab("zalazun dumewel vohurol."),
    reached: "guard holds magnifier",
    policy: ab(`${TELL} thohem blarl zezuyon dar velobal.`),
    store: store(ab("zalazun dumewel vohurol thebam.")),
    tools: ["carry", "give", "tell"],
    // Once he holds it, nothing tells any more which way was taken, and to talk to him does no harm.
    worlds: [[() => but("magnifier", { place: { heldBy: "guard" } }), ["talk"]], [() => gameOf(), ["take", "give", "talk"]]],
  },
  "in the one of two ways that asks for it": {
    goal: ab("zuwen al blurahal."),
    reached: "player in study",
    policy: ab(`${TELL} thohem blarl zezuyon dar vohel.`),
    store: store(ab("zohel gowobam thomam."), ab("zohel gowobam gul.")),
    tools: ["open", "go", "tell"],
    worlds: [[() => but("door", { state: ["open"] }), ["open: A door is already open.", "go"]], [() => gameOf(), ["open", "talk", "go"]]],
  },
};

describe("a plan under a standing instruction, run in the game", () => {
  for (const [name, { goal, reached, policy, tools, worlds, ...from }] of Object.entries(RUNS))
    it(`does what is asked for ${name}`, async () => {
      const records = methodRecords(readPack("methods", tables).entries, tables);
      const functions = manifest.functions.filter((f) => f.query || tools.includes(f.name));
      const session = hosted(gameOf(), [policy], []);
      const was = JSON.stringify([records, session.host.policy]);
      const planned = await makePlan({ goal, session, agent: ab("ezuyon"), functions, rules: told, methods: methodsFor(records, { tools: functions, tables }), store: from.store, when: { now: Date.UTC(2026, 11, 26, 17), zone: "UTC" } });
      assert.equal(JSON.stringify([records, session.host.policy]), was, "the methods and the policy stay as they were");
      assert.ok(planned.kind === "searched" && planned.way, JSON.stringify(planned));
      for (const [start, acts] of worlds) {
        const engine = start();
        const { end, lines } = await ranIn(engine, planned.way.plan.text, told, { policy: [...LEAVE, policy] });
        const done = lines.flatMap((l, i) => {
          const answer = lines[i + 1];
          return l.kind !== "call" || l.query || answer?.kind !== "answer" ? [] : [answer.ok ? l.call.tool : `${l.call.tool}: ${answer.text?.split("\n")[0]}`];
        });
        assert.deepEqual([end, done, goalOf(reached).every((g) => holds(engine.world, g))], ["done", acts, true], planned.way.plan.text);
      }
    });
});
