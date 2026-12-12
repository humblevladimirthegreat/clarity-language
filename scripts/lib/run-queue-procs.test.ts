import assert from "node:assert/strict";
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, afterEach, before, beforeEach, describe, it } from "node:test";

import { resultJsonPath } from "../conduct.ts";
import { type AgentLaunch, changedFiles, childEnv, makeWorktree, remoteTip, resultPath, runAgent, statusEntries, subagentSpans } from "./run-queue-procs.ts";
import { gitCalls, gitFail, type GitMock, mockGit } from "./git-mock.ts";
import { classifyGit, type GitFailure, git, gitRaw } from "./git-run.ts";

/** Runs git in `cwd` and returns its stdout, failing the test when git fails. */
function must(cwd: string, ...args: string[]): string {
  const r = git(cwd, ...args);
  assert.ok(r.ok, `git ${args.join(" ")}: ${r.out}`);
  return r.out;
}

describe("run-queue procs: git's readers", () => {
  it("reads status entries: a leading-space code, a path with a space, an untracked file, a rename's new path", () => {
    const run = mockGit({ status: " M keep.txt\0?? with space.txt\0R  g.txt\0f.txt\0" });
    assert.deepEqual(statusEntries("/r", run), [
      { code: " M", path: "keep.txt" },
      { code: "??", path: "with space.txt" },
      { code: "R ", path: "g.txt" },
    ]);
    assert.deepEqual(gitCalls(run), ["status --porcelain=v1 -z"]);
    assert.deepEqual(statusEntries("/r", mockGit({ status: "" })), []);
  });

  it("reads changed files, a path with a space among them, for a range or further diff arguments", () => {
    const run = mockGit({ diff: "a b.txt\0keep.txt\0" });
    assert.deepEqual(changedFiles("/r", "main..spaces", run), ["a b.txt", "keep.txt"]);
    assert.deepEqual(changedFiles("/r", ["--diff-filter=A", "main", "spaces"], run), ["a b.txt", "keep.txt"]);
    assert.deepEqual(gitCalls(run), ["diff --name-only -z main..spaces", "diff --name-only -z --diff-filter=A main spaces"]);
  });

  it("reads a remote tip from ls-remote's stdout, null for a ref origin lacks", () => {
    const run = mockGit({ "ls-remote origin refs/heads/main": "abc123\trefs/heads/main\n", "ls-remote origin refs/heads/run/none": "" });
    assert.equal(remoteTip("/r", "refs/heads/main", run), "abc123");
    assert.equal(remoteTip("/r", "refs/heads/run/none", run), null);
  });

  it("fails loudly, with git's message, when a reader's git fails", () => {
    const run = mockGit({ status: gitFail("fatal: not a git repository"), diff: gitFail("fatal: bad revision 'main..nope'", "no-such-ref"), "ls-remote": gitFail("fatal: 'origin' does not appear to be a git repository") });
    assert.throws(() => statusEntries("/r", run), { message: "git status --porcelain=v1 -z failed in /r (other): fatal: not a git repository" });
    assert.throws(() => changedFiles("/r", "main..nope", run), /no-such-ref/);
    assert.throws(() => remoteTip("/r", "refs/heads/main", run), /origin/);
  });
});

describe("run-queue procs: classifying git's failures", () => {
  it("classifies git's messages: a conflict, a dirty tree, a busy index, a missing ref, a spawn failure, anything else", () => {
    const rebase = "Rebasing (1/1)error: could not apply c466dcc... right\nhint: Resolve all conflicts manually\nCould not apply c466dcc... # right";
    const cases: [number | null, string, string, GitFailure][] = [
      [1, "", "Auto-merging f.txt\nCONFLICT (content): Merge conflict in f.txt\nAutomatic merge failed; fix conflicts and then commit the result.", "conflict"],
      [1, rebase, "Auto-merging f.txt\nCONFLICT (content): Merge conflict in f.txt", "conflict"],
      [1, "error: Your local changes to the following files would be overwritten by checkout:\n\tf.txt\nPlease commit your changes or stash them before you switch branches.\nAborting", "", "dirty"],
      [128, "fatal: Unable to create '/r/.git/index.lock': File exists.", "", "busy"],
      [1, "error: Your local changes to the following files would be overwritten by merge:", "", "busy"],
      [128, "fatal: Needed a single revision", "", "no-such-ref"],
      [128, "fatal: invalid object name 'nope'.", "", "no-such-ref"],
      [128, "fatal: ambiguous argument 'nope': unknown revision or path not in the working tree.", "nope", "no-such-ref"],
      [128, "fatal: invalid reference: nope", "", "no-such-ref"],
      [128, "fatal: invalid upstream 'nope'", "", "no-such-ref"],
      [1, "error: branch 'nope' not found", "", "no-such-ref"],
      [null, "", "", "spawn"],
      [128, "fatal: cannot lock ref 'HEAD'", "", "other"],
    ];
    assert.deepEqual(
      cases.map(([exit, stderr, stdout]) => classifyGit(exit, stderr, stdout)),
      cases.map((c) => c[3]),
    );
  });
});

