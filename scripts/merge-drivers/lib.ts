/**
 * What the merge drivers share (`.runner/node_modules/story-runner/docs/slots.md#merge-safe-paths`): the three-way merge of an ordered
 * list of keyed elements, the conflict markers, git's text merge as the fallback, and the `%O %A %B` arguments git
 * passes a driver. A driver writes its result to `%A` and exits 0 on a clean merge, 1 on a conflict.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { defineCli } from "../../src/define-cli.mjs";
import { gitRaw, type GitRun } from "../lib/git-run.ts";

/** One entry of a merged list: an element both sides agree on, or a conflict between ours' and theirs' elements there. */
export type Merged<T> = { ok: T } | { ours: T[]; theirs: T[] };

/** How a list's elements merge: each one's key, whether two are the same, and the merge of one both sides kept. */
export type ListRules<T> = {
  key: (element: T) => string;
  same: (a: T, b: T) => boolean;
  /** The merge of an element that `base` held (undefined when both sides added it) and both sides changed; null on a conflict. */
  merge: (base: T | undefined, ours: T, theirs: T) => T | null;
};

/** The labels of the conflict markers, as git's text merge gives them. */
export const OURS = "ours";
export const THEIRS = "theirs";

/** `lines` of ours and theirs between git's conflict markers, the markers at the start of a line. */
export function conflictLines(ours: readonly string[], theirs: readonly string[]): string[] {
  return [`<<<<<<< ${OURS}`, ...ours, "=======", ...theirs, `>>>>>>> ${THEIRS}`];
}

/** The keys of `a` that a longest common subsequence of `a` and `b` keeps; `a` and `b` hold the same keys once each. */
function stableKeys(a: readonly string[], b: readonly string[]): Set<string> {
  const keep = new Set<string>();
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) keep.add(a[start++]!);
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    keep.add(a[--endA]!);
    endB--;
  }
  const n = endA - start;
  const m = endB - start;
  if (n === 0 || m === 0) return keep;
  // table[i * (m + 1) + j]: the LCS length of a[start + i..] and b[start + j..].
  const table = new Uint32Array((n + 1) * (m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      table[i * (m + 1) + j] =
        a[start + i] === b[start + j] ? table[(i + 1) * (m + 1) + j + 1]! + 1 : Math.max(table[(i + 1) * (m + 1) + j]!, table[i * (m + 1) + j + 1]!);
    }
  }
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[start + i] === b[start + j]) {
      keep.add(a[start + i]!);
      i++;
      j++;
    } else if (table[(i + 1) * (m + 1) + j]! >= table[i * (m + 1) + j + 1]!) i++;
    else j++;
  }
  return keep;
}

/** The keys of `side` that hold their place against `base`: the elements both have, less those `side` moved. */
function placed(base: readonly string[], side: readonly string[]): { moved: Set<string>; added: Set<string> } {
  const inBase = new Set(base);
  const inSide = new Set(side);
  const common = side.filter((k) => inBase.has(k));
  const kept = stableKeys(
    base.filter((k) => inSide.has(k)),
    common,
  );
  return { moved: new Set(common.filter((k) => !kept.has(k))), added: new Set(side.filter((k) => !inBase.has(k))) };
}

/** Whether every element of `list` has a distinct key. */
export function uniqueKeys<T>(list: readonly T[], key: (element: T) => string): boolean {
  return new Set(list.map(key)).size === list.length;
}

/**
 * The three-way merge of the ordered lists `base`, `ours` and `theirs`, whose keys are unique in each. An element one
 * side adds, drops or moves is added, dropped or moved; one it changes is changed, and one both change merges by
 * `rules.merge`. Theirs' added or moved element lands after the element it follows on their side, after any element
 * ours put there. A conflict entry stands where ours had the element, or where theirs had it when ours did not: an
 * element both sides changed differently, one changed on one side and dropped on the other, or one moved to different
 * places on both sides (one entry with ours' element at ours' place, one with theirs' at theirs').
 */
