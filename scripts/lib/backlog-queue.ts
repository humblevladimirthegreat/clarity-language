// What the runner picks, and what it would take beyond that (`docs/meta/procedures/backlog.md#commands-and-checks`): the
// runner's own pick (`pickStory`, which `QueueRun.pickNext` in `scripts/run-queue.ts` calls), the runner's slots now
// (`fillSlots`, the stories under way and what each free slot would start) and the queue after the stories under way
// (`queueAhead`, each story taken counted as merged before the next is chosen). Every view of the next story (`next`,
// `next --count`, `next --slots`, the runner UI's `next` badge) goes through `pickStory`, so none can differ from the
// runner's pick; the area preference (`areaFirst`) is part of it. Pure functions over a loaded backlog and its store.
// The stories under way (`underWayNow`) are counted here for them and for a cloud launch's and an interactive claim's
// slot checks.
import { assertNever } from "../../src/assert.ts";
import { type Backlog, type NextResult, type Story, type StoryState, type StoryStatus } from "./backlog.ts";
import { slotAreas } from "./backlog-areas.ts";
import type { Area } from "./story-areas.ts";
import { REFILL_KIND } from "./backlog-standing.ts";
import { DEFAULT_PARALLEL, type Prioritize, readSettings, settingsPath } from "./run-queue-settings.ts";
import { type BlockedState, blockedBy, carried, exceptCloudHolders, parallelBlock, type RankedNext, rankedNext, slotBlock, waitingStories } from "./run-queue-slots.ts";
import { cloudHeldBy, cloudIds } from "./run-story-cloud.ts";
import { claimIds, elsewhere } from "./run-story-claim.ts";

/** The area a fallback pick shares with a story under way, and that story's id (`areaFirst`). */
export type SharedArea = { area: Area; with: string };

/**
 * One story the runner holds or would take: `underWay` for one a slot already holds, else the runner's pick
 * (`pickStory`), with the `rankedNext` result it came from (for `--explain`), null for a story taken up again. A pick
 * the area preference fell back to (`areaFirst`) also has the first pass's result, which passed every ready story
 * over, and the area it shares.
 */
export type QueuePick =
  | { kind: "under-way"; story: Story }
  | { kind: "story"; story: Story; result: RankedNext | null; fallback?: AreaFallback };

/** The first pass of an area preference that found nothing, and the area the pick it fell back to shares (`areaFirst`). */
export type AreaFallback = { firstPass: RankedNext; shares: SharedArea };

/** Whether `pick` is a refill story `next` picked (`standing-epics.md#refill`). */
export const isRefillPick = (pick: SlotPick): boolean => pick.kind === "story" && pick.story.kind === REFILL_KIND;

/** A free slot `next` found nothing for, with the result that says why. */
export type EmptySlot = { kind: "none"; result: RankedNext | null; reason: string };

export type SlotPick = QueuePick | EmptySlot;

/** The reason a story may not be taken now, as `next`'s `exclude` gives it, or null. */
type HoldReason = (s: Story) => string | null;

/**
 * The area preference (`queues.md#slots`): the reason, `area <name>: <id> under way`, a story's areas (`slotAreas`)
 * keep it from the first pass beside the stories `underWay`, naming the first area it shares in `AREAS` order and the
 * first story under way that holds it; null when it shares none. A story under way with no areas holds none.
 */
export function areaBlock(backlog: Backlog, underWay: readonly Story[]): (s: Story) => SharedArea | null {
  const held = new Map<Area, string>();
  for (const u of underWay) for (const area of slotAreas(backlog, u)) if (!held.has(area)) held.set(area, u.id);
  return (s) => {
    for (const area of slotAreas(backlog, s)) if (held.has(area)) return { area, with: held.get(area)! };
    return null;
  };
}

/** The `next --explain` reason of an area the first pass held a story back for. */
export const areaReason = (shared: SharedArea): string => `area ${shared.area}: ${shared.with} under way`;

/**
 * One slot's pick with the area preference (`queues.md#slots`), for the runner's `pickNext` and for `fillSlots` alike:
 * `pick` with `exclude` plus each story whose areas share one with a story `underWay` (`areaBlock`), then, when that
 * finds none, `pick` with `exclude` alone. Priority order holds within each pass, and a slot is never left empty
 * because of areas. A fallback pick carries the first pass's result and the area it shares. With nothing under way,
 * one pass.
 */
