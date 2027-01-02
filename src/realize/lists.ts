/**
 * Lists for the realizer: a `list` term as its members, then one join word
 * that closes the fence (joins.md#right-close), then the words every member shares (list-structure.md#a-word-for-the-whole-list).
 * The join's word is written from the list's `values.series` and `values.ending`; a list with no members is the
 * standalone join (joins.md#standalone-phrase).
 */
import type { ClassifyTables } from "../parse/classify.js";
import { isMemberJob, membersOfText } from "../forms/set-jobs.js";
import { ENDING, ROLE, SERIES } from "../grammar/jobs.generated.js";
import { fenceJoinLabel, namedInPackage, hookedJoinHookLabel } from "../parse/morph-gloss-labels.js";
import type { MorphGlossContext } from "../parse/morph-gloss-tables.js";
import type { MeaningDetail, MeaningFrame, MeaningTerm } from "./meaning.js";
import { numberDetailLeaf } from "./numbers.js";
import { attempt, PLACEHOLDER, skip, Unrealized } from "./gaps.js";
import { unpickedJoin } from "./unpicked.js";
import { type Ending, hostedUnit } from "./words.js";
import { preferOf } from "./rows.js";
import { frontText, frontLeaf, type LeafFront } from "../forms/leaf-front.js";
import { HOOK_MEMBER_SETS } from "../forms/hook-members.js";

const noRule = (detail: string): Unrealized => new Unrealized("noRule", detail);

/** The glosser's ending and role letter, as its label functions take them. */
type GlossEnding = Parameters<typeof fenceJoinLabel>[1];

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
 * The style of a phrase that a word on another term hosts (a `/ɡ/` word's landmark, a stance word's source): the claim's
 * own (its tags, its stand-in word, its fill-ask), without what says where the outer term stands. Every writer that hosts a
 * phrase passes it on, so a tag on a hosted item, a lone landmark or a hosted list is written by the one rule for a
 * term (`roleUnit`, terms.ts).
 */
export function hostedStyle({ landmark: _landmark, beforeG: _beforeG, adjsBefore: _adjsBefore, item: _item, ...own }: ListStyle): ListStyle {
  return { ...own, standalone: true };
}

/**
 * A join word's label under `pos` by the glosser's own `fenceJoinLabel` (glosses.md#round-trip), so the realizer
 * writes what the glosser writes; `ctx` says which of its readings applies (`standaloneJoin`, `fillAsk`,
 * `kindReference`). A series no join has is a gap.
 */
function joinLabel(values: Record<string, string>, pos: LeafFront, ctx: MorphGlossContext, tables: ClassifyTables): string {
  const { series, ending } = values;
  // A series (its code, as the reader gives it) that no join has is a gap; for any other, the glosser has a label.
  if (!isMemberJob("parser.JOIN_SERIES", series)) throw noRule(`a join of series ${series ?? "?"}`);
  return fenceJoinLabel(series, ending as GlossEnding, isMemberJob("form.roleLetter", pos) ? pos : undefined, ctx);
}

/**
 * The join word's leaf under `pos`: its label (`joinLabel`), `.open` on **-m**; a hooked join's hook before the seam
 * (`z-at-x-everything`, hooked-joins.md#hooked-joins). `standalone` writes a join with no items by its standalone job.
 */
export function joinLeaf(values: Record<string, string>, pos: LeafFront, standalone: boolean, tables: ClassifyTables, fillAsk = false): string {
  const { ending, hook } = values;
  if (ending === ENDING.resume) return unspecifiedLeaf(values, pos, tables, fillAsk);
  if (ending !== ENDING.concrete && ending !== ENDING.abstract) throw noRule(`a join on -${ending ?? "?"}`);
  return `${hookFront(pos, hook, tables)}-${joinLabel(values, pos, standalone ? { standaloneJoin: true } : {}, tables)}`;
}

/**
 * A join on **-n** right inside the `NAME[…]` its fence makes (proper-names.md#titled-phrases): its label with the
 * package's `.named` dropped (`namedInPackage`), or the kind itself (universals-domains.md#kind-reference: `the-kind`).
 */
function namedJoinLeaf(values: Record<string, string>, pos: LeafFront, standalone: boolean, kind: boolean, tables: ClassifyTables): string {
  const ctx: MorphGlossContext = kind ? { kindReference: true } : standalone ? { standaloneJoin: true } : {};
  const label = joinLabel({ ...values, ending: ENDING.named }, pos, ctx, tables);
  return `${hookFront(pos, values["hook"], tables)}-${kind ? label : namedInPackage(label)}`;
}

