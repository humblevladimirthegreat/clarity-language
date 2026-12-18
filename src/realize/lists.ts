/**
 * Lists for the realizer: a `list` term as its members, then one join word
 * that closes the fence (joins.md#right-close), then the words every member shares (list-structure.md#a-word-for-the-whole-list).
 * The join's word is written from the list's `values.series` and `values.ending`; a list with no members is the
 * standalone join (joins.md#standalone-phrase).
 */
import type { ClassifyTables } from "../parse/classify.js";
import { jobOfFormIn } from "../forms/inventory.js";
import type { MeaningDetail, MeaningFrame, MeaningTerm } from "./meaning.js";
import { attempt, PLACEHOLDER, skip, Unrealized } from "./gaps.js";
import { unpickedJoin } from "./unpicked.js";
import type { Ending } from "./words.js";
import { preferOf } from "./rows.js";

const noRule = (detail: string): Unrealized => new Unrealized("noRule", detail);

/**
 * Each join series' job in a morph gloss (glosses.md#round-trip), and the standalone job where a join with no items has
 * its own (*none*, *no*, *everything*). The realizer writes the label itself, as it does a number's, so it imports no
 * glosser table; `spell` keeps only a line that glosses back to it, so a label that drifts fails the round trip.
 */
const JOB: Record<string, string> = {
  a: "and",
  o: "rank/more",
  ao: "in-order",
  u: "not",
  ua: "everything-but",
  uo: "rank/less",
  e: "or-exactly-one",
  ae: "and/or",
  oe: "equal-rank",
  ue: "anything-but",
};
const STANDALONE_JOB: Record<string, string> = { a: "none", e: "no-options", u: "no", ua: "everything", ue: "anything-goes" };
/**
 * A join on **-r** stands for one member of its list that the speaker does not name (joins.md#unspecified-member-r-phrase),
 * and its vowel keeps its meaning: *something*, *anything*, *whatever ranks highest*, *something else*. Only a
 * one-vowel join takes **-r**, so a two-vowel series has no row.
 */
const UNSPECIFIED_JOB: Record<string, string> = { a: "something", e: "anything", o: "whatever-ranks", u: "something-else" };

/**
 * A join on **-r** in a fill-ask question (fill-ask-roles.md#fill-ask-vowels-and-how-many-items-you-list) is the member asked for, by series; on
 * `/th/` it asks for grounds, each series its own question (verb-and-stance-joins.md#standalone-stance-joins), under
 * `any` for every other letter.
 */
const FILL_ASK_JOB: Record<string, Record<string, string>> = {
  th: {
    a: "why",
    u: "why-else",
    ao: "what-settles-it",
    ua: "what-overall-take",
    uo: "what-objection",
    ae: "how-to-take-it",
    oe: "torn-between-what",
    ue: "ruled-out-what",
  },
  any: { a: "wh", e: "any", o: "which-rank", u: "wh-else" },
};

/**
 * A hooked join's hook (hooked-joins.md#hooked-joins-hooks), by the job in `parser.HOOK_EXTRA_NOUN` of the free hook the
 * reader records in the join's `values.hook`: its extra-noun job, `-l` the exact relation and `-m` the zone. A hook on **-r** points back
 * (hooked-joins.md#hooked-joins-point-back): it takes no `bl-` word, and its bound is the landmark pronoun.
 */
const HOOK: Record<string, string> = {
  in: "in",
  amid: "amid",
  on: "on",
  over: "over",
  at: "at",
  near: "near",
  toward: "toward",
  inTheDirectionOf: "in-the-direction-of",
  from: "from",
  awayFrom: "away-from",
  outOf: "out-of",
  outFromAmong: "out-from-among",
  through: "through",
  byWayOf: "by-way-of",
  for: "for",
  usedBy: "used-by",
  using: "using",
  by: "by",
  against: "against",
  contraryTo: "contrary-to",
  inThere: "in.there",
  there: "there",
  onIt: "on.it",
  fromThere: "from.there",
  throughThere: "through.there",
  forThat: "for.that",
  withIt: "with.it",
};

