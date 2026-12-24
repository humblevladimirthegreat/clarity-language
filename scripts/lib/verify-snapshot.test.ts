// `verify --snapshot` and `--harness` (verify-snapshot.ts) on recorded git (git-scenes/verify-snapshot.ts): the
// snapshot worktree, the shared store, and snapshotBaseline run in process from a linked worktree, with fake locks and
// a fake signal source, and in every scene but one with a fake spawn; that one runs the build as a real `sh`. No test
// here starts a process that re-runs itself under flock: the locks' real processes are heavy-lock.test.ts's, and the
// whole command runs for real at every `verify --baseline --snapshot`.
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readlinkSync, realpathSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { describe, it } from "node:test";

import { replay, replayAsync } from "./git-replay.ts";
import { seedWorktree } from "./verify-snapshot.ts";
import { BASE_NEEDS, BUILD_ONLY, KINDS, SCENES } from "./git-scenes/verify-snapshot.ts";

const COMMON_DIR = "rev-parse --path-format=absolute --git-common-dir";

/** The `worktree add` of the snapshot of `head` in the replay at `root`. */
const added = (root: string, head: string): string[] => [`worktree add --quiet --detach ${join(root, "tmp", "worktrees", "unit.baseline")} ${head}`];

describe("verify --snapshot in process", () => {
  it("builds the commit decide is given in its snapshot, under the heavy lock with every lock marked held, and removes the snapshot", async () => {
    const { result: r, root } = await replayAsync(SCENES, "built");
    const unit = join(root, "wt", "unit");
    const [head] = r.decided;
    assert.equal(r.code, 0);
    assert.equal(r.decided.length, 1);
    assert.deepEqual(r.added, added(root, head!));
    assert.equal(r.cwd, r.path);
    assert.deepEqual(r.calls, ["heavy lock", "run build"]);
    assert.deepEqual(r.baseline, { saved: "s", fast: false, keys: [], head });
    const { VERIFY_SNAPSHOT_BUILD, VERIFY_SNAPSHOT_SAVE, HEAVY_LOCK_HELD, HARNESS_LOCK_HELD, VERIFY_SNAPSHOT_OF, ...rest } = r.ran;
    assert.deepEqual({ HEAVY_LOCK_HELD, HARNESS_LOCK_HELD, VERIFY_SNAPSHOT_OF, rest }, { HEAVY_LOCK_HELD: "1", HARNESS_LOCK_HELD: "1", VERIFY_SNAPSHOT_OF: unit, rest: {} });
    assert.deepEqual(r.passed, [head, JSON.stringify(BUILD_ONLY)], "the head and needs pass to the re-runs");
    assert.ok(r.gone, "the snapshot is removed after a passing build");
    assert.deepEqual(r.logs, ["test-times-1.json", "verify-last.log"], "the full run's logs replace the checkout's test times");
  });

  it("a re-run under a lock reads the head and needs from the environment and skips decide; nothing to run takes no lock", async () => {
    const { result: r, root } = await replayAsync(SCENES, "rerun");
    assert.equal(r.code, 0);
    assert.deepEqual(r.decided, []);
    assert.deepEqual(r.added, added(root, r.first));
    assert.deepEqual(r.baseline, { saved: "s", fast: false, keys: [], head: r.first });
    assert.deepEqual(r.idle, { code: 0, calls: [] });
  });

  it("removes the snapshot after a failing build and leaves the checkout's baseline alone", async () => {
    const { result: r } = await replayAsync(SCENES, "failed");
    assert.deepEqual([r.code, r.baseline, r.gone], [3, null, true]);
  });

  it("--harness: fails naming the record when the save writes one that is not JSON, and writes no record to the checkout", async () => {
    const { result: r } = await replayAsync(SCENES, "notJson");
    assert.match(r.error, /engine-diff\.json: not JSON/);
    assert.deepEqual([r.record, r.gone], [null, true]);
  });

  it("stops the running command on a SIGTERM, exits 143, runs nothing after it, and removes the snapshot and its signal listeners", async () => {
    const { result: r } = await replayAsync(SCENES, "signal");
    assert.equal(r.code, 143);
    assert.deepEqual(r.calls, ["harness lock engine-diff", "heavy lock", "run save"]);
    assert.deepEqual([r.listeners, r.gone], [0, true]);
  });

  it("--harness: runs the save and then the build, under the harness lock and then the heavy lock, and writes the checkout's record and baseline, and no sweep counts", async () => {
    const { result: r, root } = await replayAsync(SCENES, "harness");
    const [head] = r.decided;
    assert.equal(r.code, 0);
    assert.deepEqual(r.calls, ["harness lock engine-diff", "heavy lock", "run save", "run build"]);
    assert.equal(r.runPath, join(root, "wt", "unit", "tmp/state/engine-diff-run.json"));
    assert.deepEqual(r.record, { version: 1, head, clean: true, kinds: {} });
    assert.equal((r.baseline as { head: string }).head, head);
    assert.ok(r.gone);
  });

  it("--harness on a branch past its fork: saves in a snapshot of the fork, then builds in one of HEAD, and writes the record of the fork and the baseline of HEAD", async () => {
    const { result: r, root } = await replayAsync(SCENES, "harnessAtFork");
    const [head] = r.decided;
    assert.equal(r.code, 0);
    assert.deepEqual(r.calls, ["harness lock engine-diff", "heavy lock", "run save", "run build"]);
    assert.deepEqual(r.added, [...added(root, r.fork), ...added(root, head!)]);
    assert.deepEqual(r.record, { version: 1, head: r.fork, clean: true, kinds: {} });
    assert.equal((r.baseline as { head: string }).head, head);
    assert.ok(r.gone);
  });

  it("--reuse: looks again once the heavy lock is held, and makes no snapshot and runs nothing when all it needs was filed meanwhile", async () => {
    const { result: r } = await replayAsync(SCENES, "filedMeanwhile");
    const nothingRan = { added: [], baseline: null, record: null, gone: true };
    const { looked, path: _at, ...all } = r.all;
    assert.deepEqual(all, { code: 0, calls: ["harness lock engine-diff", "heavy lock", "look again"], ...nothingRan });
    assert.deepEqual(looked, [{ head: r.head, needs: { build: true, save: true, saveAt: r.fork }, marks: [] }], "a rerun inherits no mark of the re-run");
    const { looked: _looked, path: _path, ...buildAlone } = r.buildAlone;
    assert.deepEqual(buildAlone, { code: 0, calls: ["heavy lock", "look again"], ...nothingRan });
  });

  it("--reuse: runs only what the second look leaves, the save at the fork or the build of HEAD", async () => {
    const { result: r, root } = await replayAsync(SCENES, "filedMeanwhile");
    const locks = ["harness lock engine-diff", "heavy lock", "look again"];
    assert.deepEqual([r.build.code, r.build.calls, r.build.added], [0, [...locks, "run save"], added(root, r.fork)]);
    assert.deepEqual([r.build.baseline, r.build.record], [null, { version: 1, head: r.fork, clean: true, kinds: {} }]);
    assert.deepEqual([r.save.code, r.save.calls, r.save.added], [0, [...locks, "run build"], added(root, r.head)]);
    assert.deepEqual([r.save.baseline, r.save.record], [{ saved: "s", fast: false, keys: [], head: r.head }, null]);
  });

  it("--reuse: a second look that finds nothing changes no lock, command, git call or line of a run without one", async () => {
    const { result: r } = await replayAsync(SCENES, "nothingFiled");
    assert.deepEqual(r.looked, r.without);
    assert.deepEqual(r.without.calls, ["harness lock engine-diff", "heavy lock", "run save", "run build"]);
    assert.equal(r.without.lines.length, 3, r.without.lines.join("\n"));
  });

  it("engine-diff's base compute: saves the given commit in a snapshot of its own suffix, writes its record, and removes the snapshot whether the save passed, failed or was stopped", async () => {
    const { result: r, root } = await replayAsync(SCENES, "baseCompute");
    const path = join(root, "tmp", "worktrees", `unit${BASE_NEEDS.suffix}`);
    const made = [`worktree add --quiet --detach ${path} ${r.base}`];
    const locks = ["harness lock engine-diff", "heavy lock", "run save"];
    assert.deepEqual(r.passed, { code: 0, calls: locks, cwd: path, baseline: null, record: { version: 1, head: r.base, clean: true, kinds: {} }, path, gone: true, added: made });
    assert.deepEqual(r.failed, { code: 3, calls: locks, cwd: path, baseline: null, record: null, path, gone: true, added: made });
    assert.deepEqual(r.stopped, { code: 143, calls: locks, cwd: path, baseline: null, record: null, path, gone: true, added: made });
  });

  // The file's one real process: one `sh` that writes a file and ends. It shows the wiring the fake spawn stands in
  // for: the command runs under `sh -c` in the snapshot's folder, with the environment the locks are marked held in,
  // and its exit code is the run's.
  it("runs the build as a real `sh -c` in the snapshot, with the lock marks in its environment, and exits with its code when it saves no baseline", async () => {
    const { result: r } = await replayAsync(SCENES, "realShell");
    assert.deepEqual([r.code, r.ran, r.baseline, r.gone], [4, `${r.path} 11`, null, true]);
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
    assert.deepEqual(r.failedCalls, [COMMON_DIR, `worktree remove --force --force ${path}`, `worktree remove --force --force ${path}`, COMMON_DIR, `worktree add --quiet --detach ${path} nosuch`]);
  });

  it("outside git, headOf throws and the snapshot is under the folder itself", () => {
    const { result, root } = replay(SCENES, "noRepo");
    assert.deepEqual(result, { head: `git rev-parse HEAD failed in ${root}`, path: join(root, "tmp", "worktrees", `${basename(root)}.baseline`) });
  });

  it("--harness: keeps a clean start record of the fork from main's engine inputs, and saves over any other, a record of the story's engine edits or of an older fork included", () => {
    const { result: r } = replay(SCENES, "kept");
    const kept = (head: string) => `engine-diff: kept the start record of ${head.slice(0, 12)}; delete tmp/state/engine-diff.json to save one for the fork from main`;
    assert.deepEqual(
      [r.fork, r.planOnly, r.engineEdit, r.engineEditNoInputs, r.mainOnly, r.beforeFork, r.notClean],
      [kept(r.heads.fork), kept(r.heads.plan), null, null, null, null, null],
    );
  });

  it("--harness: a record the shared store holds for the commit's engine-inputs key is written to the checkout without a run", () => {
    const { result: r } = replay(SCENES, "reuse");
    assert.equal(r.line, `engine-diff: record reused from the clone's shared store for ${r.h2.slice(0, 12)} (ran on ${r.h1.slice(0, 12)})`);
    assert.deepEqual(r.calls, [`ls-tree ${r.h2}:`, `ls-tree ${r.h2}:docs/`, "rev-parse --git-common-dir", "rev-parse --git-common-dir"]);
    assert.deepEqual(r.record, { version: 1, head: r.h2, clean: true, inputs: r.inputs, kinds: KINDS });
    assert.equal(r.other, null, "a commit that changes an engine input has no record");
  });
});

describe("seedWorktree", () => {
  it("links the real folder when the source checkout's .venv is itself a link, and skips a link the source lacks", () => {
    const base = mkdtempSync(join(tmpdir(), "seed-"));
    try {
      const real = join(base, "real-venv");
      mkdirSync(real);
      mkdirSync(join(base, "from"));
      mkdirSync(join(base, "to"));
      symlinkSync(real, join(base, "from", ".venv"));
      seedWorktree(join(base, "from"), join(base, "to"));
      assert.equal(readlinkSync(join(base, "to", ".venv")), realpathSync(real));
      assert.equal(existsSync(join(base, "to", "node_modules")), false);
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });
});
