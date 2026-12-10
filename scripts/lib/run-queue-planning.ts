/**
 * The runner's planning steps (docs/meta/procedures/queues.md#the-loop): the planner's launch and its result, the
 * readiness checks on `main`, the refill plan, and the plan checks and budget before a run. `scripts/run-queue.ts`
 * calls them, with its `QueueRun` passed as `tr`.
 */
import { readFileSync, existsSync, writeFileSync, rmSync } from "node:fs";
import { relative, join } from "node:path";
import { z } from "zod";

import type { QueueRun } from "../run-queue.ts";
import { epicStanding, pruneQuotedItems, REFILL_KIND } from "./backlog-standing.ts";
import { loadBacklog, type Story } from "./backlog.ts";
import { writeStoryFile } from "./backlog-files.ts";
import { CONFIDENCES, type NewPark } from "./backlog-schemas.ts";
import { formatPoints, MODEL_FAMILIES, type ModelFamily, modelFamily } from "./calculated-points.ts";
import {
  conductorPrice,
  fittingPhases,
  forecastPhase,
  forecastPlan,
  planningPrice,
  type PlanningStep,
  planUnitModels,
  priceBook,
  type PriceBook,
  readPhaseLines,
  unitPrice,
} from "./learned-prices.ts";
import type { PlanCheck } from "./plan-check.ts";
import { planFile, epicFile, storyFile } from "./plan-paths.ts";
import { commitChanges, type BranchChange } from "./run-queue-branch-files.ts";
import { type AgentRun, resultPath } from "./run-queue-procs.ts";
import { rebaseOntoMain, syncWorktree } from "./run-queue-phases.ts";
import { type PlanAsk, type PlannerPromptArgs, type PlanPrices, plannerPrompt } from "./run-queue-prompts.ts";
import { resolveModel } from "./run-queue-settings.ts";
import { footprint, mergeSafePatterns, overlapPaths, withoutMergeSafe } from "./run-queue-slots.ts";
import { writeRefillPlan } from "./run-queue-standing.ts";
import { sendCommand } from "./run-queue-store.ts";
import { finishedOf, heldOf, narrow, parkOf, RunError, storyOf, type HoldWhy, type Open, type StoryRun } from "./run-queue-life.ts";
import { planPhases, phaseWave, type Carryover } from "./run-queue-state.ts";
import { unusable } from "./runner-lock.ts";
import { overCap } from "./unit-cap.ts";

/**
 * `small`: the planner judged the whole ticket one phase of units that need no order between them. `overlaps`: the
 * story cannot keep off the footprints of the plans under way in other slots, on `paths`
 * (`runner-parallel-slots.md#3-the-footprint-check`). `decisions`: with `blocked`, the user decisions the plan waits
 * on, each its Markdown with its options, and its recommendation and confidence when the planner gives one; a blocked
 * result with `blocking` alone reads as one decision of that text.
 */
const plannerResultSchema = z
  .object({
    outcome: z.enum(["planned", "blocked"]),
    carryover: z.object({ id: z.string(), part: z.string() }).nullable().optional(),
    small: z.boolean().optional(),
    blocking: z.string().optional(),
    decisions: z.array(z.object({ text: z.string().min(1), recommendation: z.string().nullable().optional(), confidence: z.enum(CONFIDENCES).nullable().optional() })).optional(),
    overlaps: z.boolean().optional(),
    paths: z.array(z.string()).optional(),
  })
  .refine((r) => r.outcome !== "blocked" || (r.decisions?.length ?? 0) > 0 || (r.blocking ?? "").trim() !== "", { message: "a blocked result needs at least one decision", path: ["decisions"] });

/** The planner's result file. A model writes it, so a key the schema does not know is dropped, never refused. */
type PlannerResult = z.infer<typeof plannerResultSchema>;

/** The plan's text in a worktree, ready or active; null once it was deleted. */
export function planText(cwd: string, id: string): string | null {
  const file = planFile(cwd, id);
  return file === null ? null : readFileSync(file, "utf8");
}

