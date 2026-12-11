/**
 * The runner UI page's stage helpers, with no DOM: what a story card's badge and rows show, the backlog status cell's
 * text, and an epic head's summary, each through `storyStage`. `page.ts` draws what these return; the tests import this
 * module directly.
 */

import { calculatedPoints, formatPoints } from "../lib/calculated-points.ts";
import { type RunStep, type Stage, storyStage } from "../lib/story-stage.ts";
import type { CloudState } from "./cloud-view.ts";
import { backlogWhere, type LiveStory } from "./live-stories.ts";

// ---- The shapes read ----

/** A story's stop as the API gives it: its reason. A park is a field of its own, not a stop. */
export type Stop = { reason: string };

/** What a story card reads of a runner slot (the API's `RunnerSlot`). */
export type CardSlot = {
  epic: string | null;
  status: string | null;
  step: RunStep | null;
  phase: string | null;
  size: number | null;
  cap: number | null;
  /** How many of its Done items its handoff lists as holding, of how many; null or absent with no handoff. */
  done?: { hold: number; total: number } | null | undefined;
  rest: boolean;
  stop: Stop | null;
  park?: CardPark | null | undefined;
  held: { by: string; paths: readonly string[] } | null;
};

/** What a story card reads of a story's park: its decisions, each answered or not. */
export type CardPark = { decisions: readonly { answer?: unknown }[] };

/** What steps have cost as the API gives it: their dollars, and how many steps were recorded with no cost. */
export type Spent = { usd: number; unpriced: number };

/** What a backlog status cell and an epic summary read of a backlog story (the API's `BacklogStoryView`). */
export type SummaryStory = { id: string; status: string; size: number | null; spent: Spent };

// ---- Words ----

/**
 * A spend in calculated points, `0.24 pts`, converted from its dollars, with how many steps were recorded with no cost,
 * since the total then falls short.
 */
function spend(spent: Spent): string {
  const points = formatPoints(calculatedPoints(spent.usd));
  return spent.unpriced > 0 ? `${points} (+${spent.unpriced} unpriced)` : points;
}

/** A stop's reason. A park shows in a row of its own (`parkText`), not on the stop. */
export function stopText(stop: Stop): string {
  return stop.reason;
}

/** A park's row text: how many decisions it waits on, `2 decisions`, then `, 1 answered` once any is answered. */
export function parkText(park: CardPark): string {
  const n = park.decisions.length;
  const answered = park.decisions.filter((decision) => decision.answer !== undefined).length;
  return `${n} decision${n === 1 ? "" : "s"}${answered > 0 ? `, ${answered} answered` : ""}`;
}

// ---- The story card ----

/** A card's Done items row: how many hold of how many, `3 / 7 hold`. */
export function doneText(done: { hold: number; total: number }): string {
  return `${done.hold} / ${done.total} hold`;
}

/**
 * A card row's value, on every card: its text, the class it shows in (`running` green, `warn` orange, `bad` red, `muted`
 * grey), if any, and whether it is a link (a cloud session's).
 */
export type CardText = { text: string; tone?: "muted" | "warn" | "bad" | "running"; link?: true };

/** A card row: its name and its value. */
export type CardRow = [string, CardText];

/** A story card: the stage its badge shows (word, tone and hover title), then its own rows. */
export type StoryCardView = { stage: Stage; rows: CardRow[] };

/**
 * A slot's stage: an `idle` story is under way with no slot (a `no slot` card), and `running` says whether a local
 * runner runs. A running phase reads against the story's size and the phase cap, `P2 of ~3` (`storyStage`).
 */
export function slotStage(slot: CardSlot, idle: boolean, running: boolean): Stage {
  return storyStage({ status: slot.status, step: slot.step, phase: slot.phase, size: slot.size, cap: slot.cap, rest: slot.rest, stop: slot.stop, park: slot.park, held: slot.held, idle, running, cloud: false });
}

/**
 * A card for a story under way (in a slot, off a slot, or with no slot when `idle`): its stage, then the rows of its
 * own, its park, stop and hold. The page draws its epic and Done items before them as on every card
 * (`storyFactRows`), with the stage's badge as a `status` row after the epic; the badge's title gives the file's status,
 * and its word the phase, so no row repeats either.
 */
export function storyCardView(slot: CardSlot, idle: boolean, running: boolean): StoryCardView {
  const rows: CardRow[] = [];
  if (slot.park) rows.push(["park", { text: parkText(slot.park), tone: "warn" }]);
  if (slot.stop) rows.push(["stop", { text: stopText(slot.stop), tone: "bad" }]);
  if (slot.held) rows.push(["held", { text: `for ${slot.held.by}: ${slot.held.paths.join(", ")}`, tone: "warn" }]);
  return { stage: slotStage(slot, idle, running), rows };
}

/**
 * The rows every story card takes from its story's file and handoff, a cloud or a claimed story's included: its epic
 * (`lone story` with none), then its Done items by its handoff (`3 / 7 hold`) when it has one.
 */
export function storyFactRows(story: Pick<CardSlot, "epic" | "done">): CardRow[] {
  const rows: CardRow[] = [["epic", story.epic === null ? { text: "lone story", tone: "muted" } : { text: story.epic }]];
  if (story.done) rows.push(["done items", { text: doneText(story.done) }]);
  return rows;
}

