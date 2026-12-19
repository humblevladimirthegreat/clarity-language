/**
 * A stand-in word whose clause the turn writes elsewhere (dependents.md#dependent-clauses, joins.md: `zual gogozel
 * vezuvel thahum blarl. zogozer guzemel.`): a `-rl` pronoun the reader binds to no term in its own sentence, written as
 * its stand-in word (`bl-that-clause`); reading the turn ties it to its clause again (the `grounds` link).
 */
import type { ClassifyTables } from "../parse/classify.js";
import { spellCode, spellFront } from "../parse/word-codes.js";
import { seriesGlossIndex } from "../parse/gloss-inverse.js";
import type { MeaningTerm } from "./meaning.js";

const byForm = new WeakMap<ClassifyTables, Map<string, string>>();

/** Each stand-in word's surface (`blarl`) → its gloss (`bl-that-clause`), from the gloss index's closed forms. */
function standInGlosses(tables: ClassifyTables): Map<string, string> {
  let map = byForm.get(tables);
  if (!map) {
    map = new Map();
    for (const [gloss, surfaces] of seriesGlossIndex(tables).forms) {
      for (const form of surfaces) if (/^[a-z]+?[aeiou]{1,2}r[lmn]$/.test(form) && !map.has(form)) map.set(form, gloss);
    }
    byForm.set(tables, map);
  }
  return map;
}

/** A stand-in pronoun with no term it stands for in its sentence, under `pos`, by its series and ending; else undefined. */
export function standInLeaf(values: Readonly<Record<string, string>>, pos: string, tables: ClassifyTables): string | undefined {
  const { series, ending } = values;
  if (!series || !ending || !/^r[lmn]$/.test(ending) || Object.keys(values).some((key) => key !== "series" && key !== "ending")) return undefined;
  const gloss = standInGlosses(tables).get(`${spellFront(pos, tables.inventory)}${spellCode("parser.TIME_JOINS", series + ending, tables.inventory, { pos })}`);
  return gloss?.startsWith(`${pos}-`) ? gloss : undefined;
}

/**
 * A bare named stand-in in a `/z/` or `/d/` role: a `-rn` or `-rl` pronoun with no term it stands for, written as its
 * stand-in word. Its sentence comes back only with it after the verb (`zazozon vayebel dorn.`); before the verb the
 * body reads as a short reply.
 */
export function isBareStandIn(term: MeaningTerm, pos: string, tables: ClassifyTables): boolean {
  if (term.kind !== "pronoun" || term.antecedent || term.sort || (pos !== "z" && pos !== "d")) return false;
  const values = term.values ?? {};
  return (values["ending"] === "rn" || values["ending"] === "rl") && standInLeaf(values, pos, tables) !== undefined;
}