export function areaFirst<R extends NextResult>(
  backlog: Backlog,
  underWay: readonly Story[],
  exclude: HoldReason,
  pick: (exclude: HoldReason) => R,
): { result: R; fallback?: { firstPass: R; shares: SharedArea } } {
  if (!underWay.length) return { result: pick(exclude) };
  const shares = areaBlock(backlog, underWay);
  const reason = (s: Story): string | null => {
    const shared = shares(s);
    return shared ? areaReason(shared) : null;
  };
  const firstPass = pick((s) => exclude(s) ?? reason(s));
  if (firstPass.story) return { result: firstPass };
  const result = pick(exclude);
  const shared = result.story ? shares(result.story) : null;
  return shared ? { result, fallback: { firstPass, shares: shared } } : { result };
}

/** The stories under way, as the runner's pick counts them (`queues.md#footprints`); `underWayNow` builds it. */
export type UnderWay = {
  /**
   * In a slot or carried into one, in the order the runner takes them up: the runner's lock's, then each other open
   * story past `todo` or stopped, not parked, not in the cloud, and not waiting.
   */
  inSlot: Story[];
  /** The held stories that wait off a slot (`waitingStories`), at `todo` or past it, each with the story it waits for. */
  waiting: { story: Story; by: string }[];
  /** Each open story with a cloud record, held ones included: never taken up here, it counts for the slot checks. */
  cloud: Story[];
  /** Each open story an interactive session has claimed (`run-story --here`): never taken up here, it counts as one in the cloud does. */
  here: Story[];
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
 * runner's lock (`lockStories`, while it runs) and the ones its pick would carry on with (`inSlot`), the held ones
 * that wait off a slot (`waiting`), the open ones with an id in `cloudIds` (`cloud`; a done story's record left
 * behind counts for nothing), and the open ones an interactive session claimed, with an id in `claimIds` (`here`).
 * `stateOf` reads a story's lifecycle from its record in the store. Every story the runner counts for its slot checks
 * is in one of the four; a held cloud record still lets through a story it waits for (`exceptCloudHolders`).
 */
export function underWayNow(
  backlog: Backlog,
  lockStories: readonly string[],
  stateOf: (s: Story) => StoryState,
  cloudIds: ReadonlySet<string>,
  claimIds: ReadonlySet<string> = new Set(),
): UnderWay {
  const open = backlog.stories.filter((s) => isOpen(s.status));
  const byId = new Map<string, Story>(open.map((s) => [s.id, s]));
  const lock = lockStories.map((id) => byId.get(id)).filter((s): s is Story => s !== undefined);
  const off = (id: string): boolean => cloudIds.has(id) || claimIds.has(id);
  const holds = waitingStories(backlog, new Set(lock.map((s) => s.id)), stateOf);
  const inSlot: Story[] = [...lock];
  for (const s of open) {
    if (inSlot.includes(s) || holds.has(s.id) || off(s.id)) continue;
    const { parked, stop } = blockedBy(s.status, stateOf(s));
    if ((begun(s.status) || stop) && !parked) inSlot.push(s);
  }
  const waiting = open.flatMap((story) => (holds.has(story.id) && !off(story.id) ? [{ story, by: holds.get(story.id)! }] : []));
  return { inSlot, waiting, cloud: open.filter((s) => cloudIds.has(s.id)), here: open.filter((s) => claimIds.has(s.id) && !cloudIds.has(s.id)) };
}

/** Every story in `u`, in a slot, waiting off one, in the cloud, or claimed here. */
export const allUnderWay = (u: UnderWay): Story[] => [...u.inSlot, ...u.waiting.map((w) => w.story), ...u.cloud, ...u.here];

/** What the runner's pick reads besides the backlog (`pickStory`). */
export type PickContext = {
  /** The stories in the runner's own slots, in slot order; none for a pick with no slot busy. */
  busy: readonly Story[];
  /** Each open story's lifecycle as its record holds it, its stop, park and hold included. */
  stateOf: (s: Story) => BlockedState;
  /** The standing keys `parallel` and `prioritize` (`queues.md#standing-keys`). */
  parallel: number;
  prioritize: Prioritize | null;
  /** Whether this pick may clear story `s`'s stop: the runner's `--resume`, for a stop recorded before this launch. None when left out. */
  resumable?: (s: Story) => boolean;
  /** The runner's `--resume`: a story parked before it was taken up comes back once its park is lifted, as one parked mid-run does. */
  resume?: boolean;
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

/** A pick, with what the runner logs and records beside it: the held stories that wait off a slot, and the stopped stories passed over. */
export type PickRead = { pick: StoryPick; waiting: Map<string, string>; stopped: Story[] };

/**
 * The story the runner takes up at its next pick (`queues.md`): first one under way (past `todo`, or stopped) and not
 * in a slot, so a stop or a reload carries on where it was, one with no hold before a held one; then a story parked
 * mid-run whose park is lifted (each decision answered), and with `resume` also one parked before it was taken up;
 * else `rankedNext`'s pick under `prioritize`. A stopped story waits unless `resumable` clears its stop: it is neither
 * carried on nor started. A held story that
 * waits (`waitingStories`) is never taken up, and counts as under way for the slot checks, as do the stories in the
 * cloud or claimed by an interactive session and every story under way outside the slots but a parked one. A story in
 * the cloud or claimed is never taken up. A new
 * story is passed over with its reason when the slot checks hold it back beside a story under way (`slotBlock`: no story
 * beside a refill story, no refill story beside any), or when it is global and `parallel` is above 1
 * (`parallelBlock`); among the rest, a story whose areas are free beside the stories under way comes first
 * (`areaFirst`). A held cloud launch never holds back a story named in its own `by` (`exceptCloudHolders`), so a
 * parked blocker it waits for can still be resumed. Writes nothing.
 */
export function pickStory(backlog: Backlog, ctx: PickContext): PickRead {
  const { busy, stateOf, parallel } = ctx;
  const resumable = ctx.resumable ?? (() => false);
  const inSlot = new Set(busy.map((s) => s.id));
  // A story in the cloud or claimed by an interactive session is never taken up here.
  const cloud = elsewhere(backlog);
  // Each cloud launch that waits on the slot checks (its record's `cloud.held`, not its lifecycle's `held`): its `by`.
  const cloudHeld = cloudHeldBy(backlog);
  const runs = backlog.stories.filter((s) => s.status !== "done" && !inSlot.has(s.id));
  const waiting = waitingStories(backlog, inSlot, stateOf);
  // The stories under way as the launch and `next --slots` count them, the busy slots' first; a parked story is not under way.
  const others = allUnderWay(underWayNow(backlog, [...inSlot], stateOf, new Set(cloudIds(backlog)), new Set(claimIds(backlog)))).filter((s) => !inSlot.has(s.id) && stateOf(s).park === undefined);
  const underWay = [...busy, ...others];
  const stopped = runs.filter((s) => cloud(s) === null && stateOf(s).stop !== undefined && !resumable(s));
  const carry = runs.filter((s) => carried(s.status, stateOf(s).stop, stateOf(s).park) && cloud(s) === null && !waiting.has(s.id) && !stopped.includes(s));
  const under = carry.find((s) => !stateOf(s).held) ?? carry[0];
  if (under) return { pick: { kind: "carry", story: under }, waiting, stopped };
  // A stopped story is never started either: one stopped at `todo` passes `readiness`, and `fill` refuses a stop this pick may not clear.
  const held = (s: Story): string | null =>
    cloud(s) ?? (stopped.includes(s) ? "stopped" : null) ?? parallelBlock(s, parallel) ?? (inSlot.has(s.id) ? "under way in another slot" : waiting.has(s.id) ? `held for ${waiting.get(s.id)}` : slotBlock(backlog, s, exceptCloudHolders(underWay, cloudHeld, s)));
  // A story parked mid-run comes back once each decision of its park is answered, `resume` or not (a stop beside the
  // park still waits for it); one parked before it was taken up comes through `rankedNext`.
  const back = runs.find((s) => stateOf(s).park?.lifted !== undefined && (ctx.resume || s.status !== "todo") && !stopped.includes(s) && held(s) === null);
  if (back) return { pick: { kind: "back", story: back }, waiting, stopped };
  // A story whose areas are free beside the stories under way first, then any.
  const { result, fallback } = areaFirst(backlog, underWay, held, (ex) => rankedNext(backlog, ex, ctx.prioritize));
  return { pick: result.story ? { kind: "start", story: result.story, result, ...(fallback ? { fallback } : {}) } : { kind: "none", result }, waiting, stopped };
}

/**
 * The standing keys `pickStory` reads, from the settings file of `root`: `parallel` (its default with no file, or one
 * that does not parse) and `prioritize` (plain priority order then).
 */
export function pickSettings(root: string): { parallel: number; prioritize: Prioritize | null } {
  const read = readSettings(settingsPath(root));
  const settings = read === null || typeof read === "string" ? null : read;
  return { parallel: settings?.parallel ?? DEFAULT_PARALLEL, prioritize: settings?.prioritize ?? null };
}

/**
 * What each of the runner's `parallel` slots holds or would start now: the stories `ctx.busy` first, one slot each
 * (all of them, even past `parallel`), then for each free slot the runner's pick (`pickStory`) with the stories in the
 * slots before it busy, so the slot checks and the area preference count them. No story is picked beside a refill
 * story picked.
 */
export function fillSlots(backlog: Backlog, ctx: PickContext): SlotPick[] {
  const slots: SlotPick[] = ctx.busy.map((story) => ({ kind: "under-way", story }));
  const taken: Story[] = [...ctx.busy];
  while (slots.length < ctx.parallel) {
    if (slots.some(isRefillPick)) {
      slots.push({ kind: "none", result: null, reason: "no story starts beside a refill" });
      continue;
    }
    const { pick } = pickStory(backlog, { ...ctx, busy: taken });
    if (pick.kind === "none") slots.push({ kind: "none", result: pick.result, reason: taken.length ? "no story passes the slot checks" : "no story is ready" });
    else {
      slots.push({ kind: "story", story: pick.story, result: pick.kind === "start" ? pick.result : null, ...(pick.kind === "start" && pick.fallback ? { fallback: pick.fallback } : {}) });
      taken.push(pick.story);
    }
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
    const view: Backlog = { ...backlog, stories: backlog.stories.map((s) => (done.has(s.id) ? { ...s, status: "done" } : s)) };
    const { pick } = pickStory(view, { ...ctx, busy: [] });
    if (pick.kind === "none") return { picks, none: pick.result };
    const story = backlog.stories.find((s) => s.id === pick.story.id)!;
    picks.push({ kind: "story", story, result: pick.kind === "start" ? pick.result : null });
    if (story.kind === REFILL_KIND) break;
    done.add(story.id);
  }
  return { picks, none: null };
}

/** `nextUp`'s pick, null with none; each story `queueAhead` put before it and `nextUp` passed over, with the story under way it waits on; and the result that found none ready. */
export type NextUp = { pick: QueuePick | null; passed: { story: Story; by: string }[]; none: RankedNext | null };

/**
 * The story to flag as next (`next`, the runner UI's **next** badge): `queueAhead`'s first pick after `underWay` whose
 * `after` names no story still under way, nor one passed over for that. Several runners (another clone's, a cloud
 * session, an interactive claim) may hold the stories under way, and none of them merges on this runner's schedule, so a
 * story that waits on one is never named next: the slots count the stories under way as finished, `after` does not.
 */
export function nextUp(backlog: Backlog, underWay: readonly Story[], ctx: Omit<PickContext, "busy">): NextUp {
  // Room for every open story, and one pick with none open, so the result that found none comes back.
  const open = backlog.stories.filter((s) => s.status !== "done").length;
  const { picks, none } = queueAhead(backlog, Math.max(open, 1), underWay, ctx);
  const waits = new Set<string>(underWay.map((s) => s.id));
  const passed: NextUp["passed"] = [];
  for (const pick of picks) {
    const by = pick.story.after.find((id) => waits.has(id));
    if (by === undefined) return { pick, passed, none: null };
    waits.add(pick.story.id);
    passed.push({ story: pick.story, by });
  }
  return { pick: null, passed, none };
}

/**
 * The stories a forecast counts as finishing before its first pick: every story under way at `root` as `underWayNow`
 * counts them with the runner's lock `lockStories` (in a slot, waiting off one, in the cloud, or claimed here). `queueAhead` leaves
 * out each stopped one.
 */
export function underWayStories(backlog: Backlog, lockStories: readonly string[], stateOf: (s: Story) => StoryState): Story[] {
  return allUnderWay(underWayNow(backlog, lockStories, stateOf, new Set(cloudIds(backlog)), new Set(claimIds(backlog))));
}
