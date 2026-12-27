// A story's stage: the one word every view shows for where a story is (`taking up`, `P2 of ~3`, `retro`, `stopped at P2`), its
// badge tone, and a hover title that names the story file's status. The runner UI page bundles this module for the
// browser, and the `--status` lines call it, so it imports nothing at all: no Node API, not even as a type. It also
// holds the steps a story's `spent` names, which `backlog-schemas.ts` checks, so that this module can type them.

/** A phase name's text as a record holds it, `2` or `2a`, as a pattern (`phaseNameSchema` reads it too). */
export const PHASE_TEXT = "\\d+[a-z]?";

/** The steps of a story's `spent` that name no phase: the rebase of the merge, the rebase after a hold, the audit, the retro, the optimize. */
export const FIXED_STEPS = ["rebase", "rebase after the hold", "audit", "retro", "optimize"] as const;

/** A phase name's text inside a step, `2` or `2a`: the type's view of a `PhaseName`, so a step can be written as a literal. */
type PhaseText = `${number}` | `${number}${"a" | "b" | "c" | "d" | "e" | "f" | "g" | "h" | "i" | "j" | "k" | "l" | "m" | "n" | "o" | "p" | "q" | "r" | "s" | "t" | "u" | "v" | "w" | "x" | "y" | "z"}`;

/**
 * Every step the runner writes to a story's `spent`: a fixed step (`FIXED_STEPS`), a phase, its one handoff fix, and the
 * rebase before a phase or before the rest of a parked phase. Made from a `PhaseName` by `phaseStep` and `rebaseStep`;
 * `spentStepSchema` checks the phase's text exactly, where the type takes any number.
 */
export type SpentStep =
  | (typeof FIXED_STEPS)[number]
  | `phase ${PhaseText}`
  | `phase ${PhaseText} fix`
  | `rebase before phase ${PhaseText}`
  | `rebase before phase ${PhaseText}, the user's decisions`;

/** The steps an older runner's planner wrote, which no writer writes now: read on an older entry, refused on a new one. */
export const OLD_STEPS = ["planning", "plan check", "trim"] as const;
export type OldStep = (typeof OLD_STEPS)[number];

/** A step a stored `spent` entry may name: one the runner writes, or an older planner's. */
export type StoredStep = SpentStep | OldStep;

const PHASE_STEP = new RegExp(`^(?:phase ${PHASE_TEXT}(?: fix)?|rebase before phase ${PHASE_TEXT}(?:, the user's decisions)?)$`);

/** Whether `step` is one the runner writes (`SpentStep`). */
export function isSpentStep(step: string): step is SpentStep {
  return (FIXED_STEPS as readonly string[]).includes(step) || PHASE_STEP.test(step);
}

/** The steps after a story's last phase, in the order they run: a refill's audit, the retro, the merge, the optimize (after the merge, the story done). */
export const END_STEPS = ["audit", "retro", "merge", "optimize"] as const;

/** One of the end steps (`END_STEPS`). */
export type EndStep = (typeof END_STEPS)[number];

/**
 * The runner's steps inside a running phase, each its own stage: the rebase onto `main` before the phase, the gate
 * (the handoff check, then the full `npm test` and verify) once its owner has returned, and the one fix session after a
 * handoff or a gate that fails. The phase owner's own session has no step.
 */
export const PHASE_STEPS = ["rebase", "gate", "fix"] as const;

/** Every step the runner lock records for a story: the in-phase steps and the end steps. */
export const RUN_STEPS = [...PHASE_STEPS, ...END_STEPS] as const;

/** One of the steps the runner lock records (`RUN_STEPS`). */
export type RunStep = (typeof RUN_STEPS)[number];

/** Whether `step` is an end step. */
function isEndStep(step: RunStep): step is EndStep {
  return (END_STEPS as readonly string[]).includes(step);
}

/** The stage word of each end step: `auditing`, `retro`, `optimizing`, `merging`. */
export const END_STEP_WORDS: Record<EndStep, string> = { audit: "auditing", retro: "retro", merge: "merging", optimize: "optimizing" };

/**
 * The end step a `finishing` story goes on at: the first of a refill's audit and the retro (skipped under
 * `skipRetro`) that `spent` does not record, else the merge. `spent` is the story state's record of the end steps
 * done; a `retro` entry with `skipped` (the retro gate skipped it) counts as the retro done. The optimize is never one:
 * it follows the merge, once the story is done.
 */
