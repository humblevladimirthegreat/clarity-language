/**
 * Equal readings (docs/meta/interpreter.md#equal-readings): whether two texts say the same thing. Each side's readings
 * become a canonical form, built on their meaning view (`project`, the view the realizer reads), and the two forms are
 * compared. Comparison rules that fill in what the reader leaves out (the
 * omitted act word) live here, never in the reader (interpreter.md#reader-rules, rule 4). No Node API: the browser entry
 * exports it.
 */
import type { ClassifyTables } from "../parse/classify.js";
import { pairRow } from "../parse/scope.js";
import type { LexWord } from "../parse/types.js";
import { isParseRejection } from "../parse/try-parse.js";
import { isNounFirstMention, project, qualityCan, type MeaningDetail, type MeaningFrame, type MeaningLink, type MeaningReading, type MeaningStanceList, type MeaningTerm } from "../realize/meaning.js";
import { plainParse } from "../parse/corpus-parse.js";
import { isNumericPrefix } from "./numeric-kind.js";
import { readParse } from "./read.js";
import type { Reading } from "./types.js";
import { numberValue, type NumberValue } from "./value.js";

export type EqualVerdict = "same" | "different" | "unsettled";

export type EqualResult = {
  verdict: EqualVerdict;
  /** `unsettled`: each unordered pair the two texts write in different text order, as its two canonical frames. */
  pairs?: [string, string][];
  /** A text the parser rejects (its verdict is `different`): `<text>: <first line of the error>`. */
  error?: string;
};

/** An unordered pair, its two canonical frames in text order. */
export type UnorderedPair = { first: string; second: string };

/** The canonical form of a text's readings: one string per sentence, and every unordered pair with its text order. */
export type CanonicalReadings = { sentences: string[]; unordered: UnorderedPair[] };

/** The act word an omitted one stands for: the statement act `yal` (speech-moves.md#speech-act-statement-question-command). */
const STATEMENT_ACT = { family: "force", key: "edge:force", values: { series: "a", ending: "l" } } as const;

/** A text the parser rejects, as `EqualResult.error`: `<text>: <first line of the error>`. */
const rejected = (text: string, error: Error): string => `${text}: ${error.message.split("\n")[0]}`;

/** Compare the readings of two texts with the tables the reader parses them with; only a parse rejection is `different` with an `error`, any other throw propagates. */
export function sameReadings(textA: string, textB: string, tables: ClassifyTables): EqualResult {
  const sides: CanonicalReadings[] = [];
  for (const text of [textA, textB]) {
    try {
      sides.push(canonicalText(text.normalize("NFC").trim(), tables));
    } catch (error) {
      if (!isParseRejection(error)) throw error;
      return { verdict: "different", error: rejected(text, error) };
    }
  }
  return compareCanonical(sides[0]!, sides[1]!);
}

const canonicals = new WeakMap<ClassifyTables, Map<string, CanonicalReadings | Error>>();

/**
 * `canonicalReadings(readText(text, tables), tables)`, made once a process for each text and tables: its value is
 * strings, so the memo may keep every text. A doc text `corpusParse` holds is not parsed again (`plainParse`). A
 * rejection is kept and thrown again; any other throw (a bug) is not kept. The result is shared: a caller never changes it.
 */
export function canonicalText(text: string, tables: ClassifyTables): CanonicalReadings {
  let known = canonicals.get(tables);
  if (!known) canonicals.set(tables, (known = new Map()));
  const kept = known.get(text);
  if (kept instanceof Error) throw kept;
  if (kept) return kept;
  try {
    const canonical = canonicalReadings(readParse(plainParse(text, tables), { tables }), tables);
    known.set(text, canonical);
    return canonical;
  } catch (error) {
    if (isParseRejection(error)) known.set(text, error);
    throw error;
  }
}

/** `sameReadings(text, text)` with the text read once: `same`, or `different` with its error when it does not read. */
export function sameText(text: string, tables: ClassifyTables): EqualResult {
  try {
    canonicalText(text.normalize("NFC").trim(), tables);
  } catch (error) {
    if (!isParseRejection(error)) throw error;
    return { verdict: "different", error: rejected(text, error) };
  }
  return { verdict: "same" };
}

/** Compare two canonical forms: an unordered pair in different text order first, then the sentences. */
export function compareCanonical(a: CanonicalReadings, b: CanonicalReadings): EqualResult {
  const pairs: [string, string][] = [];
  for (const left of a.unordered) {
    const flipped = b.unordered.some((right) => right.first === left.second && right.second === left.first);
    const kept = b.unordered.some((right) => right.first === left.first && right.second === left.second);
    if (flipped && !kept) pairs.push([left.first, left.second]);
  }
  if (pairs.length > 0) return { verdict: "unsettled", pairs };
  const same = a.sentences.length === b.sentences.length && a.sentences.every((s, i) => s === b.sentences[i]);
  return { verdict: same ? "same" : "different" };
}

/** A sentence's frame in a diff: where it is, what it is, and its whole canonical frame. */
export type DiffFrame = { sentence: number; family: string; key: string; values: Record<string, unknown>; party?: unknown; frame: string };

/** A frame of one family and key on both sides that differs: the fields of its canonical frame that differ. */
export type ChangedFrame = { sentence: number; family: string; key: string; fields: string[]; a: DiffFrame; b: DiffFrame };

