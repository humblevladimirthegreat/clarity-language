import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { CLOSED } from "../closed-roots.js";
import { loadDefaultTables } from "../parse/index.js";
import { plan } from "./evaluate.js";
import type { Host, Referent } from "./host.js";
import { emptyLog, readQuestion } from "./log.js";
import { throughAntecedent } from "./match.js";
import { createSession, run, type TurnResult } from "./run.js";
import { standingOrders } from "./standing-orders.js";
import type { Term } from "./types.js";

const tables = loadDefaultTables();
const PEOPLE = new Set([CLOSED.swan, CLOSED.lion, CLOSED.hibiscus]);

// vowurol walk, vehohel sit, varal pay; zazozon Azozon, zalazun Sam; herulal rain.
const IF_SITS = "yol vowurol hual thohem blarl zazozon vehohel."; // Walk whenever Azozon sits.
const WHILE_SITS = "yol vowurol herom blarl zazozon vehohel."; // Walk when Azozon sits (once).
const ALWAYS = "yol vowurol hual."; // Walk, always.
const RAIN = "yol vowurol herulal hal."; // Walk only when it rains.
const BUT_RAIN = "yol vowurol herulal hual."; // Walk always, except when it rains.
const NEXT = "zalazun varal."; // Sam pays: a turn that changes nothing the orders ask about.

/**
 * A toy host: names refer to the house cast; every verb's handler records its call (`refuse`: which calls it refuses,
 * 1-based). Held state answers the triggers: a claim with a verb (*Azozon sits*) holds when `world.sits`, a claim with
 * only an occasion (*it rains*) when `world.rain`.
 */
function toy(refuse: number[] = []) {
  const world = { sits: false, rain: false };
  const calls: { root: string; prohibition: boolean }[] = [];
  const refer = (term: Term): Referent<string> => {
    const end = throughAntecedent(term);
    return end.kind === "thing" && PEOPLE.has(end.root) ? { kind: "one", entity: end.root } : { kind: "none" };
  };
  const host: Host = {
    refer,
    handler: (root) => (action) => {
      calls.push({ root, prohibition: action.prohibition });
      return refuse.includes(calls.length) ? { ok: false, reason: "no" } : { ok: true, effects: [{ kind: "did", data: root }] };
    },
    told: () => [],
    holds: (claim) => [{ holds: claim.verb ? world.sits : world.rain, source: "world" }],
  };
  const session = createSession(host, tables);
  const say = (text: string): Promise<TurnResult> => run(text, session);
  return { world, calls, session, say };
}

const fired = (r: TurnResult): number => r.firings.length;

describe("standing orders: given (bounded-evaluator.md#standing-orders)", () => {
  for (const text of [IF_SITS, WHILE_SITS, ALWAYS, RAIN, BUT_RAIN]) {
    it(`${text}: ok and logged, not run when given, even when its trigger holds`, async () => {
      const t = toy();
      t.world.sits = t.world.rain = true;
      const r = await t.say(text);
      assert.equal(r.outcome, "ok", r.beyond.map((p) => p.name).join(", "));
      assert.deepEqual([t.calls.length, fired(r), r.steps.length], [0, 0, 0]);
      assert.equal(t.session.log.entries.length, 1);
      assert.equal(standingOrders(t.session).length, 1);
    });
  }

  for (const text of ["yol vowurol huam.", "yol vowurol herulal huam.", "yol vowurol herulal hozulal hael."]) {
    it(`${text}: no section gives it a command reading, so it stays beyond and names the restrictor`, async () => {
      const t = toy();
      const r = await t.say(text);
      assert.equal(r.outcome, "beyond");
      assert.deepEqual(r.beyond.map((p) => p.name), ["occasion:lexReading:restrictor"]);
      assert.equal(t.calls.length, 0);
    });
  }
});