/** One planner launch; `resume` goes on with the planner session that wrote the plan (a revision). */
function planner(tr: QueueRun, id: string, ask: PlanAsk, model: string, cwd: string, tag?: string, resume?: string, others?: PlannerPromptArgs["others"]): Promise<AgentRun> {
  const s = tr.settings;
  const prompt = plannerPrompt({
    story: storyOf(tr.get(id)),
    previous: tr.previousId(id),
    settings: { ceiling: tr.limits.ceiling },
    prices: planPrices(pricing(tr, id)),
    unitCap: tr.deps.unitCap,
    ask,
    cwd,
    result: resultPath(cwd, { id, role: "planner", tag }),
    others,
  });
  return tr.deps.agent({ role: "planner", id, tag, model, effort: s.planner.effort, prompt, cwd, ...(resume ? { resume } : {}) });
}

/** Why each phase of the story's plan is over the unit cap; empty when every wave fits. */
function capIssues(tr: QueueRun, cwd: string, id: string): string[] {
  return planPhases(planText(cwd, id) ?? "").flatMap((p) => overCap(p.name, phaseWave(p), tr.deps.unitCap) ?? []);
}

/** Records a session the story started, once: a resumed planner's session is already on record. */
export function queueRunSession(tr: QueueRun, id: string, session: string | null): void {
  if (session) tr.apply({ kind: "session-added", id, session });
}

/** Ends a planner step (planning or a trim), recording its cost with the planner's resolved model. */
function spendPlanner(tr: QueueRun, id: string): void {
  const { entry } = tr.spend(id, false);
  if (entry) tr.apply({ kind: "spend-recorded", id, spent: { ...entry, model: tr.settings.planner.model } });
}

/**
 * The planner's result, read through its schema; null when it wrote none, or a plan it says it wrote is missing. A
 * result that does not parse stops the story, naming the result file (the launch's `tag`) and zod's issue paths.
 */
async function queueRunPlanned(tr: QueueRun, id: string, run: AgentRun, cwd: string, tag?: string): Promise<PlannerResult | null> {
  if (run.result === null) return null;
  const parsed = plannerResultSchema.safeParse(run.result);
  if (!parsed.success) return tr.stop(id, `the planner's result: ${unusable(resultPath(cwd, { id, role: "planner", tag }), parsed.error)}; see ${run.log}`);
  const r = parsed.data;
  if (r.outcome === "planned" && planText(cwd, id) === null) return null;
  return { ...r, overlaps: r.overlaps === true ? true : undefined };
}

/**
 * A blocked result's decisions, numbered from 1 in the order written, each with its recommendation and confidence or
 * null; the result's `blocking` alone is one decision of that text.
 */
function plannerDecisions(r: PlannerResult): NewPark["decisions"] {
  const given = r.decisions?.length ? r.decisions : [{ text: r.blocking ?? "" }];
  return given.map((d, i) => ({ n: i + 1, text: d.text, recommendation: d.recommendation ?? null, confidence: d.confidence ?? null }));
}

/** Plans the story: the planner, then the plan check with one revision, then the carryover story. */
export async function plan(tr: QueueRun, id: string): Promise<void> {
  const { spec } = tr.get(id);
  if (spec.kind === REFILL_KIND) return planRefill(tr, id);
  await tr.checkStop(id, "planning");
  checkReady(tr, id);
  // A park whose decisions are all answered goes once the story's planning starts.
  if (parkOf(tr.get(id).life)?.lifted !== undefined) tr.apply({ kind: "park-cleared", id });
  const since = tr.deps.now();
  const made = await tr.onMain(() => tr.deps.makeWorktree(id));
  if (!made.ok) await tr.stop(id, `could not make the run worktree: ${made.out}`);
  const cwd = tr.deps.worktree(id);
  tr.deps.log(`run-queue: ${id} planning starts; run worktree ${relative(tr.deps.root, cwd)}`);
  // A worktree kept from a park carries no commits, so it catches up with main, where `decide` committed the user's
  // answers.
  // One whose branch has commits of its own refuses the fast-forward and stays as it was.
  // The result is ignored on purpose: a refused fast-forward is that case, and the plan starts from the branch as is.
  void tr.deps.git(cwd, "merge", "--ff-only", "main");
  await syncWorktree(tr, id, cwd);
  const reading = tr.deps.usage(cwd, `before ${id}.md planning`);
  if (!reading) return tr.stop(id, "the usage reading failed before planning");
  tr.begin(id, cwd, "planning", reading, since);
  const budget = plannerBudget(tr, id, reading.used);
  tr.deps.log(`run-queue: ${id} planning: ${budget.text}; waves of at most ${tr.deps.unitCap} unit(s)`);
  const ask: PlanAsk = { mode: "plan", room: budget.room, fresh: budget.fresh };
  const run = await planner(tr, id, ask, tr.settings.planner.model, cwd, undefined, undefined, otherPlans(tr, id));
  queueRunSession(tr, id, run.session);
  const planned = await queueRunPlanned(tr, id, run, cwd);
  if (!planned) return tr.stop(id, `the planner wrote no plan or no result (exit ${run.exit}, log ${run.log})`);
  if (planned.outcome === "blocked") {
    // The planner's decisions park the story, or its epic when it has one, in the backlog's store; nothing goes to main.
    const park: NewPark = { at: tr.deps.now().toISOString(), by: "planner", decisions: plannerDecisions(planned) };
    if (spec.epic === null) await tr.park(id, park);
    else await tr.park(id, park, spec.epic.endsWith(".md") ? spec.epic : `${spec.epic}.md`);
  }
  const result = await queueRunChecked(tr, id, cwd, ask, planned, run.session);
  // Before `accept`, whose status commit then carries what planning used, and the hold.
  spendPlanner(tr, id);
  holdOnFootprint(tr, id, cwd, result);
  await accept(tr, id, cwd, result);
}