/** On `/h/`, a point-back hook names a time (hooked-joins.md#hooked-joins-time). */
const TIME_POINT_BACK: Record<string, string> = { inThere: "within.then", there: "at.then", fromThere: "since.then" };

/**
 * How a realized list writes its parts: `standalone` false writes a join with no items by its listed job; a list in
 * `respectively` takes `w-respectively` right before its join (list-structure.md#respectively); a term in `tags` takes
 * its tag right after it (tag-pronouns.md#naming-with-a-tag).
 */
export type ListStyle = {
  standalone: boolean;
  respectively?: ReadonlySet<MeaningTerm>;
  /** The claim's assigning tags by the term each names (tags.ts); a term's writer takes its tag out when it writes it. */
  tags?: Map<MeaningTerm, string>;
  /** A landmark list (locative-relations.md: `hedam bledavol blezahol bal`): each member a `bl-` word, the join a `b-` word. */
  landmark?: boolean;
  /** A fill-ask question's clause (the force frame's `ask: fillAsk`): a join on **-r** is the asked member (`d-wh`). */
  fillAsk?: boolean;
  /**
   * A `/ɡ/` word follows the term (a verbless clause's predicate), which would describe its last `bl-` word
   * (longer-chains.md#complex-chaining), so the term writes a relation word that hosts one before its noun as `gl-`.
   */
  beforeG?: boolean;
  /**
   * The term is the whole of a verbless body, with no predicate or detail beside it: a `/ɡ/` word after it would be the predicate
   * (predication.md#property-is-adj), so the term writes its plain adjectives before its noun as `gl-` (`glonumul zodozel`).
   */
  adjsBefore?: boolean;
  /**
   * A verb list's item (verb-and-stance-joins.md#vp-clause-forms): the clause ends at its verb, so its recipient and
   * extra nouns come before it (`[b-Ahelan | v-tell]`).
   */
  item?: boolean;
  /**
   * The ending each hosted phrase's new-member frame records (frames-binder.ts): a shared hook's landmark after an
   * *everything* join brings one in (`zual ul banaham`, of-relations.md), and the list writes it on that ending.
   */
  hostedEndings?: ReadonlyMap<MeaningTerm, Ending>;
  /**
   * The turn's stand-in word for a hosted clause (body-stand-in.ts), its clause kept for after the body: a CLUES bar's
   * grounds (stance-bars.md: `zanal theyom blarl zol garolem zanal gamezem.`) is `bl-that-clause`, as a channel's is.
   * Undefined for a clause no stand-in word hosts.
   */
  clause?: (term: Extract<MeaningTerm, { kind: "clause" }>) => string | undefined;
};

/**
 * The join word's leaf under `pos`: its series' job, `.open` on **-m** (an open `e` is *or*), `.named` on **-n**; a
 * hooked join's hook before the seam (`z-at-x-everything`, hooked-joins.md#hooked-joins).
 */
export function joinLeaf(values: Record<string, string>, pos: string, standalone: boolean, tables: ClassifyTables, fillAsk = false): string {
  const { series, ending, hook } = values;
  if (ending === "r") return unspecifiedLeaf(values, pos, tables, fillAsk);
  const job = (series && standalone ? STANDALONE_JOB[series] : undefined) ?? (series ? JOB[series] : undefined);
  if (!job || !series) throw noRule(`a join of series ${series ?? "?"}`);
  const front = hookFront(pos, hook, tables);
  if (ending === "l") return `${front}-${job}`;
  if (ending === "m") return standalone && series === "ue" ? `${front}-anything-offered` : `${front}-${series === "e" ? "or" : job}.open`;
  throw noRule(`a join on -${ending ?? "?"}`);
}

/**
 * A join on **-r** (joins.md#unspecified-member-r-phrase): the member it stands for, `-x` after it for a group of
 * members (`zarx`, *some of them*), behind a hooked join's hook (`z-at-x-something`).
 */
function unspecifiedLeaf(values: Record<string, string>, pos: string, tables: ClassifyTables, fillAsk: boolean): string {
  const { series, hook, plural } = values;
  const job = series ? ((fillAsk && FILL_ASK_JOB[pos]?.[series]) || (fillAsk ? FILL_ASK_JOB["any"]![series] : UNSPECIFIED_JOB[series])) : undefined;
  if (!job) throw noRule(`a join of series ${series ?? "?"} on -r`);
  if (plural !== undefined && plural !== "x") throw noRule(`a join on -r with the plural ${plural}`);
  return `${hookFront(pos, hook, tables)}-${job}${plural ? "-x" : ""}`;
}

