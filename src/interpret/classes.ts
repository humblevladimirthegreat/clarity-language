/**
 * The classification table, one typed const the reader switches on. The grammar rows hold it
 * (docs/meta/grammar-tables.md#rows): a construction row's `reads` gives a key's class and anchor, a family row's
 * `forms` a frame key's. Nothing here is by hand.
 *
 * Frame keys come from {@link FRAME_KEYS} in `src/parse/scope.ts`, the same rows the resolve stage reads; every other
 * key from the construction rows (read-rows.ts `rowClasses`), in the order {@link OTHER_TABLE} lists them. A
 * construction id's key is its row's `reads.classKey`, else its `idKey` (read-rows.ts `rowIdKeys`); an overlay id's is
 * its overlay row's kind and PoS ({@link overlayClassKey}). `classes.test.ts` checks that every registry id has a key
 * this table holds.
 */
import { FRAME_KEYS, type FrameFamily, type FrameReach } from "../parse/scope.js";
import { fillFromRows, FROM_ROWS, type FromRows } from "../parse/scope-rows.js";
import { rowClasses, rowIdKeys } from "./read-rows.js";
import { overlayConstructionId } from "../parse/construction-trace.js";
import { ROLE } from "../grammar/jobs.generated.js";

/** `frame:<family>`, `detail:<kind>`, `label`, `link`, or `structure`. */
export type ClassName = `frame:${FrameFamily}` | `detail:${string}` | "label" | "link" | "structure";

export type ClassRow = {
  cls: ClassName;
  /** The owning grammar section (`page.md#heading`); empty only for `lexReading:unknown`. */
  anchor: string;
  /** Frame rows only: how far the form reaches; only `clause` forms pair. */
  reach?: FrameReach;
};

/**
 * The keys that are not frames, in the table's order. Each entry comes from the construction rows in `src/grammar/`
 * whose `reads.classKey` is the key (read-rows.ts); a key no row states is an error at load.
 */
