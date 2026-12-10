// A story's stage: the one word every view shows for where a story is (`planning`, `P2`, `retro`, `stopped at P2`), its
// badge tone, and a hover title that names the story file's status. The runner UI page bundles this module for the
// browser, and the `--status` lines call it, so it imports nothing at all: no Node API, not even as a type.

/** The steps after a story's last phase, in the order they run: a refill's audit, the retro, the optimize, the merge. */
export const END_STEPS = ["audit", "retro", "optimize", "merge"] as const;

/** One of the end steps (`END_STEPS`). */
export type EndStep = (typeof END_STEPS)[number];

/** The stage word of each end step: `auditing`, `retro`, `optimizing`, `merging`. */
export const END_STEP_WORDS: Record<EndStep, string> = { audit: "auditing", retro: "retro", optimize: "optimizing", merge: "merging" };

/**
 * The end step a `finishing` story goes on at: the first of a refill's audit, the retro and the optimize (both
 * skipped under `skipRetro`) that `spent` does not record, else the merge. `spent` is the story state's record of the
 * end steps done; a `retro` entry with `skipped` (the retro gate skipped it) counts as the retro and the optimize done.
 */
export function nextEndStep(refill: boolean, spent: readonly { step: string; skipped?: string | undefined }[], skipRetro: boolean): EndStep {
  const done = new Set(spent.flatMap((e) => (e.step === "retro" && e.skipped !== undefined ? ["retro", "optimize"] : [e.step])));
  const steps: EndStep[] = [...(refill ? (["audit"] as const) : []), ...(skipRetro ? [] : (["retro", "optimize"] as const))];
  return steps.find((s) => !done.has(s)) ?? "merge";
}

/**
 * What `storyStage` reads of a story. `status` is the story file's (for a cloud story, its branch's), null when the
 * file is unreadable or, for a cloud story, not read yet. `step` is the end step: the runner lock's for a slot,
 * `nextEndStep`'s for an idle story, the record's `seen.step` for a cloud story. `phase` is the phase under way and
 * `rest` whether it rests; `stop` the story's stop (`parked` set only on a stop from before parks had a field of their
 * own, which a cloud record's stop still reads as); `park` the story's park, when it waits on the user's decisions;
 * `held` the story it waits for and the paths they share. `idle` says
 * the story is under way with no slot, `running` whether a local runner runs, and `cloud` that the story runs in the
 * cloud. `phases`, when given, is the plan's phases in order: a running phase then reads as its place, `2 / 4`.
 */
export type StageInput = {
  status: string | null;
  step: EndStep | null;
  phase: string | null;
  phases?: readonly string[] | undefined;
  rest: boolean;
  stop: { parked: boolean } | null;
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
 * a stop `stopped at X` (`parked at X` for a stop marked parked), and a park with a stop besides `parked and stopped
 * at X`, X being the word its status gives (with no ` (rest)`); a held story gives `held`; an idle one
 * `goes on at <step, else phase, else its first phase>`, plus ` on the next launch` while no runner runs. Each of these
 * is amber (`warn`). Else the status gives it (`statusWord`). The title is `status: <status>`, followed for a held
 * story by `; held for <by>: <paths>`.
 */
export function storyStage(input: StageInput): Stage {
  const title = `status: ${input.status ?? (input.cloud ? "not read yet" : "unreadable")}${input.held ? `; held for ${input.held.by}: ${input.held.paths.join(", ")}` : ""}`;
  if (input.status === null && !input.cloud) return { word: "unreadable", tone: "warn", title };
  const parked = Boolean(input.park) || input.stop?.parked === true;
  const stopped = input.stop !== null && !input.stop.parked;
  if (parked || stopped) {
    const what = parked && stopped ? "parked and stopped" : parked ? "parked" : "stopped";
    return { word: `${what} at ${statusWord(input, false).word}`, tone: "warn", title };
  }
  if (input.held) return { word: "held", tone: "warn", title };
  if (input.idle) {
    const at = input.step ?? (input.phase === null ? "its first phase" : phaseWord(input.phase));
    return { word: `goes on at ${at}${input.running ? "" : " on the next launch"}`, tone: "warn", title };
  }
  return { ...statusWord(input, true), title };
}

/** A phase as the stage word writes it: one stored as a bare number (`2`) as `P2`, any other as stored. */
function phaseWord(phase: string): string {
  return /^\d+$/.test(phase) ? `P${phase}` : phase;
}

/** A running phase's word: its place in the plan, `2 / 4`, when `phases` holds it; else `phaseWord`. */
function phasePlace(phase: string, phases: readonly string[] | undefined): string {
  const at = phases ? phases.indexOf(phase) : -1;
  return at < 0 ? phaseWord(phase) : `${at + 1} / ${phases!.length}`;
}

/**
 * The word and tone a story's status gives: `todo` `planning`, `planned` (or a cloud story not read yet) `starting`,
 * `running` its phase (` (rest)` added when `withRest`; `starting` with no phase), `finishing` its end step's word (the
 * merge's when none), and any other status itself.
 */
function statusWord(input: StageInput, withRest: boolean): Omit<Stage, "title"> {
  switch (input.status) {
    case null:
      return { word: input.cloud ? "starting" : "unreadable", tone: null };
    case "todo":
      return { word: "planning", tone: null };
    case "planned":
      return { word: "starting", tone: null };
    case "running":
      if (input.phase === null) return { word: "starting", tone: "ok" };
      return { word: `${phasePlace(input.phase, input.phases)}${withRest && input.rest ? " (rest)" : ""}`, tone: "ok" };
    case "finishing":
      return { word: END_STEP_WORDS[input.step ?? "merge"], tone: "ok" };
    default:
      return { word: input.status, tone: null };
  }
}
