/**
 * Each plan that the planner finds in the small worlds runs in a new game through the executor, and the goal holds then
 * (docs/meta/plan-planner.md#world): by what the application's own queries say, or, where none can tell, by the game.
 */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { warmSolver } from "../interpret/solve-warm.js";
import { truthOf } from "../plan/trial-copy.js";
import { PLAYER, type ThingSpec } from "./scene.js";
import { thingOf } from "./test-copy.js";
import { firstOf, goalOf, here, worldOf, WORLDS } from "./test-goals.js";
import { gameOf, LEAVE, nounOf, planned, ranIn } from "./test-planned.js";
import { holds, lex, rules } from "./test-walk.js";

before(warmSolver);

/** What no query of the wizard's world can tell from where the player is after the run. */
const UNCHECKED = [
  ...["book burns", "door open", "guard holds bell", "guard sees cookie", "not bell exists", "not bell in hall", "not book hidden", "not box exists", "not cookie at box", "not cookie exists"],
  ...["not drink exists", "not player in hall", "not table exists", "not wood exists", "player sees book", "player sits", "teacher sees bell", "wood burns"],
];
/** What burns is ash by the next act. The game's clock does that, and no line of a description can say it. */
const BURNS_OUT = "wood burns, not wood exists";

describe("a plan that the planner finds", () => {
  const unchecked = new Set<string>();
  for (const [name, { things, made, goals }] of Object.entries(WORLDS))
    it(`runs in a new game, and the goal holds then: ${name}`, async () => {
      const at = await planned(things, () => rules);
      if (made !== undefined) Object.assign(at.asking, { copy: firstOf(worldOf(things), made), made: [{ thing: thingOf("e1"), noun: nounOf(lex.root(made)) }] });
      for (const [text, calls] of Object.entries(goals)) {
        if (calls === "none" || calls === 0) continue;
        const goal = goalOf(text);
        const wanted = goal.map(({ kind, of, so }) => ({ says: kind.says, of: of.map(thingOf), so }));
        const found = await at.find(wanted);
        assert.equal(found.kind, "plans", text);
        for (const plan of found.kind === "plans" ? found.plans : []) {
          const out = await at.write(plan, wanted);
          assert.ok(out.kind === "written", `${text}: ${JSON.stringify(out)}`);
          const engine = gameOf(things);
          const { end, told } = await ranIn(engine, out.text, rules);
          assert.equal(end, "done", `${text}: ${out.text}`);
          const after = await told();
          for (const [i, one] of goal.entries()) {
            const part = text.split(", ")[i]!;
            const said = truthOf(after, one.kind.says, one.of.map(thingOf));
            if (said === "unknown") unchecked.add(part);
            else assert.equal(said, one.so ? "yes" : "no", `${part}, after ${out.text}`);
            assert.equal(holds(engine.world, one), !(text === BURNS_OUT && i === 0), `${part}, after ${out.text}`);
          }
        }
      }
      assert.deepEqual(at.calls, [], "no tool is called while planning");
    });

  it("does to one of two like bells what was meant, found by who held it at the start", async () => {
    const door: ThingSpec = { id: "door", thing: "door", place: here, joins: ["hall", "study"], state: ["closed"] };
    const bells = (holder: string): ThingSpec[] => [...["guard", "teacher"].map((id): ThingSpec => ({ id, thing: id === "guard" ? "guard" : "teach", place: id === "guard" ? here : { room: "study" }, talks: true })), door, { id: "bell", thing: "bell", place: here }, { id: "bell2", thing: "bell", place: { heldBy: holder } }];
    // The plan's own steps take the last bell out of the hand that it was found in.
    for (const [holder, text] of [["guard", "not bell2 exists"], [PLAYER, "guard holds bell2"], [PLAYER, "teacher holds bell2"], [PLAYER, "guard holds bell2, player in study"]] as const) {
      const things = bells(holder);
      const at = await planned(things, () => rules);
      const goal = goalOf(text);
      const wanted = goal.map(({ kind, of, so }) => ({ says: kind.says, of: of.map(thingOf), so }));
      const found = await at.find(wanted);
      assert.ok(found.kind === "plans" && found.plans.length, text);
      for (const plan of found.plans) {
        const out = await at.write(plan, wanted);
        assert.ok(out.kind === "written" && out.asked, `${text}: ${JSON.stringify(out)}`);
        // In silence too, since a look that an approved plan asks for is approved with it. The person says yes to each step with what was found.
        for (const policy of [LEAVE, []]) {
          const engine = gameOf(things);
          const { end, lines } = await ranIn(engine, out.text, rules, { policy, replies: plan.map(() => "1") });
          assert.equal(end, "done", out.text);
          for (const line of lines) if (line.kind === "question") assert.match(`${line.asks} ${line.english}`, /^may May I use .+ «a bell» is could be checked/);
          for (const one of goal) assert.ok(holds(engine.world, one), `${text}, after ${out.text}`);
          assert.ok(holds(engine.world, goalOf("bell in hall")[0]!), "the other bell is left alone");
        }
      }
    }
  });

  it("is checked by the application itself, but for what no query can tell", () => {
    assert.deepEqual([...unchecked].sort(), UNCHECKED);
  });
});
