/**
 * The backlog's move out of its files. `migrateDryRun` reads today's files and history (`readLegacy`,
 * `backlog-legacy.ts`), makes the record each story and each epic with a priority would have, has the store's rules
 * parse each one, and fills a store in memory with them. It returns that store, a short report and an exit code. It
 * writes no database and changes no file. `migrateWrite` makes the clone's database from that store, takes the moved
 * values out of the files in one commit, and undoes both when the backlog then reads differently; on a clone that has
 * a database it upgrades an older one. The CLI is `npm run backlog -- migrate [--write]` (`scripts/backlog.ts`).
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import { type CheckoutSteps, upgradeCheckout } from "./backlog-checkout-steps.ts";
import { type Command, backlogRules } from "./backlog-commands.ts";
import { moveEpics } from "./backlog-epic-move.ts";
import { LEGACY_KEYS, loadFiles, MIGRATION_SUBJECT } from "./backlog-files.ts";
import { type Legacy, type LegacyBy, type LegacyPriority, type LegacySubject, readLegacy } from "./backlog-legacy.ts";
import type { EpicRecord, Priority, StoryRecord } from "./backlog-record.ts";
import { createStore, type Store, type StoreDump, memoryStore, STORE_VERSION, storePath, storeVersion, type UpgradeSteps, upgradeStore } from "./backlog-store.ts";
import { retryLocked } from "./backlog-store-clone.ts";
import { forgetStore, provideStore } from "./backlog-store-for.ts";
import { clip } from "./build-output.ts";
import { type Checkout, mainCheckout } from "./checkouts.ts";
import { commitFiles } from "./main-commit.ts";
import { EPICS_DIR, OLD_EPIC_DIRS, STORY_DIRS, storyFile, storyStateFile } from "./plan-paths.ts";
import { git as realGit, type GitRun } from "./git-run.ts";
import { isRunning } from "./runner-lock.ts";

/**
 * The clock the migration reads once: a priority git has no commit for is dated by it. `read` reads today's files in
 * place of `readLegacy`, for a test that needs a value no file gives. `git` runs every git command the migration runs
 * itself and `readLegacy`'s, the real `git` by default.
 */
export type MigrateOptions = { now?: () => Date; read?: (root: Checkout) => Legacy; git?: GitRun };

/** What a dry run gives: the store in memory (the caller closes it), the report's lines, and the exit code. */
export type Migration = {
  store: Store<StoryRecord, EpicRecord, Command>;
  lines: string[];
  /** The report's lines that name a value not carried over, as they stand in `lines`: what the CLI prints on stderr. */
  errors: string[];
  /** 1 when a value could not be carried over, else 0. */
  code: number;
};

const posix = (path: string): string => path.replace(/\\/g, "/");

/** The statuses in a story's order through its life, then how a story with no run that parsed is counted. */
const STATUS_ORDER = ["todo", "planned", "running", "finishing", "done", "not read"];
const BY_ORDER: readonly LegacyBy[] = ["user", "ui", "agent", "runner-carryover", "auditor"];

/** `counts` as `name N, name N`, the names of `order` first and in that order, any other after them by name; a zero count is left out. */
function tally(counts: ReadonlyMap<string, number>, order: readonly string[]): string {
  const names = [...order.filter((name) => counts.has(name)), ...[...counts.keys()].filter((name) => !order.includes(name)).sort()];
  return names.map((name) => `${name} ${counts.get(name)}`).join(", ");
}

function count(counts: Map<string, number>, name: string): void {
  counts.set(name, (counts.get(name) ?? 0) + 1);
}

/** ` (text)` to follow a count, or nothing when there is no text. */
const paren = (text: string): string => (text ? ` (${text})` : "");

/** A dry run with what `migrateWrite` reads of it: the files as read, each value not carried over, and the report without its last two lines. */
type Survey = Migration & { legacy: Legacy; lost: string[]; report: string[] };