/**
 * A sentence that differs outside its frames: the fields of its canonical reading that differ (`claim`, `order`, `links`
 * and the rest), or `sentence` when one side has no sentence at that place. `order` and `unordered` name their frames by
 * their canonical form, so a frame missing, extra or changed that is in an order differs there too.
 */
export type ChangedSentence = { sentence: number; fields: string[] };

/**
 * The diff of two canonical forms: `verdict` and `pairs` as `compareCanonical` gives them, and what differs, sentence by
 * sentence in sentence order. A frame on `a` alone is `missing`, on `b` alone `extra`; a frame of one family and key on
 * both sides that differs is `changed`. The four lists are all empty exactly when the canonical sentences are equal:
 * always for `same`, never for `different`, and for `unsettled` when the pairs' text order is all that differs.
 */
export type ReadingsDiff = EqualResult & { missing: DiffFrame[]; extra: DiffFrame[]; changed: ChangedFrame[]; sentences: ChangedSentence[] };

/**
 * What differs between two canonical forms, under the rules `compareCanonical` compares them by
 * (docs/meta/interpreter.md#equal-readings): it reads the same canonical sentences, so a number written two ways or an
 * omitted act word differs in nothing. A sentence's frames are a multiset: a frame on both sides matches whole first,
 * then the rest pair by family and key, in the order of their canonical form.
 */
export function diffCanonical(a: CanonicalReadings, b: CanonicalReadings): ReadingsDiff {
  const diff: ReadingsDiff = { ...compareCanonical(a, b), missing: [], extra: [], changed: [], sentences: [] };
  for (let at = 0; at < Math.max(a.sentences.length, b.sentences.length); at++) {
    const [left, right] = [a.sentences[at], b.sentences[at]];
    if (left === right) continue;
    const [x, y] = [left === undefined ? {} : (JSON.parse(left) as Obj), right === undefined ? {} : (JSON.parse(right) as Obj)];
    if (left === undefined || right === undefined) diff.sentences.push({ sentence: at, fields: ["sentence"] });
    else {
      const fields = differingFields(x, y).filter((k) => k !== "frames");
      if (fields.length > 0) diff.sentences.push({ sentence: at, fields });
    }
    const [mine, theirs] = [diffFrames(x["frames"], at), diffFrames(y["frames"], at)];
    const unmatched = mine.filter((frame) => {
      const match = theirs.findIndex((t) => t.frame === frame.frame);
      if (match >= 0) theirs.splice(match, 1);
      return match < 0;
    });
    for (const frame of unmatched) {
      const match = theirs.findIndex((t) => t.family === frame.family && t.key === frame.key);
      if (match < 0) {
        diff.missing.push(frame);
        continue;
      }
      const other = theirs.splice(match, 1)[0]!;
      const fields = differingFields(JSON.parse(frame.frame) as Obj, JSON.parse(other.frame) as Obj);
      diff.changed.push({ sentence: at, family: frame.family, key: frame.key, fields, a: frame, b: other });
    }
    diff.extra.push(...theirs);
  }
  return diff;
}

/** The keys whose canonical values differ between two objects, sorted. */
function differingFields(x: Obj, y: Obj): string[] {
  return [...new Set([...Object.keys(x), ...Object.keys(y)])].filter((k) => stringify(x[k]) !== stringify(y[k])).sort();
}

/** A canonical sentence's frames as diff entries. */
function diffFrames(frames: Json | undefined, sentence: number): DiffFrame[] {
  if (!Array.isArray(frames)) return [];
  return frames.filter(isObj).map((f) => ({
    sentence,
    family: String(f["family"]),
    key: String(f["key"]),
    values: f["values"] !== undefined && isObj(f["values"]) ? (f["values"] as Record<string, unknown>) : {},
    party: f["party"],
    frame: stringify(f),
  }));
}

/** The canonical form of a text's top-level readings, in sentence order. */
/**
 * The canonical form of a text's top-level readings, in sentence order: their meaning view (`project`,
 * docs/meta/realizer.md#meaning-view) with the rules below. A sentence's unread constructions come from the readings,
 * since the view marks only that a reading has one.
 */
export function canonicalReadings(readings: Reading[], tables: ClassifyTables): CanonicalReadings {
  const views = project(readings, tables);
  const ctx = new Canon(views);
  const sentences = views.map((view, at) => stringify({ ...(ctx.reading(view, true) as Obj), unread: unreadOf(readings[at]!) }));
  return { sentences, unordered: ctx.unordered };
}

type Json = null | boolean | number | string | Json[] | { [key: string]: Json | undefined };
type Obj = { [key: string]: Json | undefined };

const isObj = (value: Json): value is Obj => value !== null && typeof value === "object" && !Array.isArray(value);

/** A detail without its hosted term: `detail` reads `hosted` only when it is set. */
const unhosted = (detail: MeaningDetail): MeaningDetail => {
  const { hosted: _, ...rest } = detail;
  return rest;
};

/** JSON with sorted keys and undefined fields left out. */
function stringify(value: Json | undefined): string {
  if (value === undefined || value === null || typeof value !== "object") return JSON.stringify(value ?? null);
  if (Array.isArray(value)) return `[${value.map(stringify).join(",")}]`;
  const keys = Object.keys(value)
    .filter((k) => value[k] !== undefined)
    .sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${stringify(value[k])}`).join(",")}}`;
}

