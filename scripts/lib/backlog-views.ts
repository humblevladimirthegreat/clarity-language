/** The read-only views of the `backlog` CLI: `next`, `show` and `graph`, as lines. */
import { relative } from "node:path";
import { declaredAreas } from "./backlog-areas.ts";
import { loadFiles } from "./backlog-files.ts";
import { whenEachEnds, cloudPick, type NextCase, forceNextWaits, focusUnderWay, focusWaits, type Skipped, type SlotPick, type PickContext, pickSettings, type QueuePick, type UnderWay, underWayOf, allUnderWay, fillSlots, isRefillPick, queueAhead, forecast, sharedAreasText, PARALLEL_ZERO, roomBlock } from "./backlog-queue.ts";
import type { Park } from "./backlog-schemas.ts";
import { urgentSummary, openRefill, urgentWords } from "./backlog-standing.ts";
import { stateOf, storeFor } from "./backlog-store-for.ts";
import { sizeChangeText } from "./backlog-sizes.ts";
import { type Story, type Backlog, explainNext, readiness, unblocks } from "./backlog.ts";
import { clip } from "./build-output.ts";
import type { Checkout } from "./checkouts.ts";
import { formatPhase, phaseName, storyFile, epicFile } from "./plan-paths.ts";
import { parkOf } from "./run-queue-life.ts";
import type { Parallel } from "./run-queue-settings.ts";
import { OWNER_MODEL } from "./run-queue-state.ts";
import { isRunning, readLock } from "./runner-lock.ts";
import { storedSettings } from "./runner-settings-store.ts";
import { runnerIdleIds, storeReads } from "./runner-status.ts";
import { elsewhere } from "./run-story-claim.ts";
import { cloudCounted } from "./run-story-cloud.ts";
import { cloudCountLine, cloudStopLine } from "../runner-ui/cloud-view.ts";
import { MAIN_BRANCH } from "./this-project.ts";

/** Phase `name` as a view shows it, `P2`. */
const shownPhase = (name: string): string => formatPhase(phaseName(name));

export const md =(name: string): string => (name.endsWith(".md") ? name : `${name}.md`);

export const p = (n: number | null): string => (n === null ? "no priority" : `p${n}`);

/** The story's epic as the output names it: its file name, or `lone`. */
const where = (s: Story): string => (s.epic === null ? "lone" : md(s.epic));

/**
 * `next`: what the runner starts when each story in a slot ends (`whenEachEnds`), one line per case, so every line is
 * the runner's own pick (`pickStory`) for that moment: a free slot's pick first (`now:`), then `when <id> ends:` for
 * each story in a slot, with the area it falls back to and the `prioritize` line when they apply, then a line for each
 * stopped story, which holds no slot. With no story in a slot and none stopped, one bare line, the pick now. `--explain` prints each case's walk under its line, and each story it skips for an
 * `after` on a story still under way. A `forceNext` that no case takes adds a line that says why (`forceNextLine`), and a
 * `focusEpic` no case takes a story of a last line that says why (`focusLine`). While `cloudCap` is above 0, `--explain`
 * ends with the cloud's lines (`cloudExplainLines`).
 */
export function nextLines(backlog: Backlog, explain: boolean): string[] {
  const now = underWayAt(backlog);
  const ctx = pickContext(backlog);
  const cases = whenEachEnds(backlog, now, ctx);
  const only = cases[0];
  const lines = !now.inSlot.length && !now.stopped.length && only?.kind === "now" ? bareLines(backlog, only, explain, now.all.length > 0) : cases.flatMap((c) => caseLines(c, explain));
  const cloud = explain && (ctx.cloudCap ?? 0) > 0 ? cloudExplainLines(backlog, { ...ctx, busy: now.inSlot }) : [];
  return [...lines, ...forceNextLine(backlog, ctx.forceNext ?? null, cases), ...focusLine(backlog, ctx, cases), ...cloud];
}

