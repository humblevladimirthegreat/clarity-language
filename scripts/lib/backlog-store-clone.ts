/**
 * Opening the clone's store of the backlog: the database in the git folder every worktree of the clone shares, over
 * the backlog's rules. A store that is missing or at another version stops the caller with one line that says what to
 * run, and nothing is written on the way to it. A write that finds the database locked is tried again before it fails.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { backlogRules, type Command } from "./backlog-commands.ts";
import type { EpicRecord, StoryRecord } from "./backlog-record.ts";
import { fetchSnapshot, hasSnapshot, SNAPSHOT_REF, type SnapshotGit } from "./backlog-snapshot.ts";
import { openStore, openUpgradedCopy, type Store, StoreMissingError, type StoreOptions, storePath, StoreUpgradeStepError, StoreVersionError, type UpgradeResult, type UpgradeSteps } from "./backlog-store.ts";
import { pause } from "./run-queue-procs.ts";
import { gitInput, gitRaw } from "./git-run.ts";
import { isRunning } from "./runner-lock.ts";

/** How often a write is tried while the database is locked, and how long it waits between two tries. */
const BUSY_TRIES = 3;
const BUSY_PAUSE_MS = 250;

const STORIES_DIR = "docs/backlog/stories";
/** Every tracked state file of the backlog, as a git pathspec. */
const STATE_FILES = ":(glob)docs/backlog/**/*.state.json";

const MIGRATE = "npm run backlog -- migrate --write";
const RESTORE = "npm run backlog -- restore";

/**
 * Why the clone's store could not be opened. The first four are a clone with no database: its story files still hold
 * their state (`unmigrated`), a snapshot can rebuild it (`snapshot`), there is neither (`empty`), or the clone is a
 * cloud session's, whose store is the record file on its branch (`cloud`). The last three are
 * a database at another version than the code: above it (`newer`), or below it with a runner alive (`older-runner`)
 * or with none (`older`).
 */
export type CloneStoreProblem = "unmigrated" | "snapshot" | "empty" | "cloud" | "newer" | "older-runner" | "older";

/** Thrown by {@link openClone}. The message is one line that names what to run; `cause` is the store's own error. */
export class CloneStoreError extends Error {
  readonly problem: CloneStoreProblem;
  constructor(problem: CloneStoreProblem, message: string, cause: unknown) {
    super(message, { cause });
    this.name = "CloneStoreError";
    this.problem = problem;
  }
}

/** What a caller may set on a write that is tried again: how many tries in all, the wait between two, and the wait itself. */
export type BusyOptions = { tries?: number; pauseMs?: number; pause?: (ms: number) => void };

/**
 * What a caller may set when it opens the clone's store: the clock (and, in tests, the version this code speaks), the
 * git calls, the tries and the wait of a locked write, and whether a runner is alive in the main checkout at `root`.
 * `cloud` says the clone is a cloud session's (`CLAUDE_CODE_REMOTE` set, as `scripts/hooks/deny-run-queue.mjs` tells one).
 * `readOnly` is for a caller that only reads: a store older than the code is then read from an upgraded copy
 * (`openUpgradedCopy`, with `steps` in tests), whose `apply` refuses.
 */
export type CloneStoreOptions = StoreOptions & BusyOptions & { git?: SnapshotGit; running?: (root: string) => boolean; cloud?: boolean; readOnly?: boolean; steps?: UpgradeSteps; upgraded?: (result: UpgradeResult) => void };

const REAL_GIT: SnapshotGit = { run: gitRaw, input: gitInput };

/** Whether `e` is SQLite giving up on a write because another connection held the database past the busy timeout. */
function isLocked(e: unknown): boolean {
  return e instanceof Error && /\bdatabase is locked\b/.test(e.message);
}

/**
 * `store` with an `apply` that is tried again when the database is locked. A command is one transaction, so a locked
 * try has written nothing and the next one starts from the records as they then are. The last try's error is thrown,
 * and any other error at once.
 */
export function retryLocked<S, E, C>(store: Store<S, E, C>, opts: BusyOptions = {}): Store<S, E, C> {
  const tries = Math.max(1, opts.tries ?? BUSY_TRIES);
  const wait = opts.pause ?? pause;
  const ms = opts.pauseMs ?? BUSY_PAUSE_MS;
  return {
    story: (id) => store.story(id),
    epic: (file) => store.epic(file),
    all: () => store.all(),
    settings: () => store.settings(),
    apply(command, by) {
      for (let attempt = 1; ; attempt++) {
        try {
          return store.apply(command, by);
        } catch (e) {
          if (attempt >= tries || !isLocked(e)) throw e;
          wait(ms);
        }
      }
    },
    events: (of) => store.events(of),
    dump: () => store.dump(),
    close: () => store.close(),
  };
}

/** Whether a story file's frontmatter, the JSON block between its first two `---` lines, has a `status` key. */
function hasStatus(text: string): boolean {
  if (!text.startsWith("---\n")) return false;
  const close = text.indexOf("\n---", 4);
  if (close < 0) return false;
  const block = text.slice(4, close);
  try {
    const front: unknown = JSON.parse(block);
    return typeof front === "object" && front !== null && Object.hasOwn(front, "status");
  } catch (e) {
    // A block that does not parse is still read for the key, so a broken file does not hide the old format.
    if (!(e instanceof SyntaxError)) throw e;
    return /^\s*"status"\s*:/m.test(block);
  }
}