/**
 * The stories under way, in a slot or held off one, first taken up before story `id`, in that order: the plans this one
 * keeps off (`QueueRun.earlier`).
 */
function earlierSlots(tr: QueueRun, id: string): StoryRun[] {
  return tr.earlier(id);
}

/** The merge-safe patterns (`mergeSafePatterns`) from the main checkout's `.gitattributes`. */
export function mergeSafe(tr: QueueRun): string[] {
  const file = join(tr.deps.root, ".gitattributes");
  return mergeSafePatterns(existsSync(file) ? readFileSync(file, "utf8") : "");
}

/** The footprint of story `id`'s plan in its run worktree; empty while its plan is not written. */
function planFootprint(tr: QueueRun, id: string): string[] {
  return footprint(planText(tr.deps.worktree(id), id) ?? "");
}

/** The plans under way in the other slots that started earlier, for the planner's prompt; a story whose plan is not written yet is left out. */
function otherPlans(tr: QueueRun, id: string): NonNullable<PlannerPromptArgs["others"]> {
  return earlierSlots(tr, id).flatMap((other) => {
    const file = planFile(tr.deps.worktree(other.id), other.id);
    return file === null ? [] : [{ id: other.id, plan: file, footprint: withoutMergeSafe(footprint(readFileSync(file, "utf8")), mergeSafe(tr)) }];
  });
}

/**
 * The first story under way in an earlier slot whose plan's footprint overlaps `mine`, with the paths that overlap;
 * null when none does. `skip` names stories to pass over.
 */
function firstOverlap(tr: QueueRun, id: string, mine: readonly string[], skip: ReadonlySet<string> = new Set()): { by: string; paths: string[] } | null {
  for (const other of earlierSlots(tr, id)) {
    if (skip.has(other.id)) continue;
    const paths = overlapPaths(mine, planFootprint(tr, other.id), mergeSafe(tr));
    if (paths.length) return { by: other.id, paths };
  }
  return null;
}

/**
 * The footprint check (`runner-parallel-slots.md#3-the-footprint-check`): this checked plan's footprint is compared
 * with each plan under way in a slot that started earlier, and the story is held for the first that overlaps. A
 * planner that reported `overlaps` is held for the first plan its paths touch, or the earliest when they touch none.
 */
function holdOnFootprint(tr: QueueRun, id: string, cwd: string, result: PlannerResult): void {
  const others = earlierSlots(tr, id);
  if (!others.length) return;
  if (result.overlaps) {
    const paths = result.paths ?? [];
    hold(tr, id, firstOverlap(tr, id, paths)?.by ?? others[0]!.id, paths, "overlaps");
    return;
  }
  const found = firstOverlap(tr, id, footprint(planText(cwd, id) ?? ""));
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
  if (why !== "drift") tr.deps.log(`run-queue: ${id} held for ${by}: ${paths.join(", ") || "the planner named no path"}`);
  return true;
}

