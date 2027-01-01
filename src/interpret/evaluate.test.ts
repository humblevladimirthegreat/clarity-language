import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { CLOSED } from "../closed-roots.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { plan, type PlanNode } from "./evaluate.js";
import type { Host, Referent } from "./host.js";
import { emptyLog, readQuestion } from "./log.js";
import { throughAntecedent } from "./match.js";
import { createSession, run } from "./run.js";
import type { Term } from "./types.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const PEOPLE = new Set([CLOSED.swan, CLOSED.lion, CLOSED.hibiscus]);

// vowurol walk, vehohel sit, varal pay; zalazun Sam (named). *Walk, if Sam sits.*
const IF_SITS = ab("yol vowurol thohem blarl zalazun vehohel.");
const SAM_SITS = ab("zalazun vehohel.");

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

  it("two conditions in one *if* are asked in turn, and the first *no* ends it", async () => {
    const BOTH = ab("yol vowurol thohem blarl zalazun vehohel xam zalazun vewuhol.");
    for (const [answers, ran] of [[["yes", "yes"], 1], [["yes", "no"], 0], [["no"], 0]] as const) {
      const left: string[] = [...answers];
      const t = toy({ verdict: async () => ({ kind: left.shift() as "yes" | "no", because: [] }) });
      const r = await turns(t, BOTH);
      assert.deepEqual([r.outcome, t.calls.length, left], ["ok", ran, []], answers.join());
    }
  });

  it("a condition given as the next sentence is asked, not told", async () => {
    const t = toy({ verdict: async () => ({ kind: "yes", because: [] }) });
    const r = await turns(t, ab("yol vowurol thohem blarl. zalazun vehohel."));
    assert.equal(r.outcome, "ok", r.beyond.map((p) => p.name).join(", "));
    assert.equal(t.told, 0);
    assert.equal(t.calls.length, 1);
  });

  it("a conditional prohibition stays beyond (bounded-evaluator: non-goals)", async () => {
    const t = toy();
    const r = await turns(t, ab("yul vowurol thohem blarl zalazun vehohel."));
    assert.deepEqual([r.outcome, r.beyond.map((p) => [p.kind, p.name])], ["beyond", [["frame", "hinge:overlay:clause_hinge:stance"]]]);
    assert.equal(t.calls.length, 0);
  });

  it(ab("a time hinge (`herom blarl …`) is a standing order, not run when given; other time hinges are beyond, their detail named"), async () => {
    const t = toy();
    const r = await turns(t, ab("yol vowurol herom blarl zazozon vehohel."));
    assert.equal(r.outcome, "ok", r.beyond.map((p) => p.name).join(", "));
    assert.equal(t.calls.length, 0);
    for (const [text, sense] of [[ab("yol vowurol halam blarl zazozon vehohel."), "after"], [ab("yol vowurol habam blarl zazozon vehohel."), "before"]] as const) {
      const b = await turns(toy(), text);
      assert.equal(b.outcome, "beyond", text);
      assert.deepEqual(b.beyond.map((p) => [p.kind, p.name]), [["detail", `time:overlay:clause_hinge:*:${sense}`]]);
    }
  });
});

describe("evaluate: clause joins (clause-sequence.md)", () => {
  it(ab("xan: three in text order; the refused middle one stops the rest, and its step says so", "xan"), async () => {
    const t = toy({}, [2]);
    const r = await turns(t, ab("yol vowurol xan vehohel xan varal."));
    assert.equal(r.outcome, "refused");
    assert.equal(t.calls.length, 2);
    assert.deepEqual(r.steps.map((s) => s.outcome), ["ok", "refused"]);
    assert.deepEqual(r.effects.map((e) => e.kind), ["did"]);
    assert.deepEqual(r.replies.map((x) => x.shape), ["stepRefused"]);
  });

  it(ab("xen: a refused first member runs the backup", "xen"), async () => {
    const t = toy({}, [1]);
    const r = await turns(t, ab("yol vowurol xen vehohel."));
    assert.equal(r.outcome, "ok");
    assert.deepEqual(r.steps.map((s) => [s.path, s.outcome]), [["m0", "refused"], ["m1", "ok"]]);
  });

  it(ab("xen: a first member whose condition can't be told runs the backup", "xen"), async () => {
    const t = toy({ verdict: () => ({ kind: "unknown", because: [] }) });
    const r = await turns(t, ab("yol vowurol thohem blarl xen varal. zalazun vehohel."));
    assert.equal(r.outcome, "ok", r.beyond.map((p) => p.name).join(", "));
    assert.equal(t.calls.length, 1);
    assert.deepEqual(r.steps.map((s) => s.path), ["m1"]);
  });

  it(ab("xen does not catch beyond: a hosted-noun condition is found before anything runs", "xen"), async () => {
    const t = toy();
    const r = await turns(t, ab("yol vowurol thohem blerulal xen vehohel."));
    assert.deepEqual([r.outcome, r.beyond.map((p) => [p.kind, p.name])], ["beyond", [["frame", "hinge:overlay:clause_hinge:stance"]]]);
    assert.equal(t.calls.length, 0);
  });

  it("a prohibition with a clause join stays beyond", async () => {
    const t = toy();
    const r = await turns(t, ab("yul vowurol xan vehohel."));
    assert.deepEqual([r.outcome, r.beyond.map((p) => [p.kind, p.name])], ["beyond", [["clauses", ab("clause join xan", "xan")]]]);
  });
});

