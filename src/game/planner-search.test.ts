/**
 * The planner's search over the wizard's world, held to the game itself (docs/meta/plan-planner.md#world): in small worlds
 * a plain walk over every sequence of calls finds a plan exactly where the search does, and none shorter. In the sandbox,
 * how many tools each kind of result has looked at. The search over descriptions of its own is src/plan/search.test.ts's.
 */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import type { ActionTag } from "../interpret/actions.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { search, type Searched } from "../plan/search.js";
import { clausesOf, type TrialCopy } from "../plan/trial-copy.js";
import { PLAYER, SANDBOX } from "./scene.js";
import { thingOf } from "./test-copy.js";
import { firstOf, goalOf, here, manifest, worldOf, WORLDS } from "./test-goals.js";
import { rules, tables, walk, type Goal } from "./test-walk.js";

before(warmSolver);

const planned = (copy: TrialCopy, goal: readonly Goal[], limit?: number): Promise<Searched> =>
  search({ copy, goal: goal.map(({ kind, of, so }) => ({ says: kind.says, of: of.map(thingOf), so })), tools: manifest.functions, rules, doer: () => thingOf(PLAYER), asking: { tables }, ...(limit === undefined ? {} : { limit }) });

/** What each result of a tool is asked of in the sandbox, by its line; a result that another line states too is asked once. */
const RESULTS: Record<string, string> = {
  "find.gives-seen": "player cookie",
  "tell.gives": "guard player",
  "tell.gives-known": "player book",
  "give.gives": "guard magnifier",
  "open.gives": "box",
  "burn.gives": "wood",
  "sit.gives": "player",
  "write.gives": "bell",
  "peek.gives": "player table",
  "sleep.gives-asleep": "player",
  "sleep.gives-lying": "player",
  "pour.gives-out": "chair",
  "grow.gives": "bell",
  "make.gives": "e1",
  "make.gives-here": "player study",
  "unmake.gives": "bell",
};
/** The tools looked at for a goal in the room one is in: what it takes, and what it takes to see it. */
const FEW = 4;
/** Goals of the sandbox in the other room, where *go*, *walk* and *run* are three tools for one step, and the most tools looked at for each. */
const FAR: Record<string, number> = { "player in study": 4, "guard holds seedling": 7, "teacher holds bell": 8 };

describe("the planner's search in the wizard's world", () => {
  for (const [name, { things, most, made, goals }] of Object.entries(WORLDS))
    it(`finds a plan where a walk over every call does, and none shorter: ${name}`, async () => {
      const world = worldOf(things);
      const copy = firstOf(world, made);
      const all = Object.keys(goals).map(goalOf);
      const { least } = walk(world, all, most, made);
      const found = await Promise.all(all.map((goal) => planned(copy, goal, most)));
      const said = (way: number | undefined): number | "none" => way ?? "none";
      const lines = Object.keys(goals).map((goal, i) => {
        const one = found[i]!;
        assert.ok(one.kind === "plans" || one.kind === "none", `${goal}: ${one.kind}`);
        return [goal, { walked: said(least[i]), planned: said(one.kind === "plans" ? one.plans[0]!.length : undefined) }];
      });
      assert.deepEqual(Object.fromEntries(lines), Object.fromEntries(Object.entries(goals).map(([goal, n]) => [goal, { walked: n, planned: n }])));
    });

  it("looks at few tools for each kind of result that a tool states", async () => {
    const copy = firstOf(worldOf(SANDBOX.things.map((t) => (t.id === "chair" ? { ...t, state: ["burning"] } : t.id === "wood" ? { ...t, place: here } : t))), "magnify");
    const stated = new Map(manifest.functions.flatMap((f) => f.record.gives.map((g) => [clausesOf(g.result)!.map((c) => `${c.so} ${c.says.key}`).join(), g] as const)));
    assert.deepEqual(Object.keys(RESULTS).sort(), [...stated.values()].map((g) => g.entry.label).sort());
    const looked: Record<string, string[]> = {};
    for (const { entry, result } of stated.values()) {
      const of = RESULTS[entry.label]!.split(" ");
      const tags = [...new Set(clausesOf(result)!.flatMap((c) => c.of.map((slot) => (slot as { tag: ActionTag }).tag)))];
      const goal = clausesOf(result)!.map(({ says, of: slots, so }) => ({ says, of: slots.map((slot) => thingOf(of[tags.indexOf((slot as { tag: ActionTag }).tag)]!)), so }));
      const found = await search({ copy, goal, tools: manifest.functions, rules, doer: () => thingOf(PLAYER), asking: { tables } });
      looked[entry.label] = [...found.looked.keys()].map((t) => t.name);
    }
    assert.deepEqual(Object.entries(looked).filter(([, tools]) => tools.length > FEW), []);
    // The wizard never falls asleep, and is not sitting.
    assert.deepEqual(Object.keys(looked).filter((label) => !looked[label]!.length), ["sleep.gives-asleep", "sleep.gives-lying"]);
    for (const [goal, most] of Object.entries(FAR)) {
      const found = await planned(copy, goalOf(goal));
      assert.ok(found.kind === "plans" && found.looked.size <= most, `${goal}: ${[...found.looked.keys()].map((t) => t.name).join(", ")}`);
    }
  });

  it("has goals enough, some that nothing brings about, and some of four calls or more", () => {
    const all = Object.values(WORLDS).flatMap(({ goals }) => Object.values(goals));
    assert.ok(all.length >= 30 && all.includes("none") && all.some((n) => n !== "none" && n >= 4));
  });
});
