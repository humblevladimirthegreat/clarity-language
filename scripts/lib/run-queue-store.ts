/**
 * The runner's door to the backlog's store. A story's run is read with `runOf`: its story file, with its record. A
 * write is a command (`sendCommand`, `sendWithLog`), which a refusal leaves unchanged and reports as a `RunError`.
 * A cloud run's store is a file on its branch: `commitRunFiles` commits it there, with the run's log (`addLogLines`).
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import type { Readiness } from "./backlog.ts";
import type { Command } from "./backlog-commands.ts";
import { isSettingsKind } from "./runner-settings-commands.ts";
import { parseStoryFile } from "./backlog-files.ts";
import type { StoryRecord, Who } from "./backlog-record.ts";
import { storeFor } from "./backlog-store-for.ts";
import { DONE_STORIES_DIR, runLogFile, runRecordFile, storyFile, storyId } from "./plan-paths.ts";
import { RunError, type StoryRun } from "./run-queue-life.ts";
import type { GitRun } from "./git-run.ts";
import { writeAtomic } from "./write-atomic.ts";
import type { Checkout, RunCheckout } from "./checkouts.ts";

/**
 * Sends `command` to the backlog's store of the checkout at `root` as `by`. Returns the record, after it, of the story
 * the command names by `id`; null for a command about a `subject` (a priority set, a record removed). A refusal
 * changes nothing and throws a `RunError` naming the story's file, or the epic's, and the refusal.
 */
export function sendCommand(root: Checkout, command: Command, by: Who): StoryRecord | null {
  const store = storeFor(root);
  const result = store.apply(command, by);
  if (result.ok) return result.event.subject.kind === "story" && "id" in command ? store.story(result.event.subject.id) : null;
  if (isSettingsKind(command.kind)) throw new RunError({ file: "the runner's settings", issues: [result.refusal] });
  const subject = "id" in command ? { kind: "story", id: command.id } : (command as Extract<Command, { subject: unknown }>).subject;
  throw new RunError({ file: subject.kind === "story" ? relative(root, storyFile(root, subject.id)) : subject.id, issues: [result.refusal] });
}

/** `sendCommand`, as a run sends its commands: a cloud run's log lines go to a file on its branch (`addLogLines`), never into the store. */
export function sendWithLog(root: Checkout, command: Command, by: Who): StoryRecord | null {
  return sendCommand(root, command, by);
}

/** Adds `lines` to the end of the log file `file`, which then keeps its last `max` lines; makes the file, and its folder, when there is none. */
export function addLogLines(file: string, lines: readonly string[], max: number): void {
  const had = existsSync(file) ? readFileSync(file, "utf8").split("\n").filter((line) => line !== "") : [];
  writeAtomic(file, [...had, ...lines].slice(-max).map((line) => `${line}\n`).join(""));
}

/**
 * Commits a cloud run's two branch files, story `id`'s record and its log (`runRecordFile`, `runLogFile`), in the run
 * tree `cwd`: those of the two that are there are staged, and the ones that differ from the branch's last commit are
 * committed, those paths alone, so nothing else in the tree rides along. Null when it committed or neither changed;
 * else the message of the git step that failed. The stage is forced (`add -f`): the repo ignores `*.log`, and git
 * refuses a whole `add` that names an ignored path, so without it the log would keep the record from ever committing.
 */
export function commitRunFiles(git: GitRun, cwd: RunCheckout, id: string): string | null {
  const paths = [runRecordFile(cwd, id), runLogFile(cwd, id)].filter((file) => existsSync(file)).map((file) => relative(cwd, file));
  if (!paths.length) return null;
  const add = git(cwd, "add", "-f", "--", ...paths);
  if (!add.ok) return add.out.trim();
  const staged = git(cwd, "diff", "--cached", "--name-only", "-z", "HEAD", "--", ...paths);
  if (!staged.ok) return staged.out.trim();
  const changed = staged.out.split("\0").map((path) => path.trim()).filter((path) => path !== "");
  if (!changed.length) return null;
  const commit = git(cwd, "commit", "-m", `${id}: the run's record`, "--", ...changed);
  return commit.ok ? null : commit.out.trim();
}

/**
 * Readiness `r` of `story` without each `after <id> (…)` block (its `on`) whose story has its file among the done stories of
 * `root`. A cloud session's store holds its own story's record alone, so a done story it waits on reads as `todo`
 * there; its file, which the clone holds as main had it, says it is done.
 */
export function asideDoneAfter(root: string, story: { after: readonly string[] }, r: Readiness): Readiness {
  if (r.ready) return r;
  const done = story.after.filter((id) => existsSync(join(root, DONE_STORIES_DIR, `${id}.md`)));
  const blocks = r.blocks.filter((block) => block.on === undefined || !done.includes(block.on));
  return blocks.length ? { ready: false, blocks } : { ready: true };
}

/** The versions a store call's error names when the store is at another version than this code: the store's, and the code's. */
export type VersionClash = { stored: number; expected: number };

/**
 * The versions of `e` when it is the store's version error, or an error caused by one (as the error of opening a
 * clone's store is); null for any other error. Read by the error's name and its two numbers, since only the modules
 * beside the store module may import its classes.
 */
export function versionClash(e: unknown): VersionClash | null {
  for (let at: unknown = e, depth = 0; at instanceof Error && depth < 5; at = at.cause, depth++) {
    const { stored, expected } = at as { stored?: unknown; expected?: unknown };
    if (at.name === "StoreVersionError" && typeof stored === "number" && typeof expected === "number") return { stored, expected };
  }
  return null;
}

/**
 * Story `id`'s run in the checkout at `root`: its story file, with its record in the backlog's store for the
 * priority, `skipRetro` and the lifecycle (`todo` with no record). Throws a `RunError` when either does not read, and
 * the store's own error when the store is at another version than this code (`versionClash`).
 */
export function runOf(root: Checkout, id: string): StoryRun {
  const path = storyFile(root, id);
  try {
    const key = storyId(id);
    const { done: _done, ...front } = parseStoryFile(key, readFileSync(path, "utf8"), dirname(path) === join(root, DONE_STORIES_DIR)).file;
    const record = storeFor(root).story(key);
    const spec = { ...front, priority: record?.priority?.value ?? null, created: record?.created ?? null, ...(record?.skipRetro ? { skipRetro: true as const } : {}) };
    return { id, spec, life: record?.life ?? { status: "todo" } };
  } catch (e) {
    if (versionClash(e)) throw e;
    // A store that reads the story's files throws their own `RunError` wrapped: that one is thrown as it is.
    throw e instanceof Error && e.cause instanceof RunError ? e.cause : new RunError({ file: relative(root, path), issues: [e instanceof Error ? e.message : String(e)] });
  }
}

/** What the runner exits with when the store is at another version than its code. */
export const STORE_VERSION_EXIT = 2;

/**
 * The exit code `run` resolves to; or, when it throws because the store is at another version than this code
 * (`versionClash`), `STORE_VERSION_EXIT` after one line through `log` naming both versions. Nothing is recorded for
 * that end: the store takes no write from this code, so the next start's checks pick the stories under way up.
 */
export async function endOnVersionClash(run: () => Promise<number>, log: (line: string) => void): Promise<number> {
  try {
    return await run();
  } catch (e) {
    const clash = versionClash(e);
    if (!clash) throw e;
    log(`run-queue: the backlog's store is at version ${clash.stored} and this runner's code is at version ${clash.expected}: the run ends here, with no stop recorded`);
    return STORE_VERSION_EXIT;
  }
}
