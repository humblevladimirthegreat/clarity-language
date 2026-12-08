/**
 * The runner's planning steps (docs/meta/procedures/queues.md#the-loop): the planner's launch and its result, the
 * readiness checks on `main`, the refill plan, and the plan checks and budget before a run. `scripts/run-queue.ts`
 * calls them, with its `QueueRun` passed as `tr`.
 */
import { readFileSync, existsSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { relative, join } from "node:path";
import { z } from "zod";

import type { QueueRun } from "../run-queue.ts";
import { REFILL_KIND } from "./backlog-standing.ts";
import { cloudReadiness, parseStoryText, writeStory, readStory, loadBacklog, readiness } from "./backlog.ts";
import type { PlanCheck } from "./plan-check.ts";
import { planFile, EPICS_READY_DIR, EPICS_REFINING_DIR, storyFile } from "./plan-paths.ts";
import { type AgentRun, resultPath } from "./run-queue-procs.ts";
import { rebaseOntoMain } from "./run-queue-phases.ts";
import { type PlanAsk, type PlannerPromptArgs, plannerPrompt } from "./run-queue-prompts.ts";
import { footprint, mergeSafePatterns, overlapPaths, withoutMergeSafe } from "./run-queue-slots.ts";
import { writeRefillStory, writeRefillPlan } from "./run-queue-standing.ts";
import { type StoryRun, planPhases, phaseWave, plannerBudget, writeCarryover, planBudgetCheck, points } from "./run-queue-state.ts";
import { unusable } from "./runner-lock.ts";
import { overCap } from "./unit-cap.ts";

/**
 * `small`: the planner judged the whole ticket one phase of units that need no order between them. `overlaps`: the
 * story cannot keep off the footprints of the plans under way in other slots, on `paths`
 * (`runner-parallel-slots.md#3-the-footprint-check`).
 */
const plannerResultSchema = z.object({
  outcome: z.enum(["planned", "blocked"]),
  carryover: z.object({ id: z.string(), part: z.string() }).nullable().optional(),
  small: z.boolean().optional(),
  blocking: z.string().optional(),
  overlaps: z.boolean().optional(),
  paths: z.array(z.string()).optional(),
});

/** The planner's result file. A model writes it, so a key the schema does not know is dropped, never refused. */
type PlannerResult = z.infer<typeof plannerResultSchema>;

/** The plan's text in a worktree, ready or active; null once it was deleted. */
export function planText(cwd: string, id: string): string | null {
  const file = planFile(cwd, id);
  return file === null ? null : readFileSync(file, "utf8");
}

/** One planner launch; `resume` goes on with the planner session that wrote the plan (a revision). */
function planner(tr: QueueRun, story: StoryRun, ask: PlanAsk, model: string, cwd: string, tag?: string, resume?: string, others?: PlannerPromptArgs["others"]): Promise<AgentRun> {
  const s = tr.settings;
  const prompt = plannerPrompt({
    story: story.spec,
    previous: tr.previousId(story),
    settings: { ...s, ...tr.limits },
    unitCap: tr.deps.unitCap,
    ask,
    cwd,
    result: resultPath(cwd, { id: story.id, role: "planner", tag }),
    others,
  });
  return tr.deps.agent({ role: "planner", id: story.id, tag, model, effort: s.planner.effort, prompt, cwd, ...(resume ? { resume } : {}) });
}

/** Why each phase of the story's plan is over the unit cap; empty when every wave fits. */
function capIssues(tr: QueueRun, cwd: string, id: string): string[] {
  return planPhases(planText(cwd, id) ?? "").flatMap((p) => overCap(p.name, phaseWave(p), tr.deps.unitCap) ?? []);
}

/** Records a session the story started, once: a resumed planner's session is already on record. */
export function queueRunSession(tr: QueueRun, story: StoryRun, session: string | null): void {
  if (!session || story.sessions?.includes(session)) return;
  (story.sessions ??= []).push(session);
}

/**
 * The planner's result, read through its schema; null when it wrote none, or a plan it says it wrote is missing. A
 * result that does not parse stops the story, naming the result file (the launch's `tag`) and zod's issue paths.
 */
async function queueRunPlanned(tr: QueueRun, story: StoryRun, run: AgentRun, cwd: string, tag?: string): Promise<PlannerResult | null> {
  if (run.result === null) return null;
  const parsed = plannerResultSchema.safeParse(run.result);
  if (!parsed.success) return tr.stop(story, `the planner's result: ${unusable(resultPath(cwd, { id: story.id, role: "planner", tag }), parsed.error)}; see ${run.log}`);
  const r = parsed.data;
  if (r.outcome === "planned" && planText(cwd, story.id) === null) return null;
  return { ...r, overlaps: r.overlaps === true ? true : undefined };
}

/** Plans the story: the planner, then the plan check with one revision, then the carryover story. */
export async function plan(tr: QueueRun, story: StoryRun): Promise<void> {
  if (story.spec.kind === REFILL_KIND) return planRefill(tr, story);
  await tr.checkStop(story, "planning");
  await checkReady(tr, story);
  const since = tr.deps.now();
  const made = await tr.onMain(() => tr.deps.makeWorktree(story.id));
  if (!made.ok) await tr.stop(story, `could not make the run worktree: ${made.out}`);
  const cwd = tr.deps.worktree(story.id);
  tr.deps.log(`run-queue: ${story.id} planning starts; run worktree ${relative(tr.deps.root, cwd)}`);
  // A worktree kept from a blocked stop carries no commits, so it catches up with the user's answer on main.
  // One whose branch has commits of its own refuses the fast-forward and stays as it was.
  // The result is ignored on purpose: a refused fast-forward is that case, and the plan starts from the branch as is.
  void tr.deps.git(cwd, "merge", "--ff-only", "main");
  const reading = tr.deps.usage(cwd, `before ${story.id}.md planning`);
  if (!reading) return tr.stop(story, "the usage reading failed before planning");
  tr.begin(story, cwd, "planning", reading, since);
  const budget = plannerBudget(reading.used, tr.limits);
  tr.deps.log(`run-queue: ${story.id} planning: 7d ${reading.used}%, at most ${budget.maxPhases} phase(s) of at most ${tr.deps.unitCap} unit(s)`);
  const ask: PlanAsk = { mode: "plan", ...budget };
  const run = await planner(tr, story, ask, tr.settings.planner.model, cwd, undefined, undefined, otherPlans(tr, story));
  queueRunSession(tr, story, run.session);
  const planned = await queueRunPlanned(tr, story, run, cwd);
  if (!planned) return tr.stop(story, `the planner wrote no plan or no result (exit ${run.exit}, log ${run.log})`);
  if (planned.outcome === "blocked") {
    const where = story.spec.epic === null ? await decisionOnMain(tr, story, cwd) : await refiningOnMain(tr, story, story.spec.epic, cwd);
    await tr.stop(story, `blocking decision before the first phase, in the Open decisions of \`${where}\` on main: ${planned.blocking ?? "see the planner's log"}`, true);
  }
  const result = await queueRunChecked(tr, story, cwd, ask, planned, run.session);
  // Before `accept`, whose status commit then carries what planning used, and the hold.
  tr.spend(story);
  holdOnFootprint(tr, story, cwd, result);
  await accept(tr, story, cwd, result);
}

/**
 * The stories under way, in a slot or held off one, first taken up before `story`, in that order: the plans this one
 * keeps off (`QueueRun.earlier`).
 */
function earlierSlots(tr: QueueRun, story: StoryRun): StoryRun[] {
  return tr.earlier(story);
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
function otherPlans(tr: QueueRun, story: StoryRun): NonNullable<PlannerPromptArgs["others"]> {
  return earlierSlots(tr, story).flatMap((other) => {
    const file = planFile(tr.deps.worktree(other.id), other.id);
    return file === null ? [] : [{ id: other.id, plan: file, footprint: withoutMergeSafe(footprint(readFileSync(file, "utf8")), mergeSafe(tr)) }];
  });
}

/**
 * The first story under way in an earlier slot whose plan's footprint overlaps `mine`, with the paths that overlap;
 * null when none does. `skip` names stories to pass over.
 */
function firstOverlap(tr: QueueRun, story: StoryRun, mine: readonly string[], skip: ReadonlySet<string> = new Set()): { by: string; paths: string[] } | null {
  for (const other of earlierSlots(tr, story)) {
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
function holdOnFootprint(tr: QueueRun, story: StoryRun, cwd: string, result: PlannerResult): void {
  const others = earlierSlots(tr, story);
  if (!others.length) return;
  if (result.overlaps) {
    const paths = result.paths ?? [];
    hold(tr, story, firstOverlap(tr, story, paths)?.by ?? others[0]!.id, paths, "overlaps");
    return;
  }
  const found = firstOverlap(tr, story, footprint(planText(cwd, story.id) ?? ""));
  if (found) hold(tr, story, found.by, found.paths, "footprint");
}

/**
 * Holds `story` for story `by`, on `paths`, and saves it; returns whether it did. A hold that would close a loop
 * (`QueueRun.holdLoop`: `by` waits, directly or through others, for `story`) is refused and logged, and the story goes
 * on: the merge lock merges the stories one at a time, and the later rebase, with the run merger, takes the other in.
 */
export function hold(tr: QueueRun, story: StoryRun, by: string, paths: string[], why: NonNullable<StoryRun["held"]>["why"]): boolean {
  const loop = tr.holdLoop(story.id, by);
  if (loop) {
    tr.deps.log(`run-queue: ${story.id} not held for ${by}: ${[...loop, story.id].join(" waits for ")}, so a hold would wait forever; the merges take turns and a rebase settles ${paths.join(", ") || "the overlap"}`);
    return false;
  }
  story.held = { by, paths, why, at: tr.deps.now().toISOString().slice(0, 10) };
  tr.save(story);
  if (why !== "drift") tr.deps.log(`run-queue: ${story.id} held for ${by}: ${paths.join(", ") || "the planner named no path"}`);
  return true;
}

/**
 * A held story's wait (`queues.md#footprints`): while story `by` is under way (`QueueRun.waitsFor`), the story gives
 * up its slot (`QueueRun.yieldSlot`), and the runner takes it up again once `by` merges; at once when `by` is not under
 * way (done, or parked). When the hold lifts, the plan is checked again against the stories still under way and taken
 * up earlier, and held for the first that overlaps it, until none does. Clears the hold and returns true when there
 * was one.
 */
export async function awaitHold(tr: QueueRun, story: StoryRun, next: string): Promise<boolean> {
  if (!story.held) return false;
  // Stories taken up together on --resume start in one synchronous `fill`: by the next turn, `by` is in its slot.
  await Promise.resolve();
  // The stories whose hold has lifted: a slot that just ended stays in `busy` until the run loop takes it out.
  const passed = new Set<string>();
  for (let held: StoryRun["held"] = story.held; held; held = story.held) {
    const by = held.by;
    // `hold` refuses a hold that closes a loop, so two stories held for each other come only from state files written
    // otherwise (by hand, or before that check); they would wait forever: the one that gets here goes on.
    if (!passed.has(by) && tr.waitsFor(story, by)) await tr.yieldSlot(story, by, next);
    passed.add(by);
    await tr.checkStop(story, next);
    delete story.held;
    tr.save(story);
    // Another story under way may overlap the plan too: the hold moves to the first of those still in a slot.
    const mine = [...planFootprint(tr, story.id), ...(held.why === "overlaps" ? held.paths : [])];
    const again = firstOverlap(tr, story, mine, passed);
    if (again) {
      tr.deps.log(`run-queue: ${story.id} no longer held for ${by}; ${again.by} is still under way`);
      hold(tr, story, again.by, again.paths, held.why === "overlaps" ? "overlaps" : "footprint");
    } else tr.deps.log(`run-queue: ${story.id} no longer held for ${by}; going on with ${next}`);
  }
  return true;
}

/**
 * A blocked planner's epic moves to refining/ on main, with the Open decisions the planner wrote in the run
 * worktree, in one commit of those two paths alone; the run branch carries neither, so the planner's edit is
 * undone there. Returns the epic's new path.
 */
async function refiningOnMain(tr: QueueRun, story: StoryRun, epic: string, cwd: string): Promise<string> {
  const name = epic.endsWith(".md") ? epic : `${epic}.md`;
  const from = `${EPICS_READY_DIR}/${name}`;
  const to = `${EPICS_REFINING_DIR}/${name}`;
  const edited = join(cwd, from);
  if (!existsSync(edited)) await tr.stop(story, `the planner reported a blocking decision but \`${from}\` is not in the run worktree; read the planner's log`);
  const root = tr.deps.root;
  const refused = await tr.onMain(() => {
    const was = readFileSync(join(root, from), "utf8");
    const there = existsSync(join(root, to)) ? readFileSync(join(root, to), "utf8") : null;
    mkdirSync(join(root, EPICS_REFINING_DIR), { recursive: true });
    writeFileSync(join(root, to), readFileSync(edited, "utf8"));
    rmSync(join(root, from));
    const failed = commitOnMain(tr, `${story.id}: ${name} waits on a user decision, moved to refining`, [from, to]);
    if (failed === null) return null;
    // A refused move leaves main as it was: the epic back in ready/, refining/ as it was, neither path staged.
    writeFileSync(join(root, from), was);
    if (there === null) rmSync(join(root, to));
    else writeFileSync(join(root, to), there);
    return failed + unstage(tr, [from, to]);
  });
  if (refused !== null) await tr.stop(story, `the planner reported a blocking decision, but moving \`${from}\` to refining/ on main failed: ${refused}`);
  const undone = tr.deps.git(cwd, "checkout", "--", from);
  if (!undone.ok) await tr.stop(story, `\`${from}\` moved to refining/ on main, but undoing the planner's edit of \`${from}\` in the run worktree failed: ${undone.out.trim()}`);
  return to;
}

/** `git add` and `git commit` of `paths` alone in the main checkout; null when both pass, else git's message. */
function commitOnMain(tr: QueueRun, message: string, paths: string[]): string | null {
  const add = tr.gitMain("add", "--", ...paths);
  if (!add.ok) return add.out.trim();
  const commit = tr.gitMain("commit", "-m", message, "--", ...paths);
  return commit.ok ? null : commit.out.trim();
}

/** Unstages `paths` in the main checkout after a refused commit: empty when it did, else a note to add to the stop. */
function unstage(tr: QueueRun, paths: string[]): string {
  const reset = tr.gitMain("reset", "-q", "--", ...paths);
  return reset.ok ? "" : `; unstaging ${paths.join(", ")} failed too: ${reset.out.trim()}`;
}

/**
 * A blocked planner's lone story: the decision the planner wrote into the story's body in the run worktree goes
 * into the story's body on main, in a commit of that file alone, where it keeps the story from being ready; the run
 * branch's copy is undone. Returns the story file's path.
 */
async function decisionOnMain(tr: QueueRun, story: StoryRun, cwd: string): Promise<string> {
  const root = tr.deps.root;
  const rel = relative(root, storyFile(root, story.id));
  const edited = join(cwd, rel);
  let body: string | null = null;
  try {
    body = parseStoryText(readFileSync(edited, "utf8")).body;
  } catch {
    body = null;
  }
  if (body === null || body === story.spec.body) return tr.stop(story, `the planner reported a blocking decision but did not write it into \`${rel}\` in the run worktree; read the planner's log`);
  const refused = await tr.onMain(() => {
    const was = readFileSync(join(root, rel), "utf8");
    writeStory(root, { ...readStory(root, story.id), body });
    const failed = commitOnMain(tr, `${story.id}: waits on a user decision, in its body`, [rel]);
    if (failed === null) {
      story.spec.body = body;
      return null;
    }
    // A refused commit leaves the story file on main as it was, so the stop's own commit does not carry the decision.
    writeFileSync(join(root, rel), was);
    return failed + unstage(tr, [rel]);
  });
  if (refused !== null) await tr.stop(story, `the planner reported a blocking decision, but writing the decision into \`${rel}\` on main failed: ${refused}`);
  const undone = tr.deps.git(cwd, "checkout", "--", rel);
  if (!undone.ok) await tr.stop(story, `the decision is in \`${rel}\` on main, but undoing the planner's edit of \`${rel}\` in the run worktree failed: ${undone.out.trim()}`);
  return rel;
}

/**
 * The story is ready to plan (`docs/meta/procedures/backlog.md#ready-and-next`): a resumed story whose epic is still in
 * refining/, or whose decision is still open, stops here with its blocks. A cloud run's story needs no priority, as
 * its launch does not (`cloudReadiness`).
 */
async function checkReady(tr: QueueRun, story: StoryRun): Promise<void> {
  const backlog = loadBacklog(tr.deps.root);
  const spec = backlog.stories.find((s) => s.id === story.id) ?? story.spec;
  const r = tr.single === story.id ? cloudReadiness(backlog, spec) : readiness(backlog, spec);
  if (!r.ready) await tr.stop(story, `the story is not ready to plan: ${r.blocks.join("; ")}`, true);
}

/**
 * A refill story's planning (docs/meta/procedures/queues.md#the-loop, step 2): its story file, committed alone on main
 * when it starts; the run worktree; its plan from the epic's `## Refill` section, committed there; no planner and no
 * plan check. The story is then `planned` as any other.
 */
async function planRefill(tr: QueueRun, story: StoryRun): Promise<void> {
  const { written, refused } = await tr.onMain(() => {
    const w = writeRefillStory(tr.deps.root, story.spec);
    return { written: w, refused: w ? commitOnMain(tr, w.message, [w.file]) : null };
  });
  if (refused !== null) await tr.stop(story, `committing the refill story on main failed: ${refused}`);
  if (written) tr.deps.log(`run-queue: refill story ${story.id} written for ${story.spec.epic}`);
  await tr.checkStop(story, "planning");
  await checkReady(tr, story);
  const made = await tr.onMain(() => tr.deps.makeWorktree(story.id));
  if (!made.ok) await tr.stop(story, `could not make the run worktree: ${made.out}`);
  const cwd = tr.deps.worktree(story.id);
  // The result is ignored on purpose: a kept worktree whose branch has its own commits refuses it and stays as it was.
  void tr.deps.git(cwd, "merge", "--ff-only", "main");
  let plan: { file: string; message: string };
  try {
    plan = writeRefillPlan(cwd, story.spec, tr.deps.now().toISOString().slice(0, 10));
  } catch (e) {
    return tr.stop(story, `could not write the refill plan: ${(e as Error).message}`);
  }
  const add = tr.deps.git(cwd, "add", "--", plan.file);
  const commit = add.ok ? tr.deps.git(cwd, "commit", "-m", plan.message, "--", plan.file) : add;
  if (!commit.ok) return tr.stop(story, `committing the refill plan in the run worktree failed: ${commit.out.trim()}`);
  tr.deps.log(`run-queue: ${story.id} refill plan written from ${story.spec.epic}; no planner, no plan check`);
  await accept(tr, story, cwd, { outcome: "planned", carryover: null }, ", refill plan from the epic");
}

/**
 * The plan check, a script with no model (scripts/lib/plan-check.ts), with one revision by the planner session
 * `session` (a fresh one when it is empty) when it finds an issue; stops on issues that outlast the revision.
 * A note alone holds nothing back: it is logged, and goes to the planner only beside an issue.
 */
async function queueRunChecked(tr: QueueRun, story: StoryRun, cwd: string, ask: PlanAsk, first: PlannerResult, session: string): Promise<PlannerResult> {
  let result = first;
  for (let round = 0; ; round++) {
    await tr.checkStop(story, "the plan check");
    const found = planCheck(tr, cwd, story.id, ask.maxPhases);
    tr.deps.log(`run-queue: ${story.id} plan check round ${round + 1}: ${found.issues.length ? `revise (${found.issues.length} issue(s))` : "pass"}${found.notes.length ? `, ${found.notes.length} note(s)` : ""}`);
    if (!found.issues.length) {
      for (const note of found.notes) tr.deps.log(`run-queue: ${story.id} plan check note: ${note}`);
      return result;
    }
    if (round >= 1) await tr.stop(story, `the plan still fails the plan check after one revision: ${found.issues.join("; ")}`);
    tr.deps.log(`run-queue: ${story.id} planner revising the plan`);
    const revise: PlanAsk = { mode: "revise", maxPhases: ask.maxPhases, fresh: ask.fresh, issues: [...found.issues, ...found.notes], resumed: !!session };
    const run = await planner(tr, story, revise, tr.settings.planner.model, cwd, "revise", session || undefined);
    queueRunSession(tr, story, run.session);
    const r = await queueRunPlanned(tr, story, run, cwd, "revise");
    if (!r || r.outcome !== "planned") return tr.stop(story, `the planner's revision failed (log ${run.log})`);
    result = { ...r, carryover: r.carryover === undefined ? result.carryover : r.carryover, small: r.small === undefined ? result.small : r.small, overlaps: r.overlaps ?? result.overlaps, paths: r.paths ?? result.paths };
  }
}

/** What the plan check finds: more phases than the budget allows, a wave over the unit cap, and the script's own issues and notes. */
function planCheck(tr: QueueRun, cwd: string, id: string, maxPhases: number): PlanCheck {
  const phases = planPhases(planText(cwd, id) ?? "");
  const over = phases.length > maxPhases ? [`the plan has ${phases.length} phases, over the budget of ${maxPhases}: hand the rest back as a carryover story`] : [];
  const found = tr.deps.planCheck(cwd, id);
  return { issues: [...over, ...capIssues(tr, cwd, id), ...found.issues], notes: found.notes };
}

/**
 * Takes a checked plan: its phases, and its carryover story, written beside the story and committed with it. A
 * plan the planner calls small counts as small only when it is one phase with nothing handed back.
 */
async function accept(tr: QueueRun, story: StoryRun, cwd: string, result: PlannerResult, what = ""): Promise<void> {
  const phases = planPhases(planText(cwd, story.id) ?? "");
  if (!phases.length) await tr.stop(story, "the plan has no phase list `npm run brief` can read");
  story.phases = phases.map((p) => p.name);
  story.phase = story.phases[0];
  story.rest = false;
  if (result.small && phases.length === 1 && !result.carryover) story.small = true;
  else delete story.small;
  let note = `${phases.length} phase(s)${what}${story.small ? ", a small story" : ""}`;
  // The carryover story is written on main and lands in the status commit, so both take the lock as one.
  await tr.onMain(async () => {
    let also: string[] = [];
    if (result.carryover?.id && result.carryover.part) {
      const added = writeCarryover(tr.deps.root, story.spec, result.carryover);
      note += `, carryover story written as ${added.story.id}`;
      also = added.files;
    }
    await tr.setStatus(story, "planned", `planned: ${note}`, also);
  });
  tr.deps.log(`run-queue: planned ${story.id}: ${note}`);
  // A cloud run pushes the plan and its `planned` commit (a refill's plan too) before the first phase.
  tr.pushRun(story);
}

/** The plan budget check; trims the plan once when part of it would fit, and stops when not even one phase does. A small story skips it. */
export async function checkPlanBudget(tr: QueueRun, story: StoryRun, resumed: boolean): Promise<void> {
  const cwd = tr.deps.worktree(story.id);
  // A cloud run never rewrites the branch it pushed; the landing's rebase takes main in.
  if (resumed && tr.single === null && !tr.deps.git(tr.deps.root, "merge-base", "--is-ancestor", "main", `run/${story.id}`).ok) {
    if (!tr.deps.git(cwd, "rebase", "main").ok) {
      // The result is ignored on purpose: the stop below follows either way, and a rebase that never started has nothing to abort.
      void tr.deps.git(cwd, "rebase", "--abort");
      await tr.stop(story, "main moved while the runner was stopped, and the plan does not rebase onto it cleanly");
    }
    await recheck(tr, story, cwd);
  }
  // A held plan waits for the story it overlaps to merge, then takes main's changes in and passes the plan check again.
  if (await awaitHold(tr, story, "the plan budget check")) {
    await rebaseOntoMain(tr, story, cwd, "rebase after the hold");
    tr.spend(story);
    tr.save(story);
    await recheck(tr, story, cwd);
  }
  // A small story's one phase starts at once: the phase budget check before it is the only window check it gets.
  if (story.small) {
    await tr.checkStop(story, "the run", true);
    tr.deps.log(`run-queue: ${story.id} is a small story: its one phase runs with no plan budget check`);
  }
  for (; !story.small; ) {
    await tr.checkStop(story, "the run", true);
    const reading = tr.deps.usage(cwd, `before ${story.id}.md run`);
    if (!reading) return tr.stop(story, "the usage reading failed before the run");
    const phases = story.phases ?? [];
    // The plans under way in the other slots will spend their remaining phases in the same window.
    const lefts = tr.busy
      .filter((s) => s.story.id !== story.id)
      .map(({ story: o }) => ({ id: o.id, points: (o.phases ?? []).filter((p) => !(o.finished ?? []).includes(p)).length * tr.limits.phasePrice }))
      .filter((o) => o.points > 0);
    const left = lefts.reduce((sum, o) => sum + o.points, 0);
    const also = lefts.map((o) => ` plus ${points(o.points)} points left in ${o.id}'s plan`).join("");
    const g = planBudgetCheck(reading.used + left, phases.length, tr.limits);
    if (g.fits) {
      tr.deps.log(`run-queue: ${story.id} plan budget ok: ${phases.length} phase(s) forecast at ${g.forecast} points; 7d ${reading.used}%${also}, ceiling ${tr.limits.ceiling}%`);
      break;
    }
    const why = `${phases.length} phase(s) forecast at ${g.forecast} points; the 7-day window is at ${reading.used}%${also}, ceiling ${tr.limits.ceiling}%`;
    if (g.room < 1 || story.trimmed) await tr.stop(story, `window: ${why}. The plan is kept; resume after the window frees up`);
    story.trimmed = true;
    tr.save(story);
    tr.deps.log(`run-queue: ${story.id} plan over budget (${why}); trimming to ${g.room} phase(s)`);
    tr.begin(story, cwd, "trim");
    const run = await planner(tr, story, { mode: "trim", maxPhases: g.room, fresh: false, issues: [why] }, tr.settings.planner.model, cwd, "trim");
    queueRunSession(tr, story, run.session);
    const r = await queueRunPlanned(tr, story, run, cwd, "trim");
    if (!r || r.outcome !== "planned") return tr.stop(story, `the planner could not trim the plan (log ${run.log})`);
    const checked = await queueRunChecked(tr, story, cwd, { mode: "plan", maxPhases: g.room, fresh: false }, r, run.session);
    tr.spend(story);
    await accept(tr, story, cwd, checked);
  }
  await tr.setStatus(story, "running", "running");
}

/** The plan check again, after main moved under a planned story. */
async function recheck(tr: QueueRun, story: StoryRun, cwd: string): Promise<void> {
  const before = tr.deps.usage(cwd, `before ${story.id}.md plan check`);
  tr.begin(story, cwd, "plan check", before);
  const budget = plannerBudget(before?.used ?? 0, tr.limits);
  // The planner's session read the tree before main moved, so a revision here starts a fresh one.
  const r = await queueRunChecked(tr, story, cwd, { mode: "plan", ...budget }, { outcome: "planned", small: story.small }, "");
  tr.spend(story);
  await accept(tr, story, cwd, r);
}

export function earlierCosts(tr: QueueRun, story: StoryRun) {
  return tr.others(story).flatMap((e) => e.costs ?? []);
}
