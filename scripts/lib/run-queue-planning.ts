/**
 * The runner's planning steps (docs/meta/procedures/queues.md#the-loop): the planner's launch and its result, the
 * readiness checks on `main`, the refill plan, and the plan checks and budget before a run. `scripts/run-queue.ts`
 * calls them, with its `QueueRun` passed as `tr`.
 */
import { readFileSync, existsSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { relative, join } from "node:path";
import type { QueueRun } from "../run-queue.ts";
import { REFILL_KIND } from "./backlog-standing.ts";
import { parseStoryText, writeStory, readStory, loadBacklog, readiness } from "./backlog.ts";
import type { PlanCheck } from "./plan-check.ts";
import { planFile, EPICS_READY_DIR, EPICS_REFINING_DIR, storyFile } from "./plan-paths.ts";
import { type AgentRun, resultPath } from "./run-queue-procs.ts";
import { type PlanAsk, plannerPrompt } from "./run-queue-prompts.ts";
import { writeRefillStory, writeRefillPlan } from "./run-queue-standing.ts";
import { type Carryover, type StoryRun, planPhases, plannerBudget, writeCarryover, planBudgetCheck } from "./run-queue-state.ts";
import { overCap } from "./unit-cap.ts";

/** `small`: the planner judged the whole ticket one phase of units that need no order between them. */
type PlannerResult = { outcome: "planned" | "blocked"; carryover?: Carryover | null; small?: boolean; blocking?: string };

/** The plan's text in a worktree, ready or active; null once it was deleted. */
export function planText(cwd: string, id: string): string | null {
  const file = planFile(cwd, id);
  return file === null ? null : readFileSync(file, "utf8");
}

/** One planner launch; `resume` goes on with the planner session that wrote the plan (a revision). */
function planner(tr: QueueRun, story: StoryRun, ask: PlanAsk, model: string, cwd: string, tag?: string, resume?: string): Promise<AgentRun> {
  const s = tr.settings;
  const prompt = plannerPrompt({
    story: story.spec,
    previous: tr.previousId(story),
    settings: { ...s, ...tr.limits },
    unitCap: tr.deps.unitCap,
    ask,
    cwd,
    result: resultPath(cwd, { id: story.id, role: "planner", tag }),
  });
  return tr.deps.agent({ role: "planner", id: story.id, tag, model, effort: s.planner.effort, prompt, cwd, ...(resume ? { resume } : {}) });
}

/** Why each phase of the story's plan is over the unit cap; empty when every wave fits. */
function capIssues(tr: QueueRun, cwd: string, id: string): string[] {
  return planPhases(planText(cwd, id) ?? "").flatMap((p) => overCap(p.name, p.wave, tr.deps.unitCap) ?? []);
}

/** Records a session the story started, once: a resumed planner's session is already on record. */
export function queueRunSession(tr: QueueRun, story: StoryRun, session: string | null): void {
  if (!session || story.sessions?.includes(session)) return;
  (story.sessions ??= []).push(session);
}

function queueRunPlanned(tr: QueueRun, run: AgentRun, cwd: string, id: string): PlannerResult | null {
  const r = run.result as PlannerResult | null;
  if (!r || (r.outcome !== "planned" && r.outcome !== "blocked")) return null;
  if (r.outcome === "planned" && planText(cwd, id) === null) return null;
  return r;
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
  tr.deps.git(cwd, "merge", "--ff-only", "main");
  const reading = tr.deps.usage(cwd, `before ${story.id}.md planning`);
  if (!reading) return tr.stop(story, "the usage reading failed before planning");
  tr.begin(story, cwd, "planning", reading, since);
  const budget = plannerBudget(reading.used, tr.limits);
  tr.deps.log(`run-queue: ${story.id} planning: 7d ${reading.used}%, at most ${budget.maxPhases} phase(s) of at most ${tr.deps.unitCap} unit(s)`);
  const ask: PlanAsk = { mode: "plan", ...budget };
  const run = await planner(tr, story, ask, tr.settings.planner.model, cwd);
  queueRunSession(tr, story, run.session);
  const planned = queueRunPlanned(tr, run, cwd, story.id);
  if (!planned) return tr.stop(story, `the planner wrote no plan or no result (exit ${run.exit}, log ${run.log})`);
  if (planned.outcome === "blocked") {
    const where = story.spec.epic === null ? await decisionOnMain(tr, story, cwd) : await refiningOnMain(tr, story, story.spec.epic, cwd);
    await tr.stop(story, `blocking decision before the first phase, in the Open decisions of \`${where}\` on main: ${planned.blocking ?? "see the planner's log"}`, true);
  }
  const result = await queueRunChecked(tr, story, cwd, ask, planned, run.session);
  // Before `accept`, whose status commit then carries what planning used.
  tr.spend(story);
  await accept(tr, story, cwd, result);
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
  await tr.onMain(() => {
    mkdirSync(join(root, EPICS_REFINING_DIR), { recursive: true });
    writeFileSync(join(root, to), readFileSync(edited, "utf8"));
    rmSync(join(root, from));
    tr.gitMain("add", "--", from, to);
    tr.gitMain("commit", "-m", `${story.id}: ${name} waits on a user decision, moved to refining`, "--", from, to);
  });
  tr.deps.git(cwd, "checkout", "--", from);
  return to;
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
  await tr.onMain(() => {
    writeStory(root, { ...readStory(root, story.id), body });
    story.spec.body = body;
    tr.gitMain("add", "--", rel);
    tr.gitMain("commit", "-m", `${story.id}: waits on a user decision, in its body`, "--", rel);
  });
  tr.deps.git(cwd, "checkout", "--", rel);
  return rel;
}

/**
 * The story is ready to plan (`docs/meta/procedures/backlog.md#ready-and-next`): a resumed story whose epic is still in
 * refining/, or whose decision is still open, stops here with its blocks.
 */
async function checkReady(tr: QueueRun, story: StoryRun): Promise<void> {
  const backlog = loadBacklog(tr.deps.root);
  const spec = backlog.stories.find((s) => s.id === story.id) ?? story.spec;
  const r = readiness(backlog, spec);
  if (!r.ready) await tr.stop(story, `the story is not ready to plan: ${r.blocks.join("; ")}`, true);
}

/**
 * A refill story's planning (docs/meta/procedures/queues.md#the-loop, step 2): its story file, committed alone on main
 * when it starts; the run worktree; its plan from the epic's `## Refill` section, committed there; no planner and no
 * plan check. The story is then `planned` as any other.
 */
async function planRefill(tr: QueueRun, story: StoryRun): Promise<void> {
  const written = await tr.onMain(() => {
    const w = writeRefillStory(tr.deps.root, story.spec);
    if (w) {
      tr.gitMain("add", "--", w.file);
      tr.gitMain("commit", "-m", w.message, "--", w.file);
    }
    return w;
  });
  if (written) tr.deps.log(`run-queue: refill story ${story.id} written for ${story.spec.epic}`);
  await tr.checkStop(story, "planning");
  await checkReady(tr, story);
  const made = await tr.onMain(() => tr.deps.makeWorktree(story.id));
  if (!made.ok) await tr.stop(story, `could not make the run worktree: ${made.out}`);
  const cwd = tr.deps.worktree(story.id);
  tr.deps.git(cwd, "merge", "--ff-only", "main");
  let plan: { file: string; message: string };
  try {
    plan = writeRefillPlan(cwd, story.spec, tr.deps.now().toISOString().slice(0, 10));
  } catch (e) {
    return tr.stop(story, `could not write the refill plan: ${(e as Error).message}`);
  }
  tr.deps.git(cwd, "add", "--", plan.file);
  tr.deps.git(cwd, "commit", "-m", plan.message, "--", plan.file);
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
    const r = queueRunPlanned(tr, run, cwd, story.id);
    if (!r || r.outcome !== "planned") return tr.stop(story, `the planner's revision failed (log ${run.log})`);
    result = { ...r, carryover: r.carryover === undefined ? result.carryover : r.carryover, small: r.small === undefined ? result.small : r.small };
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
}

/** The plan budget check; trims the plan once when part of it would fit, and stops when not even one phase does. A small story skips it. */
export async function checkPlanBudget(tr: QueueRun, story: StoryRun, resumed: boolean): Promise<void> {
  const cwd = tr.deps.worktree(story.id);
  if (resumed && !tr.deps.git(tr.deps.root, "merge-base", "--is-ancestor", "main", `run/${story.id}`).ok) {
    if (!tr.deps.git(cwd, "rebase", "main").ok) {
      tr.deps.git(cwd, "rebase", "--abort");
      await tr.stop(story, "main moved while the runner was stopped, and the plan does not rebase onto it cleanly");
    }
    const before = tr.deps.usage(cwd, `before ${story.id}.md plan check`);
    tr.begin(story, cwd, "plan check", before);
    const budget = plannerBudget(before?.used ?? 0, tr.limits);
    // The planner's session read the tree before main moved, so a revision here starts a fresh one.
    const r = await queueRunChecked(tr, story, cwd, { mode: "plan", ...budget }, { outcome: "planned", small: story.small }, "");
    tr.spend(story);
    await accept(tr, story, cwd, r);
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
    const g = planBudgetCheck(reading.used, phases.length, tr.limits);
    if (g.fits) {
      tr.deps.log(`run-queue: ${story.id} plan budget ok: ${phases.length} phase(s) forecast at ${g.forecast} points; 7d ${reading.used}%, ceiling ${tr.limits.ceiling}%`);
      break;
    }
    const why = `${phases.length} phase(s) forecast at ${g.forecast} points; the 7-day window is at ${reading.used}%, ceiling ${tr.limits.ceiling}%`;
    if (g.room < 1 || story.trimmed) await tr.stop(story, `window: ${why}. The plan is kept; resume after the window frees up`);
    story.trimmed = true;
    tr.save(story);
    tr.deps.log(`run-queue: ${story.id} plan over budget (${why}); trimming to ${g.room} phase(s)`);
    tr.begin(story, cwd, "trim");
    const run = await planner(tr, story, { mode: "trim", maxPhases: g.room, fresh: false, issues: [why] }, tr.settings.planner.model, cwd, "trim");
    queueRunSession(tr, story, run.session);
    const r = queueRunPlanned(tr, run, cwd, story.id);
    if (!r || r.outcome !== "planned") return tr.stop(story, `the planner could not trim the plan (log ${run.log})`);
    const checked = await queueRunChecked(tr, story, cwd, { mode: "plan", maxPhases: g.room, fresh: false }, r, run.session);
    tr.spend(story);
    await accept(tr, story, cwd, checked);
  }
  await tr.setStatus(story, "running", "running");
}

export function earlierCosts(tr: QueueRun, story: StoryRun) {
  return tr.others(story).flatMap((e) => e.costs ?? []);
}
