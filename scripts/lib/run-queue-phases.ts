/**
 * The runner's phase loop and the end of a story (docs/meta/procedures/runs.md#after-each-phase): the phases, the
 * merge, the rebases onto `main`, the audit, the retro and the optimize step. `scripts/run-queue.ts` calls them,
 * with its `QueueRun` passed as `tr`.
 */
import { existsSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { basename, relative, join } from "node:path";
import type { QueueRun } from "../run-queue.ts";
import { finishedEpic, loadBacklog, type Story } from "./backlog.ts";
import { REFILL_KIND } from "./backlog-standing.ts";
import { epicFile } from "./plan-paths.ts";
import { planText, earlierCosts, queueRunSession, awaitHold, hold, mergeSafe } from "./run-queue-planning.ts";
import { z } from "zod";

import { assertNever } from "./assert-never.ts";
import { changedFiles, resultPath, statusEntries } from "./run-queue-procs.ts";
import { mergerPrompt, auditorPrompt, retroPrompt } from "./run-queue-prompts.ts";
import { type RunnerSettings, countedMerge, parseSettings, formatSettings } from "./run-queue-settings.ts";
import { closeOpportunity, refillAdded, refillOutcome, auditLogLine } from "./run-queue-standing.ts";
import { type StoryRun, type RunPhase, planPhases, phaseUnits, phaseWave, nextPhase, runnable, phaseForecast, reportUnits, blockingDirtyPaths, reportOutcome, remainingLine, buildReads, reportInefficient, storySpentLine } from "./run-queue-state.ts";
import { optimizeLogPath, unusable, withMergeLock } from "./runner-lock.ts";
import { generatedBlocksOnly, isGrammarPage, overlapPaths } from "./run-queue-slots.ts";
import { overCap, UNIT_CAP_ENV } from "./unit-cap.ts";
import { reloadDecision, skipLine } from "./run-queue-reload.ts";

/** The run merger's result file. A model writes it, so a key the schema does not know is dropped, never refused. */
const mergerResultSchema = z.object({ outcome: z.enum(["rebased", "stopped"]), note: z.string().optional() });
type MergerResult = z.infer<typeof mergerResultSchema>;

/** Each phase through `conduct`, as the runner does it (docs/meta/procedures/runs.md#after-each-phase). */
export async function runPhases(tr: QueueRun, story: StoryRun): Promise<void> {
  const cwd = tr.deps.worktree(story.id);
  let partial = false;
  for (;;) {
    const text = planText(cwd, story.id);
    if (text === null) {
      await tr.setStatus(story, "merging", "merging");
      return;
    }
    const phases = planPhases(text);
    if (await skipGonePhase(tr, story, phases)) partial = false;
    const phase = phases.find((p) => p.name === story.phase)!;
    // A plan made on a machine with a higher cap must not run its wider phases here.
    const capped = overCap(phase.name, phaseWave(phase), tr.deps.unitCap);
    if (capped) await tr.stop(story, `${capped}; run it where ${UNIT_CAP_ENV} is at least ${phaseWave(phase)}, or replan the phase`);
    // A graceful stop lets a partial phase finish its rest: only a new phase waits.
    if (!partial) await tr.checkStop(story, `phase ${phase.name}`, true);
    // A story the drift check held waits here for the merge of the story it is held for; the rebase below then takes it in.
    if (!partial) await awaitHold(tr, story, `phase ${phase.name}`);
    partial = false;
    await rebaseBeforePhase(tr, story, cwd, phase.name);
    const before = tr.deps.usage(cwd, `before ${story.id}.md phase ${phase.name}`);
    if (!before) return tr.stop(story, `the usage reading failed before phase ${phase.name}`);
    const forecast = phaseForecast(phaseUnits(phase), story.costs ?? [], earlierCosts(tr, story));
    // The ceiling binds each phase too, so lowering it in the settings file stops a running plan at its next phase.
    const { ceiling } = tr.limits;
    // A phase running in any other slot spends from the same window.
    const elsewhere = [...tr.running].filter(([id]) => id !== story.id);
    const used = before.used + elsewhere.reduce((sum, [, f]) => sum + f, 0);
    const over = used + forecast > ceiling ? `ceiling ${ceiling}%` : null;
    const also = elsewhere.map(([id, f]) => `, plus ${f.toFixed(1)} points forecast for ${id}'s running phase`).join("");
    if (over) await tr.stop(story, `phase budget check: the 7-day window is at ${before.used}%${also}, and phase ${phase.name} is forecast at ${forecast.toFixed(1)} points; ${over}`);
    // The total is the accepted plan's: consolidation drops finished phases from the plan file.
    const total = Math.max(story.phases?.length ?? 0, phases.length);
    tr.deps.log(`run-queue: ${story.id} phase ${phase.name} of ${total}${story.rest ? " (rest)" : ""} starts: ${phaseUnits(phase)} unit(s), forecast ${forecast.toFixed(1)} points, 7d ${before.used}%${also} (ceiling ${ceiling}%)`);
    tr.begin(story, cwd, `phase ${phase.name}`, before);
    tr.running.set(story.id, forecast);
    const run = await tr.deps.phase(cwd, story.id, phase.name, story.rest ?? false).finally(() => tr.running.delete(story.id));
    queueRunSession(tr, story, run.session);
    story.rest = true;
    const { after } = tr.spend(story);
    tr.save(story);
    if (!run.ok || run.report === null) return tr.stop(story, `phase ${phase.name} failed: ${run.line}`);
    if (after && after.resetsAt === before.resetsAt) {
      (story.costs ??= []).push({ phase: phase.name, units: reportUnits(run.report), delta: after.used - before.used });
    }
    const outcome = reportOutcome(run.report);
    // Recorded before any stop below, so a `--resume` after one never runs the finished phase again.
    if (outcome === "DONE") addFinished(story, phase.name);
    const dirty = blockingDirtyPaths(tr.deps.git(cwd, "status", "--short").out, story.id, planText(cwd, story.id) ?? text, cwd);
    if (dirty.length) await tr.stop(story, `the run worktree is dirty after phase ${phase.name}: ${dirty.join(", ")}`);
    if (outcome === null) await tr.stop(story, `the report of phase ${phase.name} has no Outcome`);
    if (outcome === "BLOCKED") await tr.blocked(story, cwd, phase.name);
    tr.deps.log(`run-queue: ${story.id} phase ${phase.name} ${outcome}`);
    driftCheck(tr, story);
    // A cloud run pushes at the end of each pass, once the state names the phase to run next, so a lost session
    // loses at most one phase and its successor resumes where this one left off: `save` commits nothing.
    const pushPhase = async (): Promise<void> => {
      if (tr.single === null) return;
      tr.save(story);
      await tr.commitStory(story, `phase ${phase.name} ${outcome}`);
      tr.pushRun(story);
    };
    const now = planText(cwd, story.id);
    const next = now === null ? [] : planPhases(now);
    // Consolidation drops a finished phase from the list (conducting.md#consolidate), and a bullet it folds into a
    // `Done` line reads as a `folded` phase: neither counts, nor does a phase this story finished. A `conductor` phase
    // (it says `no units`: the conductor works alone) counts. A PARTIAL phase runs again, so it
    // counts as left.
    const finished = story.finished ?? [];
    const left = next.filter((p) => runnable(p) && !finished.includes(p.name)).length;
    tr.deps.log(`run-queue: ${remainingLine(tr.after(story), story.id, left, plansLimitNote(tr, story))}`);
    if (outcome === "PARTIAL") {
      partial = true;
      await pushPhase();
      continue;
    }
    story.rest = false;
    if (now === null) {
      await pushPhase();
      continue;
    }
    const following = nextPhase(next, finished, phase.name);
    if (!following) return tr.stop(story, `phase ${phase.name} was the last, but the plan was not consolidated away`);
    story.phase = following.name;
    tr.save(story);
    await pushPhase();
  }
}

/**
 * The drift check (`queues.md#drift`), after a phase while another story is under way, in a slot or held off one:
 * the files this story's run branch changed since `main`, compared as footprints are with each other story's. A new
 * overlap holds one story of the pair, which gives up its slot at its next phase boundary (`awaitHold`) until the other
 * merges: the one still with phases to run when the other's are done (`phasesDone`), else the one first taken up later.
 * Two stories whose phases are both done hold neither: the merge lock merges them one at a time. A story already held
 * for a third one stays held for it: its next phase, once that one merges, runs the check again.
 */
function driftCheck(tr: QueueRun, story: StoryRun): void {
  const slot = tr.busy.find((s) => s.story.id === story.id);
  if (!slot) return;
  const changed = (id: string): string[] => {
    try {
      return handChanged(tr, id, changedFiles(tr.deps.root, `main...run/${id}`, tr.deps.git));
    } catch (e) {
      // An unread diff finds no overlap, as before; the log says why.
      tr.deps.log(`run-queue: ${story.id} drift check: ${(e as Error).message}`);
      return [];
    }
  };
  const mine = { story, seq: slot.seq };
  const mineDone = phasesDone(tr, story);
  if (mineDone) liftDriftHold(tr, story);
  let own: string[] | null = null;
  for (const other of tr.underWay()) {
    if (other.story.id === story.id) continue;
    const otherDone = phasesDone(tr, other.story);
    if (mineDone && otherDone) continue;
    own ??= changed(story.id);
    const paths = overlapPaths(own, changed(other.story.id), mergeSafe(tr));
    const [first, later] = mineDone !== otherDone ? (mineDone ? [mine, other] : [other, mine]) : other.seq < mine.seq ? [other, mine] : [mine, other];
    const held = later.story.held;
    if (held && held.by !== first.story.id) continue;
    const known = held ? held.paths : [];
    if (!paths.some((p) => !known.includes(p))) continue;
    if (!hold(tr, later.story, first.story.id, [...new Set([...known, ...paths])].sort(), "drift")) continue;
    tr.deps.log(`run-queue: drift: ${story.id} and ${other.story.id} both change ${paths.join(", ")}; ${later.story.id} waits for ${first.story.id}`);
  }
}

/**
 * `files`, changed on `run/<id>` since `main`, without each grammar page whose change is only inside its generated
 * blocks (`generatedBlocksOnly`): a rebase takes `main`'s side of those and reruns their tool, so they never hold.
 */
function handChanged(tr: QueueRun, id: string, files: string[]): string[] {
  const pages = files.filter(isGrammarPage);
  if (pages.length === 0) return files;
  const base = tr.deps.git(tr.deps.root, "merge-base", "main", `run/${id}`);
  if (!base.ok || !base.out) return files;
  const show = (rev: string, f: string): string | null => {
    const r = tr.deps.git(tr.deps.root, "show", `${rev}:${f}`);
    return r.ok ? r.out : null;
  };
  return files.filter((f) => !pages.includes(f) || !generatedBlocksOnly(show(base.out, f), show(`run/${id}`, f)));
}

/**
 * Whether story `s` has run all its phases: it is `merging`, or `running` with its plan gone from its run worktree (the
 * last phase's consolidation deletes it). Such a story only merges, so the drift check never holds it.
 */
function phasesDone(tr: QueueRun, s: StoryRun): boolean {
  if (s.spec.status === "merging") return true;
  return s.spec.status === "running" && planText(tr.deps.worktree(s.id), s.id) === null;
}

/**
 * Lifts a drift hold from `story`, whose phases are done: a drift hold recorded while its last phase ran would keep it
 * from merging, though merging first costs the other story only a rebase, with the run merger on a conflict.
 */
function liftDriftHold(tr: QueueRun, story: StoryRun): void {
  if (story.held?.why !== "drift") return;
  const by = story.held.by;
  delete story.held;
  tr.save(story);
  tr.deps.log(`run-queue: ${story.id} no longer held for ${by}: its phases are done, so it does not wait to merge`);
}

/** Adds `name` to the phases `story` has finished, once. */
function addFinished(story: StoryRun, name: string): void {
  const finished = (story.finished ??= []);
  if (!finished.includes(name)) finished.push(name);
}

/**
 * When the plan no longer lists `story.phase` as a phase to run (its conductor folded it away, or into a `Done` bullet
 * of the same name, which reads as a phase with no units), or the story finished it (a stop came after its `DONE`
 * report), counts it finished and moves the story to the next phase with units it has not finished, as a fresh phase,
 * and returns that phase's name; null when the plan still lists it as a phase to run. Stops when no such phase is left.
 */
export async function skipGonePhase(tr: QueueRun, story: StoryRun, phases: RunPhase[]): Promise<string | null> {
  const old = story.phase;
  const done = old !== undefined && (story.finished ?? []).includes(old);
  if (!done && phases.some((p) => p.name === old && runnable(p))) return null;
  if (old !== undefined) addFinished(story, old);
  const next = nextPhase(phases, story.finished);
  if (!next) return tr.stop(story, `the plan has no phase ${old} any more, and none with units that ${story.id} has not finished (finished: ${story.finished?.join(", ") || "none"})`);
  story.phase = next.name;
  story.rest = false;
  tr.save(story);
  tr.deps.log(`run-queue: ${story.id} phase ${old} ${done ? "is finished" : "is no longer in the plan"}; next is ${next.name}, as a fresh phase`);
  return next.name;
}

/**
 * Counts a merged plan off the settings file's `plans`, so the file says how many more this run may merge. The
 * user's latest edit is read first and kept. A file that does not parse is left for the user to fix, and the count
 * drops in the last good limits only.
 */
export function countMerge(tr: QueueRun): Promise<void> {
  return tr.onMain(() => {
    const { plans } = tr.refreshLimits();
    if (plans === null) return;
    const next: RunnerSettings = countedMerge(tr.current);
    const text = tr.deps.limits();
    if (text !== null && typeof parseSettings(text) !== "string") {
      const out = formatSettings(next);
      tr.deps.writeLimits(out);
      tr.limitsText = out;
    }
    tr.current = next;
    tr.deps.log(`run-queue: plans limit: ${next.plans} more plan(s) may merge in this run`);
  });
}

/** When the plans limit ends this run before the plans after `story`, the note that says so; else empty. */
function plansLimitNote(tr: QueueRun, story: StoryRun): string {
  const { plans } = tr.refreshLimits();
  const after = tr.after(story).length;
  const more = plans === null ? after : Math.max(0, plans - 1);
  if (more >= after) return "";
  return more ? `; the plans limit lets ${more} more merge in this run` : `; the plans limit ends this run after ${story.id}`;
}

/**
 * The steps of a merge before its rebase, in the run worktree: the wait for a drift hold, a refill's audit, the
 * retro and the optimize. Each step `spent` already records is skipped.
 */
export async function mergePrep(tr: QueueRun, story: StoryRun): Promise<void> {
  const cwd = tr.deps.worktree(story.id);
  liftDriftHold(tr, story);
  await awaitHold(tr, story, "the merge");
  // The audit, the retro and the optimize run in the run worktree, so the merge below carries their commits to main.
  if (story.spec.kind === REFILL_KIND) await audit(tr, story, cwd);
  await optimize(tr, story, cwd, await retro(tr, story, cwd));
}

/**
 * The end of a cloud run at `merging` (`run-story-in-cloud.md#3-run-npm-run-run-story------in-cloud----ceiling-n`):
 * `mergePrep`, whose transcripts are only in the cloud, then the state file committed and the branch pushed, retried.
 * The rebase, the verify and the merge are the landing's.
 */
export async function cloudFinish(tr: QueueRun, story: StoryRun): Promise<void> {
  await mergePrep(tr, story);
  // Logged before the save, so the state file's `cloudLog` ends with it.
  tr.deps.log(`run-queue: ${story.id} reached merging in the cloud; the landing merges it`);
  tr.save(story);
  await tr.commitStory(story, "merging: the retro and the optimize are recorded");
  tr.pushRun(story, true);
}

/**
 * The end of a run in a worktree (docs/meta/procedures/runs.md#running-in-a-worktree, step 5): `mergePrep`, then the
 * rebase, the merge and the fold, holding the merge lock (`withMergeLock`), so one merge runs at a time across the
 * runner and a watcher.
 */
export async function merge(tr: QueueRun, story: StoryRun): Promise<void> {
  const { root } = tr.deps;
  const cwd = tr.deps.worktree(story.id);
  const branch = `run/${story.id}`;
  // A merge resumed past its merge commit has its retro and optimize on main already, and may have no worktree left.
  if (!mergeReached(story, "merged")) await mergePrep(tr, story);
  tr.deps.step(story.id, "merge");
  // One held section from the rebase to the status commit: no other slot writes anything on main in between, and a
  // write made inside it (a stop, the status) runs as part of it (`onMain`).
  await withMergeLock(root, () => tr.onMain(async () => {
    // A crash between the merge commit and its record leaves a branch main already holds: it counts as merged.
    if (!mergeReached(story, "merged") && tr.deps.git(root, "merge-base", "--is-ancestor", branch, "main").ok) {
      tr.deps.log(`run-queue: ${story.id} main already holds ${branch}; the merge goes on from the fold`);
      mergeStep(tr, story, "merged");
    }
    if (!mergeReached(story, "merged")) await mergeCommit(tr, story, cwd);
    if (!mergeReached(story, "folded")) {
      const at = relative(root, cwd);
      // The fold carries the run's `tmp/state` to main: on a failure the worktree stays, so nothing of it is lost.
      if (!(await tr.deps.npm(root, "fold-run-state", at))) await tr.stop(story, `npm run fold-run-state ${at} failed, so the run worktree and its run state are kept; resume to fold again`);
      mergeStep(tr, story, "folded");
    }
    if (!mergeReached(story, "cleaned")) {
      // A worktree an earlier, stopped pass removed is passed over: only the branch is left to delete.
      const steps = [...(existsSync(cwd) ? [["worktree", "remove", cwd]] : []), ["branch", "-d", branch]];
      for (const args of steps) {
        const r = tr.deps.git(root, ...args);
        if (!r.ok) await tr.stop(story, `git ${args.join(" ")} refused: ${r.out}`);
      }
      mergeStep(tr, story, "cleaned");
    }
    tr.deps.log(`run-queue: ${story.id} run state folded into main, worktree and branch removed`);
    delete story.phase;
    delete story.rest;
    delete story.merge;
    tr.previous = story.id;
    const ledger = closeOpportunity(root, story.spec);
    if (ledger.line) tr.deps.log(`run-queue: ${ledger.line}`);
    const epic = closeEpic(root, story.spec);
    if (epic.line) tr.deps.log(`run-queue: ${epic.line}`);
    await tr.setStatus(story, "done", ledger.files.length ? `merged, opportunity ${story.spec.opportunity} done` : "merged", [...ledger.files, ...epic.files]);
  }), { log: (line) => tr.deps.log(line) });
  tr.deps.log(`run-queue: ${story.id} merged into main`);
}

/**
 * The end of `story`'s epic when its merge finishes it (`finishedEpic`, docs/meta/procedures/backlog.md, *Finished
 * epics*): on `delete`, the epic's file is deleted and its path returned, for the done commit to carry the deletion; on
 * `review`, a line saying it waits for the user, and nothing deleted.
 */
function closeEpic(root: string, story: Story): { files: string[]; line: string | null } {
  if (story.epic === null) return { files: [], line: null };
  const verdict = finishedEpic(loadBacklog(root), story.epic, story.id);
  const file = epicFile(root, story.epic);
  if (verdict === null || file === null) return { files: [], line: null };
  const name = basename(file);
  switch (verdict) {
    case "review":
      return { files: [], line: `${name} is finished, but its Status line holds Decided by agent entries: it stays for the user's review` };
    case "delete":
      rmSync(file);
      return { files: [relative(root, file)], line: `${name} is finished: its file is deleted in ${story.id}'s done commit` };
    default:
      return assertNever(verdict, "epic verdict");
  }
}

/** The steps of a merge, in their order, as `StoryState.merge` records the last one that ended. */
const MERGE_STEPS = ["rebased", "merged", "folded", "cleaned"] as const;
type MergeStep = (typeof MERGE_STEPS)[number];

/** Whether `story`'s merge has ended `step` (in this pass or an earlier, stopped one). */
function mergeReached(story: StoryRun, step: MergeStep): boolean {
  return story.merge !== undefined && MERGE_STEPS.indexOf(story.merge) >= MERGE_STEPS.indexOf(step);
}

/** Records that `story`'s merge has ended `step`, in its state file. */
function mergeStep(tr: QueueRun, story: StoryRun, step: MergeStep): void {
  story.merge = step;
  tr.save(story);
}

/**
 * The rebases onto main with their verify, then the merge commit, in the merge lock: each recorded once it ends
 * (`mergeStep`).
 */
async function mergeCommit(tr: QueueRun, story: StoryRun, cwd: string): Promise<void> {
  const branch = `run/${story.id}`;
  // The lock does not hold off a commit made on main outside the runner (a hand session's), which can land during the
  // rebase or the verify; each time one has, rebase again, up to MERGE_REBASES rounds.
  for (let round = 1; mainMoved(tr, story); round++) {
    if (round > MERGE_REBASES) await tr.stop(story, `main moved past ${branch} during each of ${MERGE_REBASES} rebases; resume to rebase again`);
    if (round > 1) tr.deps.log(`run-queue: ${story.id} main moved during the rebase or the verify; rebasing again (round ${round} of ${MERGE_REBASES})`);
    await tr.checkStop(story, "the rebase onto main");
    const changed = await rebaseOntoMain(tr, story, cwd, "rebase");
    if (buildReads(changed)) {
      await tr.checkStop(story, "the verify after the rebase");
      if (!(await tr.deps.npm(cwd, "verify"))) await tr.stop(story, "the full verify failed after the rebase onto main; see tmp/logs/verify-last.log in the run worktree");
    }
    // In the worktree, before the fold, so both readings land in main's usage history with the run's others.
    tr.spend(story);
    tr.save(story);
  }
  mergeStep(tr, story, "rebased");
  // A merge commit groups the run on main (`git log --first-parent`, `git revert -m 1`); the loop above left main an
  // ancestor, so the commit adds nothing the verify did not see.
  tr.deps.log(`run-queue: ${story.id} merging ${branch} into main`);
  const merge = tr.gitMain("merge", "--no-ff", "--no-edit", "-m", `${story.id}: merge ${branch}`, branch);
  if (!merge.ok) await tr.stop(story, `git merge --no-ff ${branch} refused: ${merge.out}`);
  // Read in the process that made the merge commit: a runner resumed after it was launched on main's code with it.
  reloadCheck(tr, story);
  mergeStep(tr, story, "merged");
}

/**
 * Sets `tr.reloadAfter` when the story just merged asks the runner to reload on its new code (story
 * `runner-reload-after-story.md`): its `"reload": true`, or a merge commit whose diff touches the runner's code. Above
 * `parallel` 1 a code change alone does not reload (story `runner-no-auto-reload-parallel.md`): it is logged and noted
 * in the lock as stale code. Read right after the merge, before `fold-run-state` moves `HEAD`; a diff it cannot read
 * leaves only the flag.
 */
function reloadCheck(tr: QueueRun, story: StoryRun): void {
  const { root } = tr.deps;
  const head = tr.deps.git(root, "rev-parse", "HEAD");
  const sha = head.out.trim();
  let files: string[] = [];
  try {
    if (!head.ok || !sha) throw new Error(head.out.trim() || "no merge commit");
    files = changedFiles(root, [`${sha}^1`, sha], tr.deps.git);
  } catch (e) {
    tr.deps.log(`run-queue: ${story.id} merge diff unread (${(e as Error).message}); only the story flag can reload`);
  }
  const parallel = tr.settings.parallel;
  const { reason, skipped } = reloadDecision(story.spec.reload === true, files, tr.runnerFiles, parallel);
  if (skipped.length) {
    tr.deps.log(skipLine(story.id, skipped, parallel));
    tr.deps.staleCode(story.id, skipped);
  }
  if (reason === null) return;
  tr.reloadAfter = { id: story.id, reason };
  // Each story under way in another slot reloads at its next phase.
  for (const s of tr.busy) if (s.story.id !== story.id) tr.reloadSlots.add(s.story.id);
}

/** Whether local main has commits the run branch lacks. */
/** How many times the merge rebases onto main while main keeps moving before it stops for the user. */
export const MERGE_REBASES = 3;

function mainMoved(tr: QueueRun, story: StoryRun): boolean {
  return !tr.deps.git(tr.deps.root, "merge-base", "--is-ancestor", "main", `run/${story.id}`).ok;
}

/**
 * Rebases the run branch onto local main, measured as `step`; on a conflict the run-merger agent settles it, or the
 * runner stops for the user. Returns the paths main changed since the branch's old base. The caller ends the step.
 */
export async function rebaseOntoMain(tr: QueueRun, story: StoryRun, cwd: string, step: string): Promise<string[]> {
  const branch = `run/${story.id}`;
  tr.deps.log(`run-queue: ${story.id} rebasing ${branch} onto main (${step})`);
  tr.begin(story, cwd, step);
  const base = tr.deps.git(cwd, "merge-base", "main", "HEAD");
  if (!base.ok) return tr.stop(story, `git merge-base main HEAD failed before the rebase onto main: ${base.out}`);
  let changed: string[];
  try {
    changed = changedFiles(tr.deps.root, [base.out, "main"], tr.deps.git);
  } catch (e) {
    return tr.stop(story, `the paths main changed could not be read before the rebase: ${(e as Error).message}`);
  }
  const rebase = tr.deps.git(cwd, "rebase", "main");
  if (rebase.ok) return changed;
  // A rebase refused before it began leaves nothing to abort; the abort's own failure says nothing more.
  void tr.deps.git(cwd, "rebase", "--abort");
  if (rebase.reason !== "conflict") return tr.stop(story, `git rebase main failed (${rebase.reason}): ${rebase.out}`);
  tr.deps.log(`run-queue: ${story.id} rebase conflicted; the run-merger agent takes over`);
  const result = resultPath(cwd, { id: story.id, role: "run-merger" });
  const s = tr.settings;
  const run = await tr.deps.agent({ role: "run-merger", id: story.id, model: s.checker.model, effort: s.checker.effort, cwd, prompt: mergerPrompt(story.id, cwd, result) });
  queueRunSession(tr, story, run.session);
  if (run.result === null) return tr.stop(story, `the rebase onto main needs the user: see ${run.log}`);
  const parsed = mergerResultSchema.safeParse(run.result);
  if (!parsed.success) return tr.stop(story, `the run merger's result: ${unusable(result, parsed.error)}; see ${run.log}`);
  const merged: MergerResult = parsed.data;
  if (merged.outcome !== "rebased") await tr.stop(story, `the rebase onto main needs the user: ${merged.note ?? `see ${run.log}`}`);
  return changed;
}

/**
 * The rebase between phases (docs/meta/procedures/runs.md#after-each-phase): before a phase starts, never before a
 * partial phase's rest, whose unit worktrees may still branch from the old commits. No verify follows: the next
 * conductor's baseline takes main's changes in. A tracked change left in the worktree defers it to the next phase.
 * A cloud run never rebases here: it never rewrites the branch it pushed, and the landing's rebase takes main in.
 */
async function rebaseBeforePhase(tr: QueueRun, story: StoryRun, cwd: string, phase: string): Promise<void> {
  if (tr.single !== null || story.rest || !mainMoved(tr, story)) return;
  let entries: { code: string; path: string }[];
  try {
    entries = statusEntries(cwd, tr.deps.git);
  } catch (e) {
    return tr.stop(story, `the run worktree's status could not be read before phase ${phase}: ${(e as Error).message}`);
  }
  // Only a tracked change holds the rebase off: an untracked file rides along.
  if (entries.some((e) => e.code !== "??")) {
    tr.deps.log(`run-queue: ${story.id} main moved, but the run worktree has uncommitted changes; the rebase waits for a later phase`);
    return;
  }
  await rebaseOntoMain(tr, story, cwd, `rebase before phase ${phase}`);
  tr.spend(story);
  tr.save(story);
}

function stepDone(tr: QueueRun, story: StoryRun, step: string): boolean {
  return (story.spent ?? []).some((e) => e.step === step);
}

/**
 * A refill's audit (`backlog.md#auditor`), after its phases and before the retro: the auditor, on the
 * stories the run branch added, then the refill's outcome in its story's state file for the back-off. An auditor
 * that fails is logged, and the runner goes on. A resumed story that already has the step recorded skips it.
 */
async function audit(tr: QueueRun, story: StoryRun, cwd: string): Promise<void> {
  if (stepDone(tr, story, "audit") || story.refill) return;
  const added = refillAdded((...args) => tr.deps.git(cwd, ...args), story.id);
  // Counted before the auditor, which turns an `auto` story that fails to `review`.
  const outcome = refillOutcome(cwd, added, tr.deps.now());
  if (added.length) {
    const s = tr.settings;
    await tr.checkStop(story, "the audit");
    tr.deps.step(story.id, "audit");
    tr.begin(story, cwd, "audit");
    const run = await tr.deps.agent({ role: "auditor", id: story.id, model: s.checker.model, effort: s.checker.effort, cwd, prompt: auditorPrompt(story.spec.epic ?? "", story.id, added, cwd) });
    queueRunSession(tr, story, run.session);
    tr.deps.log(`run-queue: ${auditLogLine(story.id, run)}`);
    tr.spend(story);
  } else tr.deps.log(`run-queue: the refill ${story.id} added no story; no audit`);
  story.refill = outcome;
  tr.save(story);
  tr.deps.log(`run-queue: refill ${story.id}: ${outcome.written} story(ies) written, ${outcome.auto} auto`);
}

/**
 * The retro, in the run worktree before the rebase and the merge, so its idea reaches main with the run and the
 * next planner reads it. A resumed story that already has the step recorded skips it, and so does every story
 * while the settings file's `skipRetro` is set (the optimize then skips too). Its exit is recorded in its `spent`
 * entry; returns it, or the one recorded earlier (null when that entry has none).
 */
async function retro(tr: QueueRun, story: StoryRun, cwd: string): Promise<RetroRun> {
  const recorded = (story.spent ?? []).find((e) => e.step === "retro");
  if (recorded) return { kind: "recorded", exit: recorded.exit ?? null };
  if (tr.refreshLimits().skipRetro) {
    tr.deps.log(`run-queue: retro and optimize for ${story.id} skipped (skipRetro in the settings file)`);
    return { kind: "skipped" };
  }
  const reports = join(cwd, "tmp", "state", "full-runs");
  const inefficient = existsSync(reports)
    ? readdirSync(reports)
        .filter((f) => f.startsWith(`${story.id}-phase-`) && f.endsWith(".md"))
        .map((f) => `${f}: ${reportInefficient(readFileSync(join(reports, f), "utf8"))}`)
    : [];
  const s = tr.settings;
  await tr.checkStop(story, "the retro");
  tr.deps.step(story.id, "retro");
  tr.begin(story, cwd, "retro");
  const run = await tr.deps.agent({ role: "retro", id: story.id, model: s.checker.model, effort: s.checker.effort, cwd, prompt: retroPrompt(story.id, story.sessions ?? [], inefficient, storySpentLine(story)) });
  tr.deps.log(`run-queue: retro for ${story.id} exit ${run.exit}, log ${run.log}`);
  tr.spend(story);
  // `spend` pushed the retro's entry last; its exit tells a later pass (a resume, the landing) whether to optimize.
  const entry = story.spent?.[story.spent.length - 1];
  if (entry?.step === "retro") entry.exit = run.exit;
  tr.save(story);
  tr.deps.log(`run-queue: ${storySpentLine(story)}`);
  return { kind: "ran", exit: run.exit };
}

/** What `retro` did: ran here with its exit, was recorded earlier with the exit its entry holds, or was skipped. */
type RetroRun = { kind: "ran"; exit: number } | { kind: "recorded"; exit: number | null } | { kind: "skipped" };

/** Whether the optimize may follow `retro`: only a retro that exited 0, here or in an earlier pass. */
function retroSucceeded(retro: RetroRun): boolean {
  switch (retro.kind) {
    case "ran":
    case "recorded":
      return retro.exit === 0;
    case "skipped":
      return false;
    default:
      return assertNever(retro, "retro kind");
  }
}

/**
 * After a retro that exited 0 (`retroSucceeded`), applies its tips in the run worktree (`npm run optimize -- --in-place`), waited for:
 * the applier's commits sit on the run's branch and the merge lands them. A failure is logged and does not stop the runner.
 * Skipped, and logged, while another slot is busy.
 */
async function optimize(tr: QueueRun, story: StoryRun, cwd: string, retro: RetroRun): Promise<void> {
  if (stepDone(tr, story, "optimize") || !retroSucceeded(retro) || tr.refreshLimits().skipRetro) return;
  // While another slot is busy no optimize runs here: the next optimize, after a later merge, takes the idea up.
  const others = tr.busy.filter((s) => s.story.id !== story.id).map((s) => s.story.id);
  if (others.length) {
    tr.deps.log(`run-queue: ${story.id} optimize skipped: ${others.join(", ")} ${others.length > 1 ? "are" : "is"} under way; the retro's idea waits for the next optimize`);
    return;
  }
  const { root } = tr.deps;
  const logFile = optimizeLogPath(story.id, root);
  const log = relative(root, logFile);
  tr.deps.step(story.id, "optimize");
  tr.begin(story, cwd, "optimize");
  tr.deps.log(`run-queue: optimize for ${story.id} started in ${relative(root, cwd)}, log ${log}`);
  const exit = await tr.deps.runLogged(cwd, logFile, "npm", ["run", "-s", "optimize", "--", "--in-place", story.id]);
  tr.deps.log(exit === null ? `run-queue: optimize for ${story.id} did not start` : `run-queue: optimize for ${story.id} exit ${exit}, log ${log}`);
  tr.spend(story);
  tr.save(story);
  tr.deps.log(`run-queue: ${storySpentLine(story)}`);
}
