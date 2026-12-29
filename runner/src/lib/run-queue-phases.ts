/**
 * The runner's phase loop and the end of a story (runner/docs/runs.md#after-each-phase): the phases, the
 * merge, the rebases onto `main`, the audit, the retro and the optimize step. `runner/src/run-queue.ts` calls them,
 * with its `QueueRun` passed as `tr`.
 */
import { appendFileSync, existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, relative, join } from "node:path";
import type { QueueRun } from "../run-queue.ts";
import { type Backlog, closeFinishedEpic, finishedEpic, loadBacklog, type Story } from "./backlog.ts";
import { REFILL_KIND } from "./backlog-standing.ts";
import { readOwnChanges, undeclaredAreaLines } from "./backlog-areas.ts";
import { setupDue, setupLog, syncCheckout } from "./setup-sync.ts";
import { DONE_STORIES_DIR, epicFile, findEpic, type PhaseName, phaseName, planFile, PLANS_ACTIVE_DIR, runBranch, runStateDir, STORIES_DIR } from "./plan-paths.ts";
import { type BranchChange, commitChanges } from "./run-queue-branch-files.ts";
import { liftHold, planText, queueRunSession, phasesLeft, yieldOverParallel } from "./run-queue-planning.ts";
import { z } from "zod";

import { tmpRel } from "./tmp-paths.ts";
import { narrow, storyOf, type Running, type StoryRun } from "./run-queue-life.ts";
import { JOURNAL_STEPS, type JournalStep, type MergeChanges, phaseStep, rebaseStep, type SpentStep } from "./backlog-schemas.ts";
import { mergeChanges } from "./git-line-stats.ts";
import { awaitClean } from "./run-queue-dirty.ts";
import { LOW_MEMORY } from "./heavy-lock.mjs";
import { statusEntries } from "./git-status.ts";
import { changedFiles, OWN_RUN, ownScript, programOf, resultPath } from "./run-queue-procs.ts";
import { type RebaseConflicts, readConflicts } from "./rebase-conflicts.ts";
import { mergerPrompt, auditorPrompt, retroPrompt, checkFixPrompt } from "./run-queue-prompts.ts";
import { type ModelOverrides, overridesOf, type RunnerSettings, contextTokens, countedMerge, type Transport } from "./run-queue-settings.ts";
import { checkerAgent, resolveModel, storyOwnerModel } from "./runner-models.ts";
import { changesBy, closeOpportunity, refillAdded, refillOutcome, auditLogLine } from "./run-queue-standing.ts";
import { type NewStepCost, type Outcome, blockingDirtyPaths, EFFORTS, reportOutcome, reportIncidents, remainingLine, reportInefficient, reportResized, reportSameFix, reportSplit, storySpentLine } from "./run-queue-state.ts";
import type { Command } from "./backlog-commands.ts";
import { blocked } from "./run-queue-park.ts";
import { retroGate } from "./retro-gate.ts";
import { retroSizes } from "./retro-sizes.ts";
import { DRIVER_WAIT, optimizeLogPath, unusable, withMergeLock } from "./runner-lock.ts";
import { DRIVER_EXIT } from "./launch-requests.ts";
import { NO_ORIGIN, pushMain } from "./push-main.ts";
import { reloadCheck } from "./run-queue-reload.ts";
import { handoffIssues, landableCut } from "./handoff-check.ts";
import { acceptSplit, addSplitDependents, logSplitNotes } from "./run-queue-split.ts";
import { type GateDeps, runGate } from "./gate-test-reruns.ts";
import { type CheckResult, CheckResultError, commandText, fillCommand, readCheckResult } from "./project-checks.ts";
import type { ProjectSettings, RunSpec } from "./project-settings.ts";
import { checkReads, matchesAny } from "./path-patterns.ts";
import { makeSnapshot, removeSnapshot } from "./snapshot-worktree.ts";
import { withRefillDone } from "./handoff-progress.ts";
import type { MainCheckout, RunCheckout } from "./checkouts.ts";
import { retroPack } from "./retro-pack.ts";
import { clearCut, type CutMark, type CutRest, readCut, writeCut } from "./story-cut.ts";
import { carryOutAbort, cutNow, endStepEnded, endStepHold, holdsWork, phaseHolds, stopNowOf, watched } from "./run-queue-stop-now.ts";
import { noOptimize } from "./run-story-optimize.ts";
import { readAbort } from "./story-abort.ts";
import { checkStop, gitMain, park, spend, stop } from "./run-queue-taken-up.ts";
import { placeOf, type WaitEvent } from "./story-states.ts";
import { MAIN_BRANCH, PROJECT } from "./this-project.ts";

/** The run merger's result file. A model writes it, so a key the schema does not know is dropped, never refused. */
const mergerResultSchema = z.object({ outcome: z.enum(["rebased", "stopped"]), note: z.string().optional() });
/** The run merger's result file after its fix of a failed verify (`verifyAfterRebase`): fixed and committed, or stopped on a choice. */
const verifyFixSchema = z.object({ outcome: z.enum(["fixed", "stopped"]), note: z.string().optional() });
type MergerResult = z.infer<typeof mergerResultSchema>;

/** Each phase through `conduct`, one phase owner a phase, until an owner reports `DONE` (runner/docs/runs.md#after-each-phase). */
export async function runPhases(tr: QueueRun, id: string): Promise<void> {
  const cwd = tr.deps.worktree(id);
  const running = (): StoryRun<Running> => narrow(tr.get(id), "running");
  for (;;) {
    // An abort (`backlog abort`) lands nothing: carried out at the top of each pass, before anything else is read.
    const abort = marks(() => readAbort(tr.deps.root, id));
    if (abort === undefined) return stop(tr, id, `story ${id}'s abort mark does not read`, "story");
    if (abort !== null) return carryOutAbort(tr, id, abort);
    if (!existsSync(cwd)) return stop(tr, id, `the run worktree ${relative(tr.deps.root, cwd)} is missing`, "story");
    const story = running();
    const phase = story.life.phase;
    // A phase whose `DONE` is recorded (a stop may have come after it) leaves only the merge.
    if (story.life.finished.includes(phase)) {
      if (planText(cwd, id) !== null) await landLeftoverPlan(tr, id, phase);
      tr.apply({ kind: "finishing", id });
      return;
    }
    // The owner runs at the story's own `effort`, with no default: a story with none stops for its writer to set one.
    const effort = story.spec.effort;
    if (effort === undefined) return stop(tr, id, `story ${id} sets no \`effort\`, which its phase owners run at: set one of ${EFFORTS.join(", ")} in its front matter (backlog.md#frontmatter-fields, planning.md#choosing-effort)`, "story");
    // A cut `--now` lands the landable cut the handoff names, with no owner unless none of its commits is named for
    // it; a pause, with `now` or not, and a slot a lowering of `parallel` with `now` owes hold the story here, before a
    // phase fresh or a rest and before its rebase (stops.md#cutting-a-story).
    const marked = marks(() => readCut(tr.deps.root, id));
    if (marked?.now && (await cutNow(tr, id, cwd, phase, marked)) === "landed") continue;
    const at = `phase ${phase}${story.life.rest ? " (rest)" : ""}`;
    await phaseHolds(tr, id, at);
    const { phaseCap } = tr.settings;
    // A cut (`backlog cut`, stops.md#cutting-a-story) makes the next phase the story's final one; a phase after the
    // cut's stops the story, since the cut phase handed off without reaching a landable cut.
    let cut: CutMark | null;
    try {
      cut = readCut(tr.deps.root, id);
    } catch (e) { // fallback: user input that is reported: a hand-edited mark that does not read stops the story with why
      return stop(tr, id, (e as Error).message, "story");
    }
    if (cut?.phase !== undefined && phaseNumber(phase) > phaseNumber(cut.phase as PhaseName)) await cutStop(tr, id, cut);
    if (phaseNumber(phase) > phaseCap) await capPark(tr, id, phase, phaseCap);
    const rest = story.life.rest;
    // A graceful stop lets a phase started before finish its rest: only a fresh phase waits.
    if (!rest) await checkStop(tr, id, `phase ${phase}`, true);
    // A lowered `parallel` takes effect here: a slot over it gives its story up, to go on once a slot frees.
    if (!rest) await yieldOverParallel(tr, id, `phase ${phase}`);
    if (!rest) liftHold(tr, id);
    // Read once, so the driver check and the owner's launch agree: a change of `transport` between the two would
    // otherwise send a launch to a driver no check had found (driver-session.md#the-driver-session).
    const transport = sessionTransport(tr);
    // A phase whose owner handed off but whose gate a mark ended (`gateOwed`): the handoff check and the gate run again
    // with no owner session, so no rebase, reading, ceiling or driver is waited for; a fix waits for its driver as ever.
    if (story.life.gateOwed) {
      tr.deps.log(`run-queue: ${id} phase ${phase}'s gate ended partway: the handoff check and the gate run again, with no owner session`);
      await checkPhase(tr, { id, cwd, phase, launch: ownerLaunch(tr, story, phase, cut, effort, transport), transport, ended: null, outcome: "HANDOFF" });
      continue;
    }
    // The rebase needs no driver session: a conflict's run merger waits for one in the slot (`QueueRun.logged`).
    await tr.mode.rebaseBeforePhase(tr, id, cwd, phase);
    // A mark that came during the rebase or its run merger holds the story here, the rebase run on to its end.
    await phaseHolds(tr, id, at);
    // A failed reading, the ceiling and a missing driver session each hold the story in its slot with nothing
    // recorded, for a poll at a time (`waitHere`): each poll is a pass of its own, which reads the marks, the
    // settings and the reading again. A cloud run stops the runner on the first two, as its one story ends the run.
    const before = tr.deps.usage(cwd, `before ${id}.md phase ${phase}`);
    if (!before) {
      if (!tr.mode.idles) return stop(tr, id, `the usage reading failed before phase ${phase}`, "runner");
      await waitHere(tr, id, at, "usage-short", `for a usage reading: the reading failed before phase ${phase}`, `phase ${phase} starts once a reading succeeds`);
      continue;
    }
    // The ceiling check (queues.md#the-window), before each phase, the story's first included: the phase starts only
    // while the reading is below the ceiling. It forecasts nothing; a phase running in another slot finishes, so a run
    // can pass the ceiling by what its running phases spend. Read here, so lowering the ceiling in the settings holds
    // a running story at its next phase, and raising it lets a waiting story go on within a poll.
    const { ceiling } = tr.limits;
    if (before.used >= ceiling) {
      const window = `the 7-day window is at ${before.used}%, ceiling ${ceiling}%`;
      if (!tr.mode.idles) return stop(tr, id, `window: ${window}. Resume after the window frees up`, "runner");
      await waitHere(tr, id, at, "usage-short", `for the ceiling: ${window}`, `phase ${phase} starts once the window is below the ceiling`);
      continue;
    }
    // Under the session transport every agent launches through the driver session: with none there, the story waits
    // for one (driver-session.md#the-driver-session).
    const quiet = transport.transport ? tr.deps.driver() : null;
    if (quiet !== null) {
      await waitHere(tr, id, at, "driver-gone", DRIVER_WAIT, `${quiet}; phase ${phase}'s owner launches once its heartbeat is fresh`);
      continue;
    }
    tr.waitOver(id);
    tr.deps.log(`run-queue: ${id} phase ${phase} (cap ${phaseCap})${rest ? " (rest)" : ""} starts: 7d ${before.used}% (ceiling ${ceiling}%)`);
    tr.begin(id, cwd, phaseStep(phase), before);
    // The phase's start, for the runner UI's waits so far: a rest goes on with its phase's.
    tr.deps.phaseStart(id, rest);
    // The phase at the cap, its rest and its fix are told they are the last, so the owner cuts the story where the
    // branch would merge (final-phase.md#cap-cut).
    if (cut !== null && cut.phase === undefined) {
      cut = { ...cut, phase };
      writeCut(tr.deps.root, id, cut);
      tr.deps.log(`run-queue: ${id} is cut (${cut.reason}): phase ${phase} is its final phase, and a new story takes the rest`);
    }
    const launch = ownerLaunch(tr, story, phase, cut, effort, transport);
    // The owner's own session has no step: one a resumed phase left in the lock (a gate, a fix) goes.
    tr.deps.step(id, null);
    // The packages a rebase brought may not be installed yet: its install failed before a stop, or was cut off.
    if (setupDue(cwd, tr.deps.project().checks.setup) !== null) await syncWorktree(tr, id, cwd);
    tr.moved(id, "phase-launched");
    const { value: run, ended: endedBy } = await watched(tr, id, { transport: transport.transport ?? "process", what: "its phase under way" }, () => tr.deps.phase(cwd, id, phase, launch));
    // Once its owner has returned, a phase is two writes: that it started, with its session, and how it ended. A handoff
    // has a third between them, the owner's spend, as its gate starts (`checkPhase`).
    tr.apply({ kind: "phase-started", id, ...(run.session ? { session: run.session } : {}) });
    const { entry } = spend(tr, id, false);
    // `begin` opened the step above, so `spend` has its entry to hand back.
    if (!entry) throw new Error(`${id} phase ${phase}: its usage entry is missing`);
    const spent = { ...entry, model: launch.model };
    if (!run.ok || run.report === null) {
      // A launch the driver session's side gave up, or one a pause now or an owed slot ended (`holdsWork`), ended the
      // phase partway, with no report, and is no fault of the story's: its spend is marked `interrupted`, so its rest
      // goes out under `--ended`, and nothing else is recorded, so the breaker counts nothing.
      tr.apply({ kind: "spend-recorded", id, spent: run.driver || holdsWork(endedBy) ? { ...spent, interrupted: true } : spent });
      // A phase a mark ended at once: the top of the loop carries it out (an abort, a cut now) or holds the story (a
      // pause now, an owed slot).
      if (endedBy !== null || stopNowNamed(tr, id)) continue;
      if (run.driver) {
        await endedWait(tr, id, phase, `phase ${phase} was given up on the driver session's side (${run.line})`);
        continue;
      }
      return stop(tr, id, `phase ${phase} failed: ${run.line}`, "story");
    }
    const outcome = reportOutcome(run.report);
    const cost = entry.usd !== undefined ? { phase, units: 0, usd: entry.usd, model: launch.model } : null;
    const ended: PhaseEnded = { kind: "phase-ended", id, spent, ...(cost ? { cost } : {}) };
    // A stop after the phase records how it ended first, leaving the phase as it is, so a `--resume` after one reruns
    // the phase as its rest.
    const stopEnded = (reason: string): Promise<never> => {
      tr.apply({ ...ended, next: null });
      return stop(tr, id, reason, "story");
    };
    await dirtyCheck(tr, id, cwd, phase, stopEnded);
    if (outcome === null) return stopEnded(`the report of phase ${phase} has no outcome on its first line`);
    // A `- Split:` is taken only on a `DONE` from the final phase, naming a story file on the run branch whose `from`
    // names this story; any other stops the story (final-phase.md#cap-cut).
    const split = reportSplit(run.report);
    if (split !== null) {
      const refused = acceptSplit(tr, id, cwd, { phase, outcome, final: launch.final, split, cut: cut?.phase === phase ? cut : null });
      if (refused !== null) return stopEnded(refused);
    }
    if (outcome === "PARKED" || outcome === "BLOCKED") {
      tr.apply({ ...ended, next: null });
      return blocked(tr, id, cwd, phase);
    }
    await checkPhase(tr, { id, cwd, phase, launch, transport, ended, outcome });
  }
}

