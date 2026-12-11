import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";
import { checkoutAt } from "./checkouts.ts";

import {
  addCost,
  addFinished,
  addSession,
  addSpent,
  backlogProblems,
  beginStep,
  clearReload,
  clearStop,
  holdFor,
  liftHold,
  type Life,
  markStarted,
  markTrimmed,
  nextSpentId,
  type Finishing,
  oweReload,
  parseRun,
  recordStop,
  saveParts,
  setRefill,
  type StoryRun,
  takeUp,
  toDone,
  toFinishing,
  toPhase,
  toPlanned,
  toRunning,
  type Todo,
} from "./run-queue-life.ts";
import { phaseName, storyId } from "./plan-paths.ts";

const ROOT = checkoutAt(fileURLToPath(new URL("../..", import.meta.url)));
const NOW = new Date("2026-12-07T10:00:00.000Z");

const spec = (id: string): StoryRun["spec"] => ({ id: storyId(id), after: [], related: [], epic: null, priority: null, size: null, defer_until: null, body: "Body.\n" });
const run = <L extends Life>(id: string, life: L): StoryRun<L> => ({ id, spec: spec(id), life });
/** A run with a life no variant may allow, to show the parse refusing it. */
const raw = (id: string, life: Record<string, unknown>): unknown => ({ id, spec: spec(id), life });
const issues = (value: unknown): string[] => {
  const r = parseRun(ROOT, "s", value);
  return r.ok ? [] : r.problem.issues;
};

describe("the lifecycle schema", () => {
  it("refuses a hold on the story itself", () => {
    assert.deepEqual(issues(run("s", { status: "running", phases: [phaseName("1")], phase: phaseName("1"), rest: false, finished: [], held: { by: "s", paths: [], why: "drift", at: "2026-12-07" } })), ["held.by: s is held for itself"]);
  });

  it("takes a stop recorded while held, and refuses a hold recorded after a stop", () => {
    const held = { by: "b", paths: ["x.ts"], why: "footprint" as const, at: "2026-12-07" };
    assert.deepEqual(issues(run("s", { status: "planned", phases: [phaseName("1")], phase: phaseName("1"), held, stop: { reason: "stopped", at: "2026-12-07T12:00:00.000Z" } })), []);
    assert.deepEqual(issues(run("s", { status: "planned", phases: [phaseName("1")], phase: phaseName("1"), held, stop: { reason: "stopped", at: "2026-12-06T12:00:00.000Z" } })), ["held: held on 2026-12-07, after the stop recorded at 2026-12-06T12:00:00.000Z: a stopped story is not held"]);
  });

  it("holds each status to its own fields", () => {
    assert.deepEqual(issues(raw("s", { status: "todo", phase: "1" })), ['(root): Unrecognized key: "phase"']);
    assert.match(issues(raw("s", { status: "running", phases: ["1"] }))[0]!, /^phase: /);
    assert.match(issues(raw("s", { status: "finishing", held: { by: "b", paths: [], why: "drift", at: "2026-12-07" } }))[0]!, /^held\.why: /);
    assert.match(issues(run("s", { status: "done", stop: { reason: "r", at: "2026-12-07T00:00:00.000Z" } }))[0]!, /Unrecognized key: "stop"/);
  });

  it("refuses a life that holds a cloud log, which goes to a log file instead", () => {
    assert.deepEqual(issues(raw("s", { status: "todo", cloudLog: ["a line"] })), ['(root): Unrecognized key: "cloudLog"']);
  });

  it("names the story file for a bad status, and the state file for a bad field", () => {
    const status = parseRun(ROOT, "s", raw("s", { status: "parked" }));
    assert.ok(!status.ok && status.problem.file.endsWith("s.md"), JSON.stringify(status));
    const field = parseRun(ROOT, "s", raw("s", { status: "todo", takenUp: 3 }));
    assert.ok(!field.ok && field.problem.file.endsWith("s.state.json") && field.problem.issues[0]!.startsWith("takenUp: "), JSON.stringify(field));
  });
});

