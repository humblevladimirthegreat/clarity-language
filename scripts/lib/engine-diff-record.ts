/**
 * The record and diff logic of `npm run engine-diff` (scripts/engine-diff.ts): what one engine run
 * gave, keyed by kind and sentence, and the differences between two runs, counted by kind.
 * Pure but for `unitRecord` and `unitRecordPath`, which look for the record's file and ask git, through
 * `unitOwner`, whether the checkout is a unit worktree: no engine; the script feeds it.
 */
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { join } from "node:path";

import type { GitRun } from "./git-run.ts";
import { unitOwner } from "./heavy-lock.mjs";

/** The record's file in the checkout at `root`. */
const recordFile = (root: string): string => join(root, "tmp", "state", "engine-diff.json");

/**
 * Where the checkout at `root` reads its record: its own file when it exists; else, in a unit worktree
 * (`unitOwner`), its owner's, which `parent` marks: a save there may still be writing it, so the script
 * reads it only under the owner's lock. Else the own path. `run` runs git (`unitOwner`'s default when left out).
 */
export function unitRecord(root: string, run?: GitRun): { path: string; parent: boolean } {
  const own = recordFile(root);
  if (existsSync(own)) return { path: own, parent: false };
  const owner = unitOwner(root, run);
  return owner ? { path: recordFile(owner.owner), parent: true } : { path: own, parent: false };
}

/** The path of `unitRecord`. */
export const unitRecordPath = (root: string, run?: GitRun): string => unitRecord(root, run).path;

/**
 * What a record holds: a doc example's parse, a same-letter substitution's parse, a reading, a solver verdict, and a
 * round-trip text's realization.
 */
export const RECORD_KINDS = ["parse", "sub", "read", "solve", "realize"] as const;
export type RecordKind = (typeof RECORD_KINDS)[number];

/** One run: per kind, a map from the sentence's key (a short hash of its text) to its value. */
export type EngineRecords = Partial<Record<RecordKind, Map<string, string>>>;

/**
 * The saved file's shape: per kind, key to value; `head` is the HEAD the run ran on, `clean` whether the
 * tree had no tracked change outside `PLAN_ONLY_PATHS` then, and `inputs` its engine-inputs key
 * (`inputsKey`); a record from before them lacks them.
 */
export type SavedRecords = {
  version: 1;
  head?: string;
  clean?: boolean;
  inputs?: string | undefined;
  kinds: Partial<Record<RecordKind, Record<string, string>>>;
};

/** The tree a run ran on: HEAD's sha, whether it had no tracked change outside `PLAN_ONLY_PATHS`, and HEAD's engine-inputs key. */
export type TreeState = { head: string; clean: boolean; inputs?: string };

/**
 * The paths the engines never read, so a change only there keeps a record valid: folders end in `/`, a
 * file is named whole. An allow-list: a path under any other folder, a new one included, re-records (it
 * fails closed).
 */
export const PLAN_ONLY_PATHS = ["docs/plans/", "docs/backlog/", "docs/meta/", ".claude/", "tmp/", "TODO.md"] as const;

/** Whether `path` is one of `PLAN_ONLY_PATHS` or lies under one of its folders. */
const planOnlyPath = (path: string): boolean =>
  PLAN_ONLY_PATHS.some((entry) => (entry.endsWith("/") ? path.startsWith(entry) : path === entry));

/** Whether every path is plan-only (`planOnlyPath`); an empty list is. */
export function planOnly(paths: readonly string[]): boolean {
  return paths.every(planOnlyPath);
}

/**
 * A tree's inputs key: a hash of its entries with the `skipped` paths left out (folders end in `/`, a file is
 * named whole), so two commits that differ only there share a key, on any branch or checkout. `engine-diff`
 * skips `PLAN_ONLY_PATHS`, its engine-inputs key; `verify` skips `REUSABLE_ROOTS` (verify-reuse.ts).
 * `lsTree(dir)` gives the `git ls-tree` lines (`<mode> <type> <sha>\t<name>`) of the commit's folder `dir`
 * ("" for the root, else ending in `/`), or null when git cannot; the key is then null.
 */
