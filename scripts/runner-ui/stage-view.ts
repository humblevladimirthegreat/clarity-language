/**
 * The runner UI page's stage helpers, with no DOM: what a story card's badge and rows show, the backlog status cell's
 * text, and an epic head's summary, each through `storyStage`. `cards.ts` and `backlog-panel.ts` draw what these return; the tests import this
 * module directly.
 */

import { calculatedPoints, type Cells, formatPoints } from "../lib/calculated-points.ts";
import { type RunStep, slotStage, type Stage } from "../lib/story-stage.ts";
import { type CardRow, heldRow, stopRow } from "./card-row.ts";
import type { CloudState } from "./cloud-view.ts";
import { elapsed } from "./times.ts";
import { type Block, BLOCK_KIND_LABELS, type BlockKind, itemKinds, type KindItem } from "../lib/block-kinds.ts";
import { backlogWhere, type LiveStory } from "./live-stories.ts";
import type { CutView } from "../lib/runner-api.ts";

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
  /** Whether the user paused it (`backlog pause`); absent reads as not. */
  paused?: boolean | undefined;
  /** Whether its pause has `now` (`backlog pause --now`); absent reads as not. */
  pauseNow?: boolean | undefined;
  /** Whether its `running` phase ended partway, as a lowering with `now` ends it; absent reads as not. */
  endedNow?: boolean | undefined;
  /** Its cut (`backlog cut`), null or absent with none. */
  cut?: CutView | null | undefined;
  /** Its handoff's **Landable cut:** line, null or absent with none. */
  landable?: string | null | undefined;
  /** Why it waits in its slot before an agent launch, in the words after *waiting* (`for the driver session`); null or absent when it does not. */
  wait?: string | null | undefined;
};

/** What a story card reads of a story's park: its decisions, each answered or not. */
export type CardPark = { decisions: readonly { answer?: unknown }[] };

/** What steps have cost as the API gives it: their dollars, the same by cell, and how many steps were recorded with no cost. */
export type Spent = { usd: number; unpriced: number; cells?: Cells | undefined };

/** What a backlog status cell and an epic summary read of a backlog story (the API's `BacklogStoryView`). */
export type SummaryStory = { id: string; status: string; size: number | null; spent: Spent };

// ---- Words ----

/**
 * A spend in calculated points, `0.24 pts`, converted from its dollars, with how many steps were recorded with no cost,
 * since the total then falls short.
 */
export function spend(spent: Spent): string {
  const points = formatPoints(calculatedPoints(spent.usd, spent.cells));
  return spent.unpriced > 0 ? `${points} (+${spent.unpriced} unpriced)` : points;
}

/** A stop's reason. A park shows in a row of its own (`parkText`), not on the stop. */
export function stopText(stop: Stop): string {
  return stop.reason;
}