/** A multiset: its members sorted by their canonical text. */
function multiset(values: Json[]): Json[] {
  return values.map((v) => [stringify(v), v] as const).sort(([x], [y]) => (x < y ? -1 : x > y ? 1 : 0)).map(([, v]) => v);
}

/** Fields that point at a term met elsewhere: it is compared in place, not again here. */
const ELSEWHERE = new Set(["source", "bind", "antecedent", "partners", "list", "tagged", "resumed", "replyTo"]);

/** Every unread construction in a sentence's reading and the readings it holds: construction, key, reason and word. */
function unreadOf(reading: Reading): Json | undefined {
  const found: Json[] = [];
  const seen = new Set<object>();
  const walk = (value: unknown): void => {
    if (value === null || typeof value !== "object" || seen.has(value)) return;
    seen.add(value);
    if (Array.isArray(value)) return value.forEach(walk);
    if (typeof (value as LexWord).raw === "string") return;
    const nested = value as Partial<Reading>;
    if (nested.claim && Array.isArray(nested.unread)) {
      for (const u of nested.unread) found.push({ construction: u.construction, key: u.key, reason: u.reason, word: u.word?.raw });
    }
    for (const [key, child] of Object.entries(value)) if (!ELSEWHERE.has(key)) walk(child);
  };
  walk(reading);
  return found.length > 0 ? multiset(found) : undefined;
}

/**
 * A closed `gal` after a row of plain adjectives on a noun, as the row's own adjective details: "Closed `gal` after
 * the row makes the same claim as the bare row, with the qualities taken as one list"
 * (joins.md#unspecified-member-r-phrase). Only the plain *and* join on `-l` with nothing on the list itself: `gam`
 * adds *(and possibly more)*, and a word after the join is about the whole list.
 */
function closedAdjectiveRow(detail: MeaningDetail): MeaningDetail[] | undefined {
  const list = detail.hosted;
  if (detail.key !== "unit:gCoord" || detail.details?.length || detail.frames?.length || list?.kind !== "list") return undefined;
  const plainAnd = (values: Record<string, string> | undefined) => Object.keys(values ?? {}).length === 2 && values?.["series"] === "a" && values["ending"] === "l";
  if (!plainAnd(list.values) || list.parts.length !== 1 || !plainAnd(list.parts[0]!.values)) return undefined;
  if (list.shared.length || list.frames?.length || list.bound || list.sharedDetails?.length || list.parts[0]!.shared?.length || list.parts[0]!.details?.length) return undefined;
  const row: MeaningDetail[] = [];
  for (const member of list.members) {
    if (member.kind !== "thing" || member.frames?.length || member.details.length !== 1 || member.details[0]!.kind !== "adjective") return undefined;
    row.push(member.details[0]!);
  }
  return row;
}

/** A tag pair (`zwaor`, tag-pronouns.md#tag-pairs): its `tag` value stacks two tag vowels. */
const isPair = (term: Extract<MeaningTerm, { kind: "pronoun" }>): boolean => (term.values?.["tag"]?.length ?? 0) > 1;

/** A role pointer that names a part of what it is bound to, not the bound term itself (the reader's `names` `part`). */
const namesPart = (term: Extract<MeaningTerm, { kind: "pronoun" }>): boolean => term.bind === "pointer" && term.values?.["names"] === "part";

/**
 * A new member that commutes with another, as two first mentions by their nouns do (`isNounFirstMention`): such a
 * noun, or an unspecified member on `a`, *something*: "When English says *something* or *someone* … put the ending
 * `-r` on the join. The join then stands for one member of its list that you aren't naming"
 * (joins.md#unspecified-member-r-phrase), a new one as a first-mention noun is. `zer` *anything*, `zor` and `zur` keep
 * their entries.
 */
const isFirstMention = (frame: MeaningFrame): boolean =>
  isNounFirstMention(frame) || (frame.family === "binder" && frame.key === "slot:newMember" && frame.values["series"] === "a" && frame.values["ending"] === "r");

/**
 * A carried act compares as the act itself: an `/x/` word "continues the speech move you already started instead of
 * starting a new one, so the new sentence keeps that move's speech act and needs no act word of its own, not even
 * `yal`" (speech-moves.md#continue-x), so the act a linker or topic carries (`carried`) is the later sentence's own,
 * as a written or omitted one is.
 */
const actValues = ({ carried: _carried, ...values }: Record<string, string | undefined>): Obj => ({ ...values });

/** A sentence-opening discourse hook's link (`edge:hook`); a run after a join or linker (`hookJob:discourse`) is not one. */
const isOpeningHook = (link: MeaningLink): boolean => link.kind === "discourse" && link.key === "edge:hook";

/** A range whose two ends are treated alike (`oel`, `uol`, `ual`); `uel` and `aol` keep their order (ranges.md#ranges). */
const isEvenRange = (detail: MeaningDetail): boolean => detail.kind === "range" && ["oe", "uo", "ua"].includes(detail.values["series"] ?? "") && detail.hosted !== undefined;

