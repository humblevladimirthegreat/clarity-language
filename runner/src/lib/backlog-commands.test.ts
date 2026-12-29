import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { applyCommand, backlogRules, type BacklogRecords, type BacklogSubject, CLOUD_OWNED, COMMAND_KINDS, type Command, commandSchema, SESSION_OWNED, subjectOf } from "./backlog-commands.ts";
import { type Cloud, type EpicRecord, type SessionBuild, LANDING_STEPS, type StoryRecord, type Who, WHOS } from "./backlog-record.ts";
import { JOURNAL_STEPS, type NewPark, type Park, phaseStep, type StoredStep } from "./backlog-schemas.ts";
import { type Life, parkOf } from "./run-queue-life.ts";
import { epicFile, phaseName, storyId } from "./plan-paths.ts";
import { NO_RUN_KEYS, NO_STANDING } from "./run-queue-settings.ts";
import { MANUAL_RELOAD, rowsOfSettings } from "./runner-settings-commands.ts";

const T0 = "2026-12-01T08:00:00.000Z";
const SETTINGS = { kind: "settings", id: "runner" } as const;
const AT = "2026-12-07T10:00:00.000Z";
const LATER = "2026-12-08T11:30:00.000Z";

const NONE: BacklogRecords = { stories: {}, epics: {}, settings: {} };
const rec = (life: Life, more: Partial<StoryRecord> = {}): StoryRecord => ({ life, priority: null, skipRetro: false, created: T0, staged: {}, ...more });
const of = (stories: Record<string, StoryRecord>, epics: Record<string, EpicRecord> = {}): BacklogRecords => ({ stories, epics, settings: {} });

const todo: Life = { status: "todo" };
const planned: Life = { status: "planned", phases: [phaseName("1"), phaseName("2")], phase: phaseName("1"), rest: false };
const running: Life = { status: "running", phases: [phaseName("1"), phaseName("2")], phase: phaseName("1"), rest: false, finished: [] };
const finishing: Life = { status: "finishing", phases: [phaseName("1"), phaseName("2")], phase: phaseName("2"), rest: false, finished: [phaseName("1"), phaseName("2")] };
const done: Life = { status: "done", phases: [phaseName("1"), phaseName("2")], finished: [phaseName("1"), phaseName("2")] };
/** `done` as the runner's merge leaves it: no `changes`, as when git could not say, and no wait for the merge lock. */
const merged: Life = { ...done, mergeWaitMs: 0 };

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

const lifeOf = (records: BacklogRecords, id: string): Life => records.stories[storyId(id)]!.life;

/** The last step of story `id`'s end about to run. */
const cleanup = (id: string): Command => ({ kind: "step-begun", id, step: "cleanup", main: "m", tip: "t", at: AT });

describe("a story's walk through the commands", () => {
  it("goes from no record to done, one checked record per step", () => {
    const spent1 = { step: phaseStep(phaseName("1")), points: 1.5, usd: 2, model: "opus", exit: 0 };
    const spent2 = { step: phaseStep(phaseName("2")), points: null, usd: 1, model: "opus" };
    const cost1 = { phase: phaseName("1"), units: 3, delta: 1.5, model: "opus" };
    const record = (life: Life): BacklogRecords => of({ s: rec(life, { created: AT }) });

    let at = NONE;
    at = apply(at, { kind: "planned", id: "s", phases: [phaseName("1"), phaseName("2")], small: false });
    assert.deepEqual(at, record({ status: "planned", phases: [phaseName("1"), phaseName("2")], phase: phaseName("1"), rest: false }), "its record is made at its first write");

    at = apply(at, { kind: "run-started", id: "s" }, "runner", LATER);
    assert.deepEqual(at, record({ status: "running", phases: [phaseName("1"), phaseName("2")], phase: phaseName("1"), rest: false, finished: [] }), "`created` stays the first write's");

    at = apply(at, { kind: "moved", id: "s", event: "phase-launched" });
    assert.deepEqual(at, record({ status: "running", place: "phase", phases: [phaseName("1"), phaseName("2")], phase: phaseName("1"), rest: false, finished: [] }), "the step under way is on the record before it runs");

    at = apply(at, { kind: "phase-started", id: "s", session: "sess-1" });
    assert.deepEqual(at, record({ status: "running", place: "phase-over", phases: [phaseName("1"), phaseName("2")], phase: phaseName("1"), rest: true, finished: [], sessions: ["sess-1"] }));

    at = apply(at, { kind: "phase-ended", id: "s", spent: spent1, cost: cost1, finished: phaseName("1"), next: phaseName("2") });
    const afterOne = { phases: [phaseName("1"), phaseName("2")], finished: [phaseName("1")], sessions: ["sess-1"], spent: [{ ...spent1, id: "runner-1" }], costs: [cost1] };
    assert.deepEqual(at, record({ status: "running", ...afterOne, phase: phaseName("2"), rest: false }));

    at = apply(apply(at, { kind: "moved", id: "s", event: "phase-launched" }), { kind: "phase-started", id: "s" });
    assert.deepEqual(at, record({ status: "running", place: "phase-over", ...afterOne, phase: phaseName("2"), rest: true }));

    at = apply(at, { kind: "phase-ended", id: "s", spent: spent2, finished: phaseName("2"), next: phaseName("2") });
    const history = { ...afterOne, finished: [phaseName("1"), phaseName("2")], spent: [...afterOne.spent, { ...spent2, id: "runner-2" }] };
    assert.deepEqual(at, record({ status: "running", ...history, phase: phaseName("2"), rest: false }));

    at = apply(at, { kind: "finishing", id: "s" });
    assert.deepEqual(at, record({ status: "finishing", ...history, phase: phaseName("2"), rest: false }));

    at = apply(apply(at, cleanup("s")), { kind: "done", id: "s" });
    assert.deepEqual(at, record({ status: "done", ...history, mergeWaitMs: 0 }));
  });
});

