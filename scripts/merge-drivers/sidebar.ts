/**
 * Git merge driver `ageben-sidebar` for the sidebar's reading order, `docs/grammar/.vitepress/lib/reading-order.json`
 * (`.gitattributes`; `.runner/node_modules/story-runner/docs/slots.md#merge-safe-paths`): `tsx scripts/merge-drivers/sidebar.ts %O %A %B`.
 * Each top-level key maps to an ordered list of units (an element with `items`, keyed by its `text`) or items (keyed by
 * their `link`). Each such list, a unit's `items` included, merges three-way: an element one side adds, drops or moves
 * is added, dropped or moved, and two added after the same element both stay, ours first. An element's other fields
 * merge one by one, like cells. An element both sides changed in one field differently, moved to different places, or
 * changed on one side and dropped on the other is a conflict around its lines only (the file is then not valid JSON),
 * and the driver exits 1. The output is `JSON.stringify(data, null, 2)` and a newline. A side that is not JSON, or a
 * conflict outside any list element, falls back to git's text merge.
 */
import { conflictLines, mergeOrdered, type Merged, runDriver, uniqueKeys } from "./lib.ts";

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
type JsonObject = { [key: string]: Json };

/** A merged value: one with no conflict, an object some field of which holds one, or a list with conflict entries. */
type Node = { json: Json } | { object: [string, Node][] } | { list: Merged<Node>[] };

const isObject = (v: Json | undefined): v is JsonObject => typeof v === "object" && v !== null && !Array.isArray(v);

const deepEqual = (a: Json | undefined, b: Json | undefined): boolean => JSON.stringify(a) === JSON.stringify(b);

/** A list element's key: a unit's `text`, an item's `link`; null for any other element. */
function keyOf(element: Json): string | null {
  if (!isObject(element)) return null;
  const { items, text, link } = element;
  if (Array.isArray(items) && typeof text === "string") return `unit:${text}`;
  if (typeof link === "string") return `item:${link}`;
  return null;
}

/** Whether every element of each list has a key, and none twice in one list. */
const keyedLists = (...lists: Json[][]): boolean =>
  lists.every((list) => list.every((e) => keyOf(e) !== null) && uniqueKeys(list, (e) => keyOf(e)!));

/** The JSON of a list element as read: a merge reads only the sides' own elements, never a merged one. */
const jsonOf = (node: Node): Json => (node as { json: Json }).json;

/** The three-way merge of a value; null on a conflict that no list element inside it holds. */
function mergeValue(base: Json | undefined, ours: Json, theirs: Json): Node | null {
  if (deepEqual(ours, theirs)) return { json: ours };
  if (base !== undefined && deepEqual(base, ours)) return { json: theirs };
  if (base !== undefined && deepEqual(base, theirs)) return { json: ours };
  const b = base === undefined && Array.isArray(ours) ? [] : base;
  if (Array.isArray(ours) && Array.isArray(theirs) && Array.isArray(b) && keyedLists(b, ours, theirs)) {
    const wrap = (list: Json[]): Node[] => list.map((json) => ({ json }));
    const merged = mergeOrdered(wrap(b), wrap(ours), wrap(theirs), {
      key: (n) => keyOf(jsonOf(n))!,
      same: (x, y) => deepEqual(jsonOf(x), jsonOf(y)),
      merge: (bn, on, tn) => mergeValue(bn === undefined ? undefined : jsonOf(bn), jsonOf(on), jsonOf(tn)),
    });
    return { list: merged };
  }
  if (isObject(ours) && isObject(theirs) && (b === undefined || isObject(b))) {
    const out: [string, Node][] = [];
    for (const key of [...Object.keys(ours), ...Object.keys(theirs).filter((k) => !Object.hasOwn(ours, k))]) {
      const [bv, ov, tv] = [b?.[key], ours[key], theirs[key]];
      if (ov === undefined || tv === undefined) {
        // Dropped on one side: gone when the other left it alone, else a conflict.
        const kept = ov ?? tv!;
        if (bv === undefined) out.push([key, { json: kept }]);
        else if (!deepEqual(bv, kept)) return null;
        continue;
      }
      const merged = mergeValue(bv, ov, tv);
      if (merged === null) return null;
      out.push([key, merged]);
    }
    return { object: out };
  }
  return null;
}

/** Whether `node` holds a conflict. */
function conflicted(node: Node): boolean {
  if ("json" in node) return false;
  if ("object" in node) return node.object.some(([, v]) => conflicted(v));
  return node.list.some((m) => !("ok" in m) || conflicted(m.ok));
}

/** The JSON of `node`, which holds no conflict. */
function toJson(node: Node): Json {
  if ("json" in node) return node.json;
  if ("object" in node) return Object.fromEntries(node.object.map(([k, v]) => [k, toJson(v)]));
  return node.list.map((m) => toJson((m as { ok: Node }).ok));
}

/** The lines of `node` as `JSON.stringify(…, null, 2)` writes it at `indent`: the first line unindented, the rest indented. */
function render(node: Node, indent: string): string[] {
  if (!conflicted(node)) {
    const [first, ...rest] = JSON.stringify(toJson(node), null, 2).split("\n");
    return [first!, ...rest.map((l) => indent + l)];
  }
  const inner = `${indent}  `;
  if ("object" in node) {
    const lines = ["{"];
    node.object.forEach(([key, value], i) => {
      const [first, ...rest] = render(value, inner);
      const entry = [`${inner}${JSON.stringify(key)}: ${first!}`, ...rest];
      if (i < node.object.length - 1) entry[entry.length - 1] += ",";
      lines.push(...entry);
    });
    return [...lines, `${indent}}`];
  }
  const list = (node as { list: Merged<Node>[] }).list;
  // An element takes a comma when any element, on either side of a conflict, comes after it.
  const later = list.map((_, i) => list.slice(i + 1).some((m) => ("ok" in m ? true : m.ours.length + m.theirs.length > 0)));
  const element = (n: Node, comma: boolean): string[] => {
    const [first, ...rest] = render(n, inner);
    const lines = [inner + first!, ...rest];
    if (comma) lines[lines.length - 1] += ",";
    return lines;
  };
  const side = (nodes: Node[], i: number): string[] => nodes.flatMap((n, j) => element(n, j < nodes.length - 1 || later[i]!));
  const lines = ["["];
  list.forEach((m, i) => lines.push(...("ok" in m ? element(m.ok, later[i]!) : conflictLines(side(m.ours, i), side(m.theirs, i)))));
  return [...lines, `${indent}]`];
}

/** The merged text of three sidebar JSON files, or null to fall back to git's text merge. */
export function mergeSidebar(baseText: string, oursText: string, theirsText: string): { text: string; conflict: boolean } | null {
  let parsed: Json[];
  try {
    parsed = [baseText, oursText, theirsText].map((t) => JSON.parse(t) as Json);
  } catch (err) {
    if (!(err instanceof SyntaxError)) throw err;
    // fallback: user input that is reported, a side that is not JSON goes to git's text merge, which shows its conflicts
    return null;
  }
  const [base, ours, theirs] = parsed as [Json, Json, Json];
  const merged = mergeValue(base, ours, theirs);
  if (merged === null) return null;
  return { text: `${render(merged, "").join("\n")}\n`, conflict: conflicted(merged) };
}

if (import.meta.main) process.exit(runDriver("sidebar", process.argv.slice(2), mergeSidebar));
