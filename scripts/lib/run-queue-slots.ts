// The rules of the runner's slots (`queues.md#slots`): which story may start in a free slot while
// others are under way (`slotBlock`), and whether two stories' footprints, or two run branches' changed files, overlap
// (`overlapPaths`, with the hub list and the merge-safe paths); and the lock that keeps the slots' writes in the main checkout one at a time
// (`Mutex`). Functions over a loaded backlog and handoff text, no CLI; only `rankedNext` runs git, through the `GitRun` it is given. Last, the start check of `stopAt`
// and `stopAfter` (`stopHold`, `stopsEnd`), which reads and writes the settings through the run's `deps`.
import { assertNever } from "../../src/assert.ts";
import { type Backlog, explainNext, next, type NextResult, type Story, type StoryState, type StoryStatus, unblocks } from "./backlog.ts";
import { declaredAreas, slotAreas } from "./backlog-areas.ts";
import { blockers } from "./backlog-blockers.ts";
import type { Park } from "./backlog-schemas.ts";
import { REFILL_KIND } from "./backlog-standing.ts";
import { epicFile } from "./plan-paths.ts";
import { git, type GitRun } from "./git-run.ts";
import { h2Sections, sectionPaths } from "./handoff-check.ts";
import { type Life, parkOf, stopOf } from "./run-queue-life.ts";
import { type Prioritize, storyStanding, type RunnerSettings } from "./run-queue-settings.ts";
import type { MarkKey } from "./runner-settings-commands.ts";
import { startHold } from "./runner-stops.ts";
import type { QueueRun } from "../run-queue.ts";
import { mergeAttributes, REPO_DRIVERS } from "../merge-drivers/attributes.ts";

// ── Hubs ──

/**
 * The hub list (`queues.md#footprints`): paths a tool rewrites across
 * the repo, so two runs that both touch one conflict even when their plans name different files. `docs/grammar/` as a
 * whole is not one, nor is its `cheat-sheets/` folder: two runs overlap there only on a shared page, a run that
 * rewrites across it (a retie, a mover) lists the folder in its work map, and a page's generated blocks,
 * a cheat sheet's included, do not count (`generatedBlocksOnly`).
 */
export const HUB_PATHS: readonly string[] = [
  "src/**/*.generated.ts",
  "data/lexicon-*.csv",
  "docs/meta/optimization-ledger.md",
  "package.json",
  "package-lock.json",
];

// ── Generated blocks ──

/**
 * A tool-written block in a grammar page. A `read-by` or `grammar-rows` block: its opening line names the tool and
 * ends `do not edit)`, and a line of its own `-->` closes it. A cheat sheet's `cheat-sheet-blocks` block: a line
 * `<!-- generated: SOURCE -->` opens it and a line `<!-- /generated -->` closes it. A rebase takes `main`'s side and
 * reruns the tool.
 */
const GENERATED_BLOCK =
  /^<!-- [a-z-]+ \(generated: [^\n]*do not edit\)\n[\s\S]*?^-->$|^<!-- generated: [^\n]*-->\n[\s\S]*?^<!-- \/generated -->$/gm;

/** Whether the changed file `path` is a grammar page, which may carry generated blocks. */
export const isGrammarPage = (path: string): boolean => path.startsWith("docs/grammar/") && path.endsWith(".md");

/** `text` with each generated block's body removed, its opening line kept, so two texts compare by their hand-written lines. */
export function withoutGeneratedBlocks(text: string): string {
  return text.replace(GENERATED_BLOCK, (block) => block.slice(0, block.indexOf("\n")));
}

/**
 * Whether a grammar page changed only inside its generated blocks between texts `before` and `after`, so the
 * drift check leaves it out (`queues.md#drift`). A page added or deleted (either side `null`) is a real change.
 */
export function generatedBlocksOnly(before: string | null, after: string | null): boolean {
  if (before === null || after === null) return false;
  return before !== after && withoutGeneratedBlocks(before) === withoutGeneratedBlocks(after);
}

// ── Merge-safe paths ──

