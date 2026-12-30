/**
 * Things as role terms (clause.md): the `TERM_REALIZERS` entry for the `thing` kind.
 */
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import type { ClassifyTables } from "../parse/classify.js";
import { termEntry } from "./entries.js";
import type { MeaningDetail, MeaningTerm } from "./meaning.js";
import { unit, cited, withPlural, thingLeaf, adjectives, plainWord, landmarkOf } from "./terms.js";
import { hostSide } from "./rows.js";
import { hostedStyle, type ListStyle, hookFront } from "./lists.js";
import { relationWord } from "./details-likeness.js";
import type { Ending } from "./words.js";
import { beforeNounSpan, isBeforeNounSpan } from "./details-g-span.js";
import { fractionLeaf, isPlainCount, isPlainCountEnd } from "./numbers.js";
import { LEFT_BOUND } from "../forms/leaf-front.js";
import type { ClaimRole } from "../interpret/claim-roles.js";

/** A `/ɡ/` relation word that hosts a `bl-` word (`gorel blazozon`, `guvam blodozel`), which a later `/ɡ/` word after it would describe. */
const isHostingRelation = (d: MeaningDetail): boolean => d.key.startsWith("overlay:") && d.key.endsWith(`:${ROLE.adjective}`) && !!d.values["gloss"] && !d.values["root"] && !!d.hosted;

/**
 * The hosting relation words that go before the noun as `gl-` (longer-chains.md#complex-chaining: "you cannot put
 * two relation words *after* the same first noun … put one before the noun with `gl-`"): all but the last, and the
 * last too when it ends the term and a `/ɡ/` word follows (`style.beforeG`).
 */
export function beforeNounRelations(details: readonly MeaningDetail[], style: ListStyle | undefined): MeaningDetail[] {
  const hosting = details.filter(isHostingRelation);
  const last = hosting.at(-1);
  return last && style?.beforeG && details.at(-1) === last ? hosting : hosting.slice(0, -1);
}

/** A plain adjective with no words of its own, which a `gl-` word before the noun can carry. */
const isBareAdjective = (d: MeaningDetail): boolean => d.key === "slot:adj" && !d.details?.length && !d.frames?.length && !d.content;

/**
 * The plain adjectives that go before the noun as `gl-` (left-bound-adjectives.md#left-bound-adjectives: either order
 * reads alike): on the side `sentence.npPackage.adjectivePackage` names, `afterHost`, none, except those of a term that is the
 * whole of a verbless body and has nothing else after its noun, where a `/ɡ/` word ending the body would be its predicate
 * (`style.adjsBefore`, predication.md#property-is-adj); on `beforeHost`, each one.
 */
export function beforeNounAdjectives(details: readonly MeaningDetail[], style: ListStyle | undefined): MeaningDetail[] {
  const predicateAfter = !!style?.adjsBefore && details.every(isBareAdjective);
  return predicateAfter || hostSide("sentence.npPackage.adjectivePackage") === "before" ? details.filter(isBareAdjective) : [];
}

/** A thing term's details written before its noun, and those after it, in order. */
function nounSides(term: Extract<MeaningTerm, { kind: "thing" }>, style: ListStyle | undefined): { relations: MeaningDetail[]; before: MeaningDetail[]; after: MeaningDetail[] } {
  const relations = beforeNounRelations(term.details ?? [], style);
  const adjectivesBefore = beforeNounAdjectives(term.details ?? [], style);
  const before = (term.details ?? []).filter((d) => relations.includes(d) || isBeforeNounSpan(d) || adjectivesBefore.includes(d));
  return { relations, before, after: (term.details ?? []).filter((d) => !before.includes(d)) };
}

/**
 * A plain noun on **-l**, one unnamed, unbuilt root, or one thing a name applies to on **-ln** (`zazozoln grudol`,
 * proper-names.md#name-instance--ln), which makes a minus number right after it a fraction (measures-and-percent.md#fractions).
 */
const isPlainNoun = (term: Extract<MeaningTerm, { kind: "thing" }>, ending: Ending | undefined): boolean =>
  term.stem.length === 1 && !term.values["built"] && (term.named ? term.values["ending"] === ENDING.nameInstance : ending === ENDING.concrete);

