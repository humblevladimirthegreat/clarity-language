/**
 * The runner's take-up of a story, before its first phase (docs/meta/procedures/queues.md#the-loop): the run worktree,
 * a refill's source pruned, the story recorded with phase 1 to run, and its run started (`startRun`). No planner and no
 * plan: the first phase owner maps the story into its handoff. Also the holds the footprints make (`hold`,
 * `awaitHold`), shared with the phase loop.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

import type { QueueRun } from "../run-queue.ts";
import { epicStanding, pruneQuotedItems, REFILL_KIND } from "./backlog-standing.ts";
import { loadBacklog, withoutPriority } from "./backlog.ts";
import { epicFile, findEpic, phaseName, planFile, runBranch } from "./plan-paths.ts";
import { rebaseOntoMain, syncWorktree } from "./run-queue-phases.ts";
import { footprint, mergeSafePatterns, overlapPaths } from "./run-queue-slots.ts";
import { finishedOf, heldOf, parkOf, RunError, storyOf, type HoldWhy, type Open, type StoryRun } from "./run-queue-life.ts";
import type { RunCheckout } from "./checkouts.ts";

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
  if (spec.kind === REFILL_KIND) tr.writeTakenUp(id);
  await tr.checkStop(id, "the take-up");
  checkReady(tr, id);
  // A park whose decisions are all answered goes once the story is taken up again.
  if (parkOf(tr.get(id).life)?.lifted !== undefined) tr.apply({ kind: "park-cleared", id });
  const made = await tr.onMain(() => tr.deps.makeWorktree(id));
  if (!made.ok) return tr.stop(id, `could not make the run worktree: ${made.out}`, "story");
  const cwd = tr.deps.worktree(id);
  // A worktree kept from a park carries no commits, so it catches up with main, where `decide` committed the user's
  // answers. One whose branch has commits of its own refuses the fast-forward and stays as it was, so the result is
  // ignored on purpose.
  void tr.deps.git(cwd, "merge", "--ff-only", "main");
  await syncWorktree(tr, id, cwd);
  if (spec.kind === REFILL_KIND) await pruneRefill(tr, id, cwd);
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
  if (!r.ready) tr.skip(id, `the story is not ready: ${r.blocks.map((b) => b.text).join("; ")}`);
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
    return tr.stop(id, `could not prune the refill's source: ${(e as Error).message}`, "story");
  }
  if (!pruned?.removed || !existsSync(join(cwd, pruned.source))) return;
  const add = tr.deps.git(cwd, "add", "--", pruned.source);
  const commit = add.ok ? tr.deps.git(cwd, "commit", "-m", `${id}: refill source pruned of ${pruned.removed} quoted item(s)`, "--", pruned.source) : add;
  if (!commit.ok) return tr.stop(id, `committing the pruned refill source in the run worktree failed: ${commit.out.trim()}`, "story");
  tr.deps.log(`run-queue: ${id} refill: removed ${pruned.removed} follow-up item(s) a story already quotes`);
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

// ── Footprints and holds ──

/** The merge-safe patterns (`mergeSafePatterns`) from the main checkout's `.gitattributes`. */
export function mergeSafe(tr: QueueRun): string[] {
  const file = join(tr.deps.root, ".gitattributes");
  return mergeSafePatterns(existsSync(file) ? readFileSync(file, "utf8") : "");
}

/** The footprint of story `id`'s handoff in its run worktree; empty while preflight has not written the map. */
function storyFootprint(tr: QueueRun, id: string): string[] {
  return footprint(planText(tr.deps.worktree(id), id) ?? "");
}

/**
 * The first story under way in an earlier slot whose footprint overlaps `mine`, with the paths that overlap; null
 * when none does. `skip` names stories to pass over.
 */
function firstOverlap(tr: QueueRun, id: string, mine: readonly string[], skip: ReadonlySet<string> = new Set()): { by: string; paths: string[] } | null {
  for (const other of tr.earlier(id)) {
    if (skip.has(other.id)) continue;
    const paths = overlapPaths(mine, storyFootprint(tr, other.id), mergeSafe(tr));
    if (paths.length) return { by: other.id, paths };
  }
  return null;
}

/**
 * The footprint check (`queues.md#footprints`), after a phase that hands off: story `id`'s footprint, from its
 * handoff's map, is compared with each story under way in a slot that started earlier, and the story is held for the
 * first that overlaps. A story already held, or with no map yet, is left as it is.
 */
export function holdOnFootprint(tr: QueueRun, id: string): void {
  if (heldOf(tr.get(id).life)) return;
  const mine = storyFootprint(tr, id);
  if (!mine.length) return;
  const found = firstOverlap(tr, id, mine);
  if (found) hold(tr, id, found.by, found.paths, "footprint");
}

/** The stories from `by` on that each wait for the next, up to story `id`; null when the chain does not reach it. */
function holdChain(tr: QueueRun, id: string, by: string): string[] | null {
  const chain = [by];
  for (let at = by; ; ) {
    const next = heldOf(tr.get(at).life)?.by;
    if (next === undefined || chain.includes(next)) return null;
    if (next === id) return chain;
    chain.push(next);
    at = next;
  }
}