describe("run-queue procs: a real repo", () => {
  let dir = "";
  let repo = "";
  const saved: Record<string, string | undefined> = {};

  before(() => {
    // No GIT_* variable of the calling process (a hook's GIT_DIR, say) may leak into the temp repo.
    for (const key of Object.keys(process.env).filter((k) => k.startsWith("GIT_"))) {
      saved[key] = process.env[key];
      delete process.env[key];
    }
    dir = mkdtempSync(join(tmpdir(), "run-queue-procs-"));
    repo = join(dir, "repo");
    mkdirSync(join(repo, "node_modules"), { recursive: true });
    must(repo, "init", "-q", "-b", "main");
    must(repo, "config", "user.name", "t");
    must(repo, "config", "user.email", "t@example.com");
    must(repo, "config", "commit.gpgsign", "false");
    writeFileSync(join(repo, ".gitignore"), "node_modules\n");
    writeFileSync(join(repo, "f.txt"), "one\n");
    writeFileSync(join(repo, "node_modules", "main-pkg.txt"), "main\n");
    must(repo, "add", "-A");
    must(repo, "commit", "-q", "-m", "base");
  });

  after(() => {
    rmSync(dir, { recursive: true, force: true });
    Object.assign(process.env, saved);
  });

  it("keeps stdout apart from stderr: a success's out is stdout, a failure's git's message, else its stdout", () => {
    assert.deepEqual(git(repo, "rev-parse", "--abbrev-ref", "HEAD"), { ok: true, out: "main" });
    assert.deepEqual(git(repo, "rev-parse", "--verify", "nope"), { ok: false, out: "fatal: Needed a single revision", reason: "no-such-ref" });
    // `git commit` with nothing to commit says so on stdout alone.
    const nothing = git(repo, "commit", "-m", "empty");
    assert.ok(!nothing.ok && /nothing to commit/.test(nothing.out), nothing.out);
    const r = git(join(dir, "no-such-folder"), "status");
    assert.ok(!r.ok && r.reason === "spawn" && r.out.length > 0, JSON.stringify(r));
  });

  it("reads output over spawnSync's 1 MB default whole", () => {
    const big = `${"x".repeat(3 * 1024 * 1024)}\n`;
    const file = join(dir, "big.txt");
    writeFileSync(file, big);
    const blob = must(repo, "hash-object", "-w", file);
    const read = gitRaw(repo, "cat-file", "-p", blob);
    assert.ok(read.ok, read.out.slice(0, 200));
    assert.equal(read.out.length, big.length);
  });

  it("makes a run worktree with node_modules linked, which removing it leaves in the main checkout", () => {
    const made = makeWorktree("a", repo);
    assert.ok(made.ok, made.out);
    const path = join(repo, ".claude", "worktrees", "a");
    assert.equal(must(path, "rev-parse", "--abbrev-ref", "HEAD"), "run/a");
    assert.ok(lstatSync(join(path, "node_modules")).isSymbolicLink(), "makeWorktree links node_modules");
    assert.deepEqual(makeWorktree("a", repo), { ok: true, out: `exists: ${path}` });
    must(repo, "worktree", "remove", path);
    assert.equal(readFileSync(join(repo, "node_modules", "main-pkg.txt"), "utf8"), "main\n");
  });
});