/**
 * The cloud's lines of `next --explain` while `cloudCap` is above 0: its count against `cloudCap` as the runner counts
 * it (`cloudCounted`: held launches and launches by hand included), with the stories in it that the running runner launched (`cloudCountLine`); then, while
 * the runner runs, why its cloud launches stopped when they have (`cloudStopLine`); else, while the cloud has room,
 * the story the runner's cloud fill launches next (`cloudPick`), or none.
 */
function cloudExplainLines(backlog: Backlog, ctx: PickContext): string[] {
  const cap = ctx.cloudCap ?? 0;
  const ids = cloudCounted(backlog);
  const lock = isRunning(backlog.root).running ? readLock(backlog.root) : null;
  const launched = ids.filter((id) => lock?.cloudLaunched?.includes(id));
  const count = cloudCountLine(ids.length, cap, launched);
  if (lock?.cloudStop) return [count, cloudStopLine(lock.cloudStop.why)];
  if (ids.length >= cap) return [count];
  const pick = cloudPick(backlog, ctx);
  return [count, pick.kind === "start" ? `cloud next: ${pick.story.id} (${where(pick.story)}, ${p(pick.story.priority)})` : "cloud next: none, no cloud-safe story passes the slot checks"];
}

/** The line `next` ends with when the runner's `focusEpic` setting names an epic no case takes a story of: why (`focusWaits`). */
function focusLine(backlog: Backlog, ctx: Omit<PickContext, "busy">, cases: readonly NextCase[]): string[] {
  const focus = ctx.focusEpic ?? null;
  const taken = (s: Story): boolean => s.epic !== null && epicFile(s.epic) === focus;
  if (focus === null || cases.some((c) => c.kind !== "stopped" && c.pick.kind === "story" && taken(c.pick.story))) return [];
  return [`focus ${focus}: ${focusWaits(backlog, focus, focusUnderWay(elsewhere(backlog), ctx.stateOf))}`];
}

/**
 * The lines plain `next` and `next --explain` end with, one per standing epic whose **Source:** file has items tagged
 * urgent while no urgent refill of it has a priority: the count and the oldest's age (`urgentWords`), then the command
 * that writes the urgent refill, or the open one with no priority that waits for one (`standing-epics.md#refill`). A
 * nudge only: the pick above it is the same.
 */
export function urgentLines(backlog: Backlog): string[] {
  return [...backlog.epics.keys()].sort().flatMap((epic) => {
    const u = urgentSummary(backlog, epic);
    const open = openRefill(backlog, epic, "urgent");
    if (u === null || (open !== null && open.priority !== null)) return [];
    return [`${epic}: ${urgentWords(u)}; ${open ? `urgent refill ${open.id} waits for a priority` : `npm run backlog -- refill ${epic} --urgent`}`];
  });
}

/** The line `next` ends with when the runner's `forceNext` setting names a story no case takes: why it waits. */
function forceNextLine(backlog: Backlog, forceNext: string | null, cases: readonly NextCase[]): string[] {
  if (forceNext === null || cases.some((c) => c.kind !== "stopped" && c.pick.kind !== "none" && c.pick.story.id === forceNext)) return [];
  return [`force next ${forceNext} waits: ${forceNextWaits(backlog, forceNext) ?? "held beside the stories under way"}`];
}

/** A story a case skips for an `after` on a story still under way, as `next --explain` prints it. */
const skippedText = (k: Skipped): string => `skipped ${k.story.id}: after ${k.by}, still under way`;

/**
 * `next` with no story in a slot: the pick now, bare; with `--explain`, each story skipped, then the walk that chose it.
 * With none, and stories under way off the slots (`beside`: held, in the cloud or claimed), the slot checks are named.
 */