export function inputsKey(lsTree: (dir: string) => string[] | null, skipped: readonly string[] = PLAN_ONLY_PATHS): string | null {
  const entries: string[] = [];
  const walk = (dir: string): boolean => {
    const lines = lsTree(dir);
    if (!lines) return false;
    for (const line of lines) {
      const tab = line.indexOf("\t");
      const path = dir + line.slice(tab + 1);
      if (skipped.includes(`${path}/`) || skipped.includes(path)) continue;
      if (!skipped.some((prefix) => prefix.startsWith(`${path}/`))) entries.push(`${line.slice(0, tab)}\t${path}`);
      else if (!walk(`${path}/`)) return false;
    }
    return true;
  };
  return walk("") ? createHash("sha1").update(entries.join("\n")).digest("hex") : null;
}

/** Whether `saved` ran on the engine inputs `tree` holds: both clean, and the same HEAD or the same inputs key. */
function sameInputs(saved: SavedRecords, tree: TreeState): boolean {
  if (saved.clean !== true || !tree.clean) return false;
  return saved.head === tree.head || (saved.inputs !== undefined && saved.inputs === tree.inputs);
}

/** Values longer than this are hashed, so the saved file stays small. */
const LONG = 40;

/** A short stable hash (12 hex digits of SHA-1). */
export function shortHash(text: string): string {
  return createHash("sha1").update(text).digest("hex").slice(0, 12);
}

/** The key a sentence is filed under. */
export const sentenceKey = (text: string): string => shortHash(text);

/** `text`, or `#` and its hash when it is long. */
export function compact(text: string): string {
  return text.length > LONG ? `#${shortHash(text)}` : text;
}

/** A parse outcome: `accept <gloss>` (the gloss compacted) or `reject <rejection id>` (`error` when the throw names none). */
export function parseValue(outcome: { gloss: string } | { rejection: string }): string {
  return "gloss" in outcome ? `accept ${compact(outcome.gloss)}` : `reject ${outcome.rejection}`;
}

/** A reading or solver outcome: the printed text compacted, or `error <first line>` compacted. */
export function textValue(outcome: { text: string } | { error: string }): string {
  return "text" in outcome ? compact(outcome.text) : `error ${compact(outcome.error)}`;
}

/**
 * A realize outcome: `realized <spelling> = <gloss>` (each compacted), `gap <kind> <key>` (the key compacted), or
 * `error <first line>` compacted.
 */
export function realizeValue(outcome: { ageben: string; gloss: string } | { gap: { kind: string; key: string } } | { error: string }): string {
  if ("gap" in outcome) return `gap ${outcome.gap.kind} ${compact(outcome.gap.key)}`;
  if ("error" in outcome) return `error ${compact(outcome.error)}`;
  return `realized ${compact(outcome.ageben)} = ${compact(outcome.gloss)}`;
}

/** A realize difference's class: the outcome changed, or within `realized`, which of spelling and gloss changed. */
function realizeClass(before: string, after: string): string {
  const was = before.split(" ")[0];
  const now = after.split(" ")[0];
  if (was !== now) return `realize: ${was} to ${now}`;
  if (was !== "realized") return `realize: ${was} changed`;
  const halves = (value: string): string[] => {
    const body = value.slice("realized ".length);
    const at = body.indexOf(" = ");
    return at < 0 ? [body, ""] : [body.slice(0, at), body.slice(at + 3)];
  };
  const [spellingWas, glossWas] = halves(before);
  const [spellingNow, glossNow] = halves(after);
  if (spellingWas !== spellingNow && glossWas !== glossNow) return "realize: spelling and gloss changed";
  return spellingWas !== spellingNow ? "realize: spelling changed" : "realize: gloss changed";
}

/** The class of one difference within a kind. */
export function differenceClass(kind: RecordKind, before: string | undefined, after: string | undefined): string {
  if (before === undefined) return `${kind}: added`;
  if (after === undefined) return `${kind}: removed`;
  if (kind === "realize") return realizeClass(before, after);
  if (kind === "parse" || kind === "sub") {
    const was = before.split(" ")[0];
    const now = after.split(" ")[0];
    if (was !== now) return `${kind}: ${was} to ${now}`;
    return was === "accept" ? `${kind}: gloss changed` : `${kind}: rejection changed`;
  }
  const wasError = before.startsWith("error ");
  const nowError = after.startsWith("error ");
  if (wasError !== nowError) return `${kind}: ${wasError ? "error to output" : "output to error"}`;
  return wasError ? `${kind}: error changed` : `${kind}: output changed`;
}

