/**
 * The runner's side of the user's controls on a story under way (stops.md#cutting-a-story), besides the plain cut:
 * the pause, which holds a story at its next step boundary and frees its slot, and with `now` ends the step under way
 * first, its work kept; a lowering of `parallel` with `now`, which does the same for the slots it owes, with no mark;
 * the cut `--now`, which ends the phase under way at once and lands the branch at the landable cut its handoff names;
 * and the abort, which ends the phase under way and lands nothing (`finishAbort`). `scripts/lib/run-queue-phases.ts`
 * and `scripts/run-queue.ts` call them, with the `QueueRun` passed as `tr`.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { assertNever } from "../../src/assert.ts";
import type { QueueRun } from "../run-queue.ts";
import { finishAbort } from "../backlog.ts";
import type { Pause } from "./backlog-record.ts";
import { loadFiles, type StoryFile, storyFileText } from "./backlog-files.ts";
import { mainCheckout, type RunCheckout } from "./checkouts.ts";
import { h2Sections, landableCut } from "./handoff-check.ts";
import { commitFiles } from "./main-commit.ts";
import { DONE_STORIES_DIR, IDEAS_DIR, type PhaseName, PLANS_ACTIVE_DIR, runBranch, STORIES_DIR, storyId } from "./plan-paths.ts";
import { type BranchChange, commitChanges } from "./run-queue-branch-files.ts";
import { narrow } from "./run-queue-life.ts";
import { SlotEnd } from "./run-queue-modes.ts";
import { phaseGate, runRetro } from "./run-queue-phases.ts";
import { acceptSplit } from "./run-queue-split.ts";
import { type RunnerSettings, standingOf, type Transport } from "./run-queue-settings.ts";
import { type AbortMark, readAbort } from "./story-abort.ts";
import { type CutMark, type CutRest, readCut, readPause, writeCut } from "./story-cut.ts";
import { giveUpSlot, spend, stop } from "./run-queue-taken-up.ts";
import { MAIN_BRANCH } from "./this-project.ts";

/** How often the runner reads a story's marks while a watched step runs (`watched`), for a mark that ends it at once (`StopNow`). */
export const STOP_POLL_MS = 15_000;

/** Where an idea a cut `--now` cuts its rest back to goes: the folder of ideas an AI process wrote (`ideas.md#folder-and-links`). */
export const REST_IDEAS_DIR = `${IDEAS_DIR}/agent-created`;

/**
 * A mark that ends a story's step under way at once: its abort, a cut with `now`, a pause with `now`, or the slot a
 * lowering of `parallel` with `now` owes (`owed`, the story in `QueueRun.owedNow`).
 */
export type StopNow = { kind: "abort"; mark: AbortMark } | { kind: "cut"; mark: CutMark } | { kind: "pause"; mark: Pause } | { kind: "owed" };

/**
 * Whether `stop` keeps the story's work and holds it off its slot, so the step it ended goes on later (a phase as its
 * rest, any other step from its start): a pause now or an owed slot. An abort or a cut now throws the work away.
 */
export function holdsWork(stop: StopNow | null): boolean {
  return stop?.kind === "pause" || stop?.kind === "owed";
}

/**
 * Story `id`'s mark that ends its step under way at once (`StopNow`), read from its record, in that order; null when it
 * has none. The settings are read first, so a lowering of `parallel` with `now` is acted on within a poll of any
 * watch (`QueueRun.refreshLimits`, `endOwedNow`).
 */
export function stopNowOf(tr: QueueRun, id: string): StopNow | null {
  const abort = readAbort(tr.deps.root, id);
  if (abort !== null) return { kind: "abort", mark: abort };
  const cut = readCut(tr.deps.root, id);
  if (cut?.now) return { kind: "cut", mark: cut };
  const pause = readPause(tr.deps.root, id);
  if (pause?.now) return { kind: "pause", mark: pause };
  tr.refreshLimits();
  return tr.owedNow.has(id) ? { kind: "owed" } : null;
}