/**
 * How long ago `since` was, before `now`, as a card shows it beside the stage badge: `for <1m`, `for 12m`, `for 1h 05m`,
 * `for 2d 3h`; null with no time, or a time that does not parse.
 */
export function stageAge(since: string | null, now: Date): string | null {
  const at = since === null ? NaN : Date.parse(since);
  if (Number.isNaN(at)) return null;
  const min = Math.max(0, Math.floor((now.getTime() - at) / 60_000));
  if (min < 1) return "for <1m";
  if (min < 60) return `for ${min}m`;
  const hours = Math.floor(min / 60);
  if (hours < 24) return `for ${hours}h ${String(min % 60).padStart(2, "0")}m`;
  return `for ${Math.floor(hours / 24)}d ${hours % 24}h`;
}

/** The Runner card's units row: the unit worktrees with a process running and those processes' memory, `none running` for none. */
export function unitsText(units: { running: number; kb: number }): string {
  if (units.running === 0) return "none running";
  return `${units.running} running, ${(units.kb / (1024 * 1024)).toFixed(1)} GB`;
}

// ---- The backlog ----

/**
 * A backlog status cell: the stage word (with its tone and title) of a story under way, as its card shows it
 * (`liveStories`), the file's status of any other; then where it is, `cloud`, `here` or `cloud, held`, when that
 * applies, which the page draws as a badge after the stage's.
 */
export type StatusCell = { word: string; tone: Stage["tone"]; title: string | null; where: string | null };

/** The status cell of a backlog story, `live` when it is under way and `cloud` its cloud run's state. */
export function statusCell(story: Pick<SummaryStory, "status">, live: LiveStory | null, cloud: CloudState): StatusCell {
  const where = backlogWhere(live, cloud);
  if (!live) return { word: story.status, tone: null, title: null, where };
  return { word: live.stage.word, tone: live.stage.tone, title: live.stage.title, where };
}

/** A status cell's text as it reads: `retro`, `retro (cloud)`, `building (here)`, `planned (cloud, held)`. */
export function statusCellText(cell: StatusCell): string {
  return cell.where === null ? cell.word : `${cell.word} (${cell.where})`;
}

/** A story's own missing priority and its epic's, as `next --explain` words them. */
const PRIORITY_BLOCKS: readonly string[] = ["no priority", "epic has no priority"];

/**
 * The blocks a story's block row shows: all but a missing priority (the `set` input, the **no priority** badge and the
 * divider show that) and its `status` (its status cell shows that).
 */
export function shownBlocks(blocks: readonly string[]): string[] {
  return blocks.filter((block) => !PRIORITY_BLOCKS.includes(block) && !block.startsWith("status "));
}

/** What a backlog item's readiness badge reads of the item. */
export type ReadinessItem = { priority: number | null; stories: readonly { status: string; ready: boolean; blocks: readonly string[] }[] };

/**
 * An item's readiness badge: `no priority` for an item with none, which `next` never picks; `not ready` for one with a
 * priority whose stories are all waiting (`todo`) and none ready, at least one held by a block other than a missing
 * priority; else none (a ready story, a story under way, or stories that lack only their own priority, which their
 * `set` inputs show).
 */
export function itemReadiness(item: ReadinessItem): "no priority" | "not ready" | null {
  if (item.priority === null) return "no priority";
  if (item.stories.length === 0 || item.stories.some((story) => story.status !== "todo" || story.ready)) return null;
  return item.stories.some((story) => shownBlocks(story.blocks).length > 0) ? "not ready" : null;
}

/**
 * One line for an epic's head: its story count, its stories by status (any story in progress, under way or with a
 * file's status past `todo`, counts as `running`: `1 running, 2 todo`), its total forecast phases, `~` before them as an
 * estimate, and its spend in calculated points: `spent`, the server's sum over every story of the epic, done ones
 * included; with none given, the sum over the listed stories.
 */
export function epicSummary(stories: readonly SummaryStory[], live: readonly LiveStory[], spent: Spent | null = null): string {
  if (stories.length === 0) return "no open stories";
  const byStage = new Map<string, number>();
  for (const story of stories) {
    const word = story.status !== "todo" || live.some((s) => s.id === story.id) ? "running" : story.status;
    byStage.set(word, (byStage.get(word) ?? 0) + 1);
  }
  const stages = [...byStage].map(([word, n]) => `${n} ${word}`).join(", ");
  const usd = spent?.usd ?? stories.reduce((sum, story) => sum + story.spent.usd, 0);
  const unpriced = spent?.unpriced ?? stories.reduce((sum, story) => sum + story.spent.unpriced, 0);
  const count = `${stories.length} stor${stories.length === 1 ? "y" : "ies"}`;
  // Each story's size is its forecast in phases; a story with none is counted apart, not as zero.
  const sized = stories.filter((story) => story.size !== null);
  const total = sized.reduce((sum, story) => sum + (story.size ?? 0), 0);
  const unsized = stories.length - sized.length;
  const units = `~${total} unit${total === 1 ? "" : "s"}${unsized ? ` (${unsized} unsized)` : ""}`;
  return `${count} · ${stages} · ${units} · spend ${spend({ usd, unpriced })}`;
}