const OTHER_TABLE: Record<string, FromRows> = {
  "unit:np": FROM_ROWS,
  "unit:vp": FROM_ROWS,
  "unit:predicate": FROM_ROWS,
  "unit:adverb": FROM_ROWS,
  "unit:linker": FROM_ROWS,
  "unit:hook": FROM_ROWS,
  "unit:island": FROM_ROWS,
  "unit:clauseCoord": FROM_ROWS,
  "unit:adjectiveCoord": FROM_ROWS,
  "hookJob:discourse": FROM_ROWS,
  "hookJob:clause": FROM_ROWS,
  "hookJob:extraNoun": FROM_ROWS,
  "hookJob:genitive": FROM_ROWS,
  "hookJob:stray": FROM_ROWS,
  "hookJob:span": FROM_ROWS,
  "hookJob:resume": FROM_ROWS,
  "lexReading:ordinary": FROM_ROWS,
  "lexReading:overlay": FROM_ROWS,
  "lexReading:mention": FROM_ROWS,
  "lexReading:sameRole": FROM_ROWS,
  "lexReading:join": FROM_ROWS,
  "lexReading:standIn": FROM_ROWS,
  "lexReading:standInNamed": FROM_ROWS,
  "lexReading:standInBack": FROM_ROWS,
  "lexReading:listVerb": FROM_ROWS,
  "lexReading:joinRelation": FROM_ROWS,
  "lexReading:number": FROM_ROWS,
  "wordFamily:content": FROM_ROWS,
  "wordFamily:number": FROM_ROWS,
  "wordFamily:x": FROM_ROWS,
  "wordFamily:hook": FROM_ROWS,
  "wordFamily:hookCompound": FROM_ROWS,
  "wordFamily:joinMarker": FROM_ROWS,
  "wordFamily:writingSpan": FROM_ROWS,
  "wordFamily:foreign": FROM_ROWS,
  "wordFamily:tag": FROM_ROWS,
  "xFamily:role": FROM_ROWS,
  "xFamily:pointer": FROM_ROWS,
  "xFamily:hookPrefix": FROM_ROWS,
  "xFamily:scope": FROM_ROWS,
  "xFamily:lateral": FROM_ROWS,
  "xFamily:numeric": FROM_ROWS,
  "xFamily:compound": FROM_ROWS,
  "overlay:identity:adjective": FROM_ROWS,
  "overlay:clause_hinge:*:while": FROM_ROWS,
  "overlay:clause_hinge:*:while.only": FROM_ROWS,
  "overlay:clause_hinge:*:until": FROM_ROWS,
  "overlay:clause_hinge:*:by": FROM_ROWS,
  "overlay:clause_hinge:*:before": FROM_ROWS,
  "overlay:clause_hinge:*:after": FROM_ROWS,
  "overlay:clause_hinge:*:as-of.ledger": FROM_ROWS,
  "overlay:clause_hinge:*:as-of.bookmark": FROM_ROWS,
  "overlay:list_verb:verb": FROM_ROWS,
  "overlay:join_relation:adjective": FROM_ROWS,
  "overlay:join_relation:adverb": FROM_ROWS,
  "overlay:locative:adverb": FROM_ROWS,
  "overlay:locative:adjective": FROM_ROWS,
  "overlay:likeness:adverb": FROM_ROWS,
  "overlay:likeness:adjective": FROM_ROWS,
  "overlay:likeness:nextDescriber": FROM_ROWS,
  "overlay:exchange:adverb": FROM_ROWS,
  "overlay:exchange:adjective": FROM_ROWS,
  "overlay:proxy:adverb": FROM_ROWS,
  "overlay:proxy:adjective": FROM_ROWS,
  "overlay:of_relation:adverb": FROM_ROWS,
  "overlay:of_relation:adjective": FROM_ROWS,
  "overlay:pairing:nextDescriber": FROM_ROWS,
  "overlay:unpicked:nextDescriber": FROM_ROWS,
  "overlay:unpicked:adjective": FROM_ROWS,
  "overlay:mention:adjective": FROM_ROWS,
  "overlay:likeness:cite": FROM_ROWS,
  "joinSeries:and": FROM_ROWS,
  "joinSeries:rankMore": FROM_ROWS,
  "joinSeries:inOrder": FROM_ROWS,
  "joinSeries:orExactlyOne": FROM_ROWS,
  "joinSeries:andOr": FROM_ROWS,
  "joinSeries:equalRank": FROM_ROWS,
  "anaphor:content": FROM_ROWS,
  "anaphor:number": FROM_ROWS,
  "anaphor:role": FROM_ROWS,
  "anaphor:pointer": FROM_ROWS,
  "anaphor:tag": FROM_ROWS,
  "anaphor:topic": FROM_ROWS,
  "anaphor:landmark": FROM_ROWS,
  "anaphor:asOf": FROM_ROWS,
  "anaphor:group": FROM_ROWS,
  "ask:none": FROM_ROWS,
  "answer:answer": FROM_ROWS,
  "carry:channel": FROM_ROWS,
  "carry:holder": FROM_ROWS,
  "carry:notional": FROM_ROWS,
  "link:supposition": FROM_ROWS,
  "shared:distribute": FROM_ROWS,
  "shared:collective": FROM_ROWS,
  "shared:scale": FROM_ROWS,
  "shared:equative": FROM_ROWS,
  "shared:kind": FROM_ROWS,
  "shared:ordinary": FROM_ROWS,
  "ending:concrete": FROM_ROWS,
  "ending:abstract": FROM_ROWS,
  "ending:named": FROM_ROWS,
  "ending:nameInstance": FROM_ROWS,
  "ending:resume": FROM_ROWS,
  "ending:standInLocked": FROM_ROWS,
  "ending:standInOpen": FROM_ROWS,
  "ending:standInNamed": FROM_ROWS,
  "ending:standInBack": FROM_ROWS,
  "slot:adj": FROM_ROWS,
  "slot:nextDescriber": FROM_ROWS,
  "slot:hosted": FROM_ROWS,
  "slot:asOf": FROM_ROWS,
  "slot:likeness": FROM_ROWS,
  "slot:grounds": FROM_ROWS,
  "slot:boundJoin": FROM_ROWS,
  "slot:tag": FROM_ROWS,
  "slot:listener": FROM_ROWS,
  "slot:speaker": FROM_ROWS,
  "link:sakeAct": FROM_ROWS,
  "slot:addressees": FROM_ROWS,
  "slot:dependent": FROM_ROWS,
  "edge:polar": FROM_ROWS,
  "edge:hook": FROM_ROWS,
  "body:sentence": FROM_ROWS,
  "body:fragment": FROM_ROWS,
  "body:topicMarker": FROM_ROWS,
  "reading:existence": FROM_ROWS,
  "reading:shortReply": FROM_ROWS,
  "reading:blankAnswer": FROM_ROWS,
  "reading:kind": FROM_ROWS,
  "reading:amountScale": FROM_ROWS,
  "reading:frequencyScale": FROM_ROWS,
  "reading:covarying": FROM_ROWS,
  "reading:verbFirstItem": FROM_ROWS,
  "reading:verbSharedNoun": FROM_ROWS,
  "reading:namedList": FROM_ROWS,
  "reading:fromTo": FROM_ROWS,
  "reading:feelingLandmark": FROM_ROWS,
  "reading:feelingStake": FROM_ROWS,
  "reading:reciprocal": FROM_ROWS,
  "word:plural": FROM_ROWS,
  "word:softWe": FROM_ROWS,
  "word:hookedJoin": FROM_ROWS,
  "word:rangeMember": FROM_ROWS,
};