/**
 * A held story's wait (`queues.md#footprints`): while story `by` is under way (`QueueRun.waitsFor`), the story gives
 * up its slot (`QueueRun.yieldSlot`), and the runner takes it up again once `by` merges; at once when `by` is not under
 * way (done, or parked). When the hold lifts, the plan is checked again against the stories still under way and taken
 * up earlier, and held for the first that overlaps it, until none does. Clears the hold and returns true when there
 * was one.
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
    // Another story under way may overlap the plan too: the hold moves to the first of those still in a slot.
    const mine = [...planFootprint(tr, id), ...(held.why === "overlaps" ? held.paths : [])];
    const again = firstOverlap(tr, id, mine, passed);
    if (again) {
      tr.deps.log(`run-queue: ${id} no longer held for ${by}; ${again.by} is still under way`);
      hold(tr, id, again.by, again.paths, held.why === "overlaps" ? "overlaps" : "footprint");
    } else tr.deps.log(`run-queue: ${id} no longer held for ${by}; going on with ${next}`);
  }
  return true;
}

/**
 * The story is ready to plan (`docs/meta/procedures/backlog.md#ready-and-next`): a story that is not, such as one whose
 * epic is parked, ends its slot here with its blocks and no stop or park, as no decision is due; `next` checks it again
 * at the next pick. A cloud run's story needs no priority, as its launch does not (`cloudReadiness`).
 */
function checkReady(tr: QueueRun, id: string): void {
  const backlog = loadBacklog(tr.deps.root);
  const spec = backlog.stories.find((s) => s.id === id) ?? storyOf(tr.get(id));
  const r = tr.mode.readiness(backlog, spec);
  if (!r.ready) tr.skip(id, `the story is not ready to plan: ${r.blocks.join("; ")}`);
}

/**
 * A refill story's planning (docs/meta/procedures/queues.md#the-loop, step 2), from its story file already on main:
 * its `takenUp`; the run worktree; its plan from the epic's `## Refill` section, committed there; no planner and no
 * plan check. The story is then `planned` as any other.
 */
async function planRefill(tr: QueueRun, id: string): Promise<void> {
  const story = storyOf(tr.get(id));
  // A refill story written by the runner before the `standing` field names its epic in `epic`.
  const standing = story.standing ?? story.epic;
  tr.writeTakenUp(id);
  await tr.checkStop(id, "planning");
  await checkReady(tr, id);
  const made = await tr.onMain(() => tr.deps.makeWorktree(id));
  if (!made.ok) await tr.stop(id, `could not make the run worktree: ${made.out}`);
  const cwd = tr.deps.worktree(id);
  // The result is ignored on purpose: a kept worktree whose branch has its own commits refuses it and stays as it was.
  void tr.deps.git(cwd, "merge", "--ff-only", "main");
  await syncWorktree(tr, id, cwd);
  let plan: { file: string; message: string };
  let pruned: { source: string; removed: number } | null;
  try {
    plan = writeRefillPlan(cwd, story, tr.deps.now().toISOString().slice(0, 10));
    pruned = pruneRefillSource(cwd, standing);
  } catch (e) {
    return tr.stop(id, `could not write the refill plan: ${(e as Error).message}`);
  }
  if (pruned) tr.deps.log(`run-queue: ${id} refill: removed ${pruned.removed} follow-up item(s) a story already quotes`);
  const paths = pruned && existsSync(join(cwd, pruned.source)) ? [plan.file, pruned.source] : [plan.file];
  const add = tr.deps.git(cwd, "add", "--", ...paths);
  const commit = add.ok ? tr.deps.git(cwd, "commit", "-m", plan.message, "--", ...paths) : add;
  if (!commit.ok) return tr.stop(id, `committing the refill plan in the run worktree failed: ${commit.out.trim()}`);
  tr.deps.log(`run-queue: ${id} refill plan written from ${standing}; no planner, no plan check`);
  await accept(tr, id, cwd, { outcome: "planned", carryover: null }, ", refill plan from the epic");
}

/**
 * Removes from the **Source:** file of refill epic `epic` in the run worktree `cwd` each item a story already quotes
 * (`backlog.md#follow-ups`: a `union` merge can bring a removed item back), writing the file when it removed any; null
 * when the epic has no **Source:** line.
 */
