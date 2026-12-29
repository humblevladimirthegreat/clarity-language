/**
 * The git scenes of `verify-snapshot.ts` (`git-scene.ts`): the snapshot worktree of a commit, made and removed from a
 * linked worktree `wt/unit` (so its folder's name, which names the snapshot, is the same in every recording), and the
 * `engine-diff` record the shared store holds for a commit's engine-inputs key; and the whole `--snapshot` command
 * (`snapshotBaseline`) run in process from `wt/unit`, with fake locks, a fake signal source and, in every scene but
 * `realShell`, a fake spawn, its save-only path with a suffix of its own included (`engine-diff --diff`'s base compute).
 */
import { EventEmitter } from "node:events";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { PLAN_ONLY_PATHS, RECORD_KINDS, type SavedRecords } from "../engine-diff-record.ts";
import { defineScenes, logged, type Scene, type SceneContext, type SceneSetup, thrown } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { ENGINE_DIFF_STORE, fileSharedRecord, treeInputsKey } from "../shared-store.ts";
import { makeSnapshot, removeSnapshot, snapshotPath } from "../../../.runner/node_modules/story-runner/src/exports/worktrees.ts";
import { headOf, keptEngineRecord, reuseEngineRecord, snapshotBaseline, type SnapshotNeeds, type SnapshotSys } from "../verify-snapshot.ts";

/** The scene's project settings, whose new worktrees get what this repo's do. */
const SETTINGS = JSON.stringify({ version: 1, name: "scene", worktrees: { link: ["node_modules", ".venv"], copy: ["tmp/cache", "tmp/state"], make: ["tmp/scratch"], unitLeaves: ["tmp/state/verify-baseline.json", "tmp/state/engine-diff.json", "tmp/state/*/", "tmp/state/*.jsonl"] }, checks: { full: { command: ["make"] } } });

/** The kinds of an `engine-diff` record that holds every kind. */
export const KINDS = Object.fromEntries(RECORD_KINDS.map((kind) => [kind, { a: "b" }]));

/** The message the promise rejects with. */
async function rejection(p: Promise<unknown>): Promise<string> {
  try {
    await p;
  } catch (e) {
    if (!(e instanceof Error)) throw e;
    return e.message;
  }
  throw new Error("expected a rejection");
}

/** `main` holds `file.txt` "one"; the linked worktree `wt/unit` is on branch `unit`, which commits "two" past it. */
function unitCheckout({ git, commit }: SceneSetup): void {
  git("checkout", "-q", "-b", "unit");
  commit({ "file.txt": "two" }, "two");
  git("checkout", "-q", "main");
  git("worktree", "add", "-q", "wt/unit", "unit");
}

/**
 * The scene's git for `snapshotBaseline`, each call's arguments kept in `calls`. A `worktree add` that passed leaves
 * its folder made, as git does: under replay git makes none, and the commands run in it.
 */
function snapshotGit(c: SceneContext): { git: GitRun; calls: string[] } {
  const calls: string[] = [];
  const git: GitRun = (cwd, ...args) => {
    calls.push(args.join(" "));
    const r = c.clean.gitRaw(cwd, ...args);
    if (r.ok && args[0] === "worktree" && args[1] === "add") mkdirSync(args.at(-2)!, { recursive: true });
    return r;
  };
  return { git, calls };
}

/** A fake command: runs in the snapshot's folder with the command's environment; a number ends it with that code, undefined leaves it running until a kill. */
type Step = (cwd: string, env: NodeJS.ProcessEnv) => number | undefined;

/**
 * The fake `sys` of one in-process run: `steps` are the commands, named by VERIFY_SNAPSHOT_BUILD,
 * and VERIFY_SNAPSHOT_SAVE in `env`. `calls` records the locks taken and the commands run, in order; `ran` the
 * commands' environments and `cwds` their folders; `started` resolves when a command starts.
 */
function fakeSys(steps: Record<string, Step>) {
  const calls: string[] = [];
  const ran: Record<string, NodeJS.ProcessEnv> = {};
  const cwds: Record<string, string> = {};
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
      cwds[command] = cwd;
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
  return { sys, env, calls, ran, cwds, signals, started };
}

