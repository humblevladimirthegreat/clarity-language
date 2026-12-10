import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, it } from "node:test";

import { type Story, writeStory } from "./backlog.ts";
import { storyStateFile } from "./plan-paths.ts";
import {
  addCloudLog,
  addCost,
  addFinished,
  addSession,
  addSpent,
  backlogProblems,
  clearStop,
  holdFor,
  liftHold,
  type Life,
  markStarted,
  markTrimmed,
  MERGE_STEPS,
  mergeProgress,
  type Finishing,
  nextPhaseOf,
  parseRun,
  recordStop,
  runSchema,
  saveParts,
  setRefill,
  setSpentExit,
  setSpentModel,
  type StoryRun,
  takeUp,
  toDone,
  toMergeStep,
  toFinishing,
  toPhase,
  toPlanned,
  toRunning,
  type Todo,
} from "./run-queue-life.ts";
import { loadRun } from "./run-queue-load.ts";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const NOW = new Date("2026-12-07T10:00:00.000Z");

const spec = (id: string): StoryRun["spec"] => ({ id, after: [], related: [], epic: null, priority: null, size: null, defer_until: null, body: "Body.\n" });
const run = <L extends Life>(id: string, life: L): StoryRun<L> => ({ id, spec: spec(id), life });
/** A run with a life no variant may allow, to show the parse refusing it. */
const raw = (id: string, life: Record<string, unknown>): unknown => ({ id, spec: spec(id), life });
const issues = (value: unknown): string[] => {
  const r = parseRun(ROOT, "s", value);
  return r.ok ? [] : r.problem.issues;
};

