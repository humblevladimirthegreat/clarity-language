import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, it } from "node:test";

import { replayAsync } from "./git-replay.ts";
import { SCENES } from "./git-scenes/run-queue-state.ts";
import { DONE_STORIES_DIR, runLogFile, runRecordFile, runStateDir, STORIES_DIR, phaseName } from "./plan-paths.ts";
import { blockingDirtyPaths, reportField, reportIncidents, reportInefficient, reportOutcome, reportResized, reportSameFix, reportSplit, costTotal, stepCells, stepCost, stepReading, storySpentLine } from "./run-queue-state.ts";
import { phaseCostSchema, phaseStep, storedStepCostSchema } from "./backlog-schemas.ts";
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

  it("reads the same line the same way in each field of a phase report", () => {
    const readers: [name: string, read: (report: string) => string | null, missing: string | null, empty: string][] = [
      ["Incidents", reportIncidents, null, ""],
      ["Split", reportSplit, null, ""],
      ["Inefficient", reportInefficient, "none", "none"],
      ["Same fix again", reportSameFix, "none", "none"],
      ["Resized", reportResized, "none", "none"],
    ];
    for (const [name, read, missing, empty] of readers) {
      const two = name === "Split" ? "v and w" : "`v` and `w`";
      const rows: [lines: string, value: string | null][] = [
        [`- ${name}: v`, "v"],
        [`* ${name}: v `, "v"],
        [`${name}: v`, "v"],
        [`**${name}:** v`, "v"],
        [`- **${name}**: v`, "v"],
        [`- ${name}: \`v\``, "v"],
        [`- ${name}: \`v\` and \`w\``, two],
        [`- Checks: the line ${name}: x came first\n- ${name}: v`, "v"],
        [`- Checks: the line **${name}:** x came first\n- ${name}: v`, "v"],
        [`- Checks: the line **${name}:** x is prose`, missing],
        [`  - ${name}: v`, missing],
        [`- ${name}:\n- Checks: verify: PASS`, empty],
        ["- Checks: verify: PASS", missing],
      ];
      for (const [lines, value] of rows) assert.equal(read(`DONE\n${lines}\n`), value, `${name}: ${lines}`);
    }
    assert.equal(reportField("DONE\n- Approach check: `kept`\n", "Approach check"), "kept");
    assert.equal(reportField("DONE\n", "Approach check"), null);
  });

  it("reads a phase report's Split field, bold or plain, backticks dropped, and null when it has none", () => {
    assert.equal(reportSplit("DONE\n- Incidents: none\n- Split: `forms-word-codes`\n"), "forms-word-codes");
    assert.equal(reportSplit("DONE\n**Split:** forms-literal-lint \n"), "forms-literal-lint");
    assert.equal(reportSplit("DONE\n- Split:\n"), "");
    assert.equal(reportSplit("DONE\n- Incidents: none\n- Inefficient: none\n"), null);
  });

  it("reads a phase report's Incidents field, bold or plain, and null when it has none", () => {
    const bold = "**Outcome:** DONE\n**Units:** 2\n**Incidents:** a continuation for S2; unit S3 started again \n**Inefficient:** none\n";
    assert.equal(reportIncidents(bold), "a continuation for S2; unit S3 started again");
    assert.equal(reportIncidents("- Outcome: DONE\n- Incidents: the plan gained a phase\n- Inefficient: none\n"), "the plan gained a phase");
    assert.equal(reportIncidents("- Outcome: `DONE`\n- Incidents: `none`\n"), "none");
    assert.equal(reportIncidents("**Outcome:** DONE\n**Units:** 1\n**Inefficient:** none\n"), null);
  });

  it("reads a phase report's Inefficient and Same fix again lines, none when a report has neither", () => {
    const report = "HANDOFF\n- Incidents: none\n- Checks: verify: PASS\n- Inefficient: a wide grep\n- Same fix again: `docs/backlog/ideas/root-cause/reply-splices.md`\n";
    assert.equal(reportInefficient(report), "a wide grep");
    assert.equal(reportSameFix(report), "docs/backlog/ideas/root-cause/reply-splices.md");
    assert.equal(reportSameFix("**Outcome:** DONE\n**Same fix again:** none\n"), "none");
    const old = "HANDOFF\n- Incidents: none\n- Checks: verify: PASS\n";
    assert.equal(reportInefficient(old), "none");
    assert.equal(reportSameFix(old), "none");
  });

  it("reads phase 1's Resized line beside the other fields, and none when it says none or has none", () => {
    const resized = "HANDOFF\n- Incidents: none\n- Checks: verify: PASS\n- Inefficient: none\n- Same fix again: none\n- Resized: 3 to 6, C2 threads a value through four engines (~180k); like it: `forms-by-id-2`\n";
    assert.equal(reportResized(resized), "3 to 6, C2 threads a value through four engines (~180k); like it: `forms-by-id-2`");
    assert.equal(reportOutcome(resized), "HANDOFF");
    assert.equal(reportIncidents(resized), "none");
    assert.equal(reportSameFix(resized), "none");
    const kept = "DONE\n- Incidents: none\n- Checks: verify: PASS\n- Inefficient: none\n- Same fix again: none\n- Resized: `none`\n";
    assert.equal(reportResized(kept), "none");
    assert.equal(reportOutcome(kept), "DONE");
    assert.equal(reportResized("HANDOFF\n- Incidents: none\n"), "none");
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

  it("costs a step at what each session added during it, a resumed one included, and by cell", () => {
    const before = new Map([["planner", { usd: 1.5, cells: { "opus/process": 1.5 } }]]);
    const after = new Map([
      ["planner", { usd: 2.25, cells: { "opus/process": 2.25 } }],
      ["conductor", { usd: 3.004, cells: { "fable/session": 2.504, "opus/session": 0.5 } }],
    ]);
    assert.deepEqual(stepCost(before, after), { usd: 3.75, cells: { "opus/process": 0.75, "fable/session": 2.5, "opus/session": 0.5 } });
  });

  it("puts an entry with no cells in its model's cell, under session for a session build and process otherwise", () => {
    assert.deepEqual(stepCells({ usd: 2, cells: { "fable/session": 2 } }), { "fable/session": 2 });
    assert.deepEqual(stepCells({ usd: 2, model: "fable" }), { "fable/process": 2 });
    assert.deepEqual(stepCells({ usd: 2, sessionBuild: true }), { "opus/session": 2 });
    assert.deepEqual(stepCells({}), {});
    assert.deepEqual(costTotal([{ step: "planning", usd: 1 }, { step: "retro", usd: 2, cells: { "opus/session": 2 } }, { step: "retro" }]), {
      usd: 3,
      unpriced: 1,
      cells: { "opus/process": 1, "opus/session": 2 },
    });
  });

  it("keeps a usage reading on a step as its used share and its reset time as an ISO string", () => {
    assert.deepEqual(stepReading({ used: 42.5, resetsAt: 1_781_000_000 }), { used: 42.5, resets_at: "2026-06-09T10:13:20.000Z" });
    assert.deepEqual(stepReading({ used: 1, resetsAt: Number.NaN }), { used: 1, resets_at: null });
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

  it("keeps going past the story's own record and log files and its run-state folder holding only those, and past no other file", () => {
    const root = tempCheckout("dirty-paths-");
    const own = [runRecordFile(root, "p"), runLogFile(root, "p")].map((file) => relative(root, file));
    const others = [relative(root, runRecordFile(root, "q")), `${relative(root, runStateDir(root, "p"))}/full-runs.jsonl`, `${STORIES_DIR}/p.state.json`, `${DONE_STORIES_DIR}/p.state.json`];
    const status = [...own, ...others].map((path) => ({ code: " M", path }));
    assert.deepEqual(blockingDirtyPaths(status, "p", "", root), others);
    // The story's run-state folder, listed whole as git lists a folder it tracks nothing of, passes while it holds only those two files.
    const dir = runStateDir(root, "p");
    const folder = [{ code: "??", path: `${relative(root, dir)}/` }];
    assert.deepEqual(blockingDirtyPaths(folder, "p", "", root), folder.map((e) => e.path), "a folder that is not there is not passed over");
    mkdirSync(dir, { recursive: true });
    writeFileSync(runRecordFile(root, "p"), "{}\n");
    writeFileSync(runLogFile(root, "p"), "a line\n");
    assert.deepEqual(blockingDirtyPaths(folder, "p", "", root), []);
    writeFileSync(join(dir, "p-phase-P1.md"), "a report\n");
    assert.deepEqual(blockingDirtyPaths(folder, "p", "", root), folder.map((e) => e.path), "another file in it stops the run");
  });

});

describe("the dirty check after a phase", () => {
  it("reads the first changed path whole, past the git dep's trim and git's quoting", async () => {
    const { result: r } = await replayAsync(SCENES, "dirty");
    assert.equal(r.code, 0);
    assert.equal(r.w.story("alpha").stop!.reason, "the run worktree is dirty after phase 1: src/a b.ts, src/new.ts");
  });
});