/**
 * The closed *if* and *only if* hinges by gloss: "`thohel` and `thebel` make the same claim as `thewum`"
 * (because-and-iff.md#closed-hinges), so each compares as `thewum`, the plain *iff* hinge on `-m`.
 */
const IFF_CLOSED: ReadonlySet<string> = new Set(["iff.enough", "iff.needed"]);
const iffValues = (values: Record<string, string | undefined>): Obj => (IFF_CLOSED.has(values["gloss"] ?? "") ? { ...values, gloss: "iff", ending: "m" } : { ...values });

/**
 * A tone mark compares by its mark alone, where its frame sits being its reach: a free-standing mark colors each word
 * after it as an attached one colors its word (tone-marks.md#showing-your-tone), so `! zazozon % dodozel vayebel.` and
 * `!zazozon % dodozel vayebel.` read alike.
 */
const toneValues = ({ scope: _scope, ...values }: Record<string, string | undefined>): Obj => ({ ...values });

/**
 * A count's shorthand body as its value where it has one (`numberValue`): a free count's `number` with its `marker` `+`
 * or `-`, and a numeric prefix's `number`, whose first character is its marker. "`Ne0` = the same number" and "a group
 * with an exponent adds as written" (digitless-exponents.md#exponents, #group-separator), so `g+3e0`, `g+3` and
 * `gragel` compare alike, as `g+5e3,860`, `g+5,860` and `g+5860` do. A part count with an exponent is "the same part
 * count its plain digits give" (numeric-derivation.md#part-count-with-exponent), so the bodies `+3e3` and `+3,000`
 * compare alike, as `+25e-1` and `+2.5` do; the prefix keeps its marker beside the value, as a free count does, so a
 * privative stays apart. A written exponent is no precision the reading keeps, except on a prefix's zero count: `+0e-1`
 * measures the kind as zero to the tenths (numeric-derivation.md#zero-exponent-derivation), so a `±0eK` body keeps its
 * writing. A rank, a code, a digitless or hyperbole body and the ending (`gragem` *about*) keep what they had.
 */
function countValues(values: Record<string, string | undefined>): Record<string, string | undefined> {
  const prefix = isNumericPrefix(values);
  const body = values["number"];
  const marker = prefix ? body?.[0] : values["marker"];
  if (body === undefined || (marker !== "+" && marker !== "-") || !body.startsWith(marker)) return values;
  const parts = body.slice(1).split(",").map((group) => group.match(/^(\d+(?:\.\d+)?)(?:e(-?)(\d+))?(yo|yu)?$/));
  if (parts.some((part) => !part)) return values;
  const groups = parts.map((part) => {
    const [, mantissa, minus, exponentDigits, percent] = part!;
    return { mantissa: mantissa!, ...(exponentDigits ? { exponentSign: minus ? ("wu" as const) : ("wa" as const), exponentDigits } : {}), ...(percent ? { percent: percent as "yo" | "yu" } : {}) };
  });
  if (prefix && groups.some((group) => Number(group.mantissa) === 0 && group.exponentDigits)) return values;
  const number = scalarText(numberValue({ marker, groups }));
  if (number === undefined) return values;
  return prefix ? { ...values, marker, number } : { ...values, number };
}

/** A scalar value as `countValues` and a number term compare it (`5860`, `70 percent`); undefined for any other value. */
const scalarText = (value: NumberValue | undefined): string | undefined =>
  value?.kind === "scalar" ? `${value.value}${value.percent ? ` ${value.percent}` : ""}` : undefined;

class Canon {
  /** Each view object's top-level sentence, so a referent names the sentence it was met in. */
  private readonly sentenceOf = new Map<object, number>();
  private readonly frames = new Map<MeaningFrame, Json>();
  private readonly inProgress = new Set<object>();
  /** Each frame's reading, so a carried frame finds the order its source gives it. */
  private readonly ownerOf = new Map<MeaningFrame, MeaningReading>();
  readonly unordered: UnorderedPair[] = [];

  constructor(views: MeaningReading[]) {
    views.forEach((view, index) => this.index(view, index, new Set()));
  }

  /** Walks the view for its objects, each where it is met, not where a pronoun points back at it. */
  private index(value: unknown, sentence: number, seen: Set<object>): void {
    if (value === null || typeof value !== "object" || seen.has(value)) return;
    seen.add(value);
    if (!this.sentenceOf.has(value)) this.sentenceOf.set(value, sentence);
    const reading = value as Partial<MeaningReading>;
    if (reading.claim && Array.isArray(reading.frames) && Array.isArray(reading.order)) for (const frame of reading.frames) this.ownerOf.set(frame, reading as MeaningReading);
    for (const [key, child] of Object.entries(value)) if (!ELSEWHERE.has(key)) this.index(child, sentence, seen);
  }

