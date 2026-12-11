/**
 * The runner's phase loop and the end of a story (docs/meta/procedures/runs.md#after-each-phase): the phases, the
 * merge, the rebases onto `main`, the audit, the retro and the optimize step. `scripts/run-queue.ts` calls them,
 * with its `QueueRun` passed as `tr`.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, relative, join } from "node:path";
import { tmpRel } from "../../src/tmp-paths.ts";
import type { QueueRun } from "../run-queue.ts";
import { type Backlog, closeFinishedEpic, decidedByAgent, finishedEpic, loadBacklog, logAgentDecisions, movedLinks, type Story } from "./backlog.ts";
import { REFILL_KIND } from "./backlog-standing.ts";
import { ownPaths, readOwnPaths, undeclaredAreaLines } from "./backlog-areas.ts";
import { npmCiLog, syncCheckout } from "./node-modules-sync.ts";
import { AGENT_DECISIONS_FILE, DONE_STORIES_DIR, epicFile, findEpic, type PhaseName, phaseName, planFile, PLANS_ACTIVE_DIR, runBranch, runStateDir, STORIES_DIR } from "./plan-paths.ts";
import { type BranchChange, commitChanges } from "./run-queue-branch-files.ts";
import { planText, queueRunSession, awaitHold, hold, holdOnFootprint, mergeSafe, phasesLeft } from "./run-queue-planning.ts";
import { z } from "zod";

import { assertNever } from "./assert-never.ts";
import { heldOf, narrow, storyOf, type Running, type StoryRun } from "./run-queue-life.ts";
import { JOURNAL_STEPS, type JournalStep, phaseStep, rebaseStep, type SpentStep } from "./backlog-schemas.ts";
import { awaitClean } from "./run-queue-dirty.ts";
import { changedFiles, resultPath, statusEntries } from "./run-queue-procs.ts";
import { mergerPrompt, auditorPrompt, retroPrompt, verifyFixPrompt } from "./run-queue-prompts.ts";
import { type RunnerSettings, countedMerge, parseSettings, formatSettings, resolveModel } from "./run-queue-settings.ts";
import { changesBy, closeOpportunity, refillAdded, refillOutcome, auditLogLine } from "./run-queue-standing.ts";
import { type Outcome, blockingDirtyPaths, reportOutcome, reportIncidents, remainingLine, buildReads, reportInefficient, storySpentLine } from "./run-queue-state.ts";
import { blocked } from "./run-queue-park.ts";
import { retroGate } from "./retro-gate.ts";
import { optimizeLogPath, unusable, withMergeLock } from "./runner-lock.ts";
import { pushMain } from "./push-main.ts";
import { generatedBlocksOnly, isGrammarPage, overlapPaths } from "./run-queue-slots.ts";
import { reloadCheck } from "./run-queue-reload.ts";
import { handoffIssues } from "./handoff-check.ts";
import { closedFileErrors, TEST_LOG, testIssue, VERIFY_LOG, verifyIssue } from "./phase-gate.ts";
import { withRefillDone } from "./handoff-progress.ts";
import type { MainCheckout, RunCheckout } from "./checkouts.ts";

/** The run merger's result file. A model writes it, so a key the schema does not know is dropped, never refused. */
const mergerResultSchema = z.object({ outcome: z.enum(["rebased", "stopped"]), note: z.string().optional() });
/** The run merger's result file after its fix of a failed verify (`verifyAfterRebase`): fixed and committed, or stopped on a choice. */
const verifyFixSchema = z.object({ outcome: z.enum(["fixed", "stopped"]), note: z.string().optional() });
type MergerResult = z.infer<typeof mergerResultSchema>;