function bareLines(backlog: Backlog, only: Extract<NextCase, { kind: "now" }>, explain: boolean, beside: boolean): string[] {
  const { pick } = only;
  const open = backlog.stories.some((s) => s.status !== "done");
  const over = explain ? only.skipped.map(skippedText) : [];
  // No room (`roomBlock`): `parallel` 0, or the session builds' claims fill it; no pick ran.
  if (pick.kind === "none" && pick.result === null) return [...over, `now: none, ${pick.reason}`];
  if (pick.kind === "story") {
    if (!explain) return [pickText(pick)];
    if (pick.result === null) return [...over, pickText(pick)];
    return [...over, ...explainNext(pick.result).split("\n"), ...(pick.result.why ? [pick.result.why] : [])];
  }
  const none = pick.kind === "none" ? pick.result : null;
  if (explain && !none) return [...over, "no story is ready"];
  // With nothing open, `--explain` still lists the epics with no priority, standing ones included.
  if (explain && none) return [...over, ...explainNext(none).split("\n").map((l, i) => (i === 0 && !open && l === "no story is ready" ? "no story is open" : l))];
  if (!open) return ["no story is open"];
  return [beside ? "no story passes the slot checks beside the stories under way (`next --explain` says why)" : "no story is ready (`next --explain` says why)"];
}

/**
 * One case of `next` with a story in a slot: its line, `now:` or `when <id> ends:`, then its `prioritize` line, or with
 * `--explain` each story it skips and its walk (`explainLines`), indented under it.
 */
function caseLines(c: NextCase, explain: boolean): string[] {
  if (c.kind === "stopped") return [`when ${c.ends.id} ends: none, ${c.ends.id} is stopped and ends only after \`npm run backlog -- resume ${c.ends.id}\``];
  const head = c.kind === "now" ? "now:" : `when ${c.ends.id} ends:`;
  const { pick } = c;
  const line = pick.kind === "story" ? `${head} ${pickText(pick)}${sharedText(pick)}` : pick.kind === "none" ? `${head} none, ${pick.reason}` : `${head} ${pickText(pick)}`;
  if (!explain) return [line, ...(pick.kind === "story" && pick.result?.why ? [`    ${pick.result.why}`] : [])];
  return [line, ...c.skipped.map((k) => `    ${skippedText(k)}`), ...explainLines(pick)];
}

/** The areas a pick the area preference fell back to shares, as `next` and `next --slots` print them after the pick; empty for any other. */
const sharedText = (pick: SlotPick): string => (pick.kind === "story" && pick.fallback ? `, sharing ${sharedAreasText(pick.fallback.shares)}` : "");

/** What every view of the next story reads besides the stories busy (`pickStory`): each story's record, and the runner's settings `parallel`, `prioritize` and `forceNext`. */
function pickContext(backlog: Backlog): Omit<PickContext, "busy"> {
  return { stateOf: (s) => stateOf(backlog.root, s.id), ...pickSettings(backlog.root) };
}

/** The `next` view of a story the queue takes, as `nextLines` prints it. */
function pickText(pick: QueuePick): string {
  const back = pick.kind !== "story" || pick.result !== null ? "" : pick.carried ? ", carried on" : ", taken up again: its park is lifted";
  return `${pick.story.id} (${where(pick.story)}, ${p(pick.story.priority)})${back}`;
}

/** A story's areas as `show` and `next --slots` print them (`declaredAreas`): `global` for a global story, `none` with none. */
function areasText(backlog: Backlog, s: Story): string {
  if (s.global) return "global";
  const areas = declaredAreas(backlog, s);
  return areas?.length ? areas.join(", ") : "none";
}

/** A slot's story as `next --slots` prints it: `pickText` with its areas. */
const slotText = (backlog: Backlog, pick: QueuePick): string => `${pick.story.id} (${where(pick.story)}, ${p(pick.story.priority)}, areas ${areasText(backlog, pick.story)})`;

/**
 * A pick's `next --explain` walk, indented under its line, then why `prioritize` took a story ahead of priority order, when it did. For
 * a pick the area preference fell back to, the first pass's walk, whose lines name each story it passed over for an
 * area, then the fallback's line.
 */