/**
 * Story `story`'s owner launch for phase `phase` (`PhaseLaunch`), resolved once, so the launch and the phase's records
 * agree on the owner's alias: the story's own `model` on main resolved, over `modelOverrides`, else `OWNER_MODEL`
 * resolved through them (`storyOwnerModel`). It
 * runs at the story's `effort`; it is final at the `phaseCap` or at the phase of the user's cut (`cut`); the rest of a
 * phase that ended partway (`cut-off`) goes out under `--ended`; `transport` is the one the pass read.
 */
function ownerLaunch(tr: QueueRun, story: StoryRun<Running>, phase: PhaseName, cut: CutMark | null, effort: string, transport: { transport?: "session" }): PhaseLaunch {
  const s = tr.settings;
  const { rest } = story.life;
  const cutHere = cut?.phase === phase;
  const final = phaseNumber(phase) === s.phaseCap || cutHere;
  const cutFields = cutHere ? { cut: cut!.reason, ...(cut!.rest === "story" ? {} : { cutRest: cut!.rest }) } : {};
  // The rest of a phase that ended partway says so in its prompt, and names what it left unchecked.
  const partway = placeOf(story.life) === "cut-off" ? { ended: true } : {};
  return { rest, ...partway, final, ...cutFields, model: storyOwnerModel(story.spec.model, s), effort, modelOverrides: overridesOf(s), contextThreshold: contextTokens(s.contextThreshold), ...transport };
}

/** A phase's `phase-ended` but for how it ended (`PhaseEndAt`): the owner's spend, and its cost when it has one. */
type PhaseEnded = Omit<Extract<Command, { kind: "phase-ended" }>, "finished" | "next" | "gateOwed" | "spent"> & { spent: NewStepCost };

/** How a phase ended, besides its spend: the phase finished or not, the phase to run next, and whether its gate is owed. */
type PhaseEndAt = { finished?: PhaseName; next: PhaseName | null; gateOwed?: true };

/** What the checks after a phase's report read (`checkPhase`). */
type PhaseEnd = {
  id: string;
  cwd: RunCheckout;
  phase: PhaseName;
  /** The owner's launch, which its fix follows. */
  launch: PhaseLaunch;
  /** The launch's transport field, read once at the pass's start (`sessionTransport`). */
  transport: { transport?: "session" };
  /** The owner's `phase-ended`; null on a pass that runs an owed gate (`gateOwed`), which runs no owner. */
  ended: PhaseEnded | null;
  outcome: Outcome;
};

/**
 * After story `ctx.id`'s phase `ctx.phase` reported (runner/docs/runs.md#after-each-phase): a handoff that
 * fails the handoff check, or then the gate (the full `npm test` and verify), gets one fix, a fresh owner session on
 * the same phase, as a step of its own, and the check and the gate run again after it; then how the phase ended is
 * recorded (`recordEnd`) with the phase to run next. A gate a mark ended at once (`watched`) that had not passed is
 * recorded owed (`gateOwed`) and the top of the loop carries the mark out or holds the story; the pass that goes on
 * runs this again with no owner (`ctx.ended` null). The spend of the owner is written as the gate starts, and the fix's
 * as it returns, so a runner that dies in the gate or the fix loses neither.
 */
async function checkPhase(tr: QueueRun, ctx: PhaseEnd): Promise<void> {
  const { id, cwd, phase, launch, outcome } = ctx;
  const ending = ctx.transport.transport ?? "process";
  // What the phase's end still has to write of its spend: the owner's until the gate starts, and a fix's that ended partway.
  const unwritten: SpendLeft = { owner: ctx.ended, ran: ctx.ended !== null, partway: null };
  const record = (end: PhaseEndAt): void => recordEnd(tr, id, unwritten, end);
  const stopEnded = (reason: string): Promise<never> => {
    record({ next: null });
    return stop(tr, id, reason, "story");
  };
  const check = async (): Promise<{ what: string; issues: string[]; gate: boolean; ended: boolean }> => {
    const issues = handoffCheck(cwd, id);
    if (issues.length) return { what: "the handoff check", issues, gate: false, ended: false };
    const gated = await watched(tr, id, { transport: ending, what: "its gate" }, (ended) => phaseGate(tr, id, cwd, ended, phase));
    // A gate that passed before its end came keeps its pass.
    return { what: "the gate", issues: gated.value, gate: true, ended: gated.ended !== null && gated.value.length > 0 };
  };
  const gateEnded = (): void => {
    record({ next: null, gateOwed: true });
    tr.deps.step(id, null);
    tr.deps.log(`run-queue: ${id} phase ${phase}'s gate ended partway; it runs again, after the handoff check, when the story goes on`);
  };
  // The gate's step, and the fix's below, show on the slot's stage (`P2 gate`, `P2 fix`) until the checks are through.
  if (handsOff(outcome)) {
    tr.moved(id, "gate-started");
    // After the move: at `phase-over` the store reads an owner's spend as a phase that left no report.
    if (ctx.ended) {
      const { spent, ...owner } = ctx.ended;
      tr.apply({ kind: "spend-recorded", id, spent });
      unwritten.owner = owner;
    }
    tr.deps.step(id, "gate");
  }
  const first = handsOff(outcome) ? await check() : null;
  if (first?.ended) return gateEnded();
  if (first?.issues.length) {
    tr.deps.log(`run-queue: ${id} phase ${phase}'s handoff fails ${first.what} (${first.issues.join("; ")}); its owner fixes it once`);
    tr.deps.step(id, "fix");
    // A mark that came while the fix waited for a driver leaves the phase as it is, for the loop's top.
    if (!(await fixDriver(tr, id, phase, ctx.transport, () => record({ next: null })))) return;
    tr.begin(id, cwd, phaseStep(phase, true));
    tr.moved(id, "fix-launched");
    // The fix follows the phase's report: nothing of it ended partway, whatever the phase's own launch said.
    const { ended: _ended, ...owner } = launch;
    const fixLaunch = { ...owner, rest: true, ...(first.gate ? { gate: first.issues } : { fix: first.issues }) };
    const { value: fix, ended: fixEnded } = await watched(tr, id, { transport: ending, what: "its handoff fix" }, () => tr.deps.phase(cwd, id, phase, fixLaunch));
    queueRunSession(tr, id, fix.session);
    const fixed = spend(tr, id, false).entry;
    // A fix that ended partway (its driver lost, a pause now, an owed slot) is marked so: its phase's rest goes out under `--ended`.
    // The mark puts the phase at `cut-off`, where its end can't come any more, so that spend is written after the end.
    if (fixed) {
      unwritten.ran = true;
      const spent = { ...fixed, model: launch.model };
      if (fix.driver || holdsWork(fixEnded)) unwritten.partway = { ...spent, interrupted: true };
      else tr.apply({ kind: "spend-recorded", id, spent });
    }
    // A fix a mark ended: the phase stays as it is, and the top of the loop carries the mark out or holds the story.
    if (!fix.ok && (fixEnded !== null || stopNowNamed(tr, id))) {
      record({ next: null });
      return;
    }
    // A fix the driver session's side gave up ended partway, as a phase's launch does: the phase stays as it is, and
    // goes on as its rest under `--ended`, whose handoff the check and the gate then read again.
    if (fix.driver) {
      record({ next: null });
      tr.deps.step(id, null);
      return endedWait(tr, id, phase, `phase ${phase}'s fix was given up on the driver session's side (${fix.line})`);
    }
    await dirtyCheck(tr, id, cwd, phase, stopEnded);
    if (fix.ok && fix.report !== null) {
      tr.moved(id, "gate-started");
      tr.deps.step(id, "gate");
    }
    const still = fix.ok && fix.report !== null ? await check() : { what: "its fix", issues: [`the fix failed: ${fix.line}`], ended: false };
    if (still.ended) return gateEnded();
    if (still.issues.length) return stopEnded(`phase ${phase}'s handoff still fails ${still.what} after one fix: ${still.issues.join("; ")}`);
  }
  tr.deps.step(id, null);
  const done = outcome === "DONE";
  // `DONE` keeps the phase as the story's last; a handoff (an older conductor's `PARTIAL` too) moves it to the next.
  record({ finished: phase, next: done ? null : phaseName(phaseNumber(phase) + 1) });
  tr.deps.log(`run-queue: ${id} phase ${phase} ${outcome}`);
  const left = done ? 0 : phasesLeft(tr.get(id));
  tr.deps.log(`run-queue: ${remainingLine(tr.after(id).map((r) => ({ phases: r.life.status === "todo" ? undefined : r.life.phases })), id, left, storiesLimitNote(tr, id))}`);
  // A handoff the last phase left in the tree is removed here, so the loop's top finds the story done and merges.
  if (done && planText(cwd, id) !== null) await landLeftoverPlan(tr, id, phase);
  // A cloud run pushes at the end of each pass, once the state names the phase to run next, so a lost session
  // loses at most one phase and its successor resumes where this one left off: `flush` commits nothing.
  await tr.mode.phaseEnded(tr, id);
}

