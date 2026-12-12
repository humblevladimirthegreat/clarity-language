// `verify --snapshot` and `--harness` (verify-snapshot.ts) on a throwaway checkout and a mocked git (its one real-repo
// test is verify-snapshot-repo.test.ts). Every test runs snapshotBaseline in process, with fake locks and a fake signal
// source, and every test but one with a fake spawn; that one runs the build as a real `sh`. No test here starts a
// process that re-runs itself under flock: the locks' real processes are heavy-lock.test.ts's, and the whole command
// runs for real at every `verify --baseline --snapshot`.
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it, type TestContext } from "node:test";

import { PLAN_ONLY_PATHS, RECORD_KINDS, type SavedRecords } from "./engine-diff-record.ts";
import { gitCalls, gitFail, type GitMock, mockGit } from "./git-mock.ts";
import { ENGINE_DIFF_STORE, fileSharedRecord, treeInputsKey } from "./shared-store.ts";
import { headOf, makeSnapshot, reuseEngineRecord, type SnapshotNeeds, snapshotBaseline, type SnapshotSys, snapshotPath } from "./verify-snapshot.ts";

/**
 * The mocked git snapshotBaseline asks: the checkout as its clone's main checkout, HEAD from the `HEAD` file beside
 * it, a worktree of a commit as a copy of its `commits/` folder, and its removal.
 */
function snapshotGit(root: string): GitMock {
  return mockGit({
    [COMMON_DIR]: `${root}/.git\n`,
    "rev-parse HEAD": () => readFileSync(join(root, "..", "HEAD"), "utf8"),
    "worktree add": (args) => (cpSync(join(root, "..", "commits", args.at(-1)!), args.at(-2)!, { recursive: true }), ""),
    "worktree remove": (args) => (rmSync(args.at(-1)!, { recursive: true, force: true }), ""),
    "worktree prune": "",
  });
}

const COMMON_DIR = "rev-parse --path-format=absolute --git-common-dir";

/**
 * One test's throwaway checkout, removed after the test. The checkout is no git repository: HEAD is the `HEAD` file
 * beside it, and `commit` copies the checkout to `commits/<commit>/`, which a snapshot of the commit copies back.
 */
function checkout(t: TestContext) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "verify-snapshot-")));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const repo = join(dir, "checkout");
  mkdirSync(repo);
  let commits = 0;
  /** Writes `files` into the checkout and commits the checkout as `h<n>`, which becomes HEAD; its commit. */
  const commit = (files: Record<string, string>) => {
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(dirname(join(repo, path)), { recursive: true });
      writeFileSync(join(repo, path), text);
    }
    const head = `h${++commits}`;
    cpSync(repo, join(dir, "commits", head), { recursive: true });
    writeFileSync(join(dir, "HEAD"), `${head}\n`);
    return head;
  };
  const first = commit({ "file.txt": "one" });
  const read = <T>(path: string) => JSON.parse(readFileSync(join(repo, path), "utf8")) as T;
  const gone = () => !existsSync(join(repo, "tmp", "worktrees", "checkout.baseline"));
  return { dir, repo, first, commit, read, gone };
}

/** A fake command: runs in the snapshot's folder with the command's environment; a number ends it with that code, undefined leaves it running until a kill. */
type Step = (cwd: string, env: NodeJS.ProcessEnv) => number | undefined;

/**
 * The fake `sys` of one in-process run: `steps` are the commands, named by VERIFY_SNAPSHOT_BUILD and
 * VERIFY_SNAPSHOT_SAVE in `env`. `calls` records the locks taken and the commands run, in order; `ran` the
 * commands' environments; `started` resolves when a command starts.
 */
