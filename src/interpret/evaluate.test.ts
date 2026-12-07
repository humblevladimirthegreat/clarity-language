import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { CLOSED } from "../closed-roots.js";
import { loadDefaultTables } from "../parse/index.js";
import { plan, type PlanNode } from "./evaluate.js";
import type { Host, Referent } from "./host.js";
import { emptyLog, readQuestion } from "./log.js";
import { throughAntecedent } from "./match.js";
import { createSession, run } from "./run.js";
import type { Term } from "./types.js";

const tables = loadDefaultTables();
const PEOPLE = new Set([CLOSED.swan, CLOSED.lion, CLOSED.hibiscus]);

// vowurol walk, vehohel sit, varal pay; zalazun Sam (named). *Walk, if Sam sits.*
const IF_SITS = "yol vowurol thohem blarl zalazun vehohel.";
const SAM_SITS = "zalazun vehohel.";

type Toy = { host: Host; calls: string[]; holds: number; verdicts: number; told: number };

/** A toy host: names refer to the house cast; every verb's handler records its call, and `refuse` says which calls it refuses (1-based). */
function toy(overrides: Partial<Host> = {}, refuse: number[] = []): Toy {
  const t: Toy = { host: {} as Host, calls: [], holds: 0, verdicts: 0, told: 0 };
  const refer = (term: Term): Referent<string> => {
    const end = throughAntecedent(term);
    return end.kind === "thing" && PEOPLE.has(end.root) ? { kind: "one", entity: end.root } : { kind: "none" };
  };
  t.host = {
    refer,
    handler: (root) => () => {
      t.calls.push(root);
      return refuse.includes(t.calls.length) ? { ok: false, reason: "no" } : { ok: true, effects: [{ kind: "did", data: root }] };
    },
    told: () => (t.told++, []),
    ...overrides,
  };
  return t;
}

const turns = async (t: Toy, ...texts: string[]) => {
  const session = createSession(t.host, tables);
  const out = [];
  for (const text of texts) out.push(await run(text, session));
  return out[out.length - 1]!;
};

describe("evaluate: a condition (causation.md#if)", () => {
  it("yes: the condition holds in the log, and the act runs", async () => {
    const t = toy();
    const r = await turns(t, SAM_SITS, IF_SITS);
    assert.equal(r.outcome, "ok", r.beyond.map((p) => p.name).join(", "));
    assert.equal(t.calls.length, 1);
    assert.deepEqual(r.steps.map((s) => [s.path, s.outcome]), [["if", "ok"]]);
  });

  it("no: held state says it does not hold; ok, nothing done, no reply", async () => {
    const t = toy({ holds: () => [{ holds: false, source: "chair" }] });
    const r = await turns(t, IF_SITS);
    assert.equal(r.outcome, "ok");
    assert.equal(t.calls.length, 0);
    assert.deepEqual(r.replies, []);
  });

  it("can't say: ok, nothing done, a can't-say reply", async () => {
    const t = toy();
    const r = await turns(t, IF_SITS);
    assert.equal(r.outcome, "ok");
    assert.equal(t.calls.length, 0);
    assert.deepEqual(r.replies.map((x) => x.shape), ["cannotSay"]);
  });

  it("a host verdict that answers later (a promise) is awaited", async () => {
    const t = toy({ verdict: async () => ({ kind: "yes", because: [] }) });
    const r = await turns(t, IF_SITS);
    assert.equal(r.outcome, "ok");
    assert.equal(t.calls.length, 1);
  });

  it("a condition given as the next sentence is asked, not told", async () => {
    const t = toy({ verdict: async () => ({ kind: "yes", because: [] }) });
    const r = await turns(t, "yol vowurol thohem blarl. zalazun vehohel.");
    assert.equal(r.outcome, "ok", r.beyond.map((p) => p.name).join(", "));
    assert.equal(t.told, 0);
    assert.equal(t.calls.length, 1);
  });

  it("a conditional prohibition stays beyond (bounded-evaluator: non-goals)", async () => {
    const t = toy();
    const r = await turns(t, "yul vowurol thohem blarl zalazun vehohel.");
    assert.equal(r.outcome, "beyond");
    assert.ok(r.beyond.some((p) => p.kind === "frame" && p.frame?.family === "hinge"));
    assert.equal(t.calls.length, 0);
  });

  it("a time hinge (`herom blarl …`) is beyond, its detail named, until standing orders run it", async () => {
    const t = toy();
    const r = await turns(t, "yol vowurol herom blarl zazozon vehohel.");
    assert.equal(r.outcome, "beyond");
    assert.deepEqual(r.beyond.map((p) => [p.kind, p.name]), [["detail", "time:overlay:clause_hinge:*:while"]]);
    assert.equal(t.calls.length, 0);
  });
});

