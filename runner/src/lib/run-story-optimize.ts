// The optimize after a cloud story's landing (runner/docs/cloud-runs.md#the-watcher-and-the-landing): a cloud
// session runs its retro, or the retro gate's skip, and no optimize, as no run does before its merge. Once the landing has
// pushed `main`, which put the retro's tips file there, the story's watcher runs the plain launcher,
// `npm run optimize -- <id>`, in the main checkout, its output in `tmp/logs/queue/optimize-<id>.log`, and records the
// step under `spent` in the story's record, as the runner records its own optimize. The launcher's lock keeps it from
// working beside any other applier (`optimizations.md#launcher`). Everything outside this file comes in through
// `LandedOptimizeDeps`, so tests run no launcher.
import { relative } from "node:path";

import { storeFor } from "./backlog-store-for.ts";
import type { Checkout } from "./checkouts.ts";
import { storyId } from "./plan-paths.ts";
import type { NewStepCost } from "./run-queue-state.ts";
import { ownScript, programOf } from "./run-queue-procs.ts";
import { optimizeLogPath } from "./runner-lock.ts";

/** What the optimize after a landing does outside its own logic. */
export type LandedOptimizeDeps = {
  /** Runs `command args` in `cwd`, its output to the file `log` (`runLogged`): the exit, or null when it did not start. */
  runLogged(cwd: string, log: string, command: string, args: string[]): Promise<number | null>;
  /**
   * Starts measuring story `id`'s optimize in `cwd`, as the runner's `QueueRun.begin` does; the function it returns
   * ends the measure and hands back the step's `spent` entry, as `QueueRun.spend` does unwritten, or null.
   */
  measure(id: string, cwd: string): () => NewStepCost | null;
};

/**
 * Why a landed story whose record holds `spent` gets no optimize, or null when it gets one: it gets one only after a
 * retro recorded with exit 0, as the runner's (`retroSucceeded`). Its last `retro` entry decides: a skip of the retro
 * gate's, an exit other than 0, or none recorded, and no `retro` entry at all.
 */
export function noOptimize(spent: readonly { step: string; skipped?: string | undefined; exit?: number | null | undefined }[]): string | null {
  const retro = spent.filter((e) => e.step === "retro").at(-1);
  if (retro === undefined) return "no retro is recorded";
  if (retro.skipped !== undefined) return `the retro gate skipped its retro (${retro.skipped})`;
  if (retro.exit === undefined) return "its retro recorded no exit";
  return retro.exit === 0 ? null : `its retro exited ${retro.exit}`;
}

/**
 * Applies landed story `id`'s retro tips with the plain launcher, once the landing has pushed `main`: unless its
 * record's `spent` says it gets none (`noOptimize`, logged), `npm run -s optimize -- <id>` in the main checkout `root`,
 * its output in `optimizeLogPath`, measured (`measure`) and recorded in the story's `spent` as `watcher`. A launcher
 * that fails or does not start is logged, and changes nothing else: its step is still recorded, and the landing's
 * exit stands. Throws when the store holds no record of the story, which a landing has just written.
 */
export async function optimizeLanded(root: Checkout, id: string, deps: { log(line: string): void; optimize: LandedOptimizeDeps }): Promise<void> {
  const record = storeFor(root).story(storyId(id));
  if (record === null) throw new Error(`watch: ${id} has no record in the store after its landing`);
  const why = noOptimize(record.life.spent ?? []);
  if (why !== null) return deps.log(`watch: ${id} no optimize: ${why}`);
  const logFile = optimizeLogPath(id, root);
  const log = relative(root, logFile);
  deps.log(`watch: ${id} optimize started in the main checkout, log ${log}`);
  const ended = deps.optimize.measure(id, root);
  const exit = await deps.optimize.runLogged(root, logFile, ...programOf(ownScript("optimize", id)));
  deps.log(exit === null ? `watch: ${id} optimize did not start, log ${log}` : `watch: ${id} optimize exit ${exit}, log ${log}`);
  const entry = ended();
  if (entry === null) return;
  const sent = storeFor(root).apply({ kind: "spend-recorded", id: storyId(id), spent: entry }, "watcher");
  if (!sent.ok) throw new Error(`watch: ${id} optimize's spend not recorded: ${sent.refusal}`);
}