function pruneRefillSource(cwd: string, epic: string | null): { source: string; removed: number } | null {
  const file = epic === null ? null : epicFile(cwd, epic);
  const source = file === null ? undefined : epicStanding(readFileSync(file, "utf8"))?.source;
  if (source === undefined) return null;
  const { quoted, text } = pruneQuotedItems(cwd, source);
  if (quoted.length) writeFileSync(join(cwd, source), text);
  return { source, removed: quoted.length };
}

/**
 * The plan check, a script with no model (scripts/lib/plan-check.ts), with one revision by the planner session
 * `session` (a fresh one when it is empty) when it finds an issue; stops on issues that outlast the revision.
 * A note alone holds nothing back: it is logged, and goes to the planner only beside an issue.
 */
async function queueRunChecked(tr: QueueRun, id: string, cwd: string, ask: PlanAsk, first: PlannerResult, session: string): Promise<PlannerResult> {
  let result = first;
  // No stop is checked here: planning is one step, and a stop between the planner and `accept` would lose the plan.
  for (let round = 0; ; round++) {
    const found = planCheck(tr, cwd, id, ask.room);
    tr.deps.log(`run-queue: ${id} plan check round ${round + 1}: ${found.issues.length ? `revise (${found.issues.length} issue(s))` : "pass"}${found.notes.length ? `, ${found.notes.length} note(s)` : ""}`);
    if (!found.issues.length) {
      for (const note of found.notes) tr.deps.log(`run-queue: ${id} plan check note: ${note}`);
      return result;
    }
    if (round >= 1) await tr.stop(id, `the plan still fails the plan check after one revision: ${found.issues.join("; ")}`);
    tr.deps.log(`run-queue: ${id} planner revising the plan`);
    const revise: PlanAsk = { mode: "revise", room: ask.room, fresh: ask.fresh, issues: [...found.issues, ...found.notes], resumed: !!session };
    const run = await planner(tr, id, revise, tr.settings.planner.model, cwd, "revise", session || undefined);
    queueRunSession(tr, id, run.session);
    const r = await queueRunPlanned(tr, id, run, cwd, "revise");
    if (!r || r.outcome !== "planned") return tr.stop(id, `the planner's revision failed (log ${run.log})`);
    result = { ...r, carryover: r.carryover === undefined ? result.carryover : r.carryover, small: r.small === undefined ? result.small : r.small, overlaps: r.overlaps ?? result.overlaps, paths: r.paths ?? result.paths };
  }
}

/**
 * What the plan check finds: a plan whose forecast (no planning price) is over the planner's room, a wave over the
 * unit cap, and the script's own issues and notes.
 */
function planCheck(tr: QueueRun, cwd: string, id: string, room: number): PlanCheck {
  const text = planText(cwd, id) ?? "";
  const p = pricing(tr, id);
  const models = phaseModels(p, text, planPhases(text).map((phase) => phase.name));
  const forecast = forecastPlan(p.book, p.conductor, models, null);
  const over = forecast > room ? [`the plan forecasts at ${formatPoints(forecast)} (${modelsNote(p, models, false)}), over the room of ${formatPoints(room)}: hand the rest back as a carryover story`] : [];
  const found = tr.deps.planCheck(cwd, id);
  return { issues: [...over, ...capIssues(tr, cwd, id), ...found.issues], notes: found.notes };
}

/** Whether story `run`'s plan is a small one. */
function isSmall(run: StoryRun): boolean {
  return "small" in run.life && run.life.small === true;
}

/**
 * Takes a checked plan: its phases, and its carryover story, written in the run worktree and committed on the run
 * branch, so its file reaches `main` with the run's merge. A plan the planner calls small counts as small only when
 * it is one phase with nothing handed back.
 */