export function nextEndStep(refill: boolean, spent: readonly { step: StoredStep; skipped?: string | undefined }[], skipRetro: boolean): EndStep {
  const done = new Set<string>(spent.map((e) => e.step));
  const steps: EndStep[] = [...(refill ? (["audit"] as const) : []), ...(skipRetro ? [] : (["retro"] as const))];
  return steps.find((s) => !done.has(s)) ?? "merge";
}

/**
 * What `storyStage` reads of a story. `status` is the story file's (for a cloud story, its branch's), null when the
 * file is unreadable or, for a cloud story, not read yet. `step` is the step: the runner lock's for a slot (an
 * in-phase step or an end step), `nextEndStep`'s for an idle story, the record's `seen.step` for a cloud story. `phase` is the phase under way and
 * `rest` whether it rests; `stop` the story's stop, when a step failed; `park` the story's park, when it waits on the user's decisions
 * (its `lifted` set once every decision is answered);
 * `held` the story it waits for and the paths they share. `idle` says
 * the story is under way with no slot, `running` whether a local runner runs, and `cloud` that the story runs in the
 * cloud. `size`, when known, is the story's forecast in phases, and `cap` the phase cap, the last phase the runner
 * starts before it parks the story. `paused` says the user paused the story (`backlog pause`), which holds it at its
 * next step boundary, and `pauseNow` that the pause has `now` (`backlog pause --now`), which ends the step under way.
 * `endedNow` says the story's phase ended partway (it is at `cut-off` or `gate-owed`, `story-states.json`), as a
 * lowering with `now` ends it.
 */
export type StageInput = {
  status: string | null;
  step: RunStep | null;
  phase: string | null;
  size?: number | null | undefined;
  cap?: number | null | undefined;
  rest: boolean;
  stop: { reason: string } | null;
  park?: { decisions: readonly unknown[]; lifted?: string | undefined } | null | undefined;
  held: { by: string; paths: readonly string[] } | null;
  idle: boolean;
  running: boolean;
  cloud: boolean;
  paused?: boolean | undefined;
  pauseNow?: boolean | undefined;
  endedNow?: boolean | undefined;
};

/** What a slot's stage reads of its story: every `StageInput` field but where it runs, which `slotStage` sets. */
export type SlotStageFacts = Omit<StageInput, "idle" | "running" | "cloud">;

/**
 * The stage of a story in the local runner's care (in a slot, held off one, or `idle` with none), `running` saying
 * whether a runner runs: `storyStage` over its own facts, its pause's `now` and a phase ended partway among them
 * (`paused in P2 (now)`, `P2, pausing now`, `idle in P2 (now)`). The runner UI's cards and backlog and `--status` read it.
 */
export function slotStage(slot: SlotStageFacts, idle: boolean, running: boolean): Stage {
  const { status, step, phase, size, cap, rest, stop, park, held, paused, pauseNow, endedNow } = slot;
  return storyStage({ status, step, phase, size, cap, rest, stop, park, held, idle, running, cloud: false, paused, pauseNow, endedNow });
}

/**
 * A stage's tone, the colour its badge and card edge take: `ok` green (going), `warn` orange (going, but look), `bad`
 * red (stopped), `park` pink (awaiting the user's decisions), `queued` violet (awaiting a slot or a launch, with nothing
 * for the user to do), `next` yellow (the runner's next pick); none for a story at rest in the backlog.
 */
export type StageTone = "ok" | "warn" | "bad" | "park" | "queued" | "next";

/** A story's stage: its word, its badge tone (`StageTone`, null for none), and its hover title. */
export type Stage = { word: string; tone: StageTone | null; title: string };

/**
 * A story's stage, by the first that holds: an unreadable local file gives `unreadable`; a park gives `awaiting
 * decisions at X` (pink), a stop `stopped at X`, and a park with a stop besides `stopped, awaiting decisions at X`, X
 * being the bare word its status gives (`P2`, `retro`, `taking up`). A lifted park (its `lifted` set, every decision
 * answered, which `blockers` no longer counts) gives `park lifted at X` (yellow, the runner's next pick) until the
 * take-up clears it, and beside a stop gives way to it (`stopped at X`). A held story gives `held`; an idle one, set
 * down off its slot (a lowered `parallel`, a reload), `awaiting slot at <step, else phase, else P1>` while a runner
 * runs and `awaiting launch at …` while none does (violet), or `idle in <the same> (now)` when its `running` phase
 * ended partway (`endedNow`, as a lowering with `now` ends it). A paused story gives `paused at <the same>` when
 * idle and `<its status word>, pausing` while its slot still runs it, up to the next step boundary (both orange); a
 * pause with `now` (`pauseNow`) gives `paused in <the same> (now)` and `<its status word>, pausing now`. A stopped
 * one is red (`bad`), a held one orange (`warn`).
 * Else the status gives it (`statusWord`). The title is `status: <status>`, followed for a held story by `; held for
 * <by>: <paths>`.
 */
