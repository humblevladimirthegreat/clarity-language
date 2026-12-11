import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";

import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import type { AgentLaunch, AgentRun } from "./lib/run-queue-procs.ts";
import type { GitResult } from "./lib/git-run.ts";
import { CliRefusal } from "../src/define-cli.mjs";
import { TIPS_DIR, cli, findTips, optimize, type ApplierResult, type Deps } from "./optimize.ts";

const SESSION = "0123abcd-0000-4000-8000-000000000000";
const RESULT: ApplierResult = {
  applied: ["OPT-004", "OPT-005"],
  reverted: ["OPT-001"],
  needsUser: 2,
  opportunities: [
    { key: "cold-build-cache", line: "900k/run docs/backlog/ideas/cold-build-cache.md", notify: true },
    { key: "slow-sweep", line: "300k/run docs/backlog/ideas/slow-sweep.md", notify: false },
    { key: "long-briefs", line: "2.4M total docs/backlog/ideas/long-briefs.md", notify: true },
  ],
};

type GitRule = (cwd: string, args: string[]) => GitResult | undefined;

/** A launcher run on fakes: `rules` answer git first-match, anything else succeeds with no output. */
class Fake {
  readonly lines: string[] = [];
  readonly gitCalls: string[] = [];
  readonly npmCalls: string[] = [];
  readonly launches: AgentLaunch[] = [];
  sleeps = 0;
  rules: GitRule[] = [];
  npmOk: (args: string[]) => boolean = () => true;
  live = new Set<number>();
  onSleep: (n: number) => void = () => {};
  onLog: () => void = () => {};
  result: unknown = RESULT;

  constructor(readonly root: string) {}

  deps(): Deps {
    return {
      root: this.root,
      pid: 777,
      log: (line) => {
        this.onLog();
        this.lines.push(line);
      },
      git: (cwd, ...args) => {
        this.gitCalls.push(`${cwd === this.root ? "root" : "wt"}: ${args.join(" ")}`);
        for (const rule of this.rules) {
          const r = rule(cwd, args);
          if (r) return r;
        }
        return { ok: true, out: args[0] === "symbolic-ref" ? "main" : "" };
      },
      worktree: (id) => join(this.root, ".claude", "worktrees", id),
      makeWorktree: (id, branch) => {
        this.gitCalls.push(`root: worktree add -b ${branch} ${id}`);
        // The worktree is a checkout of main, so it has main's tips files.
        const wt = join(this.root, ".claude", "worktrees", id);
        mkdirSync(join(wt, TIPS_DIR), { recursive: true });
        writeFileSync(join(wt, TIPS_DIR, "tips-from_alpha-2.md"), "tips\n");
        return { ok: true, out: "" };
      },
      agent: async (launch): Promise<AgentRun> => {
        this.launches.push(launch);
        return { session: SESSION, exit: 0, result: this.result, log: "tmp/logs/applier.log" };
      },
      npm: async (cwd, script, ...args) => {
        this.npmCalls.push(`${cwd === this.root ? "root" : "wt"}: ${[script, ...args].join(" ")}`);
        return this.npmOk([script, ...args]);
      },
      alive: (pid) => this.live.has(pid),
      sleep: async () => {
        this.sleeps++;
        this.onSleep(this.sleeps);
      },
    };
  }
}