/** The dry run of the migration on the checkout at `root` ({@link survey}). */
export function migrateDryRun(root: Checkout, opts: MigrateOptions = {}): Migration {
  const { store, lines, errors, code } = survey(root, opts);
  return { store, lines, errors, code };
}

/**
 * The dry run of the migration on the checkout at `root`. Every story gets a record: the life its story file and
 * state file gave, its priority with who set it and when, its `skipRetro` and its first commit's time. An epic gets
 * one only when it has a priority. A priority no commit dates gets the clock's time and is still reported as undated.
 * A story whose run did not parse, a record the rules refuse and a story file that did not parse get no record, and a
 * file found in a second folder is not read: each is a line `file: issue` of the report and makes the code 1. Throws
 * only when a git command fails (`readLegacy`).
 */
function survey(root: Checkout, opts: MigrateOptions): Survey {
  const now = (opts.now ?? (() => new Date()))().toISOString();
  const legacy = opts.read ? opts.read(root) : readLegacy(root, opts.git ?? realGit);
  const dump: StoreDump = { version: STORE_VERSION, stories: {}, epics: {}, events: [] };
  const lost: string[] = [];
  const priority = (p: LegacyPriority | null): Priority | null => (p === null ? null : { value: p.value, by: p.by, at: p.at ?? now });
  /** The rules' refusal without the subject it starts with, since the line names the file. */
  const refusal = (e: unknown, subject: string): string => {
    const message = e instanceof Error ? e.message : String(e);
    return message.startsWith(`${subject}: `) ? message.slice(subject.length + 2) : message;
  };

  const statuses = new Map<string, number>();
  const folders = new Map<string, number>();
  const storyBy = new Map<string, number>();
  let stateFiles = 0;
  let skipRetro = 0;
  let unprioritized = 0;
  const created = { filled: 0, missing: 0 };
  for (const story of legacy.stories) {
    count(statuses, story.run.ok ? story.run.run.life.status : "not read");
    count(folders, story.folder);
    if (existsSync(storyStateFile(root, story.id))) stateFiles++;
    if (story.priority) count(storyBy, story.priority.by);
    else unprioritized++;
    if (story.skipRetro) skipRetro++;
    created[story.created === null ? "missing" : "filled"]++;
    if (!story.run.ok) {
      lost.push(`${posix(story.run.problem.file)}: ${story.run.problem.issues.join("; ")}`);
      continue;
    }
    const record = { life: story.run.run.life, priority: priority(story.priority), skipRetro: story.skipRetro, created: story.created, staged: {} };
    try {
      dump.stories[story.id] = backlogRules.story(story.id, record);
      // fallback: a legacy story the schema refuses is reported as lost, naming its file
    } catch (e) {
      lost.push(`${story.folder}/${story.id}.md: ${refusal(e, `story ${story.id}`)}`);
    }
  }

  const epicBy = new Map<string, number>();
  const epicCreated = { filled: 0, missing: 0 };
  let bare = 0;
  for (const epic of legacy.epics) {
    if (epic.priority === null) {
      bare++;
      continue;
    }
    count(epicBy, epic.priority.by);
    epicCreated[epic.created === null ? "missing" : "filled"]++;
    try {
      dump.epics[epic.file] = backlogRules.epic(epic.file, { priority: priority(epic.priority), created: epic.created });
      // fallback: a legacy epic the schema refuses is reported as lost, naming its file
    } catch (e) {
      lost.push(`${epic.folder}/${epic.file}: ${refusal(e, `epic ${epic.file}`)}`);
    }
  }

  // A story file that did not parse is in no list but the ids; the backlog's problems hold why, as "story `id`: why".
  const problems = [...legacy.problems];
  for (const id of legacy.unparsed) {
    const prefix = `story \`${id}\`: `;
    const at = problems.findIndex((p) => p.startsWith(prefix));
    const why = at < 0 ? "the story file did not parse" : problems.splice(at, 1)[0]!.slice(prefix.length);
    lost.push(`${posix(relative(root, storyFile(root, id)))}: ${why}`);
  }

  // A second file of a story or an epic was not read, so whatever it holds is in no record.
  for (const twin of legacy.twins) lost.push(`${twin.file}: not read, so its values are dropped: the ${twin.kind} was read from ${twin.kept}`);

  const store = memoryStore(backlogRules, dump, { now: () => new Date(now) });
  const subjects = (list: readonly LegacySubject[]): string[] => list.map((s) => `${s.kind} ${s.id}`);
  const errors = lost.map((line) => `  ${clip(line)}`);
  const storyPriorities = legacy.stories.length - unprioritized;
  const withPriority = legacy.epics.length - bare;
  const { cloud, branches } = legacy.blocking;
  const report = [
    `stories: ${legacy.stories.length}${paren(tally(statuses, STATUS_ORDER))}`,
    ...[...folders.keys()].sort().map((folder) => `stories in ${folder}/: ${folders.get(folder)}`),
    `state files read: ${stateFiles}`,
    `story priorities: ${storyPriorities}${paren(tally(storyBy, BY_ORDER))}; stories with none: ${unprioritized}`,
    `epic priorities: ${withPriority}${paren(tally(epicBy, BY_ORDER))}`,
    `undated priorities, given the time of this run: ${legacy.undated.length}${paren(subjects(legacy.undated).join(", "))}`,
    `stories with skipRetro: ${skipRetro}`,
    `epics: ${legacy.epics.length} (with a priority ${withPriority}; without ${bare}, which get no record)`,
    `created, stories: filled ${created.filled}, missing ${created.missing}`,
    `created, epics with a priority: filled ${epicCreated.filled}, missing ${epicCreated.missing}`,
    `records: ${Object.keys(dump.stories).length} stories, ${Object.keys(dump.epics).length} epics`,
    `could not carry over: ${lost.length}`,
    ...errors,
    `backlog problems, not counted above: ${problems.length}`,
    ...problems.map((line) => `  ${clip(line)}`),
  ];
  const lines = [
    ...report,
    `migrate --write would refuse on: ${cloud.length} cloud record(s)${paren(cloud.join(", "))}, ${branches.length} origin/run/* branch(es)${paren(branches.join(", "))}`,
    "dry run: no database was written and no file changed",
  ];
  return { store, lines, errors, code: lost.length ? 1 : 0, legacy, lost, report };
}

