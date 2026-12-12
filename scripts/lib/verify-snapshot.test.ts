// `verify --snapshot` and `--harness` (verify-snapshot.ts) on a throwaway checkout and a mocked git (its one real-repo
// test is verify-snapshot-repo.test.ts). Every test but one runs snapshotBaseline in process, with fake locks, a fake
// spawn and a fake signal source. The one real-process test runs it as its own process under real flock on test
// paths, with the build and the save stubbed through VERIFY_SNAPSHOT_BUILD and VERIFY_SNAPSHOT_SAVE, and this
// repository's `verify --wait` and `engine-diff --wait` waiting on its locks.
import assert from "node:assert/strict";
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { EventEmitter } from "node:events";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it, type TestContext } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

import { PLAN_ONLY_PATHS, RECORD_KINDS, type SavedRecords } from "./engine-diff-record.ts";
import { gitCalls, gitFail, type GitMock, mockGit } from "./git-mock.ts";
import { ENGINE_DIFF_STORE, fileSharedRecord, treeInputsKey } from "./shared-store.ts";
import { headOf, makeSnapshot, reuseEngineRecord, type SnapshotNeeds, snapshotBaseline, type SnapshotSys, snapshotPath } from "./verify-snapshot.ts";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, "..", "..");
/** tsx's loader, so each child is one node process rather than the tsx CLI's two. */
const TSX_LOADER = import.meta.resolve("tsx");
const HAS_FLOCK = !spawnSync("flock", ["--version"], { stdio: "ignore" }).error;

