import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { CLOSED } from "../closed-roots.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { plan } from "./evaluate.js";
import type { Host, Referent } from "./host.js";
import { emptyLog, readQuestion } from "./log.js";
import { throughAntecedent } from "./match.js";
import { createSession, run, type TurnResult } from "./run.js";
import { MAX_FIRINGS, standingOrders } from "./standing-orders.js";
import type { Term } from "./types.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const PEOPLE = new Set([CLOSED.swan, CLOSED.lion, CLOSED.hibiscus]);

// vowurol walk, vehohel sit, varal pay; zazozon Azozon, zalazun Sam; herulal rain.
const IF_SITS = ab("yol vowurol hual thohem blarl zazozon vehohel."); // Walk whenever Azozon sits.
const WHILE_SITS = ab("yol vowurol herom blarl zazozon vehohel."); // Walk when Azozon sits (once).
const ALWAYS = ab("yol vowurol hual."); // Walk, always.
const RAIN = ab("yol vowurol herulal hal."); // Walk only when it rains.
const BUT_RAIN = ab("yol vowurol herulal hual."); // Walk always, except when it rains.
const NEXT = ab("zalazun varal."); // Sam pays: a turn that changes nothing the orders ask about.

/**
 * A toy host: names refer to the house cast; every verb's handler records its call (`refuse`: which calls it refuses,
 * 1-based). Held state answers the triggers: a claim with a verb (*Azozon sits*) holds when `world.sits`, a claim with
 * only an occasion (*it rains*) when `world.rain`. `window`: the host's re-parse window.
 */
function toy(refuse: number[] = [], window?: number) {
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
    ...(window !== undefined ? { window } : {}),
  };
  const session = createSession(host, tables);
  const say = (text: string): Promise<TurnResult> => run(text, session);
  return { world, calls, session, say };
}

const fired = (r: TurnResult): number => r.firings.length;

describe("standing orders: given (bounded-evaluator.md#standing-orders)", () => {
  it("ok and logged, not run when given, even when its trigger holds", async () => {
    const given = [IF_SITS, WHILE_SITS, ALWAYS, RAIN, BUT_RAIN];
    const got = [];
    for (const text of given) {
      const t = toy();
      t.world.sits = t.world.rain = true;
      const r = await t.say(text);
      got.push([text, r.outcome, r.beyond.map((p) => p.name), t.calls.length, fired(r), r.steps.length, t.session.log.entries.length, standingOrders(t.session).length]);
    }
    assert.deepEqual(
      got,
      given.map((text) => [text, "ok", [], 0, 0, 0, 1, 1]),
    );
  });

  it("no section gives it a command reading, so it stays beyond and names the restrictor", async () => {
    // The last two are an *always* with a bound: no trigger ends an order at its bound.
    const texts = [ab("yol vowurol huam."), ab("yol vowurol herulal huam."), ab("yol vowurol herulal hozulal hael."), ab("yol vowurol haxual blozulul."), ab("yol vowurol huxual blarl zalazun vozuyel.")];
    const got = [];
    for (const text of texts) {
      const t = toy();
      const r = await t.say(text);
      got.push([text, r.outcome, r.beyond.map((p) => p.name), t.calls.length]);
    }
    assert.deepEqual(
      got,
      texts.map((text) => [text, "beyond", ["occasion:lexReading:restrictor"], 0]),
    );
  });
});

