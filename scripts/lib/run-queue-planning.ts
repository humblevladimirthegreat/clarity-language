/**
 * The runner's take-up of a story, before its first phase (docs/meta/procedures/queues.md#the-loop): the run worktree,
 * a refill's source pruned, the story recorded with phase 1 to run, and its run started (`startRun`). No planner and no
 * plan: the first phase owner maps the story into its handoff. Also `liftHold`, shared with the phase loop.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

import type { QueueRun } from "../run-queue.ts";
import { epicStanding, FOLLOW_UPS_EPIC, pruneQuotedItems, REFILL_KIND } from "./backlog-standing.ts";
import { clearPending, loadPending, withMissingPrices } from "./missing-prices.ts";
import { loadBacklog, withoutPriority } from "./backlog.ts";
import { epicFile, findEpic, phaseName, planFile, runBranch } from "./plan-paths.ts";
import { syncWorktree } from "./run-queue-phases.ts";
import { finishedOf, heldOf, parkOf, storyOf, type StoryRun } from "./run-queue-life.ts";
import type { RunCheckout } from "./checkouts.ts";
import { checkStop, giveUpSlot, skip, stop, writeTakenUp } from "./run-queue-taken-up.ts";
import { MAIN_BRANCH } from "./this-project.ts";

/** The story's handoff in a worktree (`docs/plans/active/<id>.md`, ready or active); null before preflight writes it, or once it was deleted. */
export function planText(cwd: RunCheckout, id: string): string | null {
  const file = planFile(cwd, id);
  return file === null ? null : readFileSync(file, "utf8");
}

/** Records a session the story started, once. */
export function queueRunSession(tr: QueueRun, id: string, session: string | null): void {
  if (session) tr.apply({ kind: "session-added", id, session });
}

/**
 * Takes the story up: the run worktree made (or kept from a park) and caught up with main, a refill's **Source:** file
 * pruned and committed, and the story recorded `planned` with phase 1 to run. Its first phase owner maps it.
 */
export async function plan(tr: QueueRun, id: string): Promise<void> {
  const { spec } = tr.get(id);
  if (spec.kind === REFILL_KIND) writeTakenUp(tr, id);
  await checkStop(tr, id, "the take-up");
  checkReady(tr, id);
  // A park whose decisions are all answered goes once the story is taken up again.
  if (parkOf(tr.get(id).life)?.lifted !== undefined) tr.apply({ kind: "park-cleared", id });
  const made = await tr.onMain(() => tr.deps.makeWorktree(id));
  if (!made.ok) return stop(tr, id, `could not make the run worktree: ${made.out}`, "story");
  const cwd = tr.deps.worktree(id);
  // A worktree kept from a park carries no commits, so it catches up with main, where `decide` committed the user's
  // answers. One whose branch has commits of its own refuses the fast-forward and stays as it was, so the result is
  // ignored on purpose.
  void tr.deps.git(cwd, "merge", "--ff-only", MAIN_BRANCH);
  await syncWorktree(tr, id, cwd);
  if (spec.kind === REFILL_KIND) await pruneRefill(tr, id, cwd);
  await writeMissingPrices(tr, id, cwd);
  tr.apply({ kind: "planned", id, phases: [phaseName(1)], small: false });
  tr.deps.log(`run-queue: ${id} taken up; run worktree ${relative(tr.deps.root, cwd)}; phase 1 maps the story`);
  // A cloud run pushes the take-up before the first phase.
  tr.mode.push(tr, id);
}

/**
 * The story is ready (`docs/meta/procedures/backlog.md#ready-and-next`): a story that is not, such as one whose epic
 * is parked, ends its slot here with its blocks and no stop or park, as no decision is due; `next` checks it again at
 * the next pick. A cloud run's story needs no priority, as its launch does not (`cloudReadiness`), and neither does one
 * the run took up as its `forceNext` (`withoutPriority`).
 */
function checkReady(tr: QueueRun, id: string): void {
  const backlog = loadBacklog(tr.deps.root, tr.deps.now());
  const spec = backlog.stories.find((s) => s.id === id) ?? storyOf(tr.get(id));
  const mode = tr.mode.readiness(backlog, spec);
  const r = tr.forced.has(id) ? withoutPriority(mode) : mode;
  if (!r.ready) skip(tr, id, `the story is not ready: ${r.blocks.map((b) => b.text).join("; ")}`);
}

/**
 * A refill story's take-up (`queues.md#the-loop`): the epic's **Source:** file loses each item a story
 * already quotes (`backlog.md#follow-ups`: a `union` merge can bring a removed item back), committed alone on the run
 * branch. The refill's work, the epic's `## Refill` section, is its phase owner's.
 */
async function pruneRefill(tr: QueueRun, id: string, cwd: RunCheckout): Promise<void> {
  const story = storyOf(tr.get(id));
  // A refill story written before the `standing` field names its epic in `epic`.
  const standing = story.standing ?? story.epic;
  let pruned: { source: string; removed: number } | null;
  try {
    pruned = pruneRefillSource(cwd, standing);
    // fallback: a failed prune stops the story with its message
  } catch (e) {
    return stop(tr, id, `could not prune the refill's source: ${(e as Error).message}`, "story");
  }
  if (!pruned?.removed || !existsSync(join(cwd, pruned.source))) return;
  const add = tr.deps.git(cwd, "add", "--", pruned.source);
  const commit = add.ok ? tr.deps.git(cwd, "commit", "-m", `${id}: refill source pruned of ${pruned.removed} quoted item(s)`, "--", pruned.source) : add;
  if (!commit.ok) return stop(tr, id, `committing the pruned refill source in the run worktree failed: ${commit.out.trim()}`, "story");
  tr.deps.log(`run-queue: ${id} refill: removed ${pruned.removed} follow-up item(s) a story already quotes`);
}