// ---------------------------------------------------------------------------
// The move itself

/**
 * What the backlog's views print for the checkout at `root`, by the command that prints each, with `at` as the clock.
 * They read the backlog through the store provided for `root`.
 */
export type MigrateViews = (root: Checkout, at: Date) => Record<string, string[]>;

/** What `migrateWrite` takes besides the dry run's clock. */
export type MigrateWriteOptions = MigrateOptions & {
  /** The views that must read the same before and after: `next --explain`, `next --count 10`, `refine` and the runner's `--status`. */
  views: MigrateViews;
  /** Whether a runner other than this process is alive in the main checkout `main`; by default the runner's lock says. */
  runnerAlive?: (main: string) => boolean;
  /** For a test of the upgrade of a database that exists: the steps to run and the version this code speaks. */
  steps?: UpgradeSteps;
  version?: number;
  /** For a test of that upgrade: the checkout steps to run in place of the code's (`CHECKOUT_STEPS`). */
  checkoutSteps?: CheckoutSteps;
};

/**
 * What `migrateWrite` did, its lines, and its exit code. `migrated`: the backlog is in a new database and out of the
 * files. `empty`: a new database with no record, for files that held nothing to move. `upgraded`: a database of an
 * older version is at the code's. `current`: the database is at the code's version and nothing changed. These four
 * exit 0. `refused`: nothing was changed. `failed`: a step failed or a view read differently, and the database and the
 * files were put back. These two exit 1.
 */