const writeBaseline = (cwd: string): number => {
  mkdirSync(join(cwd, "tmp/state"), { recursive: true });
  writeFileSync(join(cwd, "tmp/state/verify-baseline.json"), JSON.stringify({ saved: "s", fast: false, keys: [] }));
  return 0;
};
/** A build that also leaves the full run's logs: verify-last.log and one shard's test times. */
const writeBaselineAndLogs: Step = (cwd) => {
  mkdirSync(join(cwd, "tmp/logs"), { recursive: true });
  writeFileSync(join(cwd, "tmp/logs/verify-last.log"), "log\n");
  writeFileSync(join(cwd, "tmp/logs/test-times-1.json"), "{}");
  return writeBaseline(cwd);
};
const writeRecord: Step = (cwd, env) => {
  mkdirSync(join(cwd, "tmp/state"), { recursive: true });
  writeFileSync(join(cwd, "tmp/state/engine-diff.json"), JSON.stringify({ version: 1, head: "x", clean: false, kinds: {} }));
  return env["ENGINE_DIFF_RUN_PATH"] ? 0 : 5;
};
export const BOTH = { build: true, save: true };
export const BUILD_ONLY = { build: true, save: false };
/** What `engine-diff --diff`'s base compute passes its child (engine-diff-base.ts): the save alone, in a snapshot of its own. */
export const BASE_NEEDS = { build: false, save: true, suffix: ".engine-diff.baseline" };

/** The JSON at `rel` in `dir`, or null when there is none. */
const readAt = (dir: string, rel: string): unknown => (existsSync(join(dir, rel)) ? JSON.parse(readFileSync(join(dir, rel), "utf8")) : null);

/**
 * What a `snapshotBaseline` run from `wt/unit` left: the checkout's baseline and `engine-diff` record (null when
 * none), the snapshot's folder (of `suffix`), whether it is gone, and the `worktree add` call that made it.
 */
function leftBy(root: string, unit: string, calls: string[], suffix = ".baseline") {
  const path = join(root, "tmp", "worktrees", `unit${suffix}`);
  return {
    baseline: readAt(unit, "tmp/state/verify-baseline.json"),
    record: readAt(unit, "tmp/state/engine-diff.json"),
    path,
    gone: !existsSync(path),
    added: calls.filter((call) => call.startsWith("worktree add")),
  };
}

/** What `run` resolves to, and the lines it printed with `console.log`. */
async function printed<T>(run: () => Promise<T>): Promise<{ value: T; lines: string[] }> {
  const lines: string[] = [];
  const log = console.log;
  console.log = (line: unknown) => void lines.push(String(line));
  try {
    return { value: await run(), lines };
  } finally {
    console.log = log;
  }
}

/** A scene of `snapshotBaseline` from `wt/unit` (`unitCheckout`), the snapshot git adds left out of the tree. */
const fromUnit = <T>(run: (c: SceneContext, unit: string) => Promise<T>): Scene<Promise<T>> => ({
  repo: { files: { ".gitignore": "tmp/\nwt/\n", "file.txt": "one" }, message: "one" },
  setup: unitCheckout,
  ignore: [{ path: "tmp/worktrees", why: "the snapshot worktree git adds in the recording, which replay does not make" }],
  run: (c) => run(c, join(c.root, "wt", "unit")),
});

