import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { applyCommand, backlogRules, type BacklogRecords, type BacklogSubject, COMMAND_KINDS, type Command, commandSchema, subjectOf } from "./backlog-commands.ts";
import { type EpicRecord, type StoryRecord, WHOS } from "./backlog-record.ts";
import { type Life, MERGE_STEPS } from "./run-queue-life.ts";

const T0 = "2026-12-01T08:00:00.000Z";
const AT = "2026-12-07T10:00:00.000Z";
const LATER = "2026-12-08T11:30:00.000Z";

const NONE: BacklogRecords = { stories: {}, epics: {} };
const rec = (life: Life, more: Partial<StoryRecord> = {}): StoryRecord => ({ life, priority: null, skipRetro: false, created: T0, staged: {}, ...more });
const of = (stories: Record<string, StoryRecord>, epics: Record<string, EpicRecord> = {}): BacklogRecords => ({ stories, epics });

const todo: Life = { status: "todo" };
const planned: Life = { status: "planned", phases: ["1", "2"], phase: "1", rest: false };
const running: Life = { status: "running", phases: ["1", "2"], phase: "1", rest: false, finished: [] };
const finishing: Life = { status: "finishing", phases: ["1", "2"], phase: "2", rest: false, finished: ["1", "2"] };
const done: Life = { status: "done", phases: ["1", "2"], finished: ["1", "2"] };

/** `records` after `command`, which must apply; checks the subject it reports. */
function apply(records: BacklogRecords, command: Command, by = "runner", at = AT): BacklogRecords {
  const r = applyCommand(records, command, { by, at });
  if (!r.ok) throw new Error(r.refusal);
  assert.deepEqual(r.subject, subjectOf(command));
  return r.records;
}

/** Why `command` is refused on `records`, which must come through as they were. */
function refusal(records: BacklogRecords, command: Command, by = "runner", at = AT): string {
  const before = structuredClone(records);
  const r = applyCommand(records, command, { by, at });
  assert.deepEqual(records, before, "a refusal leaves the records as they were");
  assert.equal(r.ok, false, "the command was applied");
  return r.ok ? "" : r.refusal;
}

const lifeOf = (records: BacklogRecords, id: string): Life => records.stories[id]!.life;

describe("a story's walk through the commands", () => {
  it("goes from no record to done, one checked record per step", () => {
    const spent1 = { step: "phase 1", points: 1.5, usd: 2, model: "opus", exit: 0 };
    const spent2 = { step: "phase 2", points: null, usd: 1, model: "opus" };
    const cost1 = { phase: "1", units: 3, delta: 1.5, model: "opus" };
    const record = (life: Life): BacklogRecords => of({ s: rec(life, { created: AT }) });

    let at = NONE;
    at = apply(at, { kind: "planned", id: "s", phases: ["1", "2"], small: false });
    assert.deepEqual(at, record({ status: "planned", phases: ["1", "2"], phase: "1", rest: false }), "its record is made at its first write");

    at = apply(at, { kind: "run-started", id: "s" }, "runner", LATER);
    assert.deepEqual(at, record({ status: "running", phases: ["1", "2"], phase: "1", rest: false, finished: [] }), "`created` stays the first write's");

    at = apply(at, { kind: "phase-started", id: "s", session: "sess-1" });
    assert.deepEqual(at, record({ status: "running", phases: ["1", "2"], phase: "1", rest: true, finished: [], sessions: ["sess-1"] }));

    at = apply(at, { kind: "phase-ended", id: "s", spent: spent1, cost: cost1, finished: "1", next: "2" });
    const afterOne = { phases: ["1", "2"], finished: ["1"], sessions: ["sess-1"], spent: [spent1], costs: [cost1] };
    assert.deepEqual(at, record({ status: "running", ...afterOne, phase: "2", rest: false }));

    at = apply(at, { kind: "phase-started", id: "s" });
    assert.deepEqual(at, record({ status: "running", ...afterOne, phase: "2", rest: true }));

    at = apply(at, { kind: "phase-ended", id: "s", spent: spent2, finished: "2", next: "2" });
    const history = { ...afterOne, finished: ["1", "2"], spent: [spent1, spent2] };
    assert.deepEqual(at, record({ status: "running", ...history, phase: "2", rest: false }));

    at = apply(at, { kind: "finishing", id: "s" });
    assert.deepEqual(at, record({ status: "finishing", ...history, phase: "2", rest: false }));

    for (const step of MERGE_STEPS) {
      at = apply(at, { kind: "merge-step", id: "s", step });
      assert.deepEqual(at, record({ status: "finishing", ...history, phase: "2", rest: false, merge: step }));
    }

    at = apply(at, { kind: "done", id: "s" });
    assert.deepEqual(at, record({ status: "done", ...history }));
  });

  it("leaves a phase that ended unfinished to be resumed", () => {
    const started = of({ s: rec({ ...running, rest: true }) });
    const spent = { step: "phase 1", points: 0.5, model: "sonnet" };
    assert.deepEqual(lifeOf(apply(started, { kind: "phase-ended", id: "s", spent, next: null }), "s"), { ...running, rest: true, spent: [spent] });
  });
});