/**
 * Whether a minus number written right after `term`'s phrase is a fraction (measures-and-percent.md#fractions), as the
 * glosser decides it from the word before: the phrase ends in its plain noun on **-l** (or a name's instance on
 * **-ln**), in a plain count, or in a count's range whose far end is a plain count. A tag or a unit's amount after the
 * noun ends it too, and neither is taken as a fraction's word before.
 */
export function endsBeforeFraction(term: MeaningTerm, ending: Ending | undefined, style?: ListStyle): boolean {
  if (term.kind !== "thing" || term.values["reading"] === "kind" || style?.tags?.has(term)) return false;
  const { after } = nounSides(term, style);
  const last = after.at(-1);
  if (!last) return isPlainNoun(term, ending);
  if (!isPlainCount(last) || last.hosted || last.frames?.length || last.content) return false;
  if (!last.details?.length) return true;
  // A count's one range ends the phrase in its far end (terms-range.ts: `[z-dog-x | g-three] | through | g-five`),
  // which is the word before when it is a plain count; a range on **-n** makes the phrase a name.
  const [range, ...more] = last.details;
  return !more.length && range!.kind === "range" && range!.key === "hookJob:span" && range!.values["ending"] !== ENDING.named && !!range!.hosted && isPlainCountEnd(range!.hosted);
}

/** A predicate that is one number word and nothing else (numbers.md#counts), or undefined. */
function numberPredicate(term: MeaningTerm): MeaningDetail | undefined {
  if (term.kind !== "thing" || term.frames?.length || term.details.length !== 1) return undefined;
  const [self] = term.details;
  return self!.key === "lexReading:number" && !self!.hosted && !self!.details?.length ? self : undefined;
}

/** A plain count predicate (`grabal`), which makes a minus number predicate right after it a fraction (measures-and-percent.md#fractions). */
export function isCountPredicate(term: MeaningTerm): boolean {
  const self = numberPredicate(term);
  return !!self && isPlainCount(self);
}

/** A minus number predicate (N ≥ 2), which right after a plain noun or count is a fraction (measures-and-percent.md#fractions: `grugel`). */
export function isFractionPredicate(term: MeaningTerm): boolean {
  const self = numberPredicate(term);
  return !!self && fractionLeaf(self) !== undefined;
}

/** A thing term: its head word, cited or under `pos`, then its adjectives; a fraction may follow a plain noun on **-l**. */
function thingRoleWord(term: Extract<MeaningTerm, { kind: "thing" }>, pos: ClaimRole, ending: Ending | undefined, tables: ClassifyTables, style: ListStyle): string {
  // A `/ɡl/` span goes before the noun it describes (spans-as-words.md#gl-spans: `gl(gerulol) zodozel`, `[gl-ASIDE[g-red] | z-dog]`).
  if (term.values["reading"] === "kind") return kindItself(term, pos, tables, style);
  const hosted = hostedStyle(style);
  const { relations, before, after } = nounSides(term, style);
  return unit([
    ...before.map((d) =>
      relations.includes(d)
        ? relationWord(d, LEFT_BOUND, { degree: (w) => plainWord(w, ROLE.nextDescriber, w.values["root"], tables, hosted), landmark: (t) => landmarkOf(t, tables, hosted) })
        : isBeforeNounSpan(d)
          ? beforeNounSpan(d, tables)
          : plainWord(d, LEFT_BOUND, d.values["root"], tables, hosted),
    ),
    cited(withPlural(thingLeaf(term, pos, ending, tables), term.values), term.values),
    ...adjectives(after, tables, isPlainNoun(term, ending), style),
  ]);
}

/**
 * The kind itself (universals-domains.md#kind-reference): the reader's named thing on the kind word, written as it is
 * said, `zuan` under the role's letter and the kind as its `/ɡ/` word (`[z-the-kind | g-dodo]`), then the kind
 * word's own describing words.
 */
function kindItself(term: Extract<MeaningTerm, { kind: "thing" }>, pos: ClaimRole, tables: ClassifyTables, style: ListStyle): string {
  const kind = withPlural(thingLeaf({ ...term, named: false }, ROLE.adjective, undefined, tables), term.values);
  return unit([`${hookFront(pos, term.values["hook"], tables)}-the-kind`, kind, ...adjectives(term.details, tables, false, style)]);
}

export const THING_TERMS = termEntry(["thing"], thingRoleWord);
