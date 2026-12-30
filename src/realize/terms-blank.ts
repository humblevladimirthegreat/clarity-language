/**
 * Fill-ask blanks as terms (questions.md#fill-ask): the `TERM_REALIZERS` entry for the `blank` kind, and the blank's
 * words under any letter.
 */
import { built, frontParts } from "../forms/built.js";
import { ENDING } from "../grammar/jobs.generated.js";
import type { ClassifyTables } from "../parse/classify.js";
import { fillAskGloss } from "../parse/gloss-inverse.js";
import { type ListStyle, hookFront } from "./lists.js";
import { termEntry } from "./entries.js";
import type { MeaningTerm } from "./meaning.js";
import { STANDALONE, ownFrames, noRule, marked, withPlural, landmarkOf, unit, adjectives } from "./terms.js";
import { viewEnding, viewSeries, type Ending } from "./words.js";
import { numberBlankLeaf } from "./numbers.js";
import { frontText, leafLabel, splitLeaf, type LeafFront } from "../forms/leaf-front.js";
import type { ClaimRole } from "../interpret/claim-roles.js";

/** A fill-ask blank in a role (blankTerm). */
function blankRoleWord(term: Extract<MeaningTerm, { kind: "blank" }>, pos: ClaimRole, _ending: Ending | undefined, tables: ClassifyTables, style: ListStyle): string {
  return blankTerm(term, pos, tables, style);
}

export const BLANK_TERMS = termEntry(["blank"], blankRoleWord);

/**
 * A fill-ask blank (questions.md#fill-ask, fill-ask-roles.md#fill-ask-arity): its join word under `pos`, glossed as the
 * blank it asks for; a hooked one (`[d-for-x-wh | bl-speaker]`, hooked-joins.md#hooked-joins) has its landmark right
 * after it, then any adjectives.
 */
export function blankTerm(term: Extract<MeaningTerm, { kind: "blank" }>, pos: LeafFront, tables: ClassifyTables, style: ListStyle = STANDALONE): string {
  const { series, ending, hook, plural, number, marker, ...rest } = term.values ?? {};
  void plural;
  void marker;
  if (Object.keys(rest).length || ownFrames(term.frames).length) throw noRule("a blank with its own frame");
  // A number blank (digitless-exponents.md#how-many: `drar`), its number on -r with no join, hook or adjective.
  if (number !== undefined) {
    if (series !== undefined || hook !== undefined || ending !== ENDING.resume || term.details?.length) throw noRule("a number blank with a word on it");
    return marked(term.frames, withPlural(numberBlankLeaf(number, pos), term.values));
  }
  // A number blank (`grar`, digitless-exponents.md#how-many) keeps its number word, not a join.
  if (!series || ending !== ENDING.resume) throw noRule("a number blank");
  // The word's parts: the series and ending as the reader read them (an asked time, `har`, `restrictorShape`).
  const plain = fillAskGloss(built(frontParts(pos), viewSeries(series), viewEnding(ending)), tables);
  if (!plain || splitLeaf(plain).front !== pos) throw noRule(`a blank of series ${series} under /${frontText(pos)}/`);
  const head = marked(term.frames, withPlural(`${hookFront(pos, hook, tables)}-${leafLabel(plain)}`, term.values));
  const details = [...(term.details ?? [])];
  const landmark: string[] = [];
  // The time an asked restrictor counts over (`har blazurom`, restrictors.md#time-after-restrictor) follows it the same way.
  if (hook !== undefined || details[0]?.key === "lexReading:restrictor") {
    const bound = details.shift();
    if (bound?.kind !== "bound" || !bound.hosted || bound.details?.length || bound.frames?.length || bound.content) throw noRule("a hooked blank with no landmark");
    landmark.push(landmarkOf(bound.hosted, tables, style));
  }
  return unit([head, ...landmark, ...adjectives(details, tables, false, style)]);
}
