/**
 * Things as role terms (clause.md): the `TERM_REALIZERS` entry for the `thing` kind.
 */
import type { ClassifyTables } from "../parse/classify.js";
import { termEntry } from "./entries.js";
import type { MeaningDetail, MeaningTerm } from "./meaning.js";
import { type RolePos, unit, cited, withPlural, thingLeaf, adjectives, plainWord, landmarkOf } from "./terms.js";
import { hostSide } from "./rows.js";
import { type ListStyle, hookFront } from "./lists.js";
import { relationWord } from "./details-likeness.js";
import type { Ending } from "./words.js";
import { beforeNounSpan, isBeforeNounSpan } from "./details-g-span.js";

/** A `/ɡ/` relation word that hosts a `bl-` word (`gorel blazozon`, `guvam blodozel`), which a later `/ɡ/` word after it would describe. */
const isHostingRelation = (d: MeaningDetail): boolean => d.key.startsWith("overlay:") && d.key.endsWith(":g") && !!d.values["gloss"] && !d.values["root"] && !!d.hosted;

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

/** A thing term: its head word, cited or under `pos`, then its adjectives; a fraction may follow a plain noun on **-l**. */
function thingRoleWord(term: Extract<MeaningTerm, { kind: "thing" }>, pos: RolePos, ending: Ending | undefined, tables: ClassifyTables, style?: ListStyle): string {
  // A `/ɡl/` word goes before the noun it describes (`glonumul zodozel`, `[gl-angry | z-dog]`).
  // A `/ɡl/` span goes there too (spans-as-words.md#gl-spans: `gl(gerulol) zodozel`, `[gl-ASIDE[g-red] | z-dog]`).
  if (term.values["reading"] === "kind") return kindItself(term, pos, tables);
  const relations = beforeNounRelations(term.details ?? [], style);
  // A plain `/ɡl/` word goes on the side `word.gl` names (`beforeHost`); after the noun it is no adjective (a gap).
  const glBefore = (term.details ?? []).some((d) => d.key === "slot:gl") && hostSide("word.gl") === "before";
  const before = (term.details ?? []).filter((d) => relations.includes(d) || isBeforeNounSpan(d) || (glBefore && d.key === "slot:gl" && !d.details?.length && !d.frames?.length && !d.content));
  const after = (term.details ?? []).filter((d) => !before.includes(d));
  return unit([
    ...before.map((d) =>
      relations.includes(d)
        ? relationWord(d, "gl", { degree: (w) => plainWord(w, "w", w.values["root"], tables), landmark: (t) => landmarkOf(t, tables) })
        : isBeforeNounSpan(d)
          ? beforeNounSpan(d, tables)
          : plainWord(d, "gl", d.values["root"], tables),
    ),
    cited(withPlural(thingLeaf(term, pos, ending, tables), term.values), term.values),
    ...adjectives(after, tables, !term.named && ending === "l" && term.stem.length === 1 && !term.values["built"]),
  ]);
}

/**
 * The kind itself (universals-domains.md#kind-reference): the reader's named thing on the kind word, written as it is
 * said, `zuan` under the role's letter and the kind as its `/ɡ/` word (`[z-the-kind | g-dodo]`), then the kind
 * word's own describing words.
 */
function kindItself(term: Extract<MeaningTerm, { kind: "thing" }>, pos: RolePos, tables: ClassifyTables): string {
  const kind = withPlural(thingLeaf({ ...term, named: false }, "g", undefined, tables), term.values);
  return unit([`${hookFront(pos, term.values["hook"])}-the-kind`, kind, ...adjectives(term.details, tables)]);
}

export const THING_TERMS = termEntry(["thing"], thingRoleWord);
