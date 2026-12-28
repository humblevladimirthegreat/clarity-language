// Runs unit-worktree on recorded git (git-scenes/unit-worktree.ts): what it asks git and what it makes of the answers,
// the worktrees it seeds and the owner records it writes, and the CLI through main(), once while another process holds
// the heavy lock. No test starts git.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

import { CliRefusal } from "../src/define-cli.mjs";
import { replay, replayAsync } from "./lib/git-replay.ts";
import type { GitRun } from "./lib/git-run.ts";
import { cli, SCENES } from "./lib/git-scenes/unit-worktree.ts";
import { UnitWorktreeError, addUnits, blockingChanges, cli as unitCli, type GeneratorStep } from "./unit-worktree.ts";

const HEAVY_LOCK_MODULE = pathToFileURL(join(dirname(fileURLToPath(import.meta.url)), "lib", "heavy-lock.mjs")).href;
// Takes the heavy lock exclusive (the checkout lock, then a slot), prints `held`, and keeps it until its stdin closes.
const HOLDER = `import { holdHeavyLock } from ${JSON.stringify(HEAVY_LOCK_MODULE)};
await holdHeavyLock(process.cwd());
console.log("held");
await new Promise((r) => process.stdin.on("end", r).resume());
`;

/** A git no test may reach: the call refuses before it asks git anything. */
const noGit: GitRun = (_cwd, ...args) => {
  throw new Error(`git ${args.join(" ")} was asked`);
};

const pending = (branch: string): string => `rev-list --reverse --right-only --cherry-pick --no-merges HEAD...${branch}`;
/** The call that lists the commits a unit made since `fork`, the commit its worktree forked from. */
const since = (fork: string, branch: string): string => `rev-list --no-merges ${fork}..${branch}`;

describe("unit-worktree add, refusals", () => {
  it("refuses uncommitted changes to tracked files, naming each line as git gives it", () => {
    const { result } = replay(SCENES, "refusals");
    assert.ok(result.dirty.endsWith("Commit or stash first:\n M a.txt"), result.dirty);
    assert.equal(result.dirtyLast, "status --porcelain=v1 -z --untracked-files=no");
  });

  it("lets an uncommitted TODO.md through, and nothing else", () => {
    const entries = [{ code: " M", path: "TODO.md" }, { code: " M", path: "a.txt" }, { code: "M ", path: "docs/TODO.md" }];
    assert.deepEqual(blockingChanges(entries.slice(0, 1), ["TODO.md"]), []);
    assert.deepEqual(blockingChanges(entries, ["TODO.md"]), entries.slice(1));
  });

  it("refuses an existing branch or a bad ID before making any worktree", () => {
    const { result } = replay(SCENES, "refusals");
    assert.deepEqual([result.exists, result.existsLast], ["branch unit/U2 already exists", "rev-parse --verify --quiet refs/heads/unit/U2"]);
    assert.throws(() => addUnits("/nowhere", ["../x"], noGit), UnitWorktreeError);
  });
});

describe("unit-worktree merge", () => {
  it("cherry-picks each unit's pending commits in the order given", () => {
    const { result } = replay(SCENES, "merge");
    const { U1, U2 } = result.shas as Record<string, string[]>;
    assert.deepEqual(result.ordered, {
      result: {
        ok: true,
        picked: [
          { id: "U2", commits: 1 },
          { id: "U3", commits: 0 },
          { id: "U1", commits: 2 },
        ],
      },
      picks: [`cherry-pick --allow-empty ${U2![0]}`, `cherry-pick --allow-empty ${U1!.join(" ")}`],
    });
  });

  it("stops at the first pick that fails, naming the unmerged files and git's message", () => {
    const { result, root } = replay(SCENES, "merge");
    const conflict = result.conflict.result;
    assert.ok(typeof conflict === "object" && !conflict.ok);
    assert.deepEqual({ ...conflict, message: "" }, { ok: false, picked: [{ id: "U5", commits: 1 }], id: "U6", files: [join(root, "picked", "c.txt")], message: "" });
    assert.match(conflict.message, new RegExp(`^error: could not apply ${result.shas["U6"]![0]!.slice(0, 7)}`));
  });

  it("refuses, before picking any, a missing branch or a pending commit that touches a generated file", () => {
    const { result } = replay(SCENES, "merge");
    assert.deepEqual(result.missing, { result: "no branch unit/U9", picks: [] });
    assert.ok(typeof result.generated.result === "string" && result.generated.result.endsWith(`\nunit/U4 ${result.shas["U4"]![1]!.slice(0, 12)} src/tables.generated.ts`), String(result.generated.result));
    assert.deepEqual(result.generated.picks, []);
  });

  it("picks only the commits made since the unit forked, so a commit of the checkout's that a rebase changed is not picked again", () => {
    const { result } = replay(SCENES, "rebased");
    // By patch alone, the checkout's own story commit, changed by the rebase, would be picked again (and conflict).
    assert.deepEqual(result.byPatch, [result.story, result.own]);
    assert.deepEqual({ result: result.result, picks: result.picks }, { result: { ok: true, picked: [{ id: "U1", commits: 1 }] }, picks: [`cherry-pick --allow-empty ${result.own}`] });
  });

  it("from a run checkout, takes the plain ID and keys its branch by the run's folder", () => {
    const { result } = replay(SCENES, "merge");
    const commits = result.shas["run-a.U1"]!;
    assert.deepEqual(result.runPending, commits);
    assert.deepEqual(result.runA, { result: { ok: true, picked: [{ id: "U1", commits: 1 }] }, picks: [`cherry-pick --allow-empty ${commits[0]}`] });
  });
});

