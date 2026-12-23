// What the runner picks, and what it would take beyond that (`docs/meta/procedures/backlog.md#commands-and-checks`): the
// runner's own pick (`pickStory`, which `QueueRun.pickNext` in `scripts/run-queue.ts` calls), the runner's slots now
// (`fillSlots`, the stories under way and what each free slot would start) and the queue after the stories under way
// (`queueAhead`, each story taken counted as merged before the next is chosen), and what starts when each story in a
// slot ends (`whenEachEnds`). Every view of the next story (`next`, `next --count`, `next --slots`, the runner UI's
// `next` badge) goes through `pickStory`, so none can differ from the runner's pick; the area preference
// (`areaFirst`) is part of it. Pure functions over a loaded backlog and its store.
// The stories under way (`underWayNow`) are counted here for them and for a cloud launch's and a session's claim's
// slot checks.
import { assertNever, invariant } from "../../src/assert.ts";
import { type Backlog, cloudReadiness, type NextResult, readiness, type Story, type StoryState, type StoryStatus, unblocks } from "./backlog.ts";
import { slotAreas } from "./backlog-areas.ts";
import { type Area, AREAS } from "./story-areas.ts";
import { REFILL_KIND } from "./backlog-standing.ts";
import type { GitRun } from "./git-run.ts";
import { DEFAULT_PARALLEL, type Prioritize } from "./run-queue-settings.ts";
import { storedSettings } from "./runner-settings-store.ts";
import { type BlockedState, blockedBy, carried, exceptCloudHolders, parallelBlock, parallelEpic, type RankedNext, rankedNext, siblingUnderWay, slotBlock } from "./run-queue-slots.ts";
import { type EpicFile, epicFile } from "./plan-paths.ts";
import { cloudHeldBy, cloudIds } from "./run-story-cloud.ts";
import { claimIds, elsewhere } from "./run-story-claim.ts";

/** An area a fallback pick shares with a story under way, and that story's id (`areaFirst`). */
export type SharedArea = { area: Area; with: string };

/**
 * One story the runner holds or would take: `underWay` for one a slot already holds, else the runner's pick
 * (`pickStory`), with the `rankedNext` result it came from (for `--explain`), null for a story taken up again or
 * carried on (`carried`: one under way outside the slots, such as a held story whose hold clears). A pick the area
 * preference fell back to (`areaFirst`) also has the first pass's result, which passed every ready story over, and
 * the areas it shares.
 */
export type QueuePick =
  | { kind: "under-way"; story: Story }
  | { kind: "story"; story: Story; result: RankedNext | null; fallback?: AreaFallback; carried?: true };

/** The first pass of an area preference that found nothing, and the areas the pick it fell back to shares (`areaFirst`). */
export type AreaFallback = { firstPass: RankedNext; shares: SharedArea[] };

/** Whether `pick` is a refill story `next` picked (`standing-epics.md#refill`). */
export const isRefillPick = (pick: SlotPick): boolean => pick.kind === "story" && pick.story.kind === REFILL_KIND;

/** A free slot `next` found nothing for, with the result that says why. */
export type EmptySlot = { kind: "none"; result: RankedNext | null; reason: string };

export type SlotPick = QueuePick | EmptySlot;

/** A pick of the runner's (`pickStory`) as a slot shows it, `reason` saying why a `none` pick starts nothing. */
function slotPick(pick: StoryPick, reason: string): SlotPick {
  switch (pick.kind) {
    case "none":
      return { kind: "none", result: pick.result, reason };
    case "start":
      return { kind: "story", story: pick.story, result: pick.result, ...(pick.fallback ? { fallback: pick.fallback } : {}) };
    case "carry":
      return { kind: "story", story: pick.story, result: null, carried: true };
    case "back":
      return { kind: "story", story: pick.story, result: null };
    default:
      return assertNever(pick, "story pick");
  }
}

/** `backlog` with each story of `done` counted as merged (status `done`), as a forecast counts it. */
function asMerged(backlog: Backlog, done: ReadonlySet<string>): Backlog {
  return { ...backlog, stories: backlog.stories.map((s) => (done.has(s.id) ? { ...s, status: "done" } : s)) };
}

/** The reason a story may not be taken now, as `next`'s `exclude` gives it, or null. */
type HoldReason = (s: Story) => string | null;

/**
 * The area preference (`queues.md#slots`): each area of a story's (`slotAreas`, in its order) that a story `underWay`
 * holds, with the first story under way that holds it; empty when it shares none. A story under way with no areas
 * holds none.
 */
export function areaBlock(backlog: Backlog, underWay: readonly Story[]): (s: Story) => SharedArea[] {
  const held = new Map<Area, string>();
  for (const u of underWay) for (const area of slotAreas(backlog, u)) if (!held.has(area)) held.set(area, u.id);
  return (s) => slotAreas(backlog, s).flatMap((area) => (held.has(area) ? [{ area, with: held.get(area)! }] : []));
}

/** The `next --explain` reason of the areas a pass held a story back for: `area <name>: <id> under way`, one per area. */
export const areaReason = (shared: readonly SharedArea[]): string => shared.map((s) => `area ${s.area}: ${s.with} under way`).join("; ");

/** The areas a fallback pick shares, as the runner's log and `next` name them: `area language with w`, or `areas language, engine with w`. */
export function sharedAreasText(shared: readonly SharedArea[]): string {
  const byHolder = new Map<string, Area[]>();
  for (const s of shared) byHolder.set(s.with, [...(byHolder.get(s.with) ?? []), s.area]);
  const parts = [...byHolder].map(([holder, areas]) => `${areas.join(", ")} with ${holder}`);
  return `${shared.length === 1 ? "area" : "areas"} ${parts.join("; ")}`;
}