async function accept(tr: QueueRun, id: string, cwd: string, result: PlannerResult, what = ""): Promise<void> {
  const phases = planPhases(planText(cwd, id) ?? "");
  if (!phases.length) await tr.stop(id, "the plan has no phase list `npm run brief` can read");
  const small = !!result.small && phases.length === 1 && !result.carryover;
  let note = `${phases.length} phase(s)${what}${small ? ", a small story" : ""}`;
  let carryover: string | undefined;
  let priority: number | null = null;
  if (result.carryover?.id && result.carryover.part) {
    const added = writeCarryover(cwd, storyOf(tr.get(id)), result.carryover, tr.deps.root);
    const failed = commitChanges((at, ...args) => tr.deps.git(at, ...args), cwd, [added.change], `${id}: carryover story ${added.story.id}`);
    if (failed !== null) {
      // The file is taken back, so a plan made again finds the id free.
      rmSync(join(cwd, added.change.path), { force: true });
      await tr.stop(id, `committing the carryover story \`${added.change.path}\` on run/${id} failed: ${failed}`);
    }
    note += `, carryover story written as ${added.story.id}`;
    carryover = added.story.id;
    priority = added.story.priority;
  }
  tr.apply({ kind: "planned", id, phases: phases.map((p) => p.name), small, ...(carryover === undefined ? {} : { carryover }) });
  // The carryover has no record until its parent is done: its priority waits on the parent's record until then.
  if (carryover !== undefined && priority !== null) sendCommand(tr.deps.root, { kind: "priority-staged", id, story: carryover, value: priority }, "runner-carryover");
  tr.deps.log(`run-queue: planned ${id}: ${note}`);
  // A cloud run pushes the plan and its carryover story (a refill's plan too) before the first phase.
  tr.mode.push(tr, id);
}

/** The plan budget check; trims the plan once when part of it would fit, and stops when not even one phase does. A small story skips it. */
export async function checkPlanBudget(tr: QueueRun, id: string, resumed: boolean): Promise<void> {
  const cwd = tr.deps.worktree(id);
  // A cloud run never rewrites the branch it pushed; the landing's rebase takes main in.
  if (resumed && tr.mode.rebasesOnResume && !tr.deps.git(tr.deps.root, "merge-base", "--is-ancestor", "main", `run/${id}`).ok) {
    if (!tr.deps.git(cwd, "rebase", "main").ok) {
      // The result is ignored on purpose: the stop below follows either way, and a rebase that never started has nothing to abort.
      void tr.deps.git(cwd, "rebase", "--abort");
      await tr.stop(id, "main moved while the runner was stopped, and the plan does not rebase onto it cleanly");
    }
    await recheck(tr, id, cwd);
  }
  // A held plan waits for the story it overlaps to merge, then takes main's changes in and passes the plan check again.
  if (await awaitHold(tr, id, "the plan budget check")) {
    await rebaseOntoMain(tr, id, cwd, "rebase after the hold");
    tr.spend(id);
    await recheck(tr, id, cwd);
  }
  // A small story's one phase starts at once: the phase budget check before it is the only window check it gets.
  if (isSmall(tr.get(id))) {
    await tr.checkStop(id, "the run", true);
    tr.deps.log(`run-queue: ${id} is a small story: its one phase runs with no plan budget check`);
  }
  for (; !isSmall(tr.get(id)); ) {
    await tr.checkStop(id, "the run", true);
    const reading = tr.deps.usage(cwd, `before ${id}.md run`);
    if (!reading) return tr.stop(id, "the usage reading failed before the run");
    const mine = narrow(tr.get(id), "planned");
    const phases = mine.life.phases;
    // The forecast prices the plan as it stands; its planning is in the reading already.
    const p = pricing(tr, id);
    const models = phaseModels(p, planText(cwd, id) ?? "", phases);
    const forecast = forecastPlan(p.book, p.conductor, models, null);
    // The plans under way in the other slots will spend their remaining forecasts in the same window.
    const others = othersLeft(tr, p, id);
    const { ceiling } = tr.limits;
    const told = `${phases.length} phase(s) forecast at ${formatPoints(forecast)} (${modelsNote(p, models, false)})`;
    if (reading.used + others.points + forecast <= ceiling) {
      tr.deps.log(`run-queue: ${id} plan budget ok: ${told}; 7d ${reading.used}%${others.also}, ceiling ${ceiling}%`);
      break;
    }
    const why = `${told}; the 7-day window is at ${reading.used}%${others.also}, ceiling ${ceiling}%`;
    const room = ceiling - reading.used - others.points;
    const fit = fittingPhases(models.map((units) => forecastPhase(p.book, p.conductor, units).points), room);
    if (fit < 1 || mine.life.trimmed) await tr.stop(id, `window: ${why}. The plan is kept; resume after the window frees up`);
    tr.apply({ kind: "plan-trimmed", id });
    tr.deps.log(`run-queue: ${id} plan over budget (${why}); trimming to the ${fit} phase(s) that fit the room of ${formatPoints(room)}`);
    tr.begin(id, cwd, "trim");
    const run = await planner(tr, id, { mode: "trim", room, fresh: false, issues: [why] }, tr.settings.planner.model, cwd, "trim");
    queueRunSession(tr, id, run.session);
    const r = await queueRunPlanned(tr, id, run, cwd, "trim");
    if (!r || r.outcome !== "planned") return tr.stop(id, `the planner could not trim the plan (log ${run.log})`);
    const checked = await queueRunChecked(tr, id, cwd, { mode: "plan", room, fresh: false }, r, run.session);
    spendPlanner(tr, id);
    await accept(tr, id, cwd, checked);
  }
  tr.apply({ kind: "run-started", id });
}

