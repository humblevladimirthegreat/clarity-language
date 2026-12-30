/**
 * For the tests that `retie-docs -- --forms` leaves as they are, since they hold both spellings of a trade (those of
 * `src/forms/` and the oracle's, which it never reads, and any other that says `// retie: skip`): a test's text as the tree spells it. The
 * tests are written in the spellings of `test-spelling.json`, each spelling set by job as the tree had it when that file
 * was written; `written` respells a text from those to the tree's, by the retie's own respeller, and gives it back as it
 * is while the two agree. So a trade committed to the tree changes no test and no line of the JSON file. A member that the
 * file does not list is written as the tree spells it now. A wrong form is spelled by the `wordShape` that states its
 * fault, as a row's reject witness is (`respellWitness`). One that cannot be spelled so throws, and so does a bare stem
 * whose ending nothing names; a word that no grammar reads and no shape states is taken for English. A single form is
 * asked by its job instead: `memberText`, or `onEnding` for an ending.
 *
 * A text as it reads after a trade the test itself makes is `written(text, trade)`, the trade named by its jobs: both
 * ends of the respelling are then traded, so where they agree the text is still compared as the test writes it.
 */
import { readFileSync } from "node:fs";

import { hasSelfSlot } from "../learner-name.js";
import { isTreeRoot, loadDefaultTables } from "../parse/default-tables.js";
import { followNames } from "../retie/follow.js";
import { partIndex } from "./drill-sets.js";
import { isBareRoot } from "./fragments.js";
import { formOfJob, type FormInventory } from "./inventory.js";
import { formsMap, readSpellingInventory, type SpellingInventory } from "./map.js";
import { inventoryMovedBy } from "./moved-inventory.js";
import { formsRetieContext, nameMoves, respellWords, type FormsRetieChange, type FormsRetieContext, type FormsRetieLine } from "./retie.js";
import type { JobSet, MemberJob } from "./set-jobs.js";
import { asSetForms, asSpelling, spellingMoves } from "./spelling.js";
import { isWordOrWrongForm, respellWitness } from "./witness.js";
import { isPlainEnding, PLAIN_ENDINGS } from "./word-endings.js";
import { builtWordParser } from "./word-grammar.js";

const WRITTEN = JSON.parse(readFileSync(new URL("test-spelling.json", import.meta.url), "utf8")) as Record<string, Record<string, string>>;

/** A trade a test makes in memory: a set, and the jobs of the two members that take each other's spelling. */
export type JobTrade = { [S in JobSet]: readonly [set: S, a: MemberJob<S>, b: MemberJob<S>] }[JobSet];

/** `inventory` with each trade made in turn, and everything made of the traded members (`inventoryMovedBy`). */
export function inventoryTraded(inventory: FormInventory, ...trades: readonly JobTrade[]): FormInventory {
  return trades.reduce((from, [set, a, b]) => {
    const [one, other] = [formOfJob(from, set, a), formOfJob(from, set, b)];
    return inventoryMovedBy(from, new Map([[set, spellingMoves([[one, other], [other, one]])]]), `${set}: ${a} and ${b} traded`);
  }, inventory);
}

/** `inventory` with its sets spelled as `sets`, each overlay row's sense form with its member. */
function respelled(inventory: SpellingInventory, sets: SpellingInventory["sets"]): SpellingInventory {
  const moved = new Map(Object.entries(inventory.sets).flatMap(([set, forms]) => (set.startsWith("overlay.") ? Object.entries(forms).map(([job, form]) => [form, sets[set]![job]!] as const) : [])));
  return { sets, overlays: inventory.overlays.map((row) => ({ ...row, senseForm: asSpelling(moved.get(row.senseForm) ?? row.senseForm) })) }; // fallback: a row whose set names no job keeps its form
}

/** The inventory the tests are written in: the tree's (`tree`), each member of `test-spelling.json` spelled as it says. */
export function writtenInventory(tree: SpellingInventory): SpellingInventory {
  return respelled(tree, Object.fromEntries(
    Object.entries(tree.sets).map(([set, forms]) => [set, Object.fromEntries(Object.entries(forms).map(([job, form]) => [job, WRITTEN[set]?.[job] ?? form]))]), // fallback: a member newer than the file is written as the tree spells it
  ));
}

