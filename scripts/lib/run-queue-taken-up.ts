/**
 * A story's place in the runner's order once taken up (`seqOf`), the loop that carries it on step by step (`advance`),
 * and how its slot ends: on a stop (`stopped`), at a boundary (`halt`), and the usage report after it.
 */
import { assertNever } from "../../src/assert.ts";
import type { QueueRun } from "../run-queue.ts";
import { loadBacklog, type StoryStatus } from "./backlog.ts";
import { type StopScope, SlotEnd } from "./run-queue-modes.ts";
import { runPhases } from "./run-queue-phases.ts";
import { plan, startRun } from "./run-queue-planning.ts";
import { stepReading } from "./run-queue-state.ts";
import { finishMarks } from "./run-queue-stop-now.ts";
import { storyReport } from "./run-usage.ts";

/**
 * The order story `id` was first taken up: its record's `takenUp`, in milliseconds, kept across a reload and
 * `--resume`. A story with none is given one now and written through the store (`writeTakenUp`). Only a story the
 * mode may write the state of is written (`RunMode.mayWriteState`). The order known from an earlier take-up holds only
 * while the record keeps its `takenUp`: an abort since (`backlog abort`, from another process) sent the record back
 * with none, so the story is taken up anew, with a new stamp after the old one and a run id of its own.
 */
export function seqOf(tr: QueueRun, id: string): number {
  const known = tr.seqs.get(id);
  const takenUp = tr.get(id).life.takenUp;
  if (known !== undefined && (takenUp !== undefined || !tr.mode.mayWriteState(id))) return known;
  let seq = takenUp === undefined ? NaN : Date.parse(takenUp);
  if (Number.isNaN(seq)) {
    seq = nextTakenUp(tr);
    tr.seqs.set(id, seq);
    if (tr.mode.mayWriteState(id)) tr.writeTakenUp(id);
  } else if (tr.lastTakenUp !== null) tr.lastTakenUp = Math.max(tr.lastTakenUp, seq);
  tr.seqs.set(id, seq);
  return seq;
}

/**
 * A new `takenUp`, in milliseconds: now, or just after the latest any open story's record holds, when that is
 * later (two stories taken up in one millisecond, or a clock that stands still).
 */
function nextTakenUp(tr: QueueRun): number {
  if (tr.lastTakenUp === null) {
    const { root } = tr.deps;
    const open = loadBacklog(root, tr.deps.now()).stories.filter((s) => s.status !== "done");
    const stamps = open.map((s) => Date.parse(tr.get(s.id).life.takenUp ?? "")).filter((n) => !Number.isNaN(n));
    tr.lastTakenUp = Math.max(-Infinity, ...stamps, ...tr.seqs.values());
  }
  tr.lastTakenUp = Math.max(tr.deps.now().getTime(), tr.lastTakenUp + 1);
  return tr.lastTakenUp;
}

/**
 * After story `id` ended done, parked or stopped, with `busy` slots under way then (itself included): takes a reading
 * in the main checkout and logs the run's usage report (`storyReport`); a reading that fails skips the report.
 */
export function usageReport(tr: QueueRun, id: string, busy: number): void {
  const reading = tr.deps.usage(tr.deps.root, `after ${id}.md story`);
  if (!reading) {
    tr.deps.log(`run-queue: ${id}: no usage report: the usage reading failed`);
    return;
  }
  const takenUp = tr.get(id).life.takenUp;
  if (takenUp === undefined) {
    tr.deps.log(`run-queue: ${id}: no usage report: its run id is missing (its record has no takenUp)`);
    return;
  }
  try {
    const report = storyReport(tr.deps.root, { story: id, runId: `${id}@${takenUp}`, reading: stepReading(reading), busy, now: tr.deps.now() });
    for (const line of report.lines) tr.deps.log(`run-queue: ${line}`);
    // fallback: the usage report is optional; its failure is logged
  } catch (e) {
    tr.deps.log(`run-queue: ${id}: no usage report: ${e instanceof Error ? e.message : String(e)}`);
  }
}

/**
 * How far story `id`'s stop reaches, `asked` being what its caller named: a story stop is the runner's in a run of one
 * story (`RunMode.storyStops`), for the `stopAfter` story, and when another story stop came since the last merge (the
 * breaker, so a fault every story shares stops the run after two stories). `why` says what widened it.
 */
function scopeOf(tr: QueueRun, id: string, asked: StopScope): { scope: StopScope; why: string | null } {
  if (asked === "runner" || !tr.mode.storyStops) return { scope: "runner", why: null };
  if (tr.fired === id) return { scope: "runner", why: `${id} is the stop-after story` };
  if (tr.storyStopped !== null) return { scope: "runner", why: `a second story stop with no merge since ${tr.storyStopped} stopped` };
  return { scope: "story", why: null };
}

/** Ends story `id`'s slot on its stop, recorded at `status`, as far as `scopeOf` says: its slot alone, or the loop. */
export function stopped(tr: QueueRun, id: string, status: string, reason: string, asked: StopScope): never {
  const { scope, why } = scopeOf(tr, id, asked);
  tr.stoppedNow.add(id);
  // A cloud run's stop lives on its branch: the landing reads it there.
  tr.mode.push(tr, id, true);
  tr.deps.log(`run-queue: STOPPED at ${id} (${status}): ${reason}`);
  if (scope === "story") {
    tr.storyStopped = id;
    tr.deps.log(`run-queue: ${id} waits for npm run backlog -- resume ${id}; the other stories go on`);
    throw new SlotEnd("story-stop", reason);
  }
  tr.stopping = true;
  if (why !== null) tr.deps.log(`run-queue: the runner stops: ${why}`);
  tr.deps.log("run-queue: resume with npm run run-queue -- --resume");
  throw new SlotEnd("stop", reason);
}

/**
 * Ends `story`'s slot at a boundary once a stop in another slot ends the run (`stopping`): its step is measured,
 * its record saved with it at `next`, and no stop recorded, so the next launch carries it on from there.
 */
export async function halt(tr: QueueRun, id: string, next: string): Promise<never> {
  if (tr.open.has(id)) tr.spend(id);
  tr.flush(id);
  tr.deps.log(`run-queue: the runner is stopping; ${id} goes on at ${next}, with no stop recorded`);
  throw new SlotEnd("halted");
}

/**
 * Carries story `id` on from its status, a step per status, each moving it on to the next, until it is `done` or a step
 * leaves its status as it was (a cloud run's `finishing`, which the landing merges).
 */
export async function advance(tr: QueueRun, id: string, resumed: boolean): Promise<void> {
  for (let before: StoryStatus | null = null; tr.get(id).life.status !== before; ) {
    const status = (before = tr.get(id).life.status);
    switch (status) {
      case "todo":
        await plan(tr, id);
        break;
      case "planned":
        await startRun(tr, id, resumed);
        break;
      case "running":
        await runPhases(tr, id);
        break;
      case "finishing":
        // An abort, or a pause before the end steps begin (queues.md#cutting-a-story); a merge once begun runs on.
        await finishMarks(tr, id);
        await tr.mode.finishEnd(tr, id);
        break;
      case "done":
        return;
      default:
        assertNever(status, "story status");
    }
  }
}