/** What a phase's end still has to write of the sessions that ran for it (`recordEnd`). */
type SpendLeft = {
  /** The owner's `phase-ended`, without its spend once that is written; null on a pass that runs an owed gate. */
  owner: PhaseEnded | Omit<PhaseEnded, "spent"> | null;
  /** Whether an owner or a fix ran on this pass. */
  ran: boolean;
  /** The spend of a fix that ended partway, marked `interrupted`. */
  partway: NewStepCost | null;
};

/**
 * Records how story `id`'s phase ended (`end`): its `phase-ended`, with what is `left` of its spend, then the spend of a
 * fix that ended partway. On a pass that runs an owed gate, with no owner and no fix, only a finished phase is recorded
 * (`phase-skipped`, which takes `gateOwed` off), and the phase else stays as it is.
 */
function recordEnd(tr: QueueRun, id: string, left: SpendLeft, end: PhaseEndAt): void {
  if (left.ran) tr.apply({ ...(left.owner ?? { kind: "phase-ended", id }), ...end });
  else if (end.finished !== undefined) tr.apply({ kind: "phase-skipped", id, finished: end.finished, next: end.next });
  if (left.partway) tr.apply({ kind: "spend-recorded", id, spent: left.partway });
}

/**
 * Stops story `id` by `stopEnded`, which records how its phase `phase` ended first, when its run worktree `cwd` is
 * dirty after the phase's owner or its fix, but for the paths a phase may leave (`blockingDirtyPaths`).
 */
async function dirtyCheck(tr: QueueRun, id: string, cwd: RunCheckout, phase: PhaseName, stopEnded: (reason: string) => Promise<never>): Promise<void> {
  let entries: { code: string; path: string }[] = [];
  try {
    entries = statusEntries(cwd, tr.deps.gitRaw);
    // fallback: an unread status stops the story with git's message
  } catch (e) {
    return stopEnded(`the run worktree's status could not be read after phase ${phase}: ${(e as Error).message}`);
  }
  const dirty = blockingDirtyPaths(entries, id, planText(cwd, id) ?? "", cwd);
  if (dirty.length) return stopEnded(`the run worktree is dirty after phase ${phase}: ${dirty.join(", ")}`);
}

/**
 * The transport field of a launch, read from the run keys at the launch: `{ transport: "session" }` under the session
 * transport, else nothing, so a `claude -p` launch's fields are what they were before the key.
 */
export function sessionTransport(tr: Pick<QueueRun, "refreshLimits">): { transport?: "session" } {
  return tr.refreshLimits().transport === "session" ? { transport: "session" } : {};
}

/** What `deps.phase` launches: the owner's model and effort (the story's own `effort`), the context threshold, and a fix of a failed handoff. */
export type PhaseLaunch = {
  /** The phase was started before (`--rest`). */
  rest: boolean;
  /** With `rest`, the phase ended partway, with no report, when its driver was lost or a pause now or an owed slot ended it (`--ended`, stops.md#an-ended-phase). */
  ended?: boolean | undefined;
  /** The phase is the last the `phaseCap` allows, or a cut's (`--final`), so it ends with its Definition of Done holding or at a landable cut (`final-phase.md#cap-cut`). */
  final: boolean;
  /** The reason of the user's cut (`backlog cut`), for the phase it makes final (`--cut`). */
  cut?: string | undefined;
  /** Where the user's cut sends its rest when not into a new story (`--cut-rest`). */
  cutRest?: Exclude<CutRest, "story"> | undefined;
  /** The alias the owner runs on, resolved (`storyOwnerModel`), which its records keep. */
  model: string;
  effort: string;
  /** The runner's model overrides, alias to alias (`--model-override`, carried to the owner's subagents); `{}` for none. */
  modelOverrides: ModelOverrides;
  /** The context hook's threshold for the owner's session, in tokens (`PHASE_OWNER_CONTEXT`). */
  contextThreshold: number;
  /** `session` to launch the owner through the driver session (`conduct --transport session`); absent, a `claude -p` process. */
  transport?: Transport | undefined;
  /** The handoff check's issues, for the one fresh session that fixes the handoff. */
  fix?: string[] | undefined;
  /** The gate's issues (`phaseGate`), for the one fresh session that fixes what the full `npm test` or verify found. */
  gate?: string[] | undefined;
};

/** `read` of a mark, or undefined when the mark does not read (a hand-edited record), so the caller stops the story with why. */
function marks<T>(read: () => T): T | undefined {
  try {
    return read();
  } catch { // fallback: user input that is reported: the caller stops the story naming the mark
    return undefined;
  }
}

/** Whether story `id` has a mark that ends its phase at once (`stopNowOf`); a mark that does not read counts, so the top of the loop stops on it. */
function stopNowNamed(tr: QueueRun, id: string): boolean {
  return marks(() => stopNowOf(tr, id)) !== null;
}

/**
 * Story `id` waits in its slot before `at`, by `event`, for `reason`, the words after *waiting* (`QueueRun.waitInSlot`), with
 * nothing recorded, for one poll; the caller's next pass of `runPhases` reads the marks, the settings and the reading
 * again. A stop or a reload asked meanwhile acts on it first, a rest's included, since no step of it runs.
 */
async function waitHere(tr: QueueRun, id: string, at: string, event: WaitEvent, reason: string, line: string): Promise<void> {
  await checkStop(tr, id, at, true);
  await tr.waitInSlot(id, event, reason, line);
}

/**
 * Story `id`'s phase `phase`, or its fix, ended partway when the driver session's side gave its launch up (`what`):
 * the story waits in its slot, the phase as it is, and a later pass launches it as its rest under `--ended`
 * (`ownerLaunch`) once a driver is there, with no rebase and the worktree as the phase left it (stops.md#an-ended-phase).
 */
async function endedWait(tr: QueueRun, id: string, phase: PhaseName, what: string): Promise<void> {
  await waitHere(tr, id, `phase ${phase} (rest)`, "driver-gone", DRIVER_WAIT, `${what}; it goes on as its rest once a driver session is there`);
}

/**
 * Waits in story `id`'s slot, with nothing recorded, until a driver session is there for phase `phase`'s fix: at once
 * under the process transport (`transport`) or with one there. A mark that ends a step at once (`stopNowOf`: an abort,
 * a cut or a pause `--now`, an owed slot) that comes meanwhile ends the wait with false, and a stop or a reload asked
 * meanwhile ends the slot (`checkStop`), each after `leave` records the phase as it is, so the phase goes on as its rest.
 */
async function fixDriver(tr: QueueRun, id: string, phase: PhaseName, transport: { transport?: "session" }, leave: () => void): Promise<boolean> {
  for (let quiet = transport.transport ? tr.deps.driver() : null; quiet !== null; quiet = tr.deps.driver()) {
    if (stopNowNamed(tr, id)) {
      leave();
      return false;
    }
    try {
      await checkStop(tr, id, `phase ${phase} (rest)`, true);
    } catch (e) {
      leave();
      throw e;
    }
    await tr.waitInSlot(id, "driver-gone", DRIVER_WAIT, `${quiet}; phase ${phase}'s fix launches once its heartbeat is fresh`);
  }
  tr.waitOver(id);
  return true;
}

/** A phase's number: `3` for `3` (or an older plan's `P3`); 0 when it names none. */
export function phaseNumber(phase: PhaseName): number {
  return Number(/\d+/.exec(phase)?.[0] ?? 0);
}

/** Whether an outcome hands the story to a next phase: `HANDOFF`, or an older conductor's `PARTIAL`. */
function handsOff(outcome: Outcome | null): boolean {
  return outcome === "HANDOFF" || outcome === "PARTIAL";
}

/** The handoff check (`handoffIssues`) of story `id`'s handoff in its run worktree, against its story file there. */
function handoffCheck(cwd: RunCheckout, id: string): string[] {
  const handoff = planText(cwd, id);
  const story = join(cwd, STORIES_DIR, `${id}.md`);
  if (handoff === null) return [`there is no handoff at \`${PLANS_ACTIVE_DIR}/${id}.md\``];
  if (!existsSync(story)) return [`there is no story file \`${STORIES_DIR}/${id}.md\` to check the handoff against`];
  return handoffIssues(cwd, handoff, withRefillDone(cwd, id, readFileSync(story, "utf8")));
}

/**
 * The gate of story `id` in its run worktree `cwd`, which the runner rebased onto the main branch before the phase, after
 * a handoff that passes the handoff check (runner/docs/queues.md#the-gate): `runGate`'s issues, none when it
 * passes. Once `ended` (a mark ended the gate, `watched`), no check starts, and the gate fails with `GATE_ENDED`. Each
 * failure it drops as not the branch's is logged, and with `phase` also added to that phase's report as a `- Gate:`
 * line, where the ledger's probes read it.
 */
export async function phaseGate(tr: QueueRun, id: string, cwd: RunCheckout, ended: () => boolean = () => false, phase?: PhaseName): Promise<string[]> {
  const project = tr.deps.project();
  const report = phase === undefined ? null : join(cwd, "tmp", "state", "full-runs", `${id}-phase-${phase}.md`);
  return runGate(gateDeps(tr, project, cwd, ended, report), project.checks, id, planText(cwd, id) ?? "");
}

/** Where a check writes its result, from the checkout it runs in. */
const CHECK_RESULT = tmpRel("state", "check-result.json");

/** The suffix of the detached checkout of the main branch the gate runs a failed check in; it ends in `.baseline`, so it is no unit worktree. */
const GATE_MAIN_SUFFIX = ".gate.baseline";