/**
 * One slot's pick with the area preference (`queues.md#slots`), for the runner's `pickNext` and for `fillSlots` alike:
 * `pick` with `exclude` plus each story whose areas share one with a story `underWay` (`areaBlock`), then, when that
 * finds none, again allowing one shared area, then two, and so on, the last pass with `exclude` alone, so the story
 * that shares the fewest areas starts. Priority order holds within each pass, and a slot is never left empty because
 * of areas. A fallback pick carries the first pass's result and the areas it shares. With nothing under way, one pass.
 */
export function areaFirst<R extends NextResult>(
  backlog: Backlog,
  underWay: readonly Story[],
  exclude: HoldReason,
  pick: (exclude: HoldReason) => R,
): { result: R; fallback?: { firstPass: R; shares: SharedArea[] } } {
  if (!underWay.length) return { result: pick(exclude) };
  const shares = areaBlock(backlog, underWay);
  // The pass that lets a story share at most `most` areas; past the most any story can share, `exclude` alone.
  const pass = (most: number): R =>
    pick((s) => {
      const shared = shares(s);
      return exclude(s) ?? (shared.length > most ? areaReason(shared) : null);
    });
  const firstPass = pass(0);
  if (firstPass.story) return { result: firstPass };
  let result = firstPass;
  for (let most = 1; most < AREAS.length && !result.story; most++) result = pass(most);
  if (!result.story) result = pick(exclude);
  const shared = result.story ? shares(result.story) : [];
  return shared.length ? { result, fallback: { firstPass, shares: shared } } : { result };
}

/** The stories under way, as the runner's pick counts them (`queues.md#slots`); `underWayNow` builds it. */
export type UnderWay = {
  /**
   * In a slot or carried into one, in the order the runner takes them up: the runner's lock's, then each other open
   * story past `todo`, not stopped, not parked, not in the cloud, and not idle.
   */
  inSlot: Story[];
  /**
   * Each open story past `todo` that the running runner set down between steps with no stop (`runnerIdleIds`: one
   * that gave up its slot for a lowered `parallel`), not parked and not in the cloud: it holds no slot, and the runner's
   * pick carries it on before it starts any new story (`pickStory`), so a slot that frees goes to it first.
   */
  idle: Story[];
  /**
   * Each open story with a stop, not parked, and not in the cloud: it holds no slot, since the runner ends a
   * stopped story's slot and its pick passes the story over, and it counts for the slot checks as one in the cloud does.
   */
  stopped: Story[];
  /** Each open story with a cloud record, held ones included: never taken up here, it counts for the slot checks. */
  cloud: Story[];
  /** Each open story a session build has claimed (`run-story --session`): never taken up here, it counts as one in the cloud does. */
  sessionBuilds: Story[];
};

