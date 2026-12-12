// `verify --snapshot` and `--harness` (verify-snapshot.ts) on a throwaway checkout and a mocked git (its one real-repo
// test is verify-snapshot-repo.test.ts), with the build and the save
// stubbed through VERIFY_SNAPSHOT_BUILD and VERIFY_SNAPSHOT_SAVE and every lock on test paths, so nothing here
// contends with a real build. The real `verify --wait`, `verify --changed` and `engine-diff --wait` of this repository
// run against the same test locks, to show they wait for the snapshot.
import assert from "node:assert/strict";
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, describe, it, type TestContext } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

import { PLAN_ONLY_PATHS, RECORD_KINDS, type SavedRecords } from "./engine-diff-record.ts";
import { gitCalls, gitFail, mockGit } from "./git-mock.ts";
import { ENGINE_DIFF_STORE, fileSharedRecord, treeInputsKey } from "./shared-store.ts";
import { headOf, makeSnapshot, reuseEngineRecord, snapshotPath } from "./verify-snapshot.ts";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, "..", "..");
/** tsx's loader, so each child is one node process rather than the tsx CLI's two. */
const TSX_LOADER = import.meta.resolve("tsx");
const HAS_FLOCK = !spawnSync("flock", ["--version"], { stdio: "ignore" }).error;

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
  return { child, out: () => out, exited: () => exited, printed, done };
}

/**
 * One test's throwaway checkout with its own locks and stubs, so the tests run side by side; the test's `after`
 * kills every child it spawned, so none outlives its fixture folder, and removes the folder. The checkout is no git
 * repository: the probe's mocked git reads HEAD from `HEAD` beside it and makes a commit's snapshot by copying
 * `commits/<commit>/` (PROBE_SOURCE).
 */