/**
 * A join on **-r** (joins.md#unspecified-member-r-phrase): the member it stands for, or under a fill-ask question the
 * member asked for, `-x` after it for a group of members (`zarx`, *some of them*), behind a hooked join's hook
 * (`z-at-x-something`).
 */
function unspecifiedLeaf(values: Record<string, string>, pos: LeafFront, tables: ClassifyTables, fillAsk: boolean): string {
  const { hook, plural } = values;
  const label = joinLabel(values, pos, fillAsk ? { fillAsk: true } : {}, tables);
  if (plural !== undefined && plural !== "x") throw noRule(`a join on -r with the plural ${plural}`);
  return `${hookFront(pos, hook, tables)}-${label}${plural ? "-x" : ""}`;
}

/**
 * A join's front: its letter, with a hooked join's hook before the seam (`z-at-x`, hooked-joins.md#hooked-joins), by
 * the glosser's `hookedJoinHookLabel`. The hook is its code, as the reader read it (`readHookMembers`, src/forms/word.ts),
 * so it is read in codes: a label names the hook's job, which its spelling does not change.
 */
export function hookFront(pos: LeafFront, hook: string | undefined, tables: ClassifyTables): string {
  if (hook === undefined) return frontText(pos);
  // A hook the extra-noun grid has no job for is a gap; for any other, the glosser has a label.
  const job = membersOfText(HOOK_MEMBER_SETS, hook).extraNoun;
  if (job === undefined) throw noRule(`a hooked join on the hook ${hook}`);
  return frontLeaf(pos, `${hookedJoinHookLabel(job, isMemberJob("form.roleLetter", pos) ? pos : undefined)}-x`);
}

/** A list-reach frame the join word itself brings: keyed by the join's series, with the join's values and nothing else. */
function ownFrame(frame: MeaningFrame, values: Record<string, string>): boolean {
  if (frame.key !== `joinSeries:${values["series"]}` || frame.party || frame.content || frame.hosted || frame.inner?.length || frame.details?.length) return false;
  const keys = Object.keys(frame.values);
  return keys.length === Object.keys(values).length && keys.every((k) => frame.values[k] === values[k]);
}

/**
 * The denial a sentence-initial `xun` puts on its clause's verb (sentence-linkers.md#continue-x): one member, no join
 * of its own, and only the `joinSeries:not` frame the reader marks `values.from` = `linker`. The linker word says it,
 * so the list writes its member alone, with no `vul`.
 */
export function linkerDenial(term: Extract<MeaningTerm, { kind: "list" }>): boolean {
  return term.members.length === 1 && linkerDenies(term);
}

/**
 * The same denial on a sentence that joins clauses (`xul zalazun veruvol xel zahelan vezuvel.`): its own claim has no
 * verb to hold as a member, so the verb is the denial alone, which the linker word says.
 */
export function linkerDeniesJoin(verb: MeaningTerm | undefined): boolean {
  return verb?.kind === "list" && !verb.members.length && !verb.shared.length && linkerDenies(verb);
}