export type Difference = { cls: string; kind: RecordKind; key: string; text?: string | undefined; before?: string | undefined; after?: string | undefined };

/**
 * Every difference between a saved run and a new one, over the kinds the new run has. `texts` maps
 * a key back to its sentence, for the report (a removed sentence shows its key only).
 */
export function diffRecords(saved: EngineRecords, now: EngineRecords, texts: Map<string, string> = new Map()): Difference[] {
  const out: Difference[] = [];
  for (const kind of RECORD_KINDS) {
    const after = now[kind];
    if (!after) continue;
    const before = saved[kind] ?? new Map<string, string>();
    const keys = new Set([...before.keys(), ...after.keys()]);
    for (const key of [...keys].sort()) {
      const was = before.get(key);
      const is = after.get(key);
      if (was === is) continue;
      out.push({ cls: differenceClass(kind, was, is), kind, key, text: texts.get(key), before: was, after: is });
    }
  }
  return out;
}

/** One line for a difference: the class, the sentence (or its key), and the two values. */
export function differenceLine(d: Difference): string {
  return `${d.cls} | ${d.text ?? `key ${d.key}`} | ${d.before ?? "-"} -> ${d.after ?? "-"}`;
}

/** The summary: total, then a count per class with up to `examples` lines each, classes by count. */
export function summarize(differences: Difference[], examples = 5): string[] {
  const byClass = new Map<string, Difference[]>();
  for (const d of differences) byClass.set(d.cls, [...(byClass.get(d.cls) ?? []), d]);
  const out = [`${differences.length} difference${differences.length === 1 ? "" : "s"}`];
  const classes = [...byClass.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
  for (const [cls, list] of classes) {
    out.push(`${cls}: ${list.length}`);
    for (const d of list.slice(0, examples)) out.push(`  ${differenceLine(d)}`);
  }
  return out;
}

/**
 * The saved shape of a run on `tree`; `base` keeps the kinds this run did not make (a `--only` save).
 * The record names `tree` only when every kind it holds ran on it: a run of every kind, or a run of
 * some kinds over a base from the same engine inputs (`sameInputs`). Otherwise it names no `head`, and
 * is never reused.
 */
export function toSaved(records: EngineRecords, base?: SavedRecords, tree?: TreeState): SavedRecords {
  const kinds: SavedRecords["kinds"] = { ...(base?.kinds ?? {}) };
  let whole = true;
  for (const kind of RECORD_KINDS) {
    const map = records[kind];
    if (map) kinds[kind] = Object.fromEntries([...map.entries()].sort((a, b) => a[0].localeCompare(b[0])));
    else if (kinds[kind]) whole = false;
  }
  const sameTree = whole || (tree !== undefined && base !== undefined && sameInputs(base, tree));
  if (!tree || !sameTree) return { version: 1, kinds };
  return { version: 1, head: tree.head, clean: tree.clean, ...(tree.inputs ? { inputs: tree.inputs } : {}), kinds };
}

/**
 * Whether `--save --reuse` keeps `saved` instead of running: it ran on the engine inputs `tree` holds
 * (`sameInputs`: both clean, and the same HEAD or the same inputs key) and holds every kind in `kinds`.
 * A record with no `head` is never reused.
 */
export function reusable(saved: SavedRecords | undefined, tree: TreeState, kinds: readonly RecordKind[]): boolean {
  if (!saved?.head || !sameInputs(saved, tree)) return false;
  return kinds.every((kind) => saved.kinds[kind] !== undefined);
}

/** What `--diff` knows of where its record came from; the script gathers it from git. */
export type RecordOrigin = {
  /** The record's `head`; undefined when it names none. */
  recordHead: string | undefined;
  /** Inside a unit worktree, the commit it forked from (HEAD when `unit-fork.json` is missing); outside, HEAD. */
  base: string;
  inWorktree: boolean;
  /**
   * Outside a unit worktree, when the record names a commit other than `base`: the commits from it to
   * HEAD and those of them touching the grammar pages, src or data; null when it is not an ancestor of HEAD.
   */
  since?: { behind: number; touching: number } | null | undefined;
  /** Inside a unit worktree with no record of its own, the parent checkout's record file it read (`unitRecord`). */
  file?: string;
};

const short = (sha: string): string => (sha ? sha.slice(0, 8) : "an unknown commit");

/**
 * The record check of `--diff`. Inside a unit worktree, where workers never commit, a record from any
 * commit but the fork is a stale copy: `refuse` holds the message. Outside, a record from an older
 * commit is normal, and `line` names where it came from; inside, a matching record gives no line.
 */
export function recordProvenance(origin: RecordOrigin): { refuse: string } | { line: string | null } {
  const rec = origin.recordHead;
  if (origin.inWorktree) {
    if (rec && rec === origin.base) return { line: null };
    const record = origin.file ? `the parent checkout's record ${origin.file}` : "the record";
    return {
      refuse:
        `engine-diff: ${record} ran on ${rec ? short(rec) : "an unrecorded tree"}, but this worktree forked from ${short(origin.base)}; it is a stale copy.\n` +
        "Run npm run engine-diff -- --save before your edit (or ask the orchestrator to save on the fork commit).",
    };
  }
  if (!rec) return { line: "engine-diff: record names no commit" };
  if (rec === origin.base) return { line: `engine-diff: record from ${short(rec)}, on HEAD` };
  if (!origin.since) return { line: `engine-diff: record from ${short(rec)}, not an ancestor of HEAD` };
  const { behind, touching } = origin.since;
  return {
    line: `engine-diff: record from ${short(rec)}, ${behind} commit${behind === 1 ? "" : "s"} behind HEAD, ${touching} touching the grammar pages, src or data`,
  };
}

/** `items` dealt round robin into `n` shares: item `i` goes to share `i % n`. */
export function dealShares<T>(items: readonly T[], n: number): T[][] {
  const shares: T[][] = Array.from({ length: n }, () => []);
  items.forEach((item, i) => shares[i % n]!.push(item));
  return shares;
}

/** The shares' values put back in serial order: the inverse of `dealShares`. */
export function mergeShares<T>(shares: readonly (readonly T[])[]): T[] {
  const out: T[] = [];
  const total = shares.reduce((sum, share) => sum + share.length, 0);
  for (let i = 0; i < total; i++) out.push(shares[i % shares.length]![Math.floor(i / shares.length)]!);
  return out;
}

/** The `--jobs` value: a positive whole number, or `fallback` when the flag is absent; throws on anything else. */
export function parseJobs(value: string | undefined, fallback: number): number {
  if (value === undefined) return fallback;
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) throw new Error(`--jobs: expected a positive whole number, got "${value}"`);
  return n;
}

