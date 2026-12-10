/**
 * The runner's take-up of a story, before its first phase (docs/meta/procedures/queues.md#the-loop): the run worktree,
 * a refill's source pruned, the story recorded with phase 1 to run, and the plan budget check from its `size` and the
 * phase price. No planner and no plan: the first phase owner maps the story into its handoff. Also the holds the
 * footprints make (`hold`, `awaitHold`), shared with the phase loop.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

import type { QueueRun } from "../run-queue.ts";
import { epicStanding, pruneQuotedItems, REFILL_KIND } from "./backlog-standing.ts";
import { loadBacklog } from "./backlog.ts";
import { formatPoints, type ModelFamily, modelFamily } from "./calculated-points.ts";
import { forecastStory, phasePrice, priceBook, type PriceBook, priceNote, readPhaseLines } from "./learned-prices.ts";
import { epicFile, planFile } from "./plan-paths.ts";
import { rebaseOntoMain, syncWorktree } from "./run-queue-phases.ts";
import { resolveModel } from "./run-queue-settings.ts";
import { footprint, mergeSafePatterns, overlapPaths } from "./run-queue-slots.ts";
import { finishedOf, heldOf, parkOf, RunError, storyOf, type HoldWhy, type Open, type StoryRun } from "./run-queue-life.ts";

/** The story's handoff in a worktree (`docs/plans/active/<id>.md`, ready or active); null before preflight writes it, or once it was deleted. */
export function planText(cwd: string, id: string): string | null {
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
  if (!made.ok) await tr.stop(id, `could not make the run worktree: ${made.out}`);
  const cwd = tr.deps.worktree(id);
  // A worktree kept from a park carries no commits, so it catches up with main, where `decide` committed the user's
  // answers. One whose branch has commits of its own refuses the fast-forward and stays as it was, so the result is
  // ignored on purpose.
  void tr.deps.git(cwd, "merge", "--ff-only", "main");
  await syncWorktree(tr, id, cwd);
  if (spec.kind === REFILL_KIND) await pruneRefill(tr, id, cwd);
  tr.apply({ kind: "planned", id, phases: ["1"], small: false });
  tr.deps.log(`run-queue: ${id} taken up; run worktree ${relative(tr.deps.root, cwd)}; phase 1 maps the story`);
  // A cloud run pushes the take-up before the first phase.
  tr.mode.push(tr, id);
}

/**
 * The story is ready (`docs/meta/procedures/backlog.md#ready-and-next`): a story that is not, such as one whose epic
 * is parked, ends its slot here with its blocks and no stop or park, as no decision is due; `next` checks it again at
 * the next pick. A cloud run's story needs no priority, as its launch does not (`cloudReadiness`).
 */
function checkReady(tr: QueueRun, id: string): void {
  const backlog = loadBacklog(tr.deps.root);
  const spec = backlog.stories.find((s) => s.id === id) ?? storyOf(tr.get(id));
  const r = tr.mode.readiness(backlog, spec);
  if (!r.ready) tr.skip(id, `the story is not ready: ${r.blocks.join("; ")}`);
}

/**
 * A refill story's take-up (decision S1 of `phase-owners.md`): the epic's **Source:** file loses each item a story
 * already quotes (`backlog.md#follow-ups`: a `union` merge can bring a removed item back), committed alone on the run
 * branch. The refill's work, the epic's `## Refill` section, is its phase owner's.
 */
async function pruneRefill(tr: QueueRun, id: string, cwd: string): Promise<void> {
  const story = storyOf(tr.get(id));
  // A refill story written before the `standing` field names its epic in `epic`.
  const standing = story.standing ?? story.epic;
  let pruned: { source: string; removed: number } | null;
  try {
    pruned = pruneRefillSource(cwd, standing);
  } catch (e) {
    return tr.stop(id, `could not prune the refill's source: ${(e as Error).message}`);
  }
  if (!pruned?.removed || !existsSync(join(cwd, pruned.source))) return;
  const add = tr.deps.git(cwd, "add", "--", pruned.source);
  const commit = add.ok ? tr.deps.git(cwd, "commit", "-m", `${id}: refill source pruned of ${pruned.removed} quoted item(s)`, "--", pruned.source) : add;
  if (!commit.ok) return tr.stop(id, `committing the pruned refill source in the run worktree failed: ${commit.out.trim()}`);
  tr.deps.log(`run-queue: ${id} refill: removed ${pruned.removed} follow-up item(s) a story already quotes`);
}

/**
 * Removes from the **Source:** file of refill epic `epic` in the run worktree `cwd` each item a story already quotes,
 * writing the file when it removed any; null when the epic has no **Source:** line.
 */