export function storyStage(input: StageInput): Stage {
  const title = `status: ${input.status ?? (input.cloud ? "not read yet" : "unreadable")}${input.held ? `; held for ${input.held.by}: ${input.held.paths.join(", ")}` : ""}`;
  if (input.status === null && !input.cloud) return { word: "unreadable", tone: "warn", title };
  // A park with `lifted` set has every decision answered: `blockers` no longer counts it, and the take-up's
  // `park-cleared` removes it.
  const lifted = Boolean(input.park) && input.park!.lifted !== undefined;
  const parked = Boolean(input.park) && !lifted;
  const stopped = input.stop !== null;
  if (lifted && !stopped) return { word: `park lifted at ${statusWord(input, false).word}`, tone: "next", title };
  if (parked || stopped) {
    const what = parked && stopped ? "stopped, awaiting decisions" : parked ? "awaiting decisions" : "stopped";
    return { word: `${what} at ${statusWord(input, false).word}`, tone: stopped ? "bad" : "park", title };
  }
  if (input.held) return { word: "held", tone: "warn", title };
  const at = input.step !== null && isEndStep(input.step) ? input.step : phaseWord(input.phase ?? "1");
  if (input.paused && input.idle) return { word: input.pauseNow ? `paused in ${at} (now)` : `paused at ${at}`, tone: "warn", title };
  if (input.paused) return { word: `${statusWord(input, false).word}, pausing${input.pauseNow ? " now" : ""}`, tone: "warn", title };
  if (input.idle && input.endedNow && input.status === "running") return { word: `idle in ${at} (now)`, tone: "queued", title };
  if (input.idle) return { word: `awaiting ${input.running ? "slot" : "launch"} at ${at}`, tone: "queued", title };
  return { ...statusWord(input, true), title };
}

/** A phase as the stage word writes it: one stored as a bare number (`2`) as `P2`, any other as stored. */
export function phaseWord(phase: string): string {
  return /^\d+$/.test(phase) ? `P${phase}` : phase;
}

/** A phase's number, from `2` or `P2`; null for any other name. */
function phaseNumber(phase: string): number | null {
  const m = /^P?(\d+)$/.exec(phase);
  return m ? Number(m[1]) : null;
}

/**
 * A running phase's word and tone, by the first that holds: at or past the phase cap `P6, cap 6` (orange, as the next
 * phase parks the story); past the story's size `P4, sized 3` (orange); within it `P2 of ~3`; with no size `P2`. ` (rest)` follows when `rest`.
 */
function phaseStage(input: StageInput, phase: string, rest: boolean): Omit<Stage, "title"> {
  const word = phaseWord(phase);
  const n = phaseNumber(phase);
  const tail = rest ? " (rest)" : "";
  const { size, cap } = input;
  if (n !== null && cap != null && n >= cap) return { word: `${word}, cap ${cap}${tail}`, tone: "warn" };
  if (n !== null && size != null && n > size) return { word: `${word}, sized ${size}${tail}`, tone: "warn" };
  if (n !== null && size != null) return { word: `${word} of ~${size}${tail}`, tone: "ok" };
  return { word: `${word}${tail}`, tone: "ok" };
}

/**
 * The word and tone a story's status gives: `todo` and `planned` (the runner taking the story up before its first
 * phase) `taking up`; a cloud story not read yet `starting`; `running` its phase (when `full`, by its in-phase step
 * `rebasing`, `P2 gate` or `P2 fix` (orange), else `phaseStage`; when not, the bare `P2`; `taking up` with no phase);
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
    case "done":
      // A slot keeps a merged story for its optimize, which follows the merge.
      return input.step === "optimize" ? { word: END_STEP_WORDS.optimize, tone: "ok" } : { word: input.status, tone: null };
    default:
      return { word: input.status, tone: null };
  }
}
