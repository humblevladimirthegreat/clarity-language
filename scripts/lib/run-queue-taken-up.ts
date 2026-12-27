/**
 * A story's place in the runner's order once taken up (`seqOf`, `writeTakenUp`), the loop that carries it on step by
 * step (`advance`), each step's cost (`spend`), and how its slot ends: on a stop (`stop`, `stopped`), a park (`park`),
 * at a boundary (`checkStop`, `halt`), given up (`giveUpSlot`) or skipped (`skip`), and the usage report after it;
 * with `resumable` and the main checkout's git writes (`gitMain`).
 */
import { assertNever } from "../../src/assert.ts";
import type { QueueRun } from "../run-queue.ts";
import type { NewPark } from "./backlog-schemas.ts";
import { loadBacklog, type StoryStatus } from "./backlog.ts";
import { gitPatient, type GitResult } from "./git-run.ts";
import { storeFor } from "./backlog-store-for.ts";
import { notePending } from "./missing-prices.ts";
import { annotateStep, stepMissingPrices } from "./run-queue-lines.ts";
import { type StopScope, SlotEnd } from "./run-queue-modes.ts";
import { moveRunState, restoreReports } from "./run-queue-park.ts";
import { runPhases } from "./run-queue-phases.ts";
import { plan, startRun } from "./run-queue-planning.ts";
import type { Reading } from "./run-queue-procs.ts";
import { dollars, duration, stepCost, stepReading, type NewStepCost } from "./run-queue-state.ts";
import { finishMarks } from "./run-queue-stop-now.ts";
import { addUsd, storyReport } from "./run-usage.ts";
import { type ImpossibleEvent, placeOf, rowOf } from "./story-states.ts";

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
    if (tr.mode.mayWriteState(id)) writeTakenUp(tr, id);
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
  if (tr.open.has(id)) spend(tr, id);
  tr.flush(id);
  tr.deps.log(`run-queue: the runner is stopping; ${id} goes on at ${next}, with no stop recorded`);
  throw new SlotEnd("halted");
}

/**
 * Story `id`, taken on by a slot, moved from the step its record names to where the table sends a restart
 * (`story-states.json`): a crash or a stop ended that step, and nothing of it runs any more. A story between steps
 * stays where it is.
 */
export function restarted(tr: QueueRun, id: string): void {
  const at = placeOf(tr.get(id).life);
  if (rowOf(at, "restart").next === "same") return;
  tr.moved(id, "restart");
  tr.deps.log(`run-queue: ${id} was at \`${at}\` when the runner left it; it goes on at \`${placeOf(tr.get(id).life)}\``);
}

/**
 * Ends story `id`'s slot on an event that can't come where the story is (`e`, which names the pair): a stop of that
 * story alone, or for one done meanwhile, by a user's `backlog done`, no more than a line. The other slots go on.
 */
export async function impossible(tr: QueueRun, id: string, e: ImpossibleEvent): Promise<never> {
  if (tr.get(id).life.status !== "done") return stop(tr, id, e.message, "story");
  tr.open.delete(id);
  tr.deps.log(`run-queue: ${id} is done, so its slot ends: ${e.message}`);
  throw new SlotEnd("yielded");
}

/**
 * At a launch: each story whose optimize the last runner left under way (`optimizing`) is done again as the table's
 * restart says, with a line for what waits. No slot takes a done story on, so nothing else would say it.
 */