/** The log's words for `mark`, after the story's id: `is paused now, by user at …`. */
function stopWords(mark: StopNow): string {
  switch (mark.kind) {
    case "abort":
      return `is aborted (${mark.mark.reason}), by ${mark.mark.by}`;
    case "cut":
      return `is cut now (${mark.mark.reason}), by ${mark.mark.by}`;
    case "pause":
      return `is paused now, by ${mark.mark.by} at ${mark.mark.at}`;
    case "owed":
      return "gives up its slot now, for parallel lowered with now";
    default:
      return assertNever(mark, "stop-now kind");
  }
}

/** What a watched step settled to (`value`), and the mark that ended it at once (`ended`); null when it ended by itself. */
export type Watched<T> = { value: T; ended: StopNow | null };

/**
 * How a step is watched: the transport its agents run under, which `deps.endPhase` ends; `what` the log names (`its
 * gate`); and `ends`, which marks end it, every one when not given (a phase's owner, its fix and its gate).
 */
export type WatchedStep = { transport: Transport; what: string; ends?: (mark: StopNow) => boolean };

/**
 * Runs `run`, a step of story `id`, reading the story's marks every `STOP_POLL_MS` while it runs: once it has one that
 * ends the step (`stopNowOf`, `step.ends`), the step is ended at once (`deps.endPhase`, by `step.transport`), the other
 * slots' stories running on, and `run` settles as the ended step does. `run` is given `ended`, true from then on, so a
 * step of several processes (the gate's verify and test, the optimize's relaunch) starts no next one. The reads end
 * with `run`; the mark that ended it comes back with its value.
 */
export async function watched<T>(tr: QueueRun, id: string, step: WatchedStep, run: (ended: () => boolean) => Promise<T>): Promise<Watched<T>> {
  let live = true;
  const state: { ended: StopNow | null } = { ended: null };
  const watch = async (): Promise<void> => {
    while (live) {
      await tr.deps.stopPoll();
      if (!live) return;
      let mark: StopNow | null;
      try {
        mark = stopNowOf(tr, id);
      } catch (e) { // fallback: user input that is reported: a mark that does not read stops the story at the next boundary, which reads it again
        tr.deps.log(`run-queue: ${id}: its marks did not read while ${step.what} runs (${(e as Error).message})`);
        continue;
      }
      if (mark === null || !(step.ends?.(mark) ?? true)) continue;
      state.ended = mark;
      tr.deps.log(`run-queue: ${id} ${stopWords(mark)}: ${step.what} ends at once`);
      const end = await tr.deps.endPhase(id, step.transport);
      tr.deps.log(`run-queue: ${id}: ${end.line}${end.ended ? "" : `; the runner waits for ${step.what} to end by itself`}`);
      return;
    }
  };
  // fallback: best-effort cleanup: a watch that fails leaves the step to end by itself, and the next boundary reads the mark
  const watching = watch().catch((e: unknown) => tr.deps.log(`run-queue: ${id}: the watch on its marks failed: ${(e as Error).message}`));
  try {
    const value = await run(() => state.ended !== null);
    return { value, ended: state.ended };
  } finally {
    live = false;
    void watching;
  }
}

/**
 * Holds story `id` at the step boundary `at` when it is paused (`backlog pause`, with `now` or not): its slot is given
 * up with no stop recorded, and the pick passes it over until the pause is taken off (`pickStory`). Returns when it is
 * not paused.
 */
export async function pauseHold(tr: QueueRun, id: string, at: string): Promise<void> {
  const pause = readPause(tr.deps.root, id);
  if (pause === null) return;
  return giveUpSlot(tr, id, "held-back", `run-queue: ${id} is paused${pause.now ? " now" : ""}, by ${pause.by} at ${pause.at}: it holds at ${at}, its slot freed, with no stop recorded; \`npm run backlog -- unpause ${id}\` takes it up again`);
}

/**
 * Gives up story `id`'s slot at the step boundary `at` when a lowering of `parallel` with `now` owes it
 * (`QueueRun.owedNow`): no mark and no stop is recorded, and the runner carries it on before any new story once a slot
 * frees, as at a plain lowering (`yieldOverParallel`). Returns when it is not owed.
 */
