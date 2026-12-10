/**
 * The run store: the one place a story's run is read and written (`run-queue-life.ts`). `get` loads a run, and
 * `update` hands the current run to a change and checks the run it returns before it writes anything: the schema,
 * then `backlogProblems` across the open stories. A refused change throws a `RunError` naming the file and the issue
 * paths, and leaves both files as they were.
 *
 * The other door to the same state is a command sent to the backlog's store (`sendCommand`, `sendWithLog`), which a
 * refusal leaves unchanged the same way; `pathsLeft` finds what a command moved, for the caller's commit.
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import { loadBacklog, setStoryStatus, writeStoryState } from "./backlog.ts";
import type { Command } from "./backlog-commands.ts";
import { parseStoryFile } from "./backlog-files.ts";
import type { StoryRecord, Who } from "./backlog-record.ts";
import { storeFor } from "./backlog-store-for.ts";
import type { MainCheckout } from "./checkouts.ts";
import { DONE_STORIES_DIR, storyFile, storyStateFile } from "./plan-paths.ts";
import { backlogProblems, parseRun, RunError, saveParts, type StoryRun } from "./run-queue-life.ts";
import { loadRun } from "./run-queue-load.ts";

export class RunStore {
  constructor(readonly root: MainCheckout) {}

  /** Story `id`'s run as its two files hold it; throws a `RunError` when they do not parse. */
  get(id: string): StoryRun {
    const r = loadRun(this.root, id);
    if (!r.ok) throw new RunError(r.problem);
    return r.run;
  }

  /**
   * Story `id`'s run changed by `change`, checked and written: the status to the story file when it changed (which
   * moves both files when it crosses `done`), the rest to the state file. Refuses a run the schema refuses, and one
   * that adds a problem across the open stories (a problem already there is not this change's). Returns the run
   * written, and the paths the files left, for the caller's commit.
   */
  update(id: string, change: (run: StoryRun) => StoryRun): { run: StoryRun; left: string[] } {
    const current = this.get(id);
    const proposed = change(current);
    if (proposed.id !== id) throw new RunError({ file: relative(this.root, storyFile(this.root, id)), issues: [`id: a change to ${id} returned the run of ${proposed.id}`] });
    const parsed = parseRun(this.root, id, proposed);
    if (!parsed.ok) throw new RunError(parsed.problem);
    const next = parsed.run;
    const others = this.openRuns().filter((r) => r.id !== id);
    const before = new Set(backlogProblems([...others, current]));
    const added = backlogProblems([...others, next]).filter((p) => !before.has(p));
    if (added.length) throw new RunError({ file: relative(this.root, storyStateFile(this.root, id)), issues: added });
    const { status, state } = saveParts(next);
    const left = status === current.life.status ? [] : setStoryStatus(this.root, id, status);
    if (Object.keys(state).length || existsSync(storyStateFile(this.root, id))) writeStoryState(this.root, id, state);
    return { run: next, left };
  }

  /** Every open story's run that loads; one that does not is its own `get`'s to report. */
  private openRuns(): StoryRun[] {
    return loadBacklog(this.root)
      .stories.filter((s) => s.status !== "done")
      .flatMap((s) => {
        const r = loadRun(this.root, s.id);
        return r.ok ? [r.run] : [];
      });
  }
}

/**
 * Sends `command` to the backlog's store of the checkout at `root` as `by`. Returns the record, after it, of the story
 * the command names by `id`; null for a command about a `subject` (a priority set, a record removed). A refusal
 * changes nothing and throws a `RunError` naming the story's file, or the epic's, and the refusal.
 */
export function sendCommand(root: string, command: Command, by: Who): StoryRecord | null {
  const store = storeFor(root);
  const result = store.apply(command, by);
  if (result.ok) return "id" in command ? store.story(command.id) : null;
  const subject = "id" in command ? { kind: "story", id: command.id } : command.subject;
  throw new RunError({ file: subject.kind === "story" ? relative(root, storyFile(root, subject.id)) : subject.id, issues: [result.refusal] });
}

/** A cloud run's log lines not yet written: the story they are logged to (null while none is), the lines, and the most the story keeps. */
export type WaitingLog = { story: string | null; lines: string[]; max: number };

/**
 * `sendCommand`, after the lines of `log` as a *cloud-log-added* command of their own when `command` names the story
 * they are logged to. The lines sent are taken out of `log.lines`; they stay there when their command is refused.
 */
export function sendWithLog(root: string, command: Command, by: Who, log: WaitingLog): StoryRecord | null {
  if (log.lines.length && log.story !== null && "id" in command && command.id === log.story) {
    sendCommand(root, { kind: "cloud-log-added", id: log.story, lines: [...log.lines], max: log.max }, by);
    log.lines.length = 0;
  }
  return sendCommand(root, command, by);
}

/**
 * Runs `act`, and returns the paths, relative to `root`, where story `id`'s file and its state file were before it and
 * are not after it: what a change of status that crosses `done` moved them from, for the caller's commit.
 */
export function pathsLeft(root: string, id: string, act: () => void): string[] {
  const at = (): string[] => [storyFile(root, id), storyStateFile(root, id)];
  const before = at().filter((file) => existsSync(file));
  act();
  const after = at();
  return before.filter((file) => !after.includes(file)).map((file) => relative(root, file));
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
export function runOf(root: string, id: string): StoryRun {
  const path = storyFile(root, id);
  try {
    const { done: _done, ...front } = parseStoryFile(id, readFileSync(path, "utf8"), dirname(path) === join(root, DONE_STORIES_DIR)).file;
    const record = storeFor(root).story(id);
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