/** The real runs of the gate (`runGate`) for run worktree `cwd` of `project`; `report`: the phase report that keeps each dropped failure, if any. */
function gateDeps(tr: QueueRun, { checks, mainBranch: main }: ProjectSettings, cwd: RunCheckout, ended: () => boolean, report: string | null): GateDeps {
  const valuesAt = (checkout: string, log: string) => ({ main, log: join(checkout, log), result: join(checkout, CHECK_RESULT) });
  const resultAt = (file: string): CheckResult | null => {
    try {
      return readCheckResult(file);
    } catch (error) { // fallback: a file the project's check wrote, reported: the check counts as one that wrote none
      if (!(error instanceof CheckResultError)) throw error;
      tr.deps.log(`run-queue: ${error.message}`);
      return null;
    }
  };
  return {
    cwd,
    run: async (checkout, command, spec, log, files) => {
      const values = { ...valuesAt(checkout, log), ...(files ? { files } : {}) };
      const exit = await tr.deps.check(command, spec, { cwd: checkout, values, log: values.log });
      return { exit, result: resultAt(values.result) };
    },
    failures: async (checkout, log) => (checks.failures ? await tr.deps.failures(checks.failures.command, checks.failures, { cwd: checkout, values: { main, log: join(checkout, log) } }) : ""),
    named: (command) => commandText(fillCommand(command, { worktree: cwd, ...valuesAt(cwd, tmpRel("logs", "gate.log")) })),
    readLog: (checkout, log) => (existsSync(join(checkout, log)) ? readFileSync(join(checkout, log), "utf8") : null),
    has: (checkout, file) => existsSync(join(checkout, file)),
    onMain: async (body) => {
      const commit = tr.deps.git(cwd, "rev-parse", "--verify", `${main}^{commit}`);
      if (!commit.ok) throw new Error(`the gate cannot read the commit of ${main} in ${cwd} to run its failed check there`);
      const checkout = makeSnapshot(cwd, commit.out.trim(), tr.deps.git, GATE_MAIN_SUFFIX);
      try {
        return await body(checkout);
      } finally {
        removeSnapshot(cwd, tr.deps.git, GATE_MAIN_SUFFIX);
      }
    },
    ended,
    log: (line) => tr.deps.log(line),
    dropped: (line) => {
      tr.deps.log(line);
      if (report !== null && existsSync(report)) appendFileSync(report, `- Gate: ${line}\n`);
    },
  };
}

/**
 * The phase cap: story `id` is at phase `phase`, past the `phaseCap` setting, with its Definition of Done not held and
 * no landable cut reached (`final-phase.md#cap-cut`). It parks with its handoff for the user, one decision naming what
 * to do; the text quotes the handoff's **Landable cut:** line, which says why no cut was made.
 */
async function capPark(tr: QueueRun, id: string, phase: PhaseName, cap: number): Promise<never> {
  const handoff = planText(tr.deps.worktree(id), id);
  const cut = handoff === null ? null : landableCut(handoff);
  const why = cut === null ? "its handoff has no **Landable cut:** line" : `its handoff's **Landable cut:** line says: ${cut}`;
  const text = `**Phase cap reached.** Story \`${id}\` ran ${cap} phase(s), the runner's \`phaseCap\`, and its Definition of Done does not hold yet: its handoff \`${PLANS_ACTIVE_DIR}/${id}.md\` on \`${runBranch(id)}\` lists what is left. No landable cut was reached, so nothing merged (\`final-phase.md#cap-cut\`): ${why}. Raise \`phaseCap\` in the runner's settings (the runner UI) and answer to let it run on, or split the rest into a story of its own.`;
  return park(tr, id, { at: tr.deps.now().toISOString(), by: "phase", phase, decisions: [{ n: 1, text, recommendation: "Read the handoff's clusters left: raise phaseCap when one or two phases finish it, else split the rest into a story.", confidence: null }] });
}

/**
 * Stops story `id`, whose cut phase handed off without reaching a landable cut (`cut`, its mark). The mark stays, so a
 * resume stops again until the user clears the cut (to let the story run on) or cuts it again (for another final phase).
 */
async function cutStop(tr: QueueRun, id: string, cut: CutMark): Promise<never> {
  const handoff = planText(tr.deps.worktree(id), id);
  const line = handoff === null ? null : landableCut(handoff);
  const why = line === null ? "its handoff has no **Landable cut:** line" : `its handoff's **Landable cut:** line says: ${line}`;
  return stop(tr, id, `story ${id} was cut (${cut.reason}) at phase ${cut.phase}, which handed off without reaching a landable cut, so nothing merged: ${why}. Clear the cut with \`npm run backlog -- cut ${id} --clear\` to let it run on, or cut it again for one more final phase, then resume it`, "story");
}

/**
 * Lands the handoff (or an older story's plan) of story `id` that its last phase `phase` left in the run worktree, as
 * a phase that reports `DONE` deletes it (runner/docs/runs.md#after-each-phase): `git rm` of the file and its
 * run-state folder, if it has one, in one commit. A *landed* clause goes on the epic's Status line in the same commit.
 * With no epic to take the clause (a lone story, an epic file the worktree lacks, or an epic with no Status line) the
 * plan is removed with no clause, and the log says so. The story's agent decisions are already lines of the ledger
 * (`AGENT_DECISIONS_LEDGER`), so nothing is read from the plan.
 */
export async function landLeftoverPlan(tr: QueueRun, id: string, phase: PhaseName): Promise<void> {
  const cwd = tr.deps.worktree(id);
  const file = planFile(cwd, id);
  if (file === null) return;
  const plan = basename(file);
  const removed = [file, runStateDir(cwd, id)].filter((p) => existsSync(p)).map((p) => relative(cwd, p));
  const { epic } = storyOf(tr.get(id));
  const target = epic === null ? null : findEpic(cwd, epicFile(epic));
  const text = target === null ? null : withLandedPlan(readFileSync(target, "utf8"), plan, tr.deps.now().toISOString().slice(0, 10));
  const where = epic === null ? `${id} is a lone story` : target === null ? `the run worktree holds no epic ${epic}` : `epic ${epic} has no Status line`;
  const moved = target === null || text === null ? null : { target, text };
  const rm = tr.deps.git(cwd, "rm", "-r", "-q", "--", ...removed);
  if (!rm.ok) return stop(tr, id, `git rm of the plan its last phase left behind refused: ${rm.out.trim()}`, "story");
  if (moved) writeFileSync(moved.target, moved.text);
  const paths = [...removed, ...(moved ? [relative(cwd, moved.target)] : [])];
  const commit = tr.deps.git(cwd, "commit", "-m", `${id}.md: removed by the runner; phase ${phase}, the plan's last, left it in the tree`, "--", ...paths);
  if (!commit.ok) return stop(tr, id, `committing the removal of the plan its last phase left behind failed: ${commit.out.trim()}`, "story");
  tr.deps.log(`run-queue: ${id} phase ${phase} was the last, but the plan was left in the tree; the runner removed it`);
  if (!moved) tr.deps.log(`run-queue: ${id} no landed clause was written for the plan \`${plan}\` (${where})`);
}

/** Epic text `text` with *plan `plan` landed `date`* added to its **Status:** line; null when the epic has no Status line. */
function withLandedPlan(text: string, plan: string, date: string): string | null {
  const lines = text.split("\n");
  const at = lines.findIndex((l) => l.startsWith("**Status:**"));
  if (at < 0) return null;
  const status = lines[at]!.trimEnd();
  lines[at] = `${status}${status.endsWith(".") ? "" : "."} Plan \`${plan}\` landed ${date}.`;
  return lines.join("\n");
}

/**
 * Counts a merged story off the settings' `stories` with one settings command (`settings-merge-counted`), so the store
 * says how many more this run may merge; the store lowers the `stories` it holds then, so a change another writer made
 * since the runner's last read stands. A run whose settings are its own (a landing's, a cloud run's) sends nothing the
 * store keeps, and the count drops in its own settings only. The stored `stories` is counted, not the 0 a signal reads,
 * and when this count brings it to 0 the run notes it (`countedOut`), so the end line says the limit ran out, not that
 * the run was stopped on request. With no `stories` limit it returns before taking the main checkout's lock: the run
 * loop awaits it, so a wait there on another slot's merge would hold up every slot.
 */
export async function countMerge(tr: QueueRun): Promise<void> {
  tr.refreshLimits();
  if (tr.current.stories === null) return;
  return tr.onMain(() => {
    tr.refreshLimits();
    const stories = tr.current.stories;
    if (stories === null) return;
    const sent = tr.deps.setSettings({ kind: "settings-merge-counted" });
    const next: RunnerSettings = sent.ok ? sent.settings : countedMerge(tr.current);
    if (sent.ok) tr.readKey = JSON.stringify(next);
    tr.current = next;
    if (stories > 0 && next.stories === 0) tr.countedOut = true;
    tr.deps.log(`run-queue: stories limit: ${next.stories} more ${next.stories === 1 ? "story" : "stories"} may merge in this run`);
  });
}

/**
 * When the stories limit ends this run before the stories after story `id`, the note that says so; else empty. A
 * `stories` of 0 the run did not count down to (`countedOut`) is a stop on request, a signal or `--stop`, and is worded
 * so.
 */
function storiesLimitNote(tr: QueueRun, id: string): string {
  const { stories } = tr.refreshLimits();
  const after = tr.after(id).length;
  const more = stories === null ? after : Math.max(0, stories - 1);
  if (more >= after) return "";
  if (stories === 0 && !tr.countedOut) return `; a stop on request ends this run after ${id}`;
  return more ?`; the stories limit lets ${more} more merge in this run` : `; the stories limit ends this run after ${id}`;
}

/**
 * The steps of a merge before its rebase, in the run worktree: a refill's audit and the retro. Each step the story's journal is past (`past`) is skipped, and the retro gate (`retro`) may
 * skip the retro and the optimize, recording the skip in `spent`, so a resume and the landing skip them too. Once they
 * end, the journal names the rebase, so neither a stop before the merge nor the landing runs them again. The optimize
 * follows the merge (`optimizeMerged`).
 */
export async function mergePrep(tr: QueueRun, id: string): Promise<void> {
  const cwd = tr.deps.worktree(id);
  liftHold(tr, id);
  // The audit and the retro run in the run worktree, so the merge below carries their commits to main.
  if (tr.get(id).spec.kind === REFILL_KIND) await audit(tr, id, cwd);
  await retro(tr, id, cwd);
  beginEnd(tr, id, "rebase");
  // A pause now or an owed slot that came during the end steps holds the story here, past them: when it goes on, the
  // rebase and the merge run, and no end step again.
  await endStepHold(tr, id, `its rebase onto ${MAIN_BRANCH}`);
}

/**
 * The end of a cloud run at `finishing` (`cloud-runs.md#in-the-session`):
 * `mergePrep`, whose transcripts are only in the cloud, then the log's last
 * lines written and the branch pushed, retried. The rebase, the verify and the merge are the landing's, and the
 * optimize the watcher's, after the landing.
 */
export async function cloudFinish(tr: QueueRun, id: string): Promise<void> {
  await mergePrep(tr, id);
  // Logged before the push, which flushes the story's log itself (`CloudMode.push`), so the pushed log ends with it.
  tr.deps.log(`run-queue: ${id} reached finishing in the cloud; the landing merges it`);
  tr.mode.push(tr, id, true);
}

