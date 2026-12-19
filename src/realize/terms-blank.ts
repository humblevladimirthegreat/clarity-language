/**
 * Fill-ask blanks as terms (questions.md#fill-ask): the `TERM_REALIZERS` entry for the `blank` kind, and the blank's
 * words under any letter.
 */
import type { ClassifyTables } from "../parse/classify.js";
import { fillAskGloss } from "../parse/gloss-inverse.js";
import { spellCode, spellFront } from "../parse/word-codes.js";
import { type ListStyle, hookFront } from "./lists.js";
import { termEntry } from "./entries.js";
import type { MeaningTerm } from "./meaning.js";
import { type RolePos, STANDALONE, ownFrames, noRule, marked, withPlural, landmarkOf, unit, adjectives } from "./terms.js";
import type { Ending } from "./words.js";
import { numberBlankLeaf } from "./numbers.js";

/** A fill-ask blank in a role (blankTerm). */
function blankRoleWord(term: Extract<MeaningTerm, { kind: "blank" }>, pos: RolePos, _ending: Ending | undefined, tables: ClassifyTables, style: ListStyle): string {
  return blankTerm(term, pos, tables, style);
}

export const BLANK_TERMS = termEntry(["blank"], blankRoleWord);

/**
 * A fill-ask blank (questions.md#fill-ask, fill-ask-roles.md#fill-ask-arity): its join word under `pos`, glossed as the
 * blank it asks for; a hooked one (`[d-for-x-wh | bl-speaker]`, hooked-joins.md#hooked-joins) has its landmark right
 * after it, then any adjectives.
 */
export function blankTerm(term: Extract<MeaningTerm, { kind: "blank" }>, pos: string, tables: ClassifyTables, style: ListStyle = STANDALONE): string {
  const { series, ending, hook, plural, number, marker, ...rest } = term.values ?? {};
  void plural;
  void marker;
  if (Object.keys(rest).length || ownFrames(term.frames).length) throw noRule("a blank with its own frame");
  // A number blank (digitless-exponents.md#how-many: `drar`), its number on -r with no join, hook or adjective.
  if (number !== undefined) {
    if (series !== undefined || hook !== undefined || ending !== "r" || term.details?.length) throw noRule("a number blank with a word on it");
    return marked(term.frames, withPlural(numberBlankLeaf(number, pos), term.values));
  }
  // A number blank (`grar`, digitless-exponents.md#how-many) keeps its number word, not a join.
  if (!series || ending !== "r") throw noRule("a number blank");
  // The series and ending are codes, written as the tables' inventory spells them (an asked time, `har`, by
  // `parser.TIME_JOINS`, `restrictorShape`).
  const join = spellCode("parser.TIME_JOINS", series + ending, tables.inventory, { pos });
  const plain = fillAskGloss(`${spellFront(pos, tables.inventory)}${join}`, tables);
  if (!plain?.startsWith(`${pos}-`)) throw noRule(`a blank of series ${series} under /${pos}/`);
  const head = marked(term.frames, withPlural(`${hookFront(pos, hook, tables)}-${plain.slice(pos.length + 1)}`, term.values));
  const details = [...(term.details ?? [])];
  const landmark: string[] = [];
  if (hook !== undefined) {
    const bound = details.shift();
    if (bound?.kind !== "bound" || !bound.hosted || bound.details?.length || bound.frames?.length || bound.content) throw noRule("a hooked blank with no landmark");
    landmark.push(landmarkOf(bound.hosted, tables, style));
  }
  return unit([head, ...landmark, ...adjectives(details, tables)]);
}
