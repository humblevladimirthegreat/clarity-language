import assert from "node:assert/strict";
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, afterEach, before, beforeEach, describe, it } from "node:test";

import { resultJsonPath } from "../conduct.ts";
import { type AgentLaunch, changedFiles, childEnv, makeWorktree, remoteTip, resultPath, runAgent, statusEntries, subagentSpans } from "./run-queue-procs.ts";
import { classifyGit, git, gitRaw } from "./git-run.ts";

/** Runs git in `cwd` and returns its stdout, failing the test when git fails. */
function must(cwd: string, ...args: string[]): string {
  const r = git(cwd, ...args);
  assert.ok(r.ok, `git ${args.join(" ")}: ${r.out}`);
  return r.out;
}

describe("run-queue procs: git", () => {
  let dir = "";
  let repo = "";
  const saved: Record<string, string | undefined> = {};

  before(() => {
    // No GIT_* variable of the calling process (a hook's GIT_DIR, say) may leak into the temp repos.
    for (const key of Object.keys(process.env).filter((k) => k.startsWith("GIT_"))) {
      saved[key] = process.env[key];
      delete process.env[key];
    }
    dir = mkdtempSync(join(tmpdir(), "run-queue-procs-"));
    repo = join(dir, "repo");
    mkdirSync(repo);
    must(repo, "init", "-q", "-b", "main");
    must(repo, "config", "user.name", "t");
    must(repo, "config", "user.email", "t@example.com");
    must(repo, "config", "commit.gpgsign", "false");
    writeFileSync(join(repo, "f.txt"), "one\n");
    writeFileSync(join(repo, "keep.txt"), "keep\n");
    must(repo, "add", "-A");
    must(repo, "commit", "-q", "-m", "base");
  });

  after(() => {
    rmSync(dir, { recursive: true, force: true });
    Object.assign(process.env, saved);
  });

  it("keeps stdout apart from stderr: a success's out is stdout, a failure's git's message", () => {
    const branched = git(repo, "checkout", "-q", "-b", "side");
    assert.deepEqual(branched, { ok: true, out: "" });
    must(repo, "checkout", "-q", "main");
    assert.equal(must(repo, "rev-parse", "--abbrev-ref", "HEAD"), "main");
    const missing = git(repo, "rev-parse", "--verify", "nope");
    assert.equal(missing.ok, false);
    assert.equal(missing.out, "fatal: Needed a single revision");
    // `git commit` with nothing to commit says so on stdout alone.
    const nothing = git(repo, "commit", "-m", "empty");
    assert.ok(!nothing.ok && /nothing to commit/.test(nothing.out), nothing.out);
  });

  it("classifies a conflict, from a merge's stdout and a rebase's stderr", () => {
    must(repo, "checkout", "-q", "-b", "left", "main");
    writeFileSync(join(repo, "f.txt"), "left\n");
    must(repo, "commit", "-q", "-am", "left");
    must(repo, "checkout", "-q", "-b", "right", "main");
    writeFileSync(join(repo, "f.txt"), "right\n");
    must(repo, "commit", "-q", "-am", "right");
    const merge = git(repo, "merge", "left");
    assert.ok(!merge.ok && merge.reason === "conflict", JSON.stringify(merge));
    assert.match(merge.out, /CONFLICT/);
    must(repo, "merge", "--abort");
    const rebase = git(repo, "rebase", "left");
    assert.ok(!rebase.ok && rebase.reason === "conflict", JSON.stringify(rebase));
    must(repo, "rebase", "--abort");
    must(repo, "checkout", "-q", "main");
  });

  it("classifies a dirty tree, a busy index and a missing ref", () => {
    writeFileSync(join(repo, "f.txt"), "edited\n");
    const checkout = git(repo, "checkout", "-q", "left");
    assert.ok(!checkout.ok && checkout.reason === "dirty", JSON.stringify(checkout));
    must(repo, "checkout", "--", "f.txt");

    writeFileSync(join(repo, ".git", "index.lock"), "");
    writeFileSync(join(repo, "new.txt"), "new\n");
    const add = git(repo, "add", "new.txt");
    rmSync(join(repo, ".git", "index.lock"));
    rmSync(join(repo, "new.txt"));
    assert.ok(!add.ok && add.reason === "busy", JSON.stringify(add));

    for (const args of [
      ["rev-parse", "--verify", "nope"],
      ["show", "nope:f.txt"],
      ["rev-parse", "nope"],
      ["worktree", "add", "-b", "x", join(dir, "wt"), "nope"],
      ["rebase", "nope"],
      ["branch", "-d", "nope"],
    ]) {
      const r = git(repo, ...args);
      assert.ok(!r.ok && r.reason === "no-such-ref", `${args.join(" ")}: ${JSON.stringify(r)}`);
    }
  });

  it("classifies git that did not start as spawn, and anything else as other", () => {
    const r = git(join(dir, "no-such-folder"), "status");
    assert.ok(!r.ok && r.reason === "spawn", JSON.stringify(r));
    assert.ok(r.out.length > 0, "a spawn failure still says why");
    assert.equal(classifyGit(null, ""), "spawn");
    assert.equal(classifyGit(128, "fatal: cannot lock ref 'HEAD'"), "other");
    assert.equal(classifyGit(1, "error: Your local changes to the following files would be overwritten by merge:"), "busy");
    assert.equal(classifyGit(1, "error: Your local changes to the following files would be overwritten by checkout:"), "dirty");
    assert.equal(classifyGit(1, "", "CONFLICT (content): Merge conflict in f.txt"), "conflict");
  });

  it("reads status entries: a leading-space code, a path with a space, an untracked file, a rename", () => {
    writeFileSync(join(repo, "keep.txt"), "changed\n");
    writeFileSync(join(repo, "with space.txt"), "s\n");
    must(repo, "mv", "f.txt", "g.txt");
    const entries = statusEntries(repo);
    must(repo, "mv", "g.txt", "f.txt");
    must(repo, "checkout", "--", "keep.txt");
    rmSync(join(repo, "with space.txt"));
    assert.deepEqual(
      [...entries].sort((a, b) => a.path.localeCompare(b.path)),
      [
        { code: "R ", path: "g.txt" },
        { code: " M", path: "keep.txt" },
        { code: "??", path: "with space.txt" },
      ],
    );
    assert.deepEqual(statusEntries(repo), []);
  });

  it("reads changed files, a path with a space among them, and further diff arguments", () => {
    must(repo, "checkout", "-q", "-b", "spaces", "main");
    writeFileSync(join(repo, "a b.txt"), "x\n");
    writeFileSync(join(repo, "keep.txt"), "changed\n");
    must(repo, "add", "-A");
    must(repo, "commit", "-q", "-m", "spaces");
    assert.deepEqual(changedFiles(repo, "main..spaces"), ["a b.txt", "keep.txt"]);
    assert.deepEqual(changedFiles(repo, ["--diff-filter=A", "main", "spaces"]), ["a b.txt"]);
    assert.deepEqual(changedFiles(repo, "spaces..spaces"), []);
    must(repo, "checkout", "-q", "main");
  });

  it("reads a remote tip from stdout, null for a ref origin lacks", () => {
    const clone = join(dir, "clone");
    must(dir, "clone", "-q", repo, clone);
    assert.equal(remoteTip(clone, "refs/heads/main"), must(repo, "rev-parse", "main"));
    assert.equal(remoteTip(clone, "refs/heads/run/none"), null);
  });

  it("fails loudly, with git's message, when a reader's git fails", () => {
    const plain = join(dir, "plain");
    mkdirSync(plain);
    assert.throws(() => statusEntries(plain), /not a git repository/);
    assert.throws(() => changedFiles(repo, "main..nope"), /no-such-ref/);
    assert.throws(() => remoteTip(repo, "refs/heads/main"), /origin/);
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

describe("run-queue procs: removing a run worktree", () => {
  let dir = "";
  let repo = "";
  const saved: Record<string, string | undefined> = {};

  beforeEach(() => {
    for (const key of Object.keys(process.env).filter((k) => k.startsWith("GIT_"))) {
      saved[key] = process.env[key];
      delete process.env[key];
    }
    dir = mkdtempSync(join(tmpdir(), "run-queue-procs-rm-"));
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

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
    Object.assign(process.env, saved);
  });

  it("removes a run worktree whose linked node_modules the sync replaced with a real directory", () => {
    const made = makeWorktree("a", repo);
    assert.ok(made.ok, made.out);
    const path = join(repo, ".claude", "worktrees", "a");
    assert.ok(lstatSync(join(path, "node_modules")).isSymbolicLink(), "makeWorktree links node_modules");
    // What the sync step does: unlink the link, then `npm ci` leaves a directory of its own.
    rmSync(join(path, "node_modules"));
    mkdirSync(join(path, "node_modules"));
    writeFileSync(join(path, "node_modules", "own-pkg.txt"), "own\n");
    const removed = git(repo, "worktree", "remove", path);
    assert.ok(removed.ok, removed.out);
    assert.ok(!existsSync(path), "the worktree and its own node_modules are gone");
    assert.equal(readFileSync(join(repo, "node_modules", "main-pkg.txt"), "utf8"), "main\n");
  });

  it("removes a run worktree with the link in place and leaves the main checkout's node_modules", () => {
    const made = makeWorktree("b", repo);
    assert.ok(made.ok, made.out);
    const path = join(repo, ".claude", "worktrees", "b");
    assert.ok(lstatSync(join(path, "node_modules")).isSymbolicLink());
    const removed = git(repo, "worktree", "remove", path);
    assert.ok(removed.ok, removed.out);
    assert.ok(!existsSync(path));
    assert.equal(readFileSync(join(repo, "node_modules", "main-pkg.txt"), "utf8"), "main\n");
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

  before(() => {
    for (const key of [...Object.keys(process.env).filter((k) => k.startsWith("GIT_")), "PATH", "TOKEN_REPORT_PROJECTS", "STUB_RESULT", "STUB_RESULT_PATH", "STUB_BACKDATE_MS"]) saved[key] = process.env[key];
    for (const key of Object.keys(saved).filter((k) => k.startsWith("GIT_"))) delete process.env[key];
    dir = mkdtempSync(join(tmpdir(), "run-queue-procs-agent-"));
    root = join(dir, "repo");
    mkdirSync(root);
    must(root, "init", "-q", "-b", "main");
    must(root, "config", "user.name", "t");
    must(root, "config", "user.email", "t@example.com");
    must(root, "config", "commit.gpgsign", "false");
    writeFileSync(join(root, "f.txt"), "one\n");
    must(root, "add", "-A");
    must(root, "commit", "-q", "-m", "base");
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
    const run = await runAgent({ model: "opus", effort: "high", prompt: "go", cwd: root, ...launch });
    logs.push(run.log);
    assert.equal(run.exit, 0);
    const lines = readFileSync(join(root, "tmp", "state", "full-runs.jsonl"), "utf8")
      .split("\n")
      .filter(Boolean)
      .map((l) => JSON.parse(l) as Record<string, unknown>);
    const mine = lines.filter((l) => l["session"] === run.session);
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
      const run = await runAgent({ model: "opus", effort: "high", prompt: "go", cwd: root, role: "retro", id });
      logs.push(run.log);
      return run.result;
    };
    // Written 50 ms after the launch, then stamped 500 ms before now: before the launch, within the slack.
    assert.deepEqual(await read(`rqp-early-${process.pid}`, 500), { ok: true });
    assert.equal(await read(`rqp-stale-${process.pid}`, 5000), null, "an earlier run's file is not read");
  });
});