export type MigrateOutcome = { did: "migrated" | "empty" | "upgraded" | "current" | "refused" | "failed"; lines: string[]; code: number };

const MAIN_BRANCH = "main";
const COMMIT_MESSAGE = MIGRATION_SUBJECT;
/** Every tracked state file of the backlog, as a git pathspec. */
const STATE_FILES = ":(glob)docs/backlog/**/*.state.json";

/** A top-level line of a pretty-printed frontmatter block that holds one of the moved keys, with its line end. */
const OLD_KEY_LINE = new RegExp(`^[ \\t]*"(?:${LEGACY_KEYS.join("|")})"[ \\t]*:[ \\t]*(?:"(?:[^"\\\\\\r\\n]|\\\\.)*"|[^\\s,"{}\\[\\]]+)[ \\t]*,?[ \\t]*\\r?\\n`, "gm");
const PRIORITY_LINE = /^\*\*Priority:\*\*.*(?:\r?\n|$)/gm;

/**
 * A story file's text without the moved keys. Each key's line is cut from the frontmatter and nothing else changes,
 * but the comma a cut last key leaves behind. A frontmatter block not written one key to a line is written again as
 * `JSON.stringify(front, null, 2)` without the keys; the body is never touched.
 */
function stripStory(text: string): string {
  const open = /^---\r?\n/.exec(text);
  const shut = open ? /\r?\n---(?:\r?\n|$)/.exec(text.slice(open[0].length)) : null;
  if (!open || !shut) throw new Error("the file has no frontmatter block");
  const from = open[0].length;
  const to = from + shut.index;
  const block = text.slice(from, to);
  const front = JSON.parse(block) as Record<string, unknown>;
  const rest = JSON.stringify(Object.fromEntries(Object.entries(front).filter(([key]) => !(LEGACY_KEYS as readonly string[]).includes(key))), null, 2);
  const cut = block.replace(OLD_KEY_LINE, "").replace(/,(\s*\})\s*$/, "$1");
  let same = false;
  try {
    same = JSON.stringify(JSON.parse(cut), null, 2) === rest;
  } catch (e) {
    // Not JSON once cut: the block is written again below.
    if (!(e instanceof SyntaxError)) throw e;
  }
  return text.slice(0, from) + (same ? cut : rest) + text.slice(to);
}

/** The files `migrateWrite` changes, repo-relative: each story file and epic file with an old-format value, and each state file. */
function oldPaths(root: Checkout, git: GitRun): { stories: string[]; epics: string[]; states: string[] } {
  const legacy = loadFiles(root, new Date()).legacy;
  const within = (dirs: readonly string[]): string[] => legacy.filter((path) => dirs.some((dir) => path.startsWith(`${dir}/`)));
  const states = new Set<string>();
  for (const dir of STORY_DIRS) {
    const folder = join(root, dir);
    for (const name of existsSync(folder) ? readdirSync(folder) : []) if (name.endsWith(".state.json")) states.add(`${dir}/${name}`);
  }
  const tracked = git(root, "ls-files", "-z", "--", STATE_FILES);
  if (!tracked.ok) throw new Error(`git ls-files failed in ${root} (${tracked.reason}): ${tracked.out}`);
  for (const path of tracked.out.split("\0")) if (path.trim()) states.add(path.trim());
  return { stories: within(STORY_DIRS), epics: oldEpicPaths(root), states: [...states].sort() };
}

/**
 * Each epic file with a **Priority:** line, repo-relative and sorted by name. A checkout from before the store's
 * upgrade to version 5 keeps its epics in the old folders, which `loadFiles` no longer reads, so they are listed here:
 * for each name, the file in the first folder that has it, the one folder first.
 */