/** The plan check again, after main moved under a planned story. */
async function recheck(tr: QueueRun, id: string, cwd: string): Promise<void> {
  const before = tr.deps.usage(cwd, `before ${id}.md plan check`);
  tr.begin(id, cwd, "plan check", before);
  const budget = plannerBudget(tr, id, before?.used ?? 0);
  tr.deps.log(`run-queue: ${id} plan check: ${budget.text}`);
  // The planner's session read the tree before main moved, so a revision here starts a fresh one.
  const r = await queueRunChecked(tr, id, cwd, { mode: "plan", room: budget.room, fresh: budget.fresh }, { outcome: "planned", small: isSmall(tr.get(id)) }, "");
  tr.spend(id);
  await accept(tr, id, cwd, r);
}

// ── Forecasts ──

/** What the runner prices a plan with now: the learned prices, and the families the conductor and the planner run on. */
type Pricing = { book: PriceBook; conductor: ModelFamily; planner: ModelFamily; fableOverride: boolean };

/**
 * The prices as they stand now: learned from the main checkout's phase lines and every story's planning steps,
 * oldest story first (by when it was taken up), with the conductor's and the planner's models resolved from the
 * settings at this read, so turning `fableOverride` on or off changes the next forecast.
 */
function pricing(tr: QueueRun, id: string): Pricing {
  const s = tr.settings;
  const runs = [tr.get(id), ...tr.others(id)].sort((a, b) => (a.life.takenUp ?? "").localeCompare(b.life.takenUp ?? ""));
  const planning: PlanningStep[] = runs.flatMap((r) =>
    (r.life.spent ?? []).filter((e) => e.step === "planning").map((e) => ({ ...(e.usd === undefined ? {} : { usd: e.usd }), ...(e.model === undefined ? {} : { model: e.model }) })),
  );
  const family = (model: string): ModelFamily => modelFamily(resolveModel(model, s)) ?? "opus";
  return { book: priceBook(readPhaseLines(tr.deps.root), planning), conductor: family("opus"), planner: family(s.planner.model), fableOverride: s.fableOverride };
}

/** The prices the planner's prompt states: a unit by the model its agent line names, priced on the model it runs on, and the conductor. */
function planPrices(p: Pricing): PlanPrices {
  const units = MODEL_FAMILIES.map((model) => {
    const runsOn = modelFamily(resolveModel(model, p)) ?? model;
    return { model, runsOn, points: unitPrice(p.book, runsOn).points };
  });
  return { units, conductor: { model: p.conductor, points: conductorPrice(p.book, p.conductor).points } };
}

/** The unit families of each phase named, its wave then its tail; none for a phase the plan does not list. */
function phaseModels(p: Pricing, text: string, phases: string[]): ModelFamily[][] {
  return phases.map((phase) => planUnitModels(text, phase, p.fableOverride));
}

/** The models a forecast prices for: `conductor fable, 5 unit(s): fable×3, sonnet×2`, and the planner's when it counts. */
function modelsNote(p: Pricing, phases: ModelFamily[][], planning: boolean): string {
  const units = phases.flat();
  const groups = MODEL_FAMILIES.map((f) => ({ f, n: units.filter((u) => u === f).length }))
    .filter((g) => g.n > 0)
    .map((g) => `${g.f}×${g.n}`);
  return `conductor ${p.conductor}, ${units.length} unit(s)${groups.length ? `: ${groups.join(", ")}` : ""}${planning ? `, planning ${p.planner}` : ""}`;
}