describe("the lifecycle schema", () => {
  it("refuses a hold on the story itself", () => {
    assert.deepEqual(issues(run("s", { status: "running", phases: ["1"], phase: "1", rest: false, finished: [], held: { by: "s", paths: [], why: "drift", at: "2026-12-07" } })), ["held.by: s is held for itself"]);
  });

  it("takes a stop recorded while held, and refuses a hold recorded after a stop", () => {
    const held = { by: "b", paths: ["x.ts"], why: "footprint" as const, at: "2026-12-07" };
    assert.deepEqual(issues(run("s", { status: "planned", phases: ["1"], phase: "1", held, stop: { reason: "stopped", at: "2026-12-07T12:00:00.000Z" } })), []);
    assert.deepEqual(issues(run("s", { status: "planned", phases: ["1"], phase: "1", held, stop: { reason: "stopped", at: "2026-12-06T12:00:00.000Z" } })), ["held: held on 2026-12-07, after the stop recorded at 2026-12-06T12:00:00.000Z: a stopped story is not held"]);
  });

  it("holds each status to its own fields", () => {
    assert.deepEqual(issues(raw("s", { status: "todo", phase: "1" })), ['(root): Unrecognized key: "phase"']);
    assert.match(issues(raw("s", { status: "running", phases: ["1"] }))[0]!, /^phase: /);
    assert.match(issues(raw("s", { status: "finishing", held: { by: "b", paths: [], why: "drift", at: "2026-12-07" } }))[0]!, /^held\.why: /);
    assert.match(issues(run("s", { status: "done", stop: { reason: "r", at: "2026-12-07T00:00:00.000Z" } }))[0]!, /Unrecognized key: "stop"/);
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
    const planned = toPlanned(todo, { phases: ["P1", "P2"], small: false });
    const running = addFinished(toRunning(planned), "P1");
    const moved = nextPhaseOf(running, [{ name: "P1", kind: "units", units: 2, wave: 2 }, { name: "P2", kind: "units", units: 1, wave: 1 }]);
    assert.ok(moved);
    assert.deepEqual([moved.life.phase, moved.life.rest, moved.life.finished], ["P2", false, ["P1"]]);
    assert.equal(nextPhaseOf(addFinished(moved, "P2"), [{ name: "P1", kind: "units", units: 2, wave: 2 }, { name: "P2", kind: "units", units: 1, wave: 1 }]), null);
    const drifted = holdFor(moved, "b", ["x.ts"], "drift", NOW);
    const finishing = toFinishing(drifted);
    assert.equal(finishing.life.held, undefined);
    const done = toDone({ ...finishing, life: { ...finishing.life, merge: "cleaned" } });
    steps.push(todo, planned, running, moved, drifted, finishing, done);
    for (const step of steps) assert.deepEqual(issues(step), [], step.life.status);
    assert.deepEqual(Object.keys(done.life).sort(), ["finished", "phases", "status", "takenUp"]);
    assert.deepEqual(saveParts(done), { status: "done", state: { takenUp: "2026-12-07T10:00:00.000Z", phases: ["P1", "P2"], finished: ["P1"] } });
  });

  it("hold, lift, stop and clear on the open variants", () => {
    const finishing = run<Finishing>("s", { status: "finishing", merge: "rebased" });
    const held = holdFor(finishing, "b", ["x.ts"], "overlaps", NOW);
    assert.deepEqual(held.life.held, { by: "b", paths: ["x.ts"], why: "overlaps", at: "2026-12-07" });
    // @ts-expect-error a drift hold on a finishing run: its phases are done, so only a planning hold may be on it
    holdFor(finishing, "b", [], "drift", NOW);
    assert.throws(() => holdFor(finishing, "s", [], "footprint", NOW), /never held for itself/);
    assert.equal(liftHold(held).life.held, undefined);
    const stopped = recordStop(held, "the merge failed", NOW, true);
    assert.deepEqual(stopped.life.stop, { reason: "the merge failed", at: NOW.toISOString(), parked: true });
    assert.deepEqual(issues(stopped), []);
    assert.equal(clearStop(stopped).life.stop, undefined);
  });

  it("plan again, keeping the trim and dropping an old small mark", () => {
    const planned = markTrimmed(toPlanned(run<Todo>("s", { status: "todo", sessions: ["a"] }), { phases: ["P1"], small: true }));
    const again = toPlanned(planned, { phases: ["P1", "P2"], small: false });
    assert.deepEqual(again.life, { status: "planned", sessions: ["a"], trimmed: true, phases: ["P1", "P2"], phase: "P1", rest: false });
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
    const planned = toPlanned(todo, { phases: ["P1"], small: false, carryover: "s-rest" });
    assert.deepEqual([planned.life.stops, planned.life.carryover], [1, "s-rest"]);
    const again = toPlanned(planned, { phases: ["P1", "P2"], small: false });
    assert.equal(again.life.carryover, "s-rest");
    assert.equal(toPlanned(planned, { phases: ["P1"], small: false, carryover: "s-more" }).life.carryover, "s-more");
    const running = toRunning(again);
    const finishing = toFinishing(running);
    const done = toDone({ ...finishing, life: { ...finishing.life, merge: "cleaned" } });
    for (const step of [again, running, finishing, done]) {
      assert.deepEqual([step.life.stops, step.life.carryover], [1, "s-rest"], step.life.status);
      assert.deepEqual(issues(step), [], step.life.status);
    }
  });

  it("record a phase's start, cost, next phase, refill and merge step, each a value the schema takes", () => {
    const running = toRunning(toPlanned(run<Todo>("s", { status: "todo" }), { phases: ["P1", "P2"], small: false }));
    const started = markStarted(running);
    assert.equal(started.life.rest, true);
    const costed = addCost(started, { phase: "P1", units: 2, delta: 3 });
    assert.deepEqual(costed.life.costs, [{ phase: "P1", units: 2, delta: 3 }]);
    const moved = toPhase(costed, "P2");
    assert.deepEqual([moved.life.phase, moved.life.rest], ["P2", false]);
    const finishing = toMergeStep(setRefill(toFinishing(moved), { at: "2026-12-07", written: 1, auto: 0 }), "merged");
    assert.deepEqual([finishing.life.merge, finishing.life.refill], ["merged", { at: "2026-12-07", written: 1, auto: 0 }]);
    for (const step of [started, costed, moved, finishing]) assert.deepEqual(issues(step), [], step.life.status);
  });

  it("add the history: taken up, usage and an exit, sessions once, the cloud log's last lines", () => {
    let r: StoryRun = takeUp(run<Todo>("s", { status: "todo" }), "2026-12-07T10:00:00.000Z");
    r = addSpent(addSpent(r, { step: "plan", points: 2 }), { step: "retro", points: null, shared: true });
    assert.equal(setSpentExit(r, "plan", 0), r);
    r = setSpentExit(r, "retro", 0);
    r = addSession(addSession(addSession(r, "x"), "y"), "x");
    r = addCloudLog(addCloudLog(addCloudLog(r, "one", 2), "two", 2), "three", 2);
    assert.deepEqual(r.life, {
      status: "todo",
      takenUp: "2026-12-07T10:00:00.000Z",
      spent: [{ step: "plan", points: 2 }, { step: "retro", points: null, shared: true, exit: 0 }],
      sessions: ["x", "y"],
      cloudLog: ["two", "three"],
    });
    assert.deepEqual(issues(r), []);
  });

  it("record the conductor model on the last usage entry and on a phase's cost, each a value the schema takes", () => {
    let r: StoryRun = run<Todo>("s", { status: "todo" });
    assert.equal(setSpentModel(r, "fable"), r);
    r = setSpentModel(addSpent(addSpent(r, { step: "plan", points: 2 }), { step: "P1", points: 3, usd: 1.5 }), "fable");
    assert.deepEqual(r.life.spent, [{ step: "plan", points: 2 }, { step: "P1", points: 3, usd: 1.5, model: "fable" }]);
    assert.deepEqual(issues(r), []);
    const running = toRunning(toPlanned(run<Todo>("s", { status: "todo" }), { phases: ["P1", "P2"], small: false }));
    const costed = addCost(running, { phase: "P1", units: 2, delta: 3, model: "fable" });
    assert.deepEqual(costed.life.costs, [{ phase: "P1", units: 2, delta: 3, model: "fable" }]);
    assert.deepEqual(issues(costed), []);
    const parsed = parseRun(ROOT, "s", JSON.parse(JSON.stringify(costed)));
    assert.ok(parsed.ok && parsed.run.life.status === "running" && parsed.run.life.costs?.[0]?.model === "fable", JSON.stringify(parsed));
  });
});

