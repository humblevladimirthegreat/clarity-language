/**
 * The child entry of `npm run forms -- --drill --jobs N` (scripts/forms.ts). The parent forks this file once per job;
 * each child builds the drill's context itself and drills the sets the parent sends it one at a time, until the
 * parent ends it. A set's drill reads nothing another set's writes but the default values, which are the same
 * whoever computes them, so a set's result does not depend on the child that drills it.
 */
import { fork, type ChildProcess } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

import { formsCorpus } from "../../src/forms/corpus.js";
import { drillContext, drillSet } from "../../src/forms/drill.js";
import { keepSolved } from "../../src/interpret/solve-clingo.js";
import { childExecArgv } from "./shares.js";
import { drillOne, type SetOutcome, type SetWorker } from "./forms-drill-run.js";

/**
 * How many solved programs a drill's process keeps: sets that trade the same spellings ask the solver the same programs,
 * thousands of calls apart.
 */
export const DRILL_SOLVED_KEPT = 8192;

/** One set to drill; `all` as `drillSet` takes it. */
type DrillJob = { set: string; all: boolean | undefined };

/** Sends one set and waits for its outcome; rejects when the child dies first. */
function ask(child: ChildProcess, job: DrillJob): Promise<SetOutcome> {
  return new Promise((resolve, reject) => {
    const died = (how: string): Error => new Error(`forms drill: a child ${how} before it answered for ${job.set}`);
    if (!child.connected) return reject(died("was gone"));
    const onMessage = (outcome: SetOutcome): void => {
      child.off("exit", onExit);
      resolve(outcome);
    };
    const onExit = (code: number | null, signal: string | null): void => {
      child.off("message", onMessage);
      reject(died(`exited (${code ?? signal})`));
    };
    child.once("message", onMessage);
    child.once("exit", onExit);
    child.send(job);
  });
}

/** A fork of this file. */
const forkShard = (): ChildProcess => fork(fileURLToPath(import.meta.url), [], { execArgv: childExecArgv(), serialization: "advanced" });

/** Starts `jobs` children by `start`, forks of this file, each a worker of `drillSetsOn`; `close` ends them. A test passes its own children. */
export function startDrillShards(jobs: number, all: boolean | undefined, start: () => ChildProcess = forkShard): { workers: SetWorker[]; close(): void } {
  const children = Array.from({ length: jobs }, start);
  return {
    workers: children.map((child) => ({ drill: (set) => ask(child, { set, all }) })),
    close: () => {
      // Ended, not disconnected: after one child fails, a busy one would work on with nobody to answer.
      for (const child of children) child.kill();
    },
  };
}

if (process.send && import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  keepSolved(DRILL_SOLVED_KEPT);
  const ctx = drillContext(formsCorpus());
  process.on("message", (job: DrillJob) => {
    void drillOne(job.set, ctx, job.all, drillSet).then((outcome) => process.send!(outcome));
  });
}
