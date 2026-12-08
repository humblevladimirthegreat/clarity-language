// What the runner would take beyond the one story `next` names (`docs/meta/procedures/backlog.md#commands-and-checks`):
// the runner's slots now (`fillSlots`, the stories under way and what each free slot would start, with the slot
// checks against the stories in the other slots) and the queue after them (`queueAhead`, each story taken counted as
// merged before the next is chosen). Pure functions over a loaded backlog; `next --slots` and `next --count` print
// them. The runner's own pick (`QueueRun.pick` in `scripts/run-queue.ts`) does not call this file, so a change to it
// reloads no runner.
import { type Backlog, next, type NextResult, type Story, type StoryState } from "./backlog.ts";
import { parallelBlock, slotBlock } from "./run-queue-slots.ts";

/**
 * One story the runner holds or would take: `underWay` for one a slot already holds, else `next`'s pick, a story or
 * a standing epic's refill, with the `next` result it came from (for `--explain`).
 */
export type QueuePick =
  | { kind: "under-way"; story: Story }
  | { kind: "story"; story: Story; result: NextResult }
  | { kind: "refill"; refill: { epic: string; id: string }; result: NextResult };

/** A free slot `next` found nothing for, with the result that says why. */
export type EmptySlot = { kind: "none"; result: NextResult | null; reason: string };

export type SlotPick = QueuePick | EmptySlot;

/** The reason a story may not be taken now, as `next`'s `exclude` gives it, or null. */
type HoldReason = (s: Story) => string | null;

/**
 * The stories under way, in the order the runner takes them up: those in the runner's lock (`lockStories`, while it
 * runs), then each other story the runner's pick would carry on with, past `todo` or stopped, and not parked.
 * `stateOf` reads a story's state file.
 */
export function underWay(backlog: Backlog, lockStories: readonly string[], stateOf: (s: Story) => StoryState): Story[] {
  const open = backlog.stories.filter((s) => s.status !== "done");
  const byId = new Map(open.map((s) => [s.id, s]));
  const out: Story[] = lockStories.map((id) => byId.get(id)).filter((s): s is Story => s !== undefined);
  for (const s of open) {
    if (out.includes(s)) continue;
    const stop = stateOf(s).stop;
    if ((s.status !== "todo" || stop) && !stop?.parked) out.push(s);
  }
  return out;
}

/**
 * What each of the runner's `parallel` slots holds or would start now, as the runner fills them: the stories `busy`
 * first, one slot each (all of them, even past `parallel`), then for each free slot `next`'s pick with the slot
 * checks against every story in a slot (`slotBlock`), no refill while one is busy, no story beside a refill, and no
 * global story while `parallel` is above 1 (`parallelBlock`).
 * Each held story that waits off a slot (`heldOff`) takes no slot, but counts for the slot checks as one in a slot does.
 * A story `exclude` gives a reason for (one under way in the cloud) is passed over, as plain `next` passes it over.
 */
export function fillSlots(
  backlog: Backlog,
  parallel: number,
  busy: readonly Story[],
  heldOff: readonly Story[] = [],
  exclude: HoldReason = () => null,
): SlotPick[] {
  const slots: SlotPick[] = busy.map((story) => ({ kind: "under-way", story }));
  const held: Story[] = [...busy, ...heldOff];
  while (slots.length < parallel) {
    if (slots.some((s) => s.kind === "refill")) {
      slots.push({ kind: "none", result: null, reason: "no story starts beside a refill" });
      continue;
    }
    const inSlot = new Set(held.map((s) => s.id));
    const result = next(backlog, {
      exclude: (s) => exclude(s) ?? parallelBlock(s, parallel) ?? (inSlot.has(s.id) ? "under way in another slot" : slotBlock(backlog, s, held)),
      refill: held.length ? "a story is under way" : null,
    });
    if (result.story) {
      slots.push({ kind: "story", story: result.story, result });
      held.push(result.story);
    } else if (result.refill) slots.push({ kind: "refill", refill: result.refill, result });
    else slots.push({ kind: "none", result, reason: held.length ? "no story passes the slot checks" : "no story is ready" });
  }
  return slots;
}

/**
 * The next `count` stories after `taken`, in the order the runner would take them one at a time: `taken` and each
 * story picked count as merged (status `done`) before the next pick, so a story `after` one of them comes up once it
 * is. A refill ends the list, since its stories are not written yet; so does a pick with none ready. An epic is not
 * counted as landed when its stories are all taken, so a story whose epic waits on it stays blocked. A story `exclude`
 * gives a reason for (one under way in the cloud) is passed over.
 */
export function queueAhead(backlog: Backlog, count: number, taken: readonly Story[] = [], exclude: HoldReason = () => null): QueuePick[] {
  const done = new Set(taken.map((s) => s.id));
  const out: QueuePick[] = [];
  while (out.length < count) {
    const view: Backlog = { ...backlog, stories: backlog.stories.map((s) => (done.has(s.id) ? { ...s, status: "done" } : s)) };
    const result = next(view, { exclude });
    if (result.refill) {
      out.push({ kind: "refill", refill: result.refill, result });
      break;
    }
    if (!result.story) break;
    const story = backlog.stories.find((s) => s.id === result.story!.id)!;
    out.push({ kind: "story", story, result });
    done.add(story.id);
  }
  return out;
}