/**
 * A join's front: its letter, with a hooked join's hook before the seam (`z-at-x`, hooked-joins.md#hooked-joins), by the
 * hook's job in the tables' inventory.
 */
export function hookFront(pos: string, hook: string | undefined, tables: ClassifyTables): string {
  if (hook === undefined) return pos;
  const job = jobOfFormIn(tables.inventory, "parser.HOOK_EXTRA_NOUN", hook);
  if (job === undefined || !HOOK[job]) throw noRule(`a hooked join on the hook ${hook}`);
  if (pos === "h" && TIME_POINT_BACK[job]) return `${pos}-${TIME_POINT_BACK[job]}-x`;
  return `${pos}-${HOOK[job]}-x`;
}

/** A list-reach frame the join word itself brings: keyed by the join's series, with the join's values and nothing else. */
function ownFrame(frame: MeaningFrame, values: Record<string, string>): boolean {
  if (frame.key !== `joinSeries:${values["series"]}` || frame.party || frame.content || frame.hosted || frame.inner?.length || frame.details?.length) return false;
  const keys = Object.keys(frame.values);
  return keys.length === Object.keys(values).length && keys.every((k) => frame.values[k] === values[k]);
}

/**
 * The denial a sentence-initial `xun` puts on its clause's verb (sentence-linkers.md#continue-x): one member, no join
 * of its own, and only the `joinSeries:u` frame the reader marks `values.from` = `linker`. The linker word says it,
 * so the list writes its member alone, with no `vul`.
 */
export function linkerDenial(term: Extract<MeaningTerm, { kind: "list" }>): boolean {
  const frames = term.frames ?? [];
  return term.members.length === 1 && term.parts.length <= 1 && frames.length === 1 && frames[0]!.key === "joinSeries:u" && frames[0]!.values["from"] === "linker" && !term.sharedDetails?.length && !term.bound;
}

/** What writes one member under the list's role letter: a role term, a verb or a predicate word. */
export type MemberWriter = (member: MeaningTerm, ending: Ending | undefined) => string;

/**
 * What writes the list's other words: a SHARED word after the join, and a hooked join's landmark as a `bl-` word; the
 * tables whose inventory names a hooked join's hook.
 */
export type ListWriters = { member: MemberWriter; shared: (detail: MeaningDetail) => string; landmark: (term: MeaningTerm) => string; tables: ClassifyTables };

/**
 * A hooked join's bound (hooked-joins.md#hooked-joins): the hook rides in the join word (`joinLeaf`, from the list's
 * `values.hook`), and the landmark is the `bl-` word right after it.
 */
function boundLandmark(bound: MeaningDetail, writers: ListWriters): string[] {
  if (!bound.hosted) throw noRule("a hooked join with no landmark");
  // A hook that points back (hooked-joins.md#hooked-joins-point-back) writes no `bl-` word: the hook carries it.
  if (pointsBack(bound)) return [];
  if (bound.details?.length || bound.frames?.length || bound.content) throw noRule("a hooked join's bound with its own detail");
  return [writers.landmark(bound.hosted)];
}

/** A point-back bound: the landmark pronoun alone, with nothing of its own. */
function pointsBack(bound: MeaningDetail): boolean {
  const hosted = bound.hosted;
  return hosted?.kind === "pronoun" && hosted.bind === "landmark" && !bound.details?.length && !bound.frames?.length && !bound.content;
}

/**
 * A SHARED word after the join (list-structure.md#a-word-for-the-whole-list): the kind every member is (`zual godozel`), or
 * a word that describes each member (`distribute`: a `/ɡ/` after a noun join, an `/h/` after a verb join). A built
 * word has no plain root in the view: a `missingValue` gap.
 */