  /** A reading: frames, details and links as multisets, roles by letter, frame order by canonical frame. */
  reading(view: MeaningReading, sentence: boolean): Json {
    const carried = this.carried(view);
    const all = [...view.frames, ...carried.frames];
    const frames = all.map((f) => this.frame(f));
    const at = (index: number): Json => frames[index]!;
    // An entry over a denial on a term (`termOrder`, interpreter.md#pair-table) follows from the frames and the claim alone
    // (rule 2), which compare already, so it is left out: the act sits over it written or omitted, and a clause join's
    // denial compares as its member's.
    // Two first mentions by their nouns, or *something* (`blar`) and one, say the same in either order
    // (`isFirstMention`), so an entry between them is left out too; an *every* phrase, a join that stands for its member
    // (`zal godozel`) or a stance word between them keeps its own entries with each.
    const order: Json[] = [...view.order, ...carried.order]
      .filter((o) => !(isFirstMention(all[o.over]!) && isFirstMention(all[o.under]!)))
      .map((o) => ({ over: at(o.over), under: at(o.under), kind: o.kind }));
    const pairs = [...view.unordered, ...carried.unordered];
    const unordered: Json[] = pairs.map(([x, y]) => multiset([at(x), at(y)]));
    for (const [x, y] of pairs) this.unordered.push({ first: stringify(at(x)), second: stringify(at(y)) });
    // The omitted act word: a sentence with no force frame takes the statement act, with the order `yal` would bring.
    if (sentence && !all.some((f) => f.family === "force")) {
      const act: Json = { family: STATEMENT_ACT.family, key: STATEMENT_ACT.key, values: { ...STATEMENT_ACT.values } };
      all.forEach((frame, index) => {
        const placed = actOrder(frame);
        if (placed === "over") order.push({ over: act, under: at(index), kind: actKind(frame) });
        if (placed === "under") order.push({ over: at(index), under: act, kind: actKind(frame) });
        if (placed === "unsettled") unordered.push(multiset([act, at(index)]));
      });
      frames.push(act);
    }
    const claim = view.claim;
    // "With `oel`, `uol` and `ual` the two ends are treated alike, so either order names the same members"
    // (ranges.md#ranges): the role's word and the range's other end compare as a multiset, the range without its end.
    const ends = new Map<string, MeaningDetail>();
    for (const d of claim.details) if (isEvenRange(d) && d.values["part"] && claim.roles[d.values["part"] as keyof typeof claim.roles] && !ends.has(d.values["part"])) ends.set(d.values["part"], d);
    const roles: Obj = {};
    for (const [letter, term] of Object.entries(claim.roles)) {
      const range = ends.get(letter);
      if (term) roles[letter] = range ? { rangeEnds: multiset([this.term(term), this.term(range.hosted!)]) } : this.term(term);
    }
    const folded = new Set(ends.values());
    // "As a quality, the same word goes on `/ɡ/`" (can-and-cant.md#can-xa): a verbless claim's one quality with *can* on
    // it (`zazozon gozuyexal.`, `zazozon wodaxal gozuyel.`) compares as the verb with the vowel (`zazozon vozuyexal.`).
    const can = claim.verb ? undefined : qualityCan(claim.predicate);
    return {
      frames: multiset(frames),
      order: multiset(order),
      unordered: multiset(unordered),
      stanceLists: view.stanceLists ? multiset(view.stanceLists.map((s) => this.stanceList(s))) : undefined,
      claim: {
        verb: can ? this.term(can) : claim.verb ? this.term(claim.verb) : undefined,
        roles,
        predicate: multiset(can ? [] : claim.predicate.map((t) => this.term(t))),
        details: this.details(claim.details.map((d) => (folded.has(d) ? unhosted(d) : d))),
        clauses: claim.clauses ? this.term(claim.clauses) : undefined,
      },
      links: multiset(this.links(view.links.filter((l) => l.kind !== "anaphor" && !carried.links.has(l) && !isOpeningHook(l)))),
      // Each opening hook gives its own link in text order, the first covering the second and the rest (`er al …`,
      // discourse-hooks.md#discourse-placements), so those links compare as a list.
      hooks: view.links.some(isOpeningHook) ? view.links.filter(isOpeningHook).map((l) => this.link(l)) : undefined,
      unread: view.unread,
    };
  }

  /**
   * A reading's links, a *respectively* pairing once for each set of lists it pairs: "`wubam` can go on either list, and
   * on both lists means the same" (list-structure.md#respectively), so the pairing on either list and the two pairings
   * on both compare as one.
   */
  private links(links: MeaningLink[]): Json[] {
    const out: Json[] = [];
    const pairings = new Set<string>();
    for (const l of links) {
      const value = this.link(l);
      if (l.kind === "pairing") {
        const key = stringify(value);
        if (pairings.has(key)) continue;
        pairings.add(key);
      }
      out.push(value);
    }
    return out;
  }

  /**
   * A carried frame compares as a written one: a holder (holder.md#naming-a-holder: "After a holder, your bare claims go
   * on giving that person's view"), a channel with its offset (evidentiality.md#carry-forward: "your later claims with no
   * channel keep it"; dated-channel.md#counting-from-now: "they keep its offset too") and a notional frame alike. Each
   * carried frame with no attitude of the reading's own over it (no `coveredBy`) joins its frames, after them, with the order and unordered pairs its source reading
   * gives it against the other frames carried with it, and its link is left out. Indices are into the reading's frames
   * followed by the carried ones.
   */
  private carried(view: MeaningReading): { frames: MeaningFrame[]; order: MeaningReading["order"]; unordered: MeaningReading["unordered"]; links: Set<MeaningLink> } {
    const links = view.links.filter((l) => l.kind === "carriedFrame" && l.frame && !l.coveredBy?.length);
    const frames = links.map((l) => l.frame!);
    const index = new Map(frames.map((frame, at) => [frame, view.frames.length + at]));
    const order: MeaningReading["order"] = [];
    const unordered: MeaningReading["unordered"] = [];
    for (const source of new Set(frames.flatMap((frame) => this.ownerOf.get(frame) ?? []))) {
      const place = (at: number): number | undefined => index.get(source.frames[at]!);
      for (const o of source.order) {
        const [over, under] = [place(o.over), place(o.under)];
        if (over !== undefined && under !== undefined) order.push({ over, under, kind: o.kind });
      }
      for (const [x, y] of source.unordered) {
        const [first, second] = [place(x), place(y)];
        if (first !== undefined && second !== undefined) unordered.push([first, second]);
      }
    }
    return { frames, order, unordered, links: new Set(links) };
  }