describe("standing orders: fired when the trigger comes true (bounded-evaluator.md#standing-orders)", () => {
  it("an if hinge under hual: fires when the condition comes true, not again while it stays true, again after it goes false and true", async () => {
    const t = toy();
    await t.say(IF_SITS);
    const seen: number[] = [];
    for (const sits of [false, true, true, false, true]) {
      t.world.sits = sits;
      seen.push(fired(await t.say(NEXT)));
    }
    assert.deepEqual(seen, [0, 1, 0, 0, 1]);
    assert.equal(t.calls.length, 2);
  });

  it("a firing lists the order and its steps apart from the turn's own", async () => {
    const t = toy();
    const given = await t.say(IF_SITS);
    t.world.sits = true;
    const r = await t.say(NEXT);
    assert.deepEqual(r.steps, []);
    const [f] = r.firings;
    assert.equal(f!.order, t.session.log.readings[0]);
    assert.equal(f!.order.id, given.readings[0]!.reading.id);
    assert.deepEqual([f!.trigger, f!.outcome, f!.steps.length, f!.steps[0]!.outcome], ["hinge", "ok", 1, "ok"]);
    assert.deepEqual(f!.effects.map((e) => e.kind), ["did"]);
  });

  it("listed occasions: fires each time an occasion comes", async () => {
    const t = toy();
    await t.say(RAIN);
    const seen: number[] = [];
    for (const rain of [false, true, true, false, true]) {
      t.world.rain = rain;
      seen.push(fired(await t.say(NEXT)));
    }
    assert.deepEqual(seen, [0, 1, 0, 0, 1]);
  });

  it("a bare hual runs after each turn", async () => {
    const t = toy();
    await t.say(ALWAYS);
    const seen: number[] = [];
    for (let i = 0; i < 3; i++) seen.push(fired(await t.say(NEXT)));
    assert.deepEqual(seen, [1, 1, 1]);
    assert.equal(t.calls.length, 3);
  });

  it("hual with an exception: runs after each turn but those when the exception holds", async () => {
    const t = toy();
    await t.say(BUT_RAIN);
    const seen: number[] = [];
    for (const rain of [false, true, false]) {
      t.world.rain = rain;
      seen.push(fired(await t.say(NEXT)));
    }
    assert.deepEqual(seen, [1, 0, 1]);
  });

  it("a time hinge (herom) fires once, and is then spent (open decision 2 (a))", async () => {
    const t = toy();
    await t.say(WHILE_SITS);
    const seen: number[] = [];
    for (const sits of [false, true, false, true]) {
      t.world.sits = sits;
      seen.push(fired(await t.say(NEXT)));
    }
    assert.deepEqual(seen, [0, 1, 0, 0]);
    assert.equal(t.session.standing?.spent.size, 1);
    assert.deepEqual(standingOrders(t.session), []);
  });

  it("an order whose step is refused: the firing is refused with the handler's reason; the order stays in force", async () => {
    const t = toy([1]);
    await t.say(ALWAYS);
    const r = await t.say(NEXT);
    assert.equal(r.outcome, "ok");
    const [f] = r.firings;
    assert.deepEqual([f!.outcome, f!.refused, f!.steps[0]!.outcome], ["refused", "no", "refused"]);
    const again = await t.say(NEXT);
    assert.deepEqual(again.firings.map((x) => x.outcome), ["ok"]);
  });
});

describe("standing orders: withdrawn (in-force.ts)", () => {
  it("by a later prohibition of the same act: the prohibition runs, and the order fires no more", async () => {
    const t = toy();
    await t.say(ALWAYS);
    assert.equal(fired(await t.say(NEXT)), 1);
    const r = await t.say("yul vowurol.");
    assert.equal(r.outcome, "ok");
    assert.deepEqual(fired(r), 0);
    assert.deepEqual(t.calls.map((c) => c.prohibition), [false, true]);
    assert.equal(fired(await t.say(NEXT)), 0);
    assert.deepEqual(standingOrders(t.session), []);
  });

  it("by the order said again under no longer: ok, logged, nothing run, and the order fires no more", async () => {
    const t = toy();
    await t.say(ALWAYS);
    assert.equal(fired(await t.say(NEXT)), 1);
    const before = t.session.log.entries.length;
    const r = await t.say("yol huvum vowurol.");
    assert.equal(r.outcome, "ok", r.beyond.map((p) => p.name).join(", "));
    assert.deepEqual([fired(r), r.steps.length, t.calls.length], [0, 0, 1]);
    assert.equal(t.session.log.entries.length, before + 1);
    assert.equal(fired(await t.say(NEXT)), 0);
  });
});

describe("standing orders: plan", () => {
  for (const text of [IF_SITS, WHILE_SITS, ALWAYS, RAIN]) {
    it(`${text}: plan shows the body that a firing runs, with no condition node and no holds call`, () => {
      let holds = 0;
      const t = toy();
      const session = createSession({ ...t.session.host, holds: () => (holds++, []) }, tables);
      const read = readQuestion(emptyLog(), text, tables);
      const node = plan(read[0]!, session, { turn: read });
      assert.equal(node.kind, "step");
      assert.deepEqual([t.calls.length, holds], [0, 0]);
    });
  }
});