describe("run-queue procs: the child environment", () => {
  it("drops npm_config_allow_scripts and keeps the rest", () => {
    const saved = process.env["npm_config_allow_scripts"];
    process.env["npm_config_allow_scripts"] = "true";
    try {
      const env = childEnv();
      assert.ok(!("npm_config_allow_scripts" in env));
      assert.equal(env["PATH"], process.env["PATH"]);
      assert.equal(process.env["npm_config_allow_scripts"], "true", "this process's own environment is left as it was");
    } finally {
      if (saved === undefined) delete process.env["npm_config_allow_scripts"];
      else process.env["npm_config_allow_scripts"] = saved;
    }
  });
});

describe("run-queue procs: a failing worktree add", () => {
  it("adds the worktree on a branch with no upstream, and hands back git's failure", () => {
    const run = mockGit({ worktree: gitFail("fatal: invalid reference: origin/run/z", "no-such-ref") });
    assert.deepEqual(makeWorktree("z", "/r", "run/z", "origin/run/z", run), { ok: false, out: "fatal: invalid reference: origin/run/z", reason: "no-such-ref" });
    assert.deepEqual(gitCalls(run), ["worktree add --no-track -b run/z /r/.claude/worktrees/z origin/run/z"]);
  });
});

describe("run-queue procs: subagent spans", () => {
  it("skips a .meta.json of another shape, as a missing one", () => {
    const config = mkdtempSync(join(tmpdir(), "run-queue-procs-config-"));
    const saved = process.env["CLAUDE_CONFIG_DIR"];
    process.env["CLAUDE_CONFIG_DIR"] = config;
    try {
      const cwd = "/w/x";
      const sub = join(config, "projects", "-w-x", "s1", "subagents");
      mkdirSync(sub, { recursive: true });
      const line = (t: string) => `{"timestamp":"${t}"}\n`;
      writeFileSync(join(sub, "a.meta.json"), JSON.stringify({ agentType: "worker", description: "one" }));
      writeFileSync(join(sub, "a.jsonl"), line("2026-12-05T01:00:00Z") + line("2026-12-05T02:00:00Z"));
      writeFileSync(join(sub, "b.meta.json"), JSON.stringify({ agentType: 7 }));
      writeFileSync(join(sub, "b.jsonl"), line("2026-12-05T01:00:00Z"));
      writeFileSync(join(sub, "c.meta.json"), "not json");
      writeFileSync(join(sub, "c.jsonl"), line("2026-12-05T01:00:00Z"));
      const spans = subagentSpans(cwd, "s1", new Date("2026-12-05T00:00:00Z"));
      assert.deepEqual(spans, [{ type: "worker", description: "one", start: new Date("2026-12-05T01:00:00Z"), end: new Date("2026-12-05T02:00:00Z") }]);
    } finally {
      if (saved === undefined) delete process.env["CLAUDE_CONFIG_DIR"];
      else process.env["CLAUDE_CONFIG_DIR"] = saved;
      rmSync(config, { recursive: true, force: true });
    }
  });
});