describe("each command", () => {
  it("plans again, keeping a trim and the carryover handed back before", () => {
    let at = apply(of({ s: rec(todo) }), { kind: "planned", id: "s", phases: ["1"], small: true, carryover: "s-rest" });
    assert.deepEqual(lifeOf(at, "s"), { status: "planned", phases: ["1"], phase: "1", rest: false, small: true, carryover: "s-rest" });
    at = apply(at, { kind: "plan-trimmed", id: "s" });
    assert.deepEqual(lifeOf(at, "s"), { status: "planned", phases: ["1"], phase: "1", rest: false, small: true, carryover: "s-rest", trimmed: true });
    at = apply(at, { kind: "planned", id: "s", phases: ["a", "b"], small: false });
    assert.deepEqual(lifeOf(at, "s"), { status: "planned", phases: ["a", "b"], phase: "a", rest: false, carryover: "s-rest", trimmed: true });
  });

  it("skips a phase the plan no longer lists", () => {
    const at = of({ s: rec({ ...running, rest: true }) });
    assert.deepEqual(lifeOf(apply(at, { kind: "phase-skipped", id: "s", finished: "1", next: "2" }), "s"), { ...running, finished: ["1"], phase: "2", rest: false });
    assert.deepEqual(lifeOf(apply(at, { kind: "phase-skipped", id: "s", finished: "1", next: null }), "s"), { ...running, finished: ["1"], rest: true });
  });

  it("records a step's spend in any status, and a session once", () => {
    const retro = { step: "retro", points: 0, usd: 0, skipped: "skipRetro", exit: 0 };
    let at = apply(of({ s: rec(done) }), { kind: "spend-recorded", id: "s", spent: retro });
    assert.deepEqual(lifeOf(at, "s"), { ...done, spent: [retro] });
    at = apply(at, { kind: "session-added", id: "s", session: "sess-9" });
    at = apply(at, { kind: "session-added", id: "s", session: "sess-9" });
    assert.deepEqual(lifeOf(at, "s"), { ...done, spent: [retro], sessions: ["sess-9"] });
  });

  it("records a refill's outcome on the day it is applied", () => {
    const at = apply(of({ s: rec(finishing) }), { kind: "refill-recorded", id: "s", written: 4, auto: 3 });
    assert.deepEqual(lifeOf(at, "s"), { ...finishing, refill: { at: "2026-12-07", written: 4, auto: 3 } });
  });

  it("holds a story and lifts the hold", () => {
    let at = apply(of({ s: rec(running), b: rec(running) }), { kind: "held", id: "s", for: "b", paths: ["x.ts"], why: "drift" });
    assert.deepEqual(lifeOf(at, "s"), { ...running, held: { by: "b", paths: ["x.ts"], why: "drift", at: "2026-12-07" } });
    at = apply(at, { kind: "hold-lifted", id: "s" });
    assert.deepEqual(lifeOf(at, "s"), running);
  });

  it("stops a story, counting its stops, and clears the stop", () => {
    let at = apply(of({ s: rec(planned) }), { kind: "stopped", id: "s", reason: "a decision is open", parked: true }, "watcher");
    assert.deepEqual(lifeOf(at, "s"), { ...planned, stops: 1, stop: { reason: "a decision is open", at: AT, parked: true } });
    at = apply(at, { kind: "stop-cleared", id: "s" }, "user");
    assert.deepEqual(lifeOf(at, "s"), { ...planned, stops: 1 });
    at = apply(at, { kind: "stopped", id: "s", reason: "verify failed" }, "runner", LATER);
    assert.deepEqual(lifeOf(at, "s"), { ...planned, stops: 2, stop: { reason: "verify failed", at: LATER } });
  });

  it("takes a story up with the runner's stamp, which a story taken up before keeps", () => {
    let at = apply(of({ s: rec(todo) }), { kind: "taken-up", id: "s", at: T0 });
    assert.deepEqual(lifeOf(at, "s"), { status: "todo", takenUp: T0 });
    at = apply(at, { kind: "taken-up", id: "s", at: LATER });
    assert.deepEqual(lifeOf(at, "s"), { status: "todo", takenUp: T0 });
  });

  it("keeps the last lines of a cloud run's log", () => {
    let at = apply(of({ s: rec(running) }), { kind: "cloud-log-added", id: "s", lines: ["a", "b"], max: 3 });
    at = apply(at, { kind: "cloud-log-added", id: "s", lines: ["c", "d"], max: 3 });
    assert.deepEqual(lifeOf(at, "s"), { ...running, cloudLog: ["b", "c", "d"] });
  });

  it("sets a story's and an epic's priority, to a number or to none", () => {
    let at = apply(NONE, { kind: "priority-set", subject: { kind: "story", id: "s" }, value: 2 }, "user");
    assert.deepEqual(at, of({ s: rec(todo, { created: AT, priority: { value: 2, by: "user", at: AT } }) }));
    at = apply(at, { kind: "priority-set", subject: { kind: "epic", id: "big.md" }, value: 1.5 }, "ui", LATER);
    assert.deepEqual(at.epics, { "big.md": { priority: { value: 1.5, by: "ui", at: LATER }, created: LATER } });
    at = apply(at, { kind: "priority-set", subject: { kind: "epic", id: "big.md" }, value: 4 }, "agent");
    assert.deepEqual(at.epics, { "big.md": { priority: { value: 4, by: "agent", at: AT }, created: LATER } }, "an epic's `created` stays its first write's");
    at = apply(at, { kind: "priority-set", subject: { kind: "story", id: "s" }, value: null }, "user");
    at = apply(at, { kind: "priority-set", subject: { kind: "epic", id: "big.md" }, value: null }, "user");
    assert.deepEqual(at, of({ s: rec(todo, { created: AT }) }, { "big.md": { priority: null, created: LATER } }));
  });

  it("records each of the seven writers on a priority", () => {
    assert.equal(WHOS.length, 7);
    for (const by of WHOS) {
      const at = apply(apply(NONE, { kind: "priority-set", subject: { kind: "story", id: "s" }, value: 1 }, by), { kind: "priority-set", subject: { kind: "epic", id: "e.md" }, value: 2 }, by);
      assert.equal(at.stories.s!.priority?.by, by);
      assert.equal(at.epics["e.md"]!.priority?.by, by);
    }
  });

  it("sets and clears a story's `skipRetro`", () => {
    let at = apply(of({ s: rec(running) }), { kind: "skip-retro-set", id: "s", on: true }, "ui");
    assert.deepEqual(at, of({ s: rec(running, { skipRetro: true }) }));
    at = apply(at, { kind: "skip-retro-set", id: "s", on: false }, "ui");
    assert.deepEqual(at, of({ s: rec(running) }));
  });

  it("removes a story's or an epic's record, and passes over one that has none", () => {
    const epic: EpicRecord = { priority: null, created: T0 };
    const at = of({ s: rec(todo), b: rec(running) }, { "e.md": epic, "f.md": epic });
    assert.deepEqual(apply(at, { kind: "removed", subject: { kind: "story", id: "s" } }, "user"), of({ b: rec(running) }, { "e.md": epic, "f.md": epic }));
    assert.deepEqual(apply(at, { kind: "removed", subject: { kind: "epic", id: "e.md" } }, "user"), of({ s: rec(todo), b: rec(running) }, { "f.md": epic }));
    assert.deepEqual(apply(at, { kind: "removed", subject: { kind: "story", id: "gone" } }, "user"), at);
    assert.deepEqual(apply(at, { kind: "removed", subject: { kind: "epic", id: "gone.md" } }, "user"), at);
  });
});