describe("backlogProblems", () => {
  const held = (by: string) => ({ by, paths: [], why: "footprint" as const, at: "2026-12-07" });

  it("finds a loop of holds once, and passes over a chain into a done story", () => {
    const runs: StoryRun[] = [
      run("a", { status: "running", phases: ["1"], phase: "1", rest: false, finished: [], held: held("b") }),
      run("b", { status: "planned", phases: ["1"], phase: "1", held: held("c") }),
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

describe("loadRun", () => {
  const roots: string[] = [];
  afterEach(() => roots.splice(0).forEach((r) => rmSync(r, { recursive: true, force: true })));

  it("joins the story's status with its state file, and names the file and path a bad one fails on", () => {
    const root = mkdtempSync(join(tmpdir(), "run-life-"));
    roots.push(root);
    const story: Story = { ...spec("s"), status: "planned" };
    writeStory(root, story);
    assert.ok(!loadRun(root, "s").ok, "a planned story needs its phases");
    writeFileSync(storyStateFile(root, "s"), JSON.stringify({ phases: ["1"], phase: "1", held: { by: "b", paths: [], why: "sideways", at: "2026-12-07" } }));
    const bad = loadRun(root, "s");
    assert.ok(!bad.ok);
    assert.equal(bad.problem.file, "docs/backlog/stories/s.state.json");
    assert.match(bad.problem.issues.join("; "), /^held\.why: /);
    writeFileSync(storyStateFile(root, "s"), JSON.stringify({ phases: ["1"], phase: "1" }));
    const good = loadRun(root, "s");
    assert.ok(good.ok);
    assert.deepEqual(good.run.life, { status: "planned", phases: ["1"], phase: "1" });
    assert.equal(good.run.spec.epic, null);
    assert.equal(runSchema.safeParse(good.run).success, true);
  });

  it("mergeProgress: a merge's steps in MERGE_STEPS' order, after none", () => {
    assert.deepEqual([undefined, ...MERGE_STEPS].map(mergeProgress), [0, 1, 2, 3, 4, 5]);
    assert.equal(MERGE_STEPS[0], "unverified", "a rebase with its verify owed comes before every other step");
  });
});