/**
 * The end of a run in a worktree (runner/docs/runs.md#merging-the-run-branch): `mergePrep`, then the
 * rebase, the merge and the fold, holding the merge lock (`withMergeLock`), so one merge runs at a time across the
 * runner and a watcher; then the push of `main`, unless `push` is false (`run-story --land --no-push`). With `optimize`
 * the caller goes on to `optimizeMerged`, and the story's end says so when one is due (`optimizeDue`). The story's
 * record keeps each pass's wait for the lock (`merge-waited`) and, once done, what the merge changed (`mergeRecord`).
 */
export async function merge(tr: QueueRun, id: string, { push = true, optimize = false }: { push?: boolean; optimize?: boolean } = {}): Promise<void> {
  const { root } = tr.deps;
  const cwd = tr.deps.worktree(id);
  const branch = runBranch(id);
  // A merge resumed past its merge commit has its retro on main already, and may have no worktree left.
  if (!mergeLanded(tr, id)) await mergePrep(tr, id);
  tr.deps.step(id, "merge");
  // One held section from the rebase to the story's end: no other slot writes anything on main in between, and a
  // write made inside it (a stop) runs as part of it (`onMain`). A wait for the lock is recorded in the runner lock
  // (`onWait`) until the lock is held, or the call throws before it is.
  let waiting = false;
  const waitEnds = () => {
    if (waiting) tr.deps.mergeWait(id, null);
    waiting = false;
  };
  try {
    await withMergeLock(root, (waitedMs) => {
      waitEnds();
      return tr.onMain(async () => {
        // First, so a pass stopped later in the lock still counts its wait in the sum `done` records.
        if (waitedMs > 0) tr.apply({ kind: "merge-waited", id, ms: waitedMs });
        if (!mergeLanded(tr, id)) {
          await closeOnBranch(tr, id, cwd);
          await mergeCommit(tr, id, cwd);
        } else if (!past(tr, id, "merge")) {
          // A crash between the merge commit and the next step's record leaves a branch main already holds: it counts as merged.
          tr.deps.log(`run-queue: ${id} ${MAIN_BRANCH} already holds ${branch}; the merge goes on from the fold`);
        }
        if (!past(tr, id, "fold")) {
          const at = relative(root, cwd);
          beginEnd(tr, id, "fold");
          // The fold carries the run's `tmp/state` to main: on a failure the worktree stays, so nothing of it is lost.
          if ((await tr.deps.check(ownScript("fold-run-state", at, "--caches"), OWN_RUN, { cwd: root })) !== 0) return stop(tr, id, `npm run fold-run-state ${at} failed, so the run worktree and its run state are kept; resume to fold again`, "runner");
        }
        if (!past(tr, id, "cleanup")) {
          beginEnd(tr, id, "cleanup");
          // A worktree or a branch an earlier, stopped pass removed is passed over: git confirms what is left to remove.
          const steps = [...(existsSync(cwd) ? [["worktree", "remove", cwd]] : []), ...(tr.deps.git(root, "rev-parse", "--verify", "--quiet", `refs/heads/${branch}`).ok ? [["branch", "-d", branch]] : [])];
          for (const args of steps) {
            const r = tr.deps.git(root, ...args);
            if (!r.ok) return stop(tr, id, `git ${args.join(" ")} refused: ${r.out}`, "runner");
          }
        }
        tr.deps.log(`run-queue: ${id} run state folded into ${MAIN_BRANCH}, worktree and branch removed`);
        // The story's end drops the phase, the merge step, the stop and the hold, and records what the merge changed.
        tr.apply({ kind: "done", id, ...mergeRecord(tr, id), ...(optimize && optimizeDue(tr, id) ? { optimize: true as const } : {}) });
        // A user's cut stays on the record until here, so the split's steps at the merge say who cut it (run-queue-split.ts).
        if (marks(() => readCut(root, id)) !== null) clearCut(root, id);
      });
    }, { log: (line) => tr.deps.log(line), onWait: (since) => {
      waiting = true;
      tr.deps.mergeWait(id, since);
    } });
  } finally {
    waitEnds();
  }
  tr.deps.log(`run-queue: ${id} merged into ${MAIN_BRANCH}`);
  if (!push) {
    tr.deps.log(`run-queue: ${id} ${MAIN_BRANCH} not pushed (--no-push)`);
    return;
  }
  if (!PROJECT.push) {
    tr.deps.log(`run-queue: ${id} ${MAIN_BRANCH} not pushed (\`push\` is off in the project's settings)`);
    return;
  }
  // Outside the merge lock, so a slow push never holds up a landing. A refused push stops nothing: the next merge,
  // cloud launch or landing pushes whatever `main` still holds that `origin` lacks.
  const refused = pushMain(tr.deps.root, tr.deps.git, { log: (line) => tr.deps.log(line) });
  tr.deps.log(refused === null ? `run-queue: ${id} ${MAIN_BRANCH} pushed` : `run-queue: ${id} ${MAIN_BRANCH} not pushed (${refused})${refused === NO_ORIGIN ? "" : "; the next merge pushes it"}`);
}

/**
 * What story `id`'s merge changed on `main` (`mergeChanges`), read from its merge commit, the newest on `main`'s
 * first-parent line with the subject `<id>: merge run/<id>`, so a pass resumed past that commit reads it the same way.
 * A read git refuses records nothing: a `note` line says why, and the story is done without them.
 */
function mergeRecord(tr: QueueRun, id: string): { changes?: MergeChanges } {
  const note = (why: string): { changes?: MergeChanges } => {
    tr.deps.log(`run-queue: note: ${id}'s change stats were not recorded: ${why}`);
    return {};
  };
  const subject = `${id}: merge ${runBranch(id)}`;
  const log = tr.deps.git(tr.deps.root, "log", MAIN_BRANCH, "--first-parent", "--merges", "--fixed-strings", `--grep=${subject}`, "--format=%H %s");
  if (!log.ok) return note(`git log ${MAIN_BRANCH} failed: ${log.out}`);
  const merge = log.out.split("\n").find((line) => line.slice(line.indexOf(" ") + 1) === subject)?.split(" ")[0];
  if (merge === undefined) return note(`${MAIN_BRANCH}'s first-parent line holds no merge commit "${subject}"`);
  const read = mergeChanges(tr.deps.root, merge, tr.deps.gitRaw);
  return read.ok ? { changes: read.changes } : note(read.why);
}

/**
 * The files story `id`'s end changes, in one commit on its run branch, made in the run worktree `cwd` before the
 * rebase, so they reach `main` with the merge and in no commit of their own: the story's file moved to the done
 * stories' folder, its ledger opportunity closed (`closeOpportunity`), and the epic it finishes deleted
 * (`closeEpic`). A merge resumed before its merge commit finds them made and commits nothing. A commit git refuses
 * leaves the worktree as it was and stops the story.
 */
async function closeOnBranch(tr: QueueRun, id: string, cwd: RunCheckout): Promise<void> {
  const story = storyOf(tr.get(id));
  const ledger = closeOpportunity(cwd, story);
  if (ledger.line) tr.deps.log(`run-queue: ${ledger.line}`);
  const epic = closeEpic(cwd, tr.deps.root, story, tr.deps.now());
  if (epic.line) tr.deps.log(`run-queue: ${epic.line}`);
  const moved: BranchChange = { kind: "move", from: `${STORIES_DIR}/${id}.md`, to: `${DONE_STORIES_DIR}/${id}.md` };
  const message = `${id}: done, its story file moved to ${DONE_STORIES_DIR}/${ledger.changes.length ? `, opportunity ${story.opportunity} done` : ""}`;
  const failed = commitChanges((at, ...args) => tr.deps.git(at, ...args), cwd, [moved, ...ledger.changes, ...epic.changes], message);
  if (failed !== null) return stop(tr, id, `committing ${id}'s last files on ${runBranch(id)} failed, so nothing is merged: ${failed}`, "story");
}

/**
 * The end of `story`'s epic when its merge finishes it (`finishedEpic`, runner/docs/refinement.md, *Finished
 * epics*), as the changes the story's last commit on its run branch carries: its file deleted (`closeFinishedEpic`),
 * with a line for the runner's log. The epic is
 * read in the run worktree `cwd`, which holds the stories the run wrote (a carryover), and must be finished in the
 * main checkout `main` too, which holds the stories merged since the worktree last took `main` in; `story` counts
 * as done in both. The worktree's files are left as they were.
 */
function closeEpic(cwd: RunCheckout, main: MainCheckout, story: Story, now: Date): { changes: BranchChange[]; line: string | null } {
  const name = story.epic;
  if (name === null) return { changes: [], line: null };
  const backlog = loadBacklog(cwd, now);
  const file = findEpic(cwd, epicFile(name));
  if (file === null || !finishedEpic(backlog, name, story.id) || !finishedEpic(loadBacklog(main, now), name, story.id)) return { changes: [], line: null };
  const changes = changesBy(cwd, [relative(cwd, file)], () => void closeFinishedEpic(cwd, name));
  return { changes, line: `${basename(file)} is finished: its file is deleted in ${story.id}'s last commit on its run branch` };
}

/**
 * Whether the end of story `id`, at `finishing`, is past step `step`, in this pass or an earlier, stopped one: its
 * journal (`end`) names a later step, so `step` ended. A record with no journal entry reads the audit, the retro and
 * the optimize in its `spent`, and no merge step as past: git confirms the merge (`mergeLanded`) and what the cleanup
 * has left to remove.
 */
function past(tr: QueueRun, id: string, step: JournalStep): boolean {
  const { life } = narrow(tr.get(id), "finishing");
  if (life.end !== undefined && life.end.step !== step) return JOURNAL_STEPS.indexOf(life.end.step) > JOURNAL_STEPS.indexOf(step);
  // At the step itself: a retro whose exit or skip is recorded is over, though a crash kept the next step from beginning.
  if (life.end !== undefined) return step === "retro" && (life.spent ?? []).some((e) => e.step === step && (e.exit !== undefined || e.skipped !== undefined));
  return (life.spent ?? []).some((e) => e.step === step);
}

/**
 * Whether main holds the merge of story `id`, at `finishing`: its journal is past the merge, or at it with main holding
 * the branch tip it recorded (a crash after `git merge`, before the fold began). A record with no journal entry asks
 * git about the branch itself.
 */
function mergeLanded(tr: QueueRun, id: string): boolean {
  if (past(tr, id, "merge")) return true;
  const { end } = narrow(tr.get(id), "finishing").life;
  if (end !== undefined && end.step !== "merge") return false;
  return tr.deps.git(tr.deps.root, "merge-base", "--is-ancestor", end?.tip ?? runBranch(id), MAIN_BRANCH).ok;
}

/**
 * The commit ids of `main` and of story `id`'s branch tip, read in the main checkout; a ref git cannot read (no such
 * branch in a cloud session's checkout) stands for itself.
 */
function endCommits(tr: QueueRun, id: string): { main: string; tip: string } {
  const read = (ref: string): string => {
    const r = tr.deps.git(tr.deps.root, "rev-parse", "--verify", "--quiet", ref);
    return r.ok && r.out !== "" ? r.out : ref;
  };
  return { main: read(MAIN_BRANCH), tip: read(runBranch(id)) };
}

/**
 * Records in story `id`'s journal (`step-begun`) that step `step` of its end is about to run, with the commit ids of
 * `main` and of the branch tip, before the step's side effects. Records nothing when the journal names a later step
 * already: a rebase after its verify began, as main moving during the verify makes, runs under that entry.
 */
