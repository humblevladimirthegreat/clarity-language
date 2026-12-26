// What `npm run run-queue -- --status` prints before the lock's line (docs/meta/procedures/queues.md): the product
// backlog by top-level item in priority order, each open story's stage or status, stop and blocks, a standing epic's
// refill state, and the optimization ledger's open opportunities.
import { existsSync, readFileSync } from "node:fs";

import { assertNever } from "../../src/assert.ts";
import { type Block, cloudReadiness, readiness, shownStop, type Backlog, type Story, type StoryState, type StoryStatus } from "./backlog.ts";
import { BLOCK_KIND_LABELS, itemKind } from "./block-kinds.ts";
import { epicPassesAge, lastRefill, openRefill, REFILL_KIND, refillRefusal, type UrgentSummary, urgentSummary, urgentWords } from "./backlog-standing.ts";
import { type PassesAge, passesWords } from "./check-passes.ts";
import { declaredAreas } from "./backlog-areas.ts";
import { launchBlock } from "./run-story-launch.ts";
import { cloudOf, isHeld, sharingStoryRecords } from "./run-story-cloud.ts";
import { phaseCapOf } from "./run-queue-settings.ts";
import { storedSettings } from "./runner-settings-store.ts";
import { focusBlock, pickSettings, underWayOf, whenEachEnds } from "./backlog-queue.ts";
import { git, type GitRun } from "./git-run.ts";
import { parallelEpic } from "./run-queue-slots.ts";
import { fileDecisions } from "./backlog-decisions.ts";
import { costTotal, type CostTotal } from "./run-queue-state.ts";
import { addCells } from "./calculated-points.ts";
import type { Park } from "./backlog-schemas.ts";
import type { CutMark } from "./backlog-record.ts";
import { decisionLines, parkHead, parkViewOf, runnerIdleIds, storeReads, type StoreReads } from "./runner-status.ts";
import { type EndStep, nextEndStep, storyStage } from "./story-stage.ts";
import { LEDGER_PATH, opportunityLines, parseLedger } from "../optimization-ledger.ts";
import { epicFile, formatPhase, phaseName } from "./plan-paths.ts";

/** The ledger's open opportunities, one line each. */
function openOpportunities(ledgerFile: string): string[] {
  return existsSync(ledgerFile) ? opportunityLines(parseLedger(readFileSync(ledgerFile, "utf8"))) : [];
}

/** The ledger's open opportunities under an `opportunities:` line, or `opportunities: none`. */
export function opportunitySummary(ledgerFile = LEDGER_PATH): string[] {
  const lines = openOpportunities(ledgerFile);
  return lines.length ? ["opportunities:", ...lines.map((l) => `  ${l}`)] : ["opportunities: none"];
}

type Item = { kind: "epic" | "story"; name: string; priority: number | null; created: string | null; stories: Story[] };

const p = (n: number | null): string => (n === null ? "no priority" : `p${n}`);