/** Every key of the classification table: the construction rows' keys, then the frame keys from scope.ts. */
export const CLASSES: Readonly<Record<string, ClassRow>> = {
  ...fillFromRows(OTHER_TABLE, rowClasses(), "CLASSES"),
  ...Object.fromEntries(
    Object.entries(FRAME_KEYS).map(([key, row]) => [key, { cls: `frame:${row.family}` as ClassName, anchor: row.anchor, reach: row.reach }]),
  ),
};

/** The row for a key, if the table has one: for keys built from words, whose callers record `noRow`. */
export function classOf(key: string): ClassRow | undefined {
  return CLASSES[key];
}

/** The row for a key that must have one (a constant key, a key from a closed table); throws on a miss. */
export function rowOf(key: string): ClassRow {
  const row = CLASSES[key];
  if (row === undefined) throw new Error(`no classification row for ${key}`);
  return row;
}

// ── Construction ids → table keys (interpreter.md#classification-table) ─────

/** Overlay rows a construction id names: `overlay.<job>.<role>` → its kind, role (by job) and gloss. */
export type OverlayRef = { job: string; role: string; kind: string; gloss: string };

/** The overlay key: a gloss override (`clause_hinge:*:while`) where the table has one, else `kind:role`. */
export function overlayClassKey(overlay: { kind: string; role: string; gloss: string }): string {
  const override = `overlay:${overlay.kind}:*:${overlay.gloss}`;
  if (CLASSES[override]) return override;
  // `oda` on `/v/` says what it says on `/h/`, the ability over the whole clause (can-and-cant.md#ability-fallback): the
  // scope stage files it under that key (scope.ts `hostlessAbilityVerb`).
  if (overlay.kind === "ability" && overlay.role === ROLE.verb) return "overlay:ability:adverb";
  return `overlay:${overlay.kind}:${overlay.role}`;
}

/** Each construction row's key by id: its `reads.classKey`, else its `idKey`. */
const ID_KEYS = rowIdKeys();

/**
 * The table key a construction id maps to (interpreter.md#classification-table), or undefined when none does.
 * `overlays` names each overlay id's row (`loadDefaultTables().overlays.values()`).
 */
export function constructionKey(id: string, overlays: Iterable<OverlayRef>): string | undefined {
  if (!id.startsWith("overlay.")) return ID_KEYS.get(id);
  for (const o of overlays) if (overlayConstructionId(o) === id) return overlayClassKey(o);
  return undefined;
}