export const SCENES = defineScenes("verify-snapshot", {
  /**
   * `main` holds `file.txt` "one"; the linked worktree `wt/unit` (branch `unit`) commits "two", then edits the file
   * and keeps `tmp/state/other.json`. Its snapshot of `main` is made, then removed; then one of a commit that does not
   * exist fails.
   */
  snapshot: {
    repo: { files: { ".gitignore": "tmp/\nwt/\n", "file.txt": "one" }, message: "one" },
    setup: ({ git, commit, write }) => {
      git("checkout", "-q", "-b", "unit");
      commit({ "file.txt": "two" }, "two");
      git("checkout", "-q", "main");
      git("worktree", "add", "-q", "wt/unit", "unit");
      write({ "wt/unit/file.txt": "edited", "wt/unit/tmp/state/other.json": "{}", "wt/unit/.runner/project.json": SETTINGS });
    },
    ignore: [{ path: "tmp/worktrees", why: "the snapshot worktree git adds in the recording, which replay does not make" }],
    run: ({ root, clean }) => {
      const unit = join(root, "wt", "unit");
      const read: GitRun = clean.git;
      const first = read(root, "rev-parse", "main").out;
      const head = headOf(unit, clean.gitRaw);
      const path = makeSnapshot(unit, first, clean.gitRaw);
      const made = { path, at: snapshotPath(unit, clean.gitRaw), head: read(path, "rev-parse", "HEAD").out, seeded: existsSync(join(path, "tmp/state/other.json")) };
      removeSnapshot(unit, clean.gitRaw);
      const removed = { gone: !existsSync(path), worktrees: read(root, "worktree", "list", "--porcelain").out };
      const { git, calls } = logged(clean.gitRaw);
      const failed = thrown(() => makeSnapshot(unit, "nosuch", git));
      return { unit, first, head, unitHead: read(root, "rev-parse", "unit").out, made, removed, failed, failedCalls: calls };
    },
  },
  /** A folder that is no repo: no HEAD, and the snapshot under the folder itself. */
  noRepo: {
    repo: null,
    run: ({ root, clean }) => ({ head: thrown(() => headOf(root, clean.gitRaw)), path: snapshotPath(root, clean.gitRaw) }),
  },
  /**
   * `main~2` and `main~1` differ only under `docs/meta/`, a plan-only path; `main` changes `file.txt`, an engine
   * input. A record of `main~2` is filed in the shared store, then reused for `main~1`, and for `main` not.
   */
  reuse: {
    repo: { files: { "file.txt": "one", "docs/meta/a.md": "a\n" } },
    setup: ({ commit }) => {
      commit({ "docs/meta/a.md": "b\n" }, "meta");
      commit({ "file.txt": "two" }, "engine input");
    },
    run: ({ root, clean }) => {
      const rev = (name: string) => clean.git(root, "rev-parse", name).out;
      const [h1, h2, h3] = [rev("main~2"), rev("main~1"), rev("main")];
      const inputs = treeInputsKey(root, h1, PLAN_ONLY_PATHS, clean.gitRaw)!;
      fileSharedRecord(root, ENGINE_DIFF_STORE, inputs, { version: 1, head: h1, clean: true, inputs, kinds: KINDS } satisfies SavedRecords, clean.gitRaw);
      const { git, calls } = logged(clean.gitRaw);
      const line = reuseEngineRecord(root, h2, git);
      const record = JSON.parse(readFileSync(join(root, "tmp/state/engine-diff.json"), "utf8")) as SavedRecords;
      return { h1, h2, inputs, line, calls: calls.splice(0), record, other: reuseEngineRecord(root, h3, git) };
    },
  },
  /**
   * `main` has two commits; branch `story` forks from its first, commits a plan-only change and then an engine edit.
   * On `story`'s HEAD, a clean record of the fork is kept, and one of the plan-only commit naming its inputs key; one of
   * the engine edit is not, with its inputs key or without, nor one of `main`'s second commit (not on the branch), nor
   * one older than the fork (whose inputs differ, as a record from before a rebase does), nor one not clean.
   */
  kept: {
    repo: { files: { ".gitignore": "tmp/\n", "file.txt": "zero" }, message: "zero" },
    setup: ({ git, commit }) => {
      commit({ "file.txt": "one" }, "one");
      git("checkout", "-q", "-b", "story");
      commit({ "docs/plans/s.md": "plan\n" }, "plan");
      commit({ "file.txt": "s1" }, "s1");
      git("checkout", "-q", "main");
      commit({ "file.txt": "two" }, "two");
      git("checkout", "-q", "story");
    },
    run: ({ root, clean }) => {
      const rev = (name: string) => clean.git(root, "rev-parse", name).out;
      const head = rev("story");
      const file = join(root, "tmp/state/engine-diff.json");
      const keep = (record: object) => {
        mkdirSync(join(root, "tmp/state"), { recursive: true });
        writeFileSync(file, JSON.stringify(record));
        return keptEngineRecord(root, head, clean.gitRaw);
      };
      const inputsOf = (name: string) => treeInputsKey(root, rev(name), PLAN_ONLY_PATHS, clean.gitRaw)!;
      const at = (name: string, more: object = {}) => keep({ version: 1, head: rev(name), clean: true, kinds: {}, ...more });
      return {
        heads: { plan: rev("story~1"), fork: rev("main~1") },
        fork: at("main~1"),
        planOnly: at("story~1", { inputs: inputsOf("story~1") }),
        engineEdit: at("story", { inputs: inputsOf("story") }),
        engineEditNoInputs: at("story"),
        mainOnly: at("main"),
        beforeFork: at("main~2", { inputs: inputsOf("main~2") }),
        notClean: at("main~1", { clean: false }),
      };
    },
  },
  /** The build of the commit `decide` is given, under the heavy lock, with every lock marked held. */
  built: fromUnit(async (c, unit) => {
    const { git, calls } = snapshotGit(c);
    mkdirSync(join(unit, "tmp/logs"), { recursive: true });
    writeFileSync(join(unit, "tmp/logs/test-times-2.json"), "{}");
    const fake = fakeSys({ build: writeBaselineAndLogs });
    const decided: string[] = [];
    const code = await snapshotBaseline(unit, (head) => (decided.push(head), BUILD_ONLY), git, fake.sys);
    const logs = readdirSync(join(unit, "tmp/logs")).sort();
    return { code, decided, calls: fake.calls, ran: fake.ran["build"]!, cwd: fake.cwds["build"], passed: [fake.env["VERIFY_SNAPSHOT_HEAD"], fake.env["VERIFY_SNAPSHOT_NEEDS"]], logs, ...leftBy(c.root, unit, calls) };
  }),
  /** A re-run under a lock, given `main`'s commit and the needs in its environment; then a run with nothing to do. */
  rerun: fromUnit(async (c, unit) => {
    const first = c.clean.git(c.root, "rev-parse", "main").out;
    const { git, calls } = snapshotGit(c);
    const fake = fakeSys({ build: writeBaseline });
    Object.assign(fake.env, { VERIFY_SNAPSHOT_HEAD: first, VERIFY_SNAPSHOT_NEEDS: JSON.stringify(BUILD_ONLY) });
    const decided: string[] = [];
    const code = await snapshotBaseline(unit, (head) => (decided.push(head), BUILD_ONLY), git, fake.sys);
    const left = leftBy(c.root, unit, calls);
    const idle = fakeSys({});
    const idleCode = await snapshotBaseline(unit, () => ({ build: false, save: false }), git, idle.sys);
    return { first, code, decided, ...left, idle: { code: idleCode, calls: idle.calls } };
  }),
  /** A build that exits 3. */
  failed: fromUnit(async (c, unit) => {
    const { git, calls } = snapshotGit(c);
    const code = await snapshotBaseline(unit, () => BUILD_ONLY, git, fakeSys({ build: () => 3 }).sys);
    return { code, ...leftBy(c.root, unit, calls) };
  }),
  /** `--harness`: a save that writes a record that is not JSON. */
  notJson: fromUnit(async (c, unit) => {
    const { git, calls } = snapshotGit(c);
    const fake = fakeSys({
      save: (cwd) => (mkdirSync(join(cwd, "tmp/state"), { recursive: true }), writeFileSync(join(cwd, "tmp/state/engine-diff.json"), `{"version":1,`), 0),
    });
    const error = await rejection(snapshotBaseline(unit, () => ({ build: false, save: true }), git, fake.sys));
    return { error, ...leftBy(c.root, unit, calls) };
  }),
  /** A SIGTERM while the save runs, before the build. */
  signal: fromUnit(async (c, unit) => {
    const { git, calls } = snapshotGit(c);
    const fake = fakeSys({
      save: () => undefined,
      build: () => {
        throw new Error("nothing runs after a signal");
      },
    });
    const running = snapshotBaseline(unit, () => BOTH, git, fake.sys);
    await fake.started("save");
    fake.signals.emit("SIGTERM", "SIGTERM");
    const code = await running;
    return { code, calls: fake.calls, listeners: fake.signals.listenerCount("SIGTERM"), ...leftBy(c.root, unit, calls) };
  }),
  /** `--harness`: the save and then the build, each writing its record. */
  harness: fromUnit(async (c, unit) => {
    const { git, calls } = snapshotGit(c);
    const fake = fakeSys({ save: writeRecord, build: writeBaseline });
    const decided: string[] = [];
    const code = await snapshotBaseline(unit, (head) => (decided.push(head), BOTH), git, fake.sys);
    return { code, decided, calls: fake.calls, runPath: fake.ran["save"]!["ENGINE_DIFF_RUN_PATH"], ...leftBy(c.root, unit, calls) };
  }),
  /**
   * `--harness` on a branch past its fork: the save in a snapshot of the fork (`main`), then the build in one of the
   * branch's HEAD; the record is of the fork, the baseline of HEAD.
   */
  harnessAtFork: fromUnit(async (c, unit) => {
    const fork = c.clean.git(c.root, "rev-parse", "main").out;
    const { git, calls } = snapshotGit(c);
    const fake = fakeSys({ save: writeRecord, build: writeBaseline });
    const decided: string[] = [];
    const code = await snapshotBaseline(unit, (head) => (decided.push(head), { ...BOTH, saveAt: fork }), git, fake.sys);
    return { fork, code, decided, calls: fake.calls, ...leftBy(c.root, unit, calls) };
  }),
  /**
   * `--reuse`'s second look on a branch past its fork: while the heavy lock is awaited, another run files what
   * `served` names, and the look finds it. Both needs with both served, with the build served, and with the save
   * served; then the build alone, served. `looked` is what each look was given, and the lock marks it saw.
   */
  filedMeanwhile: fromUnit(async (c, unit) => {
    const fork = c.clean.git(c.root, "rev-parse", "main").out;
    const wait = async (needs: SnapshotNeeds, served: Partial<SnapshotNeeds>) => {
      for (const file of ["engine-diff.json", "verify-baseline.json"]) rmSync(join(unit, "tmp/state", file), { force: true });
      const { git, calls } = snapshotGit(c);
      const fake = fakeSys({ save: writeRecord, build: writeBaseline });
      let filed: Partial<SnapshotNeeds> = {};
      const holdHeavyLock: SnapshotSys["holdHeavyLock"] = async (root, options) => {
        await fake.sys.holdHeavyLock!(root, options);
        filed = served;
      };
      const looked: unknown[] = [];
      const lookAgain = (head: string, asked: SnapshotNeeds): SnapshotNeeds => {
        fake.calls.push("look again");
        looked.push({ head, needs: asked, marks: Object.keys(fake.env).filter((name) => /^VERIFY_SNAPSHOT_(HEAD|NEEDS)$|_HELD$/.test(name)) });
        return { ...asked, build: asked.build && !filed.build, save: asked.save && !filed.save };
      };
      const code = await snapshotBaseline(unit, () => needs, git, { ...fake.sys, holdHeavyLock }, lookAgain);
      return { code, calls: fake.calls, looked, ...leftBy(c.root, unit, calls) };
    };
    const both = { ...BOTH, saveAt: fork };
    return {
      fork,
      head: c.clean.git(unit, "rev-parse", "HEAD").out,
      all: await wait(both, BOTH),
      build: await wait(both, { build: true }),
      save: await wait(both, { save: true }),
      buildAlone: await wait(BUILD_ONLY, { build: true }),
    };
  }),
  /** The save and the build with no second look, then with one that finds nothing: what each called, ran in git and printed. */
  nothingFiled: fromUnit(async (c, unit) => {
    const run = async (lookAgain?: (head: string, needs: SnapshotNeeds) => SnapshotNeeds) => {
      const { git, calls } = snapshotGit(c);
      const fake = fakeSys({ save: writeRecord, build: writeBaseline });
      const { value: code, lines } = await printed(() => snapshotBaseline(unit, () => BOTH, git, fake.sys, lookAgain));
      return { code, calls: fake.calls, git: calls, lines, env: fake.ran["build"], ...leftBy(c.root, unit, calls) };
    };
    return { without: await run(), looked: await run((_head, needs) => needs) };
  }),
  /**
   * `engine-diff --diff`'s base compute: a re-run given `main`'s commit and BASE_NEEDS in its environment, as the
   * compute's child is; a save that passes, one that exits 3, and one a SIGTERM stops, each from no checkout record.
   */
  baseCompute: fromUnit(async (c, unit) => {
    const base = c.clean.git(c.root, "rev-parse", "main").out;
    const compute = async (save: Step, stop = false) => {
      rmSync(join(unit, "tmp/state/engine-diff.json"), { force: true });
      const { git, calls } = snapshotGit(c);
      const fake = fakeSys({ save });
      Object.assign(fake.env, { VERIFY_SNAPSHOT_HEAD: base, VERIFY_SNAPSHOT_NEEDS: JSON.stringify(BASE_NEEDS) });
      const decide = () => {
        throw new Error("a compute's child never decides");
      };
      const running = snapshotBaseline(unit, decide, git, fake.sys);
      if (stop) {
        await fake.started("save");
        fake.signals.emit("SIGTERM", "SIGTERM");
      }
      const code = await running;
      return { code, calls: fake.calls, cwd: fake.cwds["save"], ...leftBy(c.root, unit, calls, BASE_NEEDS.suffix) };
    };
    return { base, passed: await compute(writeRecord), failed: await compute(() => 3), stopped: await compute(() => undefined, true) };
  }),
  /**
   * The build as a real `sh -c`, the real spawn the fake stands in for: it writes its folder and the lock marks to
   * `ran.txt` in the checkout, and exits 4 with no baseline.
   */
  realShell: fromUnit(async (c, unit) => {
    const { git, calls } = snapshotGit(c);
    const { spawnShell: _fakeSpawn, ...sys } = fakeSys({}).sys;
    const build = `printf '%s %s' "$PWD" "$HEAVY_LOCK_HELD$HARNESS_LOCK_HELD" > "$VERIFY_SNAPSHOT_OF/ran.txt"; exit 4`;
    Object.assign(sys.env!, { PATH: process.env["PATH"], VERIFY_SNAPSHOT_BUILD: build });
    const code = await snapshotBaseline(unit, () => BUILD_ONLY, git, sys);
    return { code, ran: readFileSync(join(unit, "ran.txt"), "utf8"), ...leftBy(c.root, unit, calls) };
  }),
});