function oldEpicPaths(root: string): string[] {
  const first = new Map<string, string>();
  for (const dir of [EPICS_DIR, ...OLD_EPIC_DIRS]) {
    const folder = join(root, dir);
    for (const name of existsSync(folder) ? readdirSync(folder) : []) if (name.endsWith(".md") && !first.has(name)) first.set(name, `${dir}/${name}`);
  }
  return [...first.keys()]
    .sort()
    .map((name) => first.get(name)!)
    .filter((rel) => /^\*\*Priority:\*\*/m.test(readFileSync(join(root, rel), "utf8")));
}

/** The first place two readings of the views differ, as one line, or null when they are the same. */
function difference(before: Record<string, string[]>, after: Record<string, string[]>): string | null {
  for (const name of new Set([...Object.keys(before), ...Object.keys(after)])) {
    const was = before[name] ?? [];
    const is = after[name] ?? [];
    for (let i = 0; i < Math.max(was.length, is.length); i++) {
      if (was[i] === is[i]) continue;
      const show = (line: string | undefined): string => (line === undefined ? "no line" : `\`${clip(line)}\``);
      return `\`${name}\` reads differently after the migration, at line ${i + 1}: before ${show(was[i])}, after ${show(is[i])}`;
    }
  }
  return null;
}

/** Whether the runner's lock in `main` is held by a live process other than this one. */
function otherRunner(main: string): boolean {
  const lock = isRunning(main);
  return lock.running && lock.pid !== process.pid;
}

/** `migrateWrite` on a clone that has a database at `file`: nothing at the code's version, an upgrade below it. */
function upgradeExisting(file: string, main: string, opts: MigrateWriteOptions): MigrateOutcome {
  const git = opts.git ?? realGit;
  const expected = opts.version ?? STORE_VERSION;
  const stored = storeVersion(file);
  if (stored === expected) return { did: "current", lines: [`the backlog store at ${file} is at version ${stored}, as this code is: nothing to do`], code: 0 };
  const versions = `the backlog store is at version ${stored} and this code is at version ${expected}`;
  if (stored > expected) return { did: "refused", lines: [`${versions}: this checkout is behind the store, rebase it onto main`], code: 1 };
  if ((opts.runnerAlive ?? otherRunner)(main)) return { did: "refused", lines: [`${versions}: a runner is alive, and it upgrades the store at its next reload`], code: 1 };
  try {
    const moved = upgradeCheckout({ root: mainCheckout(main), git }, stored, expected, opts.checkoutSteps);
    const { from, to } = upgradeStore(file, { ...(opts.steps ? { steps: opts.steps } : {}), ...(opts.version === undefined ? {} : { version: opts.version }) });
    return { did: "upgraded", lines: [...moved, `upgraded the backlog store at ${file} from version ${from} to ${to}`], code: 0 };
    // fallback: a failed upgrade is reported with its error and exits 1, the store left as it was
  } catch (e) {
    return { did: "failed", lines: [`the upgrade of the backlog store at ${file} failed, and the store is as it was: ${(e as Error).message}`], code: 1 };
  }
}

/**
 * `npm run backlog -- migrate --write` on the checkout at `root`.
 *
 * On a clone with a database, a database at the code's version is left alone, and an older one is upgraded when no
 * other runner is alive: its checkout steps (`backlog-checkout-steps.ts`) first, which may commit files on `main` in
 * the main checkout, then the store's own.
 *
 * On a clone with none it runs the dry run and refuses, changing nothing, when a value could not be carried over,
 * when a cloud record or an `origin/run/*` branch exists, when another runner is alive, or when `root` is not on
 * `main`. Once nothing refuses, it moves every epic out of the old folders into the one folder (`moveEpics`), in a
 * commit of its own on `main`, as an upgrade's checkout steps do before the store's own, and a move that refuses
 * refuses the whole. Files that hold nothing to move then get an empty database. Else it reads the views over the dry run's store,
 * makes the database from that store, cuts `status`, `priority` and `skipRetro` from every story file and the
 * **Priority:** line from every epic, deletes every state file, commits exactly those paths in one commit, and reads
 * the views again over the database. When they differ, or a step fails, the database is deleted, the commit taken
 * back and every file put back as it was, and the lines say what went wrong; the epics' move stays.
 *
 * A database it made is left open and provided for `root` (`storeFor`). Throws only as git does outside a checkout.
 */