/** Whether a story with `status` is open: every status but `done`. */
function isOpen(status: StoryStatus): boolean {
  switch (status) {
    case "todo":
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

/** Whether a story with `status` has begun, so the runner's pick carries on with it: every status but `todo`. */
function begun(status: StoryStatus): boolean {
  switch (status) {
    case "todo":
      return false;
    case "planned":
    case "running":
    case "finishing":
    case "done":
      return true;
    default:
      return assertNever(status, "story status");
  }
}

/**
 * The stories under way, in one place for the launch's slot check, `next --slots` and `next --count`: those in the
 * runner's lock (`lockStories`, while it runs) and the ones its pick would carry on with (`inSlot`), the stopped ones
 * (`stopped`), the open ones with an id in `cloudIds` (`cloud`; a done
 * story's record left behind counts for nothing), and the open ones a session build claimed, with an id in `claimIds`
 * (`session`); a story past `todo` with an id in `idleIds` (`runnerIdleIds`, the running runner's stories under way
 * with no slot) is `idle` instead of in a slot. `stateOf` reads a story's lifecycle from its record in the store.
 * Every story the runner counts for its slot checks is in one of the five; a held cloud record still lets through a story it waits for (`exceptCloudHolders`).
 */
export function underWayNow(
  backlog: Backlog,
  lockStories: readonly string[],
  stateOf: (s: Story) => StoryState,
  cloudIds: ReadonlySet<string>,
  claimIds: ReadonlySet<string> = new Set(),
  idleIds: ReadonlySet<string> = new Set(),
): UnderWay {
  const open = backlog.stories.filter((s) => isOpen(s.status));
  const byId = new Map<string, Story>(open.map((s) => [s.id, s]));
  const lock = lockStories.map((id) => byId.get(id)).filter((s): s is Story => s !== undefined);
  const off = (id: string): boolean => cloudIds.has(id) || claimIds.has(id);
  const inSlot: Story[] = [];
  const stopped: Story[] = [];
  const idle: Story[] = [];
  for (const s of lock) (blockedBy(s.status, stateOf(s)).stop ? stopped : inSlot).push(s);
  for (const s of open) {
    if (lock.includes(s) || off(s.id)) continue;
    const { parked, stop } = blockedBy(s.status, stateOf(s));
    if (parked) continue;
    if (stop) stopped.push(s);
    else if (begun(s.status)) (idleIds.has(s.id) ? idle : inSlot).push(s);
  }
  return { inSlot, idle, stopped, cloud: open.filter((s) => cloudIds.has(s.id)), sessionBuilds: open.filter((s) => claimIds.has(s.id) && !cloudIds.has(s.id)) };
}

/** Every story in `u`, in a slot, idle, stopped, in the cloud, or claimed by a session build. */
export const allUnderWay = (u: UnderWay): Story[] => [...u.inSlot, ...u.idle, ...u.stopped, ...u.cloud, ...u.sessionBuilds];

/** What the runner's pick reads besides the backlog (`pickStory`). */
export type PickContext = {
  /** The stories in the runner's own slots, in slot order; none for a pick with no slot busy. */
  busy: readonly Story[];
  /** Each open story's lifecycle as its record holds it, its stop, park and hold included. */
  stateOf: (s: Story) => BlockedState;
  /** The standing keys `parallel` and `prioritize` (`queues.md#standing-keys`). */
  parallel: number;
  prioritize: Prioritize | null;
  /** The run key `forceNext` (`queues.md#run-keys`): the story a new start takes first, once it is ready and passes the slot checks. None when left out. */
  forceNext?: string | null;
  /** The standing key `focusEpic` (`queues.md#standing-keys`): the epic whose ready story a new start takes before any other. None when left out. */
  focusEpic?: string | null;
  /**
   * The standing key `cloudCap` (`queues.md#standing-keys`): above 0, a slot's pick passes over the cloud-safe stories
   * (`cloudSafe`) and takes one only when no other story would start (`lastPick`). 0 when left out.
   */
  cloudCap?: number;
  /** Whether this pick may clear story `s`'s stop: the runner's `--resume`, for a stop recorded before this launch. None when left out. */
  resumable?: (s: Story) => boolean;
  /** The runner's `--resume`: a story parked before it was taken up comes back once its park is lifted, as one parked mid-run does. */
  resume?: boolean;
  /** Whether story `s` carries an abort mark (`backlog abort`) for the runner to carry out. None when left out. */
  aborted?: (s: Story) => boolean;
  /** What answers `next`'s age of an item with no `created` (`firstCommit`): real git when left out. */
  git?: GitRun;
};

/**
 * The runner's pick: `carry` a story under way outside the slots, carried on; `back` a parked story whose park is
 * lifted, taken up again; `start` a new story, with the `rankedNext` result that chose it and, when the area preference
 * fell back, its first pass and the area shared (`areaFirst`); `none` with the result that says why.
 */
export type StoryPick =
  | { kind: "carry"; story: Story }
  | { kind: "back"; story: Story }
  | { kind: "start"; story: Story; result: RankedNext; fallback?: AreaFallback }
  | { kind: "none"; result: RankedNext };

/** A pick, with what the runner logs beside it: the stopped stories passed over. */
export type PickRead = { pick: StoryPick; stopped: Story[] };

/**
 * The story the runner takes up at its next pick (`queues.md`): first one under way (past `todo`, or stopped) and not
 * in a slot, so a stop or a reload carries on where it was, and first of those one with an abort mark (`aborted`),
 * stopped, parked or paused, so the runner carries the abort out; a paused story (`backlog pause`) is never carried
 * on, taken up again or started while its pause holds; then a story parked
 * mid-run whose park is lifted (each decision answered), and with `resume` also one parked before it was taken up;
 * else `forceNext`'s story when it is ready and nothing holds it (`forcedPick`), ahead of priority order, `prioritize`
 * and the area preference; else a ready story of the focus epic (`focusPick`), ahead of the same three; else
 * `rankedNext`'s pick under `prioritize`. A stopped story waits unless `resumable` clears its stop: it is neither
 * carried on nor started. The stories in the cloud or claimed by a session build count as under way for the slot
 * checks, as does every story under way outside the slots but a parked one. A story in
 * the cloud or claimed is never taken up. A new
 * story is passed over with its reason when the slot checks hold it back beside a story under way (`slotBlock`: a refill
 * story and a story of the standing epic it refills never run side by side), or when it is global and `parallel` is above 1
 * (`parallelBlock`); among the rest, a story whose areas are free beside the stories under way comes first
 * (`areaFirst`), except under `prioritize` `blocking`, which skips the area preference; a story marked last starts
 * only when no other story would (`lastPick`), and so, before a last one, does a story of a parallel epic beside
 * another of its stories under way, but for the focus epic's, and before both, while `cloudCap` is above 0, a
 * cloud-safe one (`cloudSafe`). A held cloud launch never holds back a story named in its own `by`
 * (`exceptCloudHolders`), so a parked blocker it waits for can still be resumed. Writes nothing.
 */
export function pickStory(backlog: Backlog, ctx: PickContext): PickRead {
  const { stateOf } = ctx;
  const { inSlot, cloud, runs, stopped, held, sibling, choose } = pickParts(backlog, ctx);
  // In priority order, as `next` ranks items, so `--resume` takes up the highest-priority stopped story first.
  // An abort is carried out whatever holds its story: a stop, a park or a pause.
  const aborting = ctx.aborted ? runs.filter((s) => cloud(s) === null && ctx.aborted!(s)).sort(byItemPriority(backlog)) : [];
  if (aborting[0]) return { pick: { kind: "carry", story: aborting[0] }, stopped };
  const carry = runs.filter((s) => carried(s.status, stateOf(s).stop, stateOf(s).park) && cloud(s) === null && !stopped.includes(s) && s.paused === undefined).sort(byItemPriority(backlog));
  const under = carry[0];
  if (under) return { pick: { kind: "carry", story: under }, stopped };
  // A story parked mid-run comes back once each decision of its park is answered, `resume` or not (a stop beside the
  // park still waits for it); one parked before it was taken up comes through `rankedNext`.
  const back = runs.find((s) => stateOf(s).park?.lifted !== undefined && (ctx.resume || s.status !== "todo") && !stopped.includes(s) && held(s) === null);
  if (back) return { pick: { kind: "back", story: back }, stopped };
  // A story marked last only once no other story can start, even sharing every area; before those, a second story of a
  // parallel epic, and before that, while the runner keeps stories in the cloud, a cloud-safe one (`lastPick`).
  const cloudFirst = (ctx.cloudCap ?? 0) > 0;
  const { result, fallback } = lastPick(backlog, held, sibling, choose, cloudFirst);
  const forced = forcedPick(backlog, ctx.forceNext ?? null, held, result);
  if (forced) return { pick: { kind: "start", story: forced.story!, result: forced }, stopped };
  // A story of the focus epic before any other new story, while the focus applies (`focusOff`).
  const focus = ctx.focusEpic ?? null;
  const focused = focus !== null && focusOff(backlog, focus, focusUnderWay(cloud, stateOf, inSlot)) === null ? focusPick(backlog, focus, held, choose, result, cloudFirst) : null;
  if (focused) return { pick: { kind: "start", story: focused.result.story!, result: focused.result, ...(focused.fallback ? { fallback: focused.fallback } : {}) }, stopped };
  return { pick: result.story ? { kind: "start", story: result.story, result, ...(fallback ? { fallback } : {}) } : { kind: "none", result }, stopped };
}

/**
 * What `pickStory` and `cloudPick` share: the stories in the slots (`inSlot`), the read of which stories are in the
 * cloud or claimed (`cloud`), the open stories out of the slots (`runs`), every story under way (the busy slots'
 * first; a parked story is not under way), the stopped ones this pick may not clear, why a new start passes a story
 * over (`held`: in the cloud or claimed, stopped, paused, global beside `parallel` above 1, in another slot, or kept
 * back by the slot checks beside the stories under way), why a story of a parallel epic waits beside another of its
 * stories under way (`sibling`, never for the focus epic's), and the pass that ranks the rest (`choose`: the area
 * preference, or plain rank under `prioritize` `blocking`).
 */
function pickParts(backlog: Backlog, ctx: PickContext) {
  const { busy, stateOf, parallel } = ctx;
  const resumable = ctx.resumable ?? (() => false);
  const inSlot = new Set(busy.map((s) => s.id));
  // A story in the cloud or claimed by a session build is never taken up here.
  const cloud = elsewhere(backlog);
  // Each cloud launch that waits on the slot checks (its record's `cloud.held`, not its lifecycle's `held`): its `by`.
  const cloudHeld = cloudHeldBy(backlog);
  const runs = backlog.stories.filter((s) => s.status !== "done" && !inSlot.has(s.id));
  // The stories under way as the launch and `next --slots` count them, the busy slots' first; a parked story is not under way.
  const others = allUnderWay(underWayOf(backlog, [...inSlot], stateOf)).filter((s) => !inSlot.has(s.id) && stateOf(s).park === undefined);
  const underWay = [...busy, ...others];
  const stopped = runs.filter((s) => cloud(s) === null && stateOf(s).stop !== undefined && !resumable(s));
  // A stopped story is never started either: one stopped at `todo` passes `readiness`, and `fill` refuses a stop this pick may not clear.
  const held = (s: Story): string | null =>
    cloud(s) ?? (stopped.includes(s) ? "stopped" : null) ?? (s.paused !== undefined ? "paused" : null) ?? parallelBlock(s, parallel) ?? (inSlot.has(s.id) ? "under way in another slot" : slotBlock(backlog, s, exceptCloudHolders(underWay, cloudHeld, s)));
  // The focus epic fills every slot it can, so its stories never wait on each other.
  const sibling: HoldReason = (s) => {
    const beside = siblingUnderWay(backlog, s, exceptCloudHolders(underWay, cloudHeld, s));
    return beside === null || beside.epic === ctx.focusEpic ? null : parallelWaits(beside.story.id);
  };
  // A story whose areas are free beside the stories under way first, then any; `prioritize` blocking skips the area preference.
  const rank = (ex: HoldReason): RankedNext => rankedNext(backlog, ex, ctx.prioritize, ctx.git);
  const choose = (ex: HoldReason): AreaPick => (ctx.prioritize === "blocking" ? { result: rank(ex) } : areaFirst(backlog, underWay, ex, rank));
  return { inSlot, cloud, runs, underWay, stopped, held, sibling, choose };
}

/** Whether story `s` may run in the cloud: marked `"cloud": true` and no refill, which never runs there (`launchBlock`). */
export const cloudSafe = (s: Story): boolean => s.cloud === true && s.kind !== REFILL_KIND;

/** The reason the cloud fill passes over a story that may not run in the cloud (`cloudPick`). */
export const NOT_CLOUD_SAFE = "cloud: not cloud-safe";

/**
 * The story the runner's cloud fill launches next (`queues.md#slots`): a new start alone, through `pickStory`'s own
 * start pass (the slot checks against every story under way, local, in the cloud or claimed; the focus epic; the area
 * preference; last stories), over the cloud-safe stories (`cloudSafe`) that `passOver` gives no reason against (a
 * story whose launch the runner's fill refused, until its file changes). It never carries on a story under way, takes
 * one up again or takes `forceNext`'s, which are a local slot's. `start` with the story, or `none` with why.
 */
export function cloudPick(backlog: Backlog, ctx: PickContext, passOver: HoldReason = () => null): StoryPick {
  const { stateOf } = ctx;
  const parts = pickParts(backlog, ctx);
  const held: HoldReason = (s) => parts.held(s) ?? (cloudSafe(s) ? null : NOT_CLOUD_SAFE) ?? passOver(s);
  const { result, fallback } = lastPick(backlog, held, parts.sibling, parts.choose, false);
  const focus = ctx.focusEpic ?? null;
  const focused = focus !== null && focusOff(backlog, focus, focusUnderWay(parts.cloud, stateOf, parts.inSlot)) === null ? focusPick(backlog, focus, held, parts.choose, result, false) : null;
  if (focused) return { kind: "start", story: focused.result.story!, result: focused.result, ...(focused.fallback ? { fallback: focused.fallback } : {}) };
  return result.story ? { kind: "start", story: result.story, result, ...(fallback ? { fallback } : {}) } : { kind: "none", result };
}

/** The reason a story marked last waits while another story can start (`lastPick`). */
export const LAST_WAITS = "last: waits until no other story can start";

/** The `why` of a pick of a story marked last (`lastPick`). */
export const LAST_TAKEN = "last: no other story can start";

/** The reason a cloud-safe story waits for a local slot while another story can start and `cloudCap` is above 0 (`lastPick`). */
export const CLOUD_WAITS = "cloud: waits for the cloud until no other story can start";

/** The `why` of a local slot's pick of a cloud-safe story while `cloudCap` is above 0 (`lastPick`). */
export const CLOUD_TAKEN = "cloud: no other story can start";

/** The reason a story of a parallel epic waits beside `id`, a story of that epic under way, while another story can start (`lastPick`). */
export const parallelWaits = (id: string): string => `parallel epic: waits beside ${id} until no other story can start`;

/** The `why` of a pick of a parallel epic's story beside another of its stories under way (`lastPick`). */
export const PARALLEL_TAKEN = "parallel epic: no other story can start";

/** A pick with what the area preference fell back to, as `areaFirst` gives it. */
type AreaPick = { result: RankedNext; fallback?: AreaFallback };

/** `pick` with `why` led by `lead`, the pass that let its story in. */
function ledBy(pick: AreaPick, lead: string): AreaPick {
  return { ...pick, result: { ...pick.result, why: pick.result.why ? `${lead}; ${pick.result.why}` : lead } };
}

/**
 * A slot's pick with the stories that start only when no other would held back: `choose` (the area preference, or plain
 * rank under `prioritize` `blocking`) with each of them passed over, and while that starts nothing, `choose` again with
 * one more kind let in, its pick's `why` saying so. In the order they are let in:
 * - with `cloudFirst` (`cloudCap` above 0), a cloud-safe story (`cloudSafe`; `CLOUD_WAITS`, `CLOUD_TAKEN`);
 * - a story of a parallel epic beside another of its stories under way (`sibling`; `parallelWaits`, `PARALLEL_TAKEN`);
 * - a story marked last (`queues.md#last-stories`; `LAST_WAITS`, `LAST_TAKEN`).
 *
 * So none of them starts while a story let in before it could, whatever areas that one shares; within a pass, the order
 * `choose` keeps holds. With no pick in any pass, the last pass's result says why.
 */
function lastPick(backlog: Backlog, held: HoldReason, sibling: HoldReason, choose: (exclude: HoldReason) => AreaPick, cloudFirst: boolean): AreaPick {
  const kinds: { waits: HoldReason; taken: string }[] = [
    { waits: (s) => (cloudFirst && cloudSafe(s) ? CLOUD_WAITS : null), taken: CLOUD_TAKEN },
    { waits: sibling, taken: PARALLEL_TAKEN },
    { waits: (s) => (s.last ? LAST_WAITS : null), taken: LAST_TAKEN },
  ];
  // A kind no open story is of needs no pass of its own.
  const waiting = kinds.filter(({ waits }) => backlog.stories.some((s) => s.status !== "done" && waits(s) !== null));
  // A story of two kinds waits for the later one, so that kind's reason is the one it gives.
  const holding = (from: number): HoldReason => (s) => held(s) ?? waiting.slice(from).reduceRight<string | null>((why, kind) => why ?? kind.waits(s), null);
  let pick = choose(holding(0));
  for (const [i, { taken }] of waiting.entries()) {
    if (pick.result.story) return pick;
    pick = choose(holding(i + 1));
    if (pick.result.story) return ledBy(pick, taken);
  }
  return pick;
}

/** The reason a story outside the focus epic waits in the focus pass (`focusPick`). */
export const FOCUS_ONLY = "focus: not the focus epic";

/**
 * Whether a story counts as under way for the focus (`focusOff`): in one of `inSlot`'s slots, in the cloud or claimed
 * by a session build (`cloud`, `elsewhere`'s read of the store), past `todo` (idle off a slot included), or parked or stopped.
 */
export function focusUnderWay(cloud: (s: Story) => string | null, stateOf: (s: Story) => BlockedState, inSlot: ReadonlySet<string> = new Set()): (s: Story) => boolean {
  return (s) => inSlot.has(s.id) || cloud(s) !== null || begun(s.status) || stateOf(s).park !== undefined || stateOf(s).stop !== undefined;
}

/** Whether story `s` is a part of epic `epic` (a file name). */
const inEpic = (s: Story, epic: string): boolean => s.epic !== null && epicFile(s.epic) === epic;

/**
 * Why the focus on epic `focusEpic` (`queues.md#standing-keys`) is off now, before any story's readiness: `no story
 * names it` when no story of the backlog does, `no such epic` when stories name it but its file is gone, or, for an
 * epic that is not parallel, the story of it that is under way (`underWay`: in a slot, idle, stopped, in the cloud,
 * claimed, or parked). Null when the focus pass runs; a parallel epic's runs whatever of it is under way.
 */
export function focusOff(backlog: Backlog, focusEpic: string, underWay: (s: Story) => boolean): string | null {
  const epic = backlog.epics.get(focusEpic as EpicFile);
  if (epic === undefined) return "no story names it";
  if (!epic.found) return "no such epic";
  if (parallelEpic(backlog, focusEpic)) return null;
  const busy = backlog.stories.find((s) => inEpic(s, focusEpic) && s.status !== "done" && underWay(s));
  return busy ? `${busy.id} under way` : null;
}

/**
 * The start the focus epic `focusEpic` gives (`queues.md#standing-keys`): `choose` (the area preference, or plain rank
 * under `prioritize` `blocking`) over the epic's stories alone, each other story held back (`FOCUS_ONLY`) and each
 * story marked last too (`LAST_WAITS`), so a last story still waits while any other story could start; with
 * `cloudFirst` (`cloudCap` above 0) the epic's cloud-safe stories wait for a second pass (`CLOUD_WAITS`), so the focus
 * still goes before the stories outside it. Its `why` names
 * the focus and the story `plain`, the pick without it, that it goes before. Null when `plain` already takes a story of
 * the epic, or when no story of it starts: the focus makes no story ready, so `plain` stands then.
 */
function focusPick(backlog: Backlog, focusEpic: string, held: HoldReason, choose: (exclude: HoldReason) => AreaPick, plain: RankedNext, cloudFirst: boolean): AreaPick | null {
  if (plain.story && inEpic(plain.story, focusEpic)) return null;
  const inFocus: HoldReason = (s) => held(s) ?? (s.last ? LAST_WAITS : null) ?? (inEpic(s, focusEpic) ? null : FOCUS_ONLY);
  const first = cloudFirst ? choose((s) => inFocus(s) ?? (cloudSafe(s) ? CLOUD_WAITS : null)) : null;
  const pass = first?.result.story ? first : choose(inFocus);
  const story = pass.result.story;
  if (!story) return null;
  const why = `focus ${focusEpic}: taking ${story.id}${plain.story ? ` before ${plain.story.id}` : ""}`;
  return { ...pass, result: { ...pass.result, passedOver: [], why: pass.result.why ? `${why}; ${pass.result.why}` : why } };
}

/**
 * What keeps every story of the focus epic `focusEpic` from starting, whatever is under way, for `next` and
 * `--status`: no story names it, its file is gone, its missing priority, its `REFINING` keyword, or `no story of it is
 * ready`. Null when one of its stories is ready: the focus makes none ready that is not.
 */
export function focusBlock(backlog: Backlog, focusEpic: string): string | null {
  const epic = backlog.epics.get(focusEpic as EpicFile);
  if (epic === undefined) return "no story names it";
  if (!epic.found) return "no such epic";
  if (epic.priority === null) return "the epic has no priority";
  if (epic.status !== "READY") return `the epic is ${epic.status ?? "missing its **Status:** keyword"}`;
  return backlog.stories.some((s) => inEpic(s, focusEpic) && readiness(backlog, s).ready) ? null : "no story of it is ready";
}

/**
 * Why the focus epic `focusEpic` gives no start now, for `next`'s last line: why it is off (`focusOff`), what keeps
 * its stories back (`focusBlock`), or else `held beside the stories under way`.
 */
export function focusWaits(backlog: Backlog, focusEpic: string, underWay: (s: Story) => boolean): string {
  return focusOff(backlog, focusEpic, underWay) ?? focusBlock(backlog, focusEpic) ?? "held beside the stories under way";
}

/**
 * Orders stories as `next` ranks their items: by the epic's priority for an epic's story and the story's own for a lone
 * one, no priority last, then by the story's own priority, then the id.
 */
function byItemPriority(backlog: Backlog): (a: Story, b: Story) => number {
  const rank = (s: Story): number => (s.epic === null ? s.priority : (backlog.epics.get(epicFile(s.epic))?.priority ?? null)) ?? Infinity;
  return (a, b) => rank(a) - rank(b) || (a.priority ?? Infinity) - (b.priority ?? Infinity) || a.id.localeCompare(b.id);
}

/**
 * The start `forceNext` names when its story is ready but for its priority (`forceNextWaits`) and `held` gives no
 * reason against it; its `why` names the story `plain`, the pick without it, that it goes before. Null with no
 * `forceNext`, when it is `plain`'s own pick, or when its story waits: `plain` stands then, and `next` says why on its
 * `force next` line.
 */
function forcedPick(backlog: Backlog, forceNext: string | null, held: (s: Story) => string | null, plain: RankedNext): RankedNext | null {
  if (forceNext === null || plain.story?.id === forceNext) return null;
  const story = backlog.stories.find((s) => s.id === forceNext && s.status !== "done");
  if (!story || forceNextWaits(backlog, forceNext, held) !== null) return null;
  const report = { id: story.id, priority: story.priority, status: story.status, blocks: [], unblocks: unblocks(backlog, story.id).length };
  const item = { kind: "story" as const, name: story.id, priority: story.priority, stories: [report] };
  return { story, item, passedOver: [], noPriority: [], why: `force next: taking ${forceNext}${plain.story ? ` before ${plain.story.id}` : ""}` };
}

/**
 * Why story `forceNext` is not what a start takes now: its readiness blocks but a missing priority, its own or its
 * epic's (`cloudReadiness`: the mark is the user's word that the story is to be built, as a priority is), and the reason `held` gives, or `no open story` when no open story has that id. Null when
 * nothing else holds it.
 */
export function forceNextWaits(backlog: Backlog, forceNext: string, held: (s: Story) => string | null = () => null): string | null {
  const story = backlog.stories.find((s) => s.id === forceNext && s.status !== "done");
  if (!story) return "no open story";
  const r = cloudReadiness(backlog, story);
  const blocks = [...(r.ready ? [] : r.blocks.map((b) => b.text)), ...[held(story)].filter((b): b is string => b !== null)];
  return blocks.length ? blocks.join("; ") : null;
}

/**
 * The settings `pickStory` reads, from the runner's settings in the store of `root`: the standing keys `parallel` (its
 * default with no settings), `prioritize` (plain priority order then), `focusEpic` and `cloudCap` (0 then), and the run
 * key `forceNext`.
 */
export function pickSettings(root: string): { parallel: number; prioritize: Prioritize | null; forceNext: string | null; focusEpic: string | null; cloudCap: number } {
  const settings = storedSettings(root, { readOnly: true });
  return { parallel: settings?.parallel ?? DEFAULT_PARALLEL, prioritize: settings?.prioritize ?? null, forceNext: settings?.forceNext ?? null, focusEpic: settings?.focusEpic ?? null, cloudCap: settings?.cloudCap ?? 0 };
}

/** Why no slot starts a story at `parallel` 0 (`queues.md#standing-keys`), as every view of the next story says it. */
export const PARALLEL_ZERO = "parallel 0 starts no story";

/**
 * The runner's room (`queues.md#slots`): `parallel` less the stories in its slots (`inSlots`) and the stories a
 * session build claimed (`claims`, `UnderWay.sessionBuilds`). A free slot starts a story only while it is above 0, and
 * a room below 0 ends nothing: the stories under way run on.
 */
export const roomOf = (parallel: number, inSlots: number, claims: readonly Story[]): number => parallel - inSlots - claims.length;

/**
 * A free slot that starts nothing for want of room, with why, for every view of the next story: at `parallel` 0
 * (`PARALLEL_ZERO`), or once the session builds' `claims` with the `inSlots` stories in slots fill `parallel`, naming
 * them. Null while the room is above 0, and when the stories in slots fill it with no claim, which each view words itself.
 * Its `result` is null, since no pick ran.
 */
export function roomBlock(parallel: number, inSlots: number, claims: readonly Story[]): EmptySlot | null {
  if (parallel === 0) return { kind: "none", result: null, reason: PARALLEL_ZERO };
  if (!claims.length || roomOf(parallel, inSlots, claims) > 0) return null;
  const ids = claims.map((s) => s.id).join(", ");
  return { kind: "none", result: null, reason: inSlots ? `the stories in slots and the session builds (${ids}) fill parallel ${parallel}` : `session builds hold parallel ${parallel} (${ids})` };
}

/**
 * What each of the runner's `parallel` slots holds or would start now: the stories `ctx.busy` first, one slot each
 * (all of them, even past `parallel`), then for each unit of room (`roomOf`, the session builds' `claims` counted) the
 * runner's pick (`pickStory`) with the stories in the slots before it busy, so the slot checks and the area preference
 * count them. At `parallel` 0, or with no room, it lists only the stories busy.
 */
export function fillSlots(backlog: Backlog, ctx: PickContext, claims: readonly Story[]): SlotPick[] {
  const slots: SlotPick[] = ctx.busy.map((story) => ({ kind: "under-way", story }));
  const taken: Story[] = [...ctx.busy];
  while (roomOf(ctx.parallel, slots.length, claims) > 0) {
    const slot = slotPick(pickStory(backlog, { ...ctx, busy: taken }).pick, taken.length ? "no story passes the slot checks" : "no story is ready");
    slots.push(slot);
    if (slot.kind === "story") taken.push(slot.story);
  }
  return slots;
}

/** `queueAhead`'s picks, and the result of the pick that found none ready, null when the list ended otherwise. */
export type QueueAhead = { picks: QueuePick[]; none: RankedNext | null };

/**
 * The next `count` stories after `taken`, in the order the runner would take them one at a time (`pickStory`, with no
 * slot busy): each story of `taken` with no stop, and each story picked, counts as merged (status `done`) before the
 * next pick, so a story `after` one of them comes up once it is. A stopped story never finishes by itself, so it is
 * neither counted as merged nor taken. A refill story ends the list, since the stories it writes are not written yet; so
 * does a pick with none ready. An epic is not counted as landed when its stories are all taken, so a story whose epic
 * waits on it stays blocked.
 */
export function queueAhead(backlog: Backlog, count: number, taken: readonly Story[], ctx: Omit<PickContext, "busy">): QueueAhead {
  const done = new Set(taken.filter((s) => ctx.stateOf(s).stop === undefined).map((s) => s.id));
  const picks: QueuePick[] = [];
  while (picks.length < count) {
    const { pick } = pickStory(asMerged(backlog, done), { ...ctx, busy: [] });
    if (pick.kind === "none") return { picks, none: pick.result };
    const story = backlog.stories.find((s) => s.id === pick.story.id)!;
    picks.push({ kind: "story", story, result: pick.kind === "start" ? pick.result : null });
    if (story.kind === REFILL_KIND) break;
    done.add(story.id);
  }
  return { picks, none: null };
}

/** A story ready in a case of `whenEachEnds` but for its `after` on `by`, a story still under way in that case. */
export type Skipped = { story: Story; by: string };

/**
 * One case of `whenEachEnds`: `now`, the pick of a slot free now (or, with no story in a slot, the one pick); `ends`,
 * what the runner starts when `ends`, a story in a slot, ends; `stopped`, a stopped story, which holds no slot and
 * ends only after `resume` clears its stop, so it has no pick. `skipped` lists each story the case passes over only for an `after` on
 * a story still under way in it.
 */
export type NextCase =
  | { kind: "now"; pick: SlotPick; skipped: Skipped[] }
  | { kind: "ends"; ends: Story; pick: SlotPick; skipped: Skipped[] }
  | { kind: "stopped"; ends: Story };

/**
 * Each `todo` story of `backlog` ready but for an `after` on a story of `still`, the stories still under way, with the
 * first such story: every block it has is such an `after`.
 */
function skippedFor(backlog: Backlog, still: readonly Story[]): Skipped[] {
  if (!still.length) return [];
  const under = new Set<string>(still.map((s) => s.id));
  return backlog.stories.flatMap((story) => {
    if (story.status !== "todo" || under.has(story.id)) return [];
    const r = readiness(backlog, story);
    if (r.ready || !r.blocks.length) return [];
    const by = r.blocks.map((b) => b.on);
    return by.every((id) => id !== undefined && under.has(id)) ? [{ story, by: by[0]! }] : [];
  });
}

/**
 * What the runner starts when each story in a slot ends (`next`, the runner UI's **next** badge): with no story in a
 * slot, one `now` case, the runner's pick now (`pickStory`). Else first a `now` case for each free slot that starts a
 * story (`fillSlots`), or one for the first free slot when none does; then, for each story of `now.inSlot`, its case:
 * the runner's pick with that story counted as merged (status `done`, as `queueAhead` counts it) and every other story
 * in a slot, and each `now` pick, busy, so the slot checks, the area preference, `prioritize` and `after` apply as they
 * will when that slot frees. An idle story (`now.idle`) holds no slot, so the pick of a slot that frees carries it on
 * ahead of any new story, as the runner's does (`pickStory`'s `carry`), and a case's pick is a new story only once
 * every idle story has a slot. A story in the cloud and a session's claim stay under way in every case and have none
 * of their own.
 * Each stopped story (`now.stopped`) has a `stopped` case last, with no slot behind it. A case whose story ends while
 * the others still fill `parallel` slots starts nothing, nor does one whose slot the session builds' claims take
 * (`roomBlock`), nor any at `parallel` 0; with no story in a slot and no room, the one `now` case says why.
 */
export function whenEachEnds(backlog: Backlog, now: UnderWay, ctx: Omit<PickContext, "busy">): NextCase[] {
  const { inSlot, sessionBuilds: claims } = now;
  const under = allUnderWay(now);
  const free = fillSlots(backlog, { ...ctx, busy: inSlot }, claims).slice(inSlot.length);
  const stopped = now.stopped.map((ends): NextCase => ({ kind: "stopped", ends }));
  if (!inSlot.length) {
    const pick = free[0] ?? roomBlock(ctx.parallel, 0, claims);
    invariant(pick !== undefined && pick !== null, `whenEachEnds: no free slot and no room block at parallel ${ctx.parallel}`);
    return [{ kind: "now", pick, skipped: skippedFor(backlog, under) }, ...stopped];
  }
  const starts = free.filter((p) => p.kind === "story");
  const nowStories = starts.map((p) => p.story);
  const nowPicks = starts.length ? starts : free.slice(0, 1);
  const cases: NextCase[] = nowPicks.map((pick) => ({ kind: "now", pick, skipped: skippedFor(backlog, under) }));
  for (const ends of inSlot) {
    const view = asMerged(backlog, new Set([ends.id]));
    const busy = [...inSlot.filter((s) => s !== ends), ...nowStories];
    const full = roomBlock(ctx.parallel, busy.length, claims) ?? (busy.length >= ctx.parallel ? { kind: "none", result: null, reason: "the other stories still fill every slot" } : null);
    const pick: SlotPick = full ?? slotPick(pickStory(view, { ...ctx, busy }).pick, busy.length ? "no story passes the slot checks" : "no story is ready");
    cases.push({ kind: "ends", ends, pick, skipped: skippedFor(view, [...under.filter((s) => s !== ends), ...nowStories]) });
  }
  return [...cases, ...stopped];
}

/**
 * The story in a slot a forecast expects to end first (`next --count`), with why: a `finishing` one, else the one
 * furthest through its phases (its finished phases over its size), ties to the one taken up first (`takenUp`), then to
 * slot order. `inSlot` holds no stopped story (`underWayNow`). Null when none is in a slot.
 */
export function firstToEnd(inSlot: readonly Story[], stateOf: (s: Story) => BlockedState): { story: Story; why: string } | null {
  const first = inSlot[0];
  if (first === undefined) return null;
  if (inSlot.length === 1) return { story: first, why: "the one story in a slot" };
  const progress = (s: Story): number => (s.status === "finishing" ? Infinity : (stateOf(s).finished?.length ?? 0) / Math.max(s.size ?? 1, 1));
  const taken = (s: Story): string => stateOf(s).takenUp ?? "\uffff";
  const order = [...inSlot].sort((a, b) => (progress(a) === progress(b) ? 0 : progress(b) - progress(a)) || taken(a).localeCompare(taken(b)));
  const [head, second] = [order[0]!, order[1]!];
  if (progress(head) !== progress(second)) return { story: head, why: head.status === "finishing" ? "finishing" : "the furthest through its phases" };
  return { story: head, why: taken(head) !== taken(second) ? "taken up first" : "first in slot order" };
}

/**
 * `next --count`'s list (`forecast`): the story in a slot it expects to end first (`firstToEnd`) with why and its
 * case's pick, null with none; the picks; and the result of the pick that found none ready, as `queueAhead` gives it.
 */
export type Forecast = { ends: { story: Story; why: string; pick: SlotPick } | null; picks: QueuePick[]; none: RankedNext | null };

/**
 * The next `count` stories as `next --count` lists them, starting from `whenEachEnds`'s cases so its first pick is
 * always one of `next`'s lines: each `now` case's story, then the pick of the case of the story in a slot expected to
 * end first (`firstToEnd`), then `queueAhead` after every story under way and each of those, all counted as merged.
 * A refill story ends the list. At `parallel` 0 no case starts a story, and the list ends empty: nothing starts until
 * `parallel` is raised. A room the session builds' claims fill is not counted past them: they count as merged too.
 */
export function forecast(backlog: Backlog, now: UnderWay, count: number, ctx: Omit<PickContext, "busy">): Forecast {
  const cases = whenEachEnds(backlog, now, ctx);
  const picks: QueuePick[] = cases.flatMap((c) => (c.kind === "now" && c.pick.kind === "story" ? [c.pick] : []));
  const first = firstToEnd(now.inSlot, ctx.stateOf);
  const endCase = first ? cases.find((c) => c.kind === "ends" && c.ends === first.story) : undefined;
  const ends = first && endCase?.kind === "ends" ? { ...first, pick: endCase.pick } : null;
  if (ctx.parallel === 0) return { ends, picks: [], none: null };
  if (ends?.pick.kind === "story") picks.push(ends.pick);
  const refill = picks.findIndex((p) => p.story.kind === REFILL_KIND);
  if (refill >= 0 || picks.length >= count) return { ends, picks: picks.slice(0, refill >= 0 ? Math.min(refill + 1, count) : count), none: null };
  const rest = queueAhead(backlog, count - picks.length, [...allUnderWay(now), ...picks.map((p) => p.story)], ctx);
  return { ends, picks: [...picks, ...rest.picks], none: rest.none };
}

/**
 * The stories under way at `backlog`'s root as `underWayNow` counts them with the runner's lock `lockStories` and its
 * idle stories `idleIds` (in a slot, idle with none, waiting off one, in the cloud, or claimed by a session build), the
 * cloud's and the claims' read from its store.
 */
export function underWayOf(backlog: Backlog, lockStories: readonly string[], stateOf: (s: Story) => StoryState, idleIds: readonly string[] = []): UnderWay {
  return underWayNow(backlog, lockStories, stateOf, new Set(cloudIds(backlog)), new Set(claimIds(backlog)), new Set(idleIds));
}
