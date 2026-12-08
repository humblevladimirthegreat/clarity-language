import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { QueueRun } from "../run-queue.ts";
import { DONE_STORIES_DIR, STORIES_DIR } from "./plan-paths.ts";
import { world } from "./run-queue-world.ts";
import { type RunPhase, blockingDirtyPaths, nextPhase, phaseUnits, phaseWave, planPhases, reportIncidents, runnable, stepCost, storySpentLine } from "./run-queue-state.ts";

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

  it("costs a step at what each session added during it, a resumed one included", () => {
    const before = new Map([["planner", 1.5]]);
    const after = new Map([["planner", 2.25], ["conductor", 3.004]]);
    assert.equal(stepCost(before, after), 3.75);
    assert.equal(stepCost(new Map(), new Map()), 0);
  });

  it("keeps going past a done story's own state file, which sits beside its story file in done/", () => {
    const root = mkdtempSync(join(tmpdir(), "dirty-paths-"));
    mkdirSync(join(root, DONE_STORIES_DIR), { recursive: true });
    writeFileSync(join(root, DONE_STORIES_DIR, "p.md"), "---\nstatus: done\n---\n");
    const status = [`${DONE_STORIES_DIR}/p.state.json`, `${STORIES_DIR}/p.state.json`, `${DONE_STORIES_DIR}/q.state.json`].map((path) => ({ code: " M", path }));
    assert.deepEqual(blockingDirtyPaths(status, "p", "", root), [`${STORIES_DIR}/p.state.json`, `${DONE_STORIES_DIR}/q.state.json`]);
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
    assert.equal(w.story("alpha").stop!.reason, "the run worktree is dirty after phase P1: src/a b.ts, src/new.ts");
  });
});