export async function owedHold(tr: QueueRun, id: string, at: string): Promise<void> {
  if (!tr.owedNow.delete(id)) return;
  return giveUpSlot(tr, id, "slot-given-up", `run-queue: ${id} gives up its slot at ${at}: parallel ${tr.settings.parallel} was lowered with now; it goes on before any new story once a slot frees`);
}

/** Both holds at the step boundary `at` of story `id`'s phase: its pause (`pauseHold`), then an owed slot (`owedHold`). */
export async function phaseHolds(tr: QueueRun, id: string, at: string): Promise<void> {
  await pauseHold(tr, id, at);
  await owedHold(tr, id, at);
}

/**
 * Before story `id`'s end step `at` (the audit, the retro, the optimize, the rebase): a pause with `now` or an owed slot
 * holds it there, its slot freed, so the step runs from its start when the story goes on; a plain pause does not, since
 * a story's end once begun runs on to its merge.
 */
export async function endStepHold(tr: QueueRun, id: string, at: string): Promise<void> {
  if (readPause(tr.deps.root, id)?.now) await pauseHold(tr, id, at);
  await owedHold(tr, id, at);
}

/**
 * Story `id`'s end step `what` (the audit, the retro, the optimize) ended at once by `mark`, a pause now or an owed slot
 * (`watched` with `holdsWork`): the step's spend is recorded, and the story gives up its slot with no stop, its journal
 * still naming the step, so the step runs again from its start when the story goes on.
 */
export async function endStepEnded(tr: QueueRun, id: string, what: string, mark: StopNow): Promise<never> {
  if (mark.kind === "owed") tr.owedNow.delete(id);
  const why = mark.kind === "owed" ? `parallel ${tr.settings.parallel} was lowered with now` : "it is paused now";
  return giveUpSlot(tr, id, mark.kind === "owed" ? "slot-given-up" : "held-back", `run-queue: ${id} gives up its slot with ${what} ended partway: ${why}; ${what} runs again from its start when it goes on, with no stop recorded`);
}

/**
 * A lowering of `parallel` with `now` read in the settings `read` (`parallelNow`, `run-queue --parallel N --now`):
 * the slots it still owes are taken as stories owed now (`QueueRun.takeOwedNow`, those whose current step began
 * latest), each one's step ended by its watch within a poll (`stopNowOf`), and one in a step that runs on (the take-up, a
 * rebase, the run merger, the merge) giving its slot up once that step ends (`owedHold`). Then the key is cleared as
 * the runner, and the settings after it are the run's (`current`), so the next read of the same settings acts on
 * nothing; a clear the store refuses leaves `read` with `parallelNow` off as the run's. Returns them.
 */
export function endOwedNow(tr: QueueRun, read: RunnerSettings): RunnerSettings {
  const owed = tr.mode.idles ? tr.takeOwedNow() : [];
  const { parallel } = standingOf(read);
  const one = owed.length === 1;
  tr.deps.log(owed.length ? `run-queue: parallel ${parallel}, lowered with now: ${owed.join(", ")} ${one ? "ends its step" : "end their steps"} at once and give${one ? "s" : ""} up ${one ? "its slot" : "their slots"}, a phase going on as its rest` : `run-queue: parallel ${parallel}, lowered with now: no slot is owed, so no step ends`);
  const sent = tr.deps.setSettings({ kind: "settings-parallel", now: false });
  if (sent.ok) tr.readKey = JSON.stringify(sent.settings);
  else tr.deps.log(`run-queue: parallelNow was not cleared in the store (${sent.refusal}); this run acts on it once`);
  tr.current = sent.ok ? sent.settings : { ...read, parallelNow: false };
  return tr.current;
}

/**
 * The marks of story `id` at `finishing`, before its end steps (`RunMode.finishEnd`): an abort is carried out
 * (`carryOutAbort`), and a pause holds the story while no end step has begun (`pauseHold`); a merge once begun runs on.
 * A pause now or an owed slot holds it before each end step too, which each step reads itself (`endStepHold`).
 */
