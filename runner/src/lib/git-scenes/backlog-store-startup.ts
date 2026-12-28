/**
 * The git scenes of `backlog-store-startup.ts` (`git-scene.ts`): `prepareStore` on a clone whose store is at the
 * code's version, older, newer or missing, each case in turn on one repo with an origin that holds no snapshot; and
 * the epics' move as the checkout step from version 4, on a repo of the old layout. Each database is made in the run,
 * in `.git/backlog/`, which neither the recording's tree nor its hashes read; the run's `tmp/` is ignored.
 */
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { backlogRules } from "../backlog-commands.ts";
import type { MigrateOutcome } from "../backlog-migrate.ts";
import { createStore, STORE_VERSION, type StoreUpgrade, storeVersion } from "../backlog-store.ts";
import { type PrepareDeps, prepareStore } from "../backlog-store-startup.ts";
import { mainCheckout } from "../checkouts.ts";
import { defineScenes, type SceneContext } from "../git-scene.ts";
import { fakeMachine } from "../live-process-fake.ts";
import { STORIES_DIR } from "../plan-paths.ts";
import { takeLandingLock, writeWatcherPid } from "../run-story-record.ts";
import { dbOf } from "./backlog-store-clone.ts";
import { snapshotGit } from "./backlog-snapshot.ts";

export const NEXT = STORE_VERSION + 1;
const TODO = { life: { status: "todo" }, priority: null, skipRetro: false, created: null, staged: {} };
const PLANNED = { ...TODO, life: { status: "planned", phases: ["1"], phase: "1" } };
const PARK = { at: "2026-01-02T03:04:05.000Z", by: "phase", phase: "1", decisions: [{ n: 1, text: "Which way?", recommendation: null, confidence: null }] };
/** Under way with a park and no stop, one with its park lifted, and one with a stop that is not a park. */
const WITH_PARK = { ...TODO, life: { status: "running", phases: ["1"], phase: "1", park: PARK } };
const LIFTED = { ...TODO, life: { status: "planned", phases: ["1"], phase: "1", park: { ...PARK, decisions: [{ ...PARK.decisions[0], answer: { text: "This way.", accepted: false, at: "2026-01-03T00:00:00.000Z" } }], lifted: "2026-01-03T00:00:00.000Z" } } };
const STOPPED = { ...TODO, life: { status: "running", phases: ["1"], phase: "1", stop: { reason: "a step failed", at: "2026-01-02T03:04:05.000Z" } } };

/** A story file's text with `front` over the keys every story file holds. */
const storyText = (front: Record<string, unknown>): string => `---\n${JSON.stringify({ epic: null, after: [], related: [], size: 1, defer_until: null, ...front }, null, 2)}\n---\nA story.\n`;

/** The cloud record's file of the old format, by path from the root. */
export const OLD_CLOUD = join("tmp", "state", "queues", "cloud", "a.json");
/** A migration that reached its end, and one that failed. */
export const MIGRATED: MigrateOutcome = { did: "migrated", lines: ["moved 2 stories into the store", "every command read the same before and after"], code: 0 };
export const MIGRATE_FAILED: MigrateOutcome = { did: "failed", lines: ["`refine` reads differently after the migration, at line 1: before `a`, after `b`", "migrate --write failed: the database was deleted and every file put back as it was"], code: 1 };

/** What one `prepareStore` call gave: its line, what it logged, how often the default migration ran, and the store's version after (null with no store). */
export type Prepared = { line: string | null; logged: string[]; migrated: number; version: number | null; migratedAt: string[] };

/** A case's means: a database at `version` holding `stories`, a story file, and `prepareStore` with the runner's side and `more`. */
type Case = {
  database: (version: number, stories?: Record<string, unknown>) => void;
  story: (id: string, front?: Record<string, unknown>) => void;
  prepare: (more?: Partial<PrepareDeps>) => Prepared;
  root: string;
};

/** A step that marks the store it upgraded, and the code's version one above the store's. */
const upgrade = (): Partial<PrepareDeps> => ({ version: NEXT, steps: { [STORE_VERSION]: (store: StoreUpgrade) => store.put({ kind: "epic", id: "marked.md" }, { by: "the step" }) } });

/** The means of a case on the scene's root, `git` the scene's `SnapshotGit`. */
function means(c: SceneContext, git: ReturnType<typeof snapshotGit>): Case {
  const db = dbOf(c.root);
  return {
    root: c.root,
    database: (version, stories = { a: TODO }) => createStore(db, backlogRules, { version, stories, epics: {}, events: [] }, { version }).close(),
    story: (id, front = {}) => {
      mkdirSync(join(c.root, STORIES_DIR), { recursive: true });
      writeFileSync(join(c.root, STORIES_DIR, `${id}.md`), storyText(front));
    },
    prepare: (more = {}) => {
      const logged: string[] = [];
      const migratedAt: string[] = [];
      let migrated = 0;
      const deps: PrepareDeps = {
        log: (line) => logged.push(line),
        migrate: (at) => {
          migrated++;
          migratedAt.push(at);
          return { did: "refused", lines: ["a runner is alive in /main", "migrate --write refused: no database was written and no file changed"], code: 1 };
        },
        git,
        ...more,
      };
      const line = prepareStore(mainCheckout(c.root), deps);
      return { line, logged, migrated, version: existsSync(db) ? storeVersion(db) : null, migratedAt };
    },
  };
}