function fakeSys(steps: Record<string, Step>) {
  const calls: string[] = [];
  const ran: Record<string, NodeJS.ProcessEnv> = {};
  const signals = new EventEmitter();
  const env: NodeJS.ProcessEnv = { VERIFY_SNAPSHOT_BUILD: "build", VERIFY_SNAPSHOT_SAVE: "save", HEAVY_CHECKOUT_HELD: "1" };
  let onStart = (_command: string) => {};
  const started = (command: string) => new Promise<void>((resolve) => (onStart = (c) => c === command && resolve()));
  const sys: Partial<SnapshotSys> = {
    env,
    signals,
    holdHarnessLock: async (_root, name) => void calls.push(`harness lock ${name}`),
    holdHeavyLock: async (_root, options) => void calls.push(`heavy lock${options.env === env ? "" : " with another env"}`),
    spawnShell: (command, cwd, childEnv) => {
      calls.push(`run ${command}`);
      ran[command] = childEnv;
      const child = Object.assign(new EventEmitter(), {
        kill: (signal: NodeJS.Signals) => setImmediate(() => child.emit("close", null, signal)),
      });
      setImmediate(() => {
        onStart(command);
        const code = steps[command]!(cwd, childEnv);
        if (code !== undefined) child.emit("close", code, null);
      });
      return child;
    },
  };
  return { sys, env, calls, ran, signals, started };
}

const writeBaseline: Step = (cwd) => {
  mkdirSync(join(cwd, "tmp/state"), { recursive: true });
  writeFileSync(join(cwd, "tmp/state/verify-baseline.json"), JSON.stringify({ saved: "s", fast: false, keys: [readFileSync(join(cwd, "file.txt"), "utf8")] }));
  return 0;
};
const writeRecord: Step = (cwd, env) => {
  mkdirSync(join(cwd, "tmp/state"), { recursive: true });
  writeFileSync(join(cwd, "tmp/state/engine-diff.json"), JSON.stringify({ version: 1, head: "x", clean: false, kinds: {} }));
  return env["ENGINE_DIFF_RUN_PATH"] ? 0 : 5;
};
const both = { build: true, save: true };
const buildOnly = { build: true, save: false };

