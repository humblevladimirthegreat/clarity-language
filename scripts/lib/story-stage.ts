// A story's stage: the one word every view shows for where a story is (`taking up`, `P2 of ~3`, `retro`, `stopped at P2`), its
// badge tone, and a hover title that names the story file's status. The runner UI page bundles this module for the
// browser, and the `--status` lines call it, so it imports no Node API and no value: only the type of a `spent` step.

import type { StoredStep } from "./backlog-schemas.ts";

/** The steps after a story's last phase, in the order they run: a refill's audit, the retro, the optimize, the merge. */
export const END_STEPS = ["audit", "retro", "optimize", "merge"] as const;

/** One of the end steps (`END_STEPS`). */
export type EndStep = (typeof END_STEPS)[number];

/**
 * The runner's steps inside a running phase, each its own stage: the rebase onto `main` before the phase, the gate
 * (the handoff check, then the full `npm test` and verify) once its owner has returned, and the one fix session after a
 * handoff or a gate that fails. The phase owner's own session has no step.
 */
export const PHASE_STEPS = ["rebase", "gate", "fix"] as const;

/** One of the in-phase steps (`PHASE_STEPS`). */
export type PhaseStep = (typeof PHASE_STEPS)[number];

/** Every step the runner lock records for a story: the in-phase steps and the end steps. */
export const RUN_STEPS = [...PHASE_STEPS, ...END_STEPS] as const;

/** One of the steps the runner lock records (`RUN_STEPS`). */
export type RunStep = (typeof RUN_STEPS)[number];

/** Whether `step` is an end step. */
function isEndStep(step: RunStep): step is EndStep {
  return (END_STEPS as readonly string[]).includes(step);
}

/** The stage word of each end step: `auditing`, `retro`, `optimizing`, `merging`. */
export const END_STEP_WORDS: Record<EndStep, string> = { audit: "auditing", retro: "retro", optimize: "optimizing", merge: "merging" };

/**
 * The end step a `finishing` story goes on at: the first of a refill's audit, the retro and the optimize (both
 * skipped under `skipRetro`) that `spent` does not record, else the merge. `spent` is the story state's record of the
 * end steps done; a `retro` entry with `skipped` (the retro gate skipped it) counts as the retro and the optimize done.
 */
export function nextEndStep(refill: boolean, spent: readonly { step: StoredStep; skipped?: string | undefined }[], skipRetro: boolean): EndStep {
  const done = new Set<string>(spent.flatMap((e) => (e.step === "retro" && e.skipped !== undefined ? ["retro", "optimize"] : [e.step])));
  const steps: EndStep[] = [...(refill ? (["audit"] as const) : []), ...(skipRetro ? [] : (["retro", "optimize"] as const))];
  return steps.find((s) => !done.has(s)) ?? "merge";
}

/**
 * What `storyStage` reads of a story. `status` is the story file's (for a cloud story, its branch's), null when the
 * file is unreadable or, for a cloud story, not read yet. `step` is the step: the runner lock's for a slot (an
 * in-phase step or an end step), `nextEndStep`'s for an idle story, the record's `seen.step` for a cloud story. `phase` is the phase under way and
 * `rest` whether it rests; `stop` the story's stop, when a step failed; `park` the story's park, when it waits on the user's decisions;
 * `held` the story it waits for and the paths they share. `idle` says
 * the story is under way with no slot, `running` whether a local runner runs, and `cloud` that the story runs in the
 * cloud. `size`, when known, is the story's forecast in phases, and `cap` the phase cap, the last phase the runner
 * starts before it parks the story.
 */
export type StageInput = {
  status: string | null;
  step: RunStep | null;
  phase: string | null;
  size?: number | null | undefined;
  cap?: number | null | undefined;
  rest: boolean;
  stop: { reason: string } | null;
  park?: { decisions: readonly unknown[] } | null | undefined;
  held: { by: string; paths: readonly string[] } | null;
  idle: boolean;
  running: boolean;
  cloud: boolean;
};

/** A story's stage: its word, its badge tone (none for a story at rest in the backlog), and its hover title. */
export type Stage = { word: string; tone: "ok" | "warn" | null; title: string };