/** The mocked git snapshotBaseline asks: HEAD from the `HEAD` file beside the checkout, a worktree of a commit as a copy of its `commits/` folder, and its removal. PROBE_SOURCE has its own copy. */
function snapshotGit(root: string): GitMock {
  return mockGit({
    "rev-parse HEAD": () => readFileSync(join(root, "..", "HEAD"), "utf8"),
    "worktree add": (args) => (cpSync(join(root, "..", "commits", args.at(-1)!), args.at(-2)!, { recursive: true }), ""),
    "worktree remove": (args) => (rmSync(args.at(-1)!, { recursive: true, force: true }), ""),
    "worktree prune": "",
  });
}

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
  const gone = () => !existsSync(snapshotPath(repo));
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

  it("makeSnapshot removes a left-over snapshot, then throws naming the commit when git cannot add the worktree; headOf throws when git cannot read HEAD", () => {
    const dir = mkdtempSync(join(tmpdir(), "verify-snapshot-make-"));
    try {
      const path = snapshotPath(dir);
      const git = mockGit({ "worktree add": gitFail("fatal: invalid reference: h1"), worktree: "", "rev-parse HEAD": gitFail("fatal: not a git repository") });
      assert.throws(() => makeSnapshot(dir, "h1", git), { message: `git worktree add ${path} h1 failed in ${dir}` });
      assert.deepEqual(gitCalls(git), [`worktree remove --force --force ${path}`, "worktree prune", `worktree add --quiet --detach ${path} h1`]);
      assert.throws(() => headOf(dir, git), { message: `git rev-parse HEAD failed in ${dir}` });
      assert.equal(headOf(dir, mockGit({ "rev-parse HEAD": "h1\n" })), "h1");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

/** Kills a child's process group (every child here is spawned detached), or the child alone when it has none. */
function killTree(child: ChildProcess) {
  if (child.exitCode !== null || child.signalCode !== null || child.pid === undefined) return;
  try {
    process.kill(-child.pid, "SIGKILL");
  } catch {
    child.kill("SIGKILL");
  }
}

/** A child's output so far and its exit, waited on by event, never by a set time; `spawned` keeps it for the test's cleanup. */
function watch(child: ChildProcess, spawned: ChildProcess[]) {
  spawned.push(child);
  let out = "";
  let exited = false;
  const listeners = new Set<() => void>();
  const seen = (d: Buffer) => {
    out += d;
    for (const listener of listeners) listener();
  };
  child.stdout?.on("data", seen);
  child.stderr?.on("data", seen);
  const done = new Promise<{ code: number | null; out: string }>((resolve) =>
    child.on("close", (code) => {
      exited = true;
      for (const listener of listeners) listener();
      resolve({ code, out });
    }),
  );
  const printed = (pattern: RegExp) =>
    new Promise<void>((resolve, reject) => {
      const check = () => {
        if (pattern.test(out)) resolve();
        else if (exited) reject(new Error(`exited before printing ${pattern}: ${out}`));
        else return;
        listeners.delete(check);
      };
      listeners.add(check);
      check();
    });
  return { child, printed, done };
}

/**
 * The probe that runs snapshotBaseline as its own process on the mocked git, an `.mjs` file so tsx does not compile
 * the probe itself. It must never import this test file: a plain node process that imports `node:test` tests runs
 * them, so each probe would run this file's real-process test again and start more probes without end.
 */
const PROBE_SOURCE = `import { cpSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { mockGit } from ${JSON.stringify(pathToFileURL(join(HERE, "git-mock.ts")).href)};
import { snapshotBaseline } from ${JSON.stringify(pathToFileURL(join(HERE, "verify-snapshot.ts")).href)};
const [root, needs] = process.argv.slice(2);
const git = mockGit({
  "rev-parse HEAD": () => readFileSync(join(root, "..", "HEAD"), "utf8"),
  "worktree add": (args) => (cpSync(join(root, "..", "commits", args.at(-1)), args.at(-2), { recursive: true }), ""),
  "worktree remove": (args) => (rmSync(args.at(-1), { recursive: true, force: true }), ""),
  "worktree prune": "",
});
process.exit(await snapshotBaseline(root, () => JSON.parse(needs), git));
`;

// Spawned on purpose, the one real-process test: snapshotBaseline takes its locks by re-running its own process under
// flock and exiting with the run's code, so it runs only as a process of its own, and the waiters are real processes
// waiting on those locks.
describe("verify --snapshot as a process", { skip: HAS_FLOCK ? false : "no flock on this system" }, () => {
  it("holds the harness lock, the heavy lock and one slot through the save and the build, while engine-diff --wait and verify --wait wait", { timeout: 120_000 }, async (t) => {
    const { dir, repo, first: head, read } = checkout(t);
    const locks = join(dir, "locks");
    const stubs = join(dir, "stubs");
    for (const d of [join(locks, "harness"), stubs]) mkdirSync(d, { recursive: true });
    const spawned: ChildProcess[] = [];
    t.after(() => {
      for (const child of spawned.splice(0)) killTree(child);
    });
    const probe = join(dir, "probe.mjs");
    writeFileSync(probe, PROBE_SOURCE);
    // The save prints that it started, then waits for the `go` file; it gives up when the fixture folder is gone or
    // after 120 s, so it never outlives its test and holds a lock.
    const wait = `n=0; while [ ! -e "$STUB_OUT/go" ]; do [ -d "$STUB_OUT" ] || exit 97; n=$((n + 1)); [ "$n" -lt 2400 ] || exit 98; sleep 0.05; done`;
    const record = `printf '{"version":1,"head":"x","clean":false,"kinds":{}}\\n' > tmp/state/engine-diff.json`;
    const runLine = `printf '{"args":["--save"],"started":"s","ended":"e","code":0,"last":"engine-diff: saved stub"}\\n' > "$ENGINE_DIFF_RUN_PATH"`;
    writeFileSync(join(stubs, "save.sh"), `echo "$HEAVY_LOCK_HELD $HARNESS_LOCK_HELD" > "$STUB_OUT/save-env"\necho save started\n${wait}\nmkdir -p tmp/state\n${record}\n${runLine}\n`);
    const build = `mkdir -p tmp/state && printf '{"saved":"s","fast":false,"keys":["%s"]}\\n' "$(cat file.txt)" > tmp/state/verify-baseline.json`;
    const env = (extra: Record<string, string>): NodeJS.ProcessEnv => ({
      ...process.env,
      HEAVY_LOCK_PATH: join(locks, "heavy.lock"),
      HEAVY_SLOTS_DIR: join(locks, "slots"),
      HARNESS_LOCK_DIR: join(locks, "harness"),
      HEAVY_SLOT_POLL_MS: "50",
      HEAVY_LOCK_HELD: "",
      HEAVY_CHECKOUT_HELD: "",
      HARNESS_LOCK_HELD: "",
      VERIFY_SNAPSHOT_HEAD: "",
      VERIFY_SNAPSHOT_NEEDS: "",
      STUB_OUT: stubs,
      ...extra,
    });
    const run = (args: string[], cwd: string, extra: Record<string, string> = {}) =>
      watch(spawn(process.execPath, ["--import", TSX_LOADER, ...args], { cwd, env: env(extra), stdio: ["ignore", "pipe", "pipe"], detached: true }), spawned);
    const snap = run([probe, repo, JSON.stringify(both)], repo, { VERIFY_SNAPSHOT_SAVE: `sh ${join(stubs, "save.sh")}`, VERIFY_SNAPSHOT_BUILD: build });
    await snap.printed(/save started/);
    const runFile = join(repo, "tmp/state/engine-diff-run.json");
    const diffWait = run(["scripts/engine-diff.ts", "--wait"], REPO, { ENGINE_DIFF_RUN_PATH: runFile });
    const verifyWait = run(["scripts/verify.ts", "--wait"], REPO);
    await Promise.all([diffWait.printed(/waiting for a running engine-diff/), verifyWait.printed(/waiting for a build/)]);
    writeFileSync(join(stubs, "go"), "");
    const ended = await snap.done;
    assert.equal(ended.code, 0, ended.out);
    assert.match(ended.out, /engine-diff save, then the baseline's build/);
    assert.match((await diffWait.done).out, /engine-diff exit 0 \(--save, ended e\): engine-diff: saved stub/);
    const waited = await verifyWait.done;
    assert.equal(waited.code, 0, waited.out);
    assert.equal(readFileSync(join(stubs, "save-env"), "utf8").trim(), "1 1", "the save runs with every lock held");
    assert.deepEqual(read<SavedRecords>("tmp/state/engine-diff.json"), { version: 1, head, clean: true, kinds: {} });
    assert.deepEqual(read("tmp/state/verify-baseline.json"), { saved: "s", fast: false, keys: ["one"], head });
    const heavyRuns = readFileSync(join(locks, "slots", "heavy-runs.jsonl"), "utf8").trim().split("\n");
    assert.deepEqual(heavyRuns.map((line) => (JSON.parse(line) as { checkout: string }).checkout), [repo], "one slot held for the save and the build");
  });
});