function beginEnd(tr: QueueRun, id: string, step: JournalStep): void {
  const { end } = narrow(tr.get(id), "finishing").life;
  if (end !== undefined && JOURNAL_STEPS.indexOf(end.step) > JOURNAL_STEPS.indexOf(step)) return;
  tr.apply({ kind: "step-begun", id, step, ...endCommits(tr, id), at: tr.deps.now().toISOString() });
}

/**
 * The rebases onto main with their verify, then the merge commit, in the merge lock, each begun in the story's journal
 * (`beginEnd`). Each rebase brings the worktree in step with the settings' setup (`syncWorktree`) before the
 * verify. A verify the rebase made owed is begun before its stop check, so a merge stopped at or in that verify
 * (`stories` 0, a failed verify) runs it first when it goes on, with no rebase while main has not moved again; when main
 * has, the rebase runs and the verify stays owed after it. A merge begun and stopped before its commit (a dirty main, a
 * refused `git merge`) owes a verify again only when the branch tip moved since it began, a rebase made after it.
 * Once a full verify has passed in this pass, a later round's verify checks what main brought since (`verifyAfterRebase`),
 * unless that round's rebase had a conflict to settle, whose lines no verify has seen.
 *
 * Each extra check of the project (`extraCheck`) is owed once per merge whether or not a verify is, since what it checks
 * is the branch's own change: a merge owes it until one begun its `merge` step on the tip it has now. A rebase that
 * brings a change that it or the whole check reads, or a fix that moves the tip, makes it owed again. Its own fix makes
 * the full verify owed, as its lines are ones no verify has seen; a second one with no rebase between stops the story,
 * since the checks' fixes are then undoing each other.
 */
async function mergeCommit(tr: QueueRun, id: string, cwd: string): Promise<void> {
  const branch = runBranch(id);
  // Read once, so that each extra check is the same object through every round.
  const { checks } = tr.deps.project();
  const { end } = narrow(tr.get(id), "finishing").life;
  // The merge step is begun only once every check has passed, so one begun on this tip owes none.
  const checked = end?.step === "merge" && endCommits(tr, id).tip === end.tip;
  let owed = end?.step === "verify" || (end?.step === "merge" && !checked);
  let extras: readonly ExtraCheck[] = checked ? [] : checks.extra;
  const fixed = new Set<ExtraCheck>();
  const movesTip = async (check: () => Promise<void>): Promise<boolean> => {
    const { tip } = endCommits(tr, id);
    await check();
    return endCommits(tr, id).tip !== tip;
  };
  // A full verify has passed in this pass, and main's commit it took in, once main has moved past it.
  let verified = false;
  let since: string | null = null;
  // The lock does not hold off a commit made straight on main (a hand session's, the runner UI's), which can land during
  // the rebase or the verify; each time one has, rebase again, up to MERGE_REBASES rounds.
  for (let rebases = 0; ; ) {
    const moved = mainMoved(tr, id);
    if (!moved && !owed && !extras.length) break;
    if (moved) {
      rebases++;
      if (rebases > MERGE_REBASES) return stop(tr, id, `${MAIN_BRANCH} moved past ${branch} during each of ${MERGE_REBASES} rebases; resume to rebase again`, "story");
      if (rebases > 1) tr.deps.log(`run-queue: ${id} ${MAIN_BRANCH} moved during the rebase or the verify; rebasing again (round ${rebases} of ${MERGE_REBASES})`);
      beginEnd(tr, id, "rebase");
      await checkStop(tr, id, `the rebase onto ${MAIN_BRANCH}`);
      const { base, changed, settled } = await rebaseOntoMain(tr, id, cwd, "rebase");
      since ??= base;
      if (settled) verified = false;
      if (checkReads(checks.full.ignores, changed)) {
        owed = true;
        extras = checks.extra;
      } else extras = checks.extra.filter((extra) => extras.includes(extra) || changed.some((path) => matchesAny(extra.paths, path)));
      fixed.clear();
    } else if (owed) {
      // The verify an earlier, stopped pass owed after its rebase, or an extra check's fix made owed, measured as part of the rebase.
      tr.begin(id, cwd, "rebase");
    }
    if (owed) {
      // Begun again after each rebase, so the entry holds the tip the verify checks.
      beginEnd(tr, id, "verify");
      await checkStop(tr, id, "the check after the rebase");
      const verify = () => verifyAfterRebase(tr, id, cwd, verified ? since : null);
      if (!checks.extra.length) await verify();
      else if (await movesTip(verify)) extras = checks.extra;
      owed = false;
      verified = true;
      since = null;
    }
    while (extras.length && !owed) {
      const extra = extras[0]!;
      extras = extras.slice(1);
      if (!(await movesTip(() => extraCheck(tr, id, cwd, extra)))) continue;
      if (fixed.has(extra)) return stop(tr, id, `the check ${extra.name} needed a second fix after another check's own, so the fixes undo each other; settle them on the run branch`, "story");
      fixed.add(extra);
      owed = true;
      verified = false;
      extras = checks.extra.filter((other) => other !== extra);
    }
    // In the worktree, before the fold, so both readings land in main's usage history with the run's others.
    spend(tr, id);
  }
  // After the last rebase, so the worktree holds every story main has: a story split at the phase cap joins the
  // `after` of each dependent of this one that it does not already wait on. Backlog files reach no build, but the
  // backlog data test reads them, so a link that closed a cycle would land on main unchecked: it is skipped there.
  await addSplitDependents(tr, id);
  // Before the wait for main's dirty files, so a stop there goes on at the merge, with no verify run again.
  beginEnd(tr, id, "merge");
  // A merge commit groups the run on main (`git log --first-parent`, `git revert -m 1`); the loop above left main an
  // ancestor, so the commit adds nothing the verify did not see.
  tr.deps.log(`run-queue: ${id} merging ${branch} into ${MAIN_BRANCH}`);
  // A file the branch changes that is dirty or untracked in the main checkout makes git refuse the merge: wait for a
  // hand session to commit or drop it, then stop naming the files.
  const clean = awaitClean(tr.deps.gitRaw, tr.deps.root, branch, { tries: DIRTY_TRIES, pauseMs: DIRTY_PAUSE_MS, sleep: tr.deps.pause });
  if (!clean.ok) return stop(tr, id, `${MAIN_BRANCH} has uncommitted changes to files the branch changes: ${clean.paths.join(", ")}`, "story");
  if (clean.ok && clean.unread) tr.deps.log(`run-queue: ${id} ${MAIN_BRANCH}'s dirty files unread before the merge (${clean.unread}); merging anyway`);
  const merge = gitMain(tr, "merge", "--no-ff", "--no-edit", "-m", `${id}: merge ${branch}`, branch);
  if (!merge.ok) return stop(tr, id, `git merge --no-ff ${branch} refused: ${merge.out}`, "runner");
  logAreaNotes(tr, id);
  logSplitNotes(tr, id);
  // Read in the process that made the merge commit: a runner resumed after it was launched on main's code with it.
  reloadCheck(tr, id);
}

/**
 * After story `id`'s merge, a `note` line for each area its own commits on `main` (`readOwnChanges` of the merge
 * commit's second parent) changed in substance that it did not declare (`undeclaredAreaLines`); an undeclared minor
 * touch logs nothing. It stops nothing: a read git refuses, or a backlog that does not load, is logged as a note too.
 */
function logAreaNotes(tr: QueueRun, id: string): void {
  const note = (line: string) => tr.deps.log(`run-queue: note: ${line}`);
  const read = readOwnChanges(tr.deps.root, `${MAIN_BRANCH}^1..${MAIN_BRANCH}^2`, tr.deps.gitRaw);
  if (!read.ok) return note(`${id}'s areas were not checked after the merge: ${read.why}`);
  let backlog: Backlog;
  try {
    backlog = loadBacklog(tr.deps.root, tr.deps.now());
    // fallback: the area check is a note; a backlog that does not load is noted with its message
  } catch (e) {
    return note(`${id}'s areas were not checked after the merge: ${(e as Error).message}`);
  }
  const story = backlog.stories.find((s) => s.id === id) ?? storyOf(tr.get(id));
  for (const line of undeclaredAreaLines(backlog, story, read.weights)) note(line);
}

/** An extra check of the project's settings. */
type ExtraCheck = ProjectSettings["checks"]["extra"][number];

/** A check the merge owes (`fixOnce`): its command, how the log and a stop's reason name it, when it ran, and the end of the names of its log and its fix's files. */
type MergeCheck = { command: readonly string[]; spec: RunSpec; what: string; at: string; tag: string };

/** Where the merge's check with `tag` leaves its output, from the run worktree. */
const mergeLog = (tag: string): string => tmpRel("logs", `merge-${tag}.log`);

/** Runs a check of the merge in run worktree `cwd`, with `since` for one that names it: the exit code. */
function runMergeCheck(tr: QueueRun, cwd: string, { command, spec, tag }: Pick<MergeCheck, "command" | "spec" | "tag">, since?: string): Promise<number> {
  const values = { main: tr.deps.project().mainBranch, result: join(cwd, CHECK_RESULT), ...(since === undefined ? {} : { since }) };
  return tr.deps.check(command, spec, { cwd, values, log: join(cwd, mergeLog(tag)) });
}

/**
 * The verify the merge owes (`queues.md#the-merge`): the project's whole check, or, with `since` (main's commit that the
 * whole check before it took in), its narrower one of what changed since that commit, when it has one; the whole check
 * still runs when that one does not pass, so it alone decides a failure, which gets one fix (`fixOnce`).
 */
async function verifyAfterRebase(tr: QueueRun, id: string, cwd: string, since: string | null): Promise<void> {
  const { full } = tr.deps.project().checks;
  const tag = "verify";
  if (since !== null && full.since !== undefined) {
    if ((await runMergeCheck(tr, cwd, { command: full.since, spec: full, tag }, since)) === 0) return;
    tr.deps.log(`run-queue: ${id} the narrower check of what ${MAIN_BRANCH} brought since the whole check did not pass; the whole check runs`);
  }
  await fixOnce(tr, id, cwd, { command: full.command, spec: full, what: "the whole check", at: `after the rebase onto ${MAIN_BRANCH}`, tag });
}

/**
 * The project's extra check `extra`, when the run branch changes one of its paths; else it runs nothing. With no rebase
 * or other check before it in its round, it asks for a stop first and is measured as part of the rebase. Its fix begins
 * the `verify` step first, so a merge stopped in the fix owes the whole check of its commits when it goes on.
 */
async function extraCheck(tr: QueueRun, id: string, cwd: string, extra: ExtraCheck): Promise<void> {
  let changed: string[];
  try {
    // A rename listed by its new path alone would hide a file moved out of the check's paths.
    changed = changedFiles(cwd, ["--no-renames", `${tr.deps.project().mainBranch}...HEAD`], tr.deps.gitRaw);
    // fallback: an unread diff stops the story with git's message
  } catch (e) {
    return stop(tr, id, `the paths ${runBranch(id)} changes could not be read for the check ${extra.name}: ${(e as Error).message}`, "story");
  }
  if (!changed.some((path) => matchesAny(extra.paths, path))) return;
  if (!tr.open.has(id)) {
    await checkStop(tr, id, `the check ${extra.name}`);
    tr.begin(id, cwd, "rebase");
  }
  const tag = `extra-${extra.name.replace(/[^\w.-]+/g, "-")}`;
  await fixOnce(tr, id, cwd, { command: extra.command, spec: extra, what: `the check ${extra.name}`, at: "before the merge", tag }, () => beginEnd(tr, id, "verify"));
}

