/**
 * The record and diff logic of `npm run engine-diff` (scripts/engine-diff.ts): what one engine run
 * gave, keyed by kind and sentence, and the differences between two runs, counted by kind.
 * Pure: no file, no engine; the script feeds it.
 */
import { createHash } from "node:crypto";

/** What a record holds: a doc example's parse, a same-letter substitution's parse, a reading, a solver verdict. */
export const RECORD_KINDS = ["parse", "sub", "read", "solve"] as const;
export type RecordKind = (typeof RECORD_KINDS)[number];

/** One run: per kind, a map from the sentence's key (a short hash of its text) to its value. */
export type EngineRecords = Partial<Record<RecordKind, Map<string, string>>>;

/** The saved file's shape: per kind, key to value. */
export type SavedRecords = { version: 1; kinds: Partial<Record<RecordKind, Record<string, string>>> };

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

/** The class of one difference within a kind. */
export function differenceClass(kind: RecordKind, before: string | undefined, after: string | undefined): string {
  if (before === undefined) return `${kind}: added`;
  if (after === undefined) return `${kind}: removed`;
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

export type Difference = { cls: string; kind: RecordKind; key: string; text?: string; before?: string; after?: string };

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

/** The saved shape of a run; `base` keeps the kinds this run did not make (a `--only` save). */
export function toSaved(records: EngineRecords, base?: SavedRecords): SavedRecords {
  const kinds: SavedRecords["kinds"] = { ...(base?.kinds ?? {}) };
  for (const kind of RECORD_KINDS) {
    const map = records[kind];
    if (map) kinds[kind] = Object.fromEntries([...map.entries()].sort((a, b) => a[0].localeCompare(b[0])));
  }
  return { version: 1, kinds };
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
