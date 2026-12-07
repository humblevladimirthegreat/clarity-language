import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { PLANS_ACTIVE_DIR, PLANS_READY_DIR } from "./lib/plan-paths.ts";
import { buildPrompt, claudeArgs, claudeEnv, parseArgs, recordEnd, recordStart, reportRel, resultLine, versionAtLeast } from "./conduct.ts";

const UUID = "00000000-0000-4000-8000-000000000000";

describe("conduct arguments", () => {
  it("takes a plan by name, file name or path, and defaults to opus at high effort", () => {
    for (const p of ["full-run-costs", "full-run-costs.md", `${PLANS_ACTIVE_DIR}/full-run-costs.md`]) {
      assert.deepEqual(parseArgs([p, "2"]), { name: "full-run-costs", phase: "2", rest: false, model: "opus", effort: "high" });
    }
    assert.equal(parseArgs([`${PLANS_READY_DIR}/tips-from_unsure-defaults.md`, "1"]).name, "tips-from_unsure-defaults");
  });

  it("--rest, --model and --effort, in any position", () => {
    assert.deepEqual(parseArgs(["--model", "sonnet", "x.md", "--rest", "3", "--effort", "xhigh"]), { name: "x", phase: "3", rest: true, model: "sonnet", effort: "xhigh" });
  });

  it("takes a lettered phase as the plan names it", () => {
    assert.equal(parseArgs(["x", "P5a"]).phase, "P5a");
    assert.equal(parseArgs(["x", "5b"]).phase, "5b");
  });

  it("rejects a bad phase, effort, option or argument count", () => {
    assert.throws(() => parseArgs(["x", "0"]), /the plan's name for it/);
    assert.throws(() => parseArgs(["x", "P5 a"]), /the plan's name for it/);
    assert.throws(() => parseArgs(["x", "../5"]), /the plan's name for it/);
    assert.throws(() => parseArgs(["x", "2", "--effort", "huge"]), /--effort must be one of/);
    assert.throws(() => parseArgs(["x", "2", "--model"]), /--model needs a value/);
    assert.throws(() => parseArgs(["x", "2", "--fast"]), /unknown option --fast/);
    assert.throws(() => parseArgs(["x"]), /expected a plan and a phase/);
    assert.throws(() => parseArgs(["X Y", "1"]), /not a plan file name/);
  });

  it("builds the prompt, the staging path and the claude flags", () => {
    const args = parseArgs(["full-run-costs", "2"]);
    assert.equal(reportRel("full-run-costs", "2"), "tmp/state/full-runs/full-run-costs-phase-2.md");
    assert.equal(
      buildPrompt(args, UUID, new Date("2026-11-25T18:03:19.490Z")),
      `Carry out phase 2 of \`full-run-costs.md\` as a run's conductor. Your session id is \`${UUID}\`; write your report to \`tmp/state/full-runs/full-run-costs-phase-2.md\`. You started at 2026-11-25T18:03:19.490Z.`,
    );
    assert.match(buildPrompt({ ...args, rest: true }, UUID), /^Carry out the rest of phase 2 of /);
    const sentence = "A decision the user settled is recorded under Open decisions in the story's body, `docs/backlog/stories/full-run-costs.md`, beside the epic.";
    assert.ok(buildPrompt({ ...args, rest: true }, UUID).includes(`as a run's conductor. ${sentence} Your session id`));
    assert.ok(!buildPrompt(args, UUID).includes("A decision the user settled"));
    assert.match(buildPrompt({ ...args, phase: "P5a" }, UUID), /^Carry out phase P5a of .*full-run-costs-phase-P5a\.md/);
    const flags = claudeArgs(args, UUID);
    assert.equal(flags[0], "-p");
    assert.deepEqual(flags.slice(2), ["--agent", "conductor", "--model", "opus", "--effort", "high", "--permission-mode", "auto", "--strict-mcp-config", "--session-id", UUID]);
  });

  it("starts the process without AGENTS.md, keeping the rest of the environment", () => {
    assert.deepEqual(claudeEnv({ PATH: "/bin", HOME: "/h" }), {
      PATH: "/bin",
      HOME: "/h",
      CLAUDE_CODE_DISABLE_CLAUDE_MDS: "1",
      CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS: "0",
    });
  });

  it("prints one result line, marked FAIL when the report is missing", () => {
    assert.equal(resultLine("tmp/state/full-runs/x-phase-1.md", true, 0, UUID), `conduct: tmp/state/full-runs/x-phase-1.md exit 0 session ${UUID}`);
    assert.equal(resultLine("tmp/state/full-runs/x-phase-1.md", false, 0, UUID), `conduct: FAIL report missing tmp/state/full-runs/x-phase-1.md exit 0 session ${UUID}`);
  });
});

describe("conduct run record", () => {
  const read = (f: string) => readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
  it("writes the start line, then rewrites only that session's line with the exit fields", () => {
    const f = join(mkdtempSync(join(tmpdir(), "conduct-")), "full-runs.jsonl");
    recordStart(f, { proposal: "a.md", phase: 1, session: "s1", start: "t1" });
    recordStart(f, { proposal: "a.md", phase: 2, session: "s2", start: "t2" });
    assert.deepEqual(read(f)[0], { proposal: "a.md", phase: 1, session: "s1", start: "t1" });
    recordEnd(f, "s1", { end: "t3", exit: 0, report: "r.md" });
    const lines = read(f);
    assert.equal(lines.length, 2);
    assert.deepEqual(lines[0], { proposal: "a.md", phase: 1, session: "s1", start: "t1", end: "t3", exit: 0, report: "r.md" });
    assert.deepEqual(lines[1], { proposal: "a.md", phase: 2, session: "s2", start: "t2" });
  });
});

describe("conduct claude version", () => {
  it("accepts the floor and later, and refuses older or unreadable versions", () => {
    assert.equal(versionAtLeast("2.1.332 (Claude Code)", "2.1.332"), true);
    assert.equal(versionAtLeast("2.1.334 (Claude Code)", "2.1.332"), true);
    assert.equal(versionAtLeast("2.2.0 (Claude Code)", "2.1.332"), true);
    assert.equal(versionAtLeast("2.1.285 (Claude Code)", "2.1.332"), false);
    assert.equal(versionAtLeast("1.9.999", "2.1.332"), false);
    assert.equal(versionAtLeast("", "2.1.332"), false);
  });
});
