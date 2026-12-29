/**
 * A story's size against its run (`planning.md#phases`): its first estimate, phase 1's map forecast, the phases it ran,
 * whether it ran far from its size, and the size the ratio gives a story like it. `resize-candidates` and `size-hint`
 * print from these, and the retro gate and the refinement report read them. Every size change is a record's `sizes`
 * entry (`resize`, `backlog-resize.ts`); a writer's first `size` in the file has none.
 */
import { stateOf, storeFor } from "./backlog-store-for.ts";
import type { SizeChange } from "./backlog-record.ts";
import type { Backlog, Story, StoryState } from "./backlog.ts";
import { declaredAreas } from "./backlog-areas.ts";
import type { Checkout } from "./checkouts.ts";
import { epicFile, phaseName, type StoryId } from "./plan-paths.ts";

/** What the size measures read of one story in the store: its size changes, the phases it ran, and whether it is under way. */
export type SizeFacts = { sizes: readonly SizeChange[]; ran: number | null; busy: boolean };
/** The size facts of a story, by its id. */
export type SizeReader = (id: StoryId) => SizeFacts;

/**
 * The phases a story ran, as the refinement report's `size against spent` counts them: the distinct phases its costs
 * name (a rest phase counts with the phase it goes on), else the phases its plan named; null with neither.
 */
export function phasesRan(state: StoryState): number | null {
  if (state.costs?.length) return new Set(state.costs.map((c) => c.phase)).size;
  return state.phases?.length ?? null;
}

/**
 * A story's first estimate: the old size of its first size change, or the new size that change set when the old was
 * null; with no change, its `size`.
 */
export function firstEstimate(size: number | null, sizes: readonly SizeChange[]): number | null {
  const first = sizes[0];
  if (!first) return size;
  return first.from ?? first.to;
}

/** Phase 1's map forecast: the new size of the first change made in phase 1 of the story's own run; null with none. */
export function mapForecast(sizes: readonly SizeChange[]): number | null {
  const ONE = phaseName("1");
  return sizes.find((c) => c.phase === ONE)?.to ?? null;
}

/** The size a story had when its own run started: what the last change made before the run set, else its first estimate. */
export function sizeAtStart(size: number | null, sizes: readonly SizeChange[]): number | null {
  const inRun = sizes.findIndex((c) => c.phase !== null);
  return (inRun < 0 ? sizes : sizes.slice(0, inRun)).at(-1)?.to ?? firstEstimate(size, sizes);
}

/**
 * Whether a story that ran `ran` phases ran far from its first estimate `first`: they differ by two or more, or `ran`
 * is at least twice `first`. A story with no first estimate, or that ran no phase, never does.
 */
export function ranFar(first: number | null, ran: number | null): boolean {
  if (first === null || ran === null) return false;
  return Math.abs(ran - first) >= 2 || ran >= 2 * first;
}

/**
 * The size the ratio gives a story of size `size`, from a finished story's first estimate `first` and the phases `ran`:
 * `size` times `ran` over `first`, rounded up, at least 1; null when `size` or `first` is missing.
 */
export function ratioSize(size: number | null, first: number | null, ran: number): number | null {
  if (size === null || first === null || first === 0) return null;
  return Math.max(1, Math.ceil((size * ran) / first));
}

/** One size change as `show` prints it: the old and the new size, who and when, the `--after` story, phase 1's mark, and the reason. */
export function sizeChangeText(c: SizeChange): string {
  const after = c.after ? `, after ${c.after.id} (size ${c.after.size ?? "none"}, ran ${c.after.phases ?? "?"})` : "";
  const phase = c.phase === null ? "" : c.phase === phaseName("1") ? ", the map forecast (phase 1)" : `, in phase ${c.phase}`;
  return `${c.from ?? "none"} to ${c.to}, by ${c.by}, ${c.at}${phase}${after}: ${c.reason}`;
}

/**
 * A story's first estimate, the size it started with when a change before its run had moved that, its map forecast and
 * the phases it ran, as `size-hint` and `resize-candidates` print them.
 */
function measureText(s: Story, facts: SizeFacts): string {
  const forecast = mapForecast(facts.sizes);
  const [first, start] = [firstEstimate(s.size, facts.sizes), sizeAtStart(s.size, facts.sizes)];
  return `first estimate ${first ?? "none"}${start === first ? "" : `, size ${start} at the start`}${forecast === null ? "" : `, map forecast ${forecast}`}, ran ${facts.ran ?? "?"}`;
}

/** The story's epic as a line names it: its file name, or `lone`. */
const whereOf = (s: Story): string => (s.epic === null ? "lone" : epicFile(s.epic));