function sharedWord(detail: MeaningDetail, writers: ListWriters): string {
  const role = detail.values["role"];
  // A scale (comparatives.md#comparatives) or equative (comparatives.md#equatives) word is the quality a rank join's
  // members are placed on, written after the join as a kind word is. A `/ɡ/` on `-x` after an `a` join is a property
  // of the whole (collectives.md#adjectives-g: `zavonal zuwal zal garolemx`), its `-x` on the word. An `ordinary` word
  // follows a join the page's table gives no use (`zodozel zogozel zel garolem`): with items it describes them, by
  // list-structure.md#a-word-for-the-whole-list's second rule, written after the join as the others are.
  const roles = ["kind", "distribute", "scale", "equative", "collective", "ordinary"];
  if (!roles.includes(role ?? "")) throw noRule(`a shared ${role ?? detail.key}`);
  if ((detail.key === "slot:adj" || detail.key === "unit:h") && !detail.values["root"]) {
    throw new Unrealized("missingValue", `a shared ${detail.key} that is a built word: the view has no root for it`);
  }
  return writers.shared(detail);
}

/** A SHARED extra-noun hook that describes each member (of-relations.md: `zual ul banaham`, *everything from a town*). */
function sharedHook(detail: MeaningDetail): boolean {
  return detail.key === "hookJob:extraNoun" && detail.values["role"] === "distribute";
}

/**
 * The side of the join a SHARED word takes (a host slot): a collective's from its row (`shared.collective`'s
 * `preferSlot`, collectives.md#adjectives-g), any other's after the join.
 */
function sharedSide(detail: MeaningDetail): "beforeHost" | "afterHost" {
  const slot = detail.values["role"] === "collective" ? preferOf("shared.collective").preferSlot : "afterHost";
  if (slot !== "beforeHost" && slot !== "afterHost") throw noRule(`a shared word in the place ${slot ?? "(none)"}`);
  return slot;
}

/**
 * A list term's gloss unit: `[members | join | shared words]`. `ending` is the first member's, from the list's
 * new-member frame; a later unnamed member has no ending in the view, a `missingValue` gap.
 */