describe("unit-worktree merge --generate", () => {
  /** `steps` with each command as its npm script, and each commit's short sha checked and replaced by `<sha>`. */
  const shaless = (steps: GeneratorStep[]) =>
    steps.map(({ command, ...rest }) => {
      const step = { script: command.split(" ")[3], ...rest };
      if (step.result !== "committed") return step;
      assert.match(step.sha, /^[0-9a-f]{7,}$/);
      return { ...step, sha: "<sha>" };
    });

  it("commits only a generator that wrote, each alone with the plan, its command and the trailer; skips generate:word and the two that read WordNet", () => {
    const { first } = replay(SCENES, "generate").result;
    const trailer = "Co-Authored-By: A <a@example.com>";
    assert.deepEqual(shaless(first.steps), [
      { script: "grammar-sets", result: "nothing" },
      { script: "generate:word", result: "skipped" },
      { script: "grammar-rows", result: "committed", sha: "<sha>" },
      { script: "grammar-exceptions", result: "nothing" },
      { script: "unassigned-rows", result: "nothing" },
      { script: "page-readers", result: "committed", sha: "<sha>" },
      { script: "cheat-sheet-blocks", result: "nothing" },
      { script: "realizer-tables", result: "nothing" },
      { script: "english-helper-wordnet", result: "skipped" },
      { script: "taxonomy-pack", result: "skipped" },
      { script: "pack-hashes", result: "skipped" },
    ]);
    assert.deepEqual(first.scripts, ["grammar-sets", "grammar-rows", "grammar-exceptions", "unassigned-rows", "page-readers", "cheat-sheet-blocks", "realizer-tables"]);
    assert.deepEqual(first.ran, [
      "add -u -- a.txt",
      `commit --quiet -m plan-x: npm run -s grammar-rows -- --render --write\n\n${trailer}`,
      "add -- docs/new.md",
      `commit --quiet -m plan-x: npm run -s page-readers -- --write\n\n${trailer}`,
    ]);
  });

  it("runs generate:word when a picked commit touches word.peggy, names the commit by the plan's file name, and stops at a failing generator, leaving its writes", () => {
    const { second } = replay(SCENES, "generate").result;
    assert.deepEqual(shaless(second.steps), [
      { script: "grammar-sets", result: "nothing" },
      { script: "generate:word", result: "committed", sha: "<sha>" },
      { script: "grammar-rows", result: "nothing" },
      { script: "grammar-exceptions", result: "nothing" },
      { script: "unassigned-rows", result: "failed", status: 3, output: "boom\n" },
    ]);
    assert.deepEqual(second.scripts, ["grammar-sets", "generate:word", "grammar-rows", "grammar-exceptions", "unassigned-rows"]);
    assert.deepEqual(second.ran, ["add -- src/generated/word-parser.js", "commit --quiet -m plan-y.md: npm run -s generate:word"]);
  });

  it("runs generate:word when no picked commit touches word.peggy but grammar-sets writes it, and commits each alone", () => {
    const { third } = replay(SCENES, "generate").result;
    assert.deepEqual(shaless(third.steps).slice(0, 2), [
      { script: "grammar-sets", result: "committed", sha: "<sha>" },
      { script: "generate:word", result: "committed", sha: "<sha>" },
    ]);
    assert.deepEqual(third.ran, [
      "add -u -- src/forms/word.peggy",
      "commit --quiet -m plan-z: npm run -s grammar-sets -- --write",
      "add -u -- src/generated/word-parser.js",
      "commit --quiet -m plan-z: npm run -s generate:word",
    ]);
  });
});