/**
 * A take-up's urgent follow-ups for the missing prices the runner noted (`missing-prices.ts`): each one the follow-ups
 * **Source:** file in the run worktree has no item for yet, appended and committed alone on the run branch, so it
 * reaches `main` with the run's merge; then the pending file is emptied. With no such file in the worktree, the prices
 * stay pending for a later take-up, and it logs why.
 */
async function writeMissingPrices(tr: QueueRun, id: string, cwd: RunCheckout): Promise<void> {
  const pending = loadPending(tr.deps.root);
  if (!pending.length) return;
  const epic = findEpic(cwd, FOLLOW_UPS_EPIC);
  const source = epic === null ? undefined : epicStanding(readFileSync(epic, "utf8"))?.source;
  if (source === undefined || !existsSync(join(cwd, source))) {
    tr.deps.log(`run-queue: ${id}: ${pending.length} missing price(s) stay pending: the run worktree has no follow-ups **Source:** file`);
    return;
  }
  const { text, written } = withMissingPrices(readFileSync(join(cwd, source), "utf8"), pending, tr.deps.now().toISOString().slice(0, 10));
  if (written.length) {
    writeFileSync(join(cwd, source), text);
    const models = [...new Set(written.map((m) => m.model))].join(", ");
    const add = tr.deps.git(cwd, "add", "--", source);
    const commit = add.ok ? tr.deps.git(cwd, "commit", "-m", `${id} follow-up: urgent, no price for ${models}`, "--", source) : add;
    if (!commit.ok) return stop(tr, id, `committing the missing-price follow-ups in the run worktree failed: ${commit.out.trim()}`, "story");
    tr.deps.log(`run-queue: ${id}: wrote ${written.length} urgent follow-up(s) for missing prices (${models}) on its run branch`);
  }
  clearPending(tr.deps.root);
}

/**
 * Removes from the **Source:** file of refill epic `epic` in the run worktree `cwd` each item a story already quotes,
 * writing the file when it removed any; null when the epic has no **Source:** line.
 */
export function pruneRefillSource(cwd: RunCheckout, epic: string | null): { source: string; removed: number } | null {
  const file = epic === null ? null : findEpic(cwd, epicFile(epic));
  const source = file === null ? undefined : epicStanding(readFileSync(file, "utf8"))?.source;
  if (source === undefined) return null;
  const { quoted, text } = pruneQuotedItems(cwd, source);
  if (quoted.length) writeFileSync(join(cwd, source), text);
  return { source, removed: quoted.length };
}

// ── Holds ──

/**
 * Lifts a hold left on story `id`'s record (`queues.md#the-loop`). The runner no longer holds a story for another's
 * footprint or drift, since the rebase between phases, with the run merger on a conflict, takes the other story in;
 * a record may still carry a hold written by an older runner, which would otherwise outlive it. Returns whether there
 * was one.
 */
export function liftHold(tr: QueueRun, id: string): boolean {
  const held = heldOf(tr.get(id).life);
  if (!held) return false;
  tr.apply({ kind: "hold-lifted", id });
  tr.deps.log(`run-queue: ${id}: lifted its hold for ${held.by}, recorded by an older runner; a rebase takes the other story in`);
  return true;
}

/**
 * A lowered `parallel` at story `id`'s fresh phase `next` (`slots.md#slots`): while the lowering still owes slots
 * (`QueueRun.owedSlot`), the story gives up its slot, so only as many go as the lowered value is below the stories in
 * slots and the claims, the first to reach a phase boundary; a claim alone frees none. Nothing is recorded: the story
 * stays under way off a slot, and the runner carries it on before any new story once there is room.
 */
export async function yieldOverParallel(tr: QueueRun, id: string, next: string): Promise<void> {
  const why = tr.owedSlot();
  if (why === null) return;
  tr.leaving.add(id);
  return giveUpSlot(tr, id, "slot-given-up", `run-queue: ${id} gives up its slot before ${next}: ${why}; it goes on before any new story once a slot frees`);
}

// ── The run's start ──

/**
 * Starts the story's run, once before its first phase: a resumed story whose branch main has moved under rebases
 * first. No budget check here: the ceiling check before each
 * phase, the first included, is the only one (`queues.md#the-window`).
 */
export async function startRun(tr: QueueRun, id: string, resumed: boolean): Promise<void> {
  const cwd = tr.deps.worktree(id);
  // A cloud run leaves it to the rebase before its first phase, a fresh one (`CloudMode.rebaseBeforePhase`).
  if (resumed && tr.mode.rebasesAtStart && !tr.deps.git(tr.deps.root, "merge-base", "--is-ancestor", MAIN_BRANCH, runBranch(id)).ok && !tr.deps.git(cwd, "rebase", MAIN_BRANCH).ok) {
    // The result is ignored on purpose: the stop below follows either way, and a rebase that never started has nothing to abort.
    void tr.deps.git(cwd, "rebase", "--abort");
    return stop(tr, id, `${MAIN_BRANCH} moved while the runner was stopped, and the run branch does not rebase onto it cleanly`, "story");
  }
  liftHold(tr, id);
  await checkStop(tr, id, "the run", true);
  tr.apply({ kind: "run-started", id });
}

/**
 * The phases story `run` is still forecast to run: its `size` less the phases it finished, at least one while it is
 * not done; its `size`, or one with none, before it starts.
 */
export function phasesLeft(run: StoryRun): number {
  const size = run.spec.size ?? 1;
  return Math.max(1, size - finishedOf(run.life).length);
}
