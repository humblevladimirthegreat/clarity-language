/**
 * The git scenes of `backlog-migrate.ts` (`git-scene.ts`): the dry run and the move on the legacy fixture's repository
 * (`legacyRepo`), built with and without its misfit story, cloud record and run branch; the moves that are refused or
 * undone; the dry run in a folder in no repository; and the move on a clone with nothing to move or with a database.
 * Each database is made in the run, in `.git/backlog/`, which neither the recording's tree nor its hashes read.
 */
import { chmodSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { loadBacklog, storyText } from "../backlog.ts";
import { backlogRules } from "../backlog-commands.ts";
import { moveEpics } from "../backlog-epic-move.ts";
import { type Legacy, readLegacy } from "../backlog-legacy.ts";
import type { LegacyFixtureOptions } from "../backlog-legacy-fixture.ts";
import { type MigrateOutcome, type MigrateViews, type MigrateWriteOptions, migrateDryRun, migrateWrite, type Migration } from "../backlog-migrate.ts";
import { createStore, STORE_VERSION, type StoreUpgrade, storeVersion } from "../backlog-store.ts";
import { forgetStore, storeFor } from "../backlog-store-for.ts";
import { type MainCheckout, mainCheckout } from "../checkouts.ts";
import { defineScenes, type SceneContext } from "../git-scene.ts";
import { DONE_STORIES_DIR, EPICS_READY_DIR, EPICS_REFINING_DIR, STORIES_DIR, storyId } from "../plan-paths.ts";
import { dbOf } from "./backlog-store-clone.ts";
import { legacyRepo, logged } from "./backlog-legacy.ts";

/** The time the migration's clock gives, which is no commit's time in either checkout. */
export const NOW = "2026-02-01T00:00:00.000Z";
const now = (): Date => new Date(NOW);

/** A state file of the fixture's story `bare`, which has none in git. */
export const UNTRACKED = `${STORIES_DIR}/bare.state.json`;
/** A story file written after the fixture's last commit, which git has no commit of. */
export const FRESH = `${STORIES_DIR}/fresh.md`;
/** A story file as `new` writes it: no status, no priority and no `skipRetro`. */
export const NEW_FILE = `---\n${JSON.stringify({ epic: null, after: [], related: [], size: 1, defer_until: null }, null, 2)}\n---\nA story written after the store.\n`;

/** The fixture with neither the misfit story nor the cloud record and the run branch. */
export const CLEAN: LegacyFixtureOptions = { misfit: false, blocking: false };

/** Every file under `dir` but its git folder, as `path size mtime`, sorted. */
function listing(dir: string, rel = ""): string[] {
  return readdirSync(join(dir, rel), { withFileTypes: true })
    .flatMap((entry) => {
      const path = rel ? `${rel}/${entry.name}` : entry.name;
      if (path === ".git") return [];
      if (entry.isDirectory()) return listing(dir, path);
      const stat = lstatSync(join(dir, path));
      return [`${path} ${stat.size} ${stat.mtimeMs}`];
    })
    .sort();
}

/** The backlog's working files under `root`, each path with its text. */
export function backlogTexts(root: string, rel = "docs/backlog"): Record<string, string> {
  const out: Record<string, string> = {};
  for (const entry of readdirSync(join(root, rel), { withFileTypes: true })) {
    const path = `${rel}/${entry.name}`;
    if (entry.isDirectory()) Object.assign(out, backlogTexts(root, path));
    else out[path] = readFileSync(join(root, path), "utf8");
  }
  return out;
}

/** The database's files at `root` that exist. */
const dbFiles = (root: string): string[] => ["", "-wal", "-shm"].map((suffix) => dbOf(root) + suffix).filter((file) => existsSync(file));

/** A view that reads the backlog through the root's store: each story's status, priority and `skipRetro`, and each epic's priority. */
const storyView: MigrateViews = (root, at) => {
  const backlog = loadBacklog(root, at);
  return {
    stories: backlog.stories.map((s) => `${s.id} ${s.status} ${s.priority} ${s.skipRetro === true}`),
    epics: [...backlog.epics].map(([name, epic]) => `${name} ${epic.priority}`),
  };
};

/** Closes and forgets the store a migration left provided for `root`. */
function drop(root: string, made: boolean): void {
  if (made) storeFor(root).close();
  forgetStore(root);
}

/** What a dry run's store holds, with its lines and code; the store is closed. */
function surveyed(m: Migration) {
  try {
    const dump = m.store.dump();
    return { stories: m.store.all().stories, epics: m.store.all().epics, events: m.store.events(), version: dump.version, lines: m.lines, errors: m.errors, code: m.code };
  } finally {
    m.store.close();
  }
}

/** The git commands that change nothing, which a refused move may run. */
const READS = ["rev-parse", "log", "branch", "ls-files", "symbolic-ref"];

/** `migrateWrite` on `c.root` with `more`, refused: the outcome, the verbs of the git commands it ran that are no reads, whether any file changed, and the database's files. */
function refusal(c: SceneContext, more: Partial<MigrateWriteOptions> = {}) {
  const git = logged(c.git);
  const before = listing(c.root);
  const outcome = migrateWrite(mainCheckout(c.root), { now, views: storyView, git, ...more });
  drop(c.root, false);
  return { outcome, writes: git.calls.filter((call) => !READS.includes(call.split(" ")[0]!)), same: JSON.stringify(listing(c.root)) === JSON.stringify(before), db: dbFiles(c.root) };
}

/** `migrateWrite` on `c.root` with `views`, undone: the outcome, whether the database is gone and the files as they were, and the `reset`s it ran. */
function undone(c: SceneContext, views: MigrateViews) {
  const git = logged(c.git);
  const before = backlogTexts(c.root);
  const outcome = migrateWrite(mainCheckout(c.root), { now, views, git });
  drop(c.root, false);
  return { outcome, gone: dbFiles(c.root).length === 0, same: JSON.stringify(backlogTexts(c.root)) === JSON.stringify(before), resets: git.calls.filter((call) => call.startsWith("reset ")).map((call) => call.split(" -- ")[0]!) };
}

/** Writes `files` under `root`, making their folders. */
function put(root: string, files: Readonly<Record<string, string>>): void {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(root, path, ".."), { recursive: true });
    writeFileSync(join(root, path), text);
  }
}

