// Where costly rebases come from (`run-stats --conflicts`): the run merger lines of tmp/state/full-runs.jsonl that
// carry `conflicts` (`rebase-conflicts.ts`, `queues.md#the-run-merger`), ranked by their dollars per path, per pair of
// stories that collided and per pair of their declared areas. Pure: the caller reads the lines and the areas.
import { lineRole, lineStory, type RunLine } from "./full-runs-line.ts";

/** One row of a ranking: the merger dollars of the lines behind it and their count. */
export type Ranked = { key: string; dollars: number; lines: number };
/** A path's row: `lines` and `dollars` from the lines naming it under `paths`; `overlapOnly`, the lines naming it under `overlap` only. */
export type PathRanked = Ranked & { overlapOnly: number };
/** A count of lines and their dollars. */
export type LineTotal = { lines: number; dollars: number };

export type ConflictRanking = {
  paths: PathRanked[];
  /** Unordered pairs, `a + b` sorted: the merger's story and each story under its line's `overlap` entries. */
  stories: Ranked[];
  /** Unordered pairs, `a + b` sorted, of the two stories' declared areas; `none` for a story with none. */
  areas: Ranked[];
  /** The merger lines with `conflicts`, every ranking's source. */
  attributed: LineTotal;
  /** The merger lines with no `conflicts`: written before the field, or a verify fix (`tag` `verify`). */
  unattributed: LineTotal;
};

/** The area a story with no declared areas counts under. */
export const NO_AREA = "none";
const ROLE = "run-merger";

const pairKey = (a: string, b: string): string => (a < b ? `${a} + ${b}` : `${b} + ${a}`);

/** Rows by dollars, then lines, then key; each a line's dollars once per key it names. */
function rank<R extends Ranked>(rows: Map<string, R>): R[] {
  return [...rows.values()].sort((x, y) => y.dollars - x.dollars || y.lines - x.lines || x.key.localeCompare(y.key));
}

function add(rows: Map<string, Ranked>, keys: Set<string>, usd: number): void {
  for (const key of keys) {
    const row = rows.get(key) ?? { key, dollars: 0, lines: 0 };
    row.dollars += usd;
    row.lines++;
    rows.set(key, row);
  }
}

/**
 * The three rankings over the `run-merger` lines of `lines` (other roles skipped). `areasOf` gives a story's declared
 * areas, null when it has none (or is not in the backlog). A line with no `cost_usd` counts as $0.
 */
export function rankConflicts(lines: readonly RunLine[], areasOf: (story: string) => readonly string[] | null): ConflictRanking {
  const paths = new Map<string, PathRanked>();
  const stories = new Map<string, Ranked>();
  const areas = new Map<string, Ranked>();
  const attributed: LineTotal = { lines: 0, dollars: 0 };
  const unattributed: LineTotal = { lines: 0, dollars: 0 };
  const areaList = (story: string): readonly string[] => {
    const a = areasOf(story);
    return a && a.length ? a : [NO_AREA];
  };
  for (const line of lines) {
    if (lineRole(line) !== ROLE) continue;
    const usd = line.cost_usd ?? 0;
    const c = line.conflicts;
    if (!c || line.tag === "verify") {
      unattributed.lines++;
      unattributed.dollars += usd;
      continue;
    }
    attributed.lines++;
    attributed.dollars += usd;
    const named = new Set(c.paths);
    for (const path of named) {
      const row = paths.get(path) ?? { key: path, dollars: 0, lines: 0, overlapOnly: 0 };
      row.dollars += usd;
      row.lines++;
      paths.set(path, row);
    }
    for (const path of new Set(c.overlap.map((o) => o.path).filter((p) => !named.has(p)))) {
      const row = paths.get(path) ?? { key: path, dollars: 0, lines: 0, overlapOnly: 0 };
      row.overlapOnly++;
      paths.set(path, row);
    }
    const merger = lineStory(line);
    const others = new Set(c.overlap.flatMap((o) => o.stories).filter((s) => s !== merger));
    add(stories, new Set([...others].map((s) => pairKey(merger, s))), usd);
    const areaPairs = new Set<string>();
    for (const other of others) for (const a of areaList(merger)) for (const b of areaList(other)) areaPairs.add(pairKey(a, b));
    add(areas, areaPairs, usd);
  }
  return { paths: rank(paths), stories: rank(stories), areas: rank(areas), attributed, unattributed };
}

const usd = (n: number): string => `$${n.toFixed(2)}`;

/** The report's lines: each ranking's first `top` rows (every row when `top` is undefined), then the unattributed line. */
export function formatConflictRanking(r: ConflictRanking, top?: number): string[] {
  const out = [`run merger lines with conflicts: ${r.attributed.lines} (${usd(r.attributed.dollars)})`];
  const block = <R extends Ranked>(title: string, rows: R[], cell: (row: R) => string): void => {
    const shown = top === undefined ? rows : rows.slice(0, top);
    out.push("", `${title}: ${rows.length}${shown.length < rows.length ? `, top ${shown.length}` : ""}`);
    for (const row of shown) out.push(`  ${usd(row.dollars)}  ${cell(row)}  ${row.key}`);
  };
  block("paths, by the dollars of the lines that left them unmerged", r.paths, (p) => `${p.lines} line(s), ${p.overlapOnly} overlap only`);
  block("story pairs", r.stories, (p) => `${p.lines} line(s)`);
  block("area pairs", r.areas, (p) => `${p.lines} line(s)`);
  out.push("", `not attributed (no conflicts, or a verify fix): ${r.unattributed.lines} line(s), ${usd(r.unattributed.dollars)}`);
  return out;
}