export function migrateWrite(root: Checkout, opts: MigrateWriteOptions): MigrateOutcome {
  const git = opts.git ?? realGit;
  const file = storePath(root, git);
  // The runner's lock is in the main checkout, the folder that holds the shared git folder, whichever worktree asks.
  const main = dirname(dirname(dirname(file)));
  if (existsSync(file)) return upgradeExisting(file, main, opts);

  const dry = survey(root, opts);
  try {
    const refused = (why: string[]): MigrateOutcome => ({ did: "refused", lines: [...why, "migrate --write refused: no database was written and no file changed"], code: 1 });
    if (dry.lost.length) return refused([`could not carry over: ${dry.lost.length}`, ...dry.lost.map((line) => `  ${clip(line)}`)]);
    /** The epics out of the old folders, in a commit of their own (`moveEpics`): its line, or the refusal it gives. */
    const moveFirst = (): string[] | MigrateOutcome => {
      try {
        const { moved, commit } = moveEpics(git, mainCheckout(root));
        return commit === null ? [] : [`moved ${moved.length} epic(s) into the one epic folder in commit ${commit.slice(0, 12)}`];
        // fallback: user input that is reported: a move refused (a path with a change, an epic in two folders) is printed and exits 1
      } catch (e) {
        return refused([`the epics' move refused: ${(e as Error).message}`]);
      }
    };
    const withMove = (lines: string[], out: MigrateOutcome): MigrateOutcome => ({ ...out, lines: [...lines, ...out.lines] });
    let paths = oldPaths(root, git);
    if (!paths.stories.length && !paths.epics.length && !paths.states.length) {
      const moved = moveFirst();
      if (!Array.isArray(moved)) return moved;
      const empty = retryLocked(createStore(file, backlogRules, { version: STORE_VERSION, stories: {}, epics: {}, events: [] }));
      provideStore(root, empty);
      return withMove(moved, { did: "empty", lines: [`the backlog's files hold no status, priority or state file to move: made an empty store at ${file}`], code: 0 });
    }
    const { cloud, branches } = dry.legacy.blocking;
    const why: string[] = [];
    if (cloud.length) why.push(`a story in the cloud would bring its old-format state back when it lands: ${cloud.join(", ")}`);
    if (branches.length) why.push(`a run branch on origin would bring its old-format state back when it lands: ${branches.join(", ")}`);
    if ((opts.runnerAlive ?? otherRunner)(main)) why.push(`a runner is alive in ${main}`);
    const branch = git(root, "symbolic-ref", "--short", "-q", "HEAD");
    if (!branch.ok || branch.out !== MAIN_BRANCH) why.push(`the checkout at ${root} is ${branch.ok ? `on \`${branch.out}\`` : "on no branch"}, and the files are committed on \`${MAIN_BRANCH}\``);
    if (why.length) return refused(why);
    const moved = moveFirst();
    if (!Array.isArray(moved)) return moved;
    // The epics the move took out of the old folders are cut in the one folder.
    paths = oldPaths(root, git);
    return withMove(moved, move(root, file, dry, paths, opts));
  } finally {
    dry.store.close();
  }
}

