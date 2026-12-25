/**
 * For the tests of `src/forms/` and `src/retie/`, which `retie-docs -- --forms` leaves as they are, since they hold both
 * spellings of a trade: a test's text as the tree spells it. The tests are written in the spellings of
 * `test-spelling.json`, each spelling set by job as the tree had it when that file was written; `written` respells a text
 * from those to the tree's, by the retie's own respeller, and gives it back as it is while the two agree. So a trade
 * committed to the tree changes no test and no line of the JSON file. A member that the file does not list is written as
 * the tree spells it now. A single form is asked by its job instead: `memberText`, or `onEnding` for an ending.
 */
import { readFileSync } from "node:fs";

import { followNames } from "../retie/follow.js";
import { partIndex } from "./drill-sets.js";
import { formsMap, readSpellingInventory, type FormsMap, type SpellingInventory } from "./map.js";
import { formsRetieContext, nameMoves, respellWords, type FormsRetieChange } from "./retie.js";
import { asSpelling } from "./spelling.js";

const WRITTEN = JSON.parse(readFileSync(new URL("test-spelling.json", import.meta.url), "utf8")) as Record<string, Record<string, string>>;

/** The inventory the tests are written in: the tree's (`tree`), each member of `test-spelling.json` spelled as it says. */
export function writtenInventory(tree: SpellingInventory): SpellingInventory {
  const sets = Object.fromEntries(
    Object.entries(tree.sets).map(([set, forms]) => [set, Object.fromEntries(Object.entries(forms).map(([job, form]) => [job, WRITTEN[set]?.[job] ?? form]))]), // fallback: a member newer than the file is written as the tree spells it
  );
  const back = new Map(Object.entries(tree.sets).flatMap(([set, forms]) => (set.startsWith("overlay.") ? Object.entries(forms).map(([job, form]) => [form, sets[set]![job]!] as const) : [])));
  return { sets, overlays: tree.overlays.map((row) => ({ ...row, senseForm: asSpelling(back.get(row.senseForm) ?? row.senseForm) })) }; // fallback: a row whose set names no job keeps its form
}

const byText = new Map<string, string>();
let ends: { tree: SpellingInventory; from: SpellingInventory; moved: boolean } | undefined;

/** The map from the tests' spelling to the tree's, each set's made-of measured on `words`: a set none of them spells moves nothing in them. */
function mapFor(words: readonly string[]): FormsMap | undefined {
  if (!ends) {
    const tree = readSpellingInventory();
    const from = writtenInventory(tree);
    ends = { tree, from, moved: Object.entries(tree.sets).some(([set, forms]) => Object.entries(forms).some(([job, form]) => from.sets[set]![job] !== form)) };
  }
  const { tree, from, moved } = ends;
  return moved ? formsMap("the tests' spelling", "", from, tree, (parser) => partIndex([...words], parser)) : undefined;
}

/** `text`, written in the tests' spelling, as the tree spells it: its Ageben words, and the names in a gloss or in English (`z-Azozon | v-walk`). */
export function written(text: string): string {
  const had = byText.get(text);
  if (had !== undefined) return had;
  // Each name of a gloss or of the English, as a word that the map can read.
  const named = (text.match(/[A-Z][a-z]+/g) ?? []).map((name) => `z${name.toLowerCase()}`); // fallback: a text with no name
  const map = mapFor([text, ...named]);
  let out = text;
  if (map) {
    const ctx = formsRetieContext(map, new Set());
    const changes: FormsRetieChange[] = [];
    for (const name of named) respellWords(name, ctx, 0, changes);
    out = followNames(respellWords(text, ctx), nameMoves(changes, ctx)).text;
  }
  byText.set(text, out);
  return out;
}