describe("the transitions", () => {
  it("take a story from todo to done, each step a value the schema takes", () => {
    const steps: StoryRun[] = [];
    const todo = run("s", { status: "todo", takenUp: "2026-12-07T10:00:00.000Z" } as Todo);
    const planned = toPlanned(todo, { phases: [phaseName("1"), phaseName("2")], small: false });
    const running = addFinished(toRunning(planned), phaseName("1"));
    const moved = toPhase(running, phaseName("2"));
    assert.deepEqual([moved.life.phase, moved.life.rest, moved.life.finished], ["2", false, ["1"]]);
    const drifted = holdFor(moved, "b", ["x.ts"], "drift", NOW);
    const finishing = toFinishing(drifted);
    assert.equal(finishing.life.held, undefined);
    const done = toDone(finishing);
    steps.push(todo, planned, running, moved, drifted, finishing, done);
    for (const step of steps) assert.deepEqual(issues(step), [], step.life.status);
    assert.deepEqual(Object.keys(done.life).sort(), ["finished", "phases", "status", "takenUp"]);
    assert.deepEqual(saveParts(done), { status: "done", state: { takenUp: "2026-12-07T10:00:00.000Z", phases: ["1", "2"], finished: ["1"] } });
  });

  it("hold, lift, stop and clear on the open variants", () => {
    const finishing = run<Finishing>("s", { status: "finishing" });
    const held = holdFor(finishing, "b", ["x.ts"], "overlaps", NOW);
    assert.deepEqual(held.life.held, { by: "b", paths: ["x.ts"], why: "overlaps", at: "2026-12-07" });
    // @ts-expect-error a drift hold on a finishing run: its phases are done, so only a planning hold may be on it
    holdFor(finishing, "b", [], "drift", NOW);
    assert.throws(() => holdFor(finishing, "s", [], "footprint", NOW), /never held for itself/);
    assert.equal(liftHold(held).life.held, undefined);
    const stopped = recordStop(held, "the merge failed", NOW);
    assert.deepEqual(stopped.life.stop, { reason: "the merge failed", at: NOW.toISOString() });
    assert.deepEqual(issues(stopped), []);
    assert.equal(clearStop(stopped).life.stop, undefined);
  });

  it("plan again, keeping the trim and dropping an old small mark", () => {
    const planned = markTrimmed(toPlanned(run<Todo>("s", { status: "todo", sessions: ["a"] }), { phases: [phaseName("1")], small: true }));
    const again = toPlanned(planned, { phases: [phaseName("1"), phaseName("2")], small: false });
    assert.deepEqual(again.life, { status: "planned", sessions: ["a"], trimmed: true, phases: ["1", "2"], phase: "1", rest: false });
    assert.deepEqual(issues(again), []);
  });

  it("count each stop, keeping the count when the stop clears", () => {
    const once = clearStop(recordStop(run<Todo>("s", { status: "todo" }), "stop requested", NOW));
    assert.deepEqual([once.life.stops, once.life.stop], [1, undefined]);
    const twice = recordStop(once, "a phase failed", NOW);
    assert.equal(twice.life.stops, 2);
    assert.deepEqual(issues(twice), []);
  });

  it("record the carryover at planning, keep it when a replan hands none back, and keep it and the stops to done", () => {
    const todo = clearStop(recordStop(run<Todo>("s", { status: "todo" }), "stop requested", NOW));
    const planned = toPlanned(todo, { phases: [phaseName("1")], small: false, carryover: "s-rest" });
    assert.deepEqual([planned.life.stops, planned.life.carryover], [1, "s-rest"]);
    const again = toPlanned(planned, { phases: [phaseName("1"), phaseName("2")], small: false });
    assert.equal(again.life.carryover, "s-rest");
    assert.equal(toPlanned(planned, { phases: [phaseName("1")], small: false, carryover: "s-more" }).life.carryover, "s-more");
    const running = toRunning(again);
    const finishing = toFinishing(running);
    const done = toDone(finishing);
    for (const step of [again, running, finishing, done]) {
      assert.deepEqual([step.life.stops, step.life.carryover], [1, "s-rest"], step.life.status);
      assert.deepEqual(issues(step), [], step.life.status);
    }
  });

  it("take a phase owner's story from phase 1 to the next phase after a handoff, appending its name", () => {
    const running = toRunning(toPlanned(run<Todo>("s", { status: "todo" }), { phases: [phaseName("1")], small: false }));
    assert.deepEqual([running.life.phases, running.life.phase], [["1"], "1"]);
    const handed = toPhase(addFinished(markStarted(running), phaseName("1")), phaseName("2"));
    assert.deepEqual([handed.life.phases, handed.life.phase, handed.life.rest, handed.life.finished], [["1", "2"], "2", false, ["1"]]);
    assert.deepEqual(toPhase(handed, phaseName("2")).life.phases, ["1", "2"], "a name already there is not added again");
    assert.deepEqual(issues(handed), []);
  });

  it("record a phase's start, cost, next phase and refill, each a value the schema takes", () => {
    const running = toRunning(toPlanned(run<Todo>("s", { status: "todo" }), { phases: [phaseName("1"), phaseName("2")], small: false }));
    const started = markStarted(running);
    assert.equal(started.life.rest, true);
    const costed = addCost(started, { phase: phaseName("1"), units: 2, delta: 3 });
    assert.deepEqual(costed.life.costs, [{ phase: phaseName("1"), units: 2, delta: 3 }]);
    const moved = toPhase(costed, phaseName("2"));
    assert.deepEqual([moved.life.phase, moved.life.rest], ["2", false]);
    const finishing = setRefill(toFinishing(moved), { at: "2026-12-07", written: 1, auto: 0 });
    assert.deepEqual(finishing.life.refill, { at: "2026-12-07", written: 1, auto: 0 });
    for (const step of [started, costed, moved, finishing]) assert.deepEqual(issues(step), [], step.life.status);
  });

  it("journal the end's steps in order, a step again replacing its entry, and keep a reload owed to done", () => {
    const entry = (step: "audit" | "rebase" | "merge", at = NOW.toISOString()) => ({ step, main: `m-${step}`, tip: `t-${step}`, at });
    let finishing = run<Finishing>("s", { status: "finishing", phases: [phaseName("1")], finished: [phaseName("1")] });
    for (const step of ["audit", "rebase", "merge"] as const) {
      finishing = beginStep(finishing, entry(step));
      assert.deepEqual(finishing.life.end, entry(step), step);
      assert.deepEqual(issues(finishing), [], step);
    }
    assert.throws(() => beginStep(finishing, entry("rebase")), /^Error: s began step merge already: rebase comes before it$/);
    assert.deepEqual(beginStep(finishing, entry("merge", "2026-12-08T00:00:00.000Z")).life.end, entry("merge", "2026-12-08T00:00:00.000Z"));

    const owed = oweReload(finishing, { why: "the runner's code changed", at: NOW.toISOString() });
    const done = toDone(owed);
    assert.deepEqual(done.life, { status: "done", phases: ["1"], finished: ["1"], reloadOwed: { why: "the runner's code changed", at: NOW.toISOString() } }, "the journal entry goes, the reload owed stays");
    assert.deepEqual(issues(done), []);
    assert.deepEqual(clearReload(done).life, { status: "done", phases: ["1"], finished: ["1"] });
    assert.throws(() => clearReload(clearReload(done)), /^Error: s owes no reload$/);
  });

  it("add the history: taken up, usage, sessions once", () => {
    let r: StoryRun = takeUp(run<Todo>("s", { status: "todo" }), "2026-12-07T10:00:00.000Z");
    r = addSpent(addSpent(r, { step: "rebase", points: 2 }, "runner"), { step: "retro", points: null, shared: true }, "runner");
    r = addSession(addSession(addSession(r, "x"), "y"), "x");
    assert.deepEqual(r.life, {
      status: "todo",
      takenUp: "2026-12-07T10:00:00.000Z",
      spent: [
        { step: "rebase", points: 2, id: "runner-1" },
        { step: "retro", points: null, shared: true, id: "runner-2" },
      ],
      sessions: ["x", "y"],
    });
    assert.deepEqual(issues(r), []);
  });

  it("give a spent entry its writer's next id, counting that writer's alone, and keep the id an entry has", () => {
    const step = { step: "rebase" as const, points: 1 };
    const spent = [{ ...step, id: "runner-7" }, { ...step, id: "watcher-2" }, { ...step, id: "runner-carryover-30" }, { ...step, id: "runner-x" }, { ...step, id: "runner-" }, step];
    assert.deepEqual(
      ["runner", "watcher", "runner-carryover", "user"].map((writer) => nextSpentId(spent, writer)),
      ["runner-8", "watcher-3", "runner-carryover-31", "user-1"],
    );
    assert.equal(nextSpentId([], "runner"), "runner-1");

    let r: StoryRun = run<Todo>("s", { status: "todo", spent });
    r = addSpent(addSpent(addSpent(r, step, "watcher"), step, "watcher"), { ...step, id: "runner-3" }, "watcher");
    assert.deepEqual(
      r.life.spent?.slice(spent.length).map((entry) => entry.id),
      ["watcher-3", "watcher-4", "runner-3"],
    );
    assert.deepEqual(r.life.spent?.slice(0, spent.length), spent, "the entries before stay as they were");
    assert.deepEqual(issues(r), []);
  });

  it("record the conductor model on a phase's cost, a value the schema takes", () => {
    const running = toRunning(toPlanned(run<Todo>("s", { status: "todo" }), { phases: [phaseName("1"), phaseName("2")], small: false }));
    const costed = addCost(running, { phase: phaseName("1"), units: 2, delta: 3, model: "fable" });
    assert.deepEqual(costed.life.costs, [{ phase: phaseName("1"), units: 2, delta: 3, model: "fable" }]);
    assert.deepEqual(issues(costed), []);
    const parsed = parseRun(ROOT, "s", JSON.parse(JSON.stringify(costed)));
    assert.ok(parsed.ok && parsed.run.life.status === "running" && parsed.run.life.costs?.[0]?.model === "fable", JSON.stringify(parsed));
  });
});

describe("backlogProblems", () => {
  const held = (by: string) => ({ by, paths: [], why: "footprint" as const, at: "2026-12-07" });

  it("finds a loop of holds once, and passes over a chain into a done story", () => {
    const runs: StoryRun[] = [
      run("a", { status: "running", phases: [phaseName("1")], phase: phaseName("1"), rest: false, finished: [], held: held("b") }),
      run("b", { status: "planned", phases: [phaseName("1")], phase: phaseName("1"), held: held("c") }),
      run("c", { status: "todo", held: held("a") }),
      run("d", { status: "todo", held: held("e") }),
      run("e", { status: "done" }),
    ];
    assert.deepEqual(backlogProblems(runs), ["a loop of holds: a waits for b waits for c waits for a"]);
  });

  it("finds a takenUp two open stories share, and not one a done story shares", () => {
    const at = "2026-12-07T10:00:00.000Z";
    const runs: StoryRun[] = [run("a", { status: "todo", takenUp: at }), run("b", { status: "todo", takenUp: at }), run("c", { status: "done", takenUp: at })];
    assert.deepEqual(backlogProblems(runs), [`takenUp ${at} is shared by a, b`]);
  });
});