function explainLines(pick: SlotPick): string[] {
  if (!("result" in pick) || !pick.result) return [];
  const indent = (text: string) => text.split("\n").map((l) => `    ${l}`);
  const why = pick.result.why ? [`    ${pick.result.why}`] : [];
  if (pick.kind !== "story" || !pick.fallback) return [...indent(explainNext(pick.result)), ...why];
  const { firstPass, shares } = pick.fallback;
  return [...indent(explainNext(firstPass)), `    fallback: ${pick.story.id}, the first of those sharing the fewest areas: ${sharedAreasText(shares)} under way`, ...why];
}

/**
 * The stories under way at `root`, as the runner counts them (`underWayNow`): the running runner's lock first, then
 * each story it would carry on, the running runner's stories under way with no slot (`runnerIdleIds`), the ones in the
 * cloud, and the ones claimed by a session build; `all` lists every one.
 */
export function underWayAt(backlog: Backlog): UnderWay & { all: Story[] } {
  const lock = isRunning(backlog.root).running ? (readLock(backlog.root)?.stories ?? []) : [];
  const now = underWayOf(backlog, lock, (s) => stateOf(backlog.root, s.id), runnerIdleIds(backlog, storeReads(backlog.root)));
  return { ...now, all: allUnderWay(now) };
}

/**
 * `next --count` and `next --slots`: with `--slots`, the runner's slots (`parallel` from the flag, else the settings
 * file) and what each holds or would start; then, with `--count N`, the next N stories after those, each counted as
 * merged before the next. With no `--slots`, the list starts from `next`'s cases (`forecast`): each free slot's pick,
 * then the pick of the case of the story in a slot it expects to end first, which a line above the list names. The
 * session builds' claims count against `parallel` (`roomOf`): `--slots` names them, and a line says when no slot is
 * free for want of room (`roomBlock`). At `parallel` 0 the list holds no story, and its last line says why.
 */
export function queueLines(backlog: Backlog, args: { explain: boolean; count: number | null; slots: boolean; parallel: Parallel | null }): string[] {
  const out: string[] = [];
  const now = underWayAt(backlog);
  const ctx = pickContext(backlog);
  let taken = now.all;
  let parallel: number = ctx.parallel;
  if (args.slots) {
    parallel = args.parallel ?? ctx.parallel;
    let source = "--parallel";
    if (args.parallel === null) {
      const settings = storedSettings(backlog.root, { readOnly: true });
      source = settings === null ? "default, no settings in the store" : settings.parallel === null ? "default" : "settings";
    }
    out.push(`parallel ${parallel} (${source})`);
    const slots = fillSlots(backlog, { ...ctx, parallel, busy: now.inSlot }, now.sessionBuilds);
    slots.forEach((slot, i) => {
      const what = slot.kind === "none" ? `free: ${slot.reason}` : slot.kind === "under-way" ? `${slotText(backlog, slot)} under way` : `${slotText(backlog, slot)} next${sharedText(slot)}`;
      out.push(`slot ${i + 1}: ${what}`);
      if (args.explain) out.push(...explainLines(slot));
    });
    for (const story of now.sessionBuilds) out.push(`session build: ${slotText(backlog, { kind: "under-way", story })}, counted against parallel`);
    const full = roomBlock(parallel, now.inSlot.length, now.sessionBuilds);
    if (full) out.push(`no free slot: ${full.reason}`);
    taken = [...slots.flatMap((s) => (s.kind === "under-way" || s.kind === "story" ? [s.story] : [])), ...now.cloud];
    if (slots.some(isRefillPick)) return out;
  } else for (const story of [...now.inSlot, ...now.stopped]) out.push(`under way: ${pickText({ kind: "under-way", story })}`);
  if (args.count === null) return out;
  if (parallel === 0) return [...out, `no story is listed: ${PARALLEL_ZERO}`];
  let ahead: QueuePick[];
  if (args.slots) ahead = queueAhead(backlog, args.count, taken, ctx).picks;
  else {
    const { ends, picks } = forecast(backlog, now, args.count, ctx);
    if (ends) out.push(`assuming ${ends.story.id} ends first (${ends.why})${ends.pick.kind === "none" ? `, which starts nothing: ${ends.pick.reason}` : ""}; after it, every story under way counts as merged`);
    ahead = picks;
  }
  if (args.slots && ahead.length) out.push("then:");
  ahead.forEach((pick, i) => {
    out.push(`${i + 1}. ${pickText(pick)}`);
    if (args.explain) out.push(...explainLines(pick));
  });
  const last = ahead.at(-1);
  if (last && isRefillPick(last)) out.push("the list ends at the refill");
  else if (ahead.length < args.count) out.push(ahead.length ? "then no story is ready" : "no story is ready (`next --explain` says why)");
  return out;
}