/** A list with only the denial its sentence's linker puts on it (`from` = `linker`), and no join, shared detail or bound of its own. */
function linkerDenies(term: Extract<MeaningTerm, { kind: "list" }>): boolean {
  const frames = term.frames ?? [];
  return term.parts.length <= 1 && frames.length === 1 && frames[0]!.key === "joinSeries:not" && frames[0]!.values["from"] === "linker" && !term.sharedDetails?.length && !term.bound;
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
  if ((detail.key === "slot:adj" || detail.key === "unit:adverb") && !detail.values["root"]) {
    throw new Unrealized("missingValue", `a shared ${detail.key} that is a built word: the view has no root for it`);
  }
  // A number with no scale that hosts a word (`zal gral blragel`, *more than one: three*) brackets the hosted word with
  // it as a `bl-` word, as the glosser does (`[g-more-than-one | bl-three]`).
  if (detail.key === "lexReading:number" && !detail.values["built"] && detail.hosted && detail.values["scale"] === undefined) {
    return numberDetailLeaf(detail, writers.landmark);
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
 * new-member frame; a later unnamed member is written on its own ending, a `missingValue` gap when the view has none.
 */
export function listGloss(term: Extract<MeaningTerm, { kind: "list" }>, pos: LeafFront, ending: Ending | undefined, writers: ListWriters, style: ListStyle): string {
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
  // The new-member frame's ending is its first member's; an unnamed member after it, or after a cite (`d[azozon] dodozem
  // der`), is written on its own.
  let first = true;
  const outside: string[] = [];
  // Each later fence closes the ones before it, so they are one unit inside it (`[[z-everything | g-cat] | z-not]`).
  // A join on -n makes its whole fence a name, the fences it closes included (in-clause-hooks.md#in-clause,
  // proper-names.md#titled-phrases), unless it is the kind itself (universals-domains.md#kind-reference).
  const pieces = parts.reduce<string[]>((before, part, i) => {
    const own = partPieces(part, i);
    if (joins[i]?.["ending"] === ENDING.named && !isKind(part, i)) return [`NAME[${[...before, ...own].join(" | ")}]`];
    const done = before.length > 1 ? [`[${before.join(" | ")}]`] : before;
    return [...done, ...own];
  }, []);
  const whole = pieces.length === 1 ? pieces[0]! : `[${pieces.join(" | ")}]`;
  return [whole, ...outside].join(" | ");

  /** The kind itself (universals-domains.md#kind-reference): `zuan` with no items and the kind as a SHARED `/ɡ/` word. */
  function isKind(part: (typeof parts)[number], i: number): boolean {
    const values = joins[i];
    const shared = perPart ? (part.shared ?? []) : i === parts.length - 1 ? (term.sharedDetails ?? []) : [];
    return values?.["series"] === SERIES.everythingBut && values["ending"] === ENDING.named && !part.members.length && shared.some((d) => d.key === "slot:adj");
  }

  function partPieces(part: (typeof parts)[number], i: number): string[] {
    const members = part.members.map((m) => {
      const needs = m.kind === "thing" && !m.named;
      const own = needs && first ? ending : undefined;
      first = false;
      const written = member(m, own);
      return style.landmark ? hostedUnit(written) : written;
    });
    const values = joins[i];
    if (!values) return members;
    const allShared = perPart ? (part.shared ?? []) : i === parts.length - 1 ? (term.sharedDetails ?? []) : [];
    // A shared extra-noun hook (of-relations.md: `zual ul banaham`) follows the whole list, outside its unit, as it reads;
    // one on the `/b/` word to its left (`onLeft`) is inside, as the parser brackets a pair on what it describes
    // (`bodozel bogozel bal el blohahal`, and a landmark list's `blodozel blogozel bal el blohahal`).
    const isOutside = (detail: MeaningDetail): boolean => sharedHook(detail) && !detail.values["onLeft"];
    const hooks = allShared.filter(isOutside);
    if (hooks.length && i !== parts.length - 1) throw noRule("a shared extra-noun hook on a fence before the last");
    outside.push(...hooks.map((detail) => attempt(detail.key, () => sharedWord(detail, writers), PLACEHOLDER)));
    const sharedDetails = allShared.filter((detail) => !isOutside(detail));
    const shared = sharedDetails.map((detail) => ({ side: sharedSide(detail), word: attempt(detail.key, () => sharedWord(detail, writers), PLACEHOLDER) }));
    const sharedOn = (side: "beforeHost" | "afterHost") => shared.filter((one) => one.side === side).map((one) => one.word);
    // Only a first fence with no items is the standalone join; a later fence closes the ones before it.
    const standalone = style.standalone && i === 0 && !members.length;
    const plainJoin = values["ending"] !== ENDING.named ? joinLeaf(values, pos, standalone, tables, style.fillAsk) : namedJoinLeaf(values, pos, standalone, isKind(part, i), tables);
    // On a landmark, the `u` join keeps the items' `bl-` (hooks.md#extra-noun: `zazozon el blohahal blezahol blul.`,
    // `blur`); the pages write the other joins after `bl-` items plain (`blodahal blozedel bal`).
    const hostedJoin = style.landmark && values["series"] === SERIES.not ? hostedUnit(plainJoin) : plainJoin;
    const join = `${tones[0]?.values["mark"] ?? ""}${hostedJoin}`;
    const landmark = term.bound && (i === hooked || (hooked < 0 && i === parts.length - 1)) ? attempt(term.bound.key, () => boundLandmark(term.bound!, writers), [PLACEHOLDER]) : [];
    // *Respectively* sits right before the join word of the later list (list-structure.md#respectively).
    const respectively = style.respectively?.has(term) && i === parts.length - 1 ? [frontLeaf(ROLE.nextDescriber, "respectively")] : [];
    // The SHARED words beside the join word (`sharedSide`): before it, then the marker; after it, past the landmark.
    return [...members, ...respectively, ...sharedOn("beforeHost"), ...(marked[i]?.marker ?? []), join, ...landmark, ...sharedOn("afterHost")];
  }
}
