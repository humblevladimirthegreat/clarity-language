import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { describe, it } from "node:test";

import { QueueRun } from "../run-queue.ts";
import { DONE_STORIES_DIR, runLogFile, runRecordFile, runStateDir, STORIES_DIR } from "./plan-paths.ts";
import { world } from "./run-queue-world.ts";
import { type RunPhase, blockingDirtyPaths, phaseForecast, phaseUnits, phaseWave, planPhases, reportIncidents, stepCost, stepReading, storySpentLine } from "./run-queue-state.ts";
import { phaseCostSchema, stepCostSchema } from "./backlog-schemas.ts";
import { nextPhase, runnable } from "./run-queue-life.ts";

/**
 * The `### Phases` section of `grammar-tables-feelings-topic.md` after its P2 (commit `838921536`, P3 trimmed): the
 * folded `Done` bullet reads as a phase P1 with no units, which made the runner relaunch P1.
 */
const FOLDED = `### Phases

- **P1 Surveys** and **P2 The four row files.** Done 2026-12-05. What they settled is under *Settled in P1 and P2*.
- **P3 The engines and the end.** Units: E1, E2.
`;

/**
 * The `### Phases` section of `who-knows-what.md` after its P2: the conductor dropped P3's units, leaving the end as a
 * phase its conductor does alone, which the runner read as no phase left.
 */
const END_ALONE = `### Phases

- **P3 The end.** No unit: the conductor does [the end](#the-end). This is the last phase.
`;

/** A plain plan of three phases of two units each. */
const THREE = ["### Phases", "", ...[1, 2, 3].map((n) => `- **P${n}, part ${n}.** Units: U${n}a, U${n}b.`), ""].join("\n");

