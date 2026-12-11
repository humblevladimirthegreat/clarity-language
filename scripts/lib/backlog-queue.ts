// What the runner would take beyond the one story `next` names (`docs/meta/procedures/backlog.md#commands-and-checks`):
// the runner's slots now (`fillSlots`, the stories under way and what each free slot would start, with the slot
// checks against the stories in the other slots) and the queue after them (`queueAhead`, each story taken counted as
// merged before the next is chosen). Pure functions over a loaded backlog; `next --slots` and `next --count` print
// them. The stories under way (`underWayNow`) are counted here for them and for a cloud launch's slot check. The area
// preference (`areaFirst`) is here too, and the runner's own pick (`pickNext` in `scripts/run-queue.ts`) calls it, so
// the two never differ.
import { assertNever } from "./assert-never.ts";
import { type Backlog, next, type NextResult, type Story, type StoryState, type StoryStatus } from "./backlog.ts";
import { slotAreas } from "./backlog-areas.ts";
import type { Area } from "./story-areas.ts";
import { REFILL_KIND } from "./backlog-standing.ts";
import { blockedBy, exceptCloudHolders, parallelBlock, slotBlock, waitingStories } from "./run-queue-slots.ts";

/** The area a fallback pick shares with a story under way, and that story's id (`areaFirst`). */
export type SharedArea = { area: Area; with: string };

/**
 * One story the runner holds or would take: `underWay` for one a slot already holds, else `next`'s pick, with the
 * `next` result it came from (for `--explain`). A pick the area preference fell back to (`areaFirst`) also has the
 * first pass's result, which passed every ready story over, and the area it shares.
 */
export type QueuePick =
  | { kind: "under-way"; story: Story }
  | { kind: "story"; story: Story; result: NextResult; fallback?: { firstPass: NextResult; shares: SharedArea } };

/** Whether `pick` is a refill story `next` picked (`standing-epics.md#refill`). */
export const isRefillPick = (pick: SlotPick): boolean => pick.kind === "story" && pick.story.kind === REFILL_KIND;

/** A free slot `next` found nothing for, with the result that says why. */
export type EmptySlot = { kind: "none"; result: NextResult | null; reason: string };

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
 * that wait off a slot (`waiting`), and the open ones with an id in `cloudIds` (`cloud`; a done story's record left
 * behind counts for nothing). `stateOf` reads a story's lifecycle from its record in the store. Every story the runner counts for its slot checks
 * is in one of the three; a held cloud record still lets through a story it waits for (`exceptCloudHolders`).
 */
export function underWayNow(backlog: Backlog, lockStories: readonly string[], stateOf: (s: Story) => StoryState, cloudIds: ReadonlySet<string>): UnderWay {
  const open = backlog.stories.filter((s) => isOpen(s.status));
  const byId = new Map<string, Story>(open.map((s) => [s.id, s]));
  const lock = lockStories.map((id) => byId.get(id)).filter((s): s is Story => s !== undefined);
  const holds = waitingStories(backlog, new Set(lock.map((s) => s.id)), stateOf);
  const inSlot: Story[] = [...lock];
  for (const s of open) {
    if (inSlot.includes(s) || holds.has(s.id) || cloudIds.has(s.id)) continue;
    const { parked, stop } = blockedBy(s.status, stateOf(s));
    if ((begun(s.status) || stop) && !parked) inSlot.push(s);
  }
  const waiting = open.flatMap((story) => (holds.has(story.id) && !cloudIds.has(story.id) ? [{ story, by: holds.get(story.id)! }] : []));
  return { inSlot, waiting, cloud: open.filter((s) => cloudIds.has(s.id)) };
}

/** Every story in `u`, in a slot, waiting off one, or in the cloud. */
export const allUnderWay = (u: UnderWay): Story[] => [...u.inSlot, ...u.waiting.map((w) => w.story), ...u.cloud];

/**
 * What each of the runner's `parallel` slots holds or would start now, as the runner fills them: the stories `busy`
 * first, one slot each (all of them, even past `parallel`), then for each free slot `next`'s pick with the slot
 * checks against every story in a slot (`slotBlock`), no refill story while one is busy (`a story is under way`), no
 * story beside a refill story picked, and no
 * global story while `parallel` is above 1 (`parallelBlock`); among those, a story whose areas are free first
 * (`areaFirst`), counting the stories in a slot, waiting off one, and in the cloud.
 * Each held story that waits off a slot (`heldOff`) takes no slot, but counts for the slot checks as one in a slot does.
 * A story `exclude` gives a reason for (one under way in the cloud) is passed over, as plain `next` passes it over.
 * Each story in the cloud (`cloud.stories`) counts for the slot checks too, but holds back no refill, and a held cloud
 * record never holds back a story named in its own `by` (`cloud.heldBy`, as `exceptCloudHolders` reads it).
 */
export function fillSlots(
  backlog: Backlog,
  parallel: number,
  busy: readonly Story[],
  heldOff: readonly Story[] = [],
  exclude: HoldReason = () => null,
  cloud: { stories: readonly Story[]; heldBy: ReadonlyMap<string, readonly string[]> } = { stories: [], heldBy: new Map() },
): SlotPick[] {
  const slots: SlotPick[] = busy.map((story) => ({ kind: "under-way", story }));
  const held: Story[] = [...busy, ...heldOff];
  while (slots.length < parallel) {
    if (slots.some(isRefillPick)) {
      slots.push({ kind: "none", result: null, reason: "no story starts beside a refill" });
      continue;
    }
    const inSlot = new Set(held.map((s) => s.id));
    const refillBlock = held.length ? "a story is under way" : null;
    const slotExclude: HoldReason = (s) =>
      exclude(s) ??
      parallelBlock(s, parallel) ??
      (inSlot.has(s.id) ? "under way in another slot" : s.kind === REFILL_KIND ? refillBlock : slotBlock(backlog, s, exceptCloudHolders([...held, ...cloud.stories], cloud.heldBy, s)));
    const { result, fallback } = areaFirst(backlog, [...held, ...cloud.stories], slotExclude, (ex) => next(backlog, { exclude: ex }));
    if (result.story) {
      slots.push({ kind: "story", story: result.story, result, ...(fallback ? { fallback } : {}) });
      held.push(result.story);
    } else slots.push({ kind: "none", result, reason: held.length ? "no story passes the slot checks" : "no story is ready" });
  }
  return slots;
}

/**
 * The next `count` stories after `taken`, in the order the runner would take them one at a time: `taken` and each
 * story picked count as merged (status `done`) before the next pick, so a story `after` one of them comes up once it
 * is. A refill story ends the list, since the stories it writes are not written yet; so does a pick with none ready. An epic is not
 * counted as landed when its stories are all taken, so a story whose epic waits on it stays blocked. A story `exclude`
 * gives a reason for (one under way in the cloud) is passed over.
 */
export function queueAhead(backlog: Backlog, count: number, taken: readonly Story[] = [], exclude: HoldReason = () => null): QueuePick[] {
  const done = new Set(taken.map((s) => s.id));
  const out: QueuePick[] = [];
  while (out.length < count) {
    const view: Backlog = { ...backlog, stories: backlog.stories.map((s) => (done.has(s.id) ? { ...s, status: "done" } : s)) };
    const result = next(view, { exclude });
    if (!result.story) break;
    const story = backlog.stories.find((s) => s.id === result.story!.id)!;
    out.push({ kind: "story", story, result });
    if (story.kind === REFILL_KIND) break;
    done.add(story.id);
  }
  return out;
}
