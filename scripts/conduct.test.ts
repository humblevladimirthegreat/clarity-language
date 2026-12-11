import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { PLANS_ACTIVE_DIR, STORIES_DIR } from "./lib/plan-paths.ts";
import { mainCheckoutRoot } from "./lib/token-report-story.ts";
import { buildPrompt, claudeArgs, claudeEnv, CONTEXT_ENV, finishOutput, handoffRel, helpText, ownerModel, parseArgs, parseResult, phaseIndex, recordEnd, recordStart, reportFields, reportRel, resultJsonPath, resultLine, versionAtLeast, unitWorktreesDir } from "./conduct.ts";

const UUID = "00000000-0000-4000-8000-000000000000";

describe("conduct arguments", () => {
  it("takes a story by id, file name or path, and defaults to opus at high effort and a 200k context", () => {
    for (const p of ["full-run-costs", "full-run-costs.md", `${STORIES_DIR}/full-run-costs.md`]) {
      assert.deepEqual(parseArgs([p, "2"]), { name: "full-run-costs", phase: "2", rest: false, fixHandoff: false, fixGate: false, model: "opus", effort: "high", context: 200000, fableOverride: false });
    }
  });

  it("--rest, --fix-handoff, --model, --effort and --context, in any position", () => {
    assert.deepEqual(parseArgs(["--model", "sonnet", "x.md", "--rest", "3", "--effort", "xhigh", "--context", "200000", "--fix-handoff"]), {
      name: "x",
      phase: "3",
      rest: true,
      fixHandoff: true,
      fixGate: false,
      model: "sonnet",
      effort: "xhigh",
      context: 200000,
      fableOverride: false,
    });
    assert.equal(parseArgs(["x", "1", "--fable-override"]).fableOverride, true);
    assert.equal(parseArgs(["x", "1", "--fix-gate"]).fixGate, true);
    assert.throws(() => parseArgs(["x", "1", "--fix-gate", "--fix-handoff"]), /two different fixes/);
  });

  it("--help prints the header, which names every flag and the defaults", () => {
    const help = helpText();
    for (const flag of ["--rest", "--fix-handoff", "--fix-gate", "--model", "--effort", "--context", "--fable-override", "--help"]) assert.match(help, new RegExp(`^  ${flag}`, "m"));
    assert.match(help, /default opus/);
    assert.match(help, /default high/);
    assert.match(help, /default 200000/);
    assert.ok(!help.includes("//"));
  });

  it("rejects a bad phase, effort, context, option or argument count", () => {
    assert.throws(() => parseArgs(["x", "0"]), /a positive number/);
    assert.throws(() => parseArgs(["x", "../5"]), /a positive number/);
    assert.throws(() => parseArgs(["x", "2", "--effort", "huge"]), /--effort must be one of/);
    assert.throws(() => parseArgs(["x", "2", "--context", "lots"]), /--context must be a whole number/);
    assert.throws(() => parseArgs(["x", "2", "--model"]), /--model needs a value/);
    assert.throws(() => parseArgs(["x", "2", "--fast"]), /unknown option --fast/);
    assert.throws(() => parseArgs(["x"]), /expected a story and a phase/);
    assert.throws(() => parseArgs(["X Y", "1"]), /not a story id/);
  });

  it("builds phase 1's prompt to map the story, a later phase's from the handoff, a rest's and a fix's", () => {
    const started = new Date("2026-11-25T18:03:19.490Z");
    const report = `Your session id is \`${UUID}\`; write your report to \`tmp/state/full-runs/x-phase-1.md\`, its first line \`DONE\`, \`HANDOFF\` or \`PARKED\`. You started at 2026-11-25T18:03:19.490Z.`;
    assert.equal(
      buildPrompt(parseArgs(["x", "1"]), UUID, started),
      `Carry out phase 1 of story \`docs/backlog/stories/x.md\` as its phase owner. No handoff exists yet: map the story and write the handoff at \`docs/plans/active/x.md\` before your first edit, with the decisions it leaves open. ${report}`,
    );
    assert.match(buildPrompt(parseArgs(["x", "2"]), UUID, started), /as its phase owner\. Start from the handoff at `docs\/plans\/active\/x\.md` and the commits before it\. Your session id/);
    const rest = buildPrompt(parseArgs(["x", "1", "--rest"]), UUID, started);
    assert.match(rest, /Start from the handoff .* This is the rest of phase 1: .* recorded in the story file under its \*\*User decision\*\* line\./);
    const fix = buildPrompt(parseArgs(["x", "2", "--fix-handoff"]), UUID, started, ["no section *Facts*", "`a.ts` is under both"]);
    assert.match(fix, /^You are the phase owner of phase 2 of story `docs\/backlog\/stories\/x\.md`\. The phase's handoff `docs\/plans\/active\/x\.md` fails the handoff check \(`npm run -s handoff-check -- docs\/plans\/active\/x\.md docs\/backlog\/stories\/x\.md`\): no section \*Facts\*; `a\.ts` is under both\. Fix the handoff alone/);
    const gate = buildPrompt(parseArgs(["x", "2", "--fix-gate"]), UUID, started, ["the full `npm test` fails: ✖ a test"]);
    assert.match(gate, /^You are the phase owner of phase 2 of story `docs\/backlog\/stories\/x\.md`\. The phase handed off, and the runner's gate after it failed: the full `npm test` fails: ✖ a test\. Fix these alone/);
    assert.match(buildPrompt(parseArgs(["x", "2", "--fix-gate"]), UUID, started), /the runner left no issues in `tmp\/state\/full-runs\/x-phase-2-gate\.txt`/);
    assert.equal(handoffRel("x"), `${PLANS_ACTIVE_DIR}/x.md`);
  });

  it("builds the staging path and the claude flags, with the phase-owner agent", () => {
    const args = parseArgs(["full-run-costs", "2"]);
    assert.equal(reportRel("full-run-costs", "2"), "tmp/state/full-runs/full-run-costs-phase-2.md");
    const flags = claudeArgs(args, UUID);
    assert.equal(flags[0], "-p");
    assert.deepEqual(flags.slice(2), ["--agent", "phase-owner", "--model", "opus", "--effort", "high", "--permission-mode", "auto", "--strict-mcp-config", "--output-format", "json", "--session-id", UUID]);
    assert.deepEqual(claudeArgs(args, UUID, new Date(), "/repo/tmp/worktrees").slice(-2), ["--add-dir", "/repo/tmp/worktrees"]);
  });

  it("puts the unit worktrees' folder in the main checkout's tmp/worktrees", () => {
    assert.equal(unitWorktreesDir(process.cwd()), join(mainCheckoutRoot(process.cwd()), "tmp", "worktrees"));
  });

  it("starts the process with AGENTS.md and the context threshold, keeping the rest of the environment", () => {
    assert.deepEqual(claudeEnv({ PATH: "/bin", HOME: "/h", CLAUDE_CODE_DISABLE_CLAUDE_MDS: "1" }), {
      PATH: "/bin",
      HOME: "/h",
      PHASE_OWNER_CONTEXT: "200000",
      CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS: "0",
    });
    assert.equal(claudeEnv({}, false, 250000)[CONTEXT_ENV], "250000");
  });

  it("names the context hook's own variable", async () => {
    // The hook is plain JavaScript with no declarations, so its module is read untyped.
    const hook = (await import("./hooks/context-threshold.mjs" as string)) as { THRESHOLD_ENV: string };
    assert.equal(CONTEXT_ENV, hook.THRESHOLD_ENV);
  });

  it("sets FABLE_OVERRIDE=1 only when the override is on", () => {
    assert.equal(claudeEnv({ PATH: "/bin" })["FABLE_OVERRIDE"], undefined);
    assert.equal(claudeEnv({ PATH: "/bin" }, false)["FABLE_OVERRIDE"], undefined);
    assert.equal(claudeEnv({ PATH: "/bin" }, true)["FABLE_OVERRIDE"], "1");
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

  it("maps the report's first-line outcome and verify line, an older Outcome field, and a missing report to failed", () => {
    const report = (outcome: string, checks: string) => `${outcome}\n\n**Checks:** ${checks}\n**Incidents:** none\n`;
    assert.deepEqual(reportFields(report("DONE", "npm test passed; `verify: PASS`")), { outcome: "done", verify: "pass" });
    assert.deepEqual(reportFields(report("**HANDOFF**", "verify: FAIL, then verify: PASS after the fix")), { outcome: "handoff", verify: "pass" });
    assert.deepEqual(reportFields(report("PARKED", "Verify: fail (grammar rows)")), { outcome: "parked", verify: "fail" });
    assert.deepEqual(reportFields("# Phase 1\n\n**Outcome:** BLOCKED\n**Checks:** npm test only\n"), { outcome: "stopped", verify: null });
    assert.deepEqual(reportFields("# Phase 1\n\n**Outcome:** PARTIAL\n"), { outcome: "partial", verify: null });
    assert.deepEqual(reportFields("no outcome here"), { outcome: "failed", verify: null });
    assert.deepEqual(reportFields(null), { outcome: "failed" });
  });

  it("gives the phase's number as its index, and nothing for a phase that names none", () => {
    assert.deepEqual(phaseIndex("2"), { phase_index: 2 });
    assert.deepEqual(phaseIndex("P3"), { phase_index: 3 });
    assert.deepEqual(phaseIndex("x"), {});
  });

  it("records the owner's model on the phase line: opus without --fable-override, fable with it", () => {
    const f = join(mkdtempSync(join(tmpdir(), "conduct-")), "full-runs.jsonl");
    const plain = parseArgs(["a", "1"]);
    const fable = parseArgs(["a", "2", "--fable-override"]);
    assert.deepEqual(ownerModel(plain), { owner_model: "opus" });
    assert.deepEqual(ownerModel(fable), { owner_model: "fable" });
    assert.deepEqual(ownerModel(parseArgs(["a", "1", "--model", "fable", "--fable-override"])), { owner_model: "fable" });
    recordStart(f, { proposal: "a.md", role: "phase", session: "s1", start: "t1" });
    recordStart(f, { proposal: "a.md", role: "phase", session: "s2", start: "t2" });
    recordEnd(f, "s1", { end: "t3", exit: 0, ...ownerModel(plain) });
    recordEnd(f, "s2", { end: "t4", exit: 0, ...ownerModel(fable) });
    const lines = readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
    assert.deepEqual(lines[0], { proposal: "a.md", role: "phase", session: "s1", start: "t1", end: "t3", exit: 0, owner_model: "opus" });
    assert.deepEqual(lines[1], { proposal: "a.md", role: "phase", session: "s2", start: "t2", end: "t4", exit: 0, owner_model: "fable" });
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
