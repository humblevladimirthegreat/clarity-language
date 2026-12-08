import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, it } from "node:test";

import { loadBacklog, type Story, writeStory } from "./backlog.ts";
import { storyStateFile } from "./plan-paths.ts";
import {
  addFinished,
  backlogProblems,
  clearStop,
  holdFor,
  liftHold,
  type Life,
  loadRun,
  type Merging,
  nextPhaseOf,
  parseRun,
  recordStop,
  runSchema,
  saveParts,
  type StoryRun,
  toDone,
  toMerging,
  toPlanned,
  toRunning,
  type Todo,
} from "./run-queue-life.ts";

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

describe("the tracked state files", () => {
  it("every one parses with its story file, and the open stories have no problem across them", () => {
    const files = execFileSync("git", ["ls-files", "*.state.json"], { cwd: ROOT, encoding: "utf8" }).split("\n").filter(Boolean);
    assert.ok(files.length >= 40, `only ${files.length} tracked state files`);
    for (const file of files) {
      const r = loadRun(ROOT, basename(file, ".state.json"));
      assert.ok(r.ok, r.ok ? "" : `${r.problem.file}: ${r.problem.issues.join("; ")}`);
    }
    const runs = loadBacklog(ROOT).stories.map((s) => {
      const r = loadRun(ROOT, s.id);
      assert.ok(r.ok, r.ok ? "" : `${r.problem.file}: ${r.problem.issues.join("; ")}`);
      return r.run;
    });
    assert.deepEqual(backlogProblems(runs), []);
  });
});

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
    assert.match(issues(raw("s", { status: "merging", held: { by: "b", paths: [], why: "drift", at: "2026-12-07" } }))[0]!, /^held\.why: /);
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
    const moved = nextPhaseOf(running, [{ name: "P1", units: 2 }, { name: "P2", units: 1 }]);
    assert.ok(moved);
    assert.deepEqual([moved.life.phase, moved.life.rest, moved.life.finished], ["P2", false, ["P1"]]);
    assert.equal(nextPhaseOf(addFinished(moved, "P2"), [{ name: "P1", units: 2 }, { name: "P2", units: 1 }]), null);
    const drifted = holdFor(moved, "b", ["x.ts"], "drift", NOW);
    const merging = toMerging(drifted);
    assert.equal(merging.life.held, undefined);
    const done = toDone({ ...merging, life: { ...merging.life, merge: "cleaned" } });
    steps.push(todo, planned, running, moved, drifted, merging, done);
    for (const step of steps) assert.deepEqual(issues(step), [], step.life.status);
    assert.deepEqual(Object.keys(done.life).sort(), ["finished", "phases", "status", "takenUp"]);
    assert.deepEqual(saveParts(done), { status: "done", state: { takenUp: "2026-12-07T10:00:00.000Z", phases: ["P1", "P2"], finished: ["P1"] } });
  });

  it("hold, lift, stop and clear on the open variants", () => {
    const merging = run<Merging>("s", { status: "merging", merge: "rebased" });
    const held = holdFor(merging, "b", ["x.ts"], "overlaps", NOW);
    assert.deepEqual(held.life.held, { by: "b", paths: ["x.ts"], why: "overlaps", at: "2026-12-07" });
    // @ts-expect-error a drift hold on a merging run: its phases are done, so only a planning hold may be on it
    holdFor(merging, "b", [], "drift", NOW);
    assert.throws(() => holdFor(merging, "s", [], "footprint", NOW), /never held for itself/);
    assert.equal(liftHold(held).life.held, undefined);
    const stopped = recordStop(held, "the merge failed", NOW, true);
    assert.deepEqual(stopped.life.stop, { reason: "the merge failed", at: NOW.toISOString(), parked: true });
    assert.deepEqual(issues(stopped), []);
    assert.equal(clearStop(stopped).life.stop, undefined);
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
});