describe("unit-worktree add, path, list and remove, from main, a unit and run checkouts", () => {
  it("asks git for the checkout, its tracked changes, the branch and HEAD, then adds the worktree on unit/<ID> at that commit", () => {
    const { result, root } = replay(SCENES, "units");
    const path = join(root, "tmp", "worktrees", "U1");
    assert.deepEqual(result.firstCalls, [
      [root, "rev-parse --show-toplevel"],
      [root, "rev-parse --path-format=absolute --git-common-dir"],
      [root, "status --porcelain=v1 -z --untracked-files=no"],
      [root, "rev-parse --show-toplevel"],
      [root, "rev-parse --absolute-git-dir"],
      [root, "rev-parse --path-format=absolute --git-common-dir"],
      [root, "rev-parse --verify --quiet refs/heads/unit/U1"],
      [root, "rev-parse HEAD"],
      [root, `worktree add --quiet -b unit/U1 ${path} ${result.fork}`],
      // The owner record: the new worktree's git directory, then the checkout's own record (none) and its lock.
      [path, "rev-parse --absolute-git-dir"],
      [root, "rev-parse --absolute-git-dir"],
      [root, "rev-parse --absolute-git-dir"],
      [root, "rev-parse --absolute-git-dir"],
    ]);
  });

  it("seeds from the checkout it runs in: its caches, its .json state but the parent's records, and links to the real package directories", () => {
    const { result, root } = replay(SCENES, "units");
    const fork = `{"head":"${result.fork}"}\n`;
    const none = { "tmp/state/verify-baseline.json": null, "tmp/state/engine-diff.json": null, "tmp/state/full-runs.jsonl": null, fullRuns: false, venv: false, scratch: true };
    assert.deepEqual(result.seeds.u1, { ...none, link: join(root, "node_modules"), "tmp/cache/eslint": "cache", "tmp/state/other.json": "{}", "tmp/state/unit-fork.json": fork });
    assert.deepEqual(result.seeds.ua, { ...none, link: join(root, "node_modules"), "tmp/cache/eslint": "run cache", "tmp/state/other.json": '{"run":true}', "tmp/state/unit-fork.json": fork });
    // run-b's own packages, not the main checkout's.
    assert.deepEqual(result.seeds.ub, { ...none, link: join(root, "run-b", "node_modules"), "tmp/cache/eslint": null, "tmp/state/other.json": null, "tmp/state/unit-fork.json": fork, own: true, mains: false });
  });

  it("keys each run checkout's units by its folder, so two runs and the main checkout can all have a U1, each on its branch at the commit it forked from", () => {
    const { result, root } = replay(SCENES, "units");
    const at = (key: string) => join(root, "tmp", "worktrees", key);
    assert.deepEqual(result.units, { u1: at("U1"), u2: at("U2"), ua: at("run-a.U1"), ub: at("run-b.U1"), ua2: at("run-a.U2") });
    const entry = (path: string, head: string, branch: string): string => `worktree ${path}\nHEAD ${head}\nbranch refs/heads/${branch}`;
    const { fork, u1Head } = result;
    assert.equal(
      result.worktrees,
      [
        entry(root, fork, "main"),
        entry(join(root, "run-a"), fork, "run/a"),
        entry(join(root, "run-b"), fork, "run/b"),
        entry(at("U1"), u1Head, "unit/U1"),
        entry(at("U2"), u1Head, "unit/U2"),
        entry(at("run-a.U1"), fork, "unit/run-a.U1"),
        entry(at("run-a.U2"), fork, "unit/run-a.U2"),
        entry(at("run-b.U1"), fork, "unit/run-b.U1"),
      ].join("\n\n"),
    );
  });

  it("records the checkout a unit belongs to and the heavy lock it shares", () => {
    const { result, root } = replay(SCENES, "units");
    const main = { owner: root, lock: join(root, ".git", "heavy.lock") };
    const runA = { owner: join(root, "run-a"), lock: join(root, ".git", "worktrees", "run-a", "heavy.lock") };
    // A unit made from a run's unit belongs to the run; one made from a unit of main to main.
    assert.deepEqual(result.owners, { u1: main, u2: main, ua: runA, ua2: runA, ub: { owner: join(root, "run-b"), lock: join(root, ".git", "worktrees", "run-b", "heavy.lock") } });
  });

  it("gives the path add will make, before add and after: in the main checkout, and keyed by the run in a run checkout and its units", () => {
    const { result, root } = replay(SCENES, "units");
    const at = (key: string) => join(root, "tmp", "worktrees", key);
    assert.deepEqual(result.before, { main: [at("U1"), at("U2")], runA: [at("run-a.U1")] });
    assert.equal(result.u1Existed, false, "no worktree needed");
    assert.deepEqual(result.after, { main: [at("U1")], unitOfRunA: [at("run-a.U3")] });
  });

  it("lists each unit of the checkout's own run by plain ID, with its commits ahead and files changed, committed or not", () => {
    const { result, root } = replay(SCENES, "units");
    const [a, u] = [join(root, "run-a"), (key: string) => join(root, "tmp", "worktrees", key)];
    // U1 made the commit of b.txt, which U2, forked from U1 after it, holds but did not make; a.txt is changed, uncommitted, in U1.
    assert.deepEqual(result.lists.main, {
      rows: [
        ["U1", "unit/U1", 1, 2, u("U1")],
        ["U2", "unit/U2", 0, 1, u("U2")],
      ],
      asked: [
        [root, "worktree list --porcelain"],
        [root, "diff --name-only HEAD...unit/U1"],
        [u("U1"), "status --porcelain=v1 -z"],
        [root, pending("unit/U1")],
        [root, since(result.fork, "unit/U1")],
        // U1's one commit, whose file b.txt HEAD does not hold as it left it.
        [root, `diff-tree --no-commit-id -r --name-only ${result.u1Head}`],
        [root, "rev-parse HEAD:b.txt"],
        [root, `rev-parse ${result.u1Head}:b.txt`],
        [root, "diff --name-only HEAD...unit/U2"],
        [u("U2"), "status --porcelain=v1 -z"],
        [root, pending("unit/U2")],
        [root, since(result.u1Head, "unit/U2")],
      ],
    });
    assert.deepEqual(result.lists.runA, {
      rows: [
        ["U1", "unit/run-a.U1", 0, 0, u("run-a.U1")],
        ["U2", "unit/run-a.U2", 0, 0, u("run-a.U2")],
      ],
      asked: [
        [root, "worktree list --porcelain"],
        [a, "diff --name-only HEAD...unit/run-a.U1"],
        [u("run-a.U1"), "status --porcelain=v1 -z"],
        [a, pending("unit/run-a.U1")],
        [a, since(result.fork, "unit/run-a.U1")],
        [a, "diff --name-only HEAD...unit/run-a.U2"],
        [u("run-a.U2"), "status --porcelain=v1 -z"],
        [a, pending("unit/run-a.U2")],
        [a, since(result.fork, "unit/run-a.U2")],
      ],
    });
  });

  it("counts no commit whose files the checkout already holds as the commit left them, though no patch on it matches, so remove takes that unit without --force", () => {
    const { result, root } = replay(SCENES, "held");
    assert.deepEqual(result.u1, []);
    // U2 also changed b.txt, which main does not hold as U2 left it.
    assert.equal(result.u2, 1);
    assert.match(result.refused, /^unit\/U2 has 1 commit\(s\) not on the current branch/);
    assert.deepEqual(result.removed, [join(root, "tmp", "worktrees", "U1")]);
    assert.equal(result.branches, "  unit/U2");
  });

  it("refuses to remove the worktree it runs from, or a branch with pending commits unless forced; removes the registered worktree and deletes the branch, pruning no other", () => {
    const { result, root } = replay(SCENES, "units");
    const { ownWorktree, pending: refused, forced, runA } = result.removals;
    assert.deepEqual(ownWorktree, { removed: "run remove U1 from another checkout than its own worktree", ran: [] });
    assert.match(String(refused.removed), /^unit\/U1 has 1 commit\(s\) not on the current branch/);
    assert.deepEqual(refused.ran, []);
    for (const [removed, key] of [
      [forced, "U1"],
      [runA, "run-a.U2"],
    ] as const) {
      const path = join(root, "tmp", "worktrees", key);
      assert.deepEqual(removed, { removed: [path], ran: ["worktree list --porcelain", `worktree remove --force ${path}`, `branch -D unit/${key}`] });
    }
    assert.equal(result.branches, "unit/U2\nunit/run-a.U1\nunit/run-b.U1");
  });
});

