// The runner's real `Deps` (scripts/run-queue.ts): the processes, files and git commands the loop drives, wired to
// the main checkout `root` and its run worktrees. `main()` builds them here, and the cloud's (run-story-deps.ts)
// starts from them.
import { existsSync, readFileSync } from "node:fs";

import type { Deps } from "../run-queue.ts";
import { runCheckout, type MainCheckout } from "./checkouts.ts";
import { logStamp } from "./run-queue-args.ts";
import { realNpmCi } from "./node-modules-sync.ts";
import { planIssues } from "./plan-check.ts";
import { planFile } from "./plan-paths.ts";
import { capture, git, gitRaw, makeWorktree, npmRun, pause, readCosts, readUsage, runAgent, runLogged, runPhase, subagentSpans, worktreePath } from "./run-queue-procs.ts";
import { runnerCode } from "./run-queue-reload.ts";
import type { EndStep } from "./runner-lock.ts";
import { settingsPath, writeAtomic } from "./run-queue-settings.ts";

/** What `main()` holds that the wiring needs: the lock's writers, the signal flag, and this machine's unit cap. */
export type QueueDepsOptions = {
  /** Told the story's id each time this run merges a plan (the lock's `merged`). */
  merged(id: string): void;
  /** Told the stories under way (the lock's `stories`). */
  stories(ids: string[]): void;
  /** Told the end-of-story step a story is in (the lock's `step` lines). */
  step(id: string, step: EndStep | null): void;
  /** Told the runner files a merge changed with no reload (the lock's `stale` line). */
  staleCode(id: string, files: string[]): void;
  /** Told the `stopAfter` story once it is seen under way (the lock's `stop-after` line). */
  stopAfter(id: string | null): void;
  /** True once a signal asked for a graceful stop. */
  stopRequested(): boolean;
  unitCap: number;
};

/** The real `Deps` for the main checkout `root`. */
export function queueDeps(root: MainCheckout, opts: QueueDepsOptions): Deps {
  const settingsFile = settingsPath(root);
  return {
    root,
    unitCap: opts.unitCap,
    planCheck: (cwd, id) => {
      const file = planFile(cwd, id);
      return file === null ? { issues: [], notes: [] } : planIssues(cwd, file);
    },
    now: () => new Date(),
    log: (line) => console.log(`${logStamp()} ${line}`),
    usage: readUsage,
    costs: readCosts,
    worktree: (id) => runCheckout(worktreePath(id, root)),
    makeWorktree: (id) => makeWorktree(id, root),
    agent: runAgent,
    subagents: subagentSpans,
    phase: (cwd, id, phase, rest, model, fableOverride) => runPhase(cwd, id, phase, rest, model, fableOverride),
    git,
    gitRaw,
    npm: npmRun,
    npmCi: realNpmCi,
    runLogged,
    capture,
    pause,
    stopRequested: opts.stopRequested,
    limits: () => (existsSync(settingsFile) ? readFileSync(settingsFile, "utf8") : null),
    writeLimits: (text) => writeAtomic(settingsFile, text),
    merged: opts.merged,
    stories: opts.stories,
    step: opts.step,
    staleCode: opts.staleCode,
    stopAfter: opts.stopAfter,
    runnerCode: () => runnerCode(root),
  };
}