/**
 * Runs `check` in story `id`'s run worktree `cwd`. A failure gets one fix, as the gate's does: the run-merger agent fixes
 * the cause on the run branch and commits, and the check runs once more. A fix that stops, writes no usable result, or
 * leaves the check failing stops the story; a fix's note is logged. `fixing` runs before the fix starts.
 */
async function fixOnce(tr: QueueRun, id: string, cwd: string, check: MergeCheck, fixing?: () => void): Promise<void> {
  if (await checkPasses(tr, id, cwd, check)) return;
  const { command, what, tag } = check;
  const failed = `${what} failed ${check.at}`;
  const see = `see ${mergeLog(tag)} in the run worktree`;
  fixing?.();
  tr.deps.log(`run-queue: ${id} ${failed}; the run-merger agent fixes it once`);
  const launch = { role: "run-merger", id, tag } as const;
  const result = resultPath(cwd, launch);
  const s = tr.settings;
  const { checks, mainBranch: main } = tr.deps.project();
  const text = (argv: readonly string[]): string => commandText(fillCommand(argv, { main, worktree: cwd, result: join(cwd, CHECK_RESULT), files: ["FILE"] }));
  const prompt = checkFixPrompt(id, cwd, result, { what: text(command), at: check.at, log: mergeLog(tag), result: CHECK_RESULT, quick: checks.quick ? text(checks.quick.command) : null, rerun: checks.rerun ? text(checks.rerun.command) : null });
  const run = await tr.deps.agent({ ...launch, ...checkerAgent(s), cwd, prompt, ...sessionTransport(tr) });
  queueRunSession(tr, id, run.session);
  if (run.result === null) return stop(tr, id, `${failed}, and the run merger's fix wrote no result; ${see}, and ${run.log}`, "story");
  const parsed = verifyFixSchema.safeParse(run.result);
  if (!parsed.success) return stop(tr, id, `${failed}, and the run merger's fix: ${unusable(result, parsed.error)}; see ${run.log}`, "story");
  const { outcome, note } = parsed.data;
  if (outcome !== "fixed") return stop(tr, id, `${failed}, and the run merger's fix needs the user: ${note ?? `see ${run.log}`}`, "story");
  if (!(await checkPasses(tr, id, cwd, check))) return stop(tr, id, `${failed}, and failed again after the run merger's fix; ${see}`, "story");
  tr.deps.log(`run-queue: ${id} ${what} passes after the run merger's fix${note ? `: ${note}` : ""}`);
}

/**
 * Whether `check` passes in story `id`'s run worktree `cwd`. One that gives up waiting for memory (`LOW_MEMORY`) checked
 * nothing, so there is nothing to fix: it runs once more, which waits for the memory again (`HEAVY_MEMORY_WAIT_MS`), and
 * a second give-up stops the story, whose resume runs the check it still owes.
 */
async function checkPasses(tr: QueueRun, id: string, cwd: string, check: MergeCheck): Promise<boolean> {
  let exit = await runMergeCheck(tr, cwd, check);
  if (exit === LOW_MEMORY) {
    tr.deps.log(`run-queue: ${id} ${check.what} gave up waiting for memory and checked nothing; it runs once more`);
    exit = await runMergeCheck(tr, cwd, check);
  }
  if (exit === LOW_MEMORY) return stop(tr, id, `${check.what} gave up waiting for memory twice ${check.at}, so nothing was checked; resume once the machine has memory free`, "story");
  return exit === 0;
}

/** How many more times the merge reads main's dirty files after the first, and the wait before each read. */
const DIRTY_TRIES = 3;
const DIRTY_PAUSE_MS = 20_000;

/** How many times the merge rebases onto main while main keeps moving before it stops for the user. */
export const MERGE_REBASES = 3;

/** Whether local main has commits story `id`'s run branch lacks. */
export function mainMoved(tr: QueueRun, id: string): boolean {
  return !tr.deps.git(tr.deps.root, "merge-base", "--is-ancestor", MAIN_BRANCH, runBranch(id)).ok;
}

/** What git says, whatever its words, when it finds a rebase under way: the folder that holds it. */
const LEFT_REBASE = /rebase-(?:merge|apply)\b/;

/**
 * Rebases the run branch onto local main, measured as `step`; on a conflict the run-merger agent settles it, or the
 * runner stops for the user. A clean rebase or the merger's then brings the worktree in step with the settings'
 * setup (`syncWorktree`), before any verify. Returns the branch's old base, the paths main changed since it, and
 * whether the run merger settled a conflict. The caller ends the step. A rebase that a runner or its merger left open as
 * it died is aborted, and the step done `again` from its start: until then the branch's old base can't be read.
 */
export async function rebaseOntoMain(tr: QueueRun, id: string, cwd: string, step: SpentStep, again = false): Promise<{ base: string; changed: string[]; settled: boolean }> {
  const branch = runBranch(id);
  if (!again) {
    tr.deps.log(`run-queue: ${id} rebasing ${branch} onto ${MAIN_BRANCH} (${step})`);
    tr.begin(id, cwd, step);
  }
  const base = tr.deps.git(cwd, "merge-base", MAIN_BRANCH, "HEAD");
  if (!base.ok) return stop(tr, id, `git merge-base ${MAIN_BRANCH} HEAD failed before the rebase onto ${MAIN_BRANCH}: ${base.out}`, "story");
  let changed: string[];
  try {
    changed = changedFiles(tr.deps.root, [base.out, MAIN_BRANCH], tr.deps.gitRaw);
    // fallback: an unread diff stops the story with git's message
  } catch (e) {
    return stop(tr, id, `the paths ${MAIN_BRANCH} changed could not be read before the rebase: ${(e as Error).message}`, "story");
  }
  tr.mode.commitOwnFiles(tr, id);
  const rebase = tr.deps.git(cwd, "rebase", MAIN_BRANCH);
  if (rebase.ok) {
    await syncWorktree(tr, id, cwd);
    return { base: base.out, changed, settled: false };
  }
  const conflicts = rebase.reason === "conflict" ? conflictsOf(tr, id, cwd, base.out, changed) : null;
  // A rebase refused before it began leaves nothing to abort; the abort's own failure says nothing more.
  void tr.deps.git(cwd, "rebase", "--abort");
  if (rebase.reason !== "conflict" && !again && LEFT_REBASE.test(rebase.out)) {
    tr.deps.log(`run-queue: ${id} an earlier rebase was cut off in ${relative(tr.deps.root, cwd)}; aborted it, and rebasing from the start`);
    return rebaseOntoMain(tr, id, cwd, step, true);
  }
  if (rebase.reason !== "conflict") return stop(tr, id, `git rebase ${MAIN_BRANCH} failed (${rebase.reason}): ${rebase.out}`, "story");
  tr.deps.log(`run-queue: ${id} rebase conflicted${conflicts ? ` on ${conflicts.paths.join(", ")}` : ""}; the run-merger agent takes over`);
  const result = resultPath(cwd, { id, role: "run-merger" });
  const s = tr.settings;
  const lineFields = conflicts ? { lineFields: { conflicts } } : {};
  const run = await tr.deps.agent({ role: "run-merger", id, ...checkerAgent(s), cwd, prompt: mergerPrompt(id, cwd, result), ...lineFields, ...sessionTransport(tr) });
  queueRunSession(tr, id, run.session);
  if (run.result === null) return stop(tr, id, `the rebase onto ${MAIN_BRANCH} needs the user: see ${run.log}`, "story");
  const parsed = mergerResultSchema.safeParse(run.result);
  if (!parsed.success) return stop(tr, id, `the run merger's result: ${unusable(result, parsed.error)}; see ${run.log}`, "story");
  const merged: MergerResult = parsed.data;
  if (merged.outcome !== "rebased") return stop(tr, id, `the rebase onto ${MAIN_BRANCH} needs the user: ${merged.note ?? `see ${run.log}`}`, "story");
  await syncWorktree(tr, id, cwd);
  return { base: base.out, changed, settled: true };
}

/**
 * What the conflicted rebase in `cwd` met (`readConflicts`), read before its abort for the run merger's line; null, with
 * a log line, when git could not read it, since the record only explains the merger's cost and the merger runs anyway.
 */
function conflictsOf(tr: QueueRun, id: string, cwd: string, base: string, mainPaths: readonly string[]): RebaseConflicts | null {
  try {
    return readConflicts(cwd, base, runBranch(id), mainPaths, tr.deps.gitRaw);
  } catch (e) { // fallback: optional data: the merger's line goes without its conflicts, and the log says why
    tr.deps.log(`run-queue: ${id} the rebase's conflicts could not be read for the run merger's line: ${(e as Error).message}`);
    return null;
  }
}

/**
 * Brings story `id`'s run worktree `cwd` in step with the settings' `checks.setup` (runner/src/lib/setup-sync.ts): when it
 * is out of step, a linked folder that the setup fills is unlinked and the worktree gets its own. Called when no phase
 * runs there; a failed setup stops the story.
 */
export async function syncWorktree(tr: QueueRun, id: string, cwd: string): Promise<void> {
  const synced = await syncCheckout(tr.deps, `run-queue: ${id}`, cwd, setupLog(tr.deps.root, id));
  if (!synced.ok) return stop(tr, id, synced.reason, "story");
}

/**
 * The rebase between phases (runner/docs/runs.md#after-each-phase): before a phase starts, never before a
 * phase's rest, whose leaves' worktrees may still branch from the old commits. No verify follows: the next phase
 * owner's baseline takes main's changes in. A tracked change left in the worktree defers it to the next phase.
 * The local runner's (`LocalMode`), and a cloud session's once it has brought the clone's main to `origin/main`
 * (`CloudMode.rebaseBeforePhase`).
 */
export async function rebaseBeforePhase(tr: QueueRun, id: string, cwd: string, phase: PhaseName): Promise<void> {
  if (narrow(tr.get(id), "running").life.rest || !mainMoved(tr, id)) return;
  let entries: { code: string; path: string }[];
  try {
    entries = statusEntries(cwd, tr.deps.gitRaw);
    // fallback: an unread status stops the story with git's message
  } catch (e) {
    return stop(tr, id, `the run worktree's status could not be read before phase ${phase}: ${(e as Error).message}`, "story");
  }
  // Only a tracked change holds the rebase off: an untracked file rides along.
  if (entries.some((e) => e.code !== "??")) {
    tr.deps.log(`run-queue: ${id} ${MAIN_BRANCH} moved, but the run worktree has uncommitted changes; the rebase waits for a later phase`);
    return;
  }
  tr.moved(id, "rebase-started");
  tr.deps.step(id, "rebase");
  await rebaseOntoMain(tr, id, cwd, rebaseStep(phase));
  tr.moved(id, "rebased");
  tr.deps.step(id, null);
  spend(tr, id);
}

/** Story `id`'s usage line, as its record holds it. */
function spentLine(tr: QueueRun, id: string): string {
  return storySpentLine({ id, spent: tr.get(id).life.spent });
}

/**
 * A refill's audit (`standing-epics.md#auditor`), after its phases and before the retro: the auditor, on the
 * stories the run branch added, then the refill's outcome in its story's record, for the refinement report's
 * last-refill line and the runner UI. The auditor's epic is the story's standing epic (`standing`, else its `epic`).
 * An auditor that fails is logged, and the runner goes on. A resumed story whose journal is past the step skips it.
 */
