// `verify --snapshot` and `--harness` (verify-snapshot.ts): the snapshot worktree and the shared store on recorded git
// (git-scenes/verify-snapshot.ts), and snapshotBaseline on a throwaway checkout and a mocked git. Every test of it runs
// in process, with fake locks and a fake signal source, and every test but one with a fake spawn; that one runs the
// build as a real `sh`. No test here starts a
// process that re-runs itself under flock: the locks' real processes are heavy-lock.test.ts's, and the whole command
// runs for real at every `verify --baseline --snapshot`.
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { describe, it, type TestContext } from "node:test";

import { type GitMock, mockGit } from "./git-mock.ts";
import { replay } from "./git-replay.ts";
import { KINDS, SCENES } from "./git-scenes/verify-snapshot.ts";
import { type SnapshotNeeds, snapshotBaseline, type SnapshotSys } from "./verify-snapshot.ts";

/**
 * The mocked git snapshotBaseline asks: the checkout as its clone's main checkout, HEAD from the `HEAD` file beside
 * it, a worktree of a commit as a copy of its `commits/` folder, and its removal. A hand-written git, kept because a
 * scene's run is synchronous: snapshotBaseline awaits its locks and its commands between its git calls, and its
 * commands read the commit's files in the snapshot, which a replayed `worktree add` does not make.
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

describe("the snapshot worktree and the shared store, on recorded git", () => {
  it("makes the snapshot of the commit it is given, seeded, in the main checkout's tmp/worktrees; then removes it and git's entry", () => {
    const { result: r, root } = replay(SCENES, "snapshot");
    const path = join(root, "tmp", "worktrees", "unit.baseline");
    assert.equal(r.head, r.unitHead);
    assert.deepEqual(r.made, { path, at: path, head: r.first, seeded: true });
    assert.equal(r.removed.gone, true);
    assert.deepEqual(r.removed.worktrees.split("\n").filter((line) => line.startsWith("worktree ")), [`worktree ${root}`, `worktree ${r.unit}`], "git's entry is gone");
  });

  it("makeSnapshot removes a left-over snapshot, then throws naming the commit when git cannot add the worktree", () => {
    const { result: r, root } = replay(SCENES, "snapshot");
    const path = join(root, "tmp", "worktrees", "unit.baseline");
    assert.equal(r.failed, `git worktree add ${path} nosuch failed in ${r.unit}`);
    assert.deepEqual(r.failedCalls, [COMMON_DIR, `worktree remove --force --force ${path}`, "worktree prune", COMMON_DIR, `worktree add --quiet --detach ${path} nosuch`]);
  });

  it("outside git, headOf throws and the snapshot is under the folder itself", () => {
    const { result, root } = replay(SCENES, "noRepo");
    assert.deepEqual(result, { head: `git rev-parse HEAD failed in ${root}`, path: join(root, "tmp", "worktrees", `${basename(root)}.baseline`) });
  });

  it("--harness: a record the shared store holds for the commit's engine-inputs key is written to the checkout without a run", () => {
    const { result: r } = replay(SCENES, "reuse");
    assert.equal(r.line, `engine-diff: record reused from the clone's shared store for ${r.h2.slice(0, 12)} (ran on ${r.h1.slice(0, 12)})`);
    assert.deepEqual(r.calls, [`ls-tree ${r.h2}:`, `ls-tree ${r.h2}:docs/`, "rev-parse --git-common-dir", "rev-parse --git-common-dir"]);
    assert.deepEqual(r.record, { version: 1, head: r.h2, clean: true, inputs: r.inputs, kinds: KINDS });
    assert.equal(r.other, null, "a commit that changes an engine input has no record");
  });
});
