import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { PLANS_ACTIVE_DIR, PLANS_READY_DIR } from "./lib/plan-paths.ts";
import { mainCheckoutRoot } from "./lib/token-report-story.ts";
import { buildPrompt, claudeArgs, claudeEnv, conductorModel, finishOutput, helpText, isLastPhase, parseArgs, parseResult, planFields, recordEnd, recordStart, reportFields, reportRel, resultJsonPath, resultLine, versionAtLeast, unitWorktreesDir } from "./conduct.ts";
import { conductorUsd } from "./lib/session-agents.ts";
import { phaseUnitIds } from "./lib/run-queue-state.ts";

const UUID = "00000000-0000-4000-8000-000000000000";

const LAST_SENTENCE =
  "This phase is the plan's last, so the plan lands: do not consolidate it; `git rm` the plan and its run-state folder in the phase's last commit (`npm run -s procedure -- conducting#a-plan-that-lands` prints the rule).";

/** A plan of two phases with units. */
const TWO = ["### Phases", "", "- **P1, part 1.** Units: A1, A2.", "- **P2, part 2.** Units: B1.", ""].join("\n");

/** A plan whose finished phases are folded into one `Done` bullet before its last runnable phase. */
const FOLDED = `### Phases

- **P1 Surveys** and **P2 The rows.** Done 2026-12-05. What they settled is under *Settled in P1 and P2*.
- **P3 The engines and the end.** Units: E1, E2.
`;

describe("conduct's last phase", () => {
  it("knows the plan's last runnable phase, by the plan's name or its number", () => {
    assert.equal(isLastPhase(TWO, "P2"), true);
    assert.equal(isLastPhase(TWO, "2"), true);
    assert.equal(isLastPhase(TWO, "p2"), true);
    assert.equal(isLastPhase(TWO, "P1"), false);
    assert.equal(isLastPhase(TWO, "1"), false);
    assert.equal(isLastPhase(FOLDED, "P3"), true);
    assert.equal(isLastPhase(FOLDED, "3"), true);
  });

  it("says so in the prompt for the last phase and its rest, and not for an earlier phase", () => {
    const started = new Date("2026-11-25T18:03:19.490Z");
    for (const phase of ["P2", "2"]) {
      const args = parseArgs(["two", phase]);
      const prompt = buildPrompt(args, UUID, started, isLastPhase(TWO, phase));
      assert.ok(prompt.endsWith(`You started at 2026-11-25T18:03:19.490Z. ${LAST_SENTENCE}`), prompt);
      assert.ok(buildPrompt({ ...args, rest: true }, UUID, started, isLastPhase(TWO, phase)).endsWith(LAST_SENTENCE));
      assert.ok(claudeArgs(args, UUID, started, isLastPhase(TWO, phase))[1]!.endsWith(LAST_SENTENCE));
    }
    for (const phase of ["P1", "1"]) assert.ok(!buildPrompt(parseArgs(["two", phase]), UUID, started, isLastPhase(TWO, phase)).includes(LAST_SENTENCE));
    assert.ok(buildPrompt(parseArgs(["folded", "P3"]), UUID, started, isLastPhase(FOLDED, "P3")).endsWith(LAST_SENTENCE));
  });
});

