import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { describe, it } from "node:test";

import { QueueRun } from "../run-queue.ts";
import { DONE_STORIES_DIR, runLogFile, runRecordFile, runStateDir, STORIES_DIR, phaseName } from "./plan-paths.ts";
import { world } from "./run-queue-world.ts";
import { blockingDirtyPaths, reportIncidents, reportOutcome, stepCost, stepReading, storySpentLine } from "./run-queue-state.ts";
import { phaseCostSchema, stepCostSchema, phaseStep, storedStepCostSchema } from "./backlog-schemas.ts";
import { tempCheckout } from "./temp-checkout.ts";

describe("run-queue-state", () => {
  it("reads an owner's first-line outcome, bold or in backticks, and an older conductor's Outcome field", () => {
    assert.equal(reportOutcome("HANDOFF\n\n- Incidents: none\n"), "HANDOFF");
    assert.equal(reportOutcome("**DONE**: the Definition of Done holds.\n"), "DONE");
    assert.equal(reportOutcome("`PARKED`\n## Open decisions\n"), "PARKED");
    assert.equal(reportOutcome("# Phase 2\n\n**Outcome:** PARTIAL\n"), "PARTIAL");
    assert.equal(reportOutcome("- Outcome: BLOCKED\n"), "BLOCKED");
    assert.equal(reportOutcome("Phase 1 went well.\n"), null);
  });

  it("gives a story's cost in dollars, a step's own whether or not it shared the window", () => {
    const spent = [
      { step: "planning" as const, points: 2, usd: 1.25 },
      { step: phaseStep(phaseName("1")), points: 3.25, usd: 3.5, shared: true as const },
      { step: phaseStep(phaseName("2")), points: null, usd: 0, shared: true as const },
      { step: "retro" as const, points: 0.5 },
    ];
    assert.equal(storySpentLine({ id: "a", spent }), "a cost $4.75 (1 step(s) with no cost recorded, so at least that): planning $1.25, phase 1 $3.50, phase 2 $0.00, retro ?");
    assert.equal(storySpentLine({ id: "b", spent: [{ step: "planning", points: 2, usd: 2 }] }), "b cost $2.00: planning $2.00");
  });

  it("loads a step and a phase cost that hold only the old fields, or only the new ones", () => {
    const at = "2026-12-10T12:00:00.000Z";
    for (const step of [{ step: "planning", points: 2 }, { step: phaseStep(phaseName("1")), points: null, usd: 1 }, { step: "planning", before: { used: 10, resets_at: at }, after: { used: 12, resets_at: at }, usd: 1.5, model: "fable" }, { step: "retro", before: { used: 10, resets_at: null } }]) {
      assert.deepEqual(storedStepCostSchema.parse(step), step);
    }
    for (const cost of [{ phase: phaseName("1"), units: 2, delta: 3 }, { phase: phaseName("1"), units: 2, usd: 4.5, model: "opus" }, { phase: phaseName("1"), units: 2, delta: 3, usd: 4.5 }]) {
      assert.deepEqual(phaseCostSchema.parse(cost), cost);
    }
    assert.equal(storedStepCostSchema.safeParse({ step: "planning", before: { used: 10, resets_at: 1 } }).success, false, "a reading's reset time is a string");
  });

  it("keeps a usage reading on a step as its used share and its reset time as an ISO string", () => {
    assert.deepEqual(stepReading({ used: 42.5, resetsAt: 1_781_000_000 }), { used: 42.5, resets_at: "2026-06-09T10:13:20.000Z" });
    assert.deepEqual(stepReading({ used: 1, resetsAt: Number.NaN }), { used: 1, resets_at: null });
  });

  it("costs a step at what each session added during it, a resumed one included", () => {
    const before = new Map([["planner", 1.5]]);
    const after = new Map([["planner", 2.25], ["conductor", 3.004]]);
    assert.equal(stepCost(before, after), 3.75);
    assert.equal(stepCost(new Map(), new Map()), 0);
  });

  it("keeps going past the story's own record and log files on its branch, and past no other story's record file or any other file", () => {
    const root = tempCheckout("dirty-paths-");
    const own = [runRecordFile(root, "p"), runLogFile(root, "p")].map((file) => relative(root, file));
    const others = [relative(root, runRecordFile(root, "q")), `${relative(root, runStateDir(root, "p"))}/full-runs.jsonl`, `${STORIES_DIR}/p.state.json`, `${DONE_STORIES_DIR}/p.state.json`];
    const status = [...own, ...others].map((path) => ({ code: " M", path }));
    assert.deepEqual(blockingDirtyPaths(status, "p", "", root), others);
  });

  it("keeps going past the story's run-state folder, listed whole as git lists a folder it tracks nothing of, while it holds only those two files", () => {
    const root = tempCheckout("dirty-paths-");
    const dir = runStateDir(root, "p");
    const status = [{ code: "??", path: `${relative(root, dir)}/` }];
    assert.deepEqual(blockingDirtyPaths(status, "p", "", root), status.map((e) => e.path), "a folder that is not there is not passed over");
    mkdirSync(dir, { recursive: true });
    writeFileSync(runRecordFile(root, "p"), "{}\n");
    writeFileSync(runLogFile(root, "p"), "a line\n");
    assert.deepEqual(blockingDirtyPaths(status, "p", "", root), []);
    writeFileSync(join(dir, "p-phase-P1.md"), "a report\n");
    assert.deepEqual(blockingDirtyPaths(status, "p", "", root), status.map((e) => e.path), "another file in it stops the run");
  });

  it("reads a phase report's Incidents field, bold or plain, and null when it has none", () => {
    const bold = "**Outcome:** DONE\n**Units:** 2\n**Incidents:** a continuation for S2; unit S3 started again \n**Inefficient:** none\n";
    assert.equal(reportIncidents(bold), "a continuation for S2; unit S3 started again");
    assert.equal(reportIncidents("- Outcome: DONE\n- Incidents: the plan gained a phase\n- Inefficient: none\n"), "the plan gained a phase");
    assert.equal(reportIncidents("**Outcome:** DONE\n**Incidents:** none\n"), "none");
    assert.equal(reportIncidents("- Outcome: `DONE`\n- Incidents: `none`\n"), "none");
    assert.equal(reportIncidents("**Outcome:** DONE\n**Units:** 1\n**Inefficient:** none\n"), null);
  });
});

describe("the dirty check after a phase", () => {
  it("reads the first changed path whole, past the git dep's trim and git's quoting", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    // What the real git prints: `--short` quotes a path with a space, and the trimming dep drops the first ` M`'s space.
    w.gitHook = (cwd, args) => {
      if (cwd !== w.deps.worktree("alpha") || args[0] !== "status" || w.phases.length !== 1) return null;
      return { ok: true, out: args[1] === "--short" ? ' M "src/a b.ts"\n?? src/new.ts\n' : " M src/a b.ts\0?? src/new.ts\0" };
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.equal(w.story("alpha").stop!.reason, "the run worktree is dirty after phase 1: src/a b.ts, src/new.ts");
  });
});