const formsOf = (name: string, { sets }: SpellingInventory): FormInventory => ({ name, sets: Object.fromEntries(Object.entries(sets).map(([set, forms]) => [set, asSetForms(forms)])) });

/** `tree` after some trades, as a trade committed to it would leave it. */
export function treeTraded(tree: SpellingInventory, ...trades: readonly JobTrade[]): SpellingInventory {
  return respelled(tree, inventoryTraded(formsOf("the tree traded", tree), ...trades).sets);
}

/** The two ends after some trades, with the word parser of each. */
type TradedEnds = { from: SpellingInventory; to: SpellingInventory; source: FormsRetieContext["source"]; tree: FormsRetieContext["tree"] };

/** What `written` keeps for one tree: the tests' inventory and the tree's (undefined while the two agree), those after each list of trades, and each text spelled. */
type TreeSpelling = { ends: { from: SpellingInventory; to: SpellingInventory } | undefined; byTrades: Map<string, TradedEnds>; byText: Map<string, string> };
const byTree = new WeakMap<SpellingInventory, TreeSpelling>();

function spellingOf(tree: SpellingInventory): TreeSpelling {
  let found = byTree.get(tree);
  if (!found) {
    const from = writtenInventory(tree);
    const moved = Object.entries(tree.sets).some(([set, forms]) => Object.entries(forms).some(([job, form]) => from.sets[set]![job] !== form));
    byTree.set(tree, (found = { ends: moved ? { from, to: tree } : undefined, byTrades: new Map(), byText: new Map() }));
  }
  return found;
}

function endsAfter({ ends, byTrades }: TreeSpelling, trades: readonly JobTrade[]): TradedEnds | undefined {
  if (!ends) return undefined;
  const key = JSON.stringify(trades);
  let found = byTrades.get(key);
  if (!found) {
    const after = (name: string, end: SpellingInventory) => {
      const inventory = inventoryTraded(formsOf(name, end), ...trades);
      return { spelling: respelled(end, inventory.sets), parser: builtWordParser(inventory) };
    };
    const [from, to] = [after("the tests' spelling", ends.from), after("the tree's spelling", ends.to)];
    byTrades.set(key, (found = { from: from.spelling, to: to.spelling, source: from.parser, tree: to.parser }));
  }
  return found;
}

/**
 * Words that show what the endings, the act words, the hooks, the join series and the vowel series are made of, as `sets`
 * spells them: a short text (a hook compound alone, a hook prefix, a word in backticks) need not show it.
 */
function sampleWords(sets: SpellingInventory["sets"]): string[] {
  const { concrete, named } = sets["parser.WORD_ENDING_CONSTRUCTIONS"]!;
  const whole = ["closed.turn", "closed.discourseHook", "closed.pointBackHook", "parser.HOOK_EXTRA_NOUN", "parser.HOOK_IN_CLAUSE"].flatMap((set) => Object.values(sets[set]!));
  const { subject, nextDescriber } = sets["form.roleLetter"]!;
  const reached = Object.values(sets["form.vowelSeries"]!).map((vowels) => `${subject}${nextDescriber}${vowels}${subject}azozo${concrete}`);
  return [...whole, `${subject}azozo${named}`, `${subject}azozo${concrete}`, ...Object.values(sets["parser.JOIN_SERIES"]!).map((series) => `${subject}${series}${concrete}`), ...reached];
}

/**
 * The retie's context from the tests' spelling to the tree's, each set's made-of measured on `words` and the sample
 * words. The two parsers are given, since a map finds its own by the tree's spelling, which a traded end has not.
 */
function contextFor(words: readonly string[], spelling: TreeSpelling, trades: readonly JobTrade[]): FormsRetieContext | undefined {
  const found = endsAfter(spelling, trades);
  if (!found) return undefined;
  const { from, to, source, tree } = found;
  return formsRetieContext(formsMap("the tests' spelling", "", from, to, (parser) => partIndex([...words, ...sampleWords(from.sets)], parser), source), new Set(), tree, source);
}

/**
 * A bare stem of several roots that holds a moved ending (`eyonazozo`, a holder with no role letter) and is no compound's,
 * so nothing says which of its letters is the ending. It is shaped as a long root, which `respellWords` passes over.
 */