function fixture(t: TestContext) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "verify-snapshot-")));
  const repo = join(dir, "checkout");
  const locks = join(dir, "locks");
  const stubs = join(dir, "stubs");
  const spawned: ChildProcess[] = [];
  t.after(() => {
    for (const child of spawned.splice(0)) killTree(child);
    rmSync(dir, { recursive: true, force: true });
  });
  for (const d of [repo, join(locks, "harness"), stubs]) mkdirSync(d, { recursive: true });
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
  const env = (extra: Record<string, string> = {}): NodeJS.ProcessEnv => ({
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
  /** Runs a TypeScript entry under tsx's loader in its own process group, from `cwd`, with the test's locks. */
  const run = (args: string[], cwd: string, extra: Record<string, string> = {}) =>
    watch(spawn(process.execPath, ["--import", TSX_LOADER, ...args], { cwd, env: env(extra), stdio: ["ignore", "pipe", "pipe"], detached: true }), spawned);
  /** A stub that prints `<name> started`, waits for the `go` file, then runs `then`. */
  const stub = (name: string, then: string) => {
    const file = join(stubs, `${name}.sh`);
    // Gives up when the fixture folder is gone (a test that failed or timed out) or after 120 s, so a stub never
    // outlives its test and holds a lock.
    const wait = `n=0; while [ ! -e "$STUB_OUT/go" ]; do [ -d "$STUB_OUT" ] || exit 97; n=$((n + 1)); [ "$n" -lt 2400 ] || exit 98; sleep 0.05; done`;
    writeFileSync(file, `echo "$HEAVY_LOCK_HELD $HARNESS_LOCK_HELD" > "$STUB_OUT/${name}-env"\necho ${name} started\n${wait}\nmkdir -p tmp/state\n${then}\n`);
    return `sh ${file}`;
  };
  const probe = (needs: { build: boolean; save: boolean }, extra: Record<string, string>) => run([PROBE, repo, JSON.stringify(needs)], repo, extra);
  const go = () => writeFileSync(join(stubs, "go"), "");
  const stubEnv = (name: string) => readFileSync(join(stubs, `${name}-env`), "utf8").trim();
  const heavyRuns = () => readFileSync(join(locks, "slots", "heavy-runs.jsonl"), "utf8").trim().split("\n").map((line) => JSON.parse(line) as { checkout: string });
  const gone = () => !existsSync(snapshotPath(repo));
  const first = commit({ "file.txt": "one" });
  return { repo, first, commit, run, stub, probe, go, stubEnv, heavyRuns, gone };
}

/**
 * The probe that runs snapshotBaseline on a mocked git, an `.mjs` file so tsx does not compile the probe itself;
 * written once. Its git answers what snapshotBaseline asks: HEAD from the fixture's `HEAD` file, a worktree of a
 * commit as a copy of its `commits/` folder, and its removal.
 */
let PROBE = "";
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
const BUILD = `printf '{"saved":"s","fast":false,"keys":["%s"]}\\n' "$(cat file.txt)" > tmp/state/verify-baseline.json`;

// Spawned on purpose, more than once: snapshotBaseline takes its locks by re-running its own process under flock and
// exiting with the run's code, so it runs only as a process of its own; the waiters are real processes racing it for
// those locks, and a SIGTERM needs a real process to stop.
describe("verify --snapshot", { skip: HAS_FLOCK ? false : "no flock on this system", concurrency: true }, () => {
  let probeDir = "";
  before(() => {
    probeDir = mkdtempSync(join(tmpdir(), "verify-snapshot-probe-"));
    PROBE = join(probeDir, "probe.mjs");
    writeFileSync(PROBE, PROBE_SOURCE);
  });
  after(() => rmSync(probeDir, { recursive: true, force: true }));

  it("builds the commit read at the start, which the checkout's edits and commits do not reach, while --wait and --changed wait", { timeout: 120_000 }, async (t) => {
    const { repo, first, commit, run, stub, probe, go, stubEnv, heavyRuns, gone } = fixture(t);
    const snap = probe({ build: true, save: false }, { VERIFY_SNAPSHOT_BUILD: stub("build", BUILD) });
    await snap.printed(/build started/);
    writeFileSync(join(repo, "file.txt"), "edited");
    commit({ "file.txt": "two" });
    writeFileSync(join(repo, "file.txt"), "edited again");
    const wait = run(["scripts/verify.ts", "--wait"], REPO);
    const changed = run(["scripts/verify.ts", "--changed"], REPO);
    await Promise.all([wait.printed(/waiting for a build/), changed.printed(/waiting for a build/)]);
    process.kill(-changed.child.pid!, "SIGTERM");
    await changed.done;
    go();
    const ended = await snap.done;
    assert.equal(ended.code, 0, ended.out);
    const waited = await wait.done;
    assert.equal(waited.code, 0, waited.out);
    const baseline = JSON.parse(readFileSync(join(repo, "tmp/state/verify-baseline.json"), "utf8")) as { keys: string[]; head: string };
    assert.deepEqual(baseline.keys, ["one"]);
    assert.equal(baseline.head, first);
    assert.equal(stubEnv("build"), "1 1", "the build runs with every lock held");
    assert.deepEqual(heavyRuns().map((r) => r.checkout), [repo]);
    assert.ok(gone(), "the snapshot is removed after a passing build");
  });

  it("removes the snapshot after a failing build and leaves the checkout's baseline alone", { timeout: 60_000 }, async (t) => {
    const { repo, stub, probe, go, gone } = fixture(t);
    go();
    const ended = await probe({ build: true, save: false }, { VERIFY_SNAPSHOT_BUILD: stub("build", "exit 3") }).done;
    assert.equal(ended.code, 3, ended.out);
    assert.equal(existsSync(join(repo, "tmp/state/verify-baseline.json")), false);
    assert.ok(gone());
  });

  it("--harness: fails naming the record when the save writes one that is not JSON, and writes no record to the checkout", { timeout: 60_000 }, async (t) => {
    const { repo, stub, probe, go, gone } = fixture(t);
    go();
    const save = stub("save", `printf '{"version":1,' > tmp/state/engine-diff.json`);
    const ended = await probe({ build: false, save: true }, { VERIFY_SNAPSHOT_SAVE: save }).done;
    assert.notEqual(ended.code, 0, ended.out);
    assert.match(ended.out, /engine-diff\.json: not JSON/);
    assert.equal(existsSync(join(repo, "tmp/state/engine-diff.json")), false);
    assert.ok(gone());
  });

  it("removes the snapshot after a SIGTERM", { timeout: 60_000 }, async (t) => {
    const { stub, probe, gone } = fixture(t);
    const snap = probe({ build: true, save: false }, { VERIFY_SNAPSHOT_BUILD: stub("build", BUILD) });
    await snap.printed(/build started/);
    process.kill(-snap.child.pid!, "SIGTERM");
    const ended = await snap.done;
    assert.notEqual(ended.code, 0);
    assert.ok(gone(), ended.out);
  });

  it("--harness: runs the save first under the same slot, writes the checkout's record and run line, and engine-diff --wait waits for it", { timeout: 120_000 }, async (t) => {
    const { repo, first: head, run, stub, probe, go, stubEnv, heavyRuns, gone } = fixture(t);
    const runFile = join(repo, "tmp/state/engine-diff-run.json");
    const save = stub("save", `printf '{"version":1,"head":"x","clean":false,"kinds":{}}\\n' > tmp/state/engine-diff.json\nprintf '{"args":["--save"],"started":"s","ended":"e","code":0,"last":"engine-diff: saved stub"}\\n' > "$ENGINE_DIFF_RUN_PATH"`);
    const snap = probe({ build: true, save: true }, { VERIFY_SNAPSHOT_SAVE: save, VERIFY_SNAPSHOT_BUILD: `mkdir -p tmp/state && ${BUILD}` });
    await snap.printed(/save started/);
    const wait = run(["scripts/engine-diff.ts", "--wait"], REPO, { ENGINE_DIFF_RUN_PATH: runFile });
    await wait.printed(/waiting for a running engine-diff/);
    go();
    const ended = await snap.done;
    assert.equal(ended.code, 0, ended.out);
    assert.match(ended.out, /engine-diff save, then the baseline's build/);
    const waited = await wait.done;
    assert.match(waited.out, /engine-diff exit 0 \(--save, ended e\): engine-diff: saved stub/);
    const record = JSON.parse(readFileSync(join(repo, "tmp/state/engine-diff.json"), "utf8")) as SavedRecords;
    assert.deepEqual({ head: record.head, clean: record.clean }, { head, clean: true });
    assert.equal(stubEnv("save"), "1 1");
    assert.ok(existsSync(join(repo, "tmp/state/verify-baseline.json")));
    assert.equal(heavyRuns().length, 1, "one slot held for the save and the build");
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