/** Whether a story with `status` shows in the backlog view: every status but `done`. */
function shown(status: StoryStatus): boolean {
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

/** A `created` time as a number to sort by, older first; an item with none, or with one that is no time, sorts last. */
function age(created: string | null): number {
  const at = created ? Date.parse(created) : NaN;
  return Number.isNaN(at) ? Infinity : at;
}

/**
 * The open top-level items: epics holding an open story, standing epics, and lone stories not done, by priority, then
 * the older `created`, then the name; no priority last. An epic `backlog.epics` does not hold has no priority. Reads only
 * `backlog`: no file and no git.
 */
function openItems(backlog: Backlog): Item[] {
  const items: Item[] = [];
  const epics = new Map<string, Item>();
  for (const s of backlog.stories) {
    if (!shown(s.status)) continue;
    if (s.epic === null) {
      items.push({ kind: "story", name: s.id, priority: s.priority, created: s.created ?? null, stories: [s] });
      continue;
    }
    const name = epicFile(s.epic);
    let item = epics.get(name);
    if (!item) {
      const info = backlog.epics.get(name);
      item = { kind: "epic", name, priority: info?.priority ?? null, created: info?.created ?? null, stories: [] };
      epics.set(name, item);
      items.push(item);
    }
    item.stories.push(s);
  }
  for (const [name, info] of backlog.epics) {
    if (!info.standing || epics.has(name)) continue;
    const item: Item = { kind: "epic", name, priority: info.priority, created: info.created ?? null, stories: [] };
    epics.set(name, item);
    items.push(item);
  }
  items.sort((a, b) => (a.priority ?? Infinity) - (b.priority ?? Infinity) || age(a.created) - age(b.created) || a.name.localeCompare(b.name));
  for (const i of items) i.stories.sort((a, b) => (a.priority ?? Infinity) - (b.priority ?? Infinity) || a.id.localeCompare(b.id));
  return items;
}

/**
 * A standing epic's refill view: its open full refill's id, why a new full refill is refused, and its last refill's
 * outcome; its tagged items (`urgent`, null with none or with no **Source:** line); its urgent refill's open id and
 * refusal (`urgentRefill`, null for an epic with no **Source:** line, which `--urgent` refuses); and how old the last
 * passes of its checks are (`passes`, null for an epic with no **Passes:** line).
 */
export type RefillView = {
  open: string | null;
  refusal: string | null;
  last: { at: string; written: number; auto: number } | null;
  urgent: UrgentSummary | null;
  urgentRefill: { open: string | null; refusal: string | null } | null;
  passes: PassesAge | null;
};

/** Standing epic `item`'s refill view (`standing-epics.md#refill`); null for an item that is not a standing epic. */
function refillView(backlog: Backlog, item: Item): RefillView | null {
  const standing = item.kind === "epic" ? backlog.epics.get(epicFile(item.name))?.standing : undefined;
  if (!standing) return null;
  const last = lastRefill(backlog, item.name);
  return {
    open: openRefill(backlog, item.name)?.id ?? null,
    refusal: refillRefusal(backlog, item.name),
    last: last ? { at: last.at, written: last.written, auto: last.auto } : null,
    urgent: urgentSummary(backlog, item.name),
    urgentRefill:
      standing.source === undefined ? null : { open: openRefill(backlog, item.name, "urgent")?.id ?? null, refusal: refillRefusal(backlog, item.name, "urgent") },
    passes: epicPassesAge(backlog, item.name),
  };
}

/** One open story as the backlog view gives it: its front matter's status, priority, effort and size, its state, readiness and spend. */
export type BacklogStoryView = {
  id: string;
  status: Story["status"];
  priority: number | null;
  /** The effort the story's phase owners run at, its own `effort`; null when it sets none, which the runner stops it for. */
  effort: string | null;
  /** The model the story's phase owners run on, its own `model`; null when it sets none, so they run on the default owner model as `modelOverrides` moves it. */
  model: string | null;
  /** The forecast in phases, null when the story has none. */
  size: number | null;
  /** The next phase to run, null before the first; `rest` when it was started before. */
  phase: string | null;
  rest: boolean;
  stop: { reason: string } | null;
  /** The park on the story itself (`blockers`), null with none or lifted; its epic's park is on the epic's view. */
  park: Park | null;
  /**
   * The open decisions of the story file's own **Open decisions** (its `user decision open` block), each numbered as the
   * file numbers it, so `decide` answers it in the file; empty when it has none or a park of its own, which holds them.
   */
  decisions: Park["decisions"];
  /** Whether its own park is lifted (every decision answered) and it has no stop, so the runner's next pick takes it up. */
  settled: boolean;
  /** `blocks`: each block of a story that is not ready, its text the line `next --explain` prints; empty when it is. */
  ready: boolean;
  blocks: Block[];
  /** The dollars its steps cost (their `total_cost_usd`), and how many steps were recorded with no cost. */
  spent: CostTotal;
  /** Whether it is marked cloud-safe (`"cloud": true`), so the cloud launch may take it. */
  cloudSafe: boolean;
  /** Whether it is marked to reload the runner after it merges (`"reload": true`). */
  reload: boolean;
  /** Whether it is marked to run alone (`"global": true`), only while `parallel` is 1. */
  global: boolean;
  /** The areas of the repo it changes, its own or its epic's (`declaredAreas`); empty with none. */
  areas: string[];
  /** Whether it is marked to skip its retro and optimize (`"skipRetro": true`). */
  skipRetro: boolean;
  /** Whether its record marks it last: the runner starts it only when no other story can start (`slots.md#last-stories`). */
  last: boolean;
  /** Its record's cut (`backlog cut`), null with none. */
  cut: CutMark | null;
  /** Whether its record pauses it (`backlog pause`): held at its next step boundary, its slot freed. */
  paused: boolean;
  /** Ready but for its priority or its epic's (`cloudReadiness`), so the cloud launch may take it if cloud-safe. */
  cloudReady: boolean;
  /**
   * The `cloud` part of its record in the store: `held` while the launch waits on the slot checks (that part's `held`,
   * not the lifecycle's), `running` while it has no stop of its watcher's, `stopped` once it has, held or not; null
   * for a story that is not in the cloud. A record that does not parse is the store's refusal, which `backlogView`
   * throws.
   */
  cloud: "running" | "held" | "stopped" | null;
  /** For a cloud-safe story that is not in the cloud, the slot checks' reason a launch would hold on now; else null. */
  cloudBlock: string | null;
  /** The story it was split from at the phase cap (`"capSplit": true` with a `from`), null for any other story. */
  capSplitFrom: string | null;
};

/** One top-level item: an epic or a lone story, with its open stories in order. */
export type BacklogItemView = {
  kind: "epic" | "story";
  name: string;
  priority: number | null;
  standing: boolean;
  /** An epic whose **Parallel:** line says `yes`: its stories may run in slots at once. False for a lone story. */
  parallel: boolean;
  /** A standing epic's refill view; null for an item that is not a standing epic. */
  refill: RefillView | null;
  /** Set when the item has no priority yet. */
  noPriority: boolean;
  /** An epic's park while it stands (every story of the epic waits on it), null with none and for a lone story. */
  park: Park | null;
  /**
   * An epic's spend over every story of the epic, `done` ones included: its steps' dollars, and how many steps were
   * recorded with no cost plus how many done stories recorded none at all. Null for a lone story.
   */
  spent: CostTotal | null;
  stories: BacklogStoryView[];
};

/**
 * One line of `next` as the runner UI shows it (`whenEachEnds`): `ends`, the story in a slot whose end starts `id`, null
 * for a pick now; `id` null when the case starts nothing, or its story is stopped. `back` marks a story parked mid-run
 * whose park is lifted: the runner takes it up again at its next pick, ahead of any new story (`pickStory`). `why` is
 * the reason a case starts nothing for want of room (`roomBlock`: `parallel 0 starts no story`, or session builds that
 * hold `parallel`), left out for any other case.
 */
export type NextView = { ends: string | null; id: string | null; back?: true; why?: string };

/**
 * The product backlog as `--status` and the runner UI show it: the open top-level items by priority, the ledger's open
 * opportunities, and `next`, what the runner starts when each story in a slot ends, as `next` names it (`nextViews`).
 */
export type BacklogView = { items: BacklogItemView[]; opportunities: string[]; next: NextView[] };

/** The reason a launch of story `id` would hold on now (the slot checks'), or null when it would fire or refuse. */
function holdWhy(backlog: Backlog, id: string): string | null {
  const block = launchBlock(backlog.root, backlog, id, {});
  return block !== null && "hold" in block ? block.hold.why : null;
}

/** The open decisions of a story body's **Open decisions**, as a park holds them: number, text, recommendation, confidence. */
function openFileDecisions(body: string): Park["decisions"] {
  return fileDecisions(body)
    .filter((d) => d.answer === null)
    .map((d) => ({ n: d.n, text: d.text, recommendation: d.recommendation, confidence: d.confidence }));
}

function storyView(backlog: Backlog, story: Story, state: StoryState, reads: StoreReads): BacklogStoryView {
  const r = readiness(backlog, story);
  const stop = shownStop(backlog, story, state);
  const cloud = cloudOf(backlog.root, story.id);
  const park = parkViewOf(reads.blockersOf(story.id, story.epic));
  return {
    id: story.id,
    status: story.status,
    priority: story.priority,
    effort: story.effort ?? null,
    model: story.model ?? null,
    size: story.size,
    phase: state.phase || null,
    rest: !!state.rest,
    stop: stop ? { reason: stop.reason } : null,
    settled: stop === null && reads.lifted(story.id),
    park: park?.on === "story" ? park.park : null,
    decisions: park?.on === "story" ? [] : openFileDecisions(story.body),
    ready: r.ready,
    blocks: r.ready ? [] : r.blocks,
    spent: costTotal(state.spent ?? []),
    cloudSafe: story.cloud === true,
    reload: story.reload === true,
    global: story.global === true,
    areas: declaredAreas(backlog, story) ?? [],
    skipRetro: story.skipRetro === true,
    last: story.last === true,
    cut: story.cut ?? null,
    paused: story.paused !== undefined,
    cloudReady: r.ready || cloudReadiness(backlog, story).ready,
    cloud: cloud === null ? null : cloud.stop !== undefined ? "stopped" : isHeld(cloud) ? "held" : "running",
    cloudBlock: story.cloud === true && cloud === null ? holdWhy(backlog, story.id) : null,
    capSplitFrom: story.capSplit === true && story.from ? story.from : null,
  };
}

/**
 * The open top-level items by priority, each with its open stories, and the ledger's open opportunities. Each story's
 * state is read from the store of `backlog.root` once, so a record that does not parse throws the store's error, which
 * names the record. `run` answers the `next` pick's age of an item with no `created` (real git when left out). `idle`
 * names the stories under way that the running runner holds no slot for, its `idleIds` when left out (`runnerIdleIds`).
 * The cloud and claim checks of every story and pick share one read of the records (`sharingStoryRecords`).
 */
export function backlogView(backlog: Backlog, ledgerFile = LEDGER_PATH, run: GitRun = git, idle?: readonly string[]): BacklogView {
  return sharingStoryRecords(() => {
    const reads = storeReads(backlog.root);
    return viewOf(backlog, ledgerFile, reads, idle ?? runnerIdleIds(backlog, reads), run);
  });
}

/**
 * Each epic's spend by file name, over every story of the epic in `backlog`, done ones included: a story's steps as
 * `costTotal` sums them, and a done story with no step recorded counts as one unpriced.
 */
function epicSpend(backlog: Backlog, reads: StoreReads): Map<string, CostTotal> {
  const spend = new Map<string, CostTotal>();
  for (const s of backlog.stories) {
    if (s.epic === null) continue;
    const name = epicFile(s.epic);
    const sum = spend.get(name) ?? { usd: 0, unpriced: 0, cells: {} };
    const steps = reads.stateOf(s.id).spent ?? [];
    if (!steps.length && s.status === "done") sum.unpriced++;
    const t = costTotal(steps);
    sum.usd += t.usd;
    sum.unpriced += t.unpriced;
    sum.cells = addCells(sum.cells, t.cells);
    spend.set(name, sum);
  }
  return spend;
}

/** `backlogView` over the store as `reads` gives it, so a caller that has read it does not read it again. */
function viewOf(backlog: Backlog, ledgerFile: string, reads: StoreReads, idle: readonly string[], run: GitRun = git): BacklogView {
  const spend = epicSpend(backlog, reads);
  const items = openItems(backlog).map(
    (item): BacklogItemView => ({
      kind: item.kind,
      name: item.name,
      priority: item.priority,
      standing: item.kind === "epic" && !!backlog.epics.get(epicFile(item.name))?.standing,
      parallel: item.kind === "epic" && parallelEpic(backlog, item.name),
      refill: refillView(backlog, item),
      noPriority: item.priority === null,
      park: item.kind === "epic" ? reads.epicPark(item.name) : null,
      spent: item.kind === "epic" ? (spend.get(item.name) ?? { usd: 0, unpriced: 0, cells: {} }) : null,
      stories: item.stories.map((s) => storyView(backlog, s, reads.stateOf(s.id), reads)),
    }),
  );
  return { items, opportunities: openOpportunities(ledgerFile), next: nextViews(backlog, reads, idle, run) };
}

/**
 * What the runner starts when each story in a slot ends, as `next` names it (`whenEachEnds` in backlog-queue.ts, the
 * runner's own pick under its `parallel` and `prioritize` settings), over the stories under way with no runner
 * lock, since the backlog view reads none. A pick now that starts nothing is left out, but for one with no room, which
 * keeps its line with its `why`; a story in a slot keeps its line with `id` null, and its `why` when there is no room.
 * Every story past `todo` counts as in a slot but each of `idle`, the running runner's stories under way
 * with no slot (`runnerIdleIds`), which the pick of a slot that frees carries on ahead of any new story. One whose park
 * is lifted holds none either: the take-up clears a lifted park, so it is next to be continued, a pick now marked
 * `back`, and its own case is dropped; a case that carries it on is marked `back` too.
 */
function nextViews(backlog: Backlog, reads: StoreReads, idle: readonly string[], run: GitRun): NextView[] {
  const stateOf = (s: Story) => reads.stateOf(s.id);
  const cases = whenEachEnds(backlog, underWayOf(backlog, [], stateOf, idle), { stateOf, ...pickSettings(backlog.root), git: run });
  return cases.flatMap((c): NextView[] => {
    if (c.kind === "ends" && reads.lifted(c.ends.id)) return [{ ends: null, id: c.ends.id, back: true }];
    const id = c.kind !== "stopped" && c.pick.kind === "story" ? c.pick.story.id : null;
    const back = id !== null && reads.lifted(id) ? { back: true as const } : {};
    // A none pick with no ranking is `roomBlock`'s: no room under `parallel`.
    const why = c.kind !== "stopped" && c.pick.kind === "none" && c.pick.result === null ? { why: c.pick.reason } : {};
    if (c.kind === "now") return id === null && !("why" in why) ? [] : [{ ends: null, id, ...back, ...why }];
    return [{ ends: c.ends.id, id, ...back, ...why }];
  });
}

/** Whether a story with `status` is under way: `running` or `finishing`. */
function underWay(status: StoryStatus): boolean {
  switch (status) {
    case "running":
    case "finishing":
      return true;
    case "todo":
    case "planned":
    case "done":
      return false;
    default:
      return assertNever(status, "story status");
  }
}

/**
 * The end step a `finishing` story is at, null for any other: the first its state's `spent` does not record
 * (`nextEndStep`), as for an idle story, since the backlog reads no runner lock.
 */
function endStep(story: Story, state: StoryState, skipRetro: boolean): EndStep | null {
  if (story.status !== "finishing") return null;
  return nextEndStep(story.kind === REFILL_KIND, state.spent ?? [], skipRetro);
}

/** What the story lines read of the runner's status: whether it runs, and the ids of its idle stories. */
export type RunnerState = { running: boolean; idle: readonly string[] };

/** A cut as a story line ends it: `, cut (<reason>; rest <rest>[, now][, at phase <p>])`; empty with none. */
function cutText(cut: CutMark | null): string {
  if (cut === null) return "";
  return `, cut (${cut.reason}; rest ${cut.rest}${cut.now ? ", now" : ""}${cut.phase ? `, at phase ${cut.phase}` : ""})`;
}

/**
 * One open story's line, then `ready` or its blocks: a story under way by its stage (`storyStage`, with the end step
 * `step`) and any stop's reason, without the block of its status, which the stage already says and which would read
 * `running` for a story no runner runs; any other by its status, phase and any stop. A story `runner` lists as idle
 * reads as idle (`goes on at <step>`, plus ` on the next launch` while no runner runs), as a lifted park does. A park on the story follows the stop as
 * `, parked (<by>[, phase <p>])`. A story not done that carries `skipRetro` ends with ` (no retro)`, a `todo` one marked
 * last with ` (last)`, and one with areas with ` (areas <a>, <b>)`. A story under way that is cut says so after its
 * park (`cutText`); a paused one's stage says it (`storyStage`).
 */
function storyLine(s: BacklogStoryView, step: EndStep | null, cap: number, runner: RunnerState): string {
  const parked = s.park ? `, ${parkHead(s.park)}` : "";
  const noRetro = s.skipRetro && s.status !== "done" ? " (no retro)" : "";
  const areas = s.areas.length ? ` (areas ${s.areas.join(", ")})` : "";
  const readyOf = (blocks: BacklogStoryView["blocks"]): string => (s.ready ? "; ready" : blocks.length ? `; blocked ${blocks.map((b) => b.text).join("; ")}` : "");
  if (underWay(s.status)) {
    // A lifted park reads `goes on at <phase>`: the runner's next pick, in this launch or the next, takes it up.
    const stage = storyStage({ status: s.status, step, phase: s.phase, size: s.size, cap, rest: s.rest, stop: s.stop, held: null, idle: s.settled || runner.idle.includes(s.id), running: runner.running, cloud: false, paused: s.paused });
    return `  ${s.id}: ${stage.word}${s.stop ? `: ${s.stop.reason}` : ""}${parked}${cutText(s.cut)}${readyOf(s.blocks.filter((b) => b.kind !== "status"))}${noRetro}${areas}`;
  }
  const last = s.last && s.status === "todo" ? " (last)" : "";
  const ready = `${readyOf(s.blocks)}${noRetro}${last}${areas}`;
  const phase = s.phase ? ` at phase ${formatPhase(phaseName(s.phase))}${s.rest ? " (rest)" : ""}` : "";
  const stop = s.stop ? `, stopped: ${s.stop.reason}` : "";
  return `  ${s.id}: ${s.status}${phase}${stop}${parked}${ready}`;
}

/** The focus epic `epic`'s mark on its head in `--status`: `, focus`, and what keeps its stories back when anything does (`focusBlock`). */
function focusText(backlog: Backlog, epic: string): string {
  const block = focusBlock(backlog, epic);
  return `, focus${block === null ? "" : `: ${block}`}`;
}

/**
 * What `--status` prints before the settings' lines: each top-level item and its open stories, and the open
 * opportunities. A parked epic's head and a parked story's line are each followed by the park's decisions, one
 * indented line each (`decisionLines`). `runner` is whether a runner runs and the stories it holds no slot for
 * (`RunnerStatus`), a running runner with none when unknown. Throws as `backlogView` does when a record of the store does not parse.
 */
export function statusLines(backlog: Backlog, ledgerFile = LEDGER_PATH, runner: RunnerState = { running: true, idle: [] }): string[] {
  const reads = storeReads(backlog.root);
  const stateOf = reads.stateOf;
  const view = viewOf(backlog, ledgerFile, reads, runner.running ? runner.idle : []);
  const out: string[] = [];
  const read = storedSettings(backlog.root, { readOnly: true });
  const skipRetro = !!read?.skipRetro;
  const cap = phaseCapOf(read);
  const stories = new Map<string, Story>(backlog.stories.map((s) => [s.id, s]));
  const step = (id: string): EndStep | null => {
    const story = stories.get(id);
    return story ? endStep(story, stateOf(id), skipRetro) : null;
  };
  if (!view.items.length) out.push("no open story");
  for (const item of view.items) {
    // The item's missing priority, else the kind of what holds its stories back, as its runner UI badge names it.
    const kind = itemKind(item);
    const held = item.noPriority ? ", no priority" : kind === null ? "" : `, ${BLOCK_KIND_LABELS[kind]}`;
    const standing = `${item.standing ? ", standing" : ""}${item.parallel ? ", parallel" : ""}`;
    const open = item.refill?.open ? `, open refill ${item.refill.open}` : "";
    const urgent = item.refill?.urgent ? `, ${urgentWords(item.refill.urgent)}` : "";
    const openUrgent = item.refill?.urgentRefill?.open ? `, open urgent refill ${item.refill.urgentRefill.open}` : "";
    const passes = item.refill?.passes ? `, ${passesWords(item.refill.passes)}` : "";
    const last = item.refill?.last ? `, last refill ${item.refill.last.at.slice(0, 10)}: ${item.refill.last.written} written, ${item.refill.last.auto} auto` : "";
    const parked = item.park ? `, ${parkHead(item.park)}` : "";
    const focus = item.kind === "epic" && item.name === read?.focusEpic ? focusText(backlog, item.name) : "";
    const epicHead = `epic ${item.name} (${p(item.priority)}${standing}${focus}): ${item.stories.length} open${open}${urgent}${openUrgent}${passes}${last}${held}${parked}`;
    out.push(item.kind === "epic" ? epicHead : `story ${item.name} (${p(item.priority)})${held ? `:${held.slice(1)}` : ""}`);
    if (item.park) out.push(...decisionLines(item.park, "    "));
    for (const s of item.stories) {
      out.push(storyLine(s, step(s.id), cap, runner));
      if (s.park) out.push(...decisionLines(s.park, "    "));
    }
  }
  const opportunities = view.opportunities.length ? ["opportunities:", ...view.opportunities.map((l) => `  ${l}`)] : ["opportunities: none"];
  return [...out, ...opportunities];
}