/** The move of `migrateWrite`, once nothing refuses it: the database, the one commit, and the comparison, undone as one on any failure. */
function move(root: Checkout, file: string, dry: Survey, paths: { stories: string[]; epics: string[]; states: string[] }, opts: MigrateWriteOptions): MigrateOutcome {
  const git = opts.git ?? realGit;
  const at = (opts.now ?? (() => new Date()))();
  const touched = [...paths.stories, ...paths.epics, ...paths.states];
  const saved = new Map(touched.map((path) => [path, existsSync(join(root, path)) ? readFileSync(join(root, path)) : null]));
  const head = git(root, "rev-parse", "--verify", "-q", "HEAD");
  let made: Store<StoryRecord, EpicRecord, Command> | null = null;

  /** Deletes the database and puts the commit, the index and the files back; a line for each git step that failed. */
  const undo = (): string[] => {
    const failed: string[] = [];
    forgetStore(root);
    made?.close();
    for (const suffix of ["", "-wal", "-shm"]) rmSync(file + suffix, { force: true });
    if (head.ok) {
      const now = git(root, "rev-parse", "--verify", "-q", "HEAD");
      if (now.ok && now.out !== head.out) {
        const back = git(root, "reset", "-q", "--soft", head.out);
        if (!back.ok) failed.push(`taking the commit back failed: ${back.out}`);
      }
      const index = git(root, "reset", "-q", head.out, "--", ...touched);
      if (!index.ok) failed.push(`putting the index back failed: ${index.out}`);
    }
    for (const [path, bytes] of saved) {
      const target = join(root, path);
      if (bytes === null) rmSync(target, { force: true });
      else {
        mkdirSync(dirname(target), { recursive: true });
        writeFileSync(target, bytes);
      }
    }
    return failed;
  };
  const failure = (what: string): MigrateOutcome => {
    const failed = undo();
    return { did: "failed", lines: [what, ...failed, "migrate --write failed: the database was deleted and every file put back as it was"], code: 1 };
  };

  let step = "reading the views before the move";
  try {
    provideStore(root, dry.store);
    const before = opts.views(root, at);
    step = "making the database";
    made = retryLocked(createStore(file, backlogRules, dry.store.dump()));
    step = "cutting the moved values from the files";
    const writes = [
      ...paths.stories.map((path) => ({ path, text: stripStory(readFileSync(join(root, path), "utf8")) })),
      ...paths.epics.map((path) => ({ path, text: readFileSync(join(root, path), "utf8").replace(PRIORITY_LINE, "") })),
    ];
    // A state file git never held is only deleted on disk: git refuses to stage a path it neither has nor sees.
    const held = paths.states.length ? git(root, "ls-files", "-z", "--", ...paths.states) : ({ ok: true, out: "" } as const);
    if (!held.ok) throw new Error(`git ls-files failed (${held.reason}): ${held.out}`);
    const tracked = new Set(held.out.split("\0").map((p) => p.trim()).filter((p) => p !== ""));
    for (const path of paths.states) if (!tracked.has(path)) rmSync(join(root, path), { force: true });
    step = "committing the files";
    const committed = commitFiles(git, mainCheckout(root), { writes, deletes: paths.states.filter((path) => tracked.has(path)), message: COMMIT_MESSAGE });
    if (!committed.ok) throw new Error(committed.reason);
    const commit = git(root, "rev-parse", "--verify", "-q", "HEAD");
    if (!commit.ok || (head.ok && commit.out === head.out)) throw new Error("git made no commit of the files");
    step = "reading the views after the move";
    provideStore(root, made);
    const differs = difference(before, opts.views(root, at));
    if (differs !== null) return failure(differs);
    const records = made.all();
    return {
      did: "migrated",
      lines: [
        ...dry.report,
        `made the store at ${file}: ${Object.keys(records.stories).length} stories, ${Object.keys(records.epics).length} epics`,
        `cut the moved values from ${paths.stories.length} story file(s) and ${paths.epics.length} epic(s) and deleted ${paths.states.length} state file(s), in commit ${commit.out.slice(0, 12)}`,
        `${Object.keys(before).map((name) => `\`${name}\``).join(", ")} read the same before and after`,
      ],
      code: 0,
    };
    // fallback: a failed migration is undone, reported with its error, and exits 1
  } catch (e) {
    return failure(`${step} failed: ${(e as Error).message}`);
  }
}
