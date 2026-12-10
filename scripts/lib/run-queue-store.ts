/**
 * The run store: the one place a story's run is read and written (`run-queue-life.ts`). `get` loads a run, and
 * `update` hands the current run to a change and checks the run it returns before it writes anything: the schema,
 * then `backlogProblems` across the open stories. A refused change throws a `RunError` naming the file and the issue
 * paths, and leaves both files as they were.
 *
 * The other door to the same state is a command sent to the backlog's store (`sendCommand`, `sendWithLog`), which a
 * refusal leaves unchanged the same way; `pathsLeft` finds what a command moved, for the caller's commit.
 */
import { existsSync } from "node:fs";
import { relative } from "node:path";

import { loadBacklog, setStoryStatus, writeStoryState } from "./backlog.ts";
import type { Command } from "./backlog-commands.ts";
import type { StoryRecord, Who } from "./backlog-record.ts";
import { storeFor } from "./backlog-store-for.ts";
import type { MainCheckout } from "./checkouts.ts";
import { storyFile, storyStateFile } from "./plan-paths.ts";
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
