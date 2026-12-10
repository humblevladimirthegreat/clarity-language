/**
 * The run store: the one place a story's run is read and written (`run-queue-life.ts`). `get` loads a run, and
 * `update` hands the current run to a change and checks the run it returns before it writes anything: the schema,
 * then `backlogProblems` across the open stories. A refused change throws a `RunError` naming the file and the issue
 * paths, and leaves both files as they were.
 */
import { existsSync } from "node:fs";
import { relative } from "node:path";

import { loadBacklog, setStoryStatus, writeStoryState } from "./backlog.ts";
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
