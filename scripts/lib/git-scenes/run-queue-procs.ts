/**
 * The git scenes of `run-queue-procs.ts` (`git-scene.ts`): git's readers on a clone with a dirty main and a branch;
 * a run worktree made, and one refused, in a repo with an ignored `node_modules`; a reader in a folder that is no
 * repo; and the lines `runAgent` writes, its `claude` a stub or a fake.
 */
import { spawn } from "node:child_process";
import { EventEmitter } from "node:events";
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, rmSync, utimesSync, writeFileSync, writeSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { defineScenes, type Ignore } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { WORKTREE_SETTINGS_FILE } from "../run-queue-world.ts";
import { resultJsonPath } from "../../conduct.ts";
import { statusEntries } from "../git-status.ts";
import { type AgentLaunch, type AgentSys, changedFiles, makeWorktree, remoteTip, resultPath, runAgent, worktreePath } from "../run-queue-procs.ts";

/** What a reader threw: its message. */
function thrown(read: () => unknown): string {
  try {
    read();
  } catch (e) { // fallback: the reader's throw is what the scene reports
    return (e as Error).message;
  }
  throw new Error("the reader did not throw");
}

/** The result object every `claude` of the agent scene prints. */
export const RESULT_OBJECT = '{"type":"result","result":"done","total_cost_usd":0.5}';

/** The fake clock's zero: a fake launch's times are milliseconds after it. */
export const T0 = Date.parse("2026-12-05T01:00:00.000Z");

/**
 * A fake `sys` for one launch or more: `claude` is a child that writes the result object to its stdout's file, runs
 * `work` (what the agent does while it runs), and closes with 0; the clock gives `times` in turn, a launch's start and
 * then its end, as milliseconds after T0.
 */
function fakeSys(times: number[], work: () => void = () => {}): { sys: AgentSys; spawned: { command: string; cwd: string }[] } {
  const spawned: { command: string; cwd: string }[] = [];
  const left = [...times];
  const start = ((command: string, _args: string[], options: { cwd: string; stdio: [string, number, number] }) => {
    spawned.push({ command, cwd: options.cwd });
    const child = new EventEmitter();
    setImmediate(() => {
      writeSync(options.stdio[1], RESULT_OBJECT);
      work();
      child.emit("close", 0, null);
    });
    return child;
  }) as unknown as AgentSys["spawn"];
  const now = () => {
    const next = left.shift();
    if (next === undefined) throw new Error("the clock is read once at a launch's start and once at its end");
    return new Date(T0 + next);
  };
  return { sys: { spawn: start, now }, spawned };
}

/**
 * The agent scene's launches in `root`, on `run`: a stub `claude` spawned for real (`one`); an `opt-` id on the fake
 * clock (`two`); a session and its resumed launch (`first`, `resumed`); and a result file stamped 500 ms (`early`)
 * and 5 s (`stale`) before its launch. Each line is the launch's line of full-runs.jsonl; the logs, which go to the repo's
 * `tmp/logs/queue/` (`agentLogPath`), are removed.
 */
async function agentLines(root: string, run: GitRun) {
  const dir = mkdtempSync(join(tmpdir(), "run-queue-procs-agent-"));
  // A stub `claude` for the one launch on a real process: a single `sh` that prints a result object and ends.
  const bin = join(dir, "bin");
  mkdirSync(bin);
  writeFileSync(join(bin, "claude"), ["#!/bin/sh", `printf '%s' '${RESULT_OBJECT}'`, ""].join("\n"), { mode: 0o755 });
  const stub: Partial<AgentSys> = {
    spawn: ((command: string, args: string[], options: { env: NodeJS.ProcessEnv }) => spawn(command, args, { ...options, env: { ...options.env, PATH: `${bin}:${options.env["PATH"] ?? ""}` } })) as unknown as AgentSys["spawn"],
  };
  // No project folder holds a session: the lines get no agents.
  mkdirSync(join(dir, "projects"));
  const projects = process.env["TOKEN_REPORT_PROJECTS"];
  process.env["TOKEN_REPORT_PROJECTS"] = join(dir, "projects");
  const logs: string[] = [];
  const launch = async (spec: Omit<AgentLaunch, "model" | "effort" | "prompt" | "cwd">, sys?: Partial<AgentSys>) => {
    const ran = await runAgent({ model: "opus", effort: "high", prompt: "go", cwd: root, ...spec }, run, sys);
    logs.push(ran.log);
    const lines = readFileSync(join(root, "tmp", "state", "full-runs.jsonl"), "utf8")
      .split("\n")
      .filter(Boolean)
      .map((l) => JSON.parse(l) as Record<string, unknown>);
    return { exit: ran.exit, result: ran.result, lines: lines.filter((l) => l["session"] === ran.session) };
  };
  /** A launch whose agent writes its result file stamped `beforeMs` before the launch's start. */
  const stamped = (id: string, beforeMs: number) => {
    const path = resultPath(root, { id, role: "retro" });
    return launch({ role: "retro", id }, fakeSys([0, 1000], () => {
      writeFileSync(path, '{"ok":true}');
      utimesSync(path, new Date(T0 - beforeMs), new Date(T0 - beforeMs));
    }).sys);
  };
  try {
    const head = run(root, "rev-parse", "HEAD").out;
    const one = await launch({ role: "retro", id: `rqp-one-${process.pid}` }, stub);
    const fake = fakeSys([0, 90_000]);
    const two = { ...(await launch({ role: "optimization-applier", id: `opt-rqp-two-${process.pid}` }, fake.sys)), spawned: fake.spawned };
    // The first launch runs a minute; the resumed one starts an hour later and runs two minutes.
    const { sys } = fakeSys([0, 60_000, 3_600_000, 3_720_000]);
    const id = `rqp-three-${process.pid}`;
    const first = await launch({ role: "retro", id }, sys);
    const resumed = await launch({ role: "retro", id, tag: "revise", resume: first.lines[0]!["session"] as string }, sys);
    const early = await stamped(`rqp-early-${process.pid}`, 500);
    const stale = await stamped(`rqp-stale-${process.pid}`, 5000);
    return { head, one, two, first, resumed, early, stale };
  } finally {
    if (projects === undefined) delete process.env["TOKEN_REPORT_PROJECTS"];
    else process.env["TOKEN_REPORT_PROJECTS"] = projects;
    for (const log of logs) for (const file of [log, resultJsonPath(log)]) rmSync(file, { force: true });
    rmSync(dir, { recursive: true, force: true });
  }
}