describe("optimize", () => {
  let root: string;
  let lock: string;

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "optimize-"));
    lock = join(root, "tmp", "state", "optimize.lock");
  });
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  function tips(...names: string[]): void {
    mkdirSync(join(root, TIPS_DIR), { recursive: true });
    for (const name of names) writeFileSync(join(root, TIPS_DIR, name), "tips\n");
  }

  it("reads its flags in any order around the tips argument, and refuses a missing or extra one", () => {
    assert.deepEqual(cli.read(["alpha"]).flags, { "in-place": false, model: "opus" });
    for (const line of [["--model", "fable", "--in-place", "alpha"], ["--in-place", "--model", "fable", "alpha"], ["alpha", "--in-place", "--model=fable"]]) {
      const { flags, args } = cli.read(line);
      assert.deepEqual({ ...flags, ...args }, { "in-place": true, model: "fable", tips: "alpha" }, line.join(" "));
    }
    for (const line of [[], ["alpha", "beta"], ["--model"], ["--bogus", "alpha"]]) assert.throws(() => cli.read(line), CliRefusal, line.join(" "));
  });

  it("`--help` lists every exit-1 case, among them the ones before the applier runs", () => {
    const help = cli.help();
    for (const text of ["outside the main checkout", "`git worktree add`", "not on main (commit it first)", "the main checkout is not on main"]) assert.ok(help.includes(text), text);
  });

  it("prints nothing to apply, naming the file it looked for, and exits 0 when a name has no tips file", async () => {
    const fake = new Fake(root);
    assert.equal(await optimize("alpha", fake.deps()), 0);
    assert.deepEqual(fake.lines, [`optimize: nothing to apply (no ${TIPS_DIR}/tips-from_alpha*.md)`]);
    assert.deepEqual(fake.gitCalls, []);
    assert.equal(existsSync(lock), false);
    tips("tips-from_beta.md");
    assert.equal(await optimize("alpha", fake.deps()), 0);
    assert.equal(await optimize("alpha.md", fake.deps()), 0);
    assert.equal(fake.launches.length, 0);
  });

  it("fails with exit 2 when the file an argument names does not exist", async () => {
    tips("tips-from_alpha.md");
    const fake = new Fake(root);
    assert.equal(await optimize(`${TIPS_DIR}/tips-from_alpha-3.md`, fake.deps()), 2);
    assert.equal(await optimize("tips-from_alpha-3.md", fake.deps()), 2);
    assert.deepEqual(fake.lines, [
      `optimize: FAIL no file at ${TIPS_DIR}/tips-from_alpha-3.md`,
      `optimize: FAIL no file at ${TIPS_DIR}/tips-from_alpha-3.md`,
    ]);
    assert.deepEqual(fake.gitCalls, []);
    assert.equal(fake.launches.length, 0);
    assert.equal(existsSync(lock), false);
  });

  it("finds the tips file with the highest -N suffix, or the path given", () => {
    tips("tips-from_alpha.md", "tips-from_alpha-2.md", "tips-from_alpha-beta.md", "tips-from_alphabet-9.md");
    const latest = { file: join(root, TIPS_DIR, "tips-from_alpha-2.md"), name: "alpha" };
    assert.deepEqual(findTips(root, "alpha"), latest);
    assert.deepEqual(findTips(root, "alpha.md"), latest);
    assert.deepEqual(findTips(root, `${TIPS_DIR}/tips-from_alpha-beta.md`), { file: join(root, TIPS_DIR, "tips-from_alpha-beta.md"), name: "alpha-beta" });
    assert.deepEqual(findTips(root, `${TIPS_DIR}/tips-from_alpha-2.md`), latest);
    assert.deepEqual(findTips(root, "tips-from_alpha.md"), { file: join(root, TIPS_DIR, "tips-from_alpha.md"), name: "alpha" });
    assert.deepEqual(findTips(root, "gamma.md"), { missing: `${TIPS_DIR}/tips-from_gamma*.md`, path: false });
  });

  it("lands a clean run: applier, rebase, fast-forward merge, fold, cleanup", async () => {
    tips("tips-from_alpha.md", "tips-from_alpha-2.md");
    const fake = new Fake(root);
    fake.rules = [(cwd, args) => (["merge-base main HEAD", "rev-parse main"].includes(args.join(" ")) ? { ok: true, out: "aaa" } : undefined)];
    assert.equal(await optimize("alpha", fake.deps()), 0);
    const wt = join(root, ".claude", "worktrees", "opt-alpha");
    assert.deepEqual(fake.gitCalls, [
      "root: worktree add -b opt/alpha opt-alpha",
      "root: symbolic-ref --short HEAD",
      "wt: merge-base main HEAD",
      "root: rev-parse main",
      "wt: rebase main",
      "root: merge --ff-only opt/alpha",
      `root: worktree remove ${wt}`,
      "root: branch -d opt/alpha",
    ]);
    assert.deepEqual(fake.npmCalls, ["root: fold-run-state .claude/worktrees/opt-alpha"]);
    const [launch] = fake.launches;
    assert.deepEqual([launch!.role, launch!.model, launch!.effort, launch!.cwd], ["optimization-applier", "opus", "high", wt]);
    for (const named of [`${TIPS_DIR}/tips-from_alpha-2.md`, wt, "docs/meta/optimization-ledger.md", join(wt, "tmp", "state", "queues", "opt-alpha-optimization-applier.json")]) {
      assert.ok(launch!.prompt.includes(named), `the prompt names ${named}`);
    }
    assert.equal(existsSync(lock), false);
  });

  it("launches the applier on the model the deps give", async () => {
    tips("tips-from_alpha.md", "tips-from_alpha-2.md");
    const fake = new Fake(root);
    fake.rules = [(cwd, args) => (["merge-base main HEAD", "rev-parse main"].includes(args.join(" ")) ? { ok: true, out: "aaa" } : undefined)];
    assert.equal(await optimize("alpha", { ...fake.deps(), model: "fable" }), 0);
    assert.equal(fake.launches[0]!.model, "fable");
  });

  it("applies in place: no lock, worktree, landing or cleanup, only the applier on the checkout's own branch", async () => {
    tips("tips-from_alpha.md");
    const fake = new Fake(root);
    fake.rules = [(_cwd, args) => (args[0] === "symbolic-ref" ? { ok: true, out: "run/alpha" } : undefined)];
    assert.equal(await optimize("alpha", { ...fake.deps(), inPlace: true }), 0);
    assert.deepEqual(fake.gitCalls, ["root: symbolic-ref --short HEAD"]);
    assert.deepEqual(fake.npmCalls, []);
    const [launch] = fake.launches;
    assert.equal(launch!.cwd, root);
    assert.ok(launch!.prompt.includes("branch run/alpha"));
    assert.ok(fake.lines.some((l) => l.includes("optimize: ") && l.includes(" applied ")));
    assert.equal(existsSync(lock), false);
  });

  it("rebases again when main moves between the rebase and the merge, verifying since each old base", async () => {
    tips("tips-from_alpha-2.md");
    const fake = new Fake(root);
    let tries = 0;
    fake.rules = [
      (cwd, args) => (args.join(" ") === "merge-base main HEAD" ? { ok: true, out: ["aaa", "bbb"][tries]! } : undefined),
      (cwd, args) => (args.join(" ") === "rev-parse main" ? { ok: true, out: ["bbb", "ccc"][tries]! } : undefined),
      (cwd, args) => (args.join(" ") === "merge --ff-only opt/alpha" ? (tries++ > 0 ? { ok: true, out: "" } : { ok: false, out: "fatal: Not possible to fast-forward", reason: "other" }) : undefined),
      (cwd, args) => (args.join(" ") === "merge-base --is-ancestor main opt/alpha" ? { ok: false, out: "", reason: "other" } : undefined),
    ];
    assert.equal(await optimize("alpha", fake.deps()), 0);
    assert.deepEqual(fake.npmCalls, ["wt: verify --since aaa", "wt: verify --since bbb", "root: fold-run-state .claude/worktrees/opt-alpha"]);
    assert.equal(fake.gitCalls.filter((c) => c === "wt: rebase main").length, 2);
    assert.ok(fake.lines.includes("optimize: main moved after the rebase (try 1 of 5)"));
    assert.match(fake.lines.at(-3)!, /^optimize: docs\/.*tips-from_alpha-2\.md applied 2/);
  });

  it("fails on a rebase conflict and keeps the branch and the worktree", async () => {
    tips("tips-from_alpha-2.md");
    const fake = new Fake(root);
    fake.rules = [(cwd, args) => (args.join(" ") === "rebase main" ? { ok: false, out: "CONFLICT", reason: "conflict" } : undefined)];
    assert.equal(await optimize("alpha", fake.deps()), 1);
    assert.deepEqual(fake.lines, ["optimize: FAIL the rebase onto main conflicts; left branch opt/alpha, worktree .claude/worktrees/opt-alpha"]);
    assert.ok(fake.gitCalls.includes("wt: rebase --abort"));
    assert.ok(!fake.gitCalls.some((c) => c.includes("merge --ff-only") || c.includes("worktree remove") || c.includes("branch -d")));
    assert.deepEqual(fake.npmCalls, []);
    assert.equal(existsSync(lock), false);
  });

  it("fails when the verify after the rebase fails, or the merge would overwrite a dirty path", async () => {
    tips("tips-from_alpha-2.md");
    const failed = new Fake(root);
    failed.rules = [(cwd, args) => (args.join(" ") === "merge-base main HEAD" ? { ok: true, out: "aaa" } : undefined)];
    failed.npmOk = () => false;
    assert.equal(await optimize("alpha", failed.deps()), 1);
    assert.match(failed.lines[0]!, /^optimize: FAIL npm run verify -- --since aaa failed .*; left branch opt\/alpha/);
    const dirty = new Fake(root);
    dirty.rules = [(cwd, args) => (args.join(" ") === "merge --ff-only opt/alpha" ? { ok: false, out: "error: Your local changes would be overwritten", reason: "dirty" } : undefined)];
    assert.equal(await optimize("alpha", dirty.deps()), 1);
    assert.match(dirty.lines[0]!, /^optimize: FAIL git merge --ff-only opt\/alpha refused: error: Your local changes would be overwritten; left/);
  });

  it("waits while a live process holds the lock", async () => {
    mkdirSync(dirname(lock), { recursive: true });
    writeFileSync(lock, "4242\n");
    const fake = new Fake(root);
    fake.live.add(4242);
    fake.onSleep = (n) => {
      assert.equal(readFileSync(lock, "utf8"), "4242\n");
      if (n === 2) rmSync(lock);
    };
    assert.equal(await optimize("alpha", fake.deps()), 0);
    assert.equal(fake.sleeps, 2);
    assert.deepEqual(fake.lines, ["optimize: waiting for the lock, held by pid 4242", `optimize: nothing to apply (no ${TIPS_DIR}/tips-from_alpha*.md)`]);
    assert.equal(existsSync(lock), false);
  });

  it("takes the lock from a dead process", async () => {
    mkdirSync(dirname(lock), { recursive: true });
    writeFileSync(lock, "4242\n");
    const fake = new Fake(root);
    let held = "";
    fake.onLog = () => (held = readFileSync(lock, "utf8"));
    assert.equal(await optimize("alpha", fake.deps()), 0);
    assert.equal(fake.sleeps, 0);
    assert.equal(held, "777\n");
    assert.equal(existsSync(lock), false);
  });

  it("prints the result line and one line per opportunity marked to notify", async () => {
    tips("tips-from_alpha-2.md");
    const fake = new Fake(root);
    assert.equal(await optimize("alpha", fake.deps()), 0);
    assert.deepEqual(fake.lines, [
      `optimize: ${TIPS_DIR}/tips-from_alpha-2.md applied 2, reverted 1, needs-user 2, session ${SESSION}`,
      "optimize: opportunity cold-build-cache 900k/run docs/backlog/ideas/cold-build-cache.md",
      "optimize: opportunity long-briefs 2.4M total docs/backlog/ideas/long-briefs.md",
    ]);
  });

  it("fails and keeps the worktree when the applier writes no result", async () => {
    tips("tips-from_alpha-2.md");
    const fake = new Fake(root);
    fake.result = null;
    assert.equal(await optimize("alpha", fake.deps()), 1);
    assert.match(fake.lines[0]!, /^optimize: FAIL the applier wrote no result \(exit 0, session .*; left branch opt\/alpha, worktree \.claude\/worktrees\/opt-alpha$/);
    assert.ok(!fake.gitCalls.some((c) => c.includes("rebase") || c.includes("merge")));
  });
});