/** The ready stories, in the order `next` would take them within each item. */
export function readyLines(backlog: Backlog, epic: string | null): string[] {
  const ready = backlog.stories.filter((s) => (epic === null || (s.epic !== null && md(s.epic) === epic)) && readiness(backlog, s).ready);
  if (!ready.length) return [epic ? `no story of ${epic} is ready` : "no story is ready"];
  ready.sort((a, b) => where(a).localeCompare(where(b)) || (a.priority ?? Infinity) - (b.priority ?? Infinity) || a.id.localeCompare(b.id));
  return ready.map((s) => `${s.id.padEnd(32)} ${p(s.priority).padEnd(5)} ${where(s)}`.trimEnd());
}

/** Who set `priority` and when, as `show` prints it. */
const setBy = (priority: { by: string; at: string }): string => `${priority.by}, ${priority.at}`;

/** A park as `show` prints it under `label`: who raised it and when, whether it is lifted, then each decision's first line with its recommendation, confidence and answer. */
function parkLines(label: string, park: Park): string[] {
  const head = `  ${label} by ${park.by}${park.phase ? ` (${formatPhase(park.phase)})` : ""}, ${park.at}${park.lifted ? `, lifted ${park.lifted}` : ""}`;
  return [
    head,
    ...park.decisions.flatMap((d) => {
      const first = d.text.split("\n")[0]!.trim();
      const recommendation = d.recommendation === null ? "none" : `${d.recommendation}${d.confidence ? ` (${d.confidence})` : ""}`;
      const answer = d.answer ? `${d.answer.text}${d.answer.accepted ? " (accepted)" : ""}, ${d.answer.at}` : "none";
      return [clip(`    ${d.n}. ${first}`), clip(`       recommendation ${recommendation}`), clip(`       answer ${answer}`)];
    }),
  ];
}

/**
 * One story for a reader: its file's fields, what blocks it and what it unblocks, then its record in the store. A
 * record that does not parse throws the store's error.
 */