export function mergeOrdered<T>(base: readonly T[], ours: readonly T[], theirs: readonly T[], rules: ListRules<T>): Merged<T>[] {
  const byKey = (list: readonly T[]) => new Map(list.map((e) => [rules.key(e), e]));
  const [b, o, t] = [byKey(base), byKey(ours), byKey(theirs)];
  const [bKeys, oKeys, tKeys] = [[...b.keys()], [...o.keys()], [...t.keys()]];
  const oursPlaced = placed(bKeys, oKeys);
  const theirsPlaced = placed(bKeys, tKeys);

  // What stands at each key of the result: an element, or a conflict.
  const entry = new Map<string, Merged<T>>();
  for (const key of oKeys) {
    const oe = o.get(key)!;
    const be = b.get(key);
    const te = t.get(key);
    if (be === undefined) {
      if (te === undefined || rules.same(oe, te)) entry.set(key, { ok: oe });
      else {
        const m = rules.merge(undefined, oe, te);
        entry.set(key, m === null ? { ours: [oe], theirs: [te] } : { ok: m });
      }
    } else if (te === undefined) {
      if (!rules.same(be, oe)) entry.set(key, { ours: [oe], theirs: [] });
    } else if (rules.same(be, oe)) entry.set(key, { ok: te });
    else if (rules.same(be, te) || rules.same(oe, te)) entry.set(key, { ok: oe });
    else {
      const m = rules.merge(be, oe, te);
      entry.set(key, m === null ? { ours: [oe], theirs: [te] } : { ok: m });
    }
  }

  // Ours' order, then theirs' adds and moves, each after the element it follows on their side.
  const order: string[] = oKeys.filter((k) => entry.has(k));
  // The elements ours put after another one, which theirs' element put there goes after.
  const oursNew = new Set([...oursPlaced.added, ...oursPlaced.moved]);
  const extra = new Map<string, Merged<T>>();
  let n = 0;
  for (let i = 0; i < tKeys.length; i++) {
    const key = tKeys[i]!;
    const te = t.get(key)!;
    const be = b.get(key);
    let at: Merged<T> | null = null;
    if (theirsPlaced.added.has(key)) {
      if (!o.has(key)) at = { ok: te };
    } else if (!o.has(key)) {
      // Dropped by ours: gone unless theirs changed it.
      if (!rules.same(be!, te)) at = { ours: [], theirs: [te] };
    } else if (theirsPlaced.moved.has(key)) {
      if (!oursPlaced.moved.has(key)) {
        order.splice(order.indexOf(key), 1);
        at = entry.get(key)!;
      } else if (before(oKeys, key) !== before(tKeys, key)) {
        // Ours' half keeps ours' place under a slot of its own; the key goes to theirs' place, for theirs' next elements.
        const slot = `\u0000${n++}`;
        extra.set(slot, { ours: [o.get(key)!], theirs: [] });
        order.splice(order.indexOf(key), 1, slot);
        at = { ours: [], theirs: [te] };
      }
    }
    if (at === null) continue;
    entry.set(key, at);
    let anchor = -1;
    for (let j = i - 1; j >= 0 && anchor < 0; j--) anchor = order.indexOf(tKeys[j]!);
    let pos = anchor + 1;
    while (pos < order.length && oursNew.has(order[pos]!)) pos++;
    order.splice(pos, 0, key);
  }
  return order.map((k) => extra.get(k) ?? entry.get(k)!);
}

/** The key before `key` in `keys`, or "" at the start. */
const before = (keys: readonly string[], key: string): string => keys[keys.indexOf(key) - 1] ?? "";

/** The three-way merge of a scalar: the side that changed it, or null when both changed it differently. */
export function mergeScalar<T>(base: T | undefined, ours: T, theirs: T, same: (a: T, b: T) => boolean = (a, b) => a === b): { value: T } | null {
  if (same(ours, theirs)) return { value: ours };
  if (base !== undefined && same(base, ours)) return { value: theirs };
  if (base !== undefined && same(base, theirs)) return { value: ours };
  return null;
}

/** Whether any entry of `merged` is a conflict. */
export const hasConflict = <T>(merged: readonly Merged<T>[]): boolean => merged.some((m) => !("ok" in m));

/**
 * Git's own text merge of the three files, written to `oursPath` by `git merge-file`: the merged text, and whether it
 * has conflicts. A failure to start git throws; git's other failures read as a conflict, as its exit does.
 */
export function textMerge(basePath: string, oursPath: string, theirsPath: string, run: GitRun = gitRaw): { text: string; conflict: boolean } {
  const r = run(process.cwd(), "merge-file", "-L", OURS, "-L", "base", "-L", THEIRS, oursPath, basePath, theirsPath);
  if (!r.ok && r.reason === "spawn") throw new Error(`git merge-file failed: ${r.out}`);
  return { text: readFileSync(oursPath, "utf8"), conflict: !r.ok };
}

/**
 * Runs a driver: reads `%O %A %B` from `argv`, merges their texts with `merge` (null to fall back to git's text merge),
 * writes the result to `%A`, and returns the exit code: 0 clean, 1 on a conflict (a bad argument ends the run with 2).
 * `run` is the git the fallback runs.
 */
export function runDriver(
  name: string,
  argv: readonly string[],
  merge: (base: string, ours: string, theirs: string) => { text: string; conflict: boolean } | null,
  run: GitRun = gitRaw,
): number {
  const cli = defineCli({
    summary: `The ${name} merge driver, which git runs with the three versions of a file; writes the merge to OURS.`,
    args: [
      { name: "BASE", help: "The common ancestor's file (%O)." },
      { name: "OURS", help: "Our file (%A), where the merge is written." },
      { name: "THEIRS", help: "Their file (%B)." },
      { name: "EXTRA", help: "Further words git passes, ignored.", optional: true, variadic: true },
    ],
    exits: { 0: "a clean merge", 1: "the merge has a conflict" },
  });
  const { args } = cli.parse(argv);
  const { BASE: basePath, OURS: oursPath, THEIRS: theirsPath } = args;
  const read = (path: string) => readFileSync(path, "utf8");
  const result = merge(read(basePath), read(oursPath), read(theirsPath)) ?? textMerge(basePath, oursPath, theirsPath, run);
  writeFileSync(oursPath, result.text);
  return result.conflict ? 1 : 0;
}