describe("evaluate: clause joins (clause-sequence.md)", () => {
  it("xan: three in text order; the refused middle one stops the rest, and its step says so", async () => {
    const t = toy({}, [2]);
    const r = await turns(t, "yol vowurol xan vehohel xan varal.");
    assert.equal(r.outcome, "refused");
    assert.equal(t.calls.length, 2);
    assert.deepEqual(r.steps.map((s) => s.outcome), ["ok", "refused"]);
    assert.deepEqual(r.effects.map((e) => e.kind), ["did"]);
    assert.deepEqual(r.replies.map((x) => x.shape), ["stepRefused"]);
  });

  it("xen: a refused first member runs the backup", async () => {
    const t = toy({}, [1]);
    const r = await turns(t, "yol vowurol xen vehohel.");
    assert.equal(r.outcome, "ok");
    assert.deepEqual(r.steps.map((s) => [s.path, s.outcome]), [["m0", "refused"], ["m1", "ok"]]);
  });

  it("xen: a first member whose condition can't be told runs the backup", async () => {
    const t = toy({ verdict: () => ({ kind: "unknown", because: [] }) });
    const r = await turns(t, "yol vowurol thohem blarl xen varal. zalazun vehohel.");
    assert.equal(r.outcome, "ok", r.beyond.map((p) => p.name).join(", "));
    assert.equal(t.calls.length, 1);
    assert.deepEqual(r.steps.map((s) => s.path), ["m1"]);
  });

  it("xen does not catch beyond: a hosted-noun condition is found before anything runs", async () => {
    const t = toy();
    const r = await turns(t, "yol vowurol thohem blerulal xen vehohel.");
    assert.equal(r.outcome, "beyond");
    assert.ok(r.beyond.some((p) => p.kind === "frame" && p.frame?.family === "hinge"));
    assert.equal(t.calls.length, 0);
  });

  it("a prohibition with a clause join stays beyond", async () => {
    const t = toy();
    const r = await turns(t, "yul vowurol xan vehohel.");
    assert.equal(r.outcome, "beyond");
    assert.ok(r.beyond.some((p) => p.kind === "clauses"));
  });
});

describe("plan: the dry run calls only refer", () => {
  const kinds = (n: PlanNode<string>): unknown => (n.kind === "step" ? n.verb !== "" : n.kind === "condition" ? ["if", kinds(n.yes), n.no] : [n.join, n.members.map(kinds)]);
  const CASES: [string, unknown][] = [
    [IF_SITS, ["if", true, null]],
    ["yol vowurol xan vehohel xan varal.", ["xan", [true, true, true]]],
    ["yol vowurol xen vehohel.", ["xen", [true, true]]],
    ["yol vowurol thohem blarl xen varal. zalazun vehohel.", ["xen", [["if", true, null], true]]],
  ];
  for (const [text, tree] of CASES) {
    it(`${text}: the tree, with no handler, holds or verdict call`, () => {
      const t = toy({ holds: () => (t.holds++, []), verdict: () => (t.verdicts++, { kind: "yes", because: [] }) });
      const session = createSession(t.host, tables);
      const read = readQuestion(emptyLog(), text, tables);
      const node = plan(read[0]!, session, { turn: read });
      assert.deepEqual(kinds(node), tree);
      assert.deepEqual([t.calls.length, t.holds, t.verdicts], [0, 0, 0]);
    });
  }

  it("a step's roles are what refer gives", () => {
    const t = toy();
    const read = readQuestion(emptyLog(), "yol zalazun vehohel.", tables);
    const node = plan(read[0]!, createSession(t.host, tables));
    assert.equal(node.kind, "step");
    assert.deepEqual(node.kind === "step" && node.roles.z, { kind: "one", entity: CLOSED.lion });
  });
});