/**
 * Holds story `id` for story `by`, on `paths`, through the store; returns whether it did. A hold the store refuses (a
 * hold that would close a loop: `by` waits, directly or through others, for story `id`) is logged, and the story goes
 * on: the merge lock merges the stories one at a time, and the later rebase, with the run merger, takes the other in.
 */
export function hold(tr: QueueRun, id: string, by: string, paths: string[], why: HoldWhy<Open>): boolean {
  try {
    tr.apply({ kind: "held", id, for: by, paths, why });
  } catch (e) {
    if (!(e instanceof RunError)) throw e;
    const loop = holdChain(tr, id, by);
    const reason = loop ? `${[...loop, id].join(" waits for ")}, so a hold would wait forever` : e.issues.join("; ");
    tr.deps.log(`run-queue: ${id} not held for ${by}: ${reason}; the merges take turns and a rebase settles ${paths.join(", ") || "the overlap"}`);
    return false;
  }
  if (why !== "drift") tr.deps.log(`run-queue: ${id} held for ${by}: ${paths.join(", ") || "no path named"}`);
  return true;
}

/**
 * A lowered `parallel` at story `id`'s fresh phase `next` (`queues.md#slots`): while more slots run than it allows, the
 * story gives up its slot. Slots already giving theirs up are not counted, so only as many go as `parallel` is below
 * the slots busy, the first to reach a phase boundary. Nothing is recorded: the story stays under way off a slot, and
 * the runner carries it on before any new story once a slot frees.
 */
export async function yieldOverParallel(tr: QueueRun, id: string, next: string): Promise<void> {
  const { parallel } = tr.settings;
  const staying = tr.busy.filter((s) => !tr.leaving.has(s.id)).length;
  if (staying <= parallel) return;
  tr.leaving.add(id);
  return tr.giveUpSlot(id, `run-queue: ${id} gives up its slot before ${next}: parallel is ${parallel} and ${staying} stories are under way; it goes on before any new story once a slot frees`);
}

/**
 * A held story's wait (`queues.md#footprints`): while story `by` is under way (`QueueRun.waitsFor`), the story gives
 * up its slot (`QueueRun.yieldSlot`), and the runner takes it up again once `by` merges; at once when `by` is not under
 * way (done, or parked). When the hold lifts, the footprint is checked again against the stories still under way and
 * taken up earlier, and held for the first that overlaps it, until none does. Clears the hold and returns true when
 * there was one.
 */
export async function awaitHold(tr: QueueRun, id: string, next: string): Promise<boolean> {
  if (!heldOf(tr.get(id).life)) return false;
  // Stories taken up together on --resume start in one synchronous `fill`: by the next turn, `by` is in its slot.
  await Promise.resolve();
  // The stories whose hold has lifted: a slot that just ended stays in `busy` until the run loop takes it out.
  const passed = new Set<string>();
  for (let held = heldOf(tr.get(id).life); held; held = heldOf(tr.get(id).life)) {
    const by = held.by;
    // The store refuses a hold that closes a loop, so two stories held for each other come only from records
    // written before that check; they would wait forever: the one that gets here goes on.
    if (!passed.has(by) && tr.waitsFor(id, by)) return tr.yieldSlot(id, by, next);
    passed.add(by);
    await tr.checkStop(id, next);
    tr.apply({ kind: "hold-lifted", id });
    // Another story under way may overlap the footprint too: the hold moves to the first of those still in a slot.
    const mine = [...storyFootprint(tr, id), ...(held.why === "overlaps" ? held.paths : [])];
    const again = firstOverlap(tr, id, mine, passed);
    if (again) {
      tr.deps.log(`run-queue: ${id} no longer held for ${by}; ${again.by} is still under way`);
      hold(tr, id, again.by, again.paths, "footprint");
    } else tr.deps.log(`run-queue: ${id} no longer held for ${by}; going on with ${next}`);
  }
  return true;
}

// ── The run's start ──

/**
 * Starts the story's run, once before its first phase: a resumed story whose branch main has moved under rebases
 * first, and a held one waits for its hold, then takes main in. No budget check here: the ceiling check before each
 * phase, the first included, is the only one (`queues.md#the-window`).
 */
export async function startRun(tr: QueueRun, id: string, resumed: boolean): Promise<void> {
  const cwd = tr.deps.worktree(id);
  // A cloud run never rewrites the branch it pushed; the landing's rebase takes main in.
  if (resumed && tr.mode.rebasesOnResume && !tr.deps.git(tr.deps.root, "merge-base", "--is-ancestor", "main", runBranch(id)).ok) {
    if (!tr.deps.git(cwd, "rebase", "main").ok) {
      // The result is ignored on purpose: the stop below follows either way, and a rebase that never started has nothing to abort.
      void tr.deps.git(cwd, "rebase", "--abort");
      return tr.stop(id, "main moved while the runner was stopped, and the run branch does not rebase onto it cleanly", "story");
    }
  }
  // A held story waits for the story it overlaps to merge, then takes main's changes in.
  if (await awaitHold(tr, id, "the run")) {
    await rebaseOntoMain(tr, id, cwd, "rebase after the hold");
    tr.spend(id);
  }
  await tr.checkStop(id, "the run", true);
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
