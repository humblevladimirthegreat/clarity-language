/** The plan's machine as XState walks it (docs/meta/plan-executor.md#driver), beside a walk of its own data. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { statesIn, type PlanMachine } from "./machine.js";
import { everyWay, machine, plans, walk, type Choose, type Walk } from "./test-walk.js";
import { startPlan, type Way } from "./xstate.js";

/** The same walk as {@link walk}, each position given by XState and the first state that waits taken. */
function walkByXState(m: PlanMachine, choose: Choose, size: number): Walk {
  const known = statesIn(m.states);
  const calls: string[] = [];
  let now = startPlan(m);
  while (!now.end) {
    const at = now.waiting[0]!;
    const { state, sets } = known.get(at)!;
    const name = sets.reduceRight((named, set) => (named.startsWith(`${set}/e`) ? `${set}/e${now.memberAt(set)}${named.slice(set.length + 2)}` : named), at);
    if (state.meta?.kind === "each") {
      const way = state.on ? choose(name, ["members", "refused"]) : "members";
      now = now.next(way === "refused" ? { way, at } : { way: "members", at, size: state.meta.members?.length ?? size });
      continue;
    }
    if (state.meta?.kind === "call") calls.push(name);
    const ways = Object.keys({ ...state.on, ...state.after }).map((event) => event.slice(0, event.indexOf(":")));
    now = now.next({ way: choose(name, ways) as Way, at });
  }
  return { end: now.end, undone: [...now.undone], calls };
}

describe("the machine in XState", () => {
  for (const name of plans.keys()) {
    it(`${name}: loads, and goes every way as its own data does`, async () => {
      const m = machine(name);
      for (const size of JSON.stringify(m).includes('"moreMembers"') ? [0, 1, 2] : [1]) {
        const own = await everyWay((choose) => walk(m, choose, size));
        assert.deepEqual(await everyWay((choose) => walkByXState(m, choose, size)), own);
      }
    });
  }

  it("steps in either order wait side by side, in text order", () => {
    const start = startPlan(machine("either"));
    assert.deepEqual(start.waiting, ["p:0.0/m0", "p:0.0/m1"]);
    assert.deepEqual(start.next({ way: "done", at: "p:0.0/m1" }).waiting, ["p:0.0/m0"]);
  });

  it("an event that nothing waits for is an error", () => {
    const start = startPlan(machine("chain"));
    assert.throws(() => start.next({ way: "done", at: "p:1.0" }), /nothing waits for done:p:1\.0/);
    assert.throws(() => start.next({ way: "yes", at: "p:0.0" }), /nothing waits for yes:p:0\.0/);
  });
});
