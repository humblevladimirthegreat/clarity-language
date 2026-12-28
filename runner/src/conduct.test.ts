import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { CliRefusal } from "./lib/define-cli.mjs";
import { parseProjectSettings } from "./lib/project-settings.ts";
import { STORIES_DIR } from "./lib/plan-paths.ts";
import { replay } from "./lib/git-replay.ts";
import { SCENES } from "./lib/git-scenes/conduct.ts";
import { launchNote } from "./lib/launch-requests.ts";
import { buildPrompt, claudeArgs, claudeEnv, CONTEXT_ENV, finishOutput, launchEffort, launchModel, ownerModel, parseArgs, parseResult, phaseIndex, phaseRequest, recordEnd, recordStart, reportFields, resultJsonPath, resultLine, versionAtLeast } from "./conduct.ts";

const UUID = "00000000-0000-4000-8000-000000000000";

const PROJECT = parseProjectSettings(
  JSON.stringify({
    version: 1,
    name: "p",
    mainBranch: "trunk",
    checks: {
      quick: { command: ["make", "quick"] },
      full: { command: ["make", "check"], gate: [["make", "check", "FROM={main}"], ["make", "test"]], since: ["make", "check", "FROM={since}"] },
      failures: { command: ["make", "failed", "{log}"] },
      rerun: { command: ["make", "test", "{files}"] },
    },
  }),
);