describe("plan: the dry run calls only refer", () => {
  const kinds = (n: PlanNode<string>): unknown => (n.kind === "step" ? n.verb !== "" : n.kind === "condition" ? ["if", kinds(n.yes), n.no] : n.kind === "join" ? [n.join, n.members.map(kinds)] : ["each", n.members.map(kinds)]);
  const CASES: [string, unknown][] = [
    [IF_SITS, ["if", true, null]],
    [ab("yol vowurol xan vehohel xan varal."), [ab("xan"), [true, true, true]]],
    [ab("yol vowurol xen vehohel."), [ab("xen"), [true, true]]],
    [ab("yol vowurol thohem blarl xen varal. zalazun vehohel."), [ab("xen"), [["if", true, null], true]]],
  ];
  it("gives each text's tree, with no handler, holds or verdict call", async () => {
    const t = toy({ holds: () => (t.holds++, []), verdict: () => (t.verdicts++, { kind: "yes", because: [] }) });
    const session = createSession(t.host, tables);
    const trees: [string, unknown][] = [];
    for (const [text] of CASES) {
      const read = readQuestion(emptyLog(), text, tables);
      trees.push([text, kinds(await plan(read[0]!, session, { turn: read }))]);
    }
    assert.deepEqual(trees, CASES);
    assert.deepEqual([t.calls.length, t.holds, t.verdicts], [0, 0, 0]);
  });

  it("a step's roles are what refer gives", async () => {
    const t = toy();
    const read = readQuestion(emptyLog(), ab("yol zalazun vehohel."), tables);
    const node = await plan(read[0]!, createSession(t.host, tables));
    assert.deepEqual(node.kind === "step" ? node.roles.subject : node.kind, { kind: "one", entity: CLOSED.lion });
  });
});

