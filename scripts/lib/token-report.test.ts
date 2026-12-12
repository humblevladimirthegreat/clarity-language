// Runs scripts/token-report.mjs on a small synthetic transcript folder built here (no real transcripts): in this
// process, through its tokenReport export with a mocked git, and spawned once in a real `git init` repo, for what a
// spawn alone shows (the loader the script registers under plain node, the real git, and the exit code it passes on).
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";

import { CliRefusal } from "../../src/define-cli.mjs";
import { REPO_ROOT } from "../../src/repo-paths.js";
import { cli, tokenReport } from "../token-report.mjs";
import { gitCalls, gitFail, mockGit, type GitMock } from "./git-mock.ts";
import { git } from "./git-run.ts";

type Call = { name: string; input: Record<string, unknown>; result: string };

const usage = (ctx: number) => ({ input_tokens: 10, cache_read_input_tokens: ctx, cache_creation_input_tokens: 100, output_tokens: 50 });

/** A transcript: one assistant message and one tool result per call, then a closing message. */
function transcript(calls: Call[]): string {
  const out: object[] = [];
  const at = (n: number) => `2026-01-0${1 + (n % 2)}T10:00:0${n % 10}.000Z`;
  calls.forEach((c, i) => {
    const id = `toolu_${i}`;
    out.push({ type: "assistant", timestamp: at(i), message: { id: `msg_${i}`, usage: usage(1000 * (i + 1)), content: [{ type: "tool_use", id, name: c.name, input: c.input }] } });
    out.push({ type: "user", timestamp: at(i), message: { content: [{ type: "tool_result", tool_use_id: id, content: c.result }] } });
  });
  out.push({ type: "assistant", timestamp: at(9), message: { id: "msg_end", usage: usage(9000), content: [{ type: "text", text: "done" }] } });
  return out.map((o) => JSON.stringify(o)).join("\n") + "\n";
}

const bash = (command: string, result = "ok"): Call => ({ name: "Bash", input: { command }, result });

/** A main session: one API call with text and two tool calls, then one that writes its whole context again (a cache expiry). */
function mainTranscript(): string {
  const at = "2026-01-01T10:00:00.000Z";
  const out = [
    { type: "assistant", timestamp: at, message: { id: "m1", usage: { input_tokens: 10, cache_read_input_tokens: 2000, output_tokens: 100 }, content: [{ type: "text", text: "Looking at the docs folder first." }] } },
    { type: "assistant", timestamp: at, message: { id: "m1", usage: { input_tokens: 10, cache_read_input_tokens: 2000, output_tokens: 100 }, content: [{ type: "tool_use", id: "t1", name: "Bash", input: { command: "ls docs" } }] } },
    { type: "assistant", timestamp: at, message: { id: "m1", usage: { input_tokens: 10, cache_read_input_tokens: 2000, output_tokens: 100 }, content: [{ type: "tool_use", id: "t2", name: "Bash", input: { command: "ls src" } }] } },
    { type: "user", timestamp: at, message: { content: [{ type: "tool_result", tool_use_id: "t1", content: "SECRET-BODY-1" }] } },
    { type: "user", timestamp: at, message: { content: [{ type: "tool_result", tool_use_id: "t2", content: "x".repeat(720) }] } },
    { type: "assistant", timestamp: at, message: { id: "m2", usage: { input_tokens: 10, cache_creation: { ephemeral_5m_input_tokens: 40000 }, cache_creation_input_tokens: 40000, output_tokens: 100 }, content: [{ type: "tool_use", id: "t3", name: "Read", input: { file_path: "docs/a.md" } }] } },
    { type: "user", timestamp: at, message: { content: [{ type: "tool_result", tool_use_id: "t3", content: "SECRET-BODY-3" }] } },
    { type: "assistant", timestamp: at, message: { id: "m3", usage: { input_tokens: 10, cache_read_input_tokens: 40000, output_tokens: 10 }, content: [{ type: "text", text: "done" }] } },
  ];
  return out.map((o) => JSON.stringify(o)).join("\n") + "\n";
}

/**
 * A folder to run the report in: with --session it reads its checkout's commits, run lines and files, and this
 * repo's history costs it seconds a run. Its git is mocked (`checkoutGit`).
 */
function throwawayCheckout(): string {
  return realpathSync(mkdtempSync(join(tmpdir(), "ageben-token-report-checkout-")));
}

/**
 * Git mocked as for a repo with no commits whose main checkout is `root`: `git` (trimmed) answers the checkout roots,
 * `gitRaw` finds no branch main and lists no commit on any ref.
 */