async function audit(tr: QueueRun, id: string, cwd: RunCheckout): Promise<void> {
  const story = narrow(tr.get(id), "running", "finishing");
  if (past(tr, id, "audit") || story.life.refill) return;
  beginEnd(tr, id, "audit");
  const added = refillAdded((...args) => tr.deps.git(cwd, ...args), id);
  // Counted before the auditor, which turns an `auto` story that fails to `review`.
  const outcome = refillOutcome(cwd, added, tr.deps.now());
  if (added.length) {
    const s = tr.settings;
    await checkStop(tr, id, "the audit");
    await endStepHold(tr, id, "the audit");
    tr.deps.step(id, "audit");
    tr.begin(id, cwd, "audit");
    const transport = sessionTransport(tr);
    const { value: run, ended } = await watched(tr, id, { transport: transport.transport ?? "process", what: "its audit", ends: holdsWork }, (stopped) => tr.deps.agent({ role: "auditor", id, ...checkerAgent(s), cwd, prompt: auditorPrompt(story.spec.standing ?? story.spec.epic ?? "", id, added, cwd), ...transport, ended: stopped }));
    queueRunSession(tr, id, run.session);
    tr.deps.log(`run-queue: ${auditLogLine(id, run)}`);
    // An audit a mark ended before it finished records no outcome, so it runs again from its start.
    if (ended !== null && run.exit !== 0) return endStepEnded(tr, id, "its audit", ended);
    spend(tr, id);
  } else tr.deps.log(`run-queue: the refill ${id} added no story; no audit`);
  tr.apply({ kind: "refill-recorded", id, written: outcome.written, auto: outcome.auto });
  tr.deps.log(`run-queue: refill ${id}: ${outcome.written} story(ies) written, ${outcome.auto} auto`);
}

/**
 * The retro, in the run worktree before the rebase and the merge, so its idea reaches main with the run and the
 * next phase owner reads it. A resumed story whose journal is past the step skips it, reading its outcome from its `spent`
 * entry. Else the retro gate (`retroGate`, `queues.md#the-retro-gate`) decides, on how many
 * phases the story ran, its `spent`, stops and an older carryover, the run worktree's phase reports, whether it ran far from its
 * size (`retroSizes`, from the main checkout) and the settings read now: a
 * story done in one phase with nothing unusual, or every story while `skipRetro` is set, skips the retro and the optimize, and its
 * `spent` gets a `retro` entry with `usd` 0 and the `skipped` reason; a story of more phases runs it. A story
 * whose file, read now from the main checkout, carries `"skipRetro": true` skips them whatever the gate says
 * (`skipped: "skipRetro on the story"`), and the log names the gate's reason when the gate would have run the retro. Before a retro that runs, `retroPack` writes the
 * story's measurement and ledger triage to one file, which the prompt names in place of the session list; a story that
 * ran far from its size has its `resize-candidates` lines and phase 1's *Resized* line in the prompt. A retro
 * that runs has its exit recorded in its `spent` entry, which decides whether the optimize after the merge runs
 * (`optimizeMerged`).
 */
async function retro(tr: QueueRun, id: string, cwd: string): Promise<void> {
  if (past(tr, id, "retro")) return;
  beginEnd(tr, id, "retro");
  const reports = phaseReports(cwd, id);
  const { life, spec } = tr.get(id);
  const limits = tr.refreshLimits();
  const sizes = retroSizes(tr.deps.root, id, tr.deps.now());
  const verdict = retroGate(
    { phases: "phases" in life ? (life.phases?.length ?? 1) : 1, spent: life.spent ?? [], stops: life.stops ?? 0, carryover: life.carryover !== undefined, reports: reports.map((r) => ({ phase: r.phase, outcome: reportOutcome(r.text), incidents: reportIncidents(r.text) })), ranFar: sizes.ranFar },
    { skipRetro: limits.skipRetro },
  );
  if (spec.skipRetro === true) {
    tr.apply({ kind: "spend-recorded", id, spent: { step: "retro", points: 0, usd: 0, skipped: STORY_SKIP } });
    tr.deps.log(`run-queue: retro and optimize for ${id} skipped (${STORY_SKIP}${verdict.kind === "run" ? `; the gate would have run it: ${verdict.why}` : ""})`);
    return;
  }
  if (verdict.kind === "skip") {
    tr.apply({ kind: "spend-recorded", id, spent: { step: "retro", points: 0, usd: 0, skipped: verdict.reason } });
    tr.deps.log(`run-queue: retro and optimize for ${id} skipped (${verdict.log})`);
    return;
  }
  await endStepHold(tr, id, "the retro");
  await runRetro(tr, id, cwd, verdict.why, { reports, sizes });
}

/** Story `id`'s phase reports in its run worktree `cwd`: each file, its phase and its text. */
function phaseReports(cwd: string, id: string): { file: string; phase: string; text: string }[] {
  const dir = join(cwd, "tmp", "state", "full-runs");
  const prefix = `${id}-phase-`;
  return (existsSync(dir) ? readdirSync(dir).filter((f) => f.startsWith(prefix) && f.endsWith(".md")) : []).map((f) => ({ file: f, phase: f.slice(prefix.length, -".md".length), text: readFileSync(join(dir, f), "utf8") }));
}

/**
 * Runs story `id`'s retro agent in its run worktree `cwd`, `why` saying why in the log: `retroPack`, the prompt with the
 * phase reports' *Inefficient* and *Same fix again* lines, and its entry with its exit in `spent`; returns the exit.
 * `retro` calls it at a merge, past the retro gate, and an abort with `--retro` does (`run-queue-stop-now.ts`). `reads`
 * are the reports and sizes the gate read already; read here when not given.
 */
export async function runRetro(tr: QueueRun, id: string, cwd: string, why: string, reads?: { reports: ReturnType<typeof phaseReports>; sizes: ReturnType<typeof retroSizes> }): Promise<number> {
  const reports = reads?.reports ?? phaseReports(cwd, id);
  const sizes = reads?.sizes ?? retroSizes(tr.deps.root, id, tr.deps.now());
  tr.deps.log(`run-queue: retro for ${id} runs (${why})`);
  const inefficient = reports.map((r) => `${r.file}: ${reportInefficient(r.text)}`);
  const sameFix = reports.map((r) => `${r.file}: ${reportSameFix(r.text)}`);
  const first = reports.find((r) => r.phase === "1");
  const resize = sizes.ranFar ? { candidates: sizes.candidates, resized: first ? reportResized(first.text) : "no phase 1 report" } : null;
  const s = tr.settings;
  await checkStop(tr, id, "the retro");
  tr.deps.step(id, "retro");
  tr.begin(id, cwd, "retro");
  const pack = await retroPack(tr, id, cwd, tr.get(id).life.takenUp ?? null);
  const prompt = retroPrompt(id, tr.get(id).life.sessions ?? [], inefficient, sameFix, spentLine(tr, id), pack, overridesOf(s), resize);
  const transport = sessionTransport(tr);
  // An abort's retro is never ended: its mark comes first (`stopNowOf`), and an abort is no pause now (`holdsWork`).
  const { value: run, ended } = await watched(tr, id, { transport: transport.transport ?? "process", what: "its retro", ends: holdsWork }, (stopped) => tr.deps.agent({ role: "retro", id, model: checkerAgent(s).model, effort: "medium", cwd, prompt, ...transport, ended: stopped }));
  tr.deps.log(`run-queue: retro for ${id} exit ${run.exit}, log ${run.log}`);
  // A retro a mark ended before it finished records no exit, so it runs again from its start (its journal names it).
  if (ended !== null && run.exit !== 0) return endStepEnded(tr, id, "its retro", ended);
  // One write, the retro's entry with its exit, which tells a later pass (a resume, the landing) whether to optimize.
  const { entry } = spend(tr, id, false);
  if (entry) tr.apply({ kind: "spend-recorded", id, spent: { ...entry, exit: run.exit } });
  tr.deps.log(`run-queue: ${spentLine(tr, id)}`);
  return run.exit;
}

/** The `skipped` reason, and the log's, of a story whose file carries `"skipRetro": true`. */
const STORY_SKIP = "skipRetro on the story";

/**
 * Whether story `id`, about to be done, goes on to an optimize: it follows only a retro recorded with exit 0
 * (`noOptimize`, as the watcher's), and none while the settings' `skipRetro` is set, even after a retro that ran before
 * it was set. A skipped or failed retro was logged at its own step.
 */
const optimizeDue = (tr: QueueRun, id: string): boolean => !tr.refreshLimits().skipRetro && noOptimize(tr.get(id).life.spent ?? []) === null;

/**
 * After story `id`'s merge (`queues.md#retro-and-optimize`), its retro's tips applied by the plain launcher in the main
 * checkout, waited for: `npm run -s optimize -- --model <model> <id>`, which makes a worktree of its own from `main`
 * and lands there holding the merge lock (`withMergeLock`), so its ledger edits sit on `main` as it is and conflict
 * with no run branch, and it lands during no other slot's rebase or verify. It runs in every slot, other slots busy or
 * not: the launcher's own lock keeps two appliers from working at once. The merge's last write says whether one is due
 * (`optimizeDue`). Under the session transport it first waits for a driver session, and runs again when the
 * driver's side gave it up. The story is done by now, so a failure, a mark that ends it at once, or a crash before it
 * ends stops nothing: it is logged, and the tips file waits for `npm run optimize -- <id>`. Its spend goes to the
 * story's `spent`, as the watcher's does. A cloud session never gets here: its watcher runs the launcher.
 */
export async function optimizeMerged(tr: QueueRun, id: string): Promise<void> {
  if (placeOf(tr.get(id).life) !== "optimizing") return;
  const { root } = tr.deps;
  const logFile = optimizeLogPath(id, root);
  const log = relative(root, logFile);
  tr.deps.step(id, "optimize");
  tr.begin(id, root, "optimize");
  tr.deps.log(`run-queue: optimize for ${id} started in the main checkout, log ${log}`);
  const model = resolveModel("deep", tr.settings);
  const session = sessionTransport(tr).transport;
  const transport = session ? ["--transport", "session"] : [];
  // Under the session transport the applier launches through the driver session: the story waits in its slot for one,
  // and an applier whose launch the driver's side gave up (`DRIVER_EXIT`) launches again from its start once one is.
  // Ended by a mark (`watched`), it launches no more: the end sweeps `npm run optimize` and its applier.
  const { value: exit, ended } = await watched(tr, id, { transport: session ?? "process", what: "its optimize", ends: holdsWork }, async (stopped) => {
    for (;;) {
      if (transport.length) await tr.driverFor(id, "the optimization applier", stopped);
      if (stopped()) return null;
      const exit = await tr.deps.runLogged(root, logFile, ...programOf(ownScript("optimize", "--model", model, ...transport, id)));
      tr.deps.log(exit === null ? `run-queue: optimize for ${id} did not start` : `run-queue: optimize for ${id} exit ${exit}, log ${log}`);
      if (!transport.length || exit !== DRIVER_EXIT || stopped()) return exit;
      await tr.waitInSlot(id, "driver-gone", DRIVER_WAIT, `the optimization applier was given up on the driver session's side (log ${log}); it launches again from its start once a driver session is there`);
    }
  });
  if (ended !== null && exit !== 0) tr.deps.log(`run-queue: ${id}'s optimize ended partway; its tips file waits for \`npm run optimize -- ${id}\``);
  spend(tr, id);
  tr.deps.log(`run-queue: ${spentLine(tr, id)}`);
}