describe("run-queue procs: agent lines", () => {
  let dir = "";
  let root = "";
  const saved: Record<string, string | undefined> = {};
  const logs: string[] = [];
  let run: GitMock;

  before(() => {
    for (const key of [...Object.keys(process.env).filter((k) => k.startsWith("GIT_")), "PATH", "TOKEN_REPORT_PROJECTS", "STUB_RESULT", "STUB_RESULT_PATH", "STUB_BACKDATE_MS"]) saved[key] = process.env[key];
    for (const key of Object.keys(saved).filter((k) => k.startsWith("GIT_"))) delete process.env[key];
    dir = mkdtempSync(join(tmpdir(), "run-queue-procs-agent-"));
    root = join(dir, "repo");
    // A main checkout to `checkoutAt`; git itself is the mocked `run` below.
    mkdirSync(join(root, ".git"), { recursive: true });
    run = mockGit({ "rev-parse HEAD": "abc", "rev-parse --path-format=absolute --git-common-dir": join(root, ".git") }, "");
    // A stub `claude`: it writes the result file the test names, then prints a result object. It waits first, as a
    // file's mtime comes from a coarse clock that can lag the launch's start by a few milliseconds. With
    // STUB_BACKDATE_MS it then sets the file's mtime that many milliseconds before now.
    const bin = join(dir, "bin");
    mkdirSync(bin);
    const backdate = `if [ -n "$STUB_BACKDATE_MS" ]; then node -e "const t = (Date.now() - Number(process.env.STUB_BACKDATE_MS)) / 1000; require('fs').utimesSync(process.env.STUB_RESULT_PATH, t, t)"; fi`;
    const stub = ["#!/bin/sh", 'if [ -n "$STUB_RESULT_PATH" ]; then sleep 0.05; printf \'%s\' "$STUB_RESULT" > "$STUB_RESULT_PATH"; fi', backdate, "printf '%s' '{\"type\":\"result\",\"result\":\"done\",\"total_cost_usd\":0.5}'", ""];
    writeFileSync(join(bin, "claude"), stub.join("\n"), { mode: 0o755 });
    mkdirSync(join(dir, "projects"));
    process.env["PATH"] = `${bin}:${saved["PATH"] ?? ""}`;
    process.env["TOKEN_REPORT_PROJECTS"] = join(dir, "projects");
  });

  afterEach(() => {
    delete process.env["STUB_RESULT"];
    delete process.env["STUB_RESULT_PATH"];
    delete process.env["STUB_BACKDATE_MS"];
  });

  after(() => {
    for (const log of logs) for (const file of [log, resultJsonPath(log)]) rmSync(file, { force: true });
    rmSync(dir, { recursive: true, force: true });
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  /** Runs one agent through `runAgent` in the temp repo and returns its line of full-runs.jsonl. */
  async function lineOf(launch: Omit<AgentLaunch, "model" | "effort" | "prompt" | "cwd">): Promise<Record<string, unknown>> {
    const ran = await runAgent({ model: "opus", effort: "high", prompt: "go", cwd: root, ...launch }, run);
    logs.push(ran.log);
    assert.equal(ran.exit, 0);
    const lines = readFileSync(join(root, "tmp", "state", "full-runs.jsonl"), "utf8")
      .split("\n")
      .filter(Boolean)
      .map((l) => JSON.parse(l) as Record<string, unknown>);
    const mine = lines.filter((l) => l["session"] === ran.session);
    assert.equal(mine.length, 1);
    return mine[0]!;
  }

  it("writes a schema 2 line: role, story and wall_ms beside the cost", async () => {
    const line = await lineOf({ role: "retro", id: `rqp-one-${process.pid}` });
    assert.equal(line["schema"], 2);
    assert.equal(line["role"], "retro");
    assert.equal(line["story"], `rqp-one-${process.pid}`);
    assert.equal(line["proposal"], `rqp-one-${process.pid}.md`);
    assert.equal(typeof line["wall_ms"], "number");
    assert.equal(line["cost_usd"], 0.5);
    assert.equal(line["head_start"], "abc");
    assert.ok(!("phases_planned" in line) && !("small" in line));
  });

  it("names an opt- id's story without the prefix, its proposal with it", async () => {
    const line = await lineOf({ role: "optimization-applier", id: `opt-rqp-two-${process.pid}` });
    assert.equal(line["story"], `rqp-two-${process.pid}`);
    assert.equal(line["proposal"], `opt-rqp-two-${process.pid}.md`);
  });

  it("keeps a resumed session's one line, its start the first launch's", async () => {
    const id = `rqp-three-${process.pid}`;
    const line = await lineOf({ role: "retro", id });
    const resumed = await lineOf({ role: "retro", id, tag: "revise", resume: line["session"] as string });
    assert.equal(resumed["start"], line["start"]);
    assert.equal(resumed["wall_ms"], Date.parse(resumed["end"] as string) - Date.parse(line["start"] as string));
  });

  it("reads a result file stamped a little before the launch, and not one stamped well before it", async () => {
    const read = async (id: string, backdateMs: number): Promise<unknown> => {
      process.env["STUB_RESULT"] = '{"ok":true}';
      process.env["STUB_RESULT_PATH"] = resultPath(root, { id, role: "retro" });
      process.env["STUB_BACKDATE_MS"] = String(backdateMs);
      const ran = await runAgent({ model: "opus", effort: "high", prompt: "go", cwd: root, role: "retro", id }, run);
      logs.push(ran.log);
      return ran.result;
    };
    // Written 50 ms after the launch, then stamped 500 ms before now: before the launch, within the slack.
    assert.deepEqual(await read(`rqp-early-${process.pid}`, 500), { ok: true });
    assert.equal(await read(`rqp-stale-${process.pid}`, 5000), null, "an earlier run's file is not read");
  });
});