describe("run-queue-state", () => {
  it("reads the folded Done bullet as a folded phase", () => {
    assert.deepEqual(planPhases(FOLDED), [
      { name: "P1", kind: "folded" },
      { name: "P3", kind: "units", units: 2, wave: 2 },
    ]);
  });

  it("skips a phase with no units and the phases the story finished", () => {
    const phases = planPhases(FOLDED);
    assert.equal(nextPhase(phases, ["P1", "P2"])?.name, "P3");
    assert.equal(nextPhase(phases, ["P2"])?.name, "P3");
    assert.equal(nextPhase(phases, ["P1", "P2", "P3"]), undefined);
  });

  it("runs a phase that says it has no unit", () => {
    const phases = planPhases(END_ALONE);
    assert.deepEqual(phases, [{ name: "P3", kind: "conductor" }]);
    assert.equal(nextPhase(phases, ["P1", "P2"])?.name, "P3");
    assert.equal(nextPhase(phases, ["P1", "P2", "P3"]), undefined);
  });

  it("takes only the phases past `after` when the list holds it, else from the start", () => {
    const phases = planPhases(THREE);
    assert.deepEqual(
      phases.map((p) => [phaseUnits(p), phaseWave(p)]),
      [
        [2, 2],
        [2, 2],
        [2, 2],
      ],
    );
    assert.equal(nextPhase(phases, [], "P1")?.name, "P2");
    assert.equal(nextPhase(phases, [], "P0")?.name, "P1");
    assert.equal(nextPhase(phases, ["P1"])?.name, "P2");
  });

  it("reads a phase with no wave but a tail as one with units, its wave 0", () => {
    const phases = planPhases(["### Phases", "", "- **P1 The end.** No wave; Tail: S1.", ""].join("\n"));
    assert.deepEqual(phases, [{ name: "P1", kind: "units", units: 1, wave: 0 }]);
    assert.equal(nextPhase(phases)?.name, "P1");
  });

  it("refuses a phase kind it does not know, as from a cast", () => {
    const odd = { name: "P1", kind: "odd" } as unknown as RunPhase;
    assert.throws(() => runnable(odd), /unexpected phase kind: .*odd/);
    assert.throws(() => phaseUnits(odd), /unexpected phase kind/);
  });

  it("gives a story's cost in dollars, a step's own whether or not it shared the window", () => {
    const spent = [
      { step: "planning", points: 2, usd: 1.25 },
      { step: "phase P1", points: 3.25, usd: 3.5, shared: true as const },
      { step: "phase P2", points: null, usd: 0, shared: true as const },
      { step: "retro", points: 0.5 },
    ];
    assert.equal(storySpentLine({ id: "a", spent }), "a cost $4.75 (1 step(s) with no cost recorded, so at least that): planning $1.25, phase P1 $3.50, phase P2 $0.00, retro ?");
    assert.equal(storySpentLine({ id: "b", spent: [{ step: "planning", points: 2, usd: 2 }] }), "b cost $2.00: planning $2.00");
  });

  it("loads a step and a phase cost that hold only the old fields, or only the new ones", () => {
    const at = "2026-12-10T12:00:00.000Z";
    for (const step of [{ step: "planning", points: 2 }, { step: "phase P1", points: null, usd: 1 }, { step: "planning", before: { used: 10, resets_at: at }, after: { used: 12, resets_at: at }, usd: 1.5, model: "fable" }, { step: "retro", before: { used: 10, resets_at: null } }]) {
      assert.deepEqual(stepCostSchema.parse(step), step);
    }
    for (const cost of [{ phase: "P1", units: 2, delta: 3 }, { phase: "P1", units: 2, usd: 4.5, model: "opus" }, { phase: "P1", units: 2, delta: 3, usd: 4.5 }]) {
      assert.deepEqual(phaseCostSchema.parse(cost), cost);
    }
    assert.equal(stepCostSchema.safeParse({ step: "planning", before: { used: 10, resets_at: 1 } }).success, false, "a reading's reset time is a string");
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

  it("keeps going past the story's own record and log files on its branch, and past no other story's or any state file", () => {
    const root = mkdtempSync(join(tmpdir(), "dirty-paths-"));
    const own = [runRecordFile(root, "p"), runLogFile(root, "p")].map((file) => relative(root, file));
    const others = [relative(root, runRecordFile(root, "q")), `${relative(root, runStateDir(root, "p"))}/full-runs.jsonl`, `${STORIES_DIR}/p.state.json`, `${DONE_STORIES_DIR}/p.state.json`];
    const status = [...own, ...others].map((path) => ({ code: " M", path }));
    assert.deepEqual(blockingDirtyPaths(status, "p", "", root), others);
  });

  it("keeps going past the story's run-state folder, listed whole as git lists a folder it tracks nothing of, while it holds only those two files", () => {
    const root = mkdtempSync(join(tmpdir(), "dirty-paths-"));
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

  it("forecasts a phase from the costs recorded on the same conductor model, else the fallback", () => {
    const opus = { phase: "P1", units: 2, delta: 8, model: "opus" };
    const old = { phase: "P2", units: 1, delta: 2 };
    const fable = { phase: "P3", units: 1, delta: 2, model: "fable" };
    // A phase whose readings straddled a reset keeps its dollars and no delta, and the pool leaves it out.
    const reset = { phase: "P4", units: 5, usd: 3, model: "opus" };
    // fable: the opus entry and the one with no model are left out; 2 per unit, times 2 units, plus a quarter
    assert.equal(phaseForecast(2, [opus, old, fable], [], "fable", 9), 5);
    assert.equal(phaseForecast(2, [], [opus, old, fable], "fable", 9), 5);
    // opus: the entry with no model counts; (8 + 2) / 3 per unit
    assert.equal(phaseForecast(3, [opus, old, fable], [], "opus", 9), 12.5);
    assert.equal(phaseForecast(3, [opus, old, fable, reset], [], "opus", 9), 12.5);
    assert.equal(phaseForecast(2, [reset], [], "opus", 9), 9);
    // the defaults keep the old behavior: opus, and 1 with no history
    assert.equal(phaseForecast(3, [old], []), 2 * 3 * 1.25);
    assert.equal(phaseForecast(3, [], []), 1);
    // no entry on the model: the fallback
    assert.equal(phaseForecast(2, [opus, old], [opus], "fable", 9), 9);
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
    assert.equal(w.story("alpha").stop!.reason, "the run worktree is dirty after phase P1: src/a b.ts, src/new.ts");
  });
});