export async function finishMarks(tr: QueueRun, id: string): Promise<void> {
  const abort = readAbort(tr.deps.root, id);
  if (abort !== null) return carryOutAbort(tr, id, abort);
  if (narrow(tr.get(id), "finishing").life.end === undefined) await pauseHold(tr, id, "its end steps");
}

/** How the reason of a stop begins that an abort of story `id` which failed recorded. */
export const abortFailed = (id: string): string => `the abort of ${id} failed: `;

/**
 * Carries out story `id`'s abort `mark` once no phase of it runs: with `retro`, its retro first (`abortRetro`); then
 * `finishAbort` in the main checkout's lock, which tags and removes the run and leaves the story as the mark says.
 * Ends the slot with no stop recorded; an abort that fails stops the story with why.
 */
export async function carryOutAbort(tr: QueueRun, id: string, mark: AbortMark): Promise<never> {
  const cwd = tr.deps.worktree(id);
  tr.deps.log(`run-queue: ${id} is aborted (${mark.reason}), by ${mark.by}: nothing lands${mark.retro ? ", and its retro runs first" : ""}`);
  if (mark.retro && existsSync(cwd)) await abortRetro(tr, id, cwd);
  if (tr.open.has(id)) spend(tr, id);
  tr.flush(id);
  let lines: string[];
  try {
    lines = await tr.onMain(() => finishAbort(tr.deps.root, id, tr.deps.git, () => tr.deps.now(), mark));
  } catch (e) { // fallback: a git or store refusal that is reported: the story stops with what is done and what finishes it
    return stop(tr, id, `${abortFailed(id)}${(e as Error).message}`, "story");
  }
  for (const line of lines) tr.deps.log(`run-queue: ${id}: ${line.trim()}`);
  throw new SlotEnd("yielded");
}

/**
 * The retro of an aborted story (`abort --retro`), in its run worktree `cwd` before the run goes: the retro agent runs
 * as at a merge (`runRetro`), and the files it committed under the ideas folder (its tips file) are committed on `main`
 * alone, since the run branch is deleted. A retro that fails or commits nothing logs it; the abort goes on.
 */
async function abortRetro(tr: QueueRun, id: string, cwd: RunCheckout): Promise<void> {
  const before = tr.deps.git(cwd, "rev-parse", "HEAD");
  const exit = await runRetro(tr, id, cwd, "the user aborted the story with --retro");
  const changed = before.ok ? tr.deps.git(cwd, "diff", "--name-only", before.out, "HEAD", "--", IDEAS_DIR) : before;
  const paths = changed.ok ? changed.out.split("\n").filter((p) => p !== "" && existsSync(join(cwd, p))) : [];
  if (!paths.length) {
    tr.deps.log(`run-queue: ${id}: the retro of its aborted run (exit ${exit}) committed no tips file`);
    return;
  }
  const writes = paths.map((path) => ({ path, text: readFileSync(join(cwd, path), "utf8") }));
  const r = await tr.onMain(() => commitFiles(tr.deps.git, mainCheckout(tr.deps.root), { writes, message: `${id}: the retro of its aborted run` }));
  tr.deps.log(r.ok ? `run-queue: ${id}: the retro's ${paths.join(", ")} committed on ${MAIN_BRANCH} (${r.commit.slice(0, 12)})` : `run-queue: ${id}: the retro's ${paths.join(", ")} could not be committed on ${MAIN_BRANCH}: ${r.reason}`);
}

/** The top-level bullets of a story's `## Definition of Done`, each with its continuation lines, in order (`D1`, `D2`, …). */
export function doneBullets(storyText: string): string[] {
  const out: string[] = [];
  for (const line of h2Sections(storyText).get("Definition of Done") ?? []) {
    if (/^[-*] \S/.test(line)) out.push(line);
    else if (out.length && /^\s+\S/.test(line)) out[out.length - 1] += `\n${line}`;
  }
  return out;
}