/** Whether the checkout at `root` holds state in its files: a `status` in an open story's frontmatter, or a tracked state file. */
function oldFormat(root: string, git: SnapshotGit): boolean {
  const dir = join(root, STORIES_DIR);
  if (existsSync(dir)) {
    for (const name of readdirSync(dir)) {
      if (name.endsWith(".md") && hasStatus(readFileSync(join(dir, name), "utf8"))) return true;
    }
  }
  const tracked = git.run(root, "ls-files", "-z", "--", STATE_FILES);
  if (!tracked.ok) throw new Error(`git ls-files failed in ${root} (${tracked.reason}): ${tracked.out}`);
  return tracked.out.length > 0;
}

/**
 * The error of a clone with no database at `file`. In a cloud session's clone it says where that session's store is,
 * and names no command: a migrate would make a second, real store there. Else it looks at the story files first, then
 * for a snapshot here, then on `origin`.
 */
function missing(root: string, file: string, git: SnapshotGit, cloud: boolean, cause: unknown): CloneStoreError {
  const none = `there is no backlog store at ${file}`;
  if (cloud) {
    return new CloneStoreError("cloud", `${none}: this is a cloud session's clone, whose store is the story's record file on its run branch, which only the runner (\`npm run run-story -- --in-cloud\`) reads and writes`, cause);
  }
  if (oldFormat(root, git)) {
    return new CloneStoreError("unmigrated", `${none}, and the story files still hold their state: run \`${MIGRATE}\` to make the store from them`, cause);
  }
  const restore = (where: string): CloneStoreError =>
    new CloneStoreError("snapshot", `${none}, and ${where} has a snapshot at ${SNAPSHOT_REF}: run \`${RESTORE}\` to rebuild the store from it`, cause);
  if (hasSnapshot(root, git)) return restore("this clone");
  const fetched = fetchSnapshot(root, git);
  // A fetch refused as not a fast-forward found a snapshot on origin too.
  if (fetched.ok ? fetched.found : fetched.reason === "not-fast-forward") return restore("origin");
  const where = fetched.ok ? "in this clone or on origin" : "in this clone, and origin could not be asked for one";
  return new CloneStoreError("empty", `${none} and no snapshot at ${SNAPSHOT_REF} ${where}: \`${MIGRATE}\` makes an empty store`, cause);
}

/** The error of a database at another version than the code: both versions, then what to do about it. */
function otherVersion(main: string, e: StoreVersionError, running: (root: string) => boolean): CloneStoreError {
  const versions = `the backlog store is at version ${e.stored} and this code is at version ${e.expected}`;
  if (e.stored > e.expected) return new CloneStoreError("newer", `${versions}: this checkout is behind the store, rebase it onto main`, e);
  if (running(main)) return new CloneStoreError("older-runner", `${versions}: the runner upgrades the store at its next reload`, e);
  return new CloneStoreError("older", `${versions}: run \`${MIGRATE}\` to upgrade the store`, e);
}

/**
 * Opens the store of the clone that the checkout at `root` belongs to. Its `apply` is tried again while the database
 * is locked ({@link retryLocked}). Throws a {@link CloneStoreError} when the clone has no database or one at another
 * version, and makes, upgrades and writes no database either way; looking for a snapshot may fetch `origin`'s into the
 * clone's snapshot ref. Throws as git does when `root` is not in a git checkout. With `readOnly`, a store older than
 * the code opens as an upgraded copy whose `apply` refuses, as after a merge that raised the store's version and
 * before the runner's reload, and `upgraded` is given what the copy's upgrade did; one that no upgrade step reaches is
 * refused as without it.
 */
export function openClone(root: string, opts: CloneStoreOptions = {}): Store<StoryRecord, EpicRecord, Command> {
  const git = opts.git ?? REAL_GIT;
  const file = storePath(root, git.run);
  const running = opts.running ?? ((at: string) => isRunning(at).running);
  try {
    return retryLocked(openStore(file, backlogRules, opts), opts);
  } catch (e) {
    if (e instanceof StoreMissingError) throw missing(root, file, git, opts.cloud ?? !!process.env["CLAUDE_CODE_REMOTE"], e);
    // The runner's lock is in the main checkout, the folder that holds the shared git folder, whichever worktree asks.
    if (e instanceof StoreVersionError && opts.readOnly && e.stored < e.expected) {
      try {
        return openUpgradedCopy(file, backlogRules, opts);
        // fallback: a copy no step upgrades falls through to the version error thrown below
      } catch (copyError) {
        // No step upgrades it: refused as a writer's open is. Any other failure is its own.
        if (!(copyError instanceof StoreUpgradeStepError)) throw copyError;
      }
    }
    if (e instanceof StoreVersionError) throw otherVersion(dirname(dirname(dirname(file))), e, running);
    throw e;
  }
}