function pruneRefillSource(cwd: string, epic: string | null): { source: string; removed: number } | null {
  const file = epic === null ? null : epicFile(cwd, epic);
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
    // The store refuses a hold that closes a loop, so two stories held for each other come only from state files
    // written otherwise (by hand, or before that check); they would wait forever: the one that gets here goes on.
    if (!passed.has(by) && tr.waitsFor(id, by)) await tr.yieldSlot(id, by, next);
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

// ── The plan budget check ──

/**
 * The plan budget check (`queues.md#the-window`), once before the first phase: the story's `size` (one phase when it
 * has none) × the phase price must fit under the ceiling with the other slots' forecasts. Over it, the story stops
 * with the window message; there is no trim. A resumed story whose branch main has moved under rebases first, and a
 * held one waits for its hold, then takes main in.
 */
export async function checkPlanBudget(tr: QueueRun, id: string, resumed: boolean): Promise<void> {
  const cwd = tr.deps.worktree(id);
  // A cloud run never rewrites the branch it pushed; the landing's rebase takes main in.
  if (resumed && tr.mode.rebasesOnResume && !tr.deps.git(tr.deps.root, "merge-base", "--is-ancestor", "main", `run/${id}`).ok) {
    if (!tr.deps.git(cwd, "rebase", "main").ok) {
      // The result is ignored on purpose: the stop below follows either way, and a rebase that never started has nothing to abort.
      void tr.deps.git(cwd, "rebase", "--abort");
      await tr.stop(id, "main moved while the runner was stopped, and the run branch does not rebase onto it cleanly");
    }
  }
  // A held story waits for the story it overlaps to merge, then takes main's changes in.
  if (await awaitHold(tr, id, "the plan budget check")) {
    await rebaseOntoMain(tr, id, cwd, "rebase after the hold");
    tr.spend(id);
  }
  await tr.checkStop(id, "the run", true);
  const reading = tr.deps.usage(cwd, `before ${id}.md run`);
  if (!reading) return tr.stop(id, "the usage reading failed before the run");
  const p = pricing(tr);
  const left = phasesLeft(tr.get(id));
  const forecast = forecastStory(p.book, p.owner, left);
  const others = othersLeft(tr, p, id);
  const { ceiling } = tr.limits;
  const told = `${forecast.phases} phase(s) forecast at ${formatPoints(forecast.points)} (${phaseNote(p, forecast.phases)})`;
  if (reading.used + others.points + forecast.points > ceiling) await tr.stop(id, `window: ${told}; the 7-day window is at ${reading.used}%${others.also}, ceiling ${ceiling}%. Resume after the window frees up`);
  tr.deps.log(`run-queue: ${id} plan budget ok: ${told}; 7d ${reading.used}%${others.also}, ceiling ${ceiling}%`);
  tr.apply({ kind: "run-started", id });
}

/** What the runner prices with now: the learned phase price, and the family the phase owner runs on. */
export type Pricing = { book: PriceBook; owner: ModelFamily };

/**
 * The phase price as it stands now, learned from the main checkout's phase lines, with the owner's model resolved
 * from the settings at this read, so turning `fableOverride` on or off changes the next forecast.
 */
export function pricing(tr: QueueRun): Pricing {
  const s = tr.settings;
  return { book: priceBook(readPhaseLines(tr.deps.root)), owner: modelFamily(resolveModel(s.owner.model, s)) ?? "opus" };
}

/** One phase's price in words: `phase price 0.81 pts on opus (default)`. */
export function phaseNote(p: Pricing, phases = 1): string {
  const price = phasePrice(p.book, p.owner);
  return `${phases === 1 ? "" : `${phases} × `}phase price ${formatPoints(price.points)} on ${p.owner}${priceNote(price)}`;
}

/**
 * The phases story `run` is still forecast to run: its `size` less the phases it finished, at least one while it is
 * not done; its `size`, or one with none, before it starts.
 */
export function phasesLeft(run: StoryRun): number {
  const size = run.spec.size ?? 1;
  return Math.max(1, size - finishedOf(run.life).length);
}

/** The other slots' remaining forecasts summed, and the log text naming each one. */
function othersLeft(tr: QueueRun, p: Pricing, id: string): { points: number; also: string } {
  const lefts = tr.otherSlots(id).map((slot) => {
    const left = phasesLeft(tr.get(slot.id));
    return { id: slot.id, left, points: forecastStory(p.book, p.owner, left).points };
  });
  return { points: lefts.reduce((sum, o) => sum + o.points, 0), also: lefts.map((o) => ` plus ${formatPoints(o.points)} left in ${o.id} (${o.left} phase(s))`).join("") };
}
