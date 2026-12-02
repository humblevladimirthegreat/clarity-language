/**
 * Things as role terms (clause.md): the `TERM_REALIZERS` entry for the `thing` kind.
 */
import type { ClassifyTables } from "../parse/classify.js";
import { termEntry } from "./entries.js";
import type { MeaningTerm } from "./meaning.js";
import { type RolePos, unit, cited, withPlural, thingLeaf, adjectives, plainWord } from "./terms.js";
import type { Ending } from "./words.js";

/** A thing term: its head word, cited or under `pos`, then its adjectives; a fraction may follow a plain noun on **-l**. */
function thingRoleWord(term: Extract<MeaningTerm, { kind: "thing" }>, pos: RolePos, ending: Ending | undefined, tables: ClassifyTables): string {
  // A `/ɡl/` word goes before the noun it describes (`glonumul zodozel`, `[gl-angry | z-dog]`).
  const before = (term.details ?? []).filter((d) => d.key === "slot:gl" && !d.details?.length && !d.frames?.length && !d.content);
  const after = (term.details ?? []).filter((d) => !before.includes(d));
  return unit([
    ...before.map((d) => plainWord(d, "gl", d.values.root, tables)),
    cited(withPlural(thingLeaf(term, pos, ending, tables), term.values), term.values),
    ...adjectives(after, tables, !term.named && ending === "l" && term.stem.length === 1 && !term.values.built),
  ]);
}

export const THING_TERMS = termEntry(["thing"], thingRoleWord);
