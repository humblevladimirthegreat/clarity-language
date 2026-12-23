/**
 * A stand-in word whose clause the turn writes elsewhere (dependents.md#dependent-clauses, joins.md: `zual gogozel
 * vezuvel thahum blarl. zogozer guzemel.`): a `-rl` pronoun the reader binds to no term in its own sentence, written as
 * its stand-in word (`bl-that-clause`); reading the turn ties it to its clause again (the `grounds` link).
 */
import { built, frontParts } from "../forms/built.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import { isMemberJob } from "../parse/set-jobs.js";
import type { ClassifyTables } from "../parse/classify.js";
import { closedGloss } from "../parse/gloss-inverse.js";
import type { MeaningTerm } from "./meaning.js";
import { viewEnding, viewSeries, type WordEnding } from "./words.js";
import { splitLeaf, type LeafFront } from "../parse/leaf-front.js";

/** The endings of a stand-in pronoun that stands for a clause: locked, open and named. */
const STAND_IN_ENDINGS: readonly WordEnding[] = [ENDING.standInLocked, ENDING.standInOpen, ENDING.standInNamed];

/** A stand-in pronoun with no term it stands for in its sentence, under `pos`, by its series and ending (`blarl` → `bl-that-clause`); else undefined. */
export function standInLeaf(values: Readonly<Record<string, string>>, pos: LeafFront, tables: ClassifyTables): string | undefined {
  const { series, ending } = values;
  if (!series || !ending || !(isMemberJob("parser.WORD_ENDING_CONSTRUCTIONS", ending) && STAND_IN_ENDINGS.includes(ending)) || Object.keys(values).some((key) => key !== "series" && key !== "ending")) return undefined;
  const gloss = closedGloss(built(frontParts(pos), viewSeries(series), viewEnding(ending)), tables);
  return gloss && splitLeaf(gloss).front === pos ? gloss : undefined;
}

/**
 * A bare named stand-in in a `/z/` or `/d/` role: a `-rn` or `-rl` pronoun with no term it stands for, written as its
 * stand-in word. Its sentence comes back only with it after the verb (`zazozon vayebel dorn.`); before the verb the
 * body reads as a short reply.
 */
export function isBareStandIn(term: MeaningTerm, pos: LeafFront, tables: ClassifyTables): boolean {
  if (term.kind !== "pronoun" || term.antecedent || term.sort || (pos !== ROLE.subject && pos !== ROLE.object)) return false;
  const values = term.values ?? {};
  return (values["ending"] === ENDING.standInNamed || values["ending"] === ENDING.standInLocked) && standInLeaf(values, pos, tables) !== undefined;
}