function checkoutGit(root: string): { git: GitMock; gitRaw: GitMock } {
  return {
    git: mockGit({ "rev-parse --path-format=absolute --git-common-dir": join(root, ".git"), "rev-parse --show-toplevel": root }),
    gitRaw: mockGit({ "rev-parse --verify --quiet": gitFail(""), "log --all": "" }),
  };
}

type Report = { status: number; stdout: string; stderr: string; git: GitMock; gitRaw: GitMock };

/** The report for `args` in checkout `cwd`, with `env` over this process's environment and git mocked by `checkoutGit`. */
async function report(args: string[], cwd: string, env: Record<string, string> = {}): Promise<Report> {
  const out: string[] = [];
  const err: string[] = [];
  const gits = checkoutGit(cwd);
  const status = await tokenReport(args, { cwd, env: { ...process.env, ...env }, out: (l) => out.push(`${l}\n`), err: (l) => err.push(`${l}\n`), ...gits });
  return { status, stdout: out.join(""), stderr: err.join(""), ...gits };
}

/** A report's stdout, after checking that it exited 0. */
function ok(r: Report): string {
  assert.equal(r.status, 0, r.stderr);
  return r.stdout;
}

describe("token-report", () => {
  let dir = "";
  let checkout = "";
  before(() => {
    dir = mkdtempSync(join(tmpdir(), "ageben-token-report-"));
    checkout = throwawayCheckout();
    writeFileSync(join(dir, "aaaa1111.jsonl"), mainTranscript());
    const subs = join(dir, "aaaa1111", "subagents");
    mkdirSync(subs, { recursive: true });
    const unit = (id: string, desc: string, extra: Call[]) => {
      writeFileSync(join(subs, `agent-${id}.meta.json`), JSON.stringify({ description: desc, agentType: "general-purpose" }));
      writeFileSync(
        join(subs, `agent-${id}.jsonl`),
        transcript([
          bash(`cat > tmp/scratch/${desc.toLowerCase().replace(" ", "-")}-sweep.ts <<'EOF'\nconsole.log(1)\nEOF`),
          bash(`npx --no-install tsx tmp/scratch/${desc.toLowerCase().replace(" ", "-")}-sweep.ts`),
          bash("grep -n 'zorp quux' src/a.ts | head"),
          ...extra,
        ]),
      );
    };
    unit("b1b1b1", "Unit B1", [bash("node scripts/reading.mjs probe tmp/scratch/p.txt"), bash("npm run -s verify -- --fast", "verify: PASS")]);
    unit("b2b2b2", "Unit B2", []);
    unit("b3b3b3", "Unit B3", []);
  });
  after(() => {
    rmSync(dir, { recursive: true, force: true });
    rmSync(checkout, { recursive: true, force: true });
  });

  const runWith = async (fireLog: string, ...args: string[]) => ok(await report(["--dir", dir, "--since", "2020-01-01", ...args], checkout, { HOOK_FIRE_LOG: fireLog }));
  const run = (...args: string[]) => runWith(join(dir, "no-hook-fires.jsonl"), ...args);

  it("reports the whole folder by default", async () => {
    assert.match(await run(), /1 sessions, 3 subagents/);
  });

  it("--agent picks subagents by description text or id prefix", async () => {
    assert.match(await run("--agent", "unit b2"), /0 sessions, 1 subagents/);
    assert.match(await run("--agent", "b3b3"), /0 sessions, 1 subagents/);
    assert.match(await run("--agent", "nothing like it"), /No transcript .* matches --agent nothing like it/);
  });

  it("--session picks that session and its subagents; with --agent only the matching subagents", async () => {
    assert.match(await run("--session", "aaaa"), /1 sessions, 3 subagents/);
    assert.match(await run("--session", "aaaa", "--agent", "B1"), /0 sessions, 1 subagents/);
    const none = await report(["--dir", dir, "--since", "2020-01-01", "--session", "zzzz"], checkout, { HOOK_FIRE_LOG: join(dir, "no-hook-fires.jsonl") });
    assert.deepEqual([none.status, none.stderr], [1, "no transcript for session zzzz\n"]);
  });

  it("--calls prints one line per tool call with the repo's kinds", async () => {
    const out = await run("--agent", "Unit B1", "--calls");
    const lines = out.slice(out.indexOf("## Tool calls")).split("\n").filter((l) => /^ +\d+ /.test(l));
    assert.deepEqual(
      lines.map((l) => l.trim().split(/\s{2,}|\s+(?=\d+k)/)[0]?.replace(/^\d+\s+/, "")),
      ["scripted edit", "one-off tool", "exploration", "probe", "check"],
    );
    assert.match(lines[0] ?? "", /^\s+1 scripted edit\s+0k\s+1k\s+\d+k\s+\d+k\s+[\d.]+%  Bash: cat > tmp\/scratch\/unit-b1-sweep\.ts/);
    assert.match(lines[4] ?? "", /^\s+5 check .* 5k /);
  });

  const callRows = (out: string) => out.slice(out.indexOf("## Tool calls")).split("\n").filter((l) => /^ +\d+ /.test(l));

  it("--calls shows each API call's cost once, and a cache expiry as one large cost", async () => {
    const rows = callRows(await run("--session", "aaaa", "--calls"));
    // input 10 + read 200 + output 500 = 710; then 10 + 40000 × 1.25 + 500 = 50510
    assert.match(rows[0] ?? "", /^\s+1 exploration\s+0k\s+2k\s+1k\s/);
    assert.match(rows[1] ?? "", /^\s+2 exploration\s+0k\s+2k\s+"\s/);
    assert.match(rows[2] ?? "", /^\s+3 exploration\s+0k\s+40k\s+51k\s/);
  });

  it("--agent main picks the main transcripts only, so --calls lists the calls --show main addresses", async () => {
    const out = await run("--session", "aaaa", "--agent", "main", "--calls");
    assert.match(out, /1 sessions, 0 subagents/);
    assert.match(out, /## Subagents[^\n]*\n  none \(--agent main/);
    const calls = out.slice(out.indexOf("## Tool calls"), out.indexOf("## Cache writes"));
    assert.match(calls, /aaaa1111 main \(3 tool calls/);
    assert.doesNotMatch(calls, / sub |unit-b|zorp/);
    assert.deepEqual(callRows(calls).map((l) => l.trim().split(/\s+/)[0]), ["1", "2", "3"]);
    assert.match(callRows(calls)[0] ?? "", /Bash: ls docs/);
    assert.match(callRows(calls)[2] ?? "", /Read: docs\/a\.md/);
    assert.match(await run("--agent", "MAIN"), /1 sessions, 0 subagents/);
    assert.match(await run("--session", "aaaa", "--agent", "nobody"), /No transcript .* matches --session aaaa --agent nobody/);
    const sub = await run("--session", "aaaa", "--agent", "b1b1", "--calls");
    assert.match(sub, /0 sessions, 1 subagents/);
    const subCalls = sub.slice(sub.indexOf("## Tool calls"), sub.indexOf("## Cache writes"));
    assert.doesNotMatch(subCalls, /aaaa1111 main|ls docs/);
    assert.equal(callRows(subCalls).length, 5);
  });

  it("--top keeps the costliest rows per transcript, in call order, and counts the rest", async () => {
    const out = await run("--session", "aaaa", "--calls", "--top", "2");
    const calls = out.slice(out.indexOf("## Tool calls"));
    const main = /aaaa1111 main[^\n]*\n((?: {4}[^\n]*\n)*)/.exec(calls)?.[1] ?? "";
    assert.deepEqual(main.split("\n").filter((l) => /^ +\d+ /.test(l)).map((l) => l.trim().split(" ")[0]), ["1", "3"]);
    assert.match(main, /… 1 rows left out \(--top 2\)/);
  });

  it("--show prints the text before each call, its input, and its result's size, never the body", async () => {
    const out = await run("--session", "aaaa", "--show", "main:1-2");
    assert.match(out, /^## Tool calls 1-2 of aaaa1111 main/);
    assert.match(out, /1 exploration {2}cost 1k .*\n {4}text: Looking at the docs folder first\.\n {4}input: ls docs\n {4}result: 13 chars/);
    assert.match(out, /2 exploration {2}cost " \(API call shared with the call before; 1k\).*\n {4}input: ls src\n {4}result: 720 chars, ~0k tokens/);
    assert.doesNotMatch(out, /SECRET-BODY|## Spend|text: Looking.*\n.*\n.*\n.*\n {4}text/);
    assert.match(await run("--show", "b2b2:1-1"), /sub b2b2b2 Unit B2[\s\S]*input: cat > tmp\/scratch\/unit-b2-sweep\.ts/);
  });

  it("a listing over 200 rows prints each transcript's 10 costliest and saves the rest under tmp/logs", async () => {
    const big = mkdtempSync(join(tmpdir(), "ageben-token-report-big-"));
    try {
      writeFileSync(join(big, "cccc3333.jsonl"), transcript(Array.from({ length: 205 }, (_, i) => bash(`ls dir${i}`))));
      const out = ok(await report(["--dir", big, "--since", "2020-01-01", "--calls"], checkout));
      assert.match(out, /205 rows: each transcript's 10 costliest here; the full listing is in tmp\/logs\/token-report-calls\.txt/);
      assert.equal(callRows(out).length, 10);
      assert.match(out, /… 195 rows left out \(see tmp\/logs\/token-report-calls\.txt\)/);
      const saved = readFileSync(join(REPO_ROOT, "tmp/logs/token-report-calls.txt"), "utf8");
      assert.equal(callRows(saved).length, 205);
    } finally {
      rmSync(big, { recursive: true, force: true });
    }
  });

  it("--meta-reads prints a share row per agent type and each type's meta pages", async () => {
    const meta = mkdtempSync(join(tmpdir(), "ageben-token-report-meta-"));
    try {
      const page = "docs/meta/code-layout.md";
      mkdirSync(join(checkout, "docs", "meta"), { recursive: true });
      writeFileSync(join(checkout, page), "# Code layout\n");
      writeFileSync(join(meta, "mmmm1111.jsonl"), transcript([{ name: "Read", input: { file_path: join(checkout, page) }, result: "x".repeat(4000) }]));
      const subs = join(meta, "mmmm1111", "subagents");
      mkdirSync(subs, { recursive: true });
      writeFileSync(join(subs, "agent-w1w1w1.meta.json"), JSON.stringify({ description: "Unit W1", agentType: "worker" }));
      writeFileSync(join(subs, "agent-w1w1w1.jsonl"), transcript([bash(`sed -n '1,20p' ${page}`, "y".repeat(800))]));
      const out = ok(await report(["--dir", meta, "--since", "2020-01-01", "--meta-reads"], checkout));
      assert.match(out, /## Meta reads by agent type/);
      assert.match(out, /\n\s+session\s+1\s+\d+k\s+\d+k\s+[\d.]+%/);
      assert.match(out, /\n\s+worker\s+1\s+\d+k\s+\d+k\s+[\d.]+%/);
      // The main session read the page whole, the worker a range of it.
      assert.match(out, /session: page[^\n]*\n\s+docs\/meta\/code-layout\.md\s+1\s+1\s+0\s+0\s/);
      assert.match(out, /worker: page[^\n]*\n\s+docs\/meta\/code-layout\.md\s+1\s+0\s+1\s+0\s/);
      assert.match(out, /docs\/meta\/code-layout\.md\s+session, worker/);
      assert.doesNotMatch(out, /## Spend/);
    } finally {
      rmSync(meta, { recursive: true, force: true });
    }
  });

  it("lists shapes that recur in 3 or more subagents, with the unit stem replaced", async () => {
    const out = await run();
    const shapes = out.slice(out.indexOf("## Recurring shapes"), out.indexOf("## Skills"));
    assert.match(shapes, /3\s+3\s+write scratch\/\*-sweep\.ts/);
    assert.match(shapes, /3\s+3\s+run scratch\/\*-sweep\.ts/);
    assert.match(shapes, /3\s+3\s+grep zorp quux/);
    assert.doesNotMatch(shapes, /probe|verify/);
  });

  it("with --session, counts the selected sessions' hook fires per hook and kind, then per agent", async () => {
    // Outside the transcripts folder, which reads every .jsonl in it as a transcript.
    const log = join(checkout, "hook-fires.jsonl");
    const fire = (hook: string, kind: string, session: string, agent: string | null, agentType: string | null) =>
      JSON.stringify({ t: "2026-01-01T10:00:00.000Z", hook, kind, session, agent, agentType });
    writeFileSync(
      log,
      [
        fire("read-guard", "deny", "aaaa1111", "b1b1b1", "general-purpose"),
        fire("read-guard", "deny", "aaaa1111", "b1b1b1", "general-purpose"),
        fire("call-counter", "nudge", "aaaa1111", "b1b1b1", "general-purpose"),
        fire("call-counter", "nudge", "aaaa1111", null, null),
        fire("read-guard", "deny", "zzzz9999", "c9c9c9", "worker"),
      ].join("\n") + "\n",
    );
    const out = await runWith(log, "--session", "aaaa");
    const section = out.slice(out.indexOf("## Hook fires"), out.indexOf("## Skills"));
    assert.ok(out.indexOf("## Recurring shapes") < out.indexOf("## Hook fires"));
    assert.match(section, /4 in the selected sessions/);
    assert.match(section, /2\s+read-guard\s+deny/);
    assert.match(section, /2\s+call-counter\s+nudge/);
    assert.match(section, /3\s+b1b1b1 Unit B1\s+read-guard 2, call-counter 1/);
    assert.match(section, /1\s+main aaaa1111\s+call-counter 1/);
    assert.doesNotMatch(section, /c9c9c9/);
    assert.doesNotMatch(await runWith(log, "--session", "aaaa", "--agent", "nothing like it"), /## Hook fires/);
    assert.doesNotMatch(await runWith(log), /## Hook fires/);
    assert.doesNotMatch(await run("--session", "aaaa"), /## Hook fires/);
    writeFileSync(log, fire("read-guard", "deny", "zzzz9999", null, null) + "\n");
    assert.doesNotMatch(await runWith(log, "--session", "aaaa"), /## Hook fires/);
  });
});

/** A main session with gaps of 3, 1 and 4 minutes; a background build runs through the first and finishes in the second. */
function gappedTranscript(): string {
  const at = (min: number, sec = 0) => `2026-01-01T10:${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}.000Z`;
  const msg = (id: string, time: string, content: object[]) => ({ type: "assistant", timestamp: time, message: { id, usage: usage(1000), content } });
  const result = (id: string, time: string, content: string) => ({ type: "user", timestamp: time, message: { content: [{ type: "tool_result", tool_use_id: id, content }] } });
  const out = [
    msg("g1", at(0), [{ type: "tool_use", id: "tg1", name: "Bash", input: { command: "npm run build", run_in_background: true } }]),
    result("tg1", at(0, 1), "Command running in background with ID: b1."),
    msg("g2", at(3), [{ type: "tool_use", id: "tg2", name: "Read", input: { file_path: "docs/a.md" } }]),
    result("tg2", at(3, 1), "short"),
    { type: "user", timestamp: at(3, 30), message: { content: "<task-notification>\n<task-id>b1</task-id>\n<tool-use-id>tg1</tool-use-id>\n<status>completed</status>\n</task-notification>" } },
    msg("g3", at(4), [{ type: "text", text: "The build is done." }]),
    msg("g4", at(8), [{ type: "tool_use", id: "tg4", name: "Bash", input: { command: "ls docs" } }]),
    result("tg4", at(8, 1), "a.md"),
    msg("g5", at(8, 10), [{ type: "text", text: "done" }]),
  ];
  return out.map((o) => JSON.stringify(o)).join("\n") + "\n";
}

describe("token-report --gaps and Flags", () => {
  let dir = "";
  let checkout = "";
  before(() => {
    dir = mkdtempSync(join(tmpdir(), "ageben-token-report-flags-"));
    checkout = throwawayCheckout();
    // The file the Cluster growth test's transcript reads, about 1k tokens.
    mkdirSync(join(checkout, "scripts", "lib"), { recursive: true });
    writeFileSync(join(checkout, "scripts", "lib", "cluster-size.ts"), "export const fixture = 1;\n".repeat(140));
    writeFileSync(join(dir, "gggg7777.jsonl"), gappedTranscript());
    writeFileSync(join(dir, "ffff5555.jsonl"), transcript([bash("ls")]));
    const subs = join(dir, "ffff5555", "subagents");
    mkdirSync(subs, { recursive: true });
    writeFileSync(join(subs, "agent-w1w1w1.meta.json"), JSON.stringify({ description: "Unit W1", agentType: "worker" }));
    const saved = "/tmp/claude/tool-results/abc.txt";
    writeFileSync(
      join(subs, "agent-w1w1w1.jsonl"),
      transcript([
        bash("npm run verify -- --changed", "verify: FAIL\nfailed: grammar rows"),
        bash("cd /repo && npm run verify -- --changed 2>&1 | tail -5", "verify: PASS"),
        bash("npm run verify -- --changed", "verify: PASS"),
        { name: "Edit", input: { file_path: "src/a.ts", old_string: "a", new_string: "b" }, result: "ok" },
        bash("npm run verify -- --changed", "verify: PASS"),
        bash("npm test", "ℹ pass 3"),
        { name: "Read", input: { file_path: "docs/big.md" }, result: "x".repeat(80_000) },
        bash("grep -rn foo src", `Output too large (80KB). Full output saved to: ${saved}\n\nPreview (first 2KB):`),
        { name: "Read", input: { file_path: saved }, result: "foo" },
        { name: "Read", input: { file_path: saved, offset: 1, limit: 10 }, result: "foo" },
        bash("sleep 999", "Command timed out after 2m 0.0s"),
        { name: "Agent", input: { description: "Unit W1 continuation", prompt: "Carry on." }, result: "done" },
      ]),
    );
  });
  after(() => {
    rmSync(dir, { recursive: true, force: true });
    rmSync(checkout, { recursive: true, force: true });
  });

  const run = async (...args: string[]) => ok(await report(["--dir", dir, "--since", "2020-01-01", ...args], checkout, { HOOK_FIRE_LOG: join(dir, "no-hook-fires.jsonl") }));

  it("--gaps 2 lists the 3- and 4-minute gaps with the calls around them, not the 1-minute one, and marks the background build", async () => {
    const out = await run("--session", "gggg", "--gaps", "2");
    const section = out.slice(out.indexOf("## Gaps over 2 min"));
    assert.match(section, /^## Gaps over 2 min between calls \(2\)/);
    assert.match(section, /\n {2}3\.0 min {2}2026-01-01 10:00 {2}main gggg7777 {2}background running: Bash 1\n {4}before: 1 check {2}Bash: npm run build\n {4}after: {2}2 exploration {2}Read: docs\/a\.md\n/);
    assert.match(section, /\n {2}4\.0 min {2}2026-01-01 10:04 {2}main gggg7777\n {4}before: 2 exploration {2}Read: docs\/a\.md\n {4}after: {2}3 exploration {2}Bash: ls docs/);
    assert.doesNotMatch(section, /1\.0 min/);
    assert.doesNotMatch(await run("--session", "gggg"), /## Gaps over/);
    assert.match(await run("--session", "gggg", "--gaps", "5"), /## Gaps over 5 min between calls \(0\)[^\n]*\n {2}none/);
  });

  it("with --session, the Cluster growth section gives each cluster commit's span, the start and end, and the mean beside CLUSTER_FACTOR", async () => {
    writeFileSync(
      join(dir, "cccc3333.jsonl"),
      transcript([
        bash("npm run -s outline -- --cluster scripts/lib/cluster-size.ts"),
        { name: "Read", input: { file_path: "scripts/lib/cluster-size.ts" }, result: "body" },
        bash(`git commit -m "demo C1: the first cluster"`),
        bash("cat scripts/lib/cluster-size.ts"),
        bash(`git commit -m "demo C2: the second cluster"`),
        bash(`git commit -m "demo: handoff"`),
      ]),
    );
    const out = await run("--session", "cccc");
    const section = out.slice(out.indexOf("## Cluster growth"));
    assert.match(section, /\n {2}demo · cccc3333 · C1: read 1k · growth 2k · ratio \d+\.\d · 2 calls\n {2}demo · cccc3333 · C2: read 1k · growth 2k · ratio \d+\.\d · 2 calls\n/);
    assert.match(section, /\n {2}demo · cccc3333: start 1 calls, context 1k → 1k · end 1 calls, context 5k → 6k\n {2}mean ratio \d+\.\d\d over 2 spans in 1 phase · CLUSTER_FACTOR \d/);
    assert.match(await run("--session", "ffff"), /## Cluster growth[^\n]*\n {2}no cluster commits\n/);
  });

  it("the Flags section lists one row per candidate kind, and not a check rerun after an edit", async () => {
    const out = await run("--session", "ffff");
    const section = out.slice(out.indexOf("## Flags"), out.indexOf("## Subagents"));
    const rows = section.split("\n").filter((l) => /^ {2}\S/.test(l));
    const row = (kind: string, calls: string) => rows.find((l) => l.startsWith(`  ${kind.padEnd(14)} sub w1w1w1 Unit W1  calls ${calls}  `));
    assert.match(section, /^## Flags: kind, transcript, calls, weighted tokens, what \(7 candidates: rerun 2, heavy-in-unit 1, big-read 1, saved-output 1, timeout 1, continuation 1\)/);
    assert.match(row("rerun", "1, 2") ?? "", /npm run verify -- --changed, after a failure$/);
    assert.match(row("rerun", "2, 3") ?? "", /npm run verify -- --changed, after a pass$/);
    assert.match(row("heavy-in-unit", "6") ?? "", /\d+k {2}npm test$/);
    assert.match(row("big-read", "7") ?? "", /22k tokens: docs\/big\.md$/);
    assert.match(row("saved-output", "8, 9") ?? "", /read whole: \/tmp\/claude\/tool-results\/abc\.txt$/);
    assert.match(row("timeout", "11") ?? "", /sleep 999$/);
    assert.match(row("continuation", "12") ?? "", /Unit W1 continuation$/);
    assert.equal(rows.length, 7);
    assert.doesNotMatch(section, /calls (4, 5|5)\b/);
  });

  it("flags no heavy run outside a worker, and says none when nothing is flagged", async () => {
    assert.match(await run("--session", "gggg"), /## Flags: kind, transcript, calls, weighted tokens, what \(0 candidates\)\n {2}none/);
  });
});

describe("token-report --story and --retro", () => {
  let root = "";
  let projects = "";
  before(() => {
    root = realpathSync(mkdtempSync(join(tmpdir(), "story-cli-root-")));
    projects = mkdtempSync(join(tmpdir(), "story-cli-projects-"));
    // A real repo, for the spawned script's real git; the in-process runs mock it.
    assert.ok(git(root, "init", "-q").ok);
    const done = join(root, "docs", "backlog", "done");
    mkdirSync(done, { recursive: true });
    writeFileSync(join(done, "demo.md"), `---\n${JSON.stringify({ status: "done", epic: null })}\n---\n\nBody.\n`);
    writeFileSync(join(done, "demo.state.json"), JSON.stringify({ phases: ["1"], spent: [{ step: "phase 1", points: 2 }], sessions: ["c1000000-1", "gone0000-1"] }));
    mkdirSync(join(root, "tmp", "state"), { recursive: true });
    const line = { proposal: "demo.md", phase: "1", session: "c1000000-1", start: "2026-01-01T10:00:00.000Z", end: "2026-01-01T10:09:00.000Z", exit: 0, cost_usd: 1 };
    writeFileSync(join(root, "tmp", "state", "full-runs.jsonl"), JSON.stringify(line) + "\n");
    const folder = join(projects, `${root.replace(/[^A-Za-z0-9]/g, "-")}--claude-worktrees-demo`);
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, "c1000000-1.jsonl"), transcript([bash("ls docs"), bash("ls src")]));
  });
  after(() => {
    rmSync(root, { recursive: true, force: true });
    rmSync(projects, { recursive: true, force: true });
  });
  const env = () => ({ TOKEN_REPORT_PROJECTS: projects, HOOK_FIRE_LOG: join(root, "none.jsonl") });
  const story = async (...args: string[]) => ok(await report(args, root, env()));

  it("refuses --retro without --story", async () => {
    const out = await report(["--retro"], root, env());
    assert.equal(out.status, 2);
    assert.match(out.stderr, /--retro needs --story/);
  });

  it("runs as a script under plain node, registering the loader the backlog store's modules need, and exits with the report's code", async () => {
    const script = (...args: string[]) => spawnSync("node", [join(REPO_ROOT, "scripts", "token-report.mjs"), ...args], { cwd: root, encoding: "utf8", env: { ...process.env, ...env() } });
    const out = script("--story", "demo");
    assert.equal(out.status, 0, out.stderr);
    assert.match(out.stdout, /^Token report for story demo\n1 sessions, 0 subagents/);
  });

  it("--story finds the story's transcripts in a worktree's folder and prints Steps and Phases after the header", async () => {
    const r = await report(["--story", "demo"], root, env());
    const out = ok(r);
    assert.deepEqual(gitCalls(r.git).slice(0, 2), ["rev-parse --path-format=absolute --git-common-dir", "rev-parse --show-toplevel"]);
    assert.match(out, /^Token report for story demo\n1 sessions, 0 subagents/);
    assert.match(out, /## Steps\n\nphase 1: 2 pts\n {2}c1000000 phase-owner 1: \$\S+ \(recorded \$1\.00\)/);
    assert.match(out, /No transcript: gone0000-1/);
    assert.ok(out.indexOf("## Steps") < out.indexOf("## Phases") && out.indexOf("## Phases") < out.indexOf("## Spend by component"));
  });

  it("--story --retro prints the compact view in its order", async () => {
    const out = await story("--story", "demo", "--retro");
    const order = ["## Steps", "## Phases", "## Gaps over 2 min", "## The 1 costliest transcripts", "## Flags", "## Recurring shapes", "## Hook fires", "## Phase reports"].map((h) => out.indexOf(h));
    assert.ok(order.every((i, n) => i >= 0 && (n === 0 || i > order[n - 1]!)), String(order));
    assert.doesNotMatch(out, /## Spend by component|## Skipped since/);
  });
});

describe("token-report --session without --dir", () => {
  let root = "";
  let projects = "";
  before(() => {
    root = realpathSync(mkdtempSync(join(tmpdir(), "session-cli-root-")));
    projects = mkdtempSync(join(tmpdir(), "session-cli-projects-"));
    const slug = root.replace(/[^A-Za-z0-9]/g, "-");
    for (const [folder, session] of [[slug, "r1000000-1"], [`${slug}--claude-worktrees-demo`, "c1000000-1"]] as const) {
      mkdirSync(join(projects, folder), { recursive: true });
      writeFileSync(join(projects, folder, `${session}.jsonl`), transcript([bash("ls docs"), bash("ls src")]));
    }
  });
  after(() => {
    rmSync(root, { recursive: true, force: true });
    rmSync(projects, { recursive: true, force: true });
  });
  const env = () => ({ TOKEN_REPORT_PROJECTS: projects, HOOK_FIRE_LOG: join(root, "none.jsonl") });
  const session = (ids: string) => report(["--session", ids], root, env());

  it("reads every folder of the repo, so a conductor's transcript in a worktree's folder is found", async () => {
    const out = await session("r1000000,c1000000");
    assert.equal(out.status, 0, out.stderr);
    assert.match(out.stdout, /^Token report[^\n]*\n2 sessions, 0 subagents/);
    assert.doesNotMatch(out.stderr, /warning/);
    // io's git finds the main checkout, io's gitRaw the commits: none on main, none on any ref for Cluster growth.
    assert.ok(gitCalls(out.git).length > 0 && gitCalls(out.git).every((c) => c === "rev-parse --path-format=absolute --git-common-dir"), String(gitCalls(out.git)));
    const raw = gitCalls(out.gitRaw);
    assert.deepEqual(raw.map((c) => c.split(" ").slice(0, 2).join(" ")), ["rev-parse --verify", "log --all"]);
    assert.equal(raw[0], "rev-parse --verify --quiet main^{commit}");
    assert.match(out.stdout, /\(no branch main in the main checkout: commits not counted\)/);
    assert.match(out.stdout, /## Cluster growth[^\n]*\n {2}no cluster commits\n/);
  });

  it("fails, naming it on stderr, for an id it finds no transcript for", async () => {
    const out = await session("r1000000,zz000000");
    assert.equal(out.status, 1, out.stderr);
    assert.match(out.stderr, /^no transcript for session zz000000$/m);
    assert.doesNotMatch(out.stderr, /r1000000/);
    assert.equal(out.stdout, "");
  });

  it("names the API calls it could not price beside the weighted tokens", async () => {
    const folder = join(projects, root.replace(/[^A-Za-z0-9]/g, "-"));
    const lines = [
      { type: "assistant", timestamp: "2026-01-01T10:00:00.000Z", message: { id: "m1", usage: { input_tokens: 100 }, content: [] } },
      { type: "assistant", timestamp: "2026-01-01T10:00:01.000Z", message: { id: "m2", content: [] } },
    ];
    writeFileSync(join(folder, "u1000000-1.jsonl"), lines.map((o) => JSON.stringify(o)).join("\n") + "\n");
    try {
      const out = await session("u1000000");
      assert.equal(out.status, 0, out.stderr);
      assert.match(out.stdout, /2 API calls, 0\.0M weighted tokens, 1 unpriced\n/);
    } finally {
      rmSync(join(folder, "u1000000-1.jsonl"));
    }
  });

  it("throws on a projects folder it cannot list, rather than reading it as none", async () => {
    const file = join(root, "not-a-folder");
    writeFileSync(file, "");
    await assert.rejects(report(["--session", "r1000000"], root, { TOKEN_REPORT_PROJECTS: file, HOOK_FIRE_LOG: join(root, "none.jsonl") }), /cannot list .*not-a-folder/);
  });

  it("--meta-reads with no API calls names the count of the repo's folders, not their paths", async () => {
    const out = await report(["--meta-reads", "--since", "2099-01-01"], root, env());
    assert.equal(out.status, 0, out.stderr);
    assert.equal(out.stdout.trim(), `No API calls in 2 project folders of ${root} between 2099-01-01 and 9999.`);
  });
});

describe("token-report refuses a bad window", () => {
  const run = (...args: string[]) => report(args, REPO_ROOT);

  it("refuses a --since or --until value that is not a date, with one line naming it", async () => {
    for (const flag of ["--since", "--until"]) {
      const out = await run(flag, "notadate");
      assert.equal(out.status, 2, out.stderr);
      assert.equal(out.stderr, `token-report: ${flag} wants a date such as 2026-12-01, not "notadate" (see --help)\n`);
    }
  });

  it("refuses a --top, --gaps or --show value it cannot read, naming what it wanted", () => {
    for (const [args, wanted] of [
      [["--calls", "--top", "0"], /--top wants a whole number of rows/],
      [["--top", "1.5"], /--top wants a whole number of rows/],
      [["--gaps", "soon"], /--gaps wants a number of minutes/],
      [["--gaps", "-1"], /--gaps/],
      [["--show", "a1b2:12"], /--show wants <agent id prefix/],
      [["--show", "a1b2:s1:1-2"], /--show wants <agent id prefix/],
    ] as const) {
      assert.throws(() => cli.read([...args]), (e: unknown) => e instanceof CliRefusal && wanted.test(e.message), args.join(" "));
    }
    const flags = cli.read(["--top", "15", "--gaps", "0.5", "--show", "main:ab:3-4"]).flags as Record<string, unknown>;
    assert.deepEqual([flags["top"], flags["gaps"], flags["show"]], ["15", "0.5", "main:ab:3-4"]);
  });

  it("refuses --meta-reads --agent with no --since, since it would read every date of every folder", async () => {
    const out = await run("--meta-reads", "--agent", "main");
    assert.equal(out.status, 2, out.stderr);
    assert.match(out.stderr, /^token-report: --meta-reads --agent reads every folder of the repo: give it --since \(see --help\)$/m);
  });
});