export function listGloss(term: Extract<MeaningTerm, { kind: "list" }>, pos: string, ending: Ending | undefined, writers: ListWriters, style: ListStyle): string {
  const { member, tables } = writers;
  if (linkerDenial(term)) return member(term.members[0]!, ending);
  const parts = term.parts.length ? term.parts : [{ members: term.members }];
  const read = parts.map((part, i) => part.values ?? (i === parts.length - 1 ? term.values : undefined));
  // The unpicked marker before a join (knowing.md#when-unsure) is written right before the join word, on the ending
  // the reader moved to `values.unpicked` (unpicked.ts).
  const marked = parts.map((part, i) => (read[i] ? unpickedJoin("details" in part ? part.details : undefined, read[i]) : undefined));
  const joins = marked.map((join) => join?.values);
  // A `u` join's denial reaches only its items (joins.md#negation-u): the join's own frame, which its word writes.
  // A word-scope tone mark on a list with no items is its join word's, the list's one word, written in front of it
  // (tone-marks.md#showing-your-tone: `?zar vowurol.`, *someone, maybe, walks*).
  const wordTone = (frame: MeaningFrame): boolean => frame.key === "edge:tone" && frame.values["scope"] === "word" && !!frame.values["mark"];
  const lone = parts.length === 1 && !term.members.length && !parts[0]!.members.length;
  const tones = lone ? (term.frames ?? []).filter(wordTone) : [];
  if (tones.length > 1) throw noRule("two word tone marks on one join word");
  const other = (term.frames ?? []).filter((frame) => !joins.some((values) => values && ownFrame(frame, values)) && !tones.includes(frame));
  for (const frame of other) skip(frame.key, noRule(`a list with the frame ${frame.key}`));
  // A fence of several parts closes each with its own join, the SHARED words of each right after it
  // (list-structure.md#fence-nesting); one part takes the list's own shared words.
  if (joins.some((values, i) => !values && i < parts.length - 1)) throw noRule("a fence with no join before the last");
  const perPart = parts.some((part) => part.shared);
  if (perPart && parts.reduce((n, part) => n + (part.shared?.length ?? 0), 0) !== (term.sharedDetails?.length ?? 0)) {
    throw new Unrealized("missingValue", "a list whose SHARED words are not all on a part");
  }
  // A hooked join's landmark rides right after the join that holds the hook.
  const hooked = joins.findIndex((values) => values?.["hook"] !== undefined);
  // Only the first unnamed member's ending is in the view; a later one gets none, and its writer says so.
  let first = true;
  const outside: string[] = [];
  // Each later fence closes the ones before it, so they are one unit inside it (`[[z-everything | g-cat] | z-not]`).
  // A join on -n makes its whole fence a name, the fences it closes included (in-clause-hooks.md#in-clause,
  // proper-names.md#titled-phrases), unless it is the kind itself (universals-domains.md#kind-reference).
  const pieces = parts.reduce<string[]>((before, part, i) => {
    const own = partPieces(part, i);
    if (joins[i]?.["ending"] === "n" && !isKind(part, i)) return [`NAME[${[...before, ...own].join(" | ")}]`];
    const done = before.length > 1 ? [`[${before.join(" | ")}]`] : before;
    return [...done, ...own];
  }, []);
  const whole = pieces.length === 1 ? pieces[0]! : `[${pieces.join(" | ")}]`;
  return [whole, ...outside].join(" | ");

  /** The kind itself (universals-domains.md#kind-reference): `zuan` with no items and the kind as a SHARED `/ɡ/` word. */
  function isKind(part: (typeof parts)[number], i: number): boolean {
    const values = joins[i];
    const shared = perPart ? (part.shared ?? []) : i === parts.length - 1 ? (term.sharedDetails ?? []) : [];
    return values?.["series"] === "ua" && values["ending"] === "n" && !part.members.length && shared.some((d) => d.key === "slot:adj");
  }

  function partPieces(part: (typeof parts)[number], i: number): string[] {
    const members = part.members.map((m) => {
      const needs = m.kind === "thing" && !m.named;
      const own = needs && first ? ending : undefined;
      if (needs) first = false;
      const written = member(m, own);
      return style.landmark ? written.replace(/^(\[?)b-/, "$1bl-") : written;
    });
    const values = joins[i];
    if (!values) return members;
    const allShared = perPart ? (part.shared ?? []) : i === parts.length - 1 ? (term.sharedDetails ?? []) : [];
    // A shared extra-noun hook (of-relations.md: `zual ul banaham`) follows the whole list, outside its unit, as it reads.
    const hooks = allShared.filter(sharedHook);
    if (hooks.length && i !== parts.length - 1) throw noRule("a shared extra-noun hook on a fence before the last");
    outside.push(...hooks.map((detail) => attempt(detail.key, () => sharedWord(detail, writers), PLACEHOLDER)));
    const sharedDetails = allShared.filter((detail) => !sharedHook(detail));
    const shared = sharedDetails.map((detail) => ({ side: sharedSide(detail), word: attempt(detail.key, () => sharedWord(detail, writers), PLACEHOLDER) }));
    const sharedOn = (side: "beforeHost" | "afterHost") => shared.filter((one) => one.side === side).map((one) => one.word);
    // Only a first fence with no items is the standalone join; a later fence closes the ones before it.
    const plainJoin = values["ending"] !== "n" ? joinLeaf(values, pos, style.standalone && i === 0 && !members.length, tables, style.fillAsk) : isKind(part, i) ? `${hookFront(pos, values["hook"], tables)}-the-kind` : joinLeaf({ ...values, ending: "l" }, pos, false, tables);
    const join = `${tones[0]?.values["mark"] ?? ""}${plainJoin}`;
    const landmark = term.bound && (i === hooked || (hooked < 0 && i === parts.length - 1)) ? attempt(term.bound.key, () => boundLandmark(term.bound!, writers), [PLACEHOLDER]) : [];
    // *Respectively* sits right before the join word of the later list (list-structure.md#respectively).
    const respectively = style.respectively?.has(term) && i === parts.length - 1 ? ["w-respectively"] : [];
    // The SHARED words beside the join word (`sharedSide`): before it, then the marker; after it, past the landmark.
    return [...members, ...respectively, ...sharedOn("beforeHost"), ...(marked[i]?.marker ?? []), join, ...landmark, ...sharedOn("afterHost")];
  }
}