  private readings(views: MeaningReading[] | undefined, sentence: boolean): Json | undefined {
    return views?.map((r) => this.reading(r, sentence));
  }

  frame(frame: MeaningFrame): Json {
    const known = this.frames.get(frame);
    if (known !== undefined) return known;
    const value: Json = {
      family: frame.family,
      key: frame.key,
      values: frame.key === "edge:tone" ? toneValues(frame.values) : frame.family === "force" ? actValues(frame.values) : iffValues(countValues(frame.values)),
      party: frame.party ? this.term(frame.party) : undefined,
      // A quote frame's content is talk with its own act word; other content is a nested clause.
      content: this.readings(frame.content, frame.family === "quote"),
      hosted: frame.hosted ? this.term(frame.hosted) : undefined,
      inner: frame.inner ? multiset(frame.inner.map((f) => this.frame(f))) : undefined,
      details: frame.details ? this.details(frame.details) : undefined,
      // A restrictor's occasions are its list, in text order, as a join's items are (restrictors.md#only-when-never-hal).
      occasions: frame.occasions ? frame.occasions.map((d) => this.detail(d)) : undefined,
      member: frame.member,
      holderHost: frame.holderHost,
    };
    this.frames.set(frame, value);
    return value;
  }

  private details(details: MeaningDetail[]): Json {
    return multiset(details.map((d) => this.detail(d)));
  }

  private detail(detail: MeaningDetail): Json {
    // A number range on a describing number (`g_3 oel g_5`): its two ends treated alike compare as a multiset of their
    // values, as a number compares by its values (ranges.md#ranges).
    const range = detail.values["number"] !== undefined ? detail.details?.find((d) => isEvenRange(d) && !d.values["part"] && d.hosted?.kind === "number") : undefined;
    if (range) {
      const other = range.hosted as Extract<MeaningTerm, { kind: "number" }>;
      const rest = detail.details!.map((d) => (d === range ? unhosted(d) : d));
      return { ...(this.detail({ ...detail, values: {}, details: rest }) as Obj), rangeEnds: multiset([{ ...countValues(detail.values) }, { ...countValues(other.values ?? {}) }]) };
    }
    // *Can* on one adjective compares by its vowel alone, built into the word (`guzemexam`, `gwuzaruyoxam`) or as `oda`
    // on `/w/` right before it (`wodaxam guzemel`): `oda` takes "the same `x`, vowel, and ending as a verb"
    // (can-and-cant.md#ability-fallback). So the word's key, letter and built vowel, and the frame's key, letter and
    // ending, are how it was written.
    const able = detail.frames?.find((f) => f.family === "ability");
    if (able && (detail.key === "slot:adj" || detail.key === "xFamily:ability")) {
      const { stanceVowel: _vowel, pos: _pos, ...values } = detail.values;
      const frames = detail.frames!.map((f) => (f === able ? { family: "ability", stanceVowel: f.values["stanceVowel"] } : this.frame(f)));
      return { ...(this.detail({ ...detail, key: "slot:adj", values, frames: [] }) as Obj), frames: multiset(frames) };
    }
    return {
      kind: detail.kind,
      key: detail.key,
      values: iffValues(countValues(detail.values)),
      content: this.readings(detail.content, false),
      hosted: detail.hosted ? this.term(detail.hosted) : undefined,
      details: detail.details ? this.details(detail.details) : undefined,
      frames: detail.frames ? multiset(detail.frames.map((f) => this.frame(f))) : undefined,
    };
  }

  private stanceList(list: MeaningStanceList): Json {
    return {
      key: list.key,
      values: { ...list.values },
      members: list.members.map((m) => ("members" in m ? this.stanceList(m) : this.frame(m))),
      inner: list.inner ? multiset(list.inner.map((f) => this.frame(f))) : undefined,
      details: list.details ? this.details(list.details) : undefined,
    };
  }