/** The cases of `cases`, by name, each run on the clone with no database, no `tmp/` and only story `a`. */
const CASES = {
  current: (k: Case) => (k.database(STORE_VERSION, { a: PLANNED }), k.prepare()),
  upgrades: (k: Case) => (k.database(STORE_VERSION, { a: TODO, b: WITH_PARK }), k.prepare(upgrade())),
  underWay: (k: Case) => (k.database(STORE_VERSION, { a: PLANNED, b: TODO }), k.prepare(upgrade())),
  parked: (k: Case) => (k.database(STORE_VERSION, { a: WITH_PARK, b: LIFTED, c: TODO }), k.prepare(upgrade())),
  stopped: (k: Case) => (k.database(STORE_VERSION, { a: WITH_PARK, b: STOPPED }), k.prepare(upgrade())),
  watcherAlive: (k: Case) => {
    k.database(STORE_VERSION);
    const machine = fakeMachine({ 4242: { start: 500 } });
    writeWatcherPid(k.root, "a", 4242, machine);
    return k.prepare({ ...upgrade(), machine });
  },
  watcherDead: (k: Case) => {
    k.database(STORE_VERSION);
    writeWatcherPid(k.root, "a", 4242);
    return k.prepare({ ...upgrade(), machine: fakeMachine() });
  },
  /** A store at version 1 with a cloud record's file of the old format; then again with the file gone. */
  oldCloud: (k: Case) => {
    k.database(1);
    mkdirSync(join(k.root, "tmp", "state", "queues", "cloud"), { recursive: true });
    writeFileSync(join(k.root, OLD_CLOUD), `${JSON.stringify({ session: null, url: null, fired: null, watcher: null })}\n`);
    const refused = k.prepare({ version: 2 });
    rmSync(join(k.root, OLD_CLOUD));
    return { refused, after: k.prepare({ version: 2 }) };
  },
  cloudInStore: (k: Case) => {
    k.database(STORE_VERSION);
    mkdirSync(join(k.root, "tmp", "state", "queues", "cloud"), { recursive: true });
    writeFileSync(join(k.root, OLD_CLOUD), "{}\n");
    return k.prepare(upgrade());
  },
  /** A landing lock held, then released. */
  landing: (k: Case) => {
    k.database(STORE_VERSION);
    const lock = takeLandingLock(k.root, "a", process.pid, new Date().toISOString());
    if (!lock.ok) throw new Error("the landing lock was not taken");
    let held: Prepared;
    try {
      held = k.prepare(upgrade());
    } finally {
      lock.release();
    }
    return { held, after: k.prepare(upgrade()) };
  },
  newer: (k: Case) => (k.database(NEXT), k.prepare()),
  migrates: (k: Case) => (k.story("old", { status: "todo", priority: 3 }), k.prepare({ migrate: () => MIGRATED })),
  migrateRefused: (k: Case) => (k.story("old", { status: "todo", priority: 3 }), k.prepare()),
  migrateFailed: (k: Case) => (k.story("old", { status: "todo", priority: 3 }), k.prepare({ migrate: () => MIGRATE_FAILED })),
  noStore: (k: Case) => k.prepare(),
};

/** The epic of the old layout's `ready/` folder, with its path. */
export const READY_ALPHA = { path: "docs/backlog/epics/ready/alpha.md", text: "# Alpha\n\n**Status:** READY\n" };

export const SCENES = defineScenes("backlog-store-startup", {
  /** Each case of `CASES` in turn, with the git calls each made. */
  cases: {
    repo: { files: { [`${STORIES_DIR}/a.md`]: storyText({}) } },
    origin: true,
    ignore: [{ path: "tmp", why: "the watcher pid, landing lock and cloud record files the cases write; the landing lock holds the time it was taken" }],
    run: (c) => {
      const git = snapshotGit(c);
      const k = means(c, git);
      const out: Record<string, { result: unknown; calls: string[][] }> = {};
      for (const [name, run] of Object.entries(CASES)) {
        rmSync(join(c.root, ".git", "backlog"), { recursive: true, force: true });
        rmSync(join(c.root, "tmp"), { recursive: true, force: true });
        rmSync(join(c.root, STORIES_DIR, "old.md"), { force: true });
        git.calls.length = 0;
        out[name] = { result: run(k), calls: git.calls.splice(0) };
      }
      return out as { [K in keyof typeof CASES]: { result: ReturnType<(typeof CASES)[K]>; calls: string[][] } };
    },
  },
  /**
   * A store at version 4 on a repo of the old layout, an epic in each old folder: the move fails on an epic with a
   * change, leaving the store at 4; then, the change undone, the move and the store's steps run to the code's version.
   */
  epicsMove: {
    repo: { files: { ".gitignore": "tmp/\n", [`${STORIES_DIR}/a.md`]: storyText({}), [READY_ALPHA.path]: READY_ALPHA.text, "docs/backlog/epics/refining/beta.md": "# Beta\n\n**Status:** REFINING\n" }, message: "the old layout" },
    ignore: [{ path: "tmp", why: "the runner's state the upgrade's steps may write" }],
    run: (c) => {
      const git = snapshotGit(c);
      const k = means(c, git);
      k.database(4);
      writeFileSync(join(c.root, READY_ALPHA.path), `${READY_ALPHA.text}\nMore.\n`);
      const failed = k.prepare();
      writeFileSync(join(c.root, READY_ALPHA.path), READY_ALPHA.text);
      const moved = k.prepare();
      const epics = ["alpha", "beta"].map((name) => existsSync(join(c.root, "docs/backlog/epics", `${name}.md`)));
      return { failed, moved, epics, status: c.git(c.root, "status", "--porcelain").out };
    },
  },
});