const TMP: Ignore = { path: "tmp", why: "the agents' session lines and result files, stamped by the clock and named by a random session" };

export const SCENES = defineScenes("run-queue-procs", {
  /**
   * The readers on a clone: main edits `keep.txt`, renames `f.txt` to `g.txt` (staged) and adds an untracked
   * `with space.txt`; branch `spaces` adds `a b.txt` and edits `keep.txt`. Gives the status, the changes of
   * `main..spaces` and the files it adds, origin's tip of main and of a branch it lacks, main's commit, and the
   * throw of a range git does not know.
   */
  readers: {
    repo: { files: { "keep.txt": "keep\n", "f.txt": "f\n" } },
    origin: true,
    setup: (s) => {
      s.git("switch", "-q", "-c", "spaces");
      s.commit({ "a b.txt": "a b\n", "keep.txt": "kept\n" }, "spaces");
      s.git("switch", "-q", "main");
      s.write({ "keep.txt": "keep edited\n", "with space.txt": "x\n" });
      s.git("mv", "f.txt", "g.txt");
    },
    run: ({ root, git, gitRaw }) => ({
      status: statusEntries(root, gitRaw),
      changed: changedFiles(root, "main..spaces", gitRaw),
      added: changedFiles(root, ["--diff-filter=A", "main", "spaces"], gitRaw),
      tip: remoteTip(root, "refs/heads/main", gitRaw),
      none: remoteTip(root, "refs/heads/run/none", gitRaw),
      main: git(root, "rev-parse", "main").out,
      unknown: thrown(() => changedFiles(root, "main..nope", gitRaw)),
    }),
  },
  /**
   * A clean repo with no origin and an ignored `node_modules`: its status, origin's tip read, run worktree `a` made
   * (its branch read back, and whether its node_modules is a link), made again, and `z` refused from a ref git does
   * not know.
   */
  worktree: {
    repo: { files: { ".gitignore": "node_modules\n", "f.txt": "one\n", ...WORKTREE_SETTINGS_FILE } },
    setup: (s) => s.write({ "node_modules/main-pkg.txt": "main\n" }),
    ignore: [{ path: ".claude", why: "the run worktree git checks out, which a replay holds only as the run makes it" }],
    run: ({ root, git, gitRaw }) => {
      const path = worktreePath("a", root);
      // Under replay git makes no worktree: the run makes its folder, with the `.git` file git writes.
      const run: GitRun = (cwd, ...args) => {
        const r = git(cwd, ...args);
        if (r.ok && args[0] === "worktree" && !existsSync(join(path, ".git"))) {
          mkdirSync(path, { recursive: true });
          writeFileSync(join(path, ".git"), `gitdir: ${join(root, ".git", "worktrees", "a")}\n`);
        }
        return r;
      };
      const clean = statusEntries(root, gitRaw);
      const noOrigin = thrown(() => remoteTip(root, "refs/heads/main", gitRaw));
      const added = makeWorktree("a", root, undefined, undefined, run);
      const branch = git(path, "rev-parse", "--abbrev-ref", "HEAD").out;
      const linked = lstatSync(join(path, "node_modules")).isSymbolicLink();
      const again = makeWorktree("a", root, undefined, undefined, run);
      const refused = makeWorktree("z", root, "run/z", "origin/run/z", git);
      const scratch = existsSync(join(path, "tmp", "scratch"));
      return { path, clean, noOrigin, added, branch, linked, scratch, again, refused };
    },
  },
  /** A reader in a folder that is no repo. */
  noRepo: { repo: null, run: ({ root, gitRaw }) => thrown(() => statusEntries(root, gitRaw)) },
  /** `runAgent`'s launches (`agentLines`) in a repo of one commit, every git call on the trimming runner. */
  agents: { repo: { files: { "f.txt": "one\n" } }, ignore: [TMP], run: ({ root, git }) => agentLines(root, git) },
});