/** A story's part line: the first line of its prose, cut at 80 characters. */
function partOf(s: Story): string {
  const line = s.body.split("\n").find((l) => l.trim())?.trim() ?? "";
  return line.length > 80 ? `${line.slice(0, 79)}…` : line;
}

/**
 * `resize-candidates <id>`: the trigger's verdict on story `id` against its first estimate, its map forecast when phase
 * 1 made one, and the phases it ran; then, when it ran far, each open story of its epic not under way with its size and
 * the size the ratio gives it, and with `all` every other open story not under way, with its epic and part line.
 * Writes nothing.
 */
export function candidatesLines(backlog: Backlog, id: string, all: boolean, read: SizeReader): string[] {
  const s = backlog.stories.find((x) => x.id === id);
  if (!s) throw new Error(`no story \`${id}\``);
  const facts = read(s.id);
  const first = firstEstimate(s.size, facts.sizes);
  const head = `${s.id}: ${measureText(s, facts)}`;
  if (first === null) return [`${head}: no first estimate, so it never runs far from its size`];
  if (facts.ran === null) return [`${head}: it has run no phase`];
  if (!ranFar(first, facts.ran)) return [`${head}: it did not run far from its size`];
  const ran = facts.ran;
  const out = [`${head}: it ran far from its size (${ran > first ? "over" : "under"})`];
  const open = backlog.stories.filter((x) => x.id !== s.id && x.status === "todo" && !read(x.id).busy).sort((a, b) => a.id.localeCompare(b.id));
  const line = (x: Story, more: string): string => `  ${x.id}  size ${x.size ?? "none"}, ratio ${ratioSize(x.size, first, ran) ?? "?"}${more}`;
  const sameEpic = s.epic === null ? [] : open.filter((x) => x.epic !== null && epicFile(x.epic) === epicFile(s.epic!));
  out.push(s.epic === null ? "open stories of its epic: none, it is a lone story" : `open stories of epic ${epicFile(s.epic)}:${sameEpic.length ? "" : " none"}`);
  out.push(...sameEpic.map((x) => line(x, "")));
  if (all) {
    const rest = open.filter((x) => !sameEpic.includes(x));
    out.push(`every other open story:${rest.length ? "" : " none"}`, ...rest.map((x) => line(x, `, ${whereOf(x)}: ${partOf(x)}`)));
  }
  return out;
}

/** Whether two lists of areas hold the same areas. */
const sameAreas = (a: readonly string[] | null, b: readonly string[] | null): boolean => a !== null && b !== null && a.length === b.length && [...a].sort().join() === [...b].sort().join();

/**
 * `size-hint <id>`: the done stories of story `id`'s epic, then those with its areas and its effort, each with its
 * first estimate, its map forecast and the phases it ran, for a writer sizing it (`planning.md#phases`).
 */
export function sizeHintLines(backlog: Backlog, id: string, read: SizeReader): string[] {
  const s = backlog.stories.find((x) => x.id === id);
  if (!s) throw new Error(`no story \`${id}\``);
  const areas = declaredAreas(backlog, s);
  const done = backlog.stories.filter((x) => x.id !== s.id && x.status === "done").sort((a, b) => a.id.localeCompare(b.id));
  const sameEpic = s.epic === null ? [] : done.filter((x) => x.epic !== null && epicFile(x.epic) === epicFile(s.epic!));
  const alike = done.filter((x) => !sameEpic.includes(x) && x.effort === s.effort && sameAreas(declaredAreas(backlog, x), areas));
  const line = (x: Story): string => `  ${x.id}  size ${x.size ?? "none"}, ${measureText(x, read(x.id))}`;
  return [
    `size hint for ${s.id} (size ${s.size ?? "none"}, effort ${s.effort ?? "none"}, areas ${areas?.join(", ") ?? "none"}):`,
    s.epic === null ? "done stories of its epic: none, it is a lone story" : `done stories of epic ${epicFile(s.epic)}:${sameEpic.length ? "" : " none"}`,
    ...sameEpic.map(line),
    `done stories with the same areas and effort:${alike.length ? "" : " none"}`,
    ...alike.map(line),
  ];
}

/** The size facts of the stories of the checkout at `root`, read from its store. */
export function storeSizeReader(root: Checkout): SizeReader {
  const store = storeFor(root);
  return (id) => {
    const record = store.story(id);
    if (!record) return { sizes: [], ran: null, busy: false };
    const busy = record.life.status !== "todo" && record.life.status !== "done" ? true : record.cloud !== undefined || record.sessionBuild !== undefined;
    return { sizes: record.sizes ?? [], ran: phasesRan(stateOf(root, id)), busy };
  };
}