/** Each phase through `conduct`, one phase owner a phase, until an owner reports `DONE` (docs/meta/procedures/runs.md#after-each-phase). */
export async function runPhases(tr: QueueRun, id: string): Promise<void> {
  const cwd = tr.deps.worktree(id);
  const running = (): StoryRun<Running> => narrow(tr.get(id), "running");
  for (;;) {
    if (!existsSync(cwd)) return tr.stop(id, `the run worktree ${relative(tr.deps.root, cwd)} is missing`, "story");
    const story = running();
    const phase = story.life.phase;
    // A phase whose `DONE` is recorded (a stop may have come after it) leaves only the merge.
    if (story.life.finished.includes(phase)) {
      if (planText(cwd, id) !== null) await landLeftoverPlan(tr, id, phase);
      tr.apply({ kind: "finishing", id });
      return;
    }
    const { phaseCap } = tr.settings;
    if (phaseNumber(phase) > phaseCap) await capPark(tr, id, phase, phaseCap);
    const rest = story.life.rest;
    // A graceful stop lets a phase started before finish its rest: only a fresh phase waits.
    if (!rest) await tr.checkStop(id, `phase ${phase}`, true);
    // A story a hold holds waits here for the merge of the story it is held for; the rebase below then takes it in.
    if (!rest) await awaitHold(tr, id, `phase ${phase}`);
    await tr.mode.rebaseBeforePhase(tr, id, cwd, phase);
    const before = tr.deps.usage(cwd, `before ${id}.md phase ${phase}`);
    if (!before) return tr.stop(id, `the usage reading failed before phase ${phase}`, "runner");
    // The ceiling check (queues.md#the-window), before each phase, the story's first included: the phase starts only
    // while the reading is below the ceiling. It forecasts nothing; a phase running in another slot finishes, so a run
    // can pass the ceiling by what its running phases spend. Read here, so lowering the ceiling in the settings file
    // stops a running story at its next phase.
    const { ceiling } = tr.limits;
    if (before.used >= ceiling) return tr.stop(id, `window: the 7-day window is at ${before.used}%, ceiling ${ceiling}%. Resume after the window frees up`, "runner");
    tr.deps.log(`run-queue: ${id} phase ${phase} (cap ${phaseCap})${rest ? " (rest)" : ""} starts: 7d ${before.used}% (ceiling ${ceiling}%)`);
    // Resolved once, so the launch and the phase's records agree on the owner's model.
    const s = tr.settings;
    const model = resolveModel(s.owner.model, s);
    tr.begin(id, cwd, phaseStep(phase), before);
    const launch: PhaseLaunch = { rest, model, effort: s.owner.effort, fableOverride: s.fableOverride, contextThreshold: s.contextThreshold };
    // The owner's own session has no step: one a resumed phase left in the lock (a gate, a fix) goes.
    tr.deps.step(id, null);
    const run = await tr.deps.phase(cwd, id, phase, launch);
    // A phase is two writes, both once its owner has returned: that it started, with its session, and how it ended.
    tr.apply({ kind: "phase-started", id, ...(run.session ? { session: run.session } : {}) });
    const { entry } = tr.spend(id, false);
    // `begin` opened the step above, so `spend` has its entry to hand back.
    if (!entry) throw new Error(`${id} phase ${phase}: its usage entry is missing`);
    const spent = { ...entry, model };
    if (!run.ok || run.report === null) {
      tr.apply({ kind: "spend-recorded", id, spent });
      return tr.stop(id, `phase ${phase} failed: ${run.line}`, "story");
    }
    const outcome = reportOutcome(run.report);
    const cost = entry.usd !== undefined ? { phase, units: 0, usd: entry.usd, model } : null;
    const ended = { kind: "phase-ended", id, spent, ...(cost ? { cost } : {}) } as const;
    // A handoff fix's step, recorded after the phase's own.
    const fixes: (typeof spent)[] = [];
    const record = (end: { finished?: PhaseName; next: PhaseName | null }): void => {
      tr.apply({ ...ended, ...end });
      for (const fix of fixes) tr.apply({ kind: "spend-recorded", id, spent: fix });
    };
    // A stop after the phase records how it ended first, leaving the phase as it is, so a `--resume` after one reruns
    // the phase as its rest.
    const stopEnded = (reason: string): Promise<never> => {
      record({ next: null });
      return tr.stop(id, reason, "story");
    };
    const dirtyCheck = async (): Promise<void> => {
      let entries: { code: string; path: string }[] = [];
      try {
        entries = statusEntries(cwd, tr.deps.gitRaw);
      } catch (e) {
        return stopEnded(`the run worktree's status could not be read after phase ${phase}: ${(e as Error).message}`);
      }
      const dirty = blockingDirtyPaths(entries, id, planText(cwd, id) ?? "", cwd);
      if (dirty.length) return stopEnded(`the run worktree is dirty after phase ${phase}: ${dirty.join(", ")}`);
    };
    await dirtyCheck();
    if (outcome === null) return stopEnded(`the report of phase ${phase} has no outcome on its first line`);
    if (outcome === "PARKED" || outcome === "BLOCKED") {
      record({ next: null });
      return blocked(tr, id, cwd, phase);
    }
    // A handoff that fails the handoff check, or then the gate (the full `npm test` and verify), gets one fix, a fresh
    // owner session on the same phase, as a step of its own; the check and the gate run again after it.
    const check = async (): Promise<{ what: string; issues: string[]; gate: boolean }> => {
      const issues = handoffCheck(cwd, id);
      if (issues.length) return { what: "the handoff check", issues, gate: false };
      return { what: "the gate", issues: await phaseGate(tr, id, cwd), gate: true };
    };
    // The gate's step, and the fix's below, show on the slot's stage (`P2 gate`, `P2 fix`) until the checks are through.
    if (handsOff(outcome)) tr.deps.step(id, "gate");
    const first = handsOff(outcome) ? await check() : null;
    if (first?.issues.length) {
      tr.deps.log(`run-queue: ${id} phase ${phase}'s handoff fails ${first.what} (${first.issues.join("; ")}); its owner fixes it once`);
      tr.begin(id, cwd, phaseStep(phase, true));
      tr.deps.step(id, "fix");
      const fixLaunch = { ...launch, rest: true, ...(first.gate ? { gate: first.issues } : { fix: first.issues }) };
      const fix = await tr.deps.phase(cwd, id, phase, fixLaunch);
      queueRunSession(tr, id, fix.session);
      const fixed = tr.spend(id, false).entry;
      if (fixed) fixes.push({ ...fixed, model });
      await dirtyCheck();
      if (fix.ok && fix.report !== null) tr.deps.step(id, "gate");
      const still = fix.ok && fix.report !== null ? await check() : { what: "its fix", issues: [`the fix failed: ${fix.line}`] };
      if (still.issues.length) return stopEnded(`phase ${phase}'s handoff still fails ${still.what} after one fix: ${still.issues.join("; ")}`);
    }
    tr.deps.step(id, null);
    const done = outcome === "DONE";
    // `DONE` keeps the phase as the story's last; a handoff (an older conductor's `PARTIAL` too) moves it to the next.
    record({ finished: phase, next: done ? null : phaseName(phaseNumber(phase) + 1) });
    tr.deps.log(`run-queue: ${id} phase ${phase} ${outcome}`);
    driftCheck(tr, id);
    if (!done) holdOnFootprint(tr, id);
    const left = done ? 0 : phasesLeft(tr.get(id));
    tr.deps.log(`run-queue: ${remainingLine(tr.after(id).map((r) => ({ phases: r.life.status === "todo" ? undefined : r.life.phases })), id, left, storiesLimitNote(tr, id))}`);
    // A handoff the last phase left in the tree is removed here, so the loop's top finds the story done and merges.
    if (done && planText(cwd, id) !== null) await landLeftoverPlan(tr, id, phase);
    // A cloud run pushes at the end of each pass, once the state names the phase to run next, so a lost session
    // loses at most one phase and its successor resumes where this one left off: `flush` commits nothing.
    await tr.mode.phaseEnded(tr, id);
  }
}