const epic = (priority: number): string => `# paced.md\n\n**Priority:** ${priority}\n**Depends on:** nothing\n\n## Summary\n\nWhat the epic is for.\n`;

export const SCENES = defineScenes("backlog-migrate", {
  /** The dry run on the whole fixture: what it carried over, the verbs of its git commands, and the files before and after. */
  dryRun: {
    repo: {},
    setup: legacyRepo(),
    run: (c) => {
      const git = logged(c.git);
      const before = listing(c.root);
      const result = surveyed(migrateDryRun(mainCheckout(c.root), { now, git }));
      return { result, verbs: [...new Set(git.calls.map((call) => call.split(" ")[0]!))], before, after: listing(c.root) };
    },
  },
  /**
   * A folder in no repository (with an empty `.git` folder): a planned story with a state file and an epic, read as
   * they are; read with priorities the rules refuse; with a story file that does not parse; then a story and an epic
   * each in two folders.
   */
  noRepo: {
    repo: null,
    run: (c) => {
      mkdirSync(join(c.root, ".git"));
      const root = mainCheckout(c.root);
      put(root, {
        [`${STORIES_DIR}/lone.md`]: storyText({ status: "planned", epic: "paced.md", priority: 3, after: [], related: [], size: 1, defer_until: null, id: storyId("lone"), body: "A story.\n" }),
        [`${STORIES_DIR}/lone.state.json`]: `${JSON.stringify({ phases: ["1"], phase: "1" })}\n`,
        [`${EPICS_READY_DIR}/paced.md`]: epic(2),
      });
      const git = logged(c.git);
      const dated = surveyed(migrateDryRun(root, { now, git }));
      const datedCalls = git.calls.splice(0);
      const legacy = readLegacy(root, c.git);
      // No file gives such a priority, since the file's reader refuses it first: the read is given here.
      const bad = { value: Number.NaN, by: "user", at: NOW } as const;
      const read = (): Legacy => ({ ...legacy, stories: legacy.stories.map((s) => ({ ...s, priority: bad })), epics: legacy.epics.map((e) => ({ ...e, priority: bad })) });
      const refused = surveyed(migrateDryRun(root, { now, read }));
      writeFileSync(join(root, STORIES_DIR, "broken.md"), "No frontmatter here.\n");
      const broken = surveyed(migrateDryRun(root, { now, git: c.git }));
      rmSync(join(root, "docs"), { recursive: true });
      const story = (status: "todo" | "done", priority: number): string => storyText({ status, epic: null, priority, after: [], related: [], size: 1, defer_until: null, id: storyId("both"), body: "A story.\n" });
      put(root, {
        [`${STORIES_DIR}/both.md`]: story("todo", 3),
        [`${DONE_STORIES_DIR}/both.md`]: story("done", 8),
        [`${DONE_STORIES_DIR}/both.state.json`]: `${JSON.stringify({ phases: ["1"], finished: ["1"] })}\n`,
        [`${EPICS_READY_DIR}/paced.md`]: epic(2),
        [`${EPICS_REFINING_DIR}/paced.md`]: epic(7),
      });
      return { dated, datedCalls, refused, broken, twins: surveyed(migrateDryRun(root, { now, git: c.git })) };
    },
  },
  /**
   * The clean fixture with a story file written after its last commit and a state file git does not track: the move
   * refused while a runner is alive and on a branch that is not `main`; then made, its git commands, the files before
   * and after, and the store; then made again; and the repository read back.
   */
  write: {
    repo: {},
    setup: legacyRepo(CLEAN),
    run: (c) => {
      const root = mainCheckout(c.root);
      put(root, { [FRESH]: NEW_FILE, [UNTRACKED]: "{}\n" });
      const read = (...args: string[]) => c.git(root, ...args).out;
      const runnerAlive = refusal(c, { runnerAlive: () => true });
      read("checkout", "-q", "-b", "run/else");
      const notMain = refusal(c);
      read("checkout", "-q", "main");
      const head = read("rev-parse", "HEAD");
      const before = backlogTexts(root);
      const git = logged(c.git);
      const outcome = migrateWrite(root, { now, views: storyView, git });
      const after = backlogTexts(root);
      try {
        const store = storeFor(root);
        const all = store.all();
        const second = logged(c.git);
        const again = migrateWrite(root, { now, views: storyView, git: second });
        return {
          runnerAlive,
          notMain,
          outcome,
          calls: git.calls,
          before,
          after,
          version: storeVersion(dbOf(root)),
          db: dbOf(root),
          stories: all.stories,
          epics: all.epics,
          events: store.events(),
          again: { outcome: again, calls: second.calls, same: JSON.stringify(backlogTexts(root)) === JSON.stringify(after) },
          untracked: existsSync(join(root, UNTRACKED)),
          git: {
            count: read("rev-list", "--count", `${head}..HEAD`),
            parent: read("rev-parse", "HEAD~1") === head,
            branch: read("symbolic-ref", "--short", "HEAD"),
            changed: read("diff", "--name-only", "--no-renames", head, "HEAD").split("\n").sort(),
            status: read("status", "--porcelain"),
          },
        };
      } finally {
        drop(root, outcome.did === "migrated");
      }
    },
  },
  /** The fixture with its cloud record and run branch but no misfit story: the move refused. */
  refuseBlocking: {
    repo: {},
    setup: legacyRepo({ misfit: false }),
    run: (c) => refusal(c),
  },
  /** The fixture with its misfit story but no cloud record or run branch: the move refused. */
  refuseMisfit: {
    repo: {},
    setup: legacyRepo({ blocking: false }),
    run: (c) => refusal(c),
  },
  /**
   * The clean fixture with its epics moved into the one folder first, so each case undoes only the migration's own
   * move: a view that reads differently after it, a view that throws after the commit, a commit a `pre-commit` hook
   * refuses, and the same with a state file git does not track.
   */
  undo: {
    repo: {},
    setup: legacyRepo(CLEAN),
    run: (c) => {
      moveEpics(c.git, mainCheckout(c.root));
      const head = c.git(c.root, "rev-parse", "HEAD").out;
      let views = 0;
      const differs = undone(c, (root) => ({ ...storyView(root, new Date(NOW)), "next --count 10": ["1. alpha", views++ ? "2. carried" : "2. audited"] }));
      let reads = 0;
      const throws = undone(c, (root) => {
        if (reads++) throw new Error("the view broke");
        return storyView(root, new Date(NOW));
      });
      const hook = join(c.root, ".git", "hooks", "pre-commit");
      mkdirSync(join(hook, ".."), { recursive: true });
      writeFileSync(hook, "#!/bin/sh\necho refused >&2\nexit 1\n");
      chmodSync(hook, 0o755);
      const refused = undone(c, storyView);
      writeFileSync(join(c.root, UNTRACKED), "{}\n");
      const refusedUntracked = undone(c, storyView);
      return { head, differs, throws, refused, refusedUntracked };
    },
  },
  /**
   * A clone whose one story file was written as `new` writes it: an empty store made; then, with a database, an
   * upgrade by the steps, the checkout steps before the store's (one that throws, then one that works), a runner
   * alive, an upgrade with no step, and a store newer than the code.
   */
  nothingToMove: {
    repo: { files: { "a.md": "a\n" } },
    run: (c) => {
      const root: MainCheckout = mainCheckout(c.root);
      put(root, { [FRESH]: NEW_FILE });
      const database = (version: number): void => {
        rmSync(join(root, ".git", "backlog"), { recursive: true, force: true });
        createStore(dbOf(root), backlogRules, { version, stories: { fresh: { life: { status: "todo" }, priority: null, skipRetro: false, created: null, staged: {} } }, epics: {}, events: [] }, { version }).close();
      };
      const write = (more: Partial<MigrateWriteOptions> = {}) => {
        const git = logged(c.git);
        const outcome: MigrateOutcome = migrateWrite(root, { now, views: storyView, git, ...more });
        return { outcome, version: existsSync(dbOf(root)) ? storeVersion(dbOf(root)) : null, calls: git.calls };
      };
      const NEXT = STORE_VERSION + 1;

      const empty = write();
      const emptyStore = empty.outcome.did === "empty" ? storeFor(root).all() : null;
      drop(root, empty.outcome.did === "empty");

      database(STORE_VERSION);
      const upgraded = write({ version: NEXT, steps: { [STORE_VERSION]: (store: StoreUpgrade) => store.put({ kind: "story", id: "added" }, { by: "the step" }) }, runnerAlive: () => false });

      database(STORE_VERSION);
      const seen: string[] = [];
      const steps = { [STORE_VERSION]: () => void seen.push("store") };
      const failing = { [STORE_VERSION]: (): string[] => { throw new Error("a file is dirty"); } };
      const failed = { ...write({ version: NEXT, steps, checkoutSteps: failing, runnerAlive: () => false }), seen: [...seen] };
      const checkoutSteps = { [STORE_VERSION]: ({ root: at }: { root: string }) => (seen.push(`checkout ${at === root}`), ["moved the files"]) };
      const stepped = { ...write({ version: NEXT, steps, checkoutSteps, runnerAlive: () => false }), seen };

      database(STORE_VERSION);
      const runnerAlive = write({ version: NEXT, steps: {}, runnerAlive: () => true });
      database(STORE_VERSION);
      const noStep = write({ version: NEXT, steps: {}, runnerAlive: () => false });
      database(NEXT);
      const newer = write();
      return { db: dbOf(root), empty, emptyStore, upgraded, failed, stepped, runnerAlive, noStep, newer };
    },
  },
});