/** Story `id`'s remaining forecast: the phases its plan has not done, plus the planning price while it has no plan yet. */
function remaining(tr: QueueRun, p: Pricing, id: string): { points: number; note: string } {
  const run = tr.get(id);
  const planned = "phases" in run.life && run.life.phases !== undefined;
  const finished = finishedOf(run.life);
  const left = "phases" in run.life ? (run.life.phases ?? []).filter((phase) => !finished.includes(phase)) : [];
  const models = left.length ? phaseModels(p, planText(tr.deps.worktree(id), id) ?? "", left) : [];
  return { points: forecastPlan(p.book, p.conductor, models, planned ? null : p.planner), note: modelsNote(p, models, !planned) };
}

/** The other slots' remaining forecasts summed, and the log text naming each one over 0 with its models. */
function othersLeft(tr: QueueRun, p: Pricing, id: string): { points: number; also: string } {
  const lefts = tr
    .otherSlots(id)
    .map((slot) => ({ id: slot.id, ...remaining(tr, p, slot.id) }))
    .filter((o) => o.points > 0);
  return { points: lefts.reduce((sum, o) => sum + o.points, 0), also: lefts.map((o) => ` plus ${formatPoints(o.points)} left in ${o.id}'s plan (${o.note})`).join("") };
}

/**
 * The planner's budget: the room under the ceiling in calculated points, once the reading `used`, the other slots'
 * remaining forecasts and the planning price on the planner's model are taken off. When that holds less than one
 * phase of one unit on the conductor's model, the planner plans for a fresh window (`fresh`), with the ceiling less
 * the planning price, and the plan budget check then stops the runner before the run. `text` is the log's account.
 */
function plannerBudget(tr: QueueRun, id: string, used: number): { room: number; fresh: boolean; text: string } {
  const p = pricing(tr, id);
  const others = othersLeft(tr, p, id);
  const { ceiling } = tr.limits;
  const planning = planningPrice(p.book, p.planner).points;
  const room = ceiling - (used + others.points) - planning;
  const told = `7d ${used}%${others.also}, ceiling ${ceiling}%, planning ${formatPoints(planning)} on ${p.planner}`;
  if (room >= forecastPhase(p.book, p.conductor, [p.conductor]).points) return { room, fresh: false, text: `${told}: a room of ${formatPoints(room)}` };
  const fresh = ceiling - planning;
  return { room: fresh, fresh: true, text: `${told}: less than one phase (conductor ${p.conductor}, 1 unit) fits, so a fresh window's room of ${formatPoints(fresh)}` };
}

/** The phase costs the other stories recorded, for the phase forecast. */
export function earlierCosts(tr: QueueRun, id: string) {
  return tr.others(id).flatMap((e) => ("costs" in e.life ? (e.life.costs ?? []) : []));
}

/**
 * Writes the carryover story of `parent` (`docs/meta/procedures/backlog.md#carryover-stories`) as a story file in the
 * run worktree `cwd`, where the caller commits it, so it reaches `main` with the run's merge: the parent's epic (none
 * for a lone parent), `from` and `after` naming the parent, and the planner's words as its body, with a lone parent's
 * **Design authority:** line, which a lone story needs to be ready. The parent's `reload` and `global` carry over,
 * since the rest of a part touches what its first plan touched. An id taken in the run worktree or in the checkout at
 * `main` gets `-2`, `-3`, … Returns the story, with the parent's priority, which the file does not hold, and the
 * file as the change the caller commits.
 */
export function writeCarryover(cwd: string, parent: Story, carryover: Carryover, main = cwd): { story: Story; change: BranchChange & { kind: "write" } } {
  const taken = (id: string): boolean => [cwd, main].some((root) => existsSync(storyFile(root, id)));
  let id = carryover.id;
  for (let n = 2; taken(id); n++) id = `${carryover.id}-${n}`;
  const authority = parent.epic === null ? parent.body.match(/^\*\*Design authority:\*\*.*$/m)?.[0] : undefined;
  const body = `${carryover.part.trim()}\n${authority ? `\n${authority}\n` : ""}`;
  const marks = { ...(parent.reload ? { reload: true } : {}), ...(parent.global ? { global: true } : {}) };
  const front = { id, epic: parent.epic, after: [parent.id], related: [], from: parent.id, size: null, defer_until: null, ...marks, body };
  const path = writeStoryFile(cwd, { ...front, done: false });
  return { story: { ...front, status: "todo", priority: parent.priority }, change: { kind: "write", path: relative(cwd, path), content: readFileSync(path, "utf8") } };
}