function unspelledStem(text: string, ctx: FormsRetieContext): string | undefined {
  const letters = PLAIN_ENDINGS.flatMap((ending) => ctx.moved.get(`parser.WORD_ENDING_CONSTRUCTIONS.${ending}`)?.from ?? []); // fallback: an ending the trade does not move
  return (text.match(/(?<![A-Za-z-])[aeou][a-z]{6,}(?![A-Za-z-])/g) ?? []).find( // fallback: a text with no stem
    (word) => isBareRoot(word) && letters.some((letter) => word.includes(letter)) && !isTreeRoot(word) && !ctx.inventory.stems?.has(word) && !loadDefaultTables().compounds.has(word),
  );
}

/** A compound of two published roots, joined on `concrete`, for a test that needs one whose letters say two things after a trade. */
type TwoWayCompound = { stem: string; left: string; join: "concrete"; right: string };

/**
 * The compounds that split a second way once their join's letter `from` is spelled `to`, on whichever tree the test runs:
 * `left` and the new join start a longer root, and the second letter of `right` is an ending before another root
 * (`ahuloraho`, as `ahunoraho` also `ahuno` + `r` + `aho`). A test of such a trade cannot rest on the dictionary's own
 * rows, since a trade back splits none of them.
 */
export function twoWayCompounds(from: string, to: string): TwoWayCompound[] {
  const roots = [...loadDefaultTables().published.keys()];
  const published = new Set(roots);
  return roots.flatMap((long) => {
    const left = long.slice(0, -2);
    if (long.at(-2) !== to || !published.has(left)) return [];
    return roots.filter((right) => right[0] === long.at(-1) && isPlainEnding(right[1]!) && published.has(right.slice(2))).map((right) => ({ stem: `${left}${from}${right}`, left, join: "concrete" as const, right }));
  });
}

let read: SpellingInventory | undefined;

/**
 * `text`, written in the tests' spelling, as the tree spells it: its Ageben words, a wrong form by its row's shape, and
 * the names in a gloss or in English (`z-Azozon | v-walk`). With `trades`, both spellings are taken after them, for what
 * a test expects of its own trade. A word, a wrong form or a bare stem that no rule spells throws, naming it.
 */
export function written(text: string, ...trades: readonly JobTrade[]): string {
  return writtenOn((read ??= readSpellingInventory()), text, ...trades);
}

/** `text` as `written` gives it on a tree whose inventory is `tree`. */
export function writtenOn(tree: SpellingInventory, text: string, ...trades: readonly JobTrade[]): string {
  const spelling = spellingOf(tree);
  const key = JSON.stringify([text, ...trades]);
  const had = spelling.byText.get(key);
  if (had !== undefined) return had;
  // Each name of a gloss or of the English, as a word that the map can read.
  const named = (text.match(/[A-Z][a-z]+/g) ?? []).map((name) => `z${name.toLowerCase()}`); // fallback: a text with no name
  const ctx = contextFor([text, ...named], spelling, trades);
  let out = text;
  if (ctx) {
    const changes: FormsRetieChange[] = [];
    for (const name of named) respellWords(name, ctx, 0, changes);
    const words: FormsRetieChange[] = [];
    const left: FormsRetieLine[] = [];
    respellWitness(text, undefined, ctx, words, left);
    // A capitalized word is a name, which moves as one below; read as a word it would lose its capital. A `SELF` slot keeps its own.
    const stem = unspelledStem(text, ctx);
    // A word with a capital is a name, or a gloss that holds one, which the names below move; one of no grammar and no shape is English.
    const unspelled = stem === undefined ? left.find((line) => !/[A-Z]/.test(text.slice(line.index, line.index + line.text.length)) && isWordOrWrongForm(line.text, ctx)) : { text: stem, detail: "a bare stem, which no rule splits at its ending" };
    if (unspelled) throw new Error(`written: ${JSON.stringify(text)}: \`${unspelled.text}\`: ${unspelled.detail}. Name its form by its job (memberText, onEnding)`);
    for (const { from, to, index } of words.filter((change) => hasSelfSlot(change.from) || !/^[A-Z]/.test(change.from)).reverse()) out = out.slice(0, index) + to + out.slice(index + from.length);
    out = followNames(out, nameMoves(changes, ctx)).text;
  }
  spelling.byText.set(key, out);
  return out;
}