/** What `deps.phase` launches: the owner's model and effort, the context threshold, and a fix of a failed handoff. */
export type PhaseLaunch = {
  /** The phase was started before (`--rest`). */
  rest: boolean;
  model: string;
  effort: string;
  fableOverride: boolean;
  /** The context hook's threshold for the owner's session, in tokens (`PHASE_OWNER_CONTEXT`). */
  contextThreshold: number;
  /** The handoff check's issues, for the one fresh session that fixes the handoff. */
  fix?: string[] | undefined;
  /** The gate's issues (`phaseGate`), for the one fresh session that fixes what the full `npm test` or verify found. */
  gate?: string[] | undefined;
};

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
 * The gate after a handoff that passes the handoff check (docs/meta/procedures/queues.md#the-handoff-check): the full
 * `npm test`, then `npm run verify -- --since main` in the run worktree, which the runner rebased onto `main` before
 * the phase. Its issues: a failing test, and each new verify error in a closed file or naming no file
 * (`closedFileErrors`); empty when it passes.
 */
async function phaseGate(tr: QueueRun, id: string, cwd: RunCheckout): Promise<string[]> {
  const read = (rel: string): string | null => (existsSync(join(cwd, rel)) ? readFileSync(join(cwd, rel), "utf8") : null);
  const issues = (await tr.deps.npm(cwd, "test")) ? [] : [testIssue(read(TEST_LOG), cwd)];
  if (await tr.deps.npm(cwd, "verify", "--since", "main")) return issues;
  const errors = closedFileErrors(read(VERIFY_LOG) ?? "", planText(cwd, id) ?? "");
  if (errors?.held) tr.deps.log(`run-queue: ${id}: ${errors.held} new verify error(s) are in files a cluster left still owns, so they do not fail the gate`);
  return errors?.failing.length === 0 ? issues : [...issues, verifyIssue(errors?.failing ?? null)];
}

/**
 * The phase cap: story `id` is at phase `phase`, past the `phaseCap` setting, with its Definition of Done not held. It
 * parks with its handoff for the user, one decision naming what to do.
 */
async function capPark(tr: QueueRun, id: string, phase: PhaseName, cap: number): Promise<never> {
  const text = `Story \`${id}\` ran ${cap} phase(s), the runner's \`phaseCap\`, and its Definition of Done does not hold yet: its handoff \`${PLANS_ACTIVE_DIR}/${id}.md\` on \`${runBranch(id)}\` lists what is left. Raise \`phaseCap\` in the settings file and answer to let it run on, or split the rest into a story of its own.`;
  return tr.park(id, { at: tr.deps.now().toISOString(), by: "phase", phase, decisions: [{ n: 1, text, recommendation: "Read the handoff's clusters left: raise phaseCap when one or two phases finish it, else split the rest into a story.", confidence: null }] });
}

/**
 * The drift check (`queues.md#drift`), after a phase while another story is under way, in a slot or held off one:
 * the files this story's run branch changed since `main`, compared as footprints are with each other story's. A new
 * overlap holds one story of the pair, which gives up its slot at its next phase boundary (`awaitHold`) until the other
 * merges: the one still with phases to run when the other's are done (`phasesDone`), else the one first taken up later.
 * Two stories whose phases are both done hold neither: the merge lock merges them one at a time. A story already held
 * for a third one stays held for it: its next phase, once that one merges, runs the check again.
 */
function driftCheck(tr: QueueRun, id: string): void {
  const slot = tr.busy.find((s) => s.id === id);
  if (!slot) return;
  const changed = (of: string): string[] => {
    try {
      return handChanged(tr, of, changedFiles(tr.deps.root, `main...${runBranch(of)}`, tr.deps.gitRaw));
    } catch (e) {
      // An unread diff finds no overlap, as before; the log says why.
      tr.deps.log(`run-queue: ${id} drift check: ${(e as Error).message}`);
      return [];
    }
  };
  const mine = { id, seq: slot.seq };
  const mineDone = phasesDone(tr.get(id));
  if (mineDone) liftDriftHold(tr, id);
  let own: string[] | null = null;
  for (const other of tr.underWay()) {
    if (other.story.id === id) continue;
    const otherDone = phasesDone(other.story);
    if (mineDone && otherDone) continue;
    own ??= changed(id);
    const paths = overlapPaths(own, changed(other.story.id), mergeSafe(tr));
    const theirs = { id: other.story.id, seq: other.seq };
    const [first, later] = mineDone !== otherDone ? (mineDone ? [mine, theirs] : [theirs, mine]) : theirs.seq < mine.seq ? [theirs, mine] : [mine, theirs];
    // Read from the store, not from `other`: a hold this check wrote on an earlier pass of the loop is on it.
    const held = heldOf(tr.get(later.id).life);
    if (held && held.by !== first.id) continue;
    const known = held ? held.paths : [];
    if (!paths.some((p) => !known.includes(p))) continue;
    if (!hold(tr, later.id, first.id, [...new Set([...known, ...paths])].sort(), "drift")) continue;
    tr.deps.log(`run-queue: drift: ${id} and ${other.story.id} both change ${paths.join(", ")}; ${later.id} waits for ${first.id}`);
  }
}

/**
 * `files`, changed on `run/<id>` since `main`, without each grammar page whose change is only inside its generated
 * blocks (`generatedBlocksOnly`): a rebase takes `main`'s side of those and reruns their tool, so they never hold.
 */
function handChanged(tr: QueueRun, id: string, files: string[]): string[] {
  const pages = files.filter(isGrammarPage);
  if (pages.length === 0) return files;
  const base = tr.deps.git(tr.deps.root, "merge-base", "main", runBranch(id));
  if (!base.ok || !base.out) return files;
  const show = (rev: string, f: string): string | null => {
    const r = tr.deps.git(tr.deps.root, "show", `${rev}:${f}`);
    return r.ok ? r.out : null;
  };
  return files.filter((f) => !pages.includes(f) || !generatedBlocksOnly(show(base.out, f), show(runBranch(id), f)));
}

/**
 * Whether story `s` has run all its phases: it is `finishing`, or `running` with its current phase's `DONE` recorded.
 * Such a story only merges, so the drift check never holds it.
 */
function phasesDone(s: StoryRun): boolean {
  const status = s.life.status;
  switch (status) {
    case "todo":
    case "planned":
      return false;
    case "running":
      return s.life.finished.includes(s.life.phase);
    case "finishing":
    case "done":
      return true;
    default:
      return assertNever(status, "story status");
  }
}

/**
 * Lifts a drift hold from `story`, whose phases are done: a drift hold recorded while its last phase ran would keep it
 * from merging, though merging first costs the other story only a rebase, with the run merger on a conflict.
 */
function liftDriftHold(tr: QueueRun, id: string): void {
  const held = heldOf(tr.get(id).life);
  if (held?.why !== "drift") return;
  tr.apply({ kind: "hold-lifted", id });
  tr.deps.log(`run-queue: ${id} no longer held for ${held.by}: its phases are done, so it does not wait to merge`);
}

/**
 * Lands the handoff (or an older story's plan) of story `id` that its last phase `phase` left in the run worktree, as
 * a phase that reports `DONE` deletes it (docs/meta/procedures/runs.md#after-each-phase): `git rm` of the file and its
 * run-state folder, if it has one, in one commit. A *landed* clause goes on the epic's Status line in the same commit, and the plan's *Decided by agent*
 * entries, all unreviewed, move there beside it. With no epic to take the clause (a lone story, an epic file the
 * worktree lacks, or an epic with no Status line) the plan is removed with no clause, and the log says so; the plan's
 * entries, if any, then move to the audit log (`logAgentDecisions`) in the same commit.
 */
export async function landLeftoverPlan(tr: QueueRun, id: string, phase: PhaseName): Promise<void> {
  const cwd = tr.deps.worktree(id);
  const file = planFile(cwd, id);
  if (file === null) return;
  const plan = basename(file);
  const removed = [file, runStateDir(cwd, id)].filter((p) => existsSync(p)).map((p) => relative(cwd, p));
  const entries = decidedByAgent(readFileSync(file, "utf8"));
  const { epic } = storyOf(tr.get(id));
  const target = epic === null ? null : findEpic(cwd, epicFile(epic));
  const text = target === null ? null : withLandedPlan(readFileSync(target, "utf8"), plan, tr.deps.now().toISOString().slice(0, 10), entries === null ? undefined : movedLinks(entries, relative(cwd, file), relative(cwd, target)));
  const where = epic === null ? `${id} is a lone story` : target === null ? `the run worktree holds no epic ${epic}` : `epic ${epic} has no Status line`;
  const moved = target === null || text === null ? null : { target, text };
  const rm = tr.deps.git(cwd, "rm", "-r", "-q", "--", ...removed);
  if (!rm.ok) return tr.stop(id, `git rm of the plan its last phase left behind refused: ${rm.out.trim()}`, "story");
  if (moved) writeFileSync(moved.target, moved.text);
  const logged = !moved && entries !== null ? logAgentDecisions(cwd, `plan \`${plan}\` (${where})`, tr.deps.now().toISOString().slice(0, 10), `*Decided by agent* (\`${plan}\`): ${entries}`, relative(cwd, file)) : null;
  if (logged !== null) {
    const add = tr.deps.git(cwd, "add", "--", logged);
    if (!add.ok) return tr.stop(id, `git add of ${logged} refused: ${add.out.trim()}`, "story");
    tr.deps.log(`run-queue: ${id} the plan's Decided by agent entries moved to ${logged}`);
  }
  const paths = [...removed, ...(moved ? [relative(cwd, moved.target)] : []), ...(logged !== null ? [logged] : [])];
  const commit = tr.deps.git(cwd, "commit", "-m", `${id}.md: removed by the runner; phase ${phase}, the plan's last, left it in the tree`, "--", ...paths);
  if (!commit.ok) return tr.stop(id, `committing the removal of the plan its last phase left behind failed: ${commit.out.trim()}`, "story");
  tr.deps.log(`run-queue: ${id} phase ${phase} was the last, but the plan was left in the tree; the runner removed it`);
  if (!moved) tr.deps.log(`run-queue: ${id} no landed clause was written for the plan \`${plan}\` (${where})`);
}

/**
 * Epic text `text` with *plan `plan` landed `date`* added to its **Status:** line and, when given, `entries` under
 * *Decided by agent* with the plan's filename on a line after it (and after the Status line's own continuation lines);
 * null when the epic has no Status line. The caller passes `entries` through `movedLinks`, so a link in them still
 * resolves from the epic.
 */
function withLandedPlan(text: string, plan: string, date: string, entries?: string): string | null {
  const lines = text.split("\n");
  const at = lines.findIndex((l) => l.startsWith("**Status:**"));
  if (at < 0) return null;
  const status = lines[at]!.trimEnd();
  lines[at] = `${status}${status.endsWith(".") ? "" : "."} Plan \`${plan}\` landed ${date}.`;
  if (entries === undefined) return lines.join("\n");
  let end = at + 1;
  while (end < lines.length && lines[end]!.trim() !== "" && !lines[end]!.startsWith("**")) end++;
  lines.splice(end, 0, `*Decided by agent* (\`${plan}\`): ${entries}`);
  return lines.join("\n");
}

/**
 * Counts a merged story off the settings file's `stories`, so the file says how many more this run may merge. The
 * user's latest edit is read first and kept. A file that does not parse is left for the user to fix, and the count
 * drops in the last good limits only. The file's own `stories` is counted, not the 0 a signal reads, and when this
 * count brings it to 0 the run notes it (`countedOut`), so the end line says the limit ran out, not that the run was
 * stopped on request.
 */
export function countMerge(tr: QueueRun): Promise<void> {
  return tr.onMain(() => {
    tr.refreshLimits();
    const stories = tr.current.stories;
    if (stories === null) return;
    const next: RunnerSettings = countedMerge(tr.current);
    const text = tr.deps.limits();
    if (text !== null && typeof parseSettings(text) !== "string") {
      const out = formatSettings(next);
      tr.deps.writeLimits(out);
      tr.limitsText = out;
    }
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
 * The steps of a merge before its rebase, in the run worktree: the wait for a drift hold, a refill's audit, the
 * retro and the optimize. Each step the story's journal is past (`past`) is skipped, and the retro gate (`retro`) may
 * skip the retro and the optimize, recording the skip in `spent`, so a resume and the landing skip them too. Once they
 * end, the journal names the rebase, so neither a stop before the merge nor the landing runs them again.
 */
export async function mergePrep(tr: QueueRun, id: string): Promise<void> {
  const cwd = tr.deps.worktree(id);
  liftDriftHold(tr, id);
  await awaitHold(tr, id, "the merge");
  // The audit, the retro and the optimize run in the run worktree, so the merge below carries their commits to main.
  if (tr.get(id).spec.kind === REFILL_KIND) await audit(tr, id, cwd);
  await optimize(tr, id, cwd, await retro(tr, id, cwd));
  beginEnd(tr, id, "rebase");
}

/**
 * The end of a cloud run at `finishing` (`cloud-runs.md#in-the-session`):
 * `mergePrep`, whose transcripts are only in the cloud, then the log's last lines written and the branch pushed,
 * retried. The rebase, the verify and the merge are the landing's.
 */
export async function cloudFinish(tr: QueueRun, id: string): Promise<void> {
  await mergePrep(tr, id);
  // Logged before the push, which flushes the story's log itself (`CloudMode.push`), so the pushed log ends with it.
  tr.deps.log(`run-queue: ${id} reached finishing in the cloud; the landing merges it`);
  tr.mode.push(tr, id, true);
}

/**
 * The end of a run in a worktree (docs/meta/procedures/runs.md#merging-the-run-branch): `mergePrep`, then the
 * rebase, the merge and the fold, holding the merge lock (`withMergeLock`), so one merge runs at a time across the
 * runner and a watcher.
 */
export async function merge(tr: QueueRun, id: string): Promise<void> {
  const { root } = tr.deps;
  const cwd = tr.deps.worktree(id);
  const branch = runBranch(id);
  // A merge resumed past its merge commit has its retro and optimize on main already, and may have no worktree left.
  if (!mergeLanded(tr, id)) await mergePrep(tr, id);
  tr.deps.step(id, "merge");
  // One held section from the rebase to the story's end: no other slot writes anything on main in between, and a
  // write made inside it (a stop) runs as part of it (`onMain`).
  await withMergeLock(root, () => tr.onMain(async () => {
    if (!mergeLanded(tr, id)) {
      await closeOnBranch(tr, id, cwd);
      await mergeCommit(tr, id, cwd);
    } else if (!past(tr, id, "merge")) {
      // A crash between the merge commit and the next step's record leaves a branch main already holds: it counts as merged.
      tr.deps.log(`run-queue: ${id} main already holds ${branch}; the merge goes on from the fold`);
    }
    if (!past(tr, id, "fold")) {
      const at = relative(root, cwd);
      beginEnd(tr, id, "fold");
      // The fold carries the run's `tmp/state` to main: on a failure the worktree stays, so nothing of it is lost.
      if (!(await tr.deps.npm(root, "fold-run-state", at))) return tr.stop(id, `npm run fold-run-state ${at} failed, so the run worktree and its run state are kept; resume to fold again`, "runner");
    }
    if (!past(tr, id, "cleanup")) {
      beginEnd(tr, id, "cleanup");
      // A worktree or a branch an earlier, stopped pass removed is passed over: git confirms what is left to remove.
      const steps = [...(existsSync(cwd) ? [["worktree", "remove", cwd]] : []), ...(tr.deps.git(root, "rev-parse", "--verify", "--quiet", `refs/heads/${branch}`).ok ? [["branch", "-d", branch]] : [])];
      for (const args of steps) {
        const r = tr.deps.git(root, ...args);
        if (!r.ok) return tr.stop(id, `git ${args.join(" ")} refused: ${r.out}`, "runner");
      }
    }
    tr.deps.log(`run-queue: ${id} run state folded into main, worktree and branch removed`);
    // The story's end drops the phase, the merge step, the stop and the hold.
    tr.apply({ kind: "done", id });
  }), { log: (line) => tr.deps.log(line) });
  tr.deps.log(`run-queue: ${id} merged into main`);
  // Outside the merge lock, so a slow push never holds up a landing. A refused push stops nothing: the next merge,
  // cloud launch or landing pushes whatever `main` still holds that `origin` lacks.
  const refused = pushMain(tr.deps.root, tr.deps.git, { log: (line) => tr.deps.log(line) });
  tr.deps.log(refused === null ? `run-queue: ${id} main pushed` : `run-queue: ${id} main not pushed (${refused}); the next merge pushes it`);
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
  if (failed !== null) return tr.stop(id, `committing ${id}'s last files on ${runBranch(id)} failed, so nothing is merged: ${failed}`, "story");
}

/**
 * The end of `story`'s epic when its merge finishes it (`finishedEpic`, docs/meta/procedures/backlog.md, *Finished
 * epics*), as the changes the story's last commit on its run branch carries: its file deleted and its *Decided by
 * agent* entries, if any, added to the audit log (`closeFinishedEpic`), with a line for the runner's log. The epic is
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
  let moved = false;
  const changes = changesBy(cwd, [relative(cwd, file), AGENT_DECISIONS_FILE], () => {
    moved = closeFinishedEpic(cwd, name, backlog.today).moved;
  });
  const entries = moved ? `, its Decided by agent entries moved to ${AGENT_DECISIONS_FILE}` : "";
  return { changes, line: `${basename(file)} is finished: its file is deleted${entries} in ${story.id}'s last commit on its run branch` };
}

/**
 * Whether the end of story `id`, at `finishing`, is past step `step`, in this pass or an earlier, stopped one: its
 * journal (`end`) names a later step, so `step` ended. A record with no journal entry reads the audit, the retro and
 * the optimize in its `spent`, and no merge step as past: git confirms the merge (`mergeLanded`) and what the cleanup
 * has left to remove.
 */
function past(tr: QueueRun, id: string, step: JournalStep): boolean {
  const { life } = narrow(tr.get(id), "finishing");
  if (life.end !== undefined) return JOURNAL_STEPS.indexOf(life.end.step) > JOURNAL_STEPS.indexOf(step);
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
  return tr.deps.git(tr.deps.root, "merge-base", "--is-ancestor", end?.tip ?? runBranch(id), "main").ok;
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
  return { main: read("main"), tip: read(runBranch(id)) };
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
 * (`beginEnd`). Each rebase brings the worktree's node_modules in step with its lockfile (`syncWorktree`) before the
 * verify. A verify the rebase made owed is begun before its stop check, so a merge stopped at or in that verify
 * (`stories` 0, a failed verify) runs it first when it goes on, with no rebase while main has not moved again; when main
 * has, the rebase runs and the verify stays owed after it. A merge begun and stopped before its commit (a dirty main, a
 * refused `git merge`) owes a verify again only when the branch tip moved since it began, a rebase made after it.
 */
async function mergeCommit(tr: QueueRun, id: string, cwd: string): Promise<void> {
  const branch = runBranch(id);
  const { end } = narrow(tr.get(id), "finishing").life;
  let owed = end?.step === "verify" || (end?.step === "merge" && endCommits(tr, id).tip !== end.tip);
  // The lock does not hold off a commit made on main outside the runner (a hand session's), which can land during the
  // rebase or the verify; each time one has, rebase again, up to MERGE_REBASES rounds.
  for (let rebases = 0; ; ) {
    const moved = mainMoved(tr, id);
    if (!moved && !owed) break;
    if (moved) {
      rebases++;
      if (rebases > MERGE_REBASES) return tr.stop(id, `main moved past ${branch} during each of ${MERGE_REBASES} rebases; resume to rebase again`, "story");
      if (rebases > 1) tr.deps.log(`run-queue: ${id} main moved during the rebase or the verify; rebasing again (round ${rebases} of ${MERGE_REBASES})`);
      beginEnd(tr, id, "rebase");
      await tr.checkStop(id, "the rebase onto main");
      const changed = await rebaseOntoMain(tr, id, cwd, "rebase");
      if (buildReads(changed)) owed = true;
    } else {
      // The verify an earlier, stopped pass owed after its rebase, measured as part of the rebase.
      tr.begin(id, cwd, "rebase");
    }
    if (owed) {
      // Begun again after each rebase, so the entry holds the tip the verify checks.
      beginEnd(tr, id, "verify");
      await tr.checkStop(id, "the verify after the rebase");
      await verifyAfterRebase(tr, id, cwd);
      owed = false;
    }
    // In the worktree, before the fold, so both readings land in main's usage history with the run's others.
    tr.spend(id);
  }
  // Before the wait for main's dirty files, so a stop there goes on at the merge, with no verify run again.
  beginEnd(tr, id, "merge");
  // A merge commit groups the run on main (`git log --first-parent`, `git revert -m 1`); the loop above left main an
  // ancestor, so the commit adds nothing the verify did not see.
  tr.deps.log(`run-queue: ${id} merging ${branch} into main`);
  // A file the branch changes that is dirty or untracked in the main checkout makes git refuse the merge: wait for a
  // hand session to commit or drop it, then stop naming the files.
  const clean = awaitClean(tr.deps.gitRaw, tr.deps.root, branch, { tries: DIRTY_TRIES, pauseMs: DIRTY_PAUSE_MS, sleep: tr.deps.pause });
  if (!clean.ok) return tr.stop(id, `main has uncommitted changes to files the branch changes: ${clean.paths.join(", ")}`, "story");
  if (clean.ok && clean.unread) tr.deps.log(`run-queue: ${id} main's dirty files unread before the merge (${clean.unread}); merging anyway`);
  const merge = tr.gitMain("merge", "--no-ff", "--no-edit", "-m", `${id}: merge ${branch}`, branch);
  if (!merge.ok) return tr.stop(id, `git merge --no-ff ${branch} refused: ${merge.out}`, "runner");
  logAreaNotes(tr, id);
  // Read in the process that made the merge commit: a runner resumed after it was launched on main's code with it.
  reloadCheck(tr, id);
}

/**
 * After story `id`'s merge, a `note` line for each area its own commits on `main` touched (`readOwnPaths` of the merge
 * commit's second parent) that it did not declare (`undeclaredAreaLines`). It stops nothing: a read git refuses, or a
 * backlog that does not load, is logged as a note too.
 */
function logAreaNotes(tr: QueueRun, id: string): void {
  const note = (line: string) => tr.deps.log(`run-queue: note: ${line}`);
  const read = readOwnPaths(tr.deps.root, "main^1..main^2", tr.deps.gitRaw);
  if (!read.ok) return note(`${id}'s areas were not checked after the merge: ${read.why}`);
  let backlog: Backlog;
  try {
    backlog = loadBacklog(tr.deps.root, tr.deps.now());
  } catch (e) {
    return note(`${id}'s areas were not checked after the merge: ${(e as Error).message}`);
  }
  const story = backlog.stories.find((s) => s.id === id) ?? storyOf(tr.get(id));
  for (const line of undeclaredAreaLines(backlog, story, read.paths)) note(line);
}

/**
 * The retro pack's `## Areas` section: each area story `id`'s own commits on its branch in `cwd` (`main..HEAD`) touched
 * that it did not declare, as the merge will note them, so the retro can name the tags to correct; a line saying so
 * when there is none, and one saying why when the read fails.
 */
function areaPackSection(tr: QueueRun, id: string, cwd: string): string {
  let lines: string[];
  try {
    const backlog = loadBacklog(tr.deps.worktree(id), tr.deps.now());
    const story = backlog.stories.find((s) => s.id === id) ?? storyOf(tr.get(id));
    lines = undeclaredAreaLines(backlog, story, ownPaths(cwd, "main..HEAD", tr.deps.gitRaw));
    if (!lines.length) lines = [`${id} touched no area it did not declare`];
  } catch (e) {
    lines = [`${id}'s areas were not checked: ${(e as Error).message}`];
  }
  return `\n## Areas\n\n${lines.map((l) => `- ${l}`).join("\n")}\n`;
}

/**
 * The full verify after the merge's rebase onto main. A failure gets one fix, as the gate's does: the run-merger agent
 * fixes what the rebase brought in on the run branch and commits, and the verify runs once more. A fix that stops, writes
 * no usable result, or leaves the verify failing stops the story.
 */
async function verifyAfterRebase(tr: QueueRun, id: string, cwd: string): Promise<void> {
  if (await tr.deps.npm(cwd, "verify")) return;
  const failed = "the full verify failed after the rebase onto main";
  const see = "see tmp/logs/verify-last.log in the run worktree";
  tr.deps.log(`run-queue: ${id} ${failed}; the run-merger agent fixes it once`);
  const launch = { role: "run-merger", id, tag: "verify" } as const;
  const result = resultPath(cwd, launch);
  const s = tr.settings;
  const run = await tr.deps.agent({ ...launch, model: s.checker.model, effort: s.checker.effort, cwd, prompt: verifyFixPrompt(id, cwd, result) });
  queueRunSession(tr, id, run.session);
  if (run.result === null) return tr.stop(id, `${failed}, and the run merger's fix wrote no result; ${see}, and ${run.log}`, "story");
  const parsed = verifyFixSchema.safeParse(run.result);
  if (!parsed.success) return tr.stop(id, `${failed}, and the run merger's fix: ${unusable(result, parsed.error)}; see ${run.log}`, "story");
  if (parsed.data.outcome !== "fixed") return tr.stop(id, `${failed}, and the run merger's fix needs the user: ${parsed.data.note ?? `see ${run.log}`}`, "story");
  if (!(await tr.deps.npm(cwd, "verify"))) return tr.stop(id, `${failed}, and failed again after the run merger's fix; ${see}`, "story");
  tr.deps.log(`run-queue: ${id} the verify passes after the run merger's fix`);
}

/** How many more times the merge reads main's dirty files after the first, and the wait before each read. */
const DIRTY_TRIES = 3;
const DIRTY_PAUSE_MS = 20_000;

/** How many times the merge rebases onto main while main keeps moving before it stops for the user. */
export const MERGE_REBASES = 3;

/** Whether local main has commits story `id`'s run branch lacks. */
function mainMoved(tr: QueueRun, id: string): boolean {
  return !tr.deps.git(tr.deps.root, "merge-base", "--is-ancestor", "main", runBranch(id)).ok;
}

/**
 * Rebases the run branch onto local main, measured as `step`; on a conflict the run-merger agent settles it, or the
 * runner stops for the user. A clean rebase or the merger's then brings the worktree's node_modules in step with its
 * lockfile (`syncWorktree`), before any verify. Returns the paths main changed since the branch's old base. The caller
 * ends the step.
 */
export async function rebaseOntoMain(tr: QueueRun, id: string, cwd: string, step: SpentStep): Promise<string[]> {
  const branch = runBranch(id);
  tr.deps.log(`run-queue: ${id} rebasing ${branch} onto main (${step})`);
  tr.begin(id, cwd, step);
  const base = tr.deps.git(cwd, "merge-base", "main", "HEAD");
  if (!base.ok) return tr.stop(id, `git merge-base main HEAD failed before the rebase onto main: ${base.out}`, "story");
  let changed: string[];
  try {
    changed = changedFiles(tr.deps.root, [base.out, "main"], tr.deps.gitRaw);
  } catch (e) {
    return tr.stop(id, `the paths main changed could not be read before the rebase: ${(e as Error).message}`, "story");
  }
  const rebase = tr.deps.git(cwd, "rebase", "main");
  if (rebase.ok) {
    await syncWorktree(tr, id, cwd);
    return changed;
  }
  // A rebase refused before it began leaves nothing to abort; the abort's own failure says nothing more.
  void tr.deps.git(cwd, "rebase", "--abort");
  if (rebase.reason !== "conflict") return tr.stop(id, `git rebase main failed (${rebase.reason}): ${rebase.out}`, "story");
  tr.deps.log(`run-queue: ${id} rebase conflicted; the run-merger agent takes over`);
  const result = resultPath(cwd, { id, role: "run-merger" });
  const s = tr.settings;
  const run = await tr.deps.agent({ role: "run-merger", id, model: s.checker.model, effort: s.checker.effort, cwd, prompt: mergerPrompt(id, cwd, result) });
  queueRunSession(tr, id, run.session);
  if (run.result === null) return tr.stop(id, `the rebase onto main needs the user: see ${run.log}`, "story");
  const parsed = mergerResultSchema.safeParse(run.result);
  if (!parsed.success) return tr.stop(id, `the run merger's result: ${unusable(result, parsed.error)}; see ${run.log}`, "story");
  const merged: MergerResult = parsed.data;
  if (merged.outcome !== "rebased") return tr.stop(id, `the rebase onto main needs the user: ${merged.note ?? `see ${run.log}`}`, "story");
  await syncWorktree(tr, id, cwd);
  return changed;
}

/**
 * Brings story `id`'s run worktree `cwd` in step with its own package-lock.json (scripts/lib/node-modules-sync.ts): a
 * stale linked node_modules is unlinked and `npm ci` gives the worktree its own. Called when no phase runs there; a
 * failed `npm ci` stops the story.
 */
export async function syncWorktree(tr: QueueRun, id: string, cwd: string): Promise<void> {
  const synced = await syncCheckout({ log: (line) => tr.deps.log(line), npmCi: (checkout, log) => tr.deps.npmCi(checkout, log) }, id, cwd, npmCiLog(tr.deps.root, id));
  if (!synced.ok) return tr.stop(id, synced.reason, "story");
}

/**
 * The rebase between phases (docs/meta/procedures/runs.md#after-each-phase): before a phase starts, never before a
 * phase's rest, whose leaves' worktrees may still branch from the old commits. No verify follows: the next phase
 * owner's baseline takes main's changes in. A tracked change left in the worktree defers it to the next phase.
 * The local runner's (`LocalMode`): a cloud run never rebases here, since it never rewrites the branch it pushed, and
 * the landing's rebase takes main in.
 */
export async function rebaseBeforePhase(tr: QueueRun, id: string, cwd: string, phase: PhaseName): Promise<void> {
  if (narrow(tr.get(id), "running").life.rest || !mainMoved(tr, id)) return;
  let entries: { code: string; path: string }[];
  try {
    entries = statusEntries(cwd, tr.deps.gitRaw);
  } catch (e) {
    return tr.stop(id, `the run worktree's status could not be read before phase ${phase}: ${(e as Error).message}`, "story");
  }
  // Only a tracked change holds the rebase off: an untracked file rides along.
  if (entries.some((e) => e.code !== "??")) {
    tr.deps.log(`run-queue: ${id} main moved, but the run worktree has uncommitted changes; the rebase waits for a later phase`);
    return;
  }
  tr.deps.step(id, "rebase");
  await rebaseOntoMain(tr, id, cwd, rebaseStep(phase));
  tr.deps.step(id, null);
  tr.spend(id);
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
    await tr.checkStop(id, "the audit");
    tr.deps.step(id, "audit");
    tr.begin(id, cwd, "audit");
    const run = await tr.deps.agent({ role: "auditor", id, model: s.checker.model, effort: s.checker.effort, cwd, prompt: auditorPrompt(story.spec.standing ?? story.spec.epic ?? "", id, added, cwd) });
    queueRunSession(tr, id, run.session);
    tr.deps.log(`run-queue: ${auditLogLine(id, run)}`);
    tr.spend(id);
  } else tr.deps.log(`run-queue: the refill ${id} added no story; no audit`);
  tr.apply({ kind: "refill-recorded", id, written: outcome.written, auto: outcome.auto });
  tr.deps.log(`run-queue: refill ${id}: ${outcome.written} story(ies) written, ${outcome.auto} auto`);
}

/**
 * The retro, in the run worktree before the rebase and the merge, so its idea reaches main with the run and the
 * next phase owner reads it. A resumed story whose journal is past the step skips it, reading its outcome from its `spent`
 * entry: a recorded skip skips the optimize too. Else the retro gate (`retroGate`, `queues.md#the-retro-gate`) decides, on how many
 * phases the story ran, its `spent`, stops and an older carryover, the run worktree's phase reports and the settings file read now: a
 * story done in one phase with nothing unusual, or every story while `skipRetro` is set, skips the retro and the optimize, and its
 * `spent` gets a `retro` entry with `usd` 0 and the `skipped` reason; a story of more phases runs it. A story
 * whose file, read now from the main checkout, carries `"skipRetro": true` skips them whatever the gate says
 * (`skipped: "skipRetro on the story"`), and the log names the gate's reason when the gate would have run the retro. Before a retro that runs, `retroPack` writes the
 * story's measurement and ledger triage to one file, which the prompt names in place of the session list. A retro
 * that runs has its exit recorded in its `spent` entry; returns it, or the one recorded earlier (null when that entry
 * has none).
 */
async function retro(tr: QueueRun, id: string, cwd: string): Promise<RetroRun> {
  if (past(tr, id, "retro")) {
    // The last entry: a retro begun again after a crash records a second one.
    const recorded = (tr.get(id).life.spent ?? []).filter((e) => e.step === "retro").at(-1);
    return recorded?.skipped !== undefined ? { kind: "skipped" } : { kind: "recorded", exit: recorded?.exit ?? null };
  }
  beginEnd(tr, id, "retro");
  const dir = join(cwd, "tmp", "state", "full-runs");
  const prefix = `${id}-phase-`;
  const reports = (existsSync(dir) ? readdirSync(dir).filter((f) => f.startsWith(prefix) && f.endsWith(".md")) : []).map((f) => ({ file: f, phase: f.slice(prefix.length, -".md".length), text: readFileSync(join(dir, f), "utf8") }));
  const { life, spec } = tr.get(id);
  const limits = tr.refreshLimits();
  const verdict = retroGate(
    { phases: "phases" in life ? (life.phases?.length ?? 1) : 1, spent: life.spent ?? [], stops: life.stops ?? 0, carryover: life.carryover !== undefined, reports: reports.map((r) => ({ phase: r.phase, outcome: reportOutcome(r.text), incidents: reportIncidents(r.text) })) },
    { skipRetro: limits.skipRetro },
  );
  if (spec.skipRetro === true) {
    tr.apply({ kind: "spend-recorded", id, spent: { step: "retro", points: 0, usd: 0, skipped: STORY_SKIP } });
    tr.deps.log(`run-queue: retro and optimize for ${id} skipped (${STORY_SKIP}${verdict.kind === "run" ? `; the gate would have run it: ${verdict.why}` : ""})`);
    return { kind: "skipped" };
  }
  if (verdict.kind === "skip") {
    tr.apply({ kind: "spend-recorded", id, spent: { step: "retro", points: 0, usd: 0, skipped: verdict.reason } });
    tr.deps.log(`run-queue: retro and optimize for ${id} skipped (${verdict.log})`);
    return { kind: "skipped" };
  }
  tr.deps.log(`run-queue: retro for ${id} runs (${verdict.why})`);
  const inefficient = reports.map((r) => `${r.file}: ${reportInefficient(r.text)}`);
  const s = tr.settings;
  await tr.checkStop(id, "the retro");
  tr.deps.step(id, "retro");
  tr.begin(id, cwd, "retro");
  const pack = await retroPack(tr, id, cwd);
  const prompt = retroPrompt(id, tr.get(id).life.sessions ?? [], inefficient, spentLine(tr, id), pack, s.fableOverride);
  const run = await tr.deps.agent({ role: "retro", id, model: s.checker.model, effort: s.checker.effort, cwd, prompt });
  tr.deps.log(`run-queue: retro for ${id} exit ${run.exit}, log ${run.log}`);
  // One write, the retro's entry with its exit, which tells a later pass (a resume, the landing) whether to optimize.
  const { entry } = tr.spend(id, false);
  if (entry) tr.apply({ kind: "spend-recorded", id, spent: { ...entry, exit: run.exit } });
  tr.deps.log(`run-queue: ${spentLine(tr, id)}`);
  return { kind: "ran", exit: run.exit };
}

/** The `skipped` reason, and the log's, of a story whose file carries `"skipRetro": true`. */
const STORY_SKIP = "skipRetro on the story";

/** The commands whose output, one after the other, makes the retro pack. */
const PACK_COMMANDS = (id: string): string[][] => [
  ["npm", "run", "-s", "token-report", "--", "--story", id, "--retro"],
  ["npm", "run", "-s", "optimization-ledger", "--", "--triage", id],
];

/**
 * The retro pack (`queues.md#the-retro-pack`): runs `token-report --story <id> --retro` and `optimization-ledger
 * --triage <id>` in the run worktree `cwd` and writes their stdout, one after the other, to
 * `tmp/state/full-runs/<id>-retro-pack.md` there. Returns that path, relative to `cwd`, for the retro's prompt; on a
 * command that fails, logs it and returns null, and the retro measures on its own from the session list.
 */
async function retroPack(tr: QueueRun, id: string, cwd: string): Promise<string | null> {
  const outputs: string[] = [];
  for (const [command, ...args] of PACK_COMMANDS(id)) {
    const r = await tr.deps.capture(cwd, command!, args);
    if (r.code === 0) {
      outputs.push(r.stdout);
      continue;
    }
    const why = r.stderr.split("\n").find((l) => l.trim() !== "")?.trim() ?? (r.code === null ? "it did not start" : `exit ${r.code}`);
    tr.deps.log(`run-queue: retro pack for ${id} failed (${[command, ...args].join(" ")}: ${why}); the retro measures on its own`);
    return null;
  }
  outputs.push(areaPackSection(tr, id, cwd));
  const rel = tmpRel("state", "full-runs", `${id}-retro-pack.md`);
  mkdirSync(dirname(join(cwd, rel)), { recursive: true });
  writeFileSync(join(cwd, rel), outputs.join(""));
  return rel;
}

/**
 * What `retro` did: ran here with its exit, was recorded earlier with the exit its entry holds, or was skipped by
 * the retro gate, here or in an earlier pass (a `retro` entry with `skipped`); a skip skips the optimize too.
 */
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
 * After a retro that exited 0 (`retroSucceeded`), applies its tips in the run worktree (`npm run optimize -- --model <model> --in-place <id>`), waited for:
 * the applier's commits sit on the run's branch and the merge lands them. A failure is logged and does not stop the runner.
 * Skipped, and logged, while another slot is busy, and skipped while the settings file's `skipRetro` is set, even
 * after a retro that ran before it was set.
 */
async function optimize(tr: QueueRun, id: string, cwd: string, retro: RetroRun): Promise<void> {
  if (past(tr, id, "optimize") || !retroSucceeded(retro) || tr.refreshLimits().skipRetro) return;
  // While another slot is busy no optimize runs here: the next optimize, after a later merge, takes the idea up.
  const others = tr.otherSlots(id).map((s) => s.id);
  if (others.length) {
    tr.deps.log(`run-queue: ${id} optimize skipped: ${others.join(", ")} ${others.length > 1 ? "are" : "is"} under way; the retro's idea waits for the next optimize`);
    return;
  }
  const { root } = tr.deps;
  const logFile = optimizeLogPath(id, root);
  const log = relative(root, logFile);
  beginEnd(tr, id, "optimize");
  tr.deps.step(id, "optimize");
  tr.begin(id, cwd, "optimize");
  tr.deps.log(`run-queue: optimize for ${id} started in ${relative(root, cwd)}, log ${log}`);
  const model = resolveModel("opus", tr.settings);
  const exit = await tr.deps.runLogged(cwd, logFile, "npm", ["run", "-s", "optimize", "--", "--model", model, "--in-place", id]);
  tr.deps.log(exit === null ? `run-queue: optimize for ${id} did not start` : `run-queue: optimize for ${id} exit ${exit}, log ${log}`);
  tr.spend(id);
  tr.deps.log(`run-queue: ${spentLine(tr, id)}`);
}