describe("each command", () => {
  it("plans again, keeping a trim and the carryover handed back before", () => {
    let at = apply(of({ s: rec(todo) }), { kind: "planned", id: "s", phases: [phaseName("1")], small: true, carryover: "s-rest" });
    assert.deepEqual(lifeOf(at, "s"), { status: "planned", phases: ["1"], phase: "1", rest: false, small: true, carryover: "s-rest" });
    at = apply(at, { kind: "plan-trimmed", id: "s" });
    assert.deepEqual(lifeOf(at, "s"), { status: "planned", phases: ["1"], phase: "1", rest: false, small: true, carryover: "s-rest", trimmed: true });
    at = apply(at, { kind: "planned", id: "s", phases: [phaseName("2"), phaseName("3")], small: false });
    assert.deepEqual(lifeOf(at, "s"), { status: "planned", phases: ["2", "3"], phase: "2", rest: false, carryover: "s-rest", trimmed: true });
  });

  it("skips a phase the plan no longer lists, and leaves a phase that ended unfinished to be resumed", () => {
    const at = of({ s: rec({ ...running, place: "gate", rest: true }) });
    assert.deepEqual(lifeOf(apply(at, { kind: "phase-skipped", id: "s", finished: phaseName("1"), next: phaseName("2") }), "s"), { ...running, finished: ["1"], phase: "2", rest: false });
    assert.deepEqual(lifeOf(apply(at, { kind: "phase-skipped", id: "s", finished: phaseName("1"), next: null }), "s"), { ...running, finished: ["1"], rest: true });
    const started = of({ s: rec({ ...running, place: "phase-over", rest: true }) });
    const spent = { step: phaseStep(phaseName("1")), points: 0.5, model: "sonnet" };
    assert.deepEqual(lifeOf(apply(started, { kind: "phase-ended", id: "s", spent, next: null }), "s"), { ...running, rest: true, spent: [{ ...spent, id: "runner-1" }] });
  });

  it("takes a handoff's spend as its gate starts, and its phase-ended then without one", () => {
    const spent = { step: phaseStep(phaseName("1")), points: 0.5, model: "sonnet" };
    const gate = apply(of({ s: rec({ ...running, place: "gate", rest: true }) }), { kind: "spend-recorded", id: "s", spent });
    const entry = { ...spent, id: "runner-1" };
    assert.deepEqual(lifeOf(gate, "s"), { ...running, place: "gate", rest: true, spent: [entry] });
    assert.deepEqual(lifeOf(apply(gate, { kind: "phase-ended", id: "s", finished: phaseName("1"), next: phaseName("2") }), "s"), { ...running, finished: ["1"], phase: "2", rest: false, spent: [entry] });
    assert.deepEqual(lifeOf(apply(gate, { kind: "phase-ended", id: "s", next: null }), "s"), { ...running, rest: true, spent: [entry] });
  });

  it("owes a phase's gate on a phase-ended that says so, and takes it off at the next phase-ended or phase-skipped", () => {
    const spent = { step: phaseStep(phaseName("1")), points: 0.5, model: "sonnet" };
    const owed = apply(of({ s: rec({ ...running, place: "gate", rest: true }) }), { kind: "phase-ended", id: "s", spent, next: null, gateOwed: true });
    assert.deepEqual(lifeOf(owed, "s"), { ...running, rest: true, gateOwed: true, spent: [{ ...spent, id: "runner-1" }] });
    const next = { ...running, finished: ["1"], phase: "2", rest: false, spent: [{ ...spent, id: "runner-1" }] };
    assert.deepEqual(lifeOf(apply(owed, { kind: "phase-ended", id: "s", spent, finished: phaseName("1"), next: phaseName("2") }), "s"), { ...next, spent: [...next.spent, { ...spent, id: "runner-2" }] });
    assert.deepEqual(lifeOf(apply(owed, { kind: "phase-skipped", id: "s", finished: phaseName("1"), next: phaseName("2") }), "s"), next);
  });

  it("records a step's spend in any status, and a session once, and names each spent entry after its writer, one above that writer's highest, and keeps an id an entry comes with", () => {
    const retro = { step: "retro" as const, points: 0, usd: 0, skipped: "skipRetro", exit: 0 };
    let at = apply(of({ s: rec(done) }), { kind: "spend-recorded", id: "s", spent: retro });
    assert.deepEqual(lifeOf(at, "s"), { ...done, spent: [{ ...retro, id: "runner-1" }] });
    at = apply(at, { kind: "session-added", id: "s", session: "sess-9" });
    at = apply(at, { kind: "session-added", id: "s", session: "sess-9" });
    assert.deepEqual(lifeOf(at, "s"), { ...done, spent: [{ ...retro, id: "runner-1" }], sessions: ["sess-9"] });
    const step = { step: "rebase" as const, points: 1 };
    let named = of({ s: rec({ ...running, place: "phase-over", spent: [{ ...step, id: "runner-4" }, { ...step, id: "watcher-1" }, { ...step, id: "runner-carryover-9" }, step] }) });
    named = apply(named, { kind: "spend-recorded", id: "s", spent: step }, "runner");
    named = apply(named, { kind: "phase-ended", id: "s", spent: step, next: null }, "watcher");
    named = apply(named, { kind: "spend-recorded", id: "s", spent: step }, "auditor");
    named = apply(named, { kind: "spend-recorded", id: "s", spent: { ...step, id: "runner-2" } }, "user");
    assert.deepEqual(
      lifeOf(named, "s").spent?.map((entry) => entry.id),
      ["runner-4", "watcher-1", "runner-carryover-9", undefined, "runner-5", "watcher-2", "auditor-1", "runner-2"],
    );
  });

  it("corrects a session named by mistake in place, with its spent entry's dollars, and refuses a session or entry it cannot find", () => {
    const entry = { step: "phase 1" as const, id: "session-1", usd: 0.4 };
    const from = of({ s: rec({ ...done, sessions: ["a", "wrong", "b"], spent: [entry, { step: "rebase", id: "session-2", usd: 0 }] }) });
    const fixed = apply(from, { kind: "session-corrected", id: "s", from: "wrong", to: "right", spent: { id: "session-1", usd: 12 } }, "user");
    assert.deepEqual(lifeOf(fixed, "s"), { ...done, sessions: ["a", "right", "b"], spent: [{ ...entry, usd: 12 }, { step: "rebase", id: "session-2", usd: 0 }] });
    assert.deepEqual(
      [
        refusal(from, { kind: "session-corrected", id: "s", from: "none", to: "right" }),
        refusal(from, { kind: "session-corrected", id: "s", from: "wrong", to: "a" }),
        refusal(from, { kind: "session-corrected", id: "s", from: "wrong", to: "right", spent: { id: "session-9", usd: 1 } }),
      ],
      [
        "story s: session-corrected refused: no session none to correct",
        "story s: session-corrected refused: session a is named already",
        "story s: session-corrected refused: no spent entry session-9",
      ],
    );
  });

  it("records a refill's outcome on the day it is applied, holds a story and lifts the hold, stops a story and clears the stop, counting its stops, takes it up once, and sets and clears its `skipRetro`", () => {
    let at = apply(of({ s: rec(finishing) }), { kind: "refill-recorded", id: "s", written: 4, auto: 3 });
    assert.deepEqual(lifeOf(at, "s"), { ...finishing, refill: { at: "2026-12-07", written: 4, auto: 3 } });
    at = apply(of({ s: rec(running), b: rec(running) }), { kind: "held", id: "s", for: "b", paths: ["x.ts"], why: "drift" });
    assert.deepEqual(lifeOf(at, "s"), { ...running, held: { by: "b", paths: ["x.ts"], why: "drift", at: "2026-12-07" } });
    at = apply(at, { kind: "hold-lifted", id: "s" });
    assert.deepEqual(lifeOf(at, "s"), running);
    at = apply(of({ s: rec(planned) }), { kind: "stopped", id: "s", reason: "a decision is open" }, "watcher");
    assert.deepEqual(lifeOf(at, "s"), { ...planned, stops: 1, stop: { reason: "a decision is open", at: AT } });
    at = apply(at, { kind: "stop-cleared", id: "s" }, "user");
    assert.deepEqual(lifeOf(at, "s"), { ...planned, stops: 1 });
    at = apply(at, { kind: "stopped", id: "s", reason: "verify failed" }, "runner", LATER);
    assert.deepEqual(lifeOf(at, "s"), { ...planned, stops: 2, stop: { reason: "verify failed", at: LATER } });
    at = apply(of({ s: rec(todo) }), { kind: "taken-up", id: "s", at: T0 });
    assert.deepEqual(lifeOf(at, "s"), { status: "todo", takenUp: T0 });
    at = apply(at, { kind: "taken-up", id: "s", at: LATER });
    assert.deepEqual(lifeOf(at, "s"), { status: "todo", takenUp: T0 });
    at = apply(of({ s: rec(running) }), { kind: "skip-retro-set", id: "s", on: true }, "ui");
    assert.deepEqual(at, of({ s: rec(running, { skipRetro: true }) }));
    at = apply(at, { kind: "skip-retro-set", id: "s", on: false }, "ui");
    assert.deepEqual(at, of({ s: rec(running) }));
  });

  it("marks a story last and takes the mark off, leaving no key, so a record with none reads as before", () => {
    let at = apply(of({ s: rec(todo) }), { kind: "last-set", id: "s", on: true }, "ui");
    assert.deepEqual(at, of({ s: rec(todo, { last: true }) }));
    at = apply(at, { kind: "last-set", id: "s", on: false }, "user");
    assert.deepEqual(at, of({ s: rec(todo) }));
    assert.equal(Object.hasOwn(at.stories[storyId("s")]!, "last"), false);
  });

  it("sets a cut and a pause beside the life, which the runner's life commands leave as they are, and takes each off with no key left", () => {
    const mark = { reason: "scope grew", rest: "drop", by: "user", at: AT, phase: "2" } as const;
    let at = apply(of({ s: rec(running) }), { kind: "cut-set", id: "s", mark }, "user");
    at = apply(at, { kind: "pause-set", id: "s", on: true }, "ui");
    assert.deepEqual(at, of({ s: rec(running, { cut: mark, paused: { by: "ui", at: AT } }) }));
    at = apply(at, { kind: "moved", id: "s", event: "phase-launched" }, "runner");
    assert.deepEqual([at.stories[storyId("s")]!.cut, at.stories[storyId("s")]!.paused], [mark, { by: "ui", at: AT }]);
    at = apply(at, { kind: "pause-set", id: "s", on: true, now: true }, "user");
    assert.deepEqual(at.stories[storyId("s")]!.paused, { by: "user", at: AT, now: true });
    at = apply(apply(at, { kind: "cut-cleared", id: "s" }, "runner"), { kind: "pause-set", id: "s", on: false }, "user");
    assert.deepEqual([Object.hasOwn(at.stories[storyId("s")]!, "cut"), Object.hasOwn(at.stories[storyId("s")]!, "paused")], [false, false]);
  });

  it("records an abort for the runner beside the life, and on `aborted` puts the story back to todo with its stop lifted, its marks gone and its priority kept", () => {
    const mark = { reason: "wrong design", then: "requeue", retro: true, by: "user", at: AT } as const;
    const priority = { value: 2, by: "user", at: AT } as const;
    let at = apply(of({ s: rec(running, { priority, cut: { reason: "r", rest: "story", by: "user", at: AT }, paused: { by: "ui", at: AT } }) }), { kind: "abort-set", id: "s", mark }, "user");
    at = apply(at, { kind: "stopped", id: "s", reason: "a gate failed" }, "runner");
    assert.deepEqual(at.stories[storyId("s")]!.abort, mark);
    at = apply(at, { kind: "aborted", id: "s" }, "user");
    const record = at.stories[storyId("s")]!;
    assert.deepEqual([record.life.status, "stop" in record.life, "takenUp" in record.life, record.priority], ["todo", false, false, priority]);
    assert.deepEqual(["cut", "paused", "abort"].map((key) => Object.hasOwn(record, key)), [false, false, false]);
  });

  it("sets a story's and an epic's priority, to a number or to none, recording each writer", () => {
    let at = apply(NONE, { kind: "priority-set", subject: { kind: "story", id: "s" }, value: 2 }, "user");
    assert.deepEqual(at, of({ s: rec(todo, { created: AT, priority: { value: 2, by: "user", at: AT } }) }));
    at = apply(at, { kind: "priority-set", subject: { kind: "epic", id: "big.md" }, value: 1.5 }, "ui", LATER);
    assert.deepEqual(at.epics, { "big.md": { priority: { value: 1.5, by: "ui", at: LATER }, created: LATER } });
    at = apply(at, { kind: "priority-set", subject: { kind: "epic", id: "big.md" }, value: 4 }, "user");
    assert.deepEqual(at.epics, { "big.md": { priority: { value: 4, by: "user", at: AT }, created: LATER } }, "an epic's `created` stays its first write's");
    at = apply(at, { kind: "priority-set", subject: { kind: "story", id: "s" }, value: null }, "user");
    at = apply(at, { kind: "priority-set", subject: { kind: "epic", id: "big.md" }, value: null }, "user");
    assert.deepEqual(at, of({ s: rec(todo, { created: AT }) }, { "big.md": { priority: null, created: LATER } }));
    for (const by of WHOS) {
      const at = apply(NONE, { kind: "priority-set", subject: { kind: "story", id: "s" }, value: 1 }, by);
      assert.equal(at.stories[storyId("s")]!.priority?.by, by);
    }
  });

  it("refuses an epic's priority, set or taken away, from every writer but the user and the runner UI", () => {
    const subject = { kind: "epic", id: "e.md" } as const;
    const set = apply(NONE, { kind: "priority-set", subject, value: 2 }, "user");
    for (const by of WHOS.filter((who) => who !== "user" && who !== "ui")) {
      const why = (value: string): string =>
        `epic e.md: priority-set refused: ${by} may not set an epic's priority, only the user may: ask them to send \`authorize backlog priority e.md ${value}\` as a message of its own, to run \`npm run backlog -- priority e.md ${value}\` in their own terminal, or to set it in the runner UI`;
      assert.equal(refusal(set, { kind: "priority-set", subject, value: 1.5 }, by), why("1.5"));
      assert.equal(refusal(set, { kind: "priority-set", subject, value: null }, by), why("none"));
    }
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

  it("wait on the story whose branch holds the file, and become records when it is done; are refused on a done story and for the story itself", () => {
    let at = of({ run: rec(finishing), known });
    at = apply(at, { kind: "priority-staged", id: "run", story: "carry", value: 3 }, "runner-carryover");
    at = apply(at, { kind: "priority-staged", id: "run", story: "known", value: 1 }, "auditor", LATER);
    at = apply(at, { kind: "priority-staged", id: "run", story: "dropped", value: 5 }, "agent");
    at = apply(at, { kind: "priority-staged", id: "run", story: "dropped", value: null }, "agent");
    const staged = { carry: { value: 3, by: "runner-carryover" as const, at: AT }, known: { value: 1, by: "auditor" as const, at: LATER } };
    assert.deepEqual(at, of({ run: rec(finishing, { staged }), known }), "no record is made for a file main does not have");

    at = apply(apply(at, cleanup("run"), "runner", LATER), { kind: "done", id: "run" }, "runner", LATER);
    assert.deepEqual(at, of({ run: rec(merged), carry: rec(todo, { created: LATER, priority: staged.carry }), known: { ...known, priority: staged.known } }));
    assert.match(refusal(of({ run: rec(done) }), { kind: "priority-staged", id: "run", story: "carry", value: 3 }), /^story run: priority-staged refused: staged: a done story stages no priority/);
    assert.equal(refusal(of({ run: rec(running) }), { kind: "priority-staged", id: "run", story: "run", value: 3 }), "story run: priority-staged refused: staged.run: run stages its own priority");
  });
});

describe("a story marked done by hand", () => {
  const stopped: Life = { ...running, stops: 1, stop: { reason: "r", at: T0 }, spent: [{ step: phaseStep(phaseName("1")), points: 1, id: "runner-1" }], sessions: ["x"] };
  const mark = (id = "s"): Command => ({ kind: "marked-done", id, reason: "built by hand" });

  it("is done from any open status, its history and phases kept and its stop, park and phase gone, and gives each priority it staged to its story, as `done` does", () => {
    assert.deepEqual(apply(NONE, mark(), "user"), of({ s: rec({ status: "done" }, { created: AT }) }), "a story with no record");
    assert.deepEqual(apply(of({ s: rec(planned) }), mark(), "agent"), of({ s: rec({ status: "done", phases: [phaseName("1"), phaseName("2")] }) }));
    assert.deepEqual(apply(of({ s: rec(stopped) }), mark(), "user"), of({ s: rec({ status: "done", phases: [phaseName("1"), phaseName("2")], finished: [], stops: 1, spent: stopped.spent, sessions: ["x"] }) }));
    assert.deepEqual(apply(of({ s: rec(finishing) }), mark(), "user"), of({ s: rec(done) }));
    const staged = { carry: { value: 3, by: "agent" as const, at: T0 } };
    assert.deepEqual(apply(of({ s: rec(running, { staged }) }), mark(), "user"), of({ s: rec({ status: "done", phases: [phaseName("1"), phaseName("2")], finished: [] }), carry: rec(todo, { created: AT, priority: staged.carry }) }));
  });

  it("is refused on a done story and with no reason", () => {
    assert.equal(refusal(of({ s: rec(done) }), mark(), "user"), "story s: marked-done refused: `done-by-hand` can't come at `done`: the story is done");
    assert.match(refusal(NONE, { kind: "marked-done", id: "s", reason: " " }, "user"), /^story s: not a command: reason: /);
  });
});

describe("a refused command", () => {
  it("is an event that can't come where the story is, by the table", () => {
    assert.equal(refusal(NONE, { kind: "run-started", id: "s" }), "story s: run-started refused: `run-started` can't come at `waiting`: the story has no phase yet");
    assert.equal(refusal(of({ s: rec(running) }), { kind: "done", id: "s" }), "story s: done refused: `merged` can't come at `before-phase`: the story's phases are not over");
    assert.equal(refusal(of({ s: rec(done) }), { kind: "stopped", id: "s", reason: "late" }), "story s: stopped refused: `stopped` can't come at `done`: the story is done");
    assert.equal(refusal(of({ s: rec(planned) }), { kind: "phase-ended", id: "s", spent: { step: phaseStep(phaseName("1")), points: 1 }, next: null }), "story s: phase-ended refused: `phase-left` can't come at `ready`: the story's run has not started");
  });

  it("is a transition that throws for another reason, a plan with no phase or a hold for the story itself, or a record its schema refuses", () => {
    assert.equal(refusal(of({ s: rec(todo) }), { kind: "planned", id: "s", phases: [], small: false }), "story s: planned refused: s: a plan with no phase");
    assert.equal(refusal(of({ s: rec(running) }), { kind: "held", id: "s", for: "s", paths: [], why: "footprint" }), "story s: held refused: s: a story is never held for itself");
    const records = of({ s: rec(planned), b: rec(running) });
    assert.match(refusal(records, { kind: "held", id: "s", for: "b", paths: ["x.ts"], why: "drift" }), /^story s: held refused: life\.held\.why: /);
    const stopped = apply(records, { kind: "stopped", id: "s", reason: "stopped" });
    assert.match(refusal(stopped, { kind: "held", id: "s", for: "b", paths: [], why: "footprint" }, "runner", LATER), /^story s: held refused: life\.held: held on 2026-12-08, after the stop/);
  });

  it("is one by a writer the store does not know, or at a time that is none", () => {
    const records = of({ s: rec(planned) });
    assert.equal(refusal(records, { kind: "run-started", id: "s" }, "planner"), 'story s: run-started refused: by "planner" is not one of user, ui, agent, runner, runner-carryover, auditor, watcher, session');
    assert.equal(refusal(records, { kind: "priority-set", subject: { kind: "epic", id: "e.md" }, value: 1 }, ""), 'epic e.md: priority-set refused: by "" is not one of user, ui, agent, runner, runner-carryover, auditor, watcher, session');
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

  it("is a problem across the open stories that the command adds, never one that was there before", () => {
    const held = { paths: ["x.ts"], why: "footprint" as const, at: "2026-12-01" };
    const chain = of({ a: rec({ ...planned, held: { ...held, by: "b" } }), b: rec({ ...planned, held: { ...held, by: "c" } }), c: rec(planned) });
    assert.equal(refusal(chain, { kind: "held", id: "c", for: "a", paths: ["y.ts"], why: "overlaps" }), "story c: held refused: a loop of holds: a waits for b waits for c waits for a");
    assert.equal(lifeOf(apply(chain, { kind: "held", id: "c", for: "d", paths: ["y.ts"], why: "overlaps" }), "c").status, "planned");

    const taken = of({ a: rec({ ...planned, takenUp: T0 }), b: rec(todo), old: rec({ ...done, takenUp: AT }) });
    assert.equal(refusal(taken, { kind: "taken-up", id: "b", at: T0 }), `story b: taken-up refused: takenUp ${T0} is shared by a, b`);
    assert.equal(lifeOf(apply(taken, { kind: "taken-up", id: "b", at: AT }), "b").takenUp, AT, "a done story's stamp is free");
    const shared = of({ a: rec({ ...planned, takenUp: T0 }), b: rec({ ...planned, takenUp: T0 }), c: rec(planned) });
    assert.equal(lifeOf(apply(shared, { kind: "run-started", id: "a" }), "a").status, "running");
    assert.equal(lifeOf(apply(shared, { kind: "stopped", id: "c", reason: "r" }), "c").stops, 1);
  });
});

/** A park as the runner sets it, two decisions open; the same park in the store; and that park with both answered. */
const newPark: NewPark = {
  at: T0,
  by: "phase",
  phase: phaseName("2"),
  decisions: [
    { n: 1, text: "1. **Which store?** Recommendation: sqlite (high).", recommendation: "sqlite", confidence: "high" },
    { n: 2, text: "2. **Which name?**", recommendation: null, confidence: null },
  ],
};
const parkSet: Park = { ...newPark, decisions: newPark.decisions.map((d) => ({ ...d })) };
const answer1 = { text: "sqlite", accepted: true, at: AT };
const answer2 = { text: "call it the store", accepted: false, at: LATER };
const liftedPark: Park = { ...parkSet, decisions: [{ ...parkSet.decisions[0]!, answer: answer1 }, { ...parkSet.decisions[1]!, answer: answer2 }], lifted: LATER };

describe("parks", () => {
  const stopped = { reason: "phase 1 failed", at: T0 };
  const hold = { by: "b", paths: ["x.ts"], why: "footprint" as const, at: "2026-12-01" };
  const story: BacklogSubject = { kind: "story", id: "s" };
  const epic: BacklogSubject = { kind: "epic", id: "e.md" };
  const answer = (subject: BacklogSubject, n: number, a: { text: string; accepted: boolean; at: string }): Command => ({ kind: "decision-answered", subject, n, ...a });

  it("are kept apart from a stop and a hold: no command that sets or clears one changes another", () => {
    const parked = of({ s: rec({ ...planned, park: parkSet }), b: rec(planned) });
    assert.deepEqual(lifeOf(apply(parked, { kind: "stopped", id: "s", reason: "r" }), "s"), { ...planned, park: parkSet, stops: 1, stop: { reason: "r", at: AT } }, "a stop on a parked story leaves the park");

    const held = of({ s: rec({ ...planned, held: hold }), b: rec(planned) });
    assert.deepEqual(lifeOf(apply(held, { kind: "parked", subject: story, park: newPark }), "s"), { ...planned, held: hold, park: parkSet }, "a park on a held story leaves the hold");

    const all = of({ s: rec({ ...planned, stops: 1, stop: stopped, held: hold, park: parkSet }), b: rec(planned) });
    assert.deepEqual(lifeOf(apply(all, { kind: "stop-cleared", id: "s" }), "s"), { ...planned, stops: 1, held: hold, park: parkSet }, "`stop-cleared` leaves the park and the hold");
    assert.deepEqual(lifeOf(apply(all, { kind: "hold-lifted", id: "s" }), "s"), { ...planned, stops: 1, stop: stopped, park: parkSet }, "`hold-lifted` leaves the park and the stop");
  });

  it("hold the story until they are taken off, and go when it is done", () => {
    const at = of({ s: rec({ ...todo, park: liftedPark }) });
    assert.equal(refusal(at, { kind: "planned", id: "s", phases: [phaseName("1")], small: false }), "story s: planned refused: `planned` can't come at `answered`: a parked story does nothing until its park is taken off");
    assert.equal(Object.hasOwn(lifeOf(apply(at, { kind: "marked-done", id: "s", reason: "built by hand" }), "s"), "park"), false);
  });

  it("are refused while one is set, on a done story, and when the decisions are not numbered from 1, and park an epic with no record, making one", () => {
    const parked = of({ s: rec({ ...todo, park: parkSet }) }, { "e.md": { priority: null, created: T0, park: parkSet } });
    assert.equal(refusal(parked, { kind: "parked", subject: story, park: newPark }), "story s: parked refused: `parked` can't come at `parked`: the story is parked already");
    assert.equal(refusal(parked, { kind: "parked", subject: epic, park: newPark }), "epic e.md: parked refused: the epic is parked already");
    assert.equal(refusal(of({ s: rec(done) }), { kind: "parked", subject: story, park: newPark }), "story s: parked refused: `parked` can't come at `done`: the story is done");
    const skips = { ...newPark, decisions: [newPark.decisions[1]!] };
    assert.equal(refusal(NONE, { kind: "parked", subject: story, park: skips }), "story s: parked refused: decision 1 of the park is numbered 2: a park numbers its decisions from 1 in order");
    assert.match(refusal(NONE, { kind: "parked", subject: story, park: { ...newPark, lifted: AT } } as unknown as Command), /^story s: not a command: park: Unrecognized key: "lifted"/);
    assert.deepEqual(apply(NONE, { kind: "parked", subject: epic, park: newPark }, "runner", LATER), of({}, { "e.md": { priority: null, created: LATER, park: parkSet } }));
  });

  it("take each answer once: a second answer to a decision, one with no decision, and one with no park are refused and change nothing", () => {
    for (const subject of [story, epic]) {
      const from = of({ s: rec({ ...running, park: parkSet }) }, { "e.md": { priority: null, created: T0, park: parkSet } });
      const once = apply(from, answer(subject, 1, answer1), "user");
      const park = subject.kind === "story" ? parkOf(lifeOf(once, "s")) : once.epics[epicFile("e.md")]!.park;
      assert.deepEqual(park, { ...parkSet, decisions: [{ ...parkSet.decisions[0]!, answer: answer1 }, parkSet.decisions[1]] }, `${subject.kind}: the answer is on its decision, the park not lifted`);
      assert.equal(refusal(once, answer(subject, 1, answer2), "user"), `${subject.kind} ${subject.id}: decision-answered refused: decision 1 is answered already`);
      assert.equal(refusal(once, answer(subject, 3, answer2), "user"), `${subject.kind} ${subject.id}: decision-answered refused: the park has no decision 3`);
    }
    assert.equal(refusal(of({ s: rec(todo) }), answer(story, 1, answer1), "user"), "story s: decision-answered refused: `last-answered` can't come at `waiting`: no decision of the story is open");
    assert.equal(refusal(NONE, answer(epic, 1, answer1), "user"), "epic e.md: decision-answered refused: the epic is not parked");
  });

  it("lift a story's park at the last answer, and remove an epic's; a story's park is cleared only once lifted", () => {
    const from = of({ s: rec({ ...running, park: parkSet }) }, { "e.md": { priority: null, created: T0, park: parkSet } });
    let at = apply(from, answer(story, 1, answer1), "user");
    at = apply(at, answer(story, 2, answer2), "user");
    assert.deepEqual(parkOf(lifeOf(at, "s")), liftedPark, "the story's park is lifted at its last answer's time");
    at = apply(at, answer(epic, 2, answer2), "user");
    assert.deepEqual(at.epics[epicFile("e.md")]!.park?.decisions[1]?.answer, answer2);
    at = apply(at, answer(epic, 1, answer1), "user");
    assert.deepEqual(at.epics[epicFile("e.md")], { priority: null, created: T0 }, "the epic's park is gone");
    assert.deepEqual(lifeOf(apply(of({ s: rec({ ...planned, park: liftedPark }) }), { kind: "park-cleared", id: "s" }), "s"), planned);
    assert.equal(refusal(of({ s: rec({ ...planned, park: parkSet }) }), { kind: "park-cleared", id: "s" }), "story s: park-cleared refused: `park-cleared` can't come at `parked`: a decision of the park is unanswered");
    assert.equal(refusal(of({ s: rec(planned) }), { kind: "park-cleared", id: "s" }), "story s: park-cleared refused: `park-cleared` can't come at `ready`: the story is not parked");
  });

  it("on a story in the cloud, are set and cleared by the watcher alone, and answered by the user", () => {
    const cloudy = of({ s: rec(running, { cloud: fired }) });
    assert.equal(refusal(cloudy, { kind: "parked", subject: story, park: newPark }, "user"), `story s: parked refused: ${CLOUD_OWNED}`);
    const parked = apply(cloudy, { kind: "parked", subject: story, park: newPark }, "watcher");
    const answered = apply(parked, answer(story, 1, answer1), "user");
    assert.deepEqual(parkOf(lifeOf(answered, "s"))?.decisions[0]?.answer, answer1);
  });
});

describe("the end's journal", () => {
  const begun = (step: (typeof JOURNAL_STEPS)[number], at = AT): Command => ({ kind: "step-begun", id: "s", step, main: `main-${step}`, tip: `tip-${step}`, at });
  const entry = (step: string, at = AT) => ({ step, main: `main-${step}`, tip: `tip-${step}`, at });

  it("records each step in order as the entry, replacing the one before", () => {
    let at = of({ s: rec(finishing) });
    for (const step of JOURNAL_STEPS) {
      at = apply(at, begun(step));
      assert.deepEqual(lifeOf(at, "s"), { ...finishing, end: entry(step) }, step);
    }
  });

  it("refuses a step before the recorded one, or on a story not finishing, takes the same step again, which replaces it, and goes when the story is done", () => {
    const at = apply(of({ s: rec(finishing) }), begun("verify"));
    assert.equal(refusal(at, begun("rebase")), "story s: step-begun refused: `rebase-begun` can't come at `merge-verify`: the end is past its rebase, and one that main makes needed again runs under the step's own entry");
    assert.deepEqual(lifeOf(apply(at, begun("verify", LATER)), "s"), { ...finishing, end: entry("verify", LATER) });
    assert.equal(refusal(of({ s: rec(running) }), begun("audit")), "story s: step-begun refused: `audit-begun` can't come at `before-phase`: the story's phases are not over");
    const ended = apply(apply(of({ s: rec(finishing) }), begun("cleanup")), { kind: "done", id: "s" });
    assert.deepEqual(lifeOf(ended, "s"), merged);
  });
});

describe("what a merge records", () => {
  const changes = { files_changed: 2, lines_added: 7, lines_removed: 3, lines_modified: 2, commits: 2, lines: { code: { added: 5, removed: 3, moved: 1 }, test: { added: 2, removed: 0, moved: 0 } } };

  it("sums the passes' waits for the merge lock, and keeps them with the merge's changes once done", () => {
    let at = apply(of({ s: rec(finishing) }), { kind: "merge-waited", id: "s", ms: 1200 });
    at = apply(at, { kind: "merge-waited", id: "s", ms: 300 });
    assert.deepEqual(lifeOf(at, "s"), { ...finishing, mergeWaitMs: 1500 });
    assert.deepEqual(lifeOf(apply(apply(at, cleanup("s")), { kind: "done", id: "s", changes }), "s"), { ...done, changes, mergeWaitMs: 1500 });
  });

  it("refuses a wait on a story not finishing, a wait below zero, and changes missing a field", () => {
    assert.equal(refusal(of({ s: rec(running) }), { kind: "merge-waited", id: "s", ms: 5 }), "story s: merge-waited refused: s is running, not finishing");
    assert.match(refusal(of({ s: rec(finishing) }), { kind: "merge-waited", id: "s", ms: -1 }), /^story s: not a command: ms: /);
    const { commits: _commits, ...partial } = changes;
    assert.match(refusal(of({ s: rec(finishing) }), { kind: "done", id: "s", changes: partial } as unknown as Command), /^story s: not a command: changes\.commits: /);
  });

  it("records neither on a story marked done, which had no merge of its own", () => {
    const waited = apply(of({ s: rec(finishing) }), { kind: "merge-waited", id: "s", ms: 40 });
    assert.deepEqual(apply(waited, { kind: "marked-done", id: "s", reason: "built by hand" }, "user"), of({ s: rec(done) }));
  });
});

/** The `cloud` of a story launched and not fired, and of one whose session runs. */
const launched: Cloud = { session: null, url: null, fired: null };
const fired: Cloud = { session: "sess-c", url: "https://claude.ai/code/sess-c", fired: T0 };
/** The `sessionBuild` part of a story claimed at `T0`. */
const claim: SessionBuild = { sessions: ["sess-h"], claimed: T0, reading: null, worktree: ".claude/worktrees/s" };

/** A command of each kind with records it applies to: story `s` in the life the kind needs, beside a planned `b`. */
type Sample = { [K in Command["kind"]]: { from: BacklogRecords; command: Extract<Command, { kind: K }>; subject?: BacklogSubject | typeof SETTINGS; by?: Who } };
const samples: Sample = (() => {
  const story = (life: Life, more: Partial<StoryRecord> = {}): BacklogRecords => of({ s: rec(life, more), b: rec(planned) });
  const spent = { step: phaseStep(phaseName("1")), points: 1 };
  const stored: BacklogRecords = { ...NONE, settings: rowsOfSettings({ ...NO_STANDING, ...NO_RUN_KEYS, ceiling: 90, stories: 2 }) };
  return {
    planned: { from: story(todo), command: { kind: "planned", id: "s", phases: [phaseName("1")], small: false } },
    moved: { from: story(running), command: { kind: "moved", id: "s", event: "phase-launched" } },
    "plan-trimmed": { from: story(planned), command: { kind: "plan-trimmed", id: "s" } },
    "run-started": { from: story(planned), command: { kind: "run-started", id: "s" } },
    "phase-started": { from: story({ ...running, place: "phase" }), command: { kind: "phase-started", id: "s" } },
    "phase-ended": { from: story({ ...running, place: "phase-over" }), command: { kind: "phase-ended", id: "s", spent, next: null } },
    "phase-skipped": { from: story({ ...running, place: "gate" }), command: { kind: "phase-skipped", id: "s", finished: phaseName("1"), next: phaseName("2") } },
    finishing: { from: story({ ...running, finished: [phaseName("1")] }), command: { kind: "finishing", id: "s" } },
    "step-begun": { from: story(finishing), command: { kind: "step-begun", id: "s", step: "audit", main: "m1", tip: "t1", at: AT } },
    "merge-waited": { from: story(finishing), command: { kind: "merge-waited", id: "s", ms: 1500 } },
    done: { from: story({ ...finishing, end: { step: "cleanup", main: "m", tip: "t", at: AT } }), command: { kind: "done", id: "s" } },
    "marked-done": { from: story(todo), command: { kind: "marked-done", id: "s", reason: "built by hand" }, by: "user" },
    "spend-recorded": { from: story(todo), command: { kind: "spend-recorded", id: "s", spent } },
    "session-added": { from: story(todo), command: { kind: "session-added", id: "s", session: "x" } },
    "session-corrected": { from: story({ ...todo, sessions: ["x"] }), command: { kind: "session-corrected", id: "s", from: "x", to: "y" } },
    "refill-recorded": { from: story(running), command: { kind: "refill-recorded", id: "s", written: 1, auto: 0 } },
    held: { from: story(todo), command: { kind: "held", id: "s", for: "b", paths: [], why: "footprint" } },
    "hold-lifted": { from: story({ ...todo, held: { by: "b", paths: [], why: "overlaps", at: "2026-12-01" } }), command: { kind: "hold-lifted", id: "s" } },
    stopped: { from: story(todo), command: { kind: "stopped", id: "s", reason: "r" } },
    "stop-cleared": { from: story({ ...todo, stops: 1, stop: { reason: "r", at: T0 } }), command: { kind: "stop-cleared", id: "s" } },
    "taken-up": { from: story(todo), command: { kind: "taken-up", id: "s", at: AT } },
    parked: { from: story(todo), command: { kind: "parked", subject: { kind: "story", id: "s" }, park: newPark } },
    "decision-answered": { from: story({ ...todo, park: parkSet }), command: { kind: "decision-answered", subject: { kind: "story", id: "s" }, n: 1, text: "yes", accepted: true, at: AT } },
    "park-cleared": { from: story({ ...todo, park: liftedPark }), command: { kind: "park-cleared", id: "s" } },
    "priority-set": { from: NONE, command: { kind: "priority-set", subject: { kind: "epic", id: "e.md" }, value: 1 }, subject: { kind: "epic", id: "e.md" }, by: "user" },
    "priority-staged": { from: story(running), command: { kind: "priority-staged", id: "s", story: "new", value: 1 } },
    "skip-retro-set": { from: story(todo), command: { kind: "skip-retro-set", id: "s", on: true } },
    "last-set": { from: story(todo), command: { kind: "last-set", id: "s", on: true } },
    "cut-set": { from: story(running), command: { kind: "cut-set", id: "s", mark: { reason: "scope grew", rest: "idea", by: "user", at: AT, now: true } } },
    "cut-cleared": { from: story(running, { cut: { reason: "r", rest: "story", by: "user", at: AT } }), command: { kind: "cut-cleared", id: "s" } },
    "pause-set": { from: story(running), command: { kind: "pause-set", id: "s", on: true } },
    "abort-set": { from: story(running), command: { kind: "abort-set", id: "s", mark: { reason: "wrong design", then: "to-idea", force: true, by: "user", at: AT } } },
    aborted: { from: story(running), command: { kind: "aborted", id: "s" } },
    resize: { from: story(todo), command: { kind: "resize", id: "s", from: 2, to: 4, reason: "the map", after: null, phase: null } },
    removed: { from: story(todo), command: { kind: "removed", subject: { kind: "story", id: "s" } } },
    "cloud-launched": { from: story(todo), command: { kind: "cloud-launched", id: "s" } },
    "cloud-fired": { from: story(todo, { cloud: launched }), command: { kind: "cloud-fired", id: "s", session: "sess-c", url: "https://claude.ai/code/sess-c", fired: T0 } },
    "cloud-stopped": { from: story(running, { cloud: fired }), command: { kind: "cloud-stopped", id: "s", reason: "r" } },
    "cloud-landing": { from: story(finishing, { cloud: fired }), command: { kind: "cloud-landing", id: "s", step: "merged" } },
    "cloud-landing-begun": { from: story(finishing, { cloud: fired }), command: { kind: "cloud-landing-begun", id: "s", step: "pushed", main: "m1", tip: "t1", at: AT } },
    "cloud-ended": { from: story(done, { cloud: fired }), command: { kind: "cloud-ended", id: "s" } },
    "cloud-copied": { from: story(todo, { cloud: fired }), command: { kind: "cloud-copied", id: "s", tip: "abc123", life: planned }, by: "watcher" },
    "session-claimed": { from: story(todo), command: { kind: "session-claimed", id: "s", session: "sess-h", worktree: ".claude/worktrees/s", reading: null }, by: "session" },
    "session-joined": { from: story(running, { sessionBuild: claim }), command: { kind: "session-joined", id: "s", session: "sess-i", reading: null }, by: "session" },
    "session-spent": { from: story(running, { sessionBuild: claim }), command: { kind: "session-spent", id: "s", spent }, by: "session" },
    "session-stopped": { from: story(running, { sessionBuild: claim }), command: { kind: "session-stopped", id: "s" }, by: "session" },
    "session-landing-failed": { from: story(running, { sessionBuild: claim }), command: { kind: "session-landing-failed", id: "s", reason: "r" }, by: "session" },
    "session-landing": { from: story(running, { sessionBuild: claim }), command: { kind: "session-landing", id: "s", step: "merged" }, by: "session" },
    "session-landing-begun": { from: story(running, { sessionBuild: claim }), command: { kind: "session-landing-begun", id: "s", step: "pushed", main: "m1", tip: "t1", at: AT }, by: "session" },
    "session-ended": { from: story(running, { sessionBuild: claim }), command: { kind: "session-ended", id: "s" }, by: "session" },
    "settings-set": { from: NONE, command: { kind: "settings-set", keys: { parallel: 2 } }, subject: SETTINGS, by: "ui" },
    "settings-stop": { from: stored, command: { kind: "settings-stop", when: "now", underWay: 0 }, subject: SETTINGS, by: "user" },
    "settings-mark": { from: stored, command: { kind: "settings-mark", key: "stopAfter", id: "s", on: true }, subject: SETTINGS, by: "user" },
    "settings-reload": { from: stored, command: { kind: "settings-reload", on: true, reason: MANUAL_RELOAD }, subject: SETTINGS, by: "user" },
    "settings-merge-counted": { from: stored, command: { kind: "settings-merge-counted" }, subject: SETTINGS },
    "settings-parallel": { from: stored, command: { kind: "settings-parallel", parallel: 0, now: true }, subject: SETTINGS, by: "user" },
    "settings-launch": { from: NONE, command: { kind: "settings-launch", flags: { stories: 1 }, reloaded: false, resumed: false, now: AT, standings: {}, stopAt: null, runCeiling: null }, subject: SETTINGS, by: "user" },
  };
})();

/** The kinds that change a story's run fields or remove its record: its session's alone while it is in the cloud. */
const RUN_KINDS = [
  "moved",
  "planned",
  "plan-trimmed",
  "run-started",
  "phase-started",
  "phase-ended",
  "phase-skipped",
  "finishing",
  "step-begun",
  "merge-waited",
  "done",
  "marked-done",
  "spend-recorded",
  "session-added",
  "session-corrected",
  "refill-recorded",
  "held",
  "hold-lifted",
  "stopped",
  "stop-cleared",
  "parked",
  "park-cleared",
  "taken-up",
  "removed",
] as const satisfies readonly Command["kind"][];

describe("a story in the cloud", () => {
  /** `records` with story `s` in the cloud, its session running. */
  const cloudy = (records: BacklogRecords): BacklogRecords => of({ ...records.stories, s: { ...records.stories[storyId("s")]!, cloud: fired } }, records.epics);
  /** `records` with no story in the cloud. */
  const grounded = (records: BacklogRecords): BacklogRecords => of(Object.fromEntries(Object.entries(records.stories).map(([name, { cloud: _cloud, ...record }]) => [name, record])), records.epics);

  it("takes a change to its run fields, or its removal, from the watcher alone", () => {
    for (const kind of RUN_KINDS) {
      const { from, command } = samples[kind];
      const inCloud = cloudy(from);
      for (const by of ["runner", "user", "ui", "agent"]) {
        assert.equal(refusal(inCloud, command, by), `story s: ${kind} refused: ${CLOUD_OWNED}`, `${kind} by ${by}`);
        assert.notDeepEqual(apply(from, command, by), from, `${kind} by ${by}, on the same story not in the cloud`);
      }
      const after = apply(inCloud, command, "watcher");
      assert.notDeepEqual(after, inCloud, `${kind} by the watcher`);
      if (kind !== "removed") assert.deepEqual(after.stories[storyId("s")]!.cloud, fired, `${kind} leaves the cloud part`);
      assert.deepEqual(grounded(after), apply(from, command, "watcher"), `${kind} does to the life what it does to a story not in the cloud`);
    }
  });

  it("takes from anyone what is not its session's: a priority, a staged one, `skipRetro`; and leaves an epic, and a story beside it, to every writer", () => {
    let at = of({ s: rec(running, { cloud: fired }) });
    at = apply(at, { kind: "priority-set", subject: { kind: "story", id: "s" }, value: 2 }, "user");
    at = apply(at, { kind: "priority-staged", id: "s", story: "carry", value: 3 }, "agent");
    at = apply(at, { kind: "skip-retro-set", id: "s", on: true }, "ui");
    const priority = { value: 2, by: "user" as const, at: AT };
    assert.deepEqual(at, of({ s: rec(running, { cloud: fired, priority, skipRetro: true, staged: { carry: { value: 3, by: "agent", at: AT } } }) }));
    const beside = of({ s: rec(running, { cloud: fired }), b: rec(planned) }, { "e.md": { priority: null, created: T0 } });
    assert.deepEqual(apply(beside, { kind: "removed", subject: { kind: "epic", id: "e.md" } }, "user").epics, {});
    assert.equal(lifeOf(apply(beside, { kind: "run-started", id: "b" }), "b").status, "running");
    assert.deepEqual(lifeOf(apply(beside, { kind: "held", id: "b", for: "s", paths: ["x.ts"], why: "footprint" }), "b"), { ...planned, held: { by: "s", paths: ["x.ts"], why: "footprint", at: "2026-12-07" } });
  });

  it("is launched held, fired, stopped, landed step by step, and ended", () => {
    const held = { by: ["b"], why: "footprint", since: T0, ceiling: 40 };
    const cloudOf = (records: BacklogRecords): Cloud | undefined => records.stories[storyId("s")]!.cloud;

    let at = apply(NONE, { kind: "cloud-launched", id: "s", held }, "user");
    assert.deepEqual(at, of({ s: rec(todo, { created: AT, cloud: { ...launched, held } }) }), "a story with no record gets one");
    at = apply(at, { kind: "cloud-launched", id: "s", held: { ...held, by: ["b", "c"], why: "hub" } }, "watcher");
    assert.deepEqual(cloudOf(at), { ...launched, held: { ...held, by: ["b", "c"], why: "hub" } }, "a later hold replaces the one before");
    assert.deepEqual(cloudOf(apply(at, { kind: "cloud-launched", id: "s" }, "watcher")), cloudOf(at), "a launch with no hold leaves a story in the cloud as it is");

    at = apply(at, { kind: "cloud-fired", id: "s", session: "sess-c", url: "https://claude.ai/code/sess-c", fired: LATER }, "watcher");
    assert.deepEqual(cloudOf(at), { ...fired, fired: LATER }, "the fire fills the session and drops the hold");

    at = apply(at, { kind: "cloud-stopped", id: "s", reason: "verify failed" }, "watcher");
    assert.deepEqual(cloudOf(at), { ...fired, fired: LATER, stop: "verify failed" });

    for (const step of LANDING_STEPS) {
      at = apply(at, { kind: "cloud-landing", id: "s", step }, "watcher");
      assert.deepEqual(cloudOf(at), { ...fired, fired: LATER, stop: "verify failed", landing: step });
    }

    const landingBegun = { step: "pushed" as const, main: "m1", tip: "t1", at: LATER };
    const beforeBegun = at;
    at = apply(at, { kind: "cloud-landing-begun", id: "s", ...landingBegun }, "watcher");
    assert.deepEqual(at, of({ s: { ...beforeBegun.stories[storyId("s")]!, cloud: { ...cloudOf(beforeBegun)!, landingBegun } } }), "`cloud-landing-begun` sets only `landingBegun`");

    at = apply(at, { kind: "cloud-ended", id: "s" }, "watcher");
    assert.deepEqual(at, of({ s: rec(todo, { created: AT }) }), "no `cloud` key is left");
    assert.deepEqual(apply(at, { kind: "cloud-ended", id: "s" }, "watcher"), at, "a story not in the cloud stays so");
    assert.deepEqual(apply(at, { kind: "cloud-launched", id: "s" }, "user"), of({ s: rec(todo, { created: AT, cloud: launched }) }), "a launch that is not held");
  });

  it("keeps the tip it copied through a held launch and a fire, which drop the run before", () => {
    const before: Cloud = { ...fired, tip: "abc123", copied: T0, stop: "a decision is open", landing: "merged", landingBegun: { step: "pushed", main: "m1", tip: "t1", at: T0 } };
    const held = { by: ["b"], why: "footprint", since: AT, ceiling: null };
    let at = apply(of({ s: rec(running, { cloud: before }) }), { kind: "cloud-launched", id: "s", held }, "user");
    assert.deepEqual(at.stories[storyId("s")]!.cloud, { ...launched, tip: "abc123", copied: T0, held });
    at = apply(of({ s: rec(running, { cloud: { ...before, held } }) }), { kind: "cloud-fired", id: "s", session: "sess-d", url: "https://claude.ai/code/sess-d", fired: LATER }, "user");
    assert.deepEqual(at.stories[storyId("s")]!.cloud, { session: "sess-d", url: "https://claude.ai/code/sess-d", fired: LATER, tip: "abc123", copied: T0 });
  });

  it("refuses a fire, a stop, a landing step and a copy for a story that is not there", () => {
    const commands: Command[] = [samples["cloud-fired"].command, samples["cloud-stopped"].command, samples["cloud-landing"].command, samples["cloud-copied"].command];
    for (const command of commands) {
      assert.equal(refusal(of({ s: rec(todo) }), command, "watcher"), `story s: ${command.kind} refused: the story is not in the cloud`);
      assert.equal(refusal(NONE, command, "watcher"), `story s: ${command.kind} refused: the story is not in the cloud`, "and for a story with no record");
    }
  });

  it("refuses a spent entry whose step no runner writes today, an older planner's included, and a `cloud` part no command writes", () => {
    for (const step of ["phse 1", "planning", "phase P1"]) {
      assert.throws(() => commandSchema.parse({ kind: "spend-recorded", id: "s", spent: { step, points: 1 } }), /not a step the runner writes/, step);
    }
    const bad = { ...fired, watcher: 12 } as unknown as Cloud;
    assert.match(refusal(of({ s: rec(todo, { cloud: bad }) }), { kind: "cloud-stopped", id: "s", reason: "r" }, "watcher"), /^story s: cloud-stopped refused: cloud: Unrecognized key: "watcher"/);
  });
});

describe("the copy of a cloud story's branch", () => {
  const priority = { value: 2, by: "user" as const, at: T0 };
  const staged = { carry: { value: 3, by: "agent" as const, at: T0 } };
  const step = (name: StoredStep, id: string): { step: StoredStep; points: number; id: string } => ({ step: name, points: 1, id });
  /** The run on the branch: two phases in, with the session's entries. */
  const branch: Life = { ...running, phase: phaseName("2"), finished: [phaseName("1")], sessions: ["sess-c"], takenUp: T0, spent: [step("planning", "runner-1"), step("phase 1", "runner-2")], stops: 1 };
  const copy = (tip: string, life: Life): Command => ({ kind: "cloud-copied", id: "s", tip, life });

  it("sets the run fields whole, and keeps the priority, `skipRetro`, the staged priorities and the rest of `cloud`", () => {
    const store: Life = { ...planned, held: { by: "b", paths: ["x.ts"], why: "footprint", at: "2026-12-01" }, stop: { reason: "old", at: T0 }, stops: 4, spent: [step("planning", "runner-1")] };
    const cloud: Cloud = { ...fired, tip: "old111", copied: T0, stop: "a stop", landing: "merged" };
    const at = apply(of({ s: rec(store, { priority, skipRetro: true, staged, cloud }), b: rec(planned) }), copy("new222", branch), "watcher", LATER);
    assert.deepEqual(at.stories[storyId("s")], rec(branch, { priority, skipRetro: true, staged, cloud: { ...cloud, tip: "new222", copied: LATER } }));
    assert.deepEqual(at.stories[storyId("b")], rec(planned));
  });

  it("keeps the store's own spent entries, after the branch's", () => {
    const landing = { ...step("rebase", "watcher-1"), usd: 0.5 };
    const store: Life = { ...running, spent: [step("planning", "runner-1"), landing, step("optimize", "watcher-2")] };
    let at = apply(of({ s: rec(store, { cloud: fired }) }), copy("new222", branch), "watcher");
    assert.deepEqual(lifeOf(at, "s"), { ...branch, spent: [step("planning", "runner-1"), step("phase 1", "runner-2"), landing, step("optimize", "watcher-2")] });

    at = apply(at, { kind: "spend-recorded", id: "s", spent: { step: "rebase", points: 2 } }, "watcher");
    const next: Life = { ...branch, spent: [...branch.spent!, step("phase 2", "runner-3")] };
    at = apply(at, copy("new333", next), "watcher");
    assert.deepEqual(
      lifeOf(at, "s").spent?.map((entry) => entry.id),
      ["runner-1", "runner-2", "runner-3", "watcher-1", "watcher-2", "watcher-3"],
    );
    assert.deepEqual(lifeOf(at, "s").spent?.at(-1), { step: "rebase", points: 2, id: "watcher-3" });
  });

  it("is refused for a tip copied before, whatever run the second copy carries, leaving the record as after the first", () => {
    let at = apply(NONE, { kind: "cloud-launched", id: "s" }, "watcher");
    at = apply(at, { kind: "spend-recorded", id: "s", spent: { step: "rebase", points: 1 } }, "watcher");
    at = apply(at, copy("new222", branch), "watcher");
    assert.deepEqual(at, of({ s: rec({ ...branch, spent: [...branch.spent!, step("rebase", "watcher-1")] }, { created: AT, cloud: { ...launched, tip: "new222", copied: AT } }) }));

    const again: Life[] = [branch, { ...branch, phase: phaseName("1") }];
    for (const life of again) assert.equal(refusal(at, copy("new222", life), "watcher"), "story s: cloud-copied refused: tip new222 is copied already");
  });

  it("keeps a user's answers to the store's park through a copy of the same park, and takes a new park whole", () => {
    let at = apply(of({ s: rec(running, { cloud: fired }) }), { kind: "parked", subject: { kind: "story", id: "s" }, park: newPark }, "watcher");
    at = apply(at, { kind: "decision-answered", subject: { kind: "story", id: "s" }, n: 1, ...answer1 }, "user");
    const answered = parkOf(lifeOf(at, "s"));
    at = apply(at, copy("new222", { ...branch, park: parkSet }), "watcher");
    assert.deepEqual(parkOf(lifeOf(at, "s")), answered, "the answer stays");

    at = apply(at, { kind: "decision-answered", subject: { kind: "story", id: "s" }, n: 2, ...answer2 }, "user");
    at = apply(at, copy("new333", { ...branch, park: parkSet }), "watcher");
    assert.deepEqual(parkOf(lifeOf(at, "s")), liftedPark, "the answers and `lifted` stay");

    const fresh: Park = { ...parkSet, at: LATER, phase: phaseName("2") };
    at = apply(at, copy("new444", { ...branch, park: fresh }), "watcher");
    assert.deepEqual(parkOf(lifeOf(at, "s")), fresh, "a new park replaces the answered one");
  });

  it("keeps the end fields the store set through a copy that lacks them, gives way to the copy's own, and keeps them only where the copy's status holds them", () => {
    const end = { step: "verify" as const, main: "m1", tip: "t1", at: AT };
    /** A finishing cloud story whose watcher recorded the end's journal entry. */
    const ending = (): BacklogRecords => {
      let at = of({ s: rec(finishing, { cloud: fired }) });
      at = apply(at, { kind: "step-begun", id: "s", ...end }, "watcher");
      assert.deepEqual(lifeOf(at, "s"), { ...finishing, end });
      return at;
    };
    const copied: Life = { ...finishing, sessions: ["sess-c"] };
    assert.deepEqual(lifeOf(apply(ending(), copy("new222", copied), "watcher"), "s"), { ...copied, end });
    const own: Life = { ...finishing, end: { step: "cleanup" as const, main: "m2", tip: "t2", at: LATER } };
    assert.deepEqual(lifeOf(apply(ending(), copy("new222", own), "watcher"), "s"), own);
    assert.deepEqual(lifeOf(apply(ending(), copy("new222", done), "watcher"), "s"), done);
    assert.deepEqual(lifeOf(apply(ending(), copy("new222", branch), "watcher"), "s"), branch);
  });

  it("is refused from any writer but the watcher, and when the record it makes is none: a hold for the story itself, a done story that stages a priority", () => {
    const at = of({ s: rec(running, { cloud: fired }) });
    for (const by of WHOS.filter((who) => who !== "watcher")) assert.equal(refusal(at, copy("new222", branch), by), "story s: cloud-copied refused: only the watcher copies a cloud story's run", by);
    const withStaged = of({ s: rec(running, { cloud: fired, staged }) });
    assert.equal(refusal(withStaged, copy("new222", { ...running, held: { by: "s", paths: [], why: "drift", at: "2026-12-07" } }), "watcher"), "story s: cloud-copied refused: life.held.by: s is held for itself");
    assert.match(refusal(withStaged, copy("new222", done), "watcher"), /^story s: cloud-copied refused: staged: a done story stages no priority/);
    assert.match(refusal(withStaged, { kind: "cloud-copied", id: "s", tip: "new222", life: { status: "planned" } } as unknown as Command, "watcher"), /^story s: not a command: life\.phases: /);
  });
});

describe("a story claimed by a session build", () => {
  const reading = { used: 0.4, resets_at: LATER };

  it("takes a change to its run fields, or its removal, from the claim's own commands alone", () => {
    for (const kind of RUN_KINDS) {
      const { from, command } = samples[kind];
      const claimed = of({ ...from.stories, s: { ...from.stories[storyId("s")]!, sessionBuild: claim } }, from.epics);
      for (const by of ["runner", "user", "ui", "agent", "watcher"]) assert.equal(refusal(claimed, command, by), `story s: ${kind} refused: ${SESSION_OWNED}`, `${kind} by ${by}`);
      const after = apply(claimed, command, "session");
      if (kind !== "removed") assert.deepEqual(after.stories[storyId("s")]!.sessionBuild, claim, `${kind} leaves the part`);
    }
  });

  it("moves a todo story to phase 1, started and taken up, with the session; a planned one starts; a running one keeps its phase", () => {
    const command: Command = { kind: "session-claimed", id: "s", session: "sess-h", worktree: ".claude/worktrees/s", reading, forced: { by: ["a"], why: "a is idle" } };
    const fromTodo = apply(of({ s: rec(todo) }), command, "session");
    assert.deepEqual(fromTodo.stories[storyId("s")]!, rec({ status: "running", place: "in-session", phases: [phaseName("1")], phase: phaseName("1"), rest: true, finished: [], takenUp: AT, sessions: ["sess-h"] }, { sessionBuild: { sessions: ["sess-h"], claimed: AT, reading, worktree: ".claude/worktrees/s", forced: { by: ["a"], why: "a is idle" } } }));
    assert.deepEqual(lifeOf(apply(of({ s: rec(planned) }), command, "session"), "s"), { ...planned, status: "running", place: "in-session", rest: true, finished: [], takenUp: AT, sessions: ["sess-h"] });
    const resumed: Life = { ...running, phase: phaseName("2"), takenUp: T0, sessions: ["sess-0"] };
    assert.deepEqual(lifeOf(apply(of({ s: rec(resumed) }), command, "session"), "s"), { ...resumed, place: "in-session", rest: true, sessions: ["sess-0", "sess-h"] });
  });

  it("refuses a claim on a story in the cloud, one claimed already, and a done one, and a part's change on a story no session has claimed", () => {
    const command = samples["session-claimed"].command;
    assert.equal(refusal(of({ s: rec(running, { cloud: fired }) }), command, "session"), "story s: session-claimed refused: the story is in the cloud");
    assert.equal(refusal(of({ s: rec(running, { sessionBuild: claim }) }), command, "session"), "story s: session-claimed refused: the story is claimed already, by session sess-h");
    assert.equal(refusal(of({ s: rec(done) }), command, "session"), "story s: session-claimed refused: `claimed` can't come at `done`: the story is done");
    for (const kind of ["session-joined", "session-spent", "session-stopped", "session-landing-failed", "session-landing", "session-landing-begun"] as const) {
      assert.equal(refusal(of({ s: rec(running) }), samples[kind].command, "session"), `story s: ${kind} refused: the story is not claimed by a session build`);
    }
  });

  it("adds a session with a fresh reading and clears `stopped`; a spend's `after` becomes the reading; a stop, a landing and an end", () => {
    let at = of({ s: rec(running, { sessionBuild: { ...claim, stopped: T0 } }) });
    at = apply(at, { kind: "session-joined", id: "s", session: "sess-i", reading }, "session");
    assert.deepEqual(at.stories[storyId("s")]!.sessionBuild, { ...claim, sessions: ["sess-h", "sess-i"], reading });
    assert.deepEqual(lifeOf(at, "s").sessions, ["sess-i"]);
    const after = { used: 0.5, resets_at: LATER };
    at = apply(at, { kind: "session-spent", id: "s", spent: { step: phaseStep(phaseName("1")), before: reading, after, usd: 4 } }, "session");
    assert.deepEqual(lifeOf(at, "s").spent, [{ id: "session-1", step: phaseStep(phaseName("1")), before: reading, after, usd: 4, sessionBuild: true }]);
    assert.deepEqual(at.stories[storyId("s")]!.sessionBuild!.reading, after);
    at = apply(at, { kind: "session-stopped", id: "s" }, "session", LATER);
    at = apply(at, { kind: "session-landing-begun", id: "s", step: "merged", main: "m1", tip: "t1", at: LATER }, "session");
    at = apply(at, { kind: "session-landing", id: "s", step: "merged" }, "session");
    at = apply(at, { kind: "session-landing-failed", id: "s", reason: "the push failed" }, "session");
    assert.deepEqual(at.stories[storyId("s")]!.sessionBuild, { ...claim, sessions: ["sess-h", "sess-i"], reading: after, stopped: LATER, landingBegun: { step: "merged", main: "m1", tip: "t1", at: LATER }, landing: "merged", stop: "the push failed" });
    at = apply(at, { kind: "session-ended", id: "s" }, "session");
    assert.equal(Object.hasOwn(at.stories[storyId("s")]!, "sessionBuild"), false);
    assert.deepEqual(lifeOf(at, "s").status, "running", "the life stays at its phase");
  });
});

describe("the union of commands", () => {
  it("has a sample of every kind, and each applies through the store's rules", () => {
    assert.deepEqual(Object.keys(samples).sort(), [...COMMAND_KINDS].sort());
    for (const kind of COMMAND_KINDS) {
      const { from, command, subject, by } = samples[kind];
      const before = structuredClone(from);
      const r = backlogRules.apply(from, command, { by: by ?? "runner", at: AT });
      assert.deepEqual(r.ok && r.subject, subject ?? { kind: "story", id: "s" }, r.ok ? kind : r.refusal);
      assert.deepEqual(from, before, `${kind} left its input as it was`);
      assert.notDeepEqual(r.ok && r.records, from, `${kind} changed a record`);
      assert.deepEqual(commandSchema.parse(JSON.parse(JSON.stringify(command))), command, `${kind} survives a round trip through JSON`);
    }
  });

  /** The shape a store asks of its rules, written out here so that `tsc` holds `backlogRules` to it. */
  type Records<S, E> = { stories: Record<string, S>; epics: Record<string, E>; settings: Record<string, unknown> };
  type Applied<S, E> = { ok: true; records: Records<S, E>; subject: { kind: "story" | "epic" | "settings"; id: string } } | { ok: false; refusal: string };
  type StoreRules<S, E, C> = {
    story(id: string, value: unknown): S;
    epic(file: string, value: unknown): E;
    setting(key: string, value: unknown): unknown;
    apply(records: Records<S, E>, command: C, ctx: { by: string; at: string }): Applied<S, E>;
  };

  it("parses stored records through the store's rules", () => {
    const rules: StoreRules<StoryRecord, EpicRecord, Command> = backlogRules;
    assert.deepEqual(rules.story("s", rec(running)), rec(running));
    assert.deepEqual(rules.epic("e.md", { priority: null, created: null }), { priority: null, created: null });
    assert.throws(() => rules.story("s", { life: { status: "planned" } }), /^Error: story s: /);
    assert.equal(rules.setting("parallel", 2), 2);
    assert.throws(() => rules.setting("parallel", 9), /parallel must be/);
    assert.throws(() => rules.setting("later", true));
  });
});
