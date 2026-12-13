/**
 * The git scenes of `backlog-store-upgrade-dry-run.ts` (`git-scene.ts`): the dry run of the store's upgrade on a
 * clone whose store is older, at the code's version, newer or missing, and `migrate` run on it with a runner alive;
 * and a folder in no repository. Each store is made in the run, in `.git/backlog/`, which neither the recording's tree
 * nor its hashes read; the runner's lock, under `tmp/`, is ignored.
 */
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";

import { run } from "../../backlog.ts";
import { backlogRules } from "../backlog-commands.ts";
import { createStore, openStore, STORE_VERSION, type StoreUpgrade, storeVersion } from "../backlog-store.ts";
import { upgradeDryRun } from "../backlog-store-upgrade-dry-run.ts";
import { mainCheckout } from "../checkouts.ts";
import { defineScenes, type SceneContext } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { storyId } from "../plan-paths.ts";
import { processStartTicks, writeLock } from "../runner-lock.ts";

const RECORD = { life: { status: "todo" }, priority: null, skipRetro: false, created: null, staged: {} };
const AT = "2026-02-01T00:00:00.000Z";
const V = STORE_VERSION;

/** `run`, keeping each call's arguments in `calls`. */
function logged(run: GitRun): GitRun & { calls: string[] } {
  const calls: string[] = [];
  return Object.assign((cwd: string, ...args: string[]) => (calls.push(args.join(" ")), run(cwd, ...args)), { calls });
}

/** The store at `c.root`: its file, a closed store at `version` with story `a` and one event about it, and its data's bytes (`store.db` and its WAL file). */
function store(c: SceneContext) {
  const file = join(c.root, ".git", "backlog", "store.db");
  return {
    file,
    seed: (version: number): void => {
      rmSync(join(c.root, ".git", "backlog"), { recursive: true, force: true });
      const event = { seq: 1, at: AT, by: "user", subject: { kind: "story" as const, id: "a" }, command: { kind: "priority", value: 1 } };
      createStore(file, backlogRules, { version, stories: { a: RECORD }, epics: {}, events: [event] }, { version }).close();
    },
    // `-shm` is SQLite's index of the WAL, where every reader marks its place, so it is left out.
    bytes: (): string => ["", "-wal"].map((end) => readFileSync(`${file}${end}`).toString("base64")).join(" "),
  };
}

export const SCENES = defineScenes("backlog-store-upgrade-dry-run", {
  /**
   * A store with a commit still in the WAL file, upgraded on a copy with a step and a checkout step named; a step
   * that leaves a record unreadable, and one that throws; no store, a store at the code's version, and a newer one;
   * then `migrate` and `migrate --write` on an older store with a runner alive.
   */
  cases: {
    repo: { files: { "a.md": "a\n" } },
    ignore: [{ path: "tmp", why: "the runner's lock the run writes, which holds a live pid" }],
    run: (c) => {
      const root = mainCheckout(c.root);
      const s = store(c);
      s.seed(V);
      // A writer left open: its small commit stays in store.db-wal, short of SQLite's automatic checkpoint, and is not
      // in store.db, as a live runner's may be. The store's module alone opens SQLite, so the commit goes through it.
      const writer = openStore(s.file, backlogRules);
      let wal;
      try {
        const marked = writer.apply({ kind: "marked-done", id: storyId("late"), reason: "a commit still in the WAL file" }, "user");
        const was = s.bytes();
        const steps = {
          [V]: (st: StoreUpgrade) => {
            st.put({ kind: "story", id: "a" }, { ...RECORD, skipRetro: true });
            st.putEvent(1, "runner", { kind: "priority", value: 1 });
            st.log("rewrote story a and event 1");
          },
        };
        const checkoutSteps = { [V]: function moveTheFiles(): string[] { throw new Error("a checkout step ran in a dry run"); } };
        const git = logged(c.git);
        const result = upgradeDryRun(root, { version: V + 1, steps, checkoutSteps, settingsFile: null, git });
        wal = { marked: marked.ok, result, kept: s.bytes() === was, version: storeVersion(s.file), calls: git.calls };
      } finally {
        writer.close();
      }
      s.seed(V);
      const broken = upgradeDryRun(root, { version: V + 1, steps: { [V]: (st: StoreUpgrade) => st.put({ kind: "story", id: "a" }, { bad: true }) }, settingsFile: null, git: c.git });
      const thrown = upgradeDryRun(root, { version: V + 1, steps: { [V]: () => { throw new Error("the step broke"); } }, settingsFile: null, git: c.git });
      rmSync(join(c.root, ".git", "backlog"), { recursive: true, force: true });
      const none = upgradeDryRun(root, { git: c.git });
      s.seed(V);
      const current = upgradeDryRun(root, { git: c.git });
      s.seed(V + 1);
      const newer = upgradeDryRun(root, { git: c.git });
      s.seed(V - 1);
      const pidStart = processStartTicks(process.ppid);
      writeLock(root, { pid: process.ppid, ...(pidStart === null ? {} : { pidStart }), started: AT, merged: [], stories: [] });
      const dry = run(["migrate"], root, {}, c.git);
      const write = run(["migrate", "--write"], root, {}, c.git);
      return { wal, broken, thrown, none, current, newer, dry, write, after: storeVersion(s.file) };
    },
  },
  /** A folder in no repository, with an empty `.git` folder, which `mainCheckout` takes. */
  noRepo: {
    repo: null,
    run: (c) => {
      mkdirSync(join(c.root, ".git"));
      const git = logged(c.git);
      return { result: upgradeDryRun(mainCheckout(c.root), { git }), calls: git.calls };
    },
  },
});