describe("conduct arguments", () => {
  it("takes a plan by name, file name or path, and defaults to opus at high effort", () => {
    for (const p of ["full-run-costs", "full-run-costs.md", `${PLANS_ACTIVE_DIR}/full-run-costs.md`]) {
      assert.deepEqual(parseArgs([p, "2"]), { name: "full-run-costs", phase: "2", rest: false, model: "opus", effort: "high", fableOverride: false });
    }
    assert.equal(parseArgs([`${PLANS_READY_DIR}/tips-from_unsure-defaults.md`, "1"]).name, "tips-from_unsure-defaults");
  });

  it("--rest, --model and --effort, in any position", () => {
    assert.deepEqual(parseArgs(["--model", "sonnet", "x.md", "--rest", "3", "--effort", "xhigh"]), { name: "x", phase: "3", rest: true, model: "sonnet", effort: "xhigh", fableOverride: false });
    assert.equal(parseArgs(["x", "1", "--fable-override"]).fableOverride, true);
  });

  it("--help prints the header, which names every flag and the defaults", () => {
    const help = helpText();
    for (const flag of ["--rest", "--model", "--effort", "--fable-override", "--help"]) assert.match(help, new RegExp(`^  ${flag}`, "m"));
    assert.match(help, /default opus/);
    assert.match(help, /default high/);
    assert.ok(!help.includes("//"));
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
    assert.ok(!buildPrompt(args, UUID).includes(LAST_SENTENCE));
    const flags = claudeArgs(args, UUID);
    assert.equal(flags[0], "-p");
    assert.deepEqual(flags.slice(2), ["--agent", "conductor", "--model", "opus", "--effort", "high", "--permission-mode", "auto", "--strict-mcp-config", "--output-format", "json", "--session-id", UUID]);
    assert.deepEqual(claudeArgs(args, UUID, new Date(), false, "/repo/tmp/worktrees").slice(-2), ["--add-dir", "/repo/tmp/worktrees"]);
  });

  it("puts the unit worktrees' folder in the main checkout's tmp/worktrees", () => {
    assert.equal(unitWorktreesDir(process.cwd()), join(mainCheckoutRoot(process.cwd()), "tmp", "worktrees"));
  });

  it("starts the process without AGENTS.md, keeping the rest of the environment", () => {
    assert.deepEqual(claudeEnv({ PATH: "/bin", HOME: "/h" }), {
      PATH: "/bin",
      HOME: "/h",
      CLAUDE_CODE_DISABLE_CLAUDE_MDS: "1",
      CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS: "0",
    });
  });

  it("sets FABLE_OVERRIDE=1 only when the override is on", () => {
    assert.equal(claudeEnv({ PATH: "/bin" }).FABLE_OVERRIDE, undefined);
    assert.equal(claudeEnv({ PATH: "/bin" }, false).FABLE_OVERRIDE, undefined);
    assert.equal(claudeEnv({ PATH: "/bin" }, true).FABLE_OVERRIDE, "1");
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

  // The shape `claude -p --output-format json` prints (trimmed); a resume reports the session's totals so far.
  const result = (cost: number, opusCache: number) =>
    JSON.stringify({
      type: "result",
      result: "phase report written",
      num_turns: 40,
      duration_api_ms: 900000,
      total_cost_usd: cost,
      usage: { input_tokens: 2 },
      modelUsage: {
        "claude-opus-5-5": { inputTokens: 100, outputTokens: 20, cacheReadInputTokens: opusCache, cacheCreationInputTokens: 50, costUSD: cost - 0.25 },
        "claude-sonnet-5-5": { inputTokens: 10, outputTokens: 2, cacheReadInputTokens: 5, cacheCreationInputTokens: 1, costUSD: 0.25 },
      },
    });

  it("reads cost, turns and per-model tokens from the JSON result", () => {
    const { fields, result: text } = parseResult(`${result(1.2345678, 1000)}\n`);
    assert.equal(text, "phase report written");
    assert.deepEqual(fields, {
      cost_usd: 1.234568,
      turns: 40,
      api_ms: 900000,
      input_tokens: 110,
      output_tokens: 22,
      cache_read_tokens: 1005,
      cache_write_tokens: 51,
      models: { "claude-opus-5-5": 0.984568, "claude-sonnet-5-5": 0.25 },
    });
  });

  it("gives no cost fields for output that holds no result object", () => {
    assert.deepEqual(parseResult(""), { fields: {}, result: null });
    assert.deepEqual(parseResult("Error: something broke"), { fields: {}, result: null });
    assert.deepEqual(parseResult(JSON.stringify({ type: "result", result: "x" })), { fields: {}, result: "x" });
  });

  it("appends the result text to the log, and a resume's totals replace the first launch's", () => {
    const dir = mkdtempSync(join(tmpdir(), "conduct-"));
    const f = join(dir, "full-runs.jsonl");
    const log = join(dir, "a-planner.log");
    assert.equal(resultJsonPath(log), join(dir, "a-planner.json"));
    writeFileSync(log, "a warning on stderr\n");
    recordStart(f, { proposal: "a.md", role: "planner", session: "s1", start: "t1" });
    writeFileSync(resultJsonPath(log), result(2, 1000));
    recordEnd(f, "s1", { end: "t2", exit: 0, ...finishOutput(resultJsonPath(log), log) });
    assert.equal(readFileSync(log, "utf8"), "a warning on stderr\nphase report written\n");
    writeFileSync(resultJsonPath(log), result(3, 5000));
    recordEnd(f, "s1", { end: "t3", exit: 0, ...finishOutput(resultJsonPath(log), log) });
    const [line] = read(f);
    assert.equal(line.cost_usd, 3);
    assert.equal(line.cache_read_tokens, 5005);
    assert.equal(line.end, "t3");
    assert.deepEqual(finishOutput(join(dir, "missing.json"), log), {});
  });

  it("maps the report's outcome, units and verify line, and a missing report to failed", () => {
    const report = (outcome: string, checks: string) => `# Phase 1\n\n**Outcome:** ${outcome}\n**Units:** 3\n**Checks:** ${checks}\n**Incidents:** none\n`;
    assert.deepEqual(reportFields(report("DONE", "npm test passed; `verify: PASS`")), { outcome: "done", units_done: 3, verify: "pass" });
    assert.deepEqual(reportFields(report("BLOCKED", "Verify: fail (grammar rows)")), { outcome: "stopped", units_done: 3, verify: "fail" });
    assert.deepEqual(reportFields(report("PARTIAL", "verify: FAIL, then verify: PASS after the fix")), { outcome: "partial", units_done: 3, verify: "pass" });
    assert.deepEqual(reportFields(report("DONE", "npm test only")), { outcome: "done", units_done: 3, verify: null });
    assert.deepEqual(reportFields("no outcome here"), { outcome: "failed", units_done: 0, verify: null });
    assert.deepEqual(reportFields(null), { outcome: "failed" });
  });

  it("gives the phase's place and planned units, and nothing for a phase the plan does not list", () => {
    assert.deepEqual(planFields(TWO, "P2"), { phase_index: 2, units_planned: 1 });
    assert.deepEqual(planFields(TWO, "1"), { phase_index: 1, units_planned: 2 });
    assert.deepEqual(planFields(TWO, "P9"), {});
    const consolidated = TWO.replace(/^- \*\*P1[^\n]*\n(?: [^\n]*\n)*/m, "");
    assert.deepEqual(planFields(consolidated, "P2"), { phase_index: 2, units_planned: 1 });
  });

  it("names a phase's unit ids, wave then tail, and none for a phase the plan does not list", () => {
    assert.deepEqual(phaseUnitIds(TWO, "P1"), ["A1", "A2"]);
    assert.deepEqual(phaseUnitIds(TWO, "2"), ["B1"]);
    assert.deepEqual(phaseUnitIds(TWO.replace("Units: B1.", "Units: B1. Tail: B2."), "P2"), ["B1", "B2"]);
    assert.deepEqual(phaseUnitIds(TWO, "P9"), []);
  });

  it("records the conductor's model on the phase line: opus without --fable-override, fable with it", () => {
    const f = join(mkdtempSync(join(tmpdir(), "conduct-")), "full-runs.jsonl");
    const plain = parseArgs(["a", "1"]);
    const fable = parseArgs(["a", "2", "--fable-override"]);
    assert.deepEqual(conductorModel(plain), { conductor_model: "opus" });
    assert.deepEqual(conductorModel(fable), { conductor_model: "fable" });
    assert.deepEqual(conductorModel(parseArgs(["a", "1", "--model", "fable", "--fable-override"])), { conductor_model: "fable" });
    recordStart(f, { proposal: "a.md", role: "phase", session: "s1", start: "t1" });
    recordStart(f, { proposal: "a.md", role: "phase", session: "s2", start: "t2" });
    recordEnd(f, "s1", { end: "t3", exit: 0, ...conductorModel(plain) });
    recordEnd(f, "s2", { end: "t4", exit: 0, ...conductorModel(fable) });
    const lines = readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
    assert.deepEqual(lines[0], { proposal: "a.md", role: "phase", session: "s1", start: "t1", end: "t3", exit: 0, conductor_model: "opus" });
    assert.deepEqual(lines[1], { proposal: "a.md", role: "phase", session: "s2", start: "t2", end: "t4", exit: 0, conductor_model: "fable" });
  });

  it("gives the conductor's own dollars only when the session and every subagent are priced", () => {
    const agent = (cost_usd: number | null) => ({ type: "worker", count: 1, cost_usd, output_tokens: 0, model: null });
    assert.deepEqual(conductorUsd(5, [agent(1.5), agent(2)]), { conductor_usd: 1.5 });
    assert.deepEqual(conductorUsd(5, []), { conductor_usd: 5 });
    assert.deepEqual(conductorUsd(5, [agent(1), agent(null)]), {});
    assert.deepEqual(conductorUsd(undefined, [agent(1)]), {});
    assert.deepEqual(conductorUsd(5, undefined), {});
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
