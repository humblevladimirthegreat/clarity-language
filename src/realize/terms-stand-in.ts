/**
 * A stand-in word whose clause the turn writes elsewhere (dependents.md#dependent-clauses, joins.md: `zual gogozel
 * vezuvel thahum blarl. zogozer guzemel.`): a `-rl` pronoun the reader binds to no term in its own sentence, written as
 * its stand-in word (`bl-that-clause`); reading the turn ties it to its clause again (the `grounds` link).
 */
import { builtText } from "../forms/built.js";
import { ENDING, endingCode, isEnding } from "../parse/ending-jobs.js";
import type { ClassifyTables } from "../parse/classify.js";
import { seriesGlossIndex } from "../parse/gloss-inverse.js";
import type { MeaningTerm } from "./meaning.js";
import { viewEndingCode, viewSeriesCode, type WordEnding } from "./words.js";
import { ROLE } from "../parse/role-jobs.js";
import { frontCode, splitLeaf, type LeafFront } from "../parse/leaf-front.js";

const byForm = new WeakMap<ClassifyTables, Map<string, string>>();

/** Each stand-in word's surface in codes (`blarl`) → its gloss (`bl-that-clause`), from the gloss index's closed forms. */
function standInGlosses(tables: ClassifyTables): Map<string, string> {
  let map = byForm.get(tables);
  if (!map) {
    map = new Map();
    const standIn = new RegExp(`^[a-z]+?[aeiou]{1,2}(?:${STAND_IN_ENDINGS.map(endingCode).join("|")})$`);
    for (const [gloss, surfaces] of seriesGlossIndex(tables).forms) {
      for (const form of [...surfaces].map(builtText)) if (standIn.test(form) && !map.has(form)) map.set(form, gloss);
    }
    byForm.set(tables, map);
  }
  return map;
}

/** The endings of a stand-in pronoun that stands for a clause: locked, open and named. */
const STAND_IN_ENDINGS: readonly WordEnding[] = [ENDING.standInLocked, ENDING.standInOpen, ENDING.standInNamed];

/** A stand-in pronoun with no term it stands for in its sentence, under `pos`, by its series and ending; else undefined. */
export function standInLeaf(values: Readonly<Record<string, string>>, pos: LeafFront, tables: ClassifyTables): string | undefined {
  const { series, ending } = values;
  if (!series || !ending || !(isEnding(ending) && STAND_IN_ENDINGS.includes(ending)) || Object.keys(values).some((key) => key !== "series" && key !== "ending")) return undefined;
  const gloss = standInGlosses(tables).get(`${frontCode(pos)}${viewSeriesCode(series)}${viewEndingCode(ending)}`);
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