describe("conduct arguments", () => {
  it("takes a story by id, file name or path, and defaults to no model, no overrides, the story's effort and a 300k context", () => {
    for (const p of ["full-run-costs", "full-run-costs.md", `${STORIES_DIR}/full-run-costs.md`]) {
      assert.deepEqual(parseArgs([p, "2"]), { name: "full-run-costs", phase: "2", rest: false, final: false, fixHandoff: false, fixGate: false, model: null, effort: null, context: 300000, modelOverrides: {} });
    }
  });

  it("runs the owner at --effort when given, else at the story's own effort, and at none when neither names one", () => {
    const story = (front: string) => `---\n{ "epic": null, "after": [], "related": []${front}, "size": 2, "defer_until": null }\n---\nThe story.\n`;
    assert.deepEqual(
      [launchEffort(null, "s", story(', "effort": "xhigh"')), launchEffort("low", "s", story(', "effort": "xhigh"')), launchEffort(null, "s", story(""))],
      ["xhigh", "low", null],
    );
  });

  it("--rest, --fix-handoff, --model, --effort and --context, in any position", () => {
    assert.deepEqual(parseArgs(["--model", "sonnet", "x.md", "--rest", "3", "--effort", "xhigh", "--context", "200000", "--fix-handoff"]), {
      name: "x",
      phase: "3",
      rest: true,
      final: false,
      fixHandoff: true,
      fixGate: false,
      model: "sonnet",
      effort: "xhigh",
      context: 200000,
      modelOverrides: {},
    });
    assert.equal(parseArgs(["x", "1", "--model", "deep"]).model, "deep");
    for (const bad of ["gpt", "anthropic/opus", "opus sonnet"]) assert.throws(() => parseArgs(["x", "1", "--model", bad]), (e) => e instanceof CliRefusal && /a tier or an alias of the model registry/.test(e.message), bad);
    assert.deepEqual(parseArgs(["x", "1", "--model-override", "opus=fable", "--model-override", "sonnet=haiku"]).modelOverrides, { opus: "fable", sonnet: "haiku" });
    assert.deepEqual(parseArgs(["x", "1", "--model-override", "opus=fable", "--model-override", "opus=sonnet"]).modelOverrides, { opus: "sonnet" }, "a later pair for the same alias wins");
    for (const bad of ["opus", "deep=fable", "opus=opus", "opus=gpt"]) assert.throws(() => parseArgs(["x", "1", "--model-override", bad]), (e) => e instanceof CliRefusal && /model override/.test(e.message), bad);
    assert.equal(parseArgs(["x", "1", "--fix-gate"]).fixGate, true);
    assert.throws(() => parseArgs(["x", "1", "--fix-gate", "--fix-handoff"]), /two different fixes/);
  });

  it("--final in any position, alone and with --rest or either fix; false without it", () => {
    assert.equal(parseArgs(["x", "2"]).final, false);
    assert.equal(parseArgs(["--final", "x", "2"]).final, true);
    assert.equal(parseArgs(["x", "--final", "2"]).final, true);
    const rest = parseArgs(["x", "2", "--rest", "--final"]);
    assert.deepEqual([rest.final, rest.rest], [true, true]);
    const fix = parseArgs(["x", "2", "--final", "--fix-handoff"]);
    assert.deepEqual([fix.final, fix.fixHandoff], [true, true]);
    const gate = parseArgs(["x", "--fix-gate", "2", "--final"]);
    assert.deepEqual([gate.final, gate.fixGate], [true, true]);
  });

  it("--cut takes the cut's reason, only with --final, and its prompt has the owner cut the story now", () => {
    const cut = parseArgs(["x", "3", "--final", "--cut", " scope grew "]);
    assert.deepEqual([cut.final, cut.cut], [true, "scope grew"]);
    assert.equal("cut" in parseArgs(["x", "3", "--final"]), false);
    assert.throws(() => parseArgs(["x", "3", "--cut", "scope grew"]), (e) => e instanceof CliRefusal && /goes with --final/.test(e.message));
    const prompt = buildPrompt(PROJECT, cut, "00000000-0000-4000-8000-000000000000", new Date("2026-12-18T10:00:00Z"));
    assert.match(prompt, /The user cut this story \(`npm run backlog -- cut`\): scope grew\. This is its final phase, whatever the `phaseCap`: start no new cluster/);
    assert.doesNotMatch(prompt, /This is the last phase the runner's `phaseCap` allows/);
    assert.match(prompt, /the rest moving into a new story, as at the phase cap\./);
  });

  it("--cut-rest sends the rest to an idea or drops it, only with --cut, and its prompt says no split", () => {
    const UUID = "00000000-0000-4000-8000-000000000000";
    const idea = parseArgs(["x", "3", "--final", "--cut", "scope grew", "--cut-rest", "idea"]);
    assert.equal(idea.cutRest, "idea");
    assert.match(buildPrompt(PROJECT, idea, UUID), /the rest cut back to an idea in `docs\/backlog\/ideas\/agent-created\/` .* names no `- Split:`/);
    assert.match(buildPrompt(PROJECT, parseArgs(["x", "3", "--final", "--cut", "scope grew", "--cut-rest", "drop"]), UUID), /the rest dropped, with no new story and no idea/);
    assert.throws(() => parseArgs(["x", "3", "--final", "--cut-rest", "idea"]), (e) => e instanceof CliRefusal && /goes with --cut/.test(e.message));
    assert.throws(() => parseArgs(["x", "3", "--final", "--cut", "r", "--cut-rest", "story"]), CliRefusal);
  });

  it("rejects a bad phase, context or story id", () => {
    const refused = (argv: string[], message: RegExp) => assert.throws(() => parseArgs(argv), (e) => e instanceof CliRefusal && message.test(e.message));
    refused(["x", "0"], /a phase number/);
    refused(["x", "../5"], /a phase number/);
    refused(["x", "2", "--context", "lots"], /--context wants a whole number/);
    refused(["x", "2", "--context", "0"], /--context wants a whole number/);
    refused(["X Y", "1"], /a story id/);
  });

  it("builds phase 1's prompt to map the story, a later phase's from the handoff, a rest's and a fix's", () => {
    const started = new Date("2026-11-25T18:03:19.490Z");
    const report = `Your session id is \`${UUID}\`; write your report to \`tmp/state/full-runs/x-phase-1.md\`, its first line \`DONE\`, \`HANDOFF\` or \`PARKED\`. You started at 2026-11-25T18:03:19.490Z.`;
    assert.equal(
      buildPrompt(PROJECT, parseArgs(["x", "1"]), UUID, started),
      `Carry out phase 1 of story \`docs/backlog/stories/x.md\` as its phase owner. No handoff exists yet: map the story and write the handoff at \`docs/plans/active/x.md\` before your first edit, with the decisions it leaves open. This project checks a cluster with \`make quick\`, and the whole branch with \`make check\`. ${report}`,
    );
    assert.match(buildPrompt(PROJECT, parseArgs(["x", "2"]), UUID, started), /as its phase owner\. Start from the handoff at `docs\/plans\/active\/x\.md` and the commits before it\. This project checks/);
    const rest = buildPrompt(PROJECT, parseArgs(["x", "1", "--rest"]), UUID, started);
    assert.match(rest, /Start from the handoff .* This is the rest of phase 1: .* recorded in the story file under its \*\*User decision\*\* line\./);
    assert.match(buildPrompt(PROJECT, { ...parseArgs(["x", "1"]), handoff: true }, UUID, started), /as its phase owner\. Start from the handoff at `docs\/plans\/active\/x\.md` and the commits before it\. This project checks/);
    const restHandoff = buildPrompt(PROJECT, { ...parseArgs(["x", "2", "--rest"]), handoff: true }, UUID, started);
    assert.match(restHandoff, /This is the rest of phase 2: .* recorded under its \*\*User decision\*\* line, in the handoff's \*\*Decisions for the user\*\* or the story file's \*\*Open decisions\*\*\. Your session id/);
    const fix = buildPrompt(PROJECT, parseArgs(["x", "2", "--fix-handoff"]), UUID, started, ["no section *Facts*", "`a.ts` is under both"]);
    assert.match(fix, /^You are the phase owner of phase 2 of story `docs\/backlog\/stories\/x\.md`\. The phase's handoff `docs\/plans\/active\/x\.md` fails the handoff check \(`npm run -s handoff-check -- docs\/plans\/active\/x\.md docs\/backlog\/stories\/x\.md`\): no section \*Facts\*; `a\.ts` is under both\. Fix the handoff alone/);
    const gate = buildPrompt(PROJECT, parseArgs(["x", "2", "--fix-gate"]), UUID, started, ["`make test` fails: ✖ a test"]);
    assert.match(gate, /^You are the phase owner of phase 2 of story `docs\/backlog\/stories\/x\.md`\. The phase handed off, and the runner's gate after it failed: `make test` fails: ✖ a test\. Fix these alone/);
    assert.match(buildPrompt(PROJECT, parseArgs(["x", "2", "--fix-gate"]), UUID, started), /the runner left no issues in `tmp\/state\/full-runs\/x-phase-2-gate\.txt`; run `make check FROM=trunk` and `make test` to see them\. .* check with `make test FILE` for each failing test file and `make check FROM=trunk`, commit/);
  });

  it("has an owner check its clusters as the whole branch when the settings name the whole check alone", () => {
    const alone = parseProjectSettings(JSON.stringify({ version: 1, name: "p", checks: { full: { command: ["make", "check"] } } }));
    assert.match(buildPrompt(alone, parseArgs(["x", "2"]), UUID), /This project checks a cluster, as the whole branch, with `make check`\./);
    assert.match(buildPrompt(alone, parseArgs(["x", "2", "--fix-gate"]), UUID), /; run `make check` to see them\. .*; check with `make check`, commit/);
  });

  it("adds the last phase's note under --final, to a fresh phase, a rest and either fix, before the report line", () => {
    const started = new Date("2026-11-25T18:03:19.490Z");
    const note = /This is the last phase the runner's `phaseCap` allows: .* `final-phase\.md#cap-cut` \(`npm run -s procedure -- final-phase cap-cut --no-core`\)\. Your session id/;
    for (const flags of [[], ["--rest"], ["--fix-handoff"], ["--fix-gate"]]) {
      assert.match(buildPrompt(PROJECT, parseArgs(["x", "2", ...flags, "--final"]), UUID, started), note, flags.join(" "));
      assert.doesNotMatch(buildPrompt(PROJECT, parseArgs(["x", "2", ...flags]), UUID, started), /phaseCap|cap-cut/, flags.join(" "));
    }
    assert.match(buildPrompt(PROJECT, parseArgs(["x", "2", "--rest", "--final"]), UUID, started), /\*\*User decision\*\* line\. This is the last phase/);
  });

  it("builds a session launch's request with every field: the prompt with its note, the context and model overrides in place of the environment", () => {
    const args = { ...parseArgs(["x", "2", "--transport", "session", "--model-override", "opus=fable", "--context", "150000"]), effort: "high", model: "fable" };
    const started = new Date("2026-12-16T12:00:00.000Z");
    const id = "x-phase-owner-p2-ab12cd34";
    const cwd = "/r/.claude/worktrees/x";
    const paths = { report: `${cwd}/tmp/state/full-runs/x-phase-2.md`, runs: `${cwd}/tmp/state/full-runs.jsonl` };
    assert.deepEqual(phaseRequest(PROJECT, args, { id, cwd, units: "/r/tmp/worktrees", started, issues: [], ...paths, headStart: "abc123" }), {
      schema: 1,
      id,
      role: "phase-owner",
      agent: "phase-owner",
      story: "x",
      phase: "2",
      description: "x phase 2",
      prompt: `${launchNote(cwd, id)}${buildPrompt(PROJECT, args, id, started, [], paths.report)}`,
      cwd,
      addDirs: ["/r/tmp/worktrees"],
      model: "fable",
      effort: "high",
      contextThreshold: 150000,
      modelOverrides: { opus: "fable" },
      result: paths.report,
      resume: null,
      runs: paths.runs,
      line: id,
      headStart: "abc123",
      start: started.toISOString(),
    });
    assert.deepEqual(phaseRequest(PROJECT, { ...args, modelOverrides: {} }, { id, cwd, units: "/r/tmp/worktrees", started, issues: [], ...paths, headStart: null }).modelOverrides, {}, "none: an empty object");
    assert.match(phaseRequest(PROJECT, args, { id, cwd, units: "/r/tmp/worktrees", started, issues: [], ...paths, headStart: null }).prompt, /write your report to `\/r\/\.claude\/worktrees\/x\/tmp\/state\/full-runs\/x-phase-2\.md`/);
    assert.doesNotMatch(phaseRequest(PROJECT, args, { id, cwd, units: "/r/tmp/worktrees", started, issues: [], ...paths, headStart: null }).prompt, /cap-cut/);
    const last = { ...args, final: true };
    assert.match(phaseRequest(PROJECT, last, { id, cwd, units: "/r/tmp/worktrees", started, issues: [], ...paths, headStart: null }).prompt, /This is the last phase the runner's `phaseCap` allows: .* `final-phase\.md#cap-cut`/);
  });

  it("builds the staging path and the claude flags, with the phase-owner agent", () => {
    const args = { ...parseArgs(["full-run-costs", "2"]), effort: "high", model: "opus" };
    const flags = claudeArgs(PROJECT, args, UUID);
    assert.deepEqual([flags[0], ...flags.slice(2)], ["-p", "--agent", "phase-owner", "--model", "opus", "--effort", "high", "--permission-mode", "auto", "--strict-mcp-config", "--output-format", "json", "--session-id", UUID]);
    assert.deepEqual(claudeArgs(PROJECT, args, UUID, new Date(), "/repo/tmp/worktrees").slice(-2), ["--add-dir", "/repo/tmp/worktrees"]);
  });

  it("puts the unit worktrees' folder in the main checkout's tmp/worktrees, from a run worktree or the main checkout", () => {
    const { result, root } = replay(SCENES, "units");
    const units = join(root, "tmp", "worktrees");
    assert.deepEqual(result, { fromWorktree: units, fromMain: units });
  });

  it("under --ended, says a rest's phase ended partway, names each file it left changed and unchecked, and each unit worktree the story's leaves left, with its branch and state", () => {
    const { result } = replay(SCENES, "left");
    assert.deepEqual(result, [
      { path: "tmp/worktrees/a.C1", branch: "unit/a.C1", changed: true },
      { path: "tmp/worktrees/a.C2", branch: "unit/a.C2", changed: false },
    ]);
    const started = new Date("2026-11-25T18:03:19.490Z");
    const ended = parseArgs(["a", "2", "--rest", "--ended"]);
    assert.equal(ended.ended, true);
    const kept = "The phase ended partway, with no report: the run worktree is as it was left, with uncommitted edits in 3 files that were never checked: `src/a.ts`, `src/b.ts` (new), `src/c.ts` (deleted).";
    const changed = [{ code: " M", path: "src/a.ts" }, { code: "??", path: "src/b.ts" }, { code: " D", path: "src/c.ts" }];
    const with2 = buildPrompt(PROJECT, { ...ended, left: result, changed }, UUID, started);
    const rest = "This is the rest of phase 2: it was started before, and what it committed is on the branch. A decision the user settled is recorded in the story file under its **User decision** line.";
    const units = "Its leaves left these unit worktrees: `tmp/worktrees/a.C1` on `unit/a.C1`, uncommitted changes; `tmp/worktrees/a.C2` on `unit/a.C2`, clean. Take up each as it stands, continuing or relaunching that leaf from it, and remove none; `conducting.md#resuming` has the rule.";
    assert.equal(with2.slice(with2.indexOf("This is the rest"), with2.indexOf(" Your session id")), `${rest} ${kept} ${units}`);
    const none = buildPrompt(PROJECT, ended, UUID, started);
    assert.equal(none.slice(none.indexOf("The phase ended"), none.indexOf(" Your session id")), "The phase ended partway, with no report: the run worktree holds no uncommitted edit. Its leaves left no unit worktree. `conducting.md#resuming` has the rule.");
    const many = buildPrompt(PROJECT, { ...ended, changed: Array.from({ length: 32 }, (_, i) => ({ code: " M", path: `f${i}` })) }, UUID, started);
    assert.match(many, /in 32 files that were never checked: `f0`, .*`f29`, and 2 more \(`git status --short`\)\. Its leaves/);
    assert.equal("ended" in parseArgs(["a", "2", "--rest"]), false);
    assert.throws(() => parseArgs(["a", "2", "--ended"]), (e) => e instanceof CliRefusal && /goes with --rest/.test(e.message));
  });

  it("starts the process with AGENTS.md and the context hook's threshold, keeping the rest of the environment", async () => {
    // The hook is plain JavaScript with no declarations, so its module is read untyped.
    const hook = (await import("./hooks/context-threshold.mjs" as string)) as { THRESHOLD_ENV: string };
    assert.equal(CONTEXT_ENV, hook.THRESHOLD_ENV);
    assert.deepEqual(claudeEnv({ PATH: "/bin", HOME: "/h", CLAUDE_CODE_DISABLE_CLAUDE_MDS: "1" }), {
      PATH: "/bin",
      HOME: "/h",
      PHASE_OWNER_CONTEXT: "300000",
      CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS: "0",
    });
    assert.deepEqual(claudeEnv({}, { opus: "fable", sonnet: "haiku" }, 250000), { [CONTEXT_ENV]: "250000", CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS: "0", MODEL_OVERRIDES: "opus=fable,sonnet=haiku" });
    assert.deepEqual(claudeEnv({ MODEL_OVERRIDES: "opus=fable" }, {}), { [CONTEXT_ENV]: "300000", CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS: "0" }, "an empty map leaves it unset, an inherited one dropped");
  });

  it("prints one result line, marked FAIL when the report is missing", () => {
    assert.equal(resultLine("tmp/state/full-runs/x-phase-1.md", true, 0, UUID), `conduct: tmp/state/full-runs/x-phase-1.md exit 0 session ${UUID}`);
    assert.equal(resultLine("tmp/state/full-runs/x-phase-1.md", false, 0, UUID), `conduct: FAIL report missing tmp/state/full-runs/x-phase-1.md exit 0 session ${UUID}`);
  });
});

describe("conduct run record", () => {
  const read = (f: string) => readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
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

  it("reads cost, turns and per-model tokens from the JSON result, and no cost fields from output that holds none", () => {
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
    assert.deepEqual(parseResult(""), { fields: {}, result: null });
    assert.deepEqual(parseResult("Error: something broke"), { fields: {}, result: null });
    assert.deepEqual(parseResult(JSON.stringify({ type: "result", result: "x" })), { fields: {}, result: "x" });
  });

  it("appends the result text to the log, and rewrites only that session's line, a resume's totals replacing the first launch's", () => {
    const dir = mkdtempSync(join(tmpdir(), "conduct-"));
    const f = join(dir, "full-runs.jsonl");
    const log = join(dir, "a-planner.log");
    assert.equal(resultJsonPath(log), join(dir, "a-planner.json"));
    writeFileSync(log, "a warning on stderr\n");
    recordStart(f, { proposal: "a.md", role: "planner", session: "s1", start: "t1" });
    recordStart(f, { proposal: "a.md", phase: 2, session: "s2", start: "t2" });
    writeFileSync(resultJsonPath(log), result(2, 1000));
    recordEnd(f, "s1", { end: "t2", exit: 0, ...finishOutput(resultJsonPath(log), log) });
    assert.equal(readFileSync(log, "utf8"), "a warning on stderr\nphase report written\n");
    writeFileSync(resultJsonPath(log), result(3, 5000));
    recordEnd(f, "s1", { end: "t3", exit: 0, ...finishOutput(resultJsonPath(log), log) });
    const [line, other] = read(f);
    assert.deepEqual([line.cost_usd, line.cache_read_tokens, line.end, other], [3, 5005, "t3", { proposal: "a.md", phase: 2, session: "s2", start: "t2" }]);
    assert.deepEqual(finishOutput(join(dir, "missing.json"), log), {});
  });

  it("maps the report's first-line outcome and verify line, an older Outcome field, and a missing report to failed", () => {
    const report = (outcome: string, checks: string) => `${outcome}\n\n**Checks:** ${checks}\n**Incidents:** none\n`;
    assert.deepEqual(reportFields(report("DONE", "npm test passed; `verify: PASS`")), { outcome: "done", verify: "pass" });
    assert.deepEqual(reportFields(report("**HANDOFF**", "verify: FAIL, then verify: PASS after the fix")), { outcome: "handoff", verify: "pass" });
    assert.deepEqual(reportFields(report("PARKED", "Verify: fail (example rows)")), { outcome: "parked", verify: "fail" });
    assert.deepEqual(reportFields("# Phase 1\n\n**Outcome:** BLOCKED\n**Checks:** npm test only\n"), { outcome: "stopped", verify: null });
    // A project whose check is not called verify.
    assert.deepEqual(reportFields(report("DONE", "FAILED once, then PASS: 12 tests")), { outcome: "done", verify: "pass" });
    assert.deepEqual(reportFields("# Phase 1\n\n**Outcome:** PARTIAL\n"), { outcome: "partial", verify: null });
    assert.deepEqual(reportFields("no outcome here"), { outcome: "failed", verify: null });
    assert.deepEqual(reportFields(null), { outcome: "failed" });
  });

  it("gives the phase's number as its index, and nothing for a phase that names none", () => {
    assert.deepEqual(phaseIndex("2"), { phase_index: 2 });
    assert.deepEqual(phaseIndex("P3"), { phase_index: 3 });
    assert.deepEqual(phaseIndex("x"), {});
  });

  it("runs the owner on --model when given, else on the story's own model over the overrides, else on the tier deep through them, each resolved, and records the alias launched", () => {
    const story = (front: string) => `---\n{ "epic": null, "after": [], "related": [], "effort": "high"${front}, "size": 2, "defer_until": null }\n---\nThe story.\n`;
    const fable = { opus: "fable" };
    assert.deepEqual(
      [
        launchModel("sonnet", fable, "s", story(', "model": "opus"')),
        launchModel("deep", fable, "s", story("")),
        launchModel(null, fable, "s", story(', "model": "opus"')),
        launchModel(null, fable, "s", story(', "model": "deep"')),
        launchModel(null, {}, "s", story(', "model": "fable"')),
        launchModel(null, fable, "s", story("")),
        launchModel(null, {}, "s", story("")),
      ],
      ["sonnet", "opus", "opus", "opus", "fable", "fable", "opus"],
    );
    assert.deepEqual(ownerModel({ model: "opus" }), { owner_model: "opus" }, "no override reading: the model as launched");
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
