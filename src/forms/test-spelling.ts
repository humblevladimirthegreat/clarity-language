/**
 * For the tests that `retie-docs -- --forms` leaves as they are, since they hold both spellings of a trade (those of
 * `src/forms/`, which it never reads, and any other that says `// retie: skip`): a test's text as the tree spells it. The
 * tests are written in the spellings of `test-spelling.json`, each spelling set by job as the tree had it when that file
 * was written; `written` respells a text from those to the tree's, by the retie's own respeller, and gives it back as it
 * is while the two agree. So a trade committed to the tree changes no test and no line of the JSON file. A member that the
 * file does not list is written as the tree spells it now. A single form is asked by its job instead: `memberText`, or
 * `onEnding` for an ending.
 *
 * A text as it reads after a trade the test itself makes is `written(text, trade)`, the trade named by its jobs: both
 * ends of the respelling are then traded, so where they agree the text is still compared as the test writes it.
 */
import { readFileSync } from "node:fs";

import { followNames } from "../retie/follow.js";
import { partIndex } from "./drill-sets.js";
import { formOfJob, type FormInventory } from "./inventory.js";
import { formsMap, readSpellingInventory, type SpellingInventory } from "./map.js";
import { inventoryMovedBy } from "./moved-inventory.js";
import { formsRetieContext, nameMoves, respellWords, type FormsRetieChange, type FormsRetieContext } from "./retie.js";
import type { JobSet, MemberJob } from "./set-jobs.js";
import { asSetForms, asSpelling, spellingMoves } from "./spelling.js";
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

/** The tests' inventory and the tree's; undefined while the two agree. */
let ends: { from: SpellingInventory; to: SpellingInventory } | undefined | "unread" = "unread";

function endsRead(): { from: SpellingInventory; to: SpellingInventory } | undefined {
  if (ends === "unread") {
    const to = readSpellingInventory();
    const from = writtenInventory(to);
    const moved = Object.entries(to.sets).some(([set, forms]) => Object.entries(forms).some(([job, form]) => from.sets[set]![job] !== form));
    ends = moved ? { from, to } : undefined;
  }
  return ends;
}

/** The two ends after some trades, with the word parser of each. */
type TradedEnds = { from: SpellingInventory; to: SpellingInventory; source: FormsRetieContext["source"]; tree: FormsRetieContext["tree"] };
const byTrades = new Map<string, TradedEnds>();

function endsAfter(trades: readonly JobTrade[]): TradedEnds | undefined {
  const read = endsRead();
  if (!read) return undefined;
  const key = JSON.stringify(trades);
  let found = byTrades.get(key);
  if (!found) {
    const after = (name: string, end: SpellingInventory) => {
      const inventory = inventoryTraded(formsOf(name, end), ...trades);
      return { spelling: respelled(end, inventory.sets), parser: builtWordParser(inventory) };
    };
    const [from, to] = [after("the tests' spelling", read.from), after("the tree's spelling", read.to)];
    byTrades.set(key, (found = { from: from.spelling, to: to.spelling, source: from.parser, tree: to.parser }));
  }
  return found;
}

/**
 * Words that show what the endings, the act words, the hooks and the join series are made of, as `sets` spells them: a
 * short text (a hook compound alone, a word in backticks) need not show it.
 */
function sampleWords(sets: SpellingInventory["sets"]): string[] {
  const { concrete, named } = sets["parser.WORD_ENDING_CONSTRUCTIONS"]!;
  const whole = ["closed.turn", "closed.discourseHook", "closed.pointBackHook", "parser.HOOK_EXTRA_NOUN", "parser.HOOK_IN_CLAUSE"].flatMap((set) => Object.values(sets[set]!));
  const subject = sets["form.roleLetter"]!["subject"]!;
  return [...whole, `${subject}azozo${named}`, `${subject}azozo${concrete}`, ...Object.values(sets["parser.JOIN_SERIES"]!).map((series) => `${subject}${series}${concrete}`)];
}

/**
 * The retie's context from the tests' spelling to the tree's, each set's made-of measured on `words` and the sample
 * words. The two parsers are given, since a map finds its own by the tree's spelling, which a traded end has not.
 */
function contextFor(words: readonly string[], trades: readonly JobTrade[]): FormsRetieContext | undefined {
  const found = endsAfter(trades);
  if (!found) return undefined;
  const { from, to, source, tree } = found;
  const ctx = formsRetieContext(formsMap("the tests' spelling", "", from, to, () => partIndex([...words, ...sampleWords(from.sets)], source)), new Set(), tree);
  // works around: src/forms/map.ts#sourceParserOf: takes the map's old spellings to be the tree's with the moves undone, which a traded end's are not
  return { ...ctx, source, inventory: { ...ctx.inventory, parsers: { from: source, to: tree } } };
}

const byText = new Map<string, string>();

/**
 * `text`, written in the tests' spelling, as the tree spells it: its Ageben words, and the names in a gloss or in English
 * (`z-Azozon | v-walk`). With `trades`, both spellings are taken after them, for what a test expects of its own trade.
 */
export function written(text: string, ...trades: readonly JobTrade[]): string {
  const key = JSON.stringify([text, ...trades]);
  const had = byText.get(key);
  if (had !== undefined) return had;
  // Each name of a gloss or of the English, as a word that the map can read.
  const named = (text.match(/[A-Z][a-z]+/g) ?? []).map((name) => `z${name.toLowerCase()}`); // fallback: a text with no name
  const ctx = contextFor([text, ...named], trades);
  let out = text;
  if (ctx) {
    const changes: FormsRetieChange[] = [];
    for (const name of named) respellWords(name, ctx, 0, changes);
    const words: FormsRetieChange[] = [];
    respellWords(text, ctx, 0, words);
    // A capitalized word is a name, which moves as one below; read as a word it would lose its capital.
    for (const { from, to, index } of words.filter((change) => !/^[A-Z]/.test(change.from)).reverse()) out = out.slice(0, index) + to + out.slice(index + from.length);
    out = followNames(out, nameMoves(changes, ctx)).text;
  }
  byText.set(key, out);
  return out;
}