/** A saved run as records. */
export function fromSaved(saved: SavedRecords): EngineRecords {
  const out: EngineRecords = {};
  for (const kind of RECORD_KINDS) {
    const obj = saved.kinds[kind];
    if (obj) out[kind] = new Map(Object.entries(obj));
  }
  return out;
}

/** The kinds `--only` names (comma-separated), or every kind; throws on an unknown one. */
export function parseOnly(value: string | undefined): RecordKind[] {
  if (value === undefined) return [...RECORD_KINDS];
  const kinds = value.split(",").map((k) => k.trim()).filter(Boolean);
  for (const k of kinds) {
    if (!(RECORD_KINDS as readonly string[]).includes(k)) throw new Error(`--only: unknown kind "${k}" (one of ${RECORD_KINDS.join(", ")})`);
  }
  return kinds as RecordKind[];
}

/**
 * Each same-letter substitution of a sentence's chunks: at each position in `positions`, every
 * form of `groups[group]` other than the chunk itself. Returns the sentences, deduplicated, in order.
 */
export function substitutions(chunks: readonly string[], positions: readonly { at: number; group: string }[], groups: ReadonlyMap<string, readonly string[]>): string[] {
  const out = new Set<string>();
  for (const { at, group } of positions) {
    for (const form of groups.get(group) ?? []) {
      if (form === chunks[at]) continue;
      const next = [...chunks];
      next[at] = form;
      out.add(next.join(" "));
    }
  }
  return [...out];
}