/**
 * Files besides the `merge=union` ones that two runs may both change without a hold (`queues.md#merge-safe-paths`):
 * `AGENTS.md`, hand-written, whose rows each run adds or edits, git merging rows that are not adjacent and the run
 * merger keeping both sides of adjacent ones; and `scripts/lib/test-doc-reads.json`, a record a tool writes, of which
 * the run merger takes `main`'s side and then rewrites the branch's own entries (`conducting.md#rebasing-onto-main`).
 */
export const MERGE_SAFE_PATHS: readonly string[] = ["AGENTS.md", "scripts/lib/test-doc-reads.json"];

/**
 * The paths two runs may both change: `MERGE_SAFE_PATHS`, then each pattern that `.gitattributes` text `attributes`
 * gives `merge=union` or one of the repo's own merge drivers (`REPO_DRIVERS`), as a `globMatch` pattern (a pattern
 * with no `/` matches the file name in any folder).
 */
export function mergeSafePatterns(attributes: string): string[] {
  const out = [...MERGE_SAFE_PATHS];
  for (const { pattern, merge } of mergeAttributes(attributes)) {
    if (merge !== "union" && !REPO_DRIVERS.has(merge)) continue;
    out.push(pattern.includes("/") ? pattern.replace(/^\//, "") : `**/${pattern}`);
  }
  return out;
}

/** `paths` without the files that a merge-safe pattern in `safe` matches; a folder or glob entry stays. */
export function withoutMergeSafe(paths: readonly string[], safe: readonly string[]): string[] {
  return paths.filter((p) => isWide(p) || !safe.some((s) => globMatch(s, p)));
}

/** The part of a path or pattern before its first `*`: the whole of a file or folder. */
const literalPrefix = (pattern: string): string => {
  const star = pattern.indexOf("*");
  return star >= 0 ? pattern.slice(0, star) : pattern;
};

/** Whether a footprint entry or hub names a folder or a glob rather than one file. */
const isWide = (entry: string): boolean => entry.includes("*") || entry.endsWith("/");

/**
 * Whether `pattern` matches the file `path`: `**` matches any characters (`**` followed by `/` also matches no
 * folder at all), `*` any characters but `/`, and a trailing `/` makes the pattern a folder prefix.
 */
export function globMatch(pattern: string, path: string): boolean {
  const folder = pattern.endsWith("/");
  let re = "";
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i]!;
    if (c === "*" && pattern[i + 1] === "*") {
      if (pattern[i + 2] === "/") {
        re += "(?:.*/)?";
        i += 2;
      } else {
        re += ".*";
        i += 1;
      }
    } else if (c === "*") re += "[^/]*";
    else re += c.replace(/[.+?^${}()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${re}${folder ? "" : "$"}`).test(path);
}

/**
 * Whether the footprint entry or changed file `entry` touches `hub`. A file touches a hub that matches it; a folder
 * or glob touches a hub when the two literal prefixes (cut at the first `*`) are prefixes one of the other, so
 * `src/realize/` touches the generated-file hub and `data/` touches `data/lexicon-*.csv`.
 */
export function touchesHub(entry: string, hub: string): boolean {
  if (!isWide(entry)) return hub.includes("*") ? globMatch(hub, entry) : covers(hub, entry);
  const a = literalPrefix(entry);
  const b = literalPrefix(hub);
  return a.startsWith(b) || b.startsWith(a);
}

// ── Footprints ──

/** Whether a footprint entry (a file, a folder ending in `/`, or a glob) takes in `path`, a file or a folder. */
export function covers(entry: string, path: string): boolean {
  const star = entry.indexOf("*");
  const prefix = star >= 0 ? entry.slice(0, star) : entry;
  if (star >= 0 || prefix.endsWith("/")) return path.startsWith(prefix) || `${path.replace(/\/$/, "")}/` === prefix;
  return prefix === path;
}

/** The handoff sections whose backticked paths make a story's footprint: the work map, and the clusters left. */
export const FOOTPRINT_SECTIONS = ["Work map", "Clusters left"] as const;

/**
 * A story's footprint: the backticked repo paths of its handoff's work map and clusters left (`sectionPaths`),
 * sorted and deduplicated; empty before the preflight map is written.
 */
export function footprint(handoffText: string): string[] {
  const sections = h2Sections(handoffText);
  const entries = FOOTPRINT_SECTIONS.flatMap((title) => sectionPaths(sections.get(title) ?? []));
  return [...new Set(entries)].sort();
}

/**
 * Where two lists of paths overlap: each entry of `a` that covers an entry of `b` or is covered by one (a shared
 * folder included), and each hub both lists touch; sorted and deduplicated, empty for no overlap. The lists are two
 * footprints (the footprint check) or two run branches' changed files (the drift check). A file that a pattern in
 * `safe` (`mergeSafePatterns`) matches counts in neither list.
 */
export function overlapPaths(a: readonly string[], b: readonly string[], safe: readonly string[] = []): string[] {
  a = withoutMergeSafe(a, safe);
  b = withoutMergeSafe(b, safe);
  const out = new Set<string>();
  for (const x of a) if (b.some((y) => covers(x, y) || covers(y, x))) out.add(x);
  for (const hub of HUB_PATHS) if (a.some((x) => touchesHub(x, hub)) && b.some((y) => touchesHub(y, hub))) out.add(hub);
  return [...out].sort();
}

/** The log line of the leaf cap with `parallel` slots, each of which gets the whole cap `cap`. */
export function workersLine(parallel: number, cap: number): string {
  return parallel > 1
    ? `parallel ${parallel}: up to ${parallel * cap} workers at once (MAX_WORKERS ${cap} per slot)`
    : `parallel ${parallel}: up to ${cap} workers at once (MAX_WORKERS ${cap})`;
}

// ── Slots ──

/** A story's epic, or for a lone carryover its parent's epic, following `from`; null for a lone story. */
function epicOf(backlog: Backlog, story: Story): string | null {
  const seen = new Set<string>();
  let s: Story | undefined = story;
  while (s && !seen.has(s.id)) {
    if (s.epic !== null) return s.epic.endsWith(".md") ? s.epic : `${s.epic}.md`;
    seen.add(s.id);
    const from: string | null | undefined = s.from;
    s = from ? backlog.stories.find((t) => t.id === from) : undefined;
  }
  return null;
}

/** Whether epic `epic` (a file name) says `**Parallel:** yes`, so its stories may share the slots (`planning.md`). */
export function parallelEpic(backlog: Backlog, epic: string): boolean {
  return backlog.epics.get(epicFile(epic))?.parallel === "yes";
}

/** Whether story `s` runs with no other story beside it: a refill or a global story, though refills run beside each other (`apart`). */
export const alone = (s: Story): boolean => s.kind === REFILL_KIND || s.global === true;

/** Whether stories `a` and `b` may not run at once because one of them is `alone`: never two refills, neither global. */
export function apart(a: Story, b: Story): boolean {
  const refills = a.kind === REFILL_KIND && b.kind === REFILL_KIND && a.global !== true && b.global !== true;
  return !refills && (alone(a) || alone(b));
}

/**
 * What holds `candidate` back from a free slot while the stories `underWay` run, or null when it may start. `why` is
 * the first check that holds it, checked against each of them, in the shape of a `next --explain` reason: the same
 * epic as one under way (unless the epic is `parallelEpic`), an `after` path either way (through other stories too), the candidate a refill or global, or
 * a refill or a global story under way; two refills, neither global, never hold each other back (`apart`). `by` is the
 * ids of every story under way that holds it back for any of those reasons, in `underWay`'s order: each of the same
 * epic, each with an `after` path either way, and each the candidate must run `apart` from.
 */
export function slotBlockers(backlog: Backlog, candidate: Story, underWay: readonly Story[]): { why: string; by: string[] } | null {
  if (!underWay.length) return null;
  const own = epicOf(backlog, candidate);
  const epic = own !== null && parallelEpic(backlog, own) ? null : own;
  const after = unblocks(backlog, candidate.id);
  let first: string | null = null;
  const by: string[] = [];
  for (const other of underWay) {
    let why: string | null = null;
    if (epic !== null && epicOf(backlog, other) === epic) why = `same epic as ${other.id}`;
    else if (unblocks(backlog, other.id).includes(candidate.id)) why = `after path to ${other.id}`;
    else if (after.includes(other.id)) why = `after path from ${other.id}`;
    first ??= why;
    if (why !== null || apart(candidate, other)) by.push(other.id);
  }
  const held = underWay.filter((s) => apart(candidate, s));
  if (first === null && held.length) {
    const refill = held.find((s) => s.kind === REFILL_KIND);
    const global = held.find((s) => s.global === true);
    if (candidate.kind === REFILL_KIND) first = "a refill";
    else if (candidate.global === true) first = "a global story";
    else if (refill) first = `refill ${refill.id} under way`;
    else if (global) first = `global story ${global.id} under way`;
  }
  return first === null ? null : { why: first, by: [...new Set(by)] };
}

/**
 * What holds `candidate` back from starting at all while the runner's `parallel` is above 1, or null: a global story
 * (`"global": true`) starts only with `parallel` at 1. One already under way carries on; the slot checks keep every
 * other story from starting beside it (`slotBlockers`).
 */
export function parallelBlock(candidate: Story, parallel: number): string | null {
  return candidate.global === true && parallel > 1 ? `global story, runs only with parallel 1 (parallel is ${parallel})` : null;
}

/**
 * The first check that holds `candidate` back from a free slot while the stories `underWay` run, in the shape of a
 * `next --explain` reason, or null when it may start: `slotBlockers`'s `why`.
 */
export function slotBlock(backlog: Backlog, candidate: Story, underWay: readonly Story[]): string | null {
  return slotBlockers(backlog, candidate, underWay)?.why ?? null;
}

/**
 * Story `s`'s measure under `by`: its `size` in phases for `largest`, the number of its areas for `widest` (a global
 * story counts every area, `slotAreas`); null when it has none: no `size` under `largest`, neither areas nor `global`
 * under `widest`. A refill story's measure is never read (`rankBlock`).
 */
export function rankMeasure(backlog: Backlog, s: Story, by: Prioritize): number | null {
  if (by === "largest") return s.size;
  return s.global || declaredAreas(backlog, s) !== null ? slotAreas(backlog, s).length : null;
}

/** Story `s`'s measure as a log line names it: `size 3`, `size none`, `2 areas`, `no areas`, `global`. */
function measureText(backlog: Backlog, s: Story, by: Prioritize): string {
  const m = rankMeasure(backlog, s, by);
  if (by === "largest") return `size ${m ?? "none"}`;
  if (s.global) return "global";
  return m === null ? "no areas" : `${m} area${m === 1 ? "" : "s"}`;
}

/**
 * The reason story `s` is passed over at `floor` under `by`: its measure is below `floor`, or it has none, so it ranks
 * after every story that has one. A refill story never is.
 */
export function rankBlock(backlog: Backlog, s: Story, by: Prioritize, floor: number): string | null {
  if (s.kind === REFILL_KIND) return null;
  const m = rankMeasure(backlog, s, by);
  if (m === null) return `${measureText(backlog, s, by)}, ranked last`;
  return m < floor ? `${measureText(backlog, s, by)} below ${floor}${by === "widest" ? " areas" : ""}` : null;
}

/** `next`'s answer under `prioritize`, with `why` when the order took a story other than `next`'s own pick: the line the runner logs. */
export type RankedNext = NextResult & { why?: string };

/**
 * `next` under the standing key `prioritize` (`queues.md#standing-keys`): the ready story with the greatest measure
 * (`rankMeasure`), ties in `next`'s order. It tries floors in turn, each measure an open story has, greatest first,
 * and takes the first ready story at the first floor that finds one; a refill story passes every floor, and a story
 * with no measure none, so with none found, `next` as `exclude` alone gives one of those. With `prioritize` null, `next`
 * as `exclude` alone gives it. `run` answers `next`'s age of an item with no `created` (real git when left out).
 */
export function rankedNext(backlog: Backlog, exclude: (s: Story) => string | null, prioritize: Prioritize | null, run: GitRun = git): RankedNext {
  const plain = next(backlog, { exclude, git: run });
  if (prioritize === null || !plain.story) return plain;
  const open = backlog.stories.filter((s) => s.status !== "done");
  const floors = [...new Set(open.flatMap((s) => rankMeasure(backlog, s, prioritize) ?? []))].sort((a, b) => b - a);
  for (const floor of floors) {
    const ranked = next(backlog, { exclude: (s) => exclude(s) ?? rankBlock(backlog, s, prioritize, floor), git: run });
    if (!ranked.story) continue;
    if (ranked.story.id === plain.story.id) return ranked;
    const taken = `${ranked.story.id} (${measureText(backlog, ranked.story, prioritize)})`;
    return { ...ranked, why: `prioritize ${prioritize}: taking ${taken} before ${plain.story.id} (${measureText(backlog, plain.story, prioritize)})` };
  }
  return plain;
}

/**
 * `underWay` without each story held in the cloud (`cloudHeld`, each held story's id to its `by`: the `held` of its
 * cloud entry in the store, not the story's own) whose `by` names `candidate`: a held story keeps its epic's place for
 * the slot checks, but never holds back a story it waits for itself (`cloud-runs.md#a-held-launch`). Without the
 * exception, a parked blocker resumed through `pick`'s `back` path would meet the held story in `slotBlock`, and would
 * wait forever on the story that waits for it.
 */
export function exceptCloudHolders(underWay: readonly Story[], cloudHeld: ReadonlyMap<string, readonly string[]>, candidate: Story): Story[] {
  return underWay.filter((s) => !cloudHeld.get(s.id)?.includes(candidate.id));
}

// ── Held stories ──

/** A story's lifecycle fields but its status, as a record's `life` holds them: `StoryState` and the park beside the stop. */
export type BlockedState = StoryState & { park?: Park | undefined };

/** What keeps a story from moving, as the slots read it: whether it is parked, its stop and its hold. */
export type Blocked = { parked: boolean; stop: StoryState["stop"]; held: StoryState["held"] };

/**
 * What blocks a story at `status` with lifecycle `state`, read through `blockers` from its own record (its epic's park
 * left out). `parked` is an open park on the story, `stop` is its stop and `held` its hold: three separate fields, so a
 * parked story may be stopped or held too. A lifted park parks nothing.
 */
export function blockedBy(status: StoryStatus, state: BlockedState): Blocked {
  const life = { status, ...state } as Life;
  const found = blockers({ life, priority: null, skipRetro: false, created: null, staged: {} }, null);
  const stop = found.flatMap((b) => (b.kind === "stopped" ? [b.stop] : []))[0];
  const held = found.flatMap((b) => (b.kind === "held" ? [b.held] : []))[0];
  return { parked: found.some((b) => b.kind === "parked"), stop, held };
}

/**
 * Whether story `by`, which `holder` is held for, keeps `holder` waiting while `by` is not in a slot: it is open, past
 * `todo` or stopped, and not parked, so the runner carries it on before `holder` (`queues.md#footprints`). A story held
 * for `holder` in turn does not: two stories held for each other (records written before `hold`
 * refused loops) would wait forever.
 */
export function underWayOutside(by: Story | undefined, state: BlockedState, holder: string): boolean {
  if (!by || by.status === "done") return false;
  const { parked, stop, held } = blockedBy(by.status, state);
  if (parked || (by.status === "todo" && !stop)) return false;
  return held?.by !== holder;
}

/**
 * Whether a story at `status`, held `why`, waits on its hold: any hold before its phases are done; once they are
 * (`finishing`), not a drift hold, which its merge lifts when taken up (`queues.md#drift`); a done story never.
 */
function holdWaits(status: StoryStatus, why: NonNullable<StoryState["held"]>["why"]): boolean {
  switch (status) {
    case "todo":
    case "planned":
    case "running":
      return true;
    case "finishing":
      return why !== "drift";
    case "done":
      return false;
    default:
      return assertNever(status, "story status");
  }
}

/**
 * The held stories that wait, each mapped to the story it waits for: an open story not in a slot (`inSlot`), with no
 * stop and no open park (`blockedBy`), whose state holds `held` for a story in a slot or one `underWayOutside` says is under way. A held story that
 * waits takes no slot, and the runner takes it up again once the story it is held for merges.
 */
export function waitingStories(backlog: Backlog, inSlot: ReadonlySet<string>, stateOf: (s: Story) => BlockedState): Map<string, string> {
  const open = new Map<string, Story>(backlog.stories.filter((s) => s.status !== "done").map((s) => [s.id, s]));
  const out = new Map<string, string>();
  for (const s of open.values()) {
    if (inSlot.has(s.id)) continue;
    const { parked, stop, held } = blockedBy(s.status, stateOf(s));
    if (!held || stop || parked || held.by === s.id || !holdWaits(s.status, held.why)) continue;
    const by = held.by;
    const other = open.get(by);
    if (inSlot.has(by) ? other !== undefined && blockedBy(other.status, stateOf(other)).held?.by !== s.id : underWayOutside(other, other ? stateOf(other) : {}, s.id)) out.set(s.id, by);
  }
  return out;
}

/**
 * Why a free slot starts no story while others are under way, in the order the runner acts on them: a store version
 * `main` holds above the runner's (`raised`), whose reload waits for the stories under way to merge; the settings'
 * `reload`, as `reload` names it (`QueueRun.reloadWhy`, null when there is none), which ends them at their next phase;
 * and `stories`.
 */
export function heldReason(reload: string | null, raised: boolean, stories: number | null): string {
  if (raised) return "main holds a store version above this runner's; the runner reloads once they merge";
  if (reload !== null) return `${reload}; the runner reloads at their next phase`;
  return `the stories limit (${stories}) leaves no room for another`;
}

// ── The main checkout's lock ──

/**
 * A first-in, first-out lock for one process: `run` waits for every call made before it to settle, runs `fn`, and
 * lets the next call in once `fn` returns or throws. The runner holds one for every write in the main checkout.
 */
export class Mutex {
  private tail: Promise<void> = Promise.resolve();

  run<T>(fn: () => Promise<T> | T): Promise<T> {
    const result = this.tail.then(fn);
    this.tail = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }
}

/**
 * Whether `pick` carries on a story not in a slot before any new one: one under way (past `todo`, or stopped), and not
 * parked (`blockedBy`, from its `park`), so a stop or a reload goes on where it was. A story whose park
 * is lifted is carried as any other. A done story is never carried.
 */
export function carried(status: StoryStatus, stop: StoryState["stop"], park?: Park): boolean {
  if (blockedBy(status, { stop, park }).parked) return false;
  switch (status) {
    case "todo":
      return stop !== undefined;
    case "planned":
    case "running":
    case "finishing":
      return true;
    case "done":
      return false;
    default:
      return assertNever(status, "story status");
  }
}

// ── The stops at a start ──

/**
 * Reads `stopAt` and `stopAfter` for the start check (docs/meta/procedures/queues.md#the-settings), at each pick
 * and at each slot's end: the settings again, a `stopAfter` that names no story file in `backlog` cleared (when given),
 * and the marked story recorded once it is under way in a slot (`run.fired`, and the lock through `deps.stopAfter`).
 * Why no new story may start (`startHold`), or null.
 */
export function stopHold(run: QueueRun, backlog: Backlog | null): string | null {
  let limits = run.refreshLimits();
  if (backlog && limits.stopAfter !== null && limits.stopAfter !== run.fired) {
    // A mark on a done story that never fired in this run (it merged elsewhere) would never fire: it goes, as at a launch.
    const standing = storyStanding(backlog, limits.stopAfter);
    if (standing !== "open") {
      run.deps.log(`run-queue: stop after ${limits.stopAfter} ${standing === "done" ? "names a done story" : "names no story"}; cleared it`);
      limits = clearMark(run, "stopAfter", limits.stopAfter);
    }
  }
  const { hold, fires } = startHold(limits, { now: run.deps.now(), underWay: run.busy.map((s) => s.id), fired: run.fired });
  if (fires !== null && fires !== run.fired) {
    run.fired = fires;
    run.deps.stopAfter(fires);
    run.deps.log(`run-queue: ${fires} is under way; stop after ${fires}: no new story starts`);
  }
  return hold;
}

/**
 * Ends the run at a start that `hold` holds with no slot busy, `next` the story picked: a fired `stopAfter` is cleared
 * from the settings first, and logged. 0, the run's exit code.
 */
export function stopsEnd(run: QueueRun, hold: string, next: string): number {
  const { stopAfter } = run.refreshLimits();
  if (stopAfter !== null && stopAfter === run.fired) {
    clearMark(run, "stopAfter", stopAfter);
    run.deps.log(`run-queue: stop after ${stopAfter} is done with; cleared it in the settings`);
  }
  run.deps.log(`run-queue: ${hold}; ${next} is next`);
  return 0;
}

/**
 * Clears a fired `stopAfter` as the run ends with no slot busy, whatever ended it (the stop's own hold, the `stories`
 * limit, a park, a reload, no story left), so the mark never outlives the story it fired for. A recorded stop of the
 * marked story leaves the mark, so `--resume` takes it up and the runner stops once it finishes
 * (docs/meta/procedures/queues.md#stop-keys).
 */
export function clearFiredStop(run: QueueRun): void {
  const { fired } = run;
  if (fired === null || run.refreshLimits().stopAfter !== fired) return;
  const { life } = run.get(fired);
  if (stopOf(life) !== undefined && parkOf(life) === undefined) return;
  clearMark(run, "stopAfter", fired);
  run.deps.log(`run-queue: stop after ${fired} is done with; cleared it in the settings`);
}

/**
 * Clears the settings' mark `key` while it names story `id`, with one settings command as the runner (`settings-mark`)
 * through the run's `deps`, so a mark someone moved to another story since the runner read it stands; a refusal is
 * logged. The settings read again.
 */
function clearMark(run: QueueRun, key: MarkKey, id: string): RunnerSettings {
  const sent = run.deps.setSettings({ kind: "settings-mark", key, id, on: false });
  if (!sent.ok) run.deps.log(`run-queue: ${key} ${id} was not cleared: ${sent.refusal}`);
  return run.refreshLimits();
}

/**
 * Clears the settings' `forceNext` once the runner takes up story `id`, the story it names, and logs it; a
 * `forceNext` that names another story is left (docs/meta/procedures/queues.md#run-keys).
 */
export function forceNextTaken(run: QueueRun, id: string): void {
  if (run.refreshLimits().forceNext !== id) return;
  run.forced.add(id);
  clearMark(run, "forceNext", id);
  run.deps.log(`run-queue: force next ${id} is taken up; cleared it in the settings`);
}

/**
 * The settings' `forceNext` for a pick, read again: one that names a story `backlog` holds as `done` or has no
 * file for is cleared and logged, and null comes back.
 */
export function forceNextOf(run: QueueRun, backlog: Backlog): string | null {
  const { forceNext } = run.refreshLimits();
  if (forceNext === null) return null;
  const standing = storyStanding(backlog, forceNext);
  if (standing === "open") return forceNext;
  clearMark(run, "forceNext", forceNext);
  run.deps.log(`run-queue: force next ${forceNext} ${standing === "done" ? "is done" : "names no story"}; cleared it`);
  return null;
}

/** The `next --explain` lines of each item `next` passed over, but a story under way (`inSlot`) and an epic of only such. */
export function passedOverLines(result: NextResult, inSlot: ReadonlySet<string>): string[] {
  const passedOver = result.passedOver.flatMap((i) => {
    const stories = i.stories.filter((s) => !inSlot.has(s.id));
    return stories.length || !i.stories.length ? [{ ...i, stories }] : [];
  });
  if (!passedOver.length) return [];
  // With no item chosen, the log ends in its "no story is ready" line, which the caller says its own way.
  return explainNext({ story: null, item: null, passedOver, noPriority: [] }).split("\n").slice(0, -1);
}