describe("evaluate: every, and-lists, other joins, pointing back (bounded-evaluator E2)", () => {
  type Call = { root: string; prohibition: boolean; roles: Record<string, string>; place?: string };
  /** A world of boxes (`gubogal`), a door (`dohel`) and the house cast; `fresh` gives a new box on each `refer` of a lone box. */
  function world(boxes: string[], opts: { refuse?: number[]; fresh?: boolean; overrides?: Partial<Host> } = {}) {
    const calls: Call[] = [];
    let refers = 0;
    const refer = (term: Term): Referent<string> => {
      const end = throughAntecedent(term);
      if (end.kind === "list") {
        const kind = end.sharedDetails?.find((d) => d.values["role"] === "kind")?.values["root"];
        if (kind === "uboga") return boxes.length === 1 ? { kind: "one", entity: boxes[0]! } : boxes.length ? { kind: "several", entities: boxes } : { kind: "none" };
        return { kind: "none" };
      }
      if (end.kind !== "thing") return { kind: "none" };
      refers++;
      if (end.root === "uboga") return { kind: "one", entity: opts.fresh ? `box-new-${refers}` : "box2" };
      if (end.root === "ohe") return { kind: "one", entity: "door" };
      return PEOPLE.has(end.root) ? { kind: "one", entity: end.root } : { kind: "none" };
    };
    const host: Host = {
      refer,
      handler: (root) => (a) => {
        calls.push({ root, prohibition: a.prohibition, roles: a.roles as Record<string, string>, ...(a.place !== undefined ? { place: a.place } : {}) });
        return opts.refuse?.includes(calls.length) ? { ok: false, reason: "no" } : { ok: true };
      },
      told: () => [],
      ...opts.overrides,
    };
    return { host, calls, refers: () => refers };
  }
  const go = async (host: Host, ...texts: string[]) => {
    const session = createSession(host, tables);
    let r;
    for (const text of texts) r = await run(text, session);
    return r!;
  };
  const why = (r: { beyond: { name: string }[] }) => r.beyond.map((p) => p.name).join(", ");
  const EVERY_BOX = ab("yol vohel dual gubogal.");

  it("every over three: once per member, in the set's order", async () => {
    const w = world(["box1", "box2", "box3"]);
    const r = await go(w.host, EVERY_BOX);
    assert.equal(r.outcome, "ok", why(r));
    assert.deepEqual(w.calls.map((c) => c.roles["object"]), ["box1", "box2", "box3"]);
    assert.deepEqual(r.steps.map((s) => s.path), ["e0", "e1", "e2"]);
  });

  it("every over none: ok, nothing done", async () => {
    const w = world([]);
    const r = await go(w.host, EVERY_BOX);
    assert.equal(r.outcome, "ok", why(r));
    assert.equal(w.calls.length, 0);
  });

  it("every with a leftover: the leftover, referred the same way, is left out", async () => {
    const w = world(["box1", "box2", "box3"]);
    const r = await go(w.host, ab("yol vohel dubogal dual gubogal."));
    assert.equal(r.outcome, "ok", why(r));
    assert.deepEqual(w.calls.map((c) => c.roles["object"]), ["box1", "box3"]);
  });

  it("every with a member refused mid-way: the rest do not run", async () => {
    const w = world(["box1", "box2", "box3"], { refuse: [2] });
    const r = await go(w.host, EVERY_BOX);
    assert.equal(r.outcome, "refused");
    assert.equal(w.calls.length, 2);
    assert.deepEqual(r.steps.map((s) => s.outcome), ["ok", "refused"]);
  });

  it("open a box, then pay it: the resume takes the box the first step referred, and refer is not asked again", async () => {
    const w = world([], { fresh: true });
    const r = await go(w.host, ab("yol vohel dubogal xan varal dubogar."));
    assert.equal(r.outcome, "ok", why(r));
    assert.deepEqual(w.calls.map((c) => c.roles["object"]), ["box-new-1", "box-new-1"]);
    assert.equal(w.refers(), 1);
  });

  // vowurol walk, el at: *open a box, then walk to it*.
  it("open a box, then walk to it: the place landmark takes the box the first step referred, and refer is not asked again", async () => {
    const w = world([], { fresh: true });
    const r = await go(w.host, ab("yol vohel dubogal xan vowurol el blubogar."));
    assert.equal(r.outcome, "ok", why(r));
    assert.deepEqual(w.calls.map((c) => [c.roles["object"], c.place]), [["box-new-1", undefined], [undefined, "box-new-1"]]);
    assert.deepEqual(r.steps.map((s) => s.place), [undefined, "box-new-1"]);
    assert.equal(w.refers(), 1);
  });

  it("a bound tag names each member in turn", async () => {
    const w = world(["box1", "box2"]);
    const r = await go(w.host, ab("yol vohel dual gubogal dwal bwar."));
    assert.equal(r.outcome, "ok", why(r));
    assert.deepEqual(w.calls.map((c) => [c.roles["object"], c.roles["extraNoun"]]), [["box1", "box1"], ["box2", "box2"]]);
  });

  it("a bound tag in a condition the binder covers: the condition is asked per member", async () => {
    const holds: Host["holds"] = (_claim, bound) => [{ holds: bound.object?.kind === "one" && bound.object.entity === "box2", source: "seat" }];
    const w = world(["box1", "box2", "box3"], { overrides: { holds } });
    const r = await go(w.host, ab("yol varal dual gubogal dwal thohem blarl dwar vehohel."));
    assert.equal(r.outcome, "ok", why(r));
    assert.deepEqual(w.calls.map((c) => c.roles["object"]), ["box2"]);
    assert.deepEqual(r.steps.map((s) => s.path), ["e1/if"]);
  });

  it("a bound tag in a condition, with the host's own referent: the logged turn matches only the member it names", async () => {
    const referent: Host["referent"] = (term) => {
      const end = throughAntecedent(term);
      return end.kind === "thing" && end.root === "uboga" ? "box2" : undefined;
    };
    const w = world(["box1", "box2", "box3"], { overrides: { referent } });
    const r = await go(w.host, ab("vehohel dubogal."), ab("yol varal dual gubogal dwal thohem blarl dwar vehohel."));
    assert.equal(r.outcome, "ok", why(r));
    assert.deepEqual(w.calls.map((c) => c.roles["object"]), ["box2"]);
    assert.deepEqual(r.steps.map((s) => s.path), ["e1/if"]);
  });

  it(ab("xam: each member in text order", "xam"), async () => {
    const w = world([]);
    const r = await go(w.host, ab("yol vowurol xam varal."));
    assert.equal(r.outcome, "ok", why(r));
    assert.deepEqual(r.steps.map((s) => [s.path, s.prohibition]), [["m0", false], ["m1", false]]);
  });

  it(ab("xun: the later member is a prohibition step", "xun"), async () => {
    const w = world([]);
    const r = await go(w.host, ab("yol vowurol xun varal."));
    assert.equal(r.outcome, "ok", why(r));
    assert.deepEqual(w.calls.map((c) => c.prohibition), [false, true]);
    assert.equal(r.steps[1]!.verb, w.calls[1]!.root);
  });

  it("an and-list in one role: once per item, in text order", async () => {
    const w = world([]);
    const r = await go(w.host, ab("yol vohel dohel dubogal dal."));
    assert.equal(r.outcome, "ok", why(r));
    assert.deepEqual(w.calls.map((c) => c.roles["object"]), ["door", "box2"]);
  });

  it("an and-list with the verb's -x (acting together) is beyond, the verb named", async () => {
    const w = world([]);
    const r = await go(w.host, ab("yol vohelx dohel dubogal dal."));
    assert.deepEqual([r.outcome, r.beyond.map((p) => [p.kind, p.name])], ["beyond", [["verb", ab("vohelx: -x with the and-list in d", "vohelx")]]]);
    assert.equal(w.calls.length, 0);
  });

  // vowurol walk, el at: *walk to every box*, *walk to the door and the box*.
  it("every as a place detail's landmark: once per member, each the step's place", async () => {
    const w = world(["box1", "box2", "box3"]);
    const r = await go(w.host, ab("yol vowurol el blual gubogal."));
    assert.equal(r.outcome, "ok", why(r));
    assert.deepEqual(w.calls.map((c) => c.place), ["box1", "box2", "box3"]);
    assert.deepEqual(r.steps.map((s) => [s.path, s.place]), [["e0", "box1"], ["e1", "box2"], ["e2", "box3"]]);
  });

  it("an and-list as a place detail's landmark: once per item, in text order", async () => {
    const w = world([]);
    const r = await go(w.host, ab("yol vowurol el blohel blubogal bal."));
    assert.equal(r.outcome, "ok", why(r));
    assert.deepEqual(w.calls.map((c) => c.place), ["door", "box2"]);
  });

  it("a plain place landmark is left to the host: no place on the call", async () => {
    const w = world([]);
    const r = await go(w.host, ab("yol vowurol el blohel."));
    assert.equal(r.outcome, "ok", why(r));
    assert.deepEqual(w.calls.map((c) => c.place), [undefined]);
  });

  it("plan lists a place detail's every member as each step's place", async () => {
    const w = world(["box1", "box2"]);
    const node = await plan(readQuestion(emptyLog(), ab("yol vowurol el blual gubogal."), tables)[0]!, createSession(w.host, tables));
    assert.deepEqual(node.kind === "each" ? [!!node.place, node.members.map((m) => (m.kind === "step" ? m.place : m.kind))] : node.kind, [
      true,
      [
        { kind: "one", entity: "box1" },
        { kind: "one", entity: "box2" },
      ],
    ]);
  });

  it("plan lists one call per member, with no handler call", async () => {
    const w = world(["box1", "box2", "box3"]);
    const read = readQuestion(emptyLog(), EVERY_BOX, tables);
    const node = await plan(read[0]!, createSession(w.host, tables));
    assert.deepEqual(node.kind === "each" ? node.members.map((m) => (m.kind === "step" ? [m.path, m.roles.object] : m.kind)) : node.kind, [
      ["e0", { kind: "one", entity: "box1" }],
      ["e1", { kind: "one", entity: "box2" }],
      ["e2", { kind: "one", entity: "box3" }],
    ]);
    assert.equal(w.calls.length, 0);
  });
});