describe("staged priorities", () => {
  const known = rec(todo, { skipRetro: true, priority: { value: 9, by: "user", at: T0 } });

  it("wait on the story whose branch holds the file, and become records when it is done", () => {
    let at = of({ run: rec(finishing), known });
    at = apply(at, { kind: "priority-staged", id: "run", story: "carry", value: 3 }, "runner-carryover");
    at = apply(at, { kind: "priority-staged", id: "run", story: "known", value: 1 }, "auditor", LATER);
    at = apply(at, { kind: "priority-staged", id: "run", story: "dropped", value: 5 }, "agent");
    at = apply(at, { kind: "priority-staged", id: "run", story: "dropped", value: null }, "agent");
    const staged = { carry: { value: 3, by: "runner-carryover" as const, at: AT }, known: { value: 1, by: "auditor" as const, at: LATER } };
    assert.deepEqual(at, of({ run: rec(finishing, { staged }), known }), "no record is made for a file main does not have");

    at = apply(at, { kind: "done", id: "run" }, "runner", LATER);
    assert.deepEqual(at, of({ run: rec(done), carry: rec(todo, { created: LATER, priority: staged.carry }), known: { ...known, priority: staged.known } }));
  });

  it("are refused on a done story and for the story itself", () => {
    assert.match(refusal(of({ run: rec(done) }), { kind: "priority-staged", id: "run", story: "carry", value: 3 }), /^story run: priority-staged refused: staged: a done story stages no priority/);
    assert.equal(refusal(of({ run: rec(running) }), { kind: "priority-staged", id: "run", story: "run", value: 3 }), "story run: priority-staged refused: staged.run: run stages its own priority");
  });
});