describe("unit-worktree CLI, in-process", () => {
  it("prints absolute paths, list rows (with --overlap, the files main moved that the unit changes) and removed paths, and exits non-zero on a refusal", async () => {
    const { result, root } = await replayAsync(SCENES, "cli");
    const [u1, u2] = [join(root, "tmp", "worktrees", "U1"), join(root, "tmp", "worktrees", "U2")];
    assert.deepEqual(result.path, { status: 0, stdout: `${u1}\n${u2}\n`, stderr: "" });
    assert.deepEqual(result.list, { status: 0, stdout: `U1\tunit/U1\t1 ahead\t1 files\t${u1}\n`, stderr: "" });
    // Since U1 forked, main has 3 commits that change a.txt and b.txt; U1 changes b.txt.
    assert.deepEqual(result.overlap, { status: 0, stdout: `U1\tunit/U1\t1 ahead\t1 files\t${u1}\t3 behind\t1 overlapping\n  b.txt\n`, stderr: "" });
    assert.equal(result.refused.status, 1);
    assert.match(result.refused.stderr, /not on the current branch/);
    assert.deepEqual(result.forced, { status: 0, stdout: `removed ${u1}\n`, stderr: "" });
    const trailerAlone = await cli(noGit, root, "merge", "U1", "--trailer", "T: x");
    assert.equal(trailerAlone.status, 2);
    assert.match(trailerAlone.stderr, /--trailer goes with --generate/);
  });

  // The lock is held by a real process, and add must not wait on it.
  it("add makes the worktree at once while a heavy run holds the checkout lock, printing the absolute path and no warning, even with a baseline and an engine-diff record from another tree", async (t) => {
    if (spawnSync("flock", ["--version"], { stdio: "ignore" }).error) return t.skip("no flock on this system");
    const locks = realpathSync(mkdtempSync(join(tmpdir(), "unit-worktree-lock-")));
    // The temp lock and slots, so the test never contends with a real build; the HELD variables are
    // cleared, since a check that runs this test holds the real lock and sets them.
    const lockEnv: Record<string, string> = {
      HEAVY_LOCK_HELD: "",
      HEAVY_CHECKOUT_HELD: "",
      HEAVY_LOCK_PATH: join(locks, "heavy.lock"),
      HEAVY_SLOTS: "",
      HEAVY_SLOTS_DIR: join(locks, "slots"),
      HEAVY_RUN_LOG: "",
      HEAVY_MIN_FREE_MB: "0",
    };
    writeFileSync(join(locks, "holder.mjs"), HOLDER);
    const holder = spawn(process.execPath, [join(locks, "holder.mjs")], { cwd: locks, env: { ...process.env, ...lockEnv }, stdio: ["pipe", "pipe", "pipe"] });
    holder.stdin.on("error", () => {}); // a killed holder's pipe
    let out = "";
    holder.stdout.on("data", (d) => (out += d));
    holder.stderr.on("data", (d) => (out += d));
    const closed = new Promise<void>((done) => holder.on("close", () => done()));
    // Held once it prints `held`; an exit or 20 s without it fails the test.
    const held = new Promise<void>((done, fail) => {
      const timer = setTimeout(() => fail(new Error(`the holder never took the lock: ${out}`)), 20_000);
      holder.stdout.on("data", () => /^held$/m.test(out) && (clearTimeout(timer), done()));
      holder.on("close", () => (clearTimeout(timer), fail(new Error(`the holder exited before it took the lock: ${out}`))));
    });
    const saved = Object.fromEntries(Object.keys(lockEnv).map((key) => [key, process.env[key]]));
    try {
      await held;
      Object.assign(process.env, lockEnv);
      // Time-bound, so an add that waits for the lock fails here instead of hanging the test.
      let timer: NodeJS.Timeout | undefined;
      const late = new Promise<never>((_, fail) => (timer = setTimeout(() => fail(new Error("add waited for the lock")), 20_000)));
      const { result, root } = await Promise.race([replayAsync(SCENES, "cliAdd"), late]).finally(() => clearTimeout(timer));
      assert.deepEqual(result, { status: 0, stdout: join(root, "tmp", "worktrees", "U1") + "\n", stderr: "" });
      assert.equal(holder.exitCode, null, "the holder still holds the lock");
    } finally {
      for (const [key, value] of Object.entries(saved)) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
      holder.stdin.end();
      if (holder.exitCode === null) setTimeout(() => holder.kill("SIGTERM"), 5_000).unref();
      await closed;
      rmSync(locks, { recursive: true, force: true });
    }
  });
});

describe("unit-worktree arguments", () => {
  const read = (...argv: string[]) => unitCli.read(argv);

  it("refuses an empty plan and a bad ID", () => {
    for (const argv of [
      ["merge", "U1", "--generate", " "],
      ["path", "../x"],
    ]) {
      assert.throws(() => read(...argv), CliRefusal, argv.join(" "));
    }
  });
});
