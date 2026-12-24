/**
 * A made-up design for the design search's tests: grammar files, and an inventory of the sets given beside the sets of
 * the tree the form space and its program read letters from; and the tree's row-driven sets, each with a swap to try.
 */
import { invariant } from "../../../src/assert.js";
import { defaultFormInventory, membersByJob, type FormInventory } from "../../../src/forms/inventory.js";
import { asSetForms, spellingMoves } from "../../../src/forms/spelling.js";
import type { GrammarFile } from "../../../src/grammar/types.js";
import { drillVerdicts } from "./build.js";
import type { Design } from "./cost.js";

const LETTER_SETS = ["form.letter", "form.vowelSeries", "form.pluralMark", "form.roleLetter", "parser.JOIN_SERIES", "parser.WORD_ENDING_CONSTRUCTIONS"];

/** A design of `files` over the made-up `sets`, each its members' spellings by job. */
export function fixtureDesign(files: readonly GrammarFile[], sets: Readonly<Record<string, Readonly<Record<string, string>>>>): Design {
  const letters = Object.fromEntries(LETTER_SETS.map((set) => [set, membersByJob(defaultFormInventory(), set)]));
  return { files, inventory: { name: "fixture", sets: { ...letters, ...Object.fromEntries(Object.entries(sets).map(([set, forms]) => [set, asSetForms(forms)])) } } };
}

/** Every set the drill reports row-driven (src/forms/drill-baseline.json). */
export function rowDrivenSets(): string[] {
  const verdicts = drillVerdicts();
  return Object.keys(verdicts).filter((set) => verdicts[set]!.verdict === "row-driven");
}

/** The swap of a set's first two members, as a candidate's trade and as moves, form to form. */
export function firstSwap(inventory: FormInventory, set: string): { trade: Record<string, Record<string, string>>; moves: ReturnType<typeof spellingMoves> } {
  const [first, second] = Object.entries(membersByJob(inventory, set));
  invariant(first && second, () => `${set} has no two members to swap`);
  const [[one, a], [two, b]] = [first, second];
  return { trade: { [set]: { [one]: b, [two]: a } }, moves: spellingMoves([[a, b], [b, a]]) };
}