/**
 * A story's stage, by the first that holds: an unreadable local file gives `unreadable`; a park gives `parked at X`,
 * a stop `stopped at X`, and a park with a stop besides `parked and stopped
 * at X`, X being the bare word its status gives (`P2`, `retro`, `taking up`); a held story gives `held`; an idle one
 * `goes on at <step, else phase, else P1>`, plus ` on the next launch` while no runner runs. Each of these
 * is amber (`warn`). Else the status gives it (`statusWord`). The title is `status: <status>`, followed for a held
 * story by `; held for <by>: <paths>`.
 */
export function storyStage(input: StageInput): Stage {
  const title = `status: ${input.status ?? (input.cloud ? "not read yet" : "unreadable")}${input.held ? `; held for ${input.held.by}: ${input.held.paths.join(", ")}` : ""}`;
  if (input.status === null && !input.cloud) return { word: "unreadable", tone: "warn", title };
  const parked = Boolean(input.park);
  const stopped = input.stop !== null;
  if (parked || stopped) {
    const what = parked && stopped ? "parked and stopped" : parked ? "parked" : "stopped";
    return { word: `${what} at ${statusWord(input, false).word}`, tone: "warn", title };
  }
  if (input.held) return { word: "held", tone: "warn", title };
  if (input.idle) {
    const at = input.step !== null && isEndStep(input.step) ? input.step : phaseWord(input.phase ?? "1");
    return { word: `goes on at ${at}${input.running ? "" : " on the next launch"}`, tone: "warn", title };
  }
  return { ...statusWord(input, true), title };
}

/** A phase as the stage word writes it: one stored as a bare number (`2`) as `P2`, any other as stored. */
function phaseWord(phase: string): string {
  return /^\d+$/.test(phase) ? `P${phase}` : phase;
}

/** A phase's number, from `2` or `P2`; null for any other name. */
function phaseNumber(phase: string): number | null {
  const m = /^P?(\d+)$/.exec(phase);
  return m ? Number(m[1]) : null;
}

/**
 * A running phase's word and tone, by the first that holds: at or past the phase cap `P6, cap 6` (amber, as the next
 * phase parks the story); phase 1, whose owner maps the story into its first handoff, `P1 mapping`; past the story's
 * size `P4, sized 3` (amber); within it `P2 of ~3`; with no size `P2`. ` (rest)` follows when `rest`.
 */
function phaseStage(input: StageInput, phase: string, rest: boolean): Omit<Stage, "title"> {
  const word = phaseWord(phase);
  const n = phaseNumber(phase);
  const tail = rest ? " (rest)" : "";
  const { size, cap } = input;
  if (n !== null && cap != null && n >= cap) return { word: `${word}, cap ${cap}${tail}`, tone: "warn" };
  if (n === 1) return { word: `${word} mapping${tail}`, tone: "ok" };
  if (n !== null && size != null && n > size) return { word: `${word}, sized ${size}${tail}`, tone: "warn" };
  if (n !== null && size != null) return { word: `${word} of ~${size}${tail}`, tone: "ok" };
  return { word: `${word}${tail}`, tone: "ok" };
}

/**
 * The word and tone a story's status gives: `todo` and `planned` (the runner taking the story up before its first
 * phase) `taking up`; a cloud story not read yet `starting`; `running` its phase (when `full`, by its in-phase step
 * `rebasing`, `P2 gate` or `P2 fix` (amber), else `phaseStage`; when not, the bare `P2`; `taking up` with no phase);
 * `finishing` its end step's word (the merge's when none); any other status itself.
 */
function statusWord(input: StageInput, full: boolean): Omit<Stage, "title"> {
  switch (input.status) {
    case null:
      return { word: input.cloud ? "starting" : "unreadable", tone: null };
    case "todo":
    case "planned":
      return { word: "taking up", tone: "ok" };
    case "running":
      if (input.phase === null) return { word: "taking up", tone: "ok" };
      if (!full) return { word: phaseWord(input.phase), tone: "ok" };
      if (input.step === "rebase") return { word: "rebasing", tone: "ok" };
      if (input.step === "gate") return { word: `${phaseWord(input.phase)} gate`, tone: "ok" };
      if (input.step === "fix") return { word: `${phaseWord(input.phase)} fix`, tone: "warn" };
      return phaseStage(input, input.phase, input.rest);
    case "finishing":
      return { word: END_STEP_WORDS[input.step !== null && isEndStep(input.step) ? input.step : "merge"], tone: "ok" };
    default:
      return { word: input.status, tone: null };
  }
}
