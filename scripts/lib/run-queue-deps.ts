// The runner's real `Deps` (scripts/run-queue.ts): the processes, files and git commands the loop drives, wired to
// the main checkout `root` and its run worktrees. `main()` builds them here, and the cloud's (run-story-deps.ts)
// starts from them.
import { existsSync, readFileSync } from "node:fs";

import type { Deps } from "../run-queue.ts";
import { runCheckout, type MainCheckout } from "./checkouts.ts";
import { logStamp } from "./run-queue-args.ts";
import { realNpmCi } from "./node-modules-sync.ts";
import { type CheckRun, runCheck } from "./project-checks.ts";
import { readProjectSettings, type RunSpec } from "./project-settings.ts";
import { capture, childEnv, endStoryPhase, makeWorktree, pause, readCosts, readUsage, runAgent, runLogged, runPhase, subagentSpans, tick, track, worktreePath } from "./run-queue-procs.ts";
import { STOP_POLL_MS } from "./run-queue-stop-now.ts";
import { storyCheckouts } from "./live-locks.ts";
import { git, gitRaw } from "./git-run.ts";
import { driverQuiet, launchesDir } from "./launch-requests.ts";
import { runnerCode } from "./run-queue-reload.ts";
import type { RunStep } from "./story-stage.ts";
import type { RunnerSettings } from "./run-queue-settings.ts";
import { sendSettings, storedSettings } from "./runner-settings-store.ts";

/** What `main()` holds that the wiring needs: the lock's writers, the signal flag, and this machine's leaf cap. */
export type QueueDepsOptions = {
  /** Told the story's id each time this run merges a plan (the lock's `merged`). */
  merged(id: string): void;
  /** Told the stories under way (the lock's `stories`). */
  stories(ids: string[]): void;
  /** Told the step a story is in, inside a phase or at its end (the lock's `step` lines). */
  step(id: string, step: RunStep | null): void;
  /** Told the runner files a merge changed with no reload (the lock's `stale` line). */
  staleCode(id: string, files: string[]): void;
  /** Told that a story's phase starts (the lock's `phase-at` lines). */
  phaseStart(id: string, keep: boolean): void;
  /** Told since when a story waits for the merge lock (the lock's `merge-wait` lines); null clears it. */
  mergeWait(id: string, since: Date | null): void;
  /** Told the `stopAfter` story once it is seen under way (the lock's `stop-after` line). */
  stopAfter(id: string | null): void;
  /** Told why a free slot starts no story (the lock's `hold` line); null clears it. Left out, nothing records it. */
  hold?(reason: string | null): void;
  /** Told why the runner idles with no story in its slots (the lock's `idle` line); null clears it. Left out, nothing records it. */
  idle?(reason: string | null): void;
  /** Told what a story waits for in its slot before an agent launch (the lock's `wait` lines); null clears it. Left out, nothing records it. */
  wait?(id: string, reason: string | null): void;
  /** True once a signal asked for a graceful stop. */
  stopRequested(): boolean;
  unitCap: number;
};

/**
 * The settings of a run that keeps its own (a landing's, a cloud run's): `settings` read as given, and every settings
 * command refused, so its merge counts off nothing the store keeps and its stops stay its own. A flagged merge's reload
 * goes to the store all the same (`reloadCheck`), since it is the runner's to act on.
 */
export function ownSettings(settings: RunnerSettings): Pick<Deps, "settings" | "setSettings"> {
  return { settings: () => settings, setSettings: () => ({ ok: false, refusal: "this run's settings are its own, and the store keeps none of them" }) };
}

/** Runs a check among the children a hard stop ends, with the environment the runner gives each of them. */
const check = (command: readonly string[], spec: RunSpec, run: CheckRun): Promise<number> => runCheck(command, spec, { ...run, env: childEnv(), track: (child) => track(child) });

/** What `checks.failures` prints: its stdout alone, since a line of a warning would count as a failure; "" when it fails. */
async function failures(command: readonly string[], spec: RunSpec, run: CheckRun & { values: { log: string } }): Promise<string> {
  const stdout = `${run.values.log}.failures`;
  const exit = await check(command, spec, { ...run, stdout });
  if (exit !== 0) console.log(`${logStamp()} run-queue: \`checks.failures\` exited ${exit}, so it lists nothing of ${run.values.log}`);
  return exit === 0 && existsSync(stdout) ? readFileSync(stdout, "utf8") : "";
}

/** The real `Deps` for the main checkout `root`. */
export function queueDeps(root: MainCheckout, opts: QueueDepsOptions): Deps {
  return {
    root,
    unitCap: opts.unitCap,
    now: () => new Date(),
    log: (line) => console.log(`${logStamp()} ${line}`),
    usage: readUsage,
    costs: readCosts,
    worktree: (id) => runCheckout(worktreePath(id, root)),
    makeWorktree: (id) => makeWorktree(id, root),
    agent: runAgent,
    subagents: subagentSpans,
    phase: (cwd, id, phase, launch) => runPhase(cwd, id, phase, launch),
    git,
    gitRaw,
    project: () => readProjectSettings(root),
    check,
    failures,
    npmCi: realNpmCi,
    runLogged,
    capture,
    pause,
    tick,
    stopRequested: opts.stopRequested,
    endPhase: (id, transport) => endStoryPhase(root, id, { transport, checkouts: storyCheckouts(root, id).map((c) => c.path) }),
    stopPoll: () => tick(STOP_POLL_MS),
    settings: () => storedSettings(root),
    setSettings: (command) => sendSettings(root, command, "runner"),
    merged: opts.merged,
    stories: opts.stories,
    step: opts.step,
    staleCode: opts.staleCode,
    phaseStart: opts.phaseStart,
    mergeWait: opts.mergeWait,
    stopAfter: opts.stopAfter,
    hold: opts.hold ?? (() => {}),
    idle: opts.idle ?? (() => {}),
    wait: opts.wait ?? (() => {}),
    runnerCode: () => runnerCode(root),
    driver: () => driverQuiet(launchesDir(root), Date.now()),
  };
}