describe("a refused command", () => {
  it("is a transition from the wrong status", () => {
    assert.equal(refusal(NONE, { kind: "run-started", id: "s" }), "story s: run-started refused: s is todo, not planned");
    assert.equal(refusal(of({ s: rec(running) }), { kind: "done", id: "s" }), "story s: done refused: s is running, not finishing");
    assert.equal(refusal(of({ s: rec(done) }), { kind: "stopped", id: "s", reason: "late" }), "story s: stopped refused: s is done, not todo or planned or running or finishing");
    assert.equal(refusal(of({ s: rec(planned) }), { kind: "phase-ended", id: "s", spent: { step: "phase 1", points: 1 }, next: null }), "story s: phase-ended refused: s is planned, not running");
  });

  it("is a transition that throws for another reason: a plan with no phase, a hold for the story itself", () => {
    assert.equal(refusal(of({ s: rec(todo) }), { kind: "planned", id: "s", phases: [], small: false }), "story s: planned refused: s: a plan with no phase");
    assert.equal(refusal(of({ s: rec(running) }), { kind: "held", id: "s", for: "s", paths: [], why: "footprint" }), "story s: held refused: s: a story is never held for itself");
  });

  it("is a record its schema refuses", () => {
    const records = of({ s: rec(planned), b: rec(running) });
    assert.match(refusal(records, { kind: "held", id: "s", for: "b", paths: ["x.ts"], why: "drift" }), /^story s: held refused: life\.held\.why: /);
    const stopped = apply(records, { kind: "stopped", id: "s", reason: "stopped" });
    assert.match(refusal(stopped, { kind: "held", id: "s", for: "b", paths: [], why: "footprint" }, "runner", LATER), /^story s: held refused: life\.held: held on 2026-12-08, after the stop/);
  });

  it("is one by a writer the store does not know, or at a time that is none", () => {
    const records = of({ s: rec(planned) });
    assert.equal(refusal(records, { kind: "run-started", id: "s" }, "planner"), 'story s: run-started refused: by "planner" is not one of user, ui, agent, runner, runner-carryover, auditor, watcher');
    assert.equal(refusal(records, { kind: "priority-set", subject: { kind: "epic", id: "e.md" }, value: 1 }, ""), 'epic e.md: priority-set refused: by "" is not one of user, ui, agent, runner, runner-carryover, auditor, watcher');
    assert.equal(refusal(records, { kind: "run-started", id: "s" }, "runner", "yesterday"), 'story s: run-started refused: at "yesterday" is not an ISO time');
  });

  it("is a value that is no command", () => {
    const records = of({ s: rec(planned) });
    assert.match(refusal(records, { kind: "restarted", id: "s" } as unknown as Command), /^story s: not a command: kind: /);
    assert.match(refusal(records, { kind: "run-started", id: "s", force: true } as unknown as Command), /^story s: not a command: \(root\): Unrecognized key: "force"/);
    assert.match(refusal(records, { kind: "priority-set", subject: { kind: "epic", id: "e.md" }, value: 1e21 }), /^epic e\.md: not a command: value: priority must be a plain decimal number/);
    assert.match(refusal(records, { kind: "taken-up", id: "s", at: "soon" }), /^story s: not a command: at: /);
    assert.match(refusal(records, null as unknown as Command), /^not a command: /);
  });

  it("is a problem across the open stories that the command adds", () => {
    const held = { paths: ["x.ts"], why: "footprint" as const, at: "2026-12-01" };
    const chain = of({ a: rec({ ...planned, held: { ...held, by: "b" } }), b: rec({ ...planned, held: { ...held, by: "c" } }), c: rec(planned) });
    assert.equal(refusal(chain, { kind: "held", id: "c", for: "a", paths: ["y.ts"], why: "overlaps" }), "story c: held refused: a loop of holds: a waits for b waits for c waits for a");
    assert.equal(lifeOf(apply(chain, { kind: "held", id: "c", for: "d", paths: ["y.ts"], why: "overlaps" }), "c").status, "planned");

    const taken = of({ a: rec({ ...planned, takenUp: T0 }), b: rec(todo), old: rec({ ...done, takenUp: AT }) });
    assert.equal(refusal(taken, { kind: "taken-up", id: "b", at: T0 }), `story b: taken-up refused: takenUp ${T0} is shared by a, b`);
    assert.equal(lifeOf(apply(taken, { kind: "taken-up", id: "b", at: AT }), "b").takenUp, AT, "a done story's stamp is free");
  });

  it("is never one for a problem that was there before", () => {
    const shared = of({ a: rec({ ...planned, takenUp: T0 }), b: rec({ ...planned, takenUp: T0 }), c: rec(planned) });
    assert.equal(lifeOf(apply(shared, { kind: "run-started", id: "a" }), "a").status, "running");
    assert.equal(lifeOf(apply(shared, { kind: "stopped", id: "c", reason: "r" }), "c").stops, 1);
  });
});