/** The Runner panel's `reload` row for a pending reload: who asked for it (the event's writer) and why. */
export function reloadText(reload: { by: string; reason: string }): string {
  return `asked by ${reload.by} (${reload.reason})`;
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

/** A story card: the stage its badge shows (word, tone and hover title), then its own rows. */
export type StoryCardView = { stage: Stage; rows: CardRow[] };

/** A cut as its card row words it: its reason and where the rest goes, `now` for a cut now, and the phase it was cut at once the runner did. */
export function cutText(cut: CutView): string {
  return `${cut.reason}; rest ${cut.rest}${cut.now ? ", now" : ""}${cut.phase ? `, at phase ${cut.phase}` : ""}`;
}

/**
 * A card for a story under way (in a slot, off a slot, or with no slot when `idle`): its stage, then the rows of its
 * own, its park, stop and hold, what it waits for in its slot (`waiting`, orange: `for the driver session`), its cut (`cutText`, orange) and its handoff's **Landable cut:** line, what a cut would land. The page draws its epic and Done items before them as on every card
 * (`storyFactRows`), with the stage's badge as a `status` row after the epic; the badge's title gives the file's status,
 * and its word the phase, so no row repeats either.
 */
export function storyCardView(slot: CardSlot, idle: boolean, running: boolean): StoryCardView {
  const rows: CardRow[] = [];
  if (slot.park) rows.push(["park", { text: parkText(slot.park), tone: "parked" }]);
  if (slot.stop) rows.push(stopRow(stopText(slot.stop)));
  if (slot.held) rows.push(heldRow([slot.held.by], slot.held.paths.join(", ")));
  if (slot.wait) rows.push(["waiting", { text: slot.wait, tone: "warn" }]);
  if (slot.cut) rows.push(["cut", { text: cutText(slot.cut), tone: "warn", title: `cut by ${slot.cut.by} at ${slot.cut.at}` }]);
  if (slot.landable) rows.push(["landable cut", { text: slot.landable }]);
  return { stage: slotStage(slot, idle, running), rows };
}

/**
 * An idle story card's `why` row: why it holds no slot. While the runner runs with no room left, the story gave up
 * its slot at a phase boundary (a lowered `parallel`, or a reload) and goes on before any new story once there is room:
 * at `parallel` 0 once it is raised, else once a slot frees, or once a session build's claim ends when `claims` (the
 * stories session builds claimed) fill the rest. With room, the runner takes it up at its next pick; with no runner,
 * at the next launch.
 */
export function idleWhyRow(running: boolean, parallel: number, inSlots: number, claims = 0): CardRow {
  if (!running) return ["why", { text: "no runner runs: it goes on at the next launch, before any new story" }];
  const title = "A story gives up its slot at a phase boundary when parallel is lowered below the stories under way, or at a reload";
  if (parallel === 0) return ["why", { text: "parallel is 0: it gave up its slot and goes on before any new story once parallel is raised", title }];
  if (inSlots + claims < parallel) return ["why", { text: "a slot is free: the runner takes it up at its next pick" }];
  if (claims > 0) {
    const slots = `${inSlots} ${inSlots === 1 ? "story in a slot" : "stories in slots"}`;
    const builds = `${claims} ${claims === 1 ? "session build" : "session builds"}`;
    return ["why", { text: `parallel is ${parallel}, and ${slots} and ${builds} fill it: it gave up its slot and goes on before any new story once there is room`, title }];
  }
  const held = `${inSlots} ${inSlots === 1 ? "story holds" : "stories hold"}`;
  return ["why", { text: `parallel is ${parallel} and ${held} its slots: it gave up its slot and goes on before any new story once one frees`, title }];
}

/** A `next` case as the backlog's `next` holds it: the story in a slot whose end it is (null for now), what starts, and why nothing does for want of room. */
export type NextWhy = { ends: string | null; id: string | null; why?: string | undefined };

/** A slot card's `next when this ends` row for its `next` case: the story it starts, or `none`, muted, with the reason when there is no room. */
export function nextEndsRow(next: NextWhy): CardRow {
  if (next.id !== null) return ["next when this ends", { text: next.id }];
  return ["next when this ends", { text: next.why ? `none: ${next.why}` : "none", tone: "muted" }];
}

/**
 * Why the runner starts no story now for want of room, from the backlog's `next` cases (the now case's `why`:
 * `parallel 0 starts no story`), which the page shows as a `next` card with no story; null when it starts one or nothing holds it so.
 */
export function nextNoneWhy(cases: readonly NextWhy[]): string | null {
  return cases.find((c) => c.ends === null && c.id === null && c.why !== undefined)?.why ?? null;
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
 * How long ago `since` was, before `now`, as a card shows it beside the stage badge (`elapsed`): `for <1m`, `for 12m`,
 * `for 1h 05m`, `for 2d 3h`; null with no time, or a time that does not parse.
 */
export function stageAge(since: string | null, now: Date): string | null {
  const age = elapsed(since, now);
  return age === null ? null : `for ${age}`;
}

/** The Runner card's units row: the unit worktrees with a process running and those processes' memory, `none running` for none. */
export function unitsText(units: { running: number; kb: number }): string {
  if (units.running === 0) return "none running";
  return `${units.running} running, ${(units.kb / (1024 * 1024)).toFixed(1)} GB`;
}

// ---- The backlog ----

/**
 * A backlog status cell: the stage word (with its tone and title) of a story under way, as its card shows it
 * (`liveStories`), the file's status of any other; then where it is, `cloud`, `session` or `cloud, held`, when that
 * applies, which the page draws as a badge after the stage's.
 */
export type StatusCell = { word: string; tone: Stage["tone"]; title: string | null; where: string | null };

/**
 * The status cell of a backlog story, `live` when it is under way and `cloud` its cloud run's state; `parked` when it
 * awaits the decisions of a park not yet lifted, its own or its epic's, which reads `awaiting decisions` (pink) in place
 * of its file's status.
 */
export function statusCell(story: Pick<SummaryStory, "status">, live: LiveStory | null, cloud: CloudState, parked = false): StatusCell {
  const where = backlogWhere(live, cloud);
  if (!live && parked) return { word: "awaiting decisions", tone: "park", title: `status: ${story.status}`, where };
  if (!live) return { word: story.status, tone: null, title: null, where };
  return { word: live.stage.word, tone: live.stage.tone, title: live.stage.title, where };
}

/** A status cell's text as it reads: `retro`, `retro (cloud)`, `building (session)`, `planned (cloud, held)`. */
export function statusCellText(cell: StatusCell): string {
  return cell.where === null ? cell.word : `${cell.word} (${cell.where})`;
}

/**
 * The blocks a story's block row shows: all but a missing priority (the `set` input, the **no priority** badge and the
 * divider show that) and its `status` (its status cell shows that).
 */
export function shownBlocks(blocks: readonly Block[]): Block[] {
  return blocks.filter((block) => block.kind !== "priority" && block.kind !== "status");
}

/** A block kind's colour class: `parked` pink, `bad` red, `warn` orange, or none. */
export type KindTone = "parked" | "bad" | "warn" | null;

/**
 * Each kind's colour, on the item's badge and on a block line's chip: a decision the user owes in pink, as a park shows;
 * else the user's to act on in red or orange, else plain.
 */
export const KIND_TONES: Record<BlockKind, KindTone> = {
  decision: "parked",
  broken: "bad",
  incomplete: "warn",
  waiting: null,
  deferred: null,
  priority: null,
  status: null,
};

/** A block line's chip: its kind's label in its kind's colour. */
export function kindChip(kind: BlockKind): { text: string; tone: KindTone } {
  return { text: BLOCK_KIND_LABELS[kind], tone: KIND_TONES[kind] };
}

/** An item's readiness badge: its text, its colour and its title. */
export type ReadinessBadge = { text: string; tone: KindTone; title: string };

/**
 * An item's readiness badge, from the kinds `itemKinds` shows: the most urgent kind's label, in its colour, then each
 * other kind with how many stories it holds back (`needs decision · 2 waiting`); its title the first block of each
 * kind. Null when no kind shows (a ready story or one under way beside stories that only wait, or stories that lack
 * only their own priority, which their `set` inputs show).
 */
export function itemReadiness(item: KindItem): ReadinessBadge | null {
  const kinds = itemKinds(item);
  const head = kinds[0];
  if (head === undefined) return null;
  const label = (kind: BlockKind): string => BLOCK_KIND_LABELS[kind];
  const rest = kinds.slice(1).map((k) => (k.kind === "priority" ? label(k.kind) : `${k.stories} ${label(k.kind)}`));
  const title = kinds.map((k) => `${label(k.kind)}: ${k.first === null ? "the item has no priority, so the runner never picks it" : k.first.text}`);
  return { text: [label(head.kind), ...rest].join(" · "), tone: KIND_TONES[head.kind], title: title.join("\n") };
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