describe("verify --snapshot in process", () => {
  it("builds the commit read at the start, which the checkout's edits and commits do not reach, under the heavy lock with every lock marked held", async (t) => {
    const { repo, first, commit, read, gone } = checkout(t);
    const fake = fakeSys({
      build: (cwd, env) => {
        writeFileSync(join(repo, "file.txt"), "edited");
        commit({ "file.txt": "two" });
        return writeBaseline(cwd, env);
      },
    });
    const decided: string[] = [];
    const code = await snapshotBaseline(repo, (head) => (decided.push(head), buildOnly), snapshotGit(repo), fake.sys);
    assert.equal(code, 0);
    assert.deepEqual(decided, [first]);
    assert.deepEqual(fake.calls, ["heavy lock", "run build"]);
    assert.deepEqual(read(`tmp/state/verify-baseline.json`), { saved: "s", fast: false, keys: ["one"], head: first });
    const { VERIFY_SNAPSHOT_BUILD, VERIFY_SNAPSHOT_SAVE, HEAVY_LOCK_HELD, HARNESS_LOCK_HELD, VERIFY_SNAPSHOT_OF, ...rest } = fake.ran["build"]!;
    assert.deepEqual({ HEAVY_LOCK_HELD, HARNESS_LOCK_HELD, VERIFY_SNAPSHOT_OF, rest }, { HEAVY_LOCK_HELD: "1", HARNESS_LOCK_HELD: "1", VERIFY_SNAPSHOT_OF: repo, rest: {} });
    assert.deepEqual([fake.env["VERIFY_SNAPSHOT_HEAD"], fake.env["VERIFY_SNAPSHOT_NEEDS"]], [first, JSON.stringify(buildOnly)], "the head and needs pass to the re-runs");
    assert.ok(gone(), "the snapshot is removed after a passing build");
  });

  it("a re-run under a lock reads the head and needs from the environment and skips decide; nothing to run takes no lock", async (t) => {
    const { repo, first, commit, read } = checkout(t);
    commit({ "file.txt": "two" });
    const fake = fakeSys({ build: writeBaseline });
    Object.assign(fake.env, { VERIFY_SNAPSHOT_HEAD: first, VERIFY_SNAPSHOT_NEEDS: JSON.stringify(buildOnly) });
    const never = () => assert.fail("decide runs only in the first pass");
    assert.equal(await snapshotBaseline(repo, never, snapshotGit(repo), fake.sys), 0);
    assert.deepEqual(read("tmp/state/verify-baseline.json"), { saved: "s", fast: false, keys: ["one"], head: first });
    const idle = fakeSys({});
    assert.equal(await snapshotBaseline(repo, () => ({ build: false, save: false }), snapshotGit(repo), idle.sys), 0);
    assert.equal(idle.calls.length, 0);
  });

  it("removes the snapshot after a failing build and leaves the checkout's baseline alone", async (t) => {
    const { repo, gone } = checkout(t);
    const fake = fakeSys({ build: () => 3 });
    assert.equal(await snapshotBaseline(repo, () => buildOnly, snapshotGit(repo), fake.sys), 3);
    assert.equal(existsSync(join(repo, "tmp/state/verify-baseline.json")), false);
    assert.ok(gone());
  });

  it("--harness: fails naming the record when the save writes one that is not JSON, and writes no record to the checkout", async (t) => {
    const { repo, gone } = checkout(t);
    const fake = fakeSys({
      save: (cwd) => (mkdirSync(join(cwd, "tmp/state"), { recursive: true }), writeFileSync(join(cwd, "tmp/state/engine-diff.json"), `{"version":1,`), 0),
    });
    await assert.rejects(snapshotBaseline(repo, () => ({ build: false, save: true }), snapshotGit(repo), fake.sys), /engine-diff\.json: not JSON/);
    assert.equal(existsSync(join(repo, "tmp/state/engine-diff.json")), false);
    assert.ok(gone());
  });

  it("stops the running command on a SIGTERM, exits 143, runs nothing after it, and removes the snapshot and its signal listeners", async (t) => {
    const { repo, gone } = checkout(t);
    const fake = fakeSys({ save: () => undefined, build: () => assert.fail("nothing runs after a signal") });
    const running = snapshotBaseline(repo, () => both, snapshotGit(repo), fake.sys);
    await fake.started("save");
    fake.signals.emit("SIGTERM", "SIGTERM");
    assert.equal(await running, 143);
    assert.deepEqual(fake.calls, ["harness lock engine-diff", "heavy lock", "run save"]);
    assert.equal(fake.signals.listenerCount("SIGTERM"), 0);
    assert.ok(gone());
  });

  it("--harness: runs the save first, under the harness lock and then the heavy lock, and writes the checkout's record and baseline", async (t) => {
    const { repo, first: head, read, gone } = checkout(t);
    const fake = fakeSys({ save: writeRecord, build: writeBaseline });
    assert.equal(await snapshotBaseline(repo, () => both, snapshotGit(repo), fake.sys), 0);
    assert.deepEqual(fake.calls, ["harness lock engine-diff", "heavy lock", "run save", "run build"]);
    assert.equal(fake.ran["save"]!["ENGINE_DIFF_RUN_PATH"], join(repo, "tmp/state/engine-diff-run.json"));
    assert.deepEqual(read("tmp/state/engine-diff.json"), { version: 1, head, clean: true, kinds: {} });
    assert.equal(read<{ head: string }>("tmp/state/verify-baseline.json").head, head);
    assert.ok(gone());
  });

  it("--harness: a record the shared store holds for the commit's engine-inputs key is written to the checkout without a run", () => {
    const dir = mkdtempSync(join(tmpdir(), "verify-snapshot-reuse-"));
    try {
      const repo = join(dir, "checkout");
      mkdirSync(repo);
      // Commits h1 and h2 differ only under docs/meta/, a plan-only path; h3 changes file.txt, an engine input.
      const blobs: Record<string, string> = { h1: "b1", h2: "b1", h3: "b3" };
      const git = mockGit({
        "rev-parse --git-common-dir": `${join(dir, "git")}\n`,
        "ls-tree": (args) => {
          const [rev, path] = args[1]!.split(":");
          return path === "" ? `100644 blob ${blobs[rev!]}\tfile.txt\n040000 tree t-${rev}\tdocs\n` : `040000 tree m-${rev}\tmeta\n`;
        },
      });
      const inputs = treeInputsKey(repo, "h1", PLAN_ONLY_PATHS, git)!;
      const kinds = Object.fromEntries(RECORD_KINDS.map((kind) => [kind, { a: "b" }]));
      fileSharedRecord(repo, ENGINE_DIFF_STORE, inputs, { version: 1, head: "h1", clean: true, inputs, kinds } satisfies SavedRecords, git);
      git.mock.resetCalls();
      assert.equal(reuseEngineRecord(repo, "h2", git), "engine-diff: record reused from the clone's shared store for h2 (ran on h1)");
      assert.deepEqual(gitCalls(git), ["ls-tree h2:", "ls-tree h2:docs/", "rev-parse --git-common-dir", "rev-parse --git-common-dir"]);
      const record = JSON.parse(readFileSync(join(repo, "tmp/state/engine-diff.json"), "utf8")) as SavedRecords;
      assert.deepEqual(record, { version: 1, head: "h2", clean: true, inputs, kinds });
      assert.equal(reuseEngineRecord(repo, "h3", git), null);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("makeSnapshot removes a left-over snapshot in the main checkout's tmp/worktrees, then throws naming the commit when git cannot add the worktree; headOf throws when git cannot read HEAD", () => {
    const dir = mkdtempSync(join(tmpdir(), "verify-snapshot-make-"));
    try {
      // A linked worktree `unit` of the clone whose main checkout is `main`: the snapshot goes under the main checkout.
      const unit = join(dir, "unit");
      mkdirSync(unit);
      const path = join(dir, "main", "tmp", "worktrees", "unit.baseline");
      const outside = "fatal: not a git repository (or any of the parent directories): .git";
      const git = mockGit({ [COMMON_DIR]: `${dir}/main/.git\n`, "worktree add": gitFail("fatal: invalid reference: h1"), worktree: "", "rev-parse HEAD": gitFail(outside) });
      assert.equal(snapshotPath(unit, git), path);
      git.mock.resetCalls();
      assert.throws(() => makeSnapshot(unit, "h1", git), { message: `git worktree add ${path} h1 failed in ${unit}` });
      assert.deepEqual(gitCalls(git), [COMMON_DIR, `worktree remove --force --force ${path}`, "worktree prune", COMMON_DIR, `worktree add --quiet --detach ${path} h1`]);
      assert.throws(() => headOf(unit, git), { message: `git rev-parse HEAD failed in ${unit}` });
      assert.equal(headOf(unit, mockGit({ "rev-parse HEAD": "h1\n" })), "h1");
      assert.equal(snapshotPath(unit, mockGit({}, gitFail(outside))), join(unit, "tmp", "worktrees", "unit.baseline"), "outside git, under the folder itself");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  // Spawned on purpose, the file's one real process: the real spawn of a command, one `sh` that writes a file and
  // ends. It shows the wiring the fake spawn stands in for: the command runs under `sh -c` in the snapshot's folder
  // (it reads the commit's file, not the checkout's edit), with the environment the locks are marked held in, and its
  // exit code is the run's.
  it("runs the build as a real `sh -c` in the snapshot, with the lock marks in its environment, and exits with its code when it saves no baseline", async (t) => {
    const { repo, gone } = checkout(t);
    writeFileSync(join(repo, "file.txt"), "edited");
    const { spawnShell: _fakeSpawn, ...sys } = fakeSys({}).sys;
    const build = `printf '%s %s' "$(cat file.txt)" "$HEAVY_LOCK_HELD$HARNESS_LOCK_HELD" > "$VERIFY_SNAPSHOT_OF/ran.txt"; exit 4`;
    Object.assign(sys.env!, { PATH: process.env["PATH"], VERIFY_SNAPSHOT_BUILD: build });
    assert.equal(await snapshotBaseline(repo, () => buildOnly, snapshotGit(repo), sys), 4);
    assert.equal(readFileSync(join(repo, "ran.txt"), "utf8"), "one 11");
    assert.equal(existsSync(join(repo, "tmp/state/verify-baseline.json")), false);
    assert.ok(gone());
  });
});
