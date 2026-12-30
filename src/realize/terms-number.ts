/**
 * Numbers as role terms (numbers.md): the `TERM_REALIZERS` entry for the `number` kind.
 */
import type { ClassifyTables } from "../parse/classify.js";
import { termEntry } from "./entries.js";
import type { ListStyle } from "./lists.js";
import type { MeaningTerm } from "./meaning.js";
import { numberTermLeaf } from "./numbers.js";
import { unit, cited, adjectives } from "./terms.js";
import type { Ending } from "./words.js";
import type { ClaimRole } from "../interpret/claim-roles.js";

/** A number term: its number word, cited or under `pos`, then its adjectives. */
function numberRoleWord(term: Extract<MeaningTerm, { kind: "number" }>, pos: ClaimRole, _ending: Ending | undefined, tables: ClassifyTables, style: ListStyle): string {
  return unit([cited(numberTermLeaf(term, pos), term.values), ...adjectives(term.details, tables, false, style)]);
}

export const NUMBER_TERMS = termEntry(["number"], numberRoleWord);