export function showLines(backlog: Backlog, id: string): string[] {
  const s = backlog.stories.find((x) => x.id === id);
  if (!s) throw new Error(backlog.unparsed.includes(id) ? backlog.problems.find((m) => m.startsWith(`story \`${id}\``)) ?? `story \`${id}\` does not parse` : `no story \`${id}\``);
  const r = readiness(backlog, s);
  const out = [
    `${s.id}: ${s.status}, ${where(s)}, ${p(s.priority)}, size ${s.size ?? "none"}`,
    `  file     ${relative(backlog.root, storyFile(backlog.root, s.id)).replace(/\\/g, "/")}`,
  ];
  const part = s.body.split("\n").find((l) => l.trim());
  if (part) out.push(`  part     ${part.length > 100 ? `${part.slice(0, 99)}…` : part}`);
  if (s.after.length) out.push(`  after    ${s.after.join(", ")}`);
  if (s.related.length) out.push(`  related  ${s.related.join(", ")}`);
  if (s.supersedes?.length) out.push(`  supersedes ${s.supersedes.join(", ")}`);
  if (s.from) out.push(`  from     ${s.from}`);
  if (s.defer_until) out.push(`  deferred until ${s.defer_until}`);
  out.push(`  owner    effort ${s.effort ?? "none"}, model ${s.model ?? `none (${OWNER_MODEL} through \`modelOverrides\`)`}`);
  out.push(`  areas    ${areasText(backlog, s)}${!s.global && !s.areas && declaredAreas(backlog, s) ? ` (epic ${s.epic})` : ""}`);
  out.push(r.ready ? "  ready" : `  blocked  ${r.blocks.map((b) => b.text).join("; ")}`);
  const unblocked = unblocks(backlog, s.id);
  if (unblocked.length) out.push(`  unblocks ${unblocked.join(", ")}`);
  const store = storeFor(backlog.root);
  const epicPark = s.epic ? store.epic(epicFile(s.epic))?.park : undefined;
  const epicLines = epicPark ? parkLines(`epic ${s.epic} parked`, epicPark) : [];
  const record = store.story(s.id);
  if (!record) return [...out, "  record   none: a story with no record is todo, with no priority", ...epicLines];
  const state = stateOf(backlog.root, s.id);
  if (record.priority) out.push(`  set by   ${setBy(record.priority)}`);
  if (record.created) out.push(`  created  ${record.created}`);
  if (record.skipRetro) out.push("  retro    skipped");
  if (record.last) out.push("  last     starts only when no other story can");
  // Each change of its size, oldest first: the first's old size is the writer's first estimate (`backlog-sizes.ts`).
  for (const c of record.sizes ?? []) out.push(clip(`  resized  ${sizeChangeText(c)}`));
  for (const [story, staged] of Object.entries(record.staged)) out.push(`  staged   ${story} ${p(staged.value)}, set by ${setBy(staged)}`);
  if (state.takenUp) out.push(`  taken up ${state.takenUp}`);
  if (state.phase) out.push(`  phase    ${shownPhase(state.phase)}${state.rest ? " (rest)" : ""}${state.phases ? ` of ${state.phases.map(shownPhase).join(", ")}` : ""}`);
  if (state.costs?.length) {
    const units = state.costs.reduce((sum, c) => sum + c.units, 0);
    const phases = new Set(state.costs.map((c) => c.phase)).size;
    out.push(`  spent    ${units} unit${units === 1 ? "" : "s"} in ${phases} phase${phases === 1 ? "" : "s"}`);
  }
  const end = record.life.status === "finishing" ? record.life.end : undefined;
  if (end) out.push(`  merge    ${end.step} begun ${end.at} (${MAIN_BRANCH} ${end.main.slice(0, 12)}, tip ${end.tip.slice(0, 12)})`);
  if (state.held) out.push(`  held     for ${state.held.by} (${state.held.why})${state.held.paths.length ? `: ${state.held.paths.join(", ")}` : ""}`);
  if (state.stop) out.push(`  stopped  ${state.stop.reason} (${state.stop.at})`);
  const park = parkOf(record.life);
  if (park) out.push(...parkLines("parked  ", park));
  return [...out, ...epicLines];
}

/** `show --json`: story `id`'s file fields (`file`), its record (`record`, null when it has none) and its events (`events`), as one JSON object. */
export function showJson(root: Checkout, id: string): string[] {
  const files = loadFiles(root, new Date());
  const file = files.stories.find((s) => s.id === id);
  if (!file) throw new Error(files.unparsed.includes(id) ? files.problems.find((m) => m.startsWith(`story \`${id}\``)) ?? `story \`${id}\` does not parse` : `no story \`${id}\``);
  const store = storeFor(root);
  return [JSON.stringify({ file, record: store.story(file.id), events: store.events({ kind: "story", id: file.id }) }, null, 2)];
}