  private link(link: MeaningLink): Json {
    // A pairing compares by the lists it pairs, the one its `wubam` is on among them (list-structure.md#respectively).
    if (link.kind === "pairing") {
      const lists = [...(link.list ? [link.list] : []), ...(link.partners ?? [])];
      return { kind: link.kind, key: link.key, values: link.values ? { ...link.values } : undefined, lists: multiset(lists.map((t) => this.term(t))) };
    }
    return {
      kind: link.kind,
      key: link.key,
      values: link.values ? { ...link.values } : undefined,
      bind: link.bind,
      shared: link.shared ? { role: link.shared.role } : undefined,
      // An answer by the blanks it fills, not its form (`citation` or `sameRole`), which says only how it was written:
      // "`yel zar vowurol. zazozon.` answers as well as `yel zar vowurol. azozon.`" (fill-ask-jobs.md#short-replies).
      answer: link.answer ? { blanks: link.answer.blanks } : undefined,
      frame: link.frame ? this.frame(link.frame) : undefined,
      coveredBy: link.coveredBy ? multiset(link.coveredBy.map((f) => this.frame(f))) : undefined,
      partners: link.partners?.map((t) => this.term(t)),
      // The open stand-in's `/ɡ/` word (stand-in-vowels.md#stand-in) compares by its values, wherever it sits.
      details: link.details?.length ? this.details(link.details) : undefined,
      // The tone marks on the link's word (tone-marks.md#showing-your-tone).
      frames: link.frames?.length ? multiset(link.frames.map((f) => this.frame(f))) : undefined,
    };
  }

  /** A term's own modifiers: details as a multiset, a closed `gal` adjective row as its adjectives, word-reach frames as a multiset. */
  private extras(term: { details?: MeaningDetail[]; frames?: MeaningFrame[] }): Obj {
    return {
      details: term.details && term.details.length > 0 ? this.details(term.details.flatMap((d) => closedAdjectiveRow(d) ?? [d])) : undefined,
      frames: term.frames && term.frames.length > 0 ? multiset(term.frames.map((f) => this.frame(f))) : undefined,
    };
  }

  term(term: MeaningTerm): Json {
    if (this.inProgress.has(term)) return { cycle: term.kind };
    this.inProgress.add(term);
    try {
      return this.termBody(term);
    } finally {
      this.inProgress.delete(term);
    }
  }

  private termBody(term: MeaningTerm): Json {
    const values = "values" in term && term.values ? { ...countValues(term.values) } : undefined;
    // A bare citation (`citation: "bare"`) says only how the word was written: "`yel zar vowurol. zazozon.` answers as
    // well as `yel zar vowurol. azozon.`" (fill-ask-jobs.md#short-replies).
    if (values) delete values["citation"];
    switch (term.kind) {
      case "thing":
        // A number head (`grodol`, `g#2`) has its writing for a stem; it compares as a number does, by its values. A numeric
        // prefix's stem is its root, which it keeps (`zradoyezaxonom` and `zradoyezaxaram` name two kinds).
        if (values?.["number"] !== undefined && !isNumericPrefix(values)) return { kind: "thing", named: term.named, name: term.name, values, ...this.extras(term) };
        // A role word's ability vowel, when its adjective detail holds the ability frame (`zalazun gwuzaruyoxam.`), is
        // that frame's, compared there (`detail`).
        if (values?.["built"] === "role" && term.details?.some((d) => d.frames?.some((f) => f.family === "ability"))) delete values["stanceVowel"];
        return { kind: "thing", stem: term.stem, named: term.named, name: term.name, values, ...this.extras(term) };
      case "speaker":
      case "listener":
      case "we":
      case "blank":
        return { kind: term.kind, values, ...this.extras(term) };
      // A number word compares by its value, its ending and its plural `-x`, not its writing: "both writings name the
      // same word" (number-markers.md#writing-preferred-shorthand), so `gragel` and `g+3` are one form, while
      // `bl_90x` and `bl_90` differ (digit-strings.md#plural-labels). A count compares by its value (`countValues`).
      case "number":
        return { kind: "number", stem: scalarText(numberValue(term.stem)) ?? (term.stem as unknown as Json), values, ...this.extras(term) };
      case "literal":
        return { kind: "literal", payload: term.payload, values, content: term.content ? this.readings(term.content, true) : undefined, ...this.extras(term) };
      case "pronoun":
        return this.pronoun(term);
      case "list":
        return {
          kind: "list",
          values,
          // A join word compares by the values the list reads it with (`xun` between clauses as `xan`), and the denial
          // `xun` puts on its next clause by its values alone: the view keeps no join word. A tie's members (`oe`) compare
          // as a multiset: "In a tie, the order of the names doesn't matter" (rank-joins.md#rank-joins).
          parts: term.parts.map((part) => ({
            members: part.values?.["series"] === "oe" ? multiset(part.members.map((m) => this.term(m))) : part.members.map((m) => this.term(m)),
            values: part.values ? { ...part.values } : undefined,
            shared: part.shared?.length ? this.details(part.shared) : undefined,
            details: part.details?.length ? this.details(part.details) : undefined,
          })),
          shared: multiset(term.shared.map((s) => ({ role: s.role }))),
          frames: term.frames && term.frames.length > 0 ? multiset(term.frames.map((f) => this.frame(f))) : undefined,
          bound: term.bound ? this.detail(term.bound) : undefined,
          sharedDetails: term.sharedDetails ? this.details(term.sharedDetails) : undefined,
        };
      case "clause":
        return { kind: "clause", reading: this.reading(term.reading, false) };
      case "quote":
        // A fragment's words compare by spelling, in order (the quoted words are exact, spans.md#exact-approximate-proper),
        // and an aside among them by its readings.
        return {
          kind: "quote",
          readings: this.readings(term.readings, true),
          fragment: term.fragment?.map((part) => ("spelling" in part ? { spelling: part.spelling } : { aside: part.aside, readings: this.readings(part.readings, true) })),
          ...this.extras(term),
        };
    }
  }