describe("the union of commands", () => {
  type Sample = { [K in Command["kind"]]: { from: BacklogRecords; command: Extract<Command, { kind: K }>; subject?: BacklogSubject } };
  const story = (life: Life): BacklogRecords => of({ s: rec(life), b: rec(planned) });
  const spent = { step: "phase 1", points: 1 };
  const samples: Sample = {
    planned: { from: story(todo), command: { kind: "planned", id: "s", phases: ["1"], small: false } },
    "plan-trimmed": { from: story(planned), command: { kind: "plan-trimmed", id: "s" } },
    "run-started": { from: story(planned), command: { kind: "run-started", id: "s" } },
    "phase-started": { from: story(running), command: { kind: "phase-started", id: "s" } },
    "phase-ended": { from: story(running), command: { kind: "phase-ended", id: "s", spent, next: null } },
    "phase-skipped": { from: story(running), command: { kind: "phase-skipped", id: "s", finished: "1", next: "2" } },
    finishing: { from: story(running), command: { kind: "finishing", id: "s" } },
    "merge-step": { from: story(finishing), command: { kind: "merge-step", id: "s", step: "rebased" } },
    done: { from: story(finishing), command: { kind: "done", id: "s" } },
    "spend-recorded": { from: story(todo), command: { kind: "spend-recorded", id: "s", spent } },
    "session-added": { from: story(todo), command: { kind: "session-added", id: "s", session: "x" } },
    "refill-recorded": { from: story(running), command: { kind: "refill-recorded", id: "s", written: 1, auto: 0 } },
    held: { from: story(todo), command: { kind: "held", id: "s", for: "b", paths: [], why: "footprint" } },
    "hold-lifted": { from: story({ ...todo, held: { by: "b", paths: [], why: "overlaps", at: "2026-12-01" } }), command: { kind: "hold-lifted", id: "s" } },
    stopped: { from: story(todo), command: { kind: "stopped", id: "s", reason: "r" } },
    "stop-cleared": { from: story({ ...todo, stops: 1, stop: { reason: "r", at: T0 } }), command: { kind: "stop-cleared", id: "s" } },
    "taken-up": { from: story(todo), command: { kind: "taken-up", id: "s", at: AT } },
    "cloud-log-added": { from: story(running), command: { kind: "cloud-log-added", id: "s", lines: ["l"], max: 10 } },
    "priority-set": { from: NONE, command: { kind: "priority-set", subject: { kind: "epic", id: "e.md" }, value: 1 }, subject: { kind: "epic", id: "e.md" } },
    "priority-staged": { from: story(running), command: { kind: "priority-staged", id: "s", story: "new", value: 1 } },
    "skip-retro-set": { from: story(todo), command: { kind: "skip-retro-set", id: "s", on: true } },
    removed: { from: story(todo), command: { kind: "removed", subject: { kind: "story", id: "s" } } },
  };

  it("has a sample of every kind, and each applies through the store's rules", () => {
    assert.deepEqual(Object.keys(samples).sort(), [...COMMAND_KINDS].sort());
    for (const kind of COMMAND_KINDS) {
      const { from, command, subject } = samples[kind];
      const before = structuredClone(from);
      const r = backlogRules.apply(from, command, { by: "runner", at: AT });
      assert.deepEqual(r.ok && r.subject, subject ?? { kind: "story", id: "s" }, r.ok ? kind : r.refusal);
      assert.deepEqual(from, before, `${kind} left its input as it was`);
      assert.notDeepEqual(r.ok && r.records, from, `${kind} changed a record`);
      assert.deepEqual(commandSchema.parse(JSON.parse(JSON.stringify(command))), command, `${kind} survives a round trip through JSON`);
    }
  });

  /** The shape a store asks of its rules, written out here so that `tsc` holds `backlogRules` to it. */
  type Records<S, E> = { stories: Record<string, S>; epics: Record<string, E> };
  type Applied<S, E> = { ok: true; records: Records<S, E>; subject: { kind: "story" | "epic"; id: string } } | { ok: false; refusal: string };
  type StoreRules<S, E, C> = {
    story(id: string, value: unknown): S;
    epic(file: string, value: unknown): E;
    apply(records: Records<S, E>, command: C, ctx: { by: string; at: string }): Applied<S, E>;
  };

  it("parses stored records through the store's rules", () => {
    const rules: StoreRules<StoryRecord, EpicRecord, Command> = backlogRules;
    assert.deepEqual(rules.story("s", rec(running)), rec(running));
    assert.deepEqual(rules.epic("e.md", { priority: null, created: null }), { priority: null, created: null });
    assert.throws(() => rules.story("s", { life: { status: "planned" } }), /^Error: story s: /);
  });
});