/** The top-level items: each epic a story names, and each lone story, by priority, then name. */
function topLevel(backlog: Backlog): { name: string; priority: number | null; stories: Story[]; lone: boolean }[] {
  const items = new Map<string, { name: string; priority: number | null; stories: Story[]; lone: boolean }>();
  for (const s of backlog.stories) {
    if (s.epic === null) {
      items.set(`story:${s.id}`, { name: s.id, priority: s.priority, stories: [s], lone: true });
      continue;
    }
    const name = md(s.epic);
    const key = `epic:${name}`;
    if (!items.has(key)) items.set(key, { name, priority: backlog.epics.get(epicFile(name))?.priority ?? null, stories: [], lone: false });
    items.get(key)!.stories.push(s);
  }
  const order = (a: { priority: number | null; name: string }, b: { priority: number | null; name: string }) =>
    (a.priority ?? Infinity) - (b.priority ?? Infinity) || a.name.localeCompare(b.name);
  const list = [...items.values()].sort(order);
  for (const item of list) item.stories.sort((a, b) => order({ priority: a.priority, name: a.id }, { priority: b.priority, name: b.id }));
  return list;
}

function storyMark(backlog: Backlog, s: Story): string {
  if (s.status !== "todo") return s.status;
  return readiness(backlog, s).ready ? "ready" : "todo";
}

export function graphLines(backlog: Backlog, epic: string | null, mermaid: boolean): string[] {
  let items = topLevel(backlog);
  if (epic !== null) items = items.filter((i) => !i.lone && i.name === epic);
  if (!items.length) return [epic ? `no story names ${epic}` : "the backlog has no story"];
  if (mermaid) return mermaidLines(backlog, items);
  const out: string[] = [];
  for (const item of items) {
    if (item.lone) {
      const s = item.stories[0]!;
      out.push(`story ${s.id} (${p(s.priority)}): ${storyMark(backlog, s)}${s.after.length ? `, after ${s.after.join(", ")}` : ""}`);
      continue;
    }
    const info = backlog.epics.get(epicFile(item.name));
    const state = !info?.found ? "no epic file" : (info.status ?? "no Status keyword");
    out.push(`epic ${item.name} (${p(item.priority)}, ${state})`);
    item.stories.forEach((s, i) => {
      const branch = i === item.stories.length - 1 ? "└─" : "├─";
      out.push(`  ${branch} ${s.id.padEnd(32)} ${storyMark(backlog, s).padEnd(7)} ${p(s.priority).padEnd(5)}${s.after.length ? ` after ${s.after.join(", ")}` : ""}`.trimEnd());
    });
  }
  return out;
}

/** A Mermaid flowchart: one subgraph per epic, lone stories outside, an edge from each `after` story to the story it blocks. */
function mermaidLines(backlog: Backlog, items: ReturnType<typeof topLevel>): string[] {
  const node = (id: string): string => `s_${id.replace(/[^A-Za-z0-9_]/g, "_")}`;
  const shown = new Set<string>(items.flatMap((i) => i.stories.map((s) => s.id)));
  const out = ["```mermaid", "flowchart TD"];
  const label = (s: Story) => `  ${node(s.id)}["${s.id}<br/>${storyMark(backlog, s)}"]`;
  items.forEach((item, n) => {
    if (item.lone) out.push(label(item.stories[0]!));
    else {
      out.push(`  subgraph e${n}["${item.name} (${p(item.priority)})"]`);
      for (const s of item.stories) out.push(`  ${label(s)}`);
      out.push("  end");
    }
  });
  for (const item of items)
    for (const s of item.stories)
      for (const dep of s.after) {
        if (!shown.has(dep)) {
          shown.add(dep);
          out.push(`  ${node(dep)}["${dep}"]`);
        }
        out.push(`  ${node(dep)} --> ${node(s.id)}`);
      }
  out.push("```");
  return out;
}