  /**
   * A bound pronoun by its referent, keeping its ending's sense (pronouns.md): `-r` the one meant, `-l` the antecedent
   * written out (pronouns.md#a-new-one), `-m` a share of it. A role compound keeps its reach and part: "The reach vowel
   * means the same with `-r`: `zwozeduyor` is *the one teaching, in their practiced role*" (roles.md#this-instance-r), so
   * `zwozeduyor` and `zwuzeduyor` differ. A role pointer keeps a reach other than `u` (role-parts.md#reach: "`zwuzer`
   * is *the latest doer*, and `zwozer` is *the latest doer, in their practiced role*"): `zwuzer` names the doer itself,
   * as a resume does, so `zwozer` and `zwuzer` differ. It does not keep its pointer vowel, which only says where to
   * look: `zwuzer` and `zwuzur` that reach one referent are equal (pronouns.md#whoever-it-was: "Once used, `zwuzur`
   * fills the subject like any noun, so a later `zwuzer` reaches it"). A pointer that names a part of what it is bound
   * to (the reader's `names` `part`) keeps that part: on `-r` in its referent (`referent`), so a later pointer that
   * reaches it names the same one, and on `-l` and `-m` beside its ending. A new one on `-l` drops its reach, since
   * it "copies only the noun" (role-parts.md#reach: "so on `-l` the reach vowel changes nothing"). A tag pair keeps its two
   * tags (tag-pronouns.md#tag-pairs). An unbound pronoun compares by its values.
   */
  private pronoun(term: Extract<MeaningTerm, { kind: "pronoun" }>): Json {
    const { bind } = term;
    // A share compares by whose part it is and the sentence that one was said in, which is its event (pronouns.md#share).
    const antecedent = term.antecedent ?? term.share?.of;
    const values = term.values ?? {};
    if (!antecedent) return { kind: "pronoun", sort: term.sort, values: { ...values }, ...this.extras(term) };
    const role = bind === "role";
    const part = namesPart(term);
    if (values["ending"] === "l" && !role && !part) {
      const written = this.term(antecedent);
      return isObj(written) ? { ...written, ...this.extras(term) } : written;
    }
    return {
      kind: "referent",
      ending: values["ending"] === "r" ? undefined : values["ending"],
      sense: values["sense"],
      plural: values["plural"],
      role: role ? "role" : undefined,
      part: role || values["ending"] === "m" || (part && values["ending"] !== "r") ? values["part"] : undefined,
      reach: role || (bind === "pointer" && values["reach"] !== "u") ? values["reach"] : undefined,
      tags: isPair(term) ? values["tag"] : undefined,
      refs: [this.referent(part && values["ending"] === "r" ? term : antecedent, new Set())],
      event: term.share ? (this.sentenceOf.get(term.share.of) ?? null) : undefined,
      ...this.extras(term),
    };
  }

  /**
   * The one a term names: through a chain of `-r` pronouns to the first mention, with the sentence it was met in. A
   * pointer that names a part of what it is bound to adds that part, so the unsaid doer of an event, the one it
   * happened to and the event are three referents: "`zwudur` is *whatever it happened to*, when no sentence said what"
   * (pronouns.md#whoever-it-was), and "`dwuher` is the event's own manner" (role-parts.md#content-of-the-event).
   */
  private referent(term: MeaningTerm, seen: Set<MeaningTerm>): Json {
    if (term.kind === "pronoun" && term.values?.["ending"] === "r" && term.antecedent && !isPair(term) && !seen.has(term)) {
      seen.add(term);
      const named = this.referent(term.antecedent, seen);
      return namesPart(term) && isObj(named) ? { ...named, part: [term.values["part"], named["part"]].filter(Boolean).join(" of ") } : named;
    }
    return { sentence: this.sentenceOf.get(term) ?? null, term: this.term(term) };
  }
}

/**
 * The families that are never in a pair (interpreter.md#pair-table): a written act word gets no pair
 * with them (`scope.ts`), so the omitted one gets none either (`yal zalazun v[vezohul].` is `zalazun v[vezohul].`).
 */
const NEVER_PAIRS = new Set(["bar", "quote", "unknown"]);

/** Where the statement act sits against a whole-clause frame, from the pair table (interpreter.md#pair-table). */
function actOrder(frame: MeaningFrame): "over" | "under" | "unsettled" | undefined {
  if (NEVER_PAIRS.has(frame.family)) return undefined;
  const row = pairRow("force", frame.family);
  // No row: the decided rule, text order; the act word is on the turn's left edge, so it is earlier.
  if (!row) return "over";
  const found = row.cases.find((c) => !c.when || Object.entries(c.when).some(([family, members]) => frame.family === family && frame.member !== undefined && (members as string[]).includes(frame.member)));
  if (!found || found.order === "commutes") return undefined;
  if (found.order === "unsettled") return "unsettled";
  if (found.order === "over") return found.over === "force" ? "over" : "under";
  return "over";
}

function actKind(frame: MeaningFrame): string {
  return pairRow("force", frame.family)?.kind === "wordShape" ? "wordShape" : "rule";
}