/** The items a handoff's `## Done items that hold` names whole: `D1` for `- D1: …`, and no `D1` for a part `D1a` alone. */
export function holdingIds(handoffText: string): Set<string> {
  const ids = new Set<string>();
  for (const line of h2Sections(handoffText).get("Done items that hold") ?? []) for (const m of line.matchAll(/\bD(\d+)\b/g)) ids.add(`D${m[1]}`);
  return ids;
}

/**
 * `text` with the body of its `## Definition of Done` replaced by `bullets`, and `line` added as a paragraph of its own
 * after the body's opening paragraph. Throws when the story has no such section.
 */
export function trimmedStory(text: string, bullets: readonly string[], line: string): string {
  const lines = text.split("\n");
  const at = lines.findIndex((l) => /^##\s+Definition of Done\s*$/.test(l));
  if (at < 0) throw new Error("the story has no `## Definition of Done` section");
  const next = lines.findIndex((l, i) => i > at && /^##\s/.test(l));
  const end = next < 0 ? lines.length : next;
  const done = [...lines.slice(0, at + 1), "", ...bullets, ...(next < 0 ? [] : [""]), ...lines.slice(end)];
  // The opening paragraph ends at the first blank line after the front matter's closing `---`.
  const front = done[0] === "---" ? done.indexOf("---", 1) : -1;
  const opening = done.findIndex((l, i) => i > front && l.trim() !== "");
  const blank = done.findIndex((l, i) => i > opening && l.trim() === "");
  done.splice(blank < 0 ? done.length : blank, 0, "", line);
  return done.join("\n");
}

/** A name for the rest of story `id` that `taken` does not hold: `<id>-rest`, then `<id>-rest-2`, and so on. */
function freeName(id: string, taken: (name: string) => boolean): string {
  for (let n = 1; ; n++) {
    const name = n === 1 ? `${id}-rest` : `${id}-rest-${n}`;
    if (!taken(name)) return name;
  }
}

/** The design text a cut's rest carries from the handoff: its `## Clusters left` and `## Facts`, each a section. */
function handoffDesign(handoff: string): string[] {
  const sections = h2Sections(handoff);
  return ["Clusters left", "Facts"].flatMap((title) => {
    const body = (sections.get(title) ?? []).join("\n").trim();
    return body ? [`## ${title}`, "", body, ""] : [];
  });
}

/** The commit on story `id`'s branch, newest first, whose subject names cluster `cluster` (`<id> C3:`, `<id> C2, C3:`); null when none does. */
export function clusterCommit(log: string, id: string, cluster: string): string | null {
  const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const subject = new RegExp(`^${escaped} (?:C\\d+, )*${cluster}(?:, C\\d+)*:`);
  for (const line of log.split("\n")) {
    const tab = line.indexOf("\t");
    if (tab > 0 && subject.test(line.slice(tab + 1))) return line.slice(0, tab);
  }
  return null;
}

/**
 * The cut `--now` of story `id` at phase `phase`, its phase under way ended (`watched`) or none running (decision 2 of
 * the story that built it): the run worktree's uncommitted work is thrown away, and the handoff's **Landable cut:**
 * cluster found. When a commit on the branch is named for it (`clusterCommit`), the branch is reset to that commit and
 * the runner writes the rest itself, in one commit: by the mark's `rest`, a new story split from this one (taken as a
 * split, `acceptSplit`), an idea in `REST_IDEAS_DIR`, or nothing; the story's Definition of Done trimmed to the items the
 * handoff's **Done items that hold** names; the handoff deleted. Then the gate (`phaseGate`), and the phase is recorded
 * finished, so the loop merges the story: `landed`. When no commit is named for the cluster, the mark loses `now` and
 * the phase runs as the cut's final phase, one short owner session (`owner`). A handoff with no landable cluster, a
 * refused commit, or a gate that fails stops the story with why; on a failed gate the mark loses `now` and names the
 * phase, so a resume runs the cut's owner session to fix it.
 */
export async function cutNow(tr: QueueRun, id: string, cwd: RunCheckout, phase: PhaseName, mark: CutMark): Promise<"landed" | "owner"> {
  const git = (...args: string[]) => tr.deps.git(cwd, ...args);
  const plain: CutMark = { reason: mark.reason, rest: mark.rest, by: mark.by, at: mark.at };
  const reset = git("reset", "--hard", "HEAD");
  const clean = reset.ok ? git("clean", "-fd") : reset;
  if (!clean.ok) return stop(tr, id, `the cut now of ${id} could not throw away the run worktree's uncommitted work: ${clean.out}`, "story");
  const handoffRel = `${PLANS_ACTIVE_DIR}/${id}.md`;
  const handoff = existsSync(join(cwd, handoffRel)) ? readFileSync(join(cwd, handoffRel), "utf8") : null;
  const line = handoff === null ? null : landableCut(handoff);
  const cluster = line === null ? null : (/^(C\d+)\b/.exec(line)?.[1] ?? null);
  const clear = `\`npm run backlog -- cut ${id} --clear\` and plain \`cut\` run its next phase as its final one, and \`abort\` lands nothing`;
  if (handoff === null || cluster === null) return stop(tr, id, `story ${id} was cut now (${mark.reason}), but its handoff ${handoff === null ? `\`${handoffRel}\` is missing` : line === null ? "has no **Landable cut:** line" : `names no landable cluster (\`${line}\`)`}, so nothing lands: ${clear}`, "story");
  const log = git("log", "--format=%H%x09%s", `${MAIN_BRANCH}..HEAD`);
  if (!log.ok) return stop(tr, id, `the cut now of ${id} could not read ${runBranch(id)}'s commits: ${log.out}`, "story");
  const commit = clusterCommit(log.out, id, cluster);
  if (commit === null) {
    writeCut(tr.deps.root, id, plain);
    tr.deps.log(`run-queue: ${id} is cut now (${mark.reason}), but no commit on ${runBranch(id)} is named for ${cluster}, its landable cut: phase ${phase} runs as the cut's final phase, one short owner session`);
    return "owner";
  }
  const moved = git("reset", "--hard", commit);
  if (!moved.ok) return stop(tr, id, `the cut now of ${id} could not reset ${runBranch(id)} to ${cluster}'s last commit ${commit.slice(0, 12)}: ${moved.out}`, "story");
  tr.deps.log(`run-queue: ${id} is cut now (${mark.reason}): ${runBranch(id)} reset to ${commit.slice(0, 12)}, ${cluster}'s last commit`);
  const written = writeRest(tr, id, cwd, { phase, mark, cluster, handoff });
  if (typeof written === "string") return stop(tr, id, written, "story");
  tr.moved(id, "gate-started");
  tr.deps.step(id, "gate");
  const issues = await phaseGate(tr, id, cwd);
  tr.deps.step(id, null);
  if (issues.length) {
    writeCut(tr.deps.root, id, { ...plain, phase });
    return stop(tr, id, `story ${id} was cut now at ${cluster}, but the branch fails the gate: ${issues.join("; ")}. Resume it to run phase ${phase} as the cut's final phase, whose owner fixes it`, "story");
  }
  tr.apply({ kind: "phase-skipped", id, finished: phase, next: null });
  tr.deps.log(`run-queue: ${id} phase ${phase} DONE, cut now by the user at ${cluster}: ${written.line}`);
  return "landed";
}

/** What `cutNow` needs to write the rest: the phase, the mark, the landable cluster and the handoff as it was. */
type RestInput = { phase: PhaseName; mark: CutMark; cluster: string; handoff: string };

/** What the rest became, by the mark's `rest`, as the parent story's added line and the log say it. */
const REST_LINES: Record<CutRest, (name: string, day: string) => string> = {
  story: (name, day) => `The rest moved to \`${name}\` when the user cut this story on ${day}.`,
  idea: (name, day) => `The rest was cut back to the idea \`${name}\` when the user cut this story on ${day}.`,
  drop: (_name, day) => `The rest was dropped when the user cut this story on ${day}.`,
};

/**
 * Writes the rest of story `id` after its branch was reset for a cut `--now`, in one commit on the run branch (see
 * `cutNow`), then takes a new story as the split (`acceptSplit`). Returns the log's words for the rest, or why it failed.
 */
function writeRest(tr: QueueRun, id: string, cwd: RunCheckout, input: RestInput): { line: string } | string {
  const { phase, mark, cluster, handoff } = input;
  const day = tr.deps.now().toISOString().slice(0, 10);
  const files = loadFiles(cwd, tr.deps.now());
  const parent = files.stories.find((s) => s.id === id);
  const storyRel = `${STORIES_DIR}/${id}.md`;
  if (parent === undefined) return `the cut now of ${id} found no story file \`${storyRel}\` at ${cluster}'s last commit`;
  const text = readFileSync(join(cwd, storyRel), "utf8");
  const holding = holdingIds(handoff);
  const bullets = doneBullets(text);
  const kept = bullets.filter((_b, i) => holding.has(`D${i + 1}`));
  const left = bullets.filter((_b, i) => !holding.has(`D${i + 1}`));
  const taken = (name: string): boolean => files.stories.some((s) => s.id === name) || existsSync(join(cwd, STORIES_DIR, `${name}.md`)) || existsSync(join(cwd, DONE_STORIES_DIR, `${name}.md`)) || existsSync(join(cwd, REST_IDEAS_DIR, `${name}.md`));
  const rest = left.length ? mark.rest : "drop";
  const name = freeName(id, taken);
  const opening = `Split from \`${id}\` when the user cut it on ${day} (${mark.reason}): its branch landed at ${cluster}, and this story takes the rest.`;
  const design = handoffDesign(handoff);
  const changes: BranchChange[] = [];
  if (rest === "story") {
    const { capSplit: _c, kind: _k, standing: _s, scope: _sc, audit: _a, opportunity: _o, supersedes: _su, ...front } = parent;
    const body = [opening, "", `**Design authority:** \`${id}.md\`, and the design text below, from its handoff.`, "", "## Definition of Done", "", ...left, "", ...design].join("\n");
    const story: StoryFile = { ...front, id: storyId(name), body: `${body.trimEnd()}\n`, after: [], related: [], from: id, size: null, defer_until: null };
    changes.push({ kind: "write", path: `${STORIES_DIR}/${name}.md`, content: storyFileText(story) });
  } else if (rest === "idea") {
    const title = `${id.replace(/[-_]+/g, " ").replace(/^./, (c) => c.toUpperCase())}, the rest`;
    const idea = [`# ${title}`, "", `**Status:** IDEA (${day}). Cut back from the rest of story \`${id}\`, cut by the user: ${mark.reason}.`, "", "## Problem", "", `What story \`${id}\` left unbuilt when the user cut it at ${cluster}:`, "", ...left, "", "## Sketch", "", ...(design.length ? design.map((l) => l.replace(/^## /, "### ")) : ["None recorded.", ""]), "## Open questions", "", "None recorded.", ""].join("\n");
    changes.push({ kind: "write", path: `${REST_IDEAS_DIR}/${name}.md`, content: idea });
  }
  const restLine = REST_LINES[rest](rest === "idea" ? `${name}.md` : name, day);
  changes.push({ kind: "write", path: storyRel, content: left.length ? trimmedStory(text, kept, restLine) : text });
  if (existsSync(join(cwd, PLANS_ACTIVE_DIR, `${id}.md`))) changes.push({ kind: "delete", path: `${PLANS_ACTIVE_DIR}/${id}.md` });
  const words = left.length ? (rest === "story" ? `${name} takes the rest` : rest === "idea" ? `the rest is cut back to ${REST_IDEAS_DIR}/${name}.md` : "the rest is dropped") : "every Done item holds, so there is no rest";
  const failed = commitChanges((at, ...args) => tr.deps.git(at, ...args), cwd, changes, `${id}: cut now by the user at ${cluster} (${mark.reason}): ${words}, its handoff deleted`);
  if (failed !== null) return `committing the cut now of ${id} on ${runBranch(id)} failed: ${failed}`;
  if (rest === "story") {
    const refused = acceptSplit(tr, id, cwd, { phase, outcome: "DONE", final: true, split: name, cut: mark });
    if (refused !== null) return refused;
  }
  return { line: words };
}