export function optimizesCutOff(tr: QueueRun): void {
  for (const [id, { life }] of Object.entries(storeFor(tr.deps.root).all().stories)) {
    if (placeOf(life) !== "optimizing") continue;
    tr.moved(id, "restart");
    tr.deps.log(`run-queue: ${id}'s optimize ended partway with the last runner; its tips file waits for \`npm run optimize -- ${id}\``);
  }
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
        restarted(tr, id);
        restoreReports(tr.deps.worktree(id), id);
        await runPhases(tr, id);
        break;
      case "finishing":
        // An abort, or a pause before the end steps begin (stops.md#cutting-a-story); a merge once begun runs on.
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

/**
 * Records a stop, moves a started run's state into git and ends the slot (docs/meta/procedures/stops.md#stops). A
 * `story` stop ends only this slot, and the runner goes on with the others and the next story; a `runner` stop ends the
 * loop, every other slot at its next boundary. The caller names the scope; `scopeOf` may widen a story stop. Either way
 * the story waits for `npm run backlog -- resume` or `--resume`. Nothing is committed on main for it. A blocking
 * decision parks instead (`park`).
 */
export async function stop(tr: QueueRun, id: string, reason: string, scope: StopScope): Promise<never> {
  // The step the stop ends still used the window: record it.
  if (tr.open.has(id)) spend(tr, id);
  // A finishing story is already consolidated, so its run state would land on main: only a running one moves.
  const unmoved = tr.get(id).life.status === "running" ? moveRunState(tr, id) : null;
  // A run state left uncommitted on the run branch needs the user: the stop's reason says so.
  if (unmoved !== null) reason = `${reason}; committing its run state on the run branch failed: ${unmoved}`;
  const { status } = tr.apply({ kind: "stopped", id, reason })!.life;
  return stopped(tr, id, status, reason, scope);
}

/**
 * Ends the story's step being measured: takes the `after` reading, writes the step's readings to the story's `spent`
 * through the store (a failed reading left out) with its dollar cost, and logs the cost with the step's wall-clock time
 * and the window's reading. The cost is what the story's sessions in the step's checkout recorded during the step
 * (`stepCost`). A step during which another slot was busy, at its begin or now, is
 * marked `shared`. With `write` false the entry is only handed back, as `entry`, to go inside a later command.
 */
export function spend(tr: QueueRun, id: string, write = true): { after: Reading | null; entry: NewStepCost | null } {
  const o = tr.open.get(id);
  if (!o) return { after: null, entry: null };
  tr.open.delete(id);
  const after = tr.deps.usage(o.cwd, `after ${o.id}.md ${o.step}`);
  try {
    const takenUp = tr.get(o.id).life.takenUp;
    if (takenUp === undefined) throw new Error("its run id is missing (its record has no takenUp)");
    const runId = `${o.id}@${takenUp}`;
    annotateStep({ ...o, after, runId, otherCwds: [...tr.open.values()].map((e) => e.cwd), mainRoot: tr.deps.root, now: tr.deps.now() });
    for (const m of notePending(tr.deps.root, stepMissingPrices(o.cwd, o.id, o.step, o.since))) {
      tr.deps.log(`run-queue: ${o.id} ${o.step}: \`${m.model}\` has no ${m.table}; the next take-up writes an urgent follow-up for it`);
    }
    // fallback: the annotation and the missing prices are report data; their failure is logged
  } catch (e) {
    tr.deps.log(`run-queue: ${o.id} ${o.step}: its lines were not annotated: ${e instanceof Error ? e.message : String(e)}`);
  }
  const measured = !!o.before && !!after && after.resetsAt === o.before.resetsAt;
  const cost = stepCost(o.costs, tr.deps.costs(o.cwd, o.id));
  const readings = { ...(o.before ? { before: stepReading(o.before) } : {}), ...(after ? { after: stepReading(after) } : {}) };
  const entry = { step: o.step, ...readings, usd: cost.usd, ...(Object.keys(cost.cells).length ? { cells: cost.cells } : {}), ...(o.shared || tr.otherSlots(o.id).length > 0 ? { shared: true as const } : {}) };
  const took = duration(tr.deps.now().getTime() - o.since.getTime());
  const window = measured ? `7d ${after!.used}%` : `7d not measured: ${o.before && after ? "the window reset during it" : "a usage reading failed"}`;
  tr.deps.log(`run-queue: ${o.id} ${o.step} cost ${dollars(cost.usd)} in ${took}; ${window}`);
  addUsd(tr.deps.root, cost.usd, cost.cells);
  if (write) tr.apply({ kind: "spend-recorded", id, spent: entry });
  return { after, entry };
}

/**
 * The graceful stop: between steps, never inside one.
 * `stories` 0, whether the runner's count, the file or a signal (`refreshLimits`) set it, ends the slot at any step:
 * its step is measured, its record saved with it at `next`, and no stop recorded, so the next launch carries it
 * on from there; the end line says why (`storiesEnd`), and the run exits 0 once no slot is busy. 1 waits for the top
 * of the loop, after the merge has counted it down. A reload waits for a phase (`phase` true): the story's state
 * record already holds it at that phase, so the reloaded runner starts it, whoever set the reload (a person, or a
 * merged story's flag); one that only `autoReload` asks for ends no slot while another story runs and none waits for a
 * free slot (`QueueRun.autoReloadDue`); while `main` holds a raised store version none ends here, since the stories under way finish
 * and merge first (`storeRaised`). Once a stop in another slot ends the run, any step ends this slot, with no stop
 * recorded (`halt`).
 */
export async function checkStop(tr: QueueRun, id: string, next: string, phase = false): Promise<void> {
  if (tr.stopping) return halt(tr, id, next);
  const { stories, reload } = tr.refreshLimits(id);
  if (stories === 0) {
    if (tr.open.has(id)) spend(tr, id);
    tr.flush(id);
    const end = tr.storiesEnd();
    tr.deps.log(`run-queue: ${end.why}; ${id} goes on at ${next}`);
    throw new SlotEnd(end.kind);
  }
  if (reload && phase && !tr.storeRaised()) {
    tr.flush(id);
    tr.deps.log(`run-queue: ${tr.reloadWhy()}; starting again before ${id} ${next}`);
    throw new SlotEnd("reload");
  }
}

/**
 * Parks story `id` on `park`'s decisions in the backlog's store and ends its slot: the loop goes on with the next
 * story, which a pick takes up again once each decision is answered (`parkedNow` notes it). A started run's state moves into git first, as at a stop;
 * when that fails, a stop is recorded beside the park, which stays, and the runner stops as at any stop. With `epic`
 * (the epic's file name), the park goes on the epic's record instead, which keeps every story of the epic not ready
 * until its last decision is answered; the decisions are answered on the epic (`decide <epic file> <n>`).
 */
export async function park(tr: QueueRun, id: string, park: NewPark, epic?: string): Promise<never> {
  if (tr.open.has(id)) spend(tr, id);
  const { status } = tr.get(id).life;
  const unmoved = status === "running" ? moveRunState(tr, id) : null;
  tr.apply({ kind: "parked", subject: epic === undefined ? { kind: "story", id } : { kind: "epic", id: epic }, park });
  tr.parkedNow.add(id);
  const by = `${park.phase === undefined ? `the ${park.by}` : `phase ${park.phase}`}${epic === undefined ? "" : `, on its epic ${epic}`}`;
  if (unmoved !== null) {
    const reason = `parked by ${by}; committing its run state on the run branch failed: ${unmoved}`;
    tr.apply({ kind: "stopped", id, reason });
    return stopped(tr, id, status, reason, "story");
  }
  tr.mode.push(tr, id, true);
  tr.deps.log(`run-queue: PARKED ${id} (${status}) by ${by}, on ${park.decisions.length === 1 ? "1 decision" : `${park.decisions.length} decisions`}:`);
  for (const d of park.decisions) tr.deps.log(`run-queue:   ${d.n}. ${d.text.split("\n")[0]}`);
  tr.deps.log(`run-queue: answer with npm run backlog -- decide ${epic ?? id} <n> "<answer>"; once each is answered, the next pick takes it up again (no --resume needed)`);
  tr.deps.log("run-queue: going on with the next story");
  throw new SlotEnd("parked", `parked by ${by}`);
}

/**
 * Ends story `id`'s slot by `event`, a pause or a slot owed, with no stop recorded, logging `line`: its step is measured
 * and written, and the slot is free. The story stays where its record has it, so `pick` takes it up again
 * (`yieldOverParallel`).
 */
export async function giveUpSlot(tr: QueueRun, id: string, event: "held-back" | "slot-given-up", line: string): Promise<never> {
  tr.waitAfter(id, event);
  if (tr.open.has(id)) spend(tr, id);
  tr.flush(id);
  tr.deps.log(line);
  throw new SlotEnd("yielded");
}

/** Writes story `id`'s `seq` as its `takenUp`; a story with a `takenUp` keeps it. */
export function writeTakenUp(tr: QueueRun, id: string): void {
  const seq = tr.seqs.get(id);
  if (seq === undefined) return;
  tr.apply({ kind: "taken-up", id, at: new Date(seq).toISOString() });
}

/** Whether `--resume` clears story `id`'s stop: it was given, and the stop was recorded before this launch. */
export function resumable(tr: QueueRun, id: string): boolean {
  return tr.resume && !tr.stoppedNow.has(id);
}

/**
 * Ends story `id`'s slot with no stop and no park, when it turns out not ready to plan (`reason`): its step is
 * measured and written, and `next` checks its readiness again at the next pick.
 */
export function skip(tr: QueueRun, id: string, reason: string): never {
  if (tr.open.has(id)) spend(tr, id);
  tr.flush(id);
  tr.deps.log(`run-queue: skipped ${id}: ${reason}; the slot is free for another story`);
  throw new SlotEnd("skipped", reason);
}

/** A git command that writes in the main checkout, retried while another process is writing there (`gitPatient`). */
export function gitMain(tr: QueueRun, ...args: string[]): GitResult {
  return gitPatient(() => tr.deps.git(tr.deps.root, ...args), tr.deps.pause);
}