describe("standing orders: fired when the trigger comes true (bounded-evaluator.md#standing-orders)", () => {
  it(ab("an if hinge under hual: fires when the condition comes true, not again while it stays true, again after it goes false and true", "hual"), async () => {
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

  it(ab("a bare hual runs after each turn", "hual"), async () => {
    const t = toy();
    await t.say(ALWAYS);
    const seen: number[] = [];
    for (let i = 0; i < 3; i++) seen.push(fired(await t.say(NEXT)));
    assert.deepEqual(seen, [1, 1, 1]);
    assert.equal(t.calls.length, 3);
  });

  it(ab("hual with an exception: runs after each turn but those when the exception holds", "hual"), async () => {
    const t = toy();
    await t.say(BUT_RAIN);
    const seen: number[] = [];
    for (const rain of [false, true, false]) {
      t.world.rain = rain;
      seen.push(fired(await t.say(NEXT)));
    }
    assert.deepEqual(seen, [1, 0, 1]);
  });

  it(ab("a time hinge (herom) fires once, and is then spent (open decision 2 (a))", "herom"), async () => {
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
    const r = await t.say(ab("yul vowurol."));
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
    const r = await t.say(ab("yol huvum vowurol."));
    assert.equal(r.outcome, "ok", r.beyond.map((p) => p.name).join(", "));
    assert.deepEqual([fired(r), r.steps.length, t.calls.length], [0, 0, 1]);
    assert.equal(t.session.log.entries.length, before + 1);
    assert.equal(fired(await t.say(NEXT)), 0);
  });
});

describe("standing orders: past the log's window (window 1)", () => {
  it("an order whose turn has left the window still fires when its trigger comes true", async () => {
    const t = toy([], 1);
    await t.say(IF_SITS);
    assert.equal(fired(await t.say(NEXT)), 0);
    assert.equal(fired(await t.say(NEXT)), 0);
    assert.deepEqual(t.session.log.entries[0]!.readings, []);
    t.world.sits = true;
    const r = await t.say(NEXT);
    assert.deepEqual(r.firings.map((f) => [f.trigger, f.outcome]), [["hinge", "ok"]]);
    assert.deepEqual(t.calls.map((c) => c.prohibition), [false]);
    assert.equal(standingOrders(t.session).length, 1);
  });

  it("withdrawn by a later prohibition while the order's turn is in the window, or after it has left: it fires no more", async () => {
    for (const turns of [
      [ab("yul vowurol."), NEXT, NEXT],
      [NEXT, ab("yul vowurol."), NEXT],
    ]) {
      const t = toy([], 1);
      await t.say(IF_SITS);
      const outcomes = [];
      for (const text of turns) outcomes.push((await t.say(text)).outcome);
      t.world.sits = true;
      const last = fired(await t.say(NEXT));
      assert.deepEqual(
        [outcomes, last, t.calls.map((c) => c.prohibition), standingOrders(t.session)],
        [["ok", "ok", "ok"], 0, [true], []],
        turns[0],
      );
    }
  });

  // A turn found beyond before it is logged gives no order; one found beyond once logged (a step's handler gone when it
  // runs: here varal's, pay, is there when the turn is read and gone when its step runs) keeps the turn in the log.
  it("an order given on a turn that is beyond once logged (window 0) is kept, and fires when its trigger comes true", async () => {
    const t = toy([], 0);
    const handle = t.session.host.handler!;
    let asked = 0;
    t.session.host.handler = (root) => (root === "ara" && ++asked > 1 ? undefined : handle(root));
    const given = await t.say(ab(`${IF_SITS} yol varal.`));
    assert.equal(given.outcome, "beyond");
    assert.deepEqual(given.beyond.map((p) => [p.kind, p.name]), [["handler", "ara"]]);
    assert.equal(t.session.log.entries.length, 1);
    assert.equal(fired(await t.say(NEXT)), 0);
    t.world.sits = true;
    const r = await t.say(NEXT);
    assert.deepEqual(r.firings.map((f) => [f.trigger, f.outcome]), [["hinge", "ok"]]);
    assert.deepEqual(t.calls.map((c) => c.prohibition), [false]);
    assert.equal(standingOrders(t.session).length, 1);
  });
});

describe("standing orders: plan", () => {
  it("plan shows the body that a firing runs, with no condition node and no holds call", async () => {
    const texts = [IF_SITS, WHILE_SITS, ALWAYS, RAIN];
    const got: unknown[] = [];
    for (const text of texts) {
      let holds = 0;
      const t = toy();
      const session = createSession({ ...t.session.host, holds: () => (holds++, []) }, tables);
      const read = readQuestion(emptyLog(), text, tables);
      const node = await plan(read[0]!, session, { turn: read });
      got.push([text, node.kind, t.calls.length, holds]);
    }
    assert.deepEqual(
      got,
      texts.map((text) => [text, "step", 0, 0]),
    );
  });
});

// owuro walk, ehohe sit (chair), ara pay (money), ohe open (door): the handler roots.
const SIT_IF_PAYS = ab("yol vehohel hual thohem blarl zalazun varal."); // Sit whenever Alazun pays.
const OPEN_IF_SITS = ab("yol vohel dubogal hual thohem blarl zazozon vehohel."); // Open the box whenever Azozon sits.
const OPEN_IF_PAYS = ab("yol vohel dubogal hual thohem blarl zalazun varal."); // Open the box whenever Alazun pays.
const QUIET = ab("zazozon vowurol."); // Azozon walks: a turn that asks or says nothing the orders ask about.

const BOX = "uboga"; // dubogal, the box

type Facts = { sits: boolean; pays: boolean; box: number };

/**
 * A toy host for cascades: *X sits* holds when `sits`, *X pays* when `pays`; people refer to themselves, *the box* to
 * the newest box, `box<n>`, and nothing else refers. Each handler records its call (the root, and the box it opened) and then runs
 * `on[root]`, which may change the facts.
 */
function cascade(on: Record<string, (f: Facts) => void>) {
  const facts: Facts = { sits: false, pays: false, box: 0 };
  const calls: string[] = [];
  const host: Host = {
    refer: (term: Term): Referent<string> => {
      const end = throughAntecedent(term);
      if (end.kind !== "thing") return { kind: "none" };
      if (PEOPLE.has(end.root)) return { kind: "one", entity: end.root };
      return end.root === BOX ? { kind: "one", entity: `box${facts.box}` } : { kind: "none" };
    },
    handler: (root) => (action) => {
      calls.push(action.roles.object ? `${root} ${action.roles.object}` : root);
      on[root]?.(facts);
      return { ok: true, effects: [] };
    },
    told: () => [],
    holds: (claim) => {
      const root = claim.verb?.kind === "thing" ? claim.verb.root : "";
      return [{ holds: root === "ehohe" ? facts.sits : root === "ara" ? facts.pays : false, source: "world" }];
    },
  };
  const session = createSession(host, tables);
  return { facts, calls, session, say: (text: string): Promise<TurnResult> => run(text, session) };
}

/** Opening a box makes the next one, and while `until` allows, turns sitting into paying and paying into sitting. */
const toggleOpen = (until: number) => (f: Facts) => {
  if (f.box < until) [f.sits, f.pays] = [!f.sits, !f.pays];
  f.box++;
};

const stops = (r: TurnResult): string[] => r.firings.flatMap((f) => f.replies.filter((x) => x.shape === "standingLoop" || x.shape === "firingCap").map((x) => x.shape));

describe("standing orders: cascades (bounded-evaluator.md#standing-orders, decision 6)", () => {
  it("two orders that chain: the first's step makes the second's trigger true, and it fires in the same turn", async () => {
    const t = cascade({ owuro: (f) => void (f.pays = true) });
    await t.say(IF_SITS);
    await t.say(SIT_IF_PAYS);
    t.facts.sits = true;
    const r = await t.say(QUIET);
    const keys = standingOrders(t.session).map((o) => o.key);
    assert.deepEqual(r.firings.map((f) => f.key), keys);
    assert.deepEqual(t.calls, ["owuro", "ehohe"]);
    assert.deepEqual(stops(r), []);
  });

  it("a toggle pair is stopped as a loop before the repeat runs, naming both orders; the steps before the stop stay done", async () => {
    const t = cascade({
      owuro: (f) => void ([f.sits, f.pays] = [false, true]),
      ehohe: (f) => void ([f.sits, f.pays] = [true, false]),
    });
    await t.say(IF_SITS);
    await t.say(SIT_IF_PAYS);
    t.facts.sits = true;
    const r = await t.say(QUIET);
    const keys = standingOrders(t.session).map((o) => o.key);
    assert.equal(r.outcome, "ok");
    assert.deepEqual(r.firings.map((f) => [f.key, f.outcome, f.steps.length]), keys.map((k) => [k, "ok", 1]));
    assert.deepEqual(t.calls, ["owuro", "ehohe"]);
    const loop = r.firings.at(-1)!.replies.at(-1)!;
    assert.deepEqual([loop.shape, loop.because], ["standingLoop", keys]);
    assert.deepEqual(stops(r), ["standingLoop"]);
  });

  it(`an order that makes a new referent each firing is stopped by the cap, MAX_FIRINGS (${MAX_FIRINGS})`, async () => {
    const t = cascade({ ohe: toggleOpen(Infinity) });
    await t.say(OPEN_IF_SITS);
    await t.say(OPEN_IF_PAYS);
    t.facts.sits = true;
    const r = await t.say(QUIET);
    assert.equal(r.firings.length, MAX_FIRINGS);
    assert.equal(t.calls.length, MAX_FIRINGS);
    assert.deepEqual(stops(r), ["firingCap"]);
    assert.equal(r.firings.at(-1)!.replies.at(-1)!.shape, "firingCap");
  });

  it("one order firing for three referents in a turn is not a loop", async () => {
    const t = cascade({ ohe: toggleOpen(4) });
    await t.say(OPEN_IF_SITS);
    await t.say(OPEN_IF_PAYS);
    t.facts.sits = true;
    const r = await t.say(QUIET);
    const [first] = standingOrders(t.session);
    const opened = r.firings.filter((f) => f.key === first!.key).map((f) => f.steps[0]!.roles.object);
    assert.deepEqual(opened, ["box0", "box2", "box4"]);
    assert.equal(r.firings.length, 5);
    assert.deepEqual(stops(r), []);
  });
});
