/**
 * The forms drill (docs/meta/grammar-tables.md#forms-drill): for one set, each member takes the next member's
 * spelling; every corpus text that uses the set is respelled, the engines run on it under the traded inventory and on
 * the original under the default, and the set is row-driven when every value is the same up to the respelling.
 */
import { assertNever, invariant } from "../assert.js";
import type { GrammarFile } from "../grammar/types.js";
import { formatReadings } from "../interpret/cli.js";
import { formatProbe, runProbeCase, type ProbeCase } from "../interpret/probe.js";
import { readText } from "../interpret/read.js";
import { parseCompoundCsv } from "../lexicon-compounds.js";
import { parseOverlayCsv, parsePublishedCsv, type OverlayRow } from "../lexicon-search.js";
import { createClassifyTablesFromRows, type ClassifyTables } from "../parse/classify.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { ConstructionError } from "../parse/enforce.js";
import { memberText } from "./set-jobs.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { morphGlossLine } from "../parse/morph-gloss.js";
import { parseWithTables } from "../parse/parse-core.js";
import { scanWordTokens } from "./span-scan.js";
import { tryParseWord } from "../parse/try-parse.js";
import { actWordJob, codeSets } from "./word-codes.js";
import { wordParserFor } from "./word-grammar.js";
import { project } from "../realize/meaning.js";
import { readData } from "../repo-paths.js";
import { isPhrase, readTurn } from "../round-trip/corpus.js";
import { realizeViews } from "../round-trip/round-trip.js";
import { formsSource, type FormsText } from "./corpus.js";
import {
  closedWordMoves,
  cycleOf,
  heldBackMembers,
  measureSets,
  partIndex,
  placedAfter,
  tradedInventory,
  tradedMembers,
  tradedOverlays,
  type HeldBack,
  type MadeOf,
  type PartIndex,
} from "./drill-sets.js";
import { defaultFormInventory, type FormInventory, formOfJob, membersByJob, movedFormInventory, spellingRoot } from "./inventory.js";
import { hookSpellingParts } from "./hook-members.js";
import { respellNameLabels } from "./name-labels.js";
import { DEFAULT_INVENTORY, respelledWords, respellerParts, respellText, respellWord, textWords, type Inventory } from "./respell.js";
import { type Spelling, asSpelling, spellingMoves } from "./spelling.js";

/** The engines the drill compares, in the order it runs them; a text differs at the first that differs. */
export const DRILL_STAGES = ["parse", "read", "realize", "solve"] as const;
export type DrillStage = (typeof DRILL_STAGES)[number];

/**
 * A text whose values differ, with the first engine that differs and that engine's two values: the original's carried
 * forward through the trade (`expected`), and the respelled text's (`got`).
 */
export type DrillDiff = { source: string; text: string; respelled: string; stage: DrillStage; expected: string; got: string };

/**
 * One set's drill: its made-of, its held-back members, and either `noTrade` (fewer than two members to trade, or none
 * a word spells), or the count of texts that use the set (`texts`) and of those that differ, with the first three, and
 * with `all` the rest after them (`rest`).
 */
export type SetResult = {
  set: string;
  madeOf: MadeOf;
  held: HeldBack[];
  traded: string[];
  noTrade: boolean;
  texts: number;
  differ: number;
  first: DrillDiff[];
  rest?: DrillDiff[];
};

/** The engines' value for one text, one per stage, computed when first asked. */
type Values = Partial<Record<DrillStage, string>>;

/** A rejection's id, or its class when it carries none. */
function rejectionOf(error: unknown): string {
  if (error instanceof ConstructionError) return error.rejection;
  return error instanceof Error ? error.name || "Error" : "error";
}

/** The first line of a throw, the value an engine's crash records. */
function thrown(error: unknown): string {
  return `error ${(error instanceof Error ? error.message : String(error)).split("\n")[0]}`;
}

/** A stage's value of `text` under `tables`: what `npm run engine-diff` records for it, before its hash. */
async function stageValue(stage: DrillStage, text: string, tables: ClassifyTables): Promise<string> {
  switch (stage) {
    case "parse": {
      let result;
      try {
        result = parseWithTables(text, tables);
      } catch (error) { // fallback: reported: a rejection, or any throw's class, is the parse value the drill compares
        return `reject ${rejectionOf(error)}`;
      }
      try {
        return `accept ${morphGlossLine(text, tables, { strict: true, parsed: result })}`;
      } catch (error) { // fallback: reported: a gloss throw is the value the drill compares
        return `gloss error ${rejectionOf(error)}`;
      }
    }
    case "read":
      try {
        return formatReadings(readText(text, tables)).join("\n");
      } catch (error) { // fallback: reported: a reader throw is the value the drill compares
        return thrown(error);
      }
    case "realize":
      try {
        const out = realizeViews(project(readTurn(text, tables), tables), tables, isPhrase(text));
        return "gap" in out ? `gap ${out.gap.kind} ${out.gap.key}` : `realized ${out.ageben} = ${out.gloss}`;
      } catch (error) { // fallback: reported: a realizer throw is the value the drill compares
        return thrown(error);
      }
    case "solve": {
      const probe: ProbeCase = { label: "", line: 1, turns: [{ speaker: "speaker", at: 0, text, line: 1 }], questions: [] };
      try {
        return formatProbe(await runProbeCase(probe, tables, {}), 0).slice(1).join("\n");
      } catch (error) { // fallback: reported: a solver throw is the value the drill compares
        return thrown(error);
      }
    }
    default:
      return assertNever(stage);
  }
}

/**
 * Each word of `text` that the trade respells, to its respelling in the text (a resume as its antecedent is spelled);
 * and each cite or aside span whole, nested ones too, since a reading names a span by its text (`d[abezum]`), whose front
 * the trade respells with its words (`respellText`).
 */
export function wordTrade(text: string, to: Inventory): Map<string, string> {
  const out = new Map<string, string>();
  for (const { word, next } of respelledWords(text, DEFAULT_INVENTORY, to)) {
    if (next !== word) out.set(word, next);
  }
  const spans = (within: string): string[] =>
    // default inventory: the text a trade respells is the tree's
    scanWordTokens(within, defaultFormInventory()).flatMap((token) => {
      const open = token.search(/[[(]/);
      return open < 0 ? [] : [token, ...spans(token.slice(open + 1, -1))];
    });
  for (const span of spans(text)) {
    const next = respellText(span, DEFAULT_INVENTORY, to);
    if (next !== span) out.set(span, next);
  }
  return out;
}

/**
 * A default value as the traded inventory would give it: each run of letters that is a word the trade respells (the
 * text's own words, and the realized spelling's) written as the trade spells it, and each such word that holds more
 * than letters (a number word, `bl_#22,7`, whose label a reading names) whole. A quoted span the text does not hold
 * is a row message's own example (`zodozel gelazem.` in a short reply's message), which a row writes as it stands, so
 * it stays as it is. A name's gloss label is the name as written (name-labels.ts), so one the value holds takes the
 * trade's spelling of the `named` ending (`z-Azozon` → `z-Azozol`, `[Onurel | Alazun]` inside a span's gloss too).
 */
export function forward(value: string, text: string, trade: ReadonlyMap<string, string>, to: Inventory): string {
  const realized = /^realized (.*) = /.exec(value);
  const words = realized ? new Map([...trade, ...wordTrade(realized[1]!, to)]) : trade;
  const letters = "[a-z]+(?:'[a-z]+)*";
  const marked = [...words.keys()].filter((word) => !new RegExp(`^${letters}$`).test(word)).sort((a, b) => b.length - a.length);
  const escaped = marked.map((word) => `(?<![a-z])${word.replace(/[.*+?^${}()|[\]\\#-]/g, "\\$&")}(?![a-z0-9])`);
  const runs = new RegExp([...escaped, letters].join("|"), "g");
  const named = memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.named);
  const tradedNamed = to.slots.ending?.get(named) ?? named;
  const respell = (part: string) => respellNameLabels(part.replace(runs, (run) => words.get(run) ?? run), named, tradedNamed);
  return value.replace(/`[^`\n]*`|[^`]+|`/g, (part) => (part.length > 1 && part.startsWith("`") && !text.includes(part.slice(1, -1)) ? part : respell(part)));
}

/** What one drill run shares across sets: the default tables, the corpus, its index, its default values. */
export type DrillContext = {
  tables: ClassifyTables;
  corpus: readonly FormsText[];
  index: PartIndex;
  madeOf: Map<string, MadeOf>;
  held: HeldBack[];
  overlays: OverlayRow[];
  published: ReturnType<typeof parsePublishedCsv>;
  compounds: ReturnType<typeof parseCompoundCsv>;
  defaults: Map<string, Values>;
};

/** The drill's context over `corpus`, with the made-of of every set measured on it. */
export function drillContext(corpus: readonly FormsText[], files?: readonly GrammarFile[]): DrillContext {
  const index = partIndex(corpus.map((item) => item.text));
  return {
    tables: loadDefaultTables(),
    corpus,
    index,
    madeOf: new Map(measureSets(index).map((m) => [m.set, m])),
    held: heldBackMembers(files),
    overlays: parseOverlayCsv(readData("lexicon-overlays.csv")),
    published: parsePublishedCsv(readData("lexicon-published.csv")),
    compounds: parseCompoundCsv(readData("lexicon-compounds.csv")),
    defaults: new Map(),
  };
}

/**
 * The tables the engines run the respelled text under: the spelling inventory with the set's members traded, with the
 * word parser that spells words as it does, and for an overlay set the overlay rows with its senses traded too. A
 * construction group moves the set that spells its members (`hostSet`); a set none spells (construction ids, kinds)
 * runs under the default tables.
 */
export function tradedTables(set: string, cycle: ReadonlyMap<string, string>, ctx: DrillContext): ClassifyTables {
  const madeOf = ctx.madeOf.get(set);
  const to = madeOf && tradedInventory(madeOf, ctx.held.filter((h) => h.set === set), ctx.index, ctx.overlays);
  return movedTables(new Map([[set, cycle]]), to, ctx, `${set} traded`);
}

/**
 * The tables the engines run a text under when some sets' members move, each form of a set's map to its value (a
 * trade's cycle, or a design-search candidate's moves, docs/meta/design-search.md): the spelling inventory they
 * move (`inventoryMovedBy`), then each set the rows place after role letters spelled as `to` writes its words, the overlay rows with the moved senses, and the word parser that
 * spells words as the inventory does. A set the inventory does not host (`hostSet`) moves nothing; the default tables
 * when none moves.
 */
export function movedTables(moves: ReadonlyMap<string, ReadonlyMap<string, string>>, to: Inventory | undefined, ctx: DrillContext, name: string): ClassifyTables {
  const hosted = new Map<string, ReadonlyMap<string, string>>();
  for (const [set, cycle] of moves) {
    const host = hostSet(set, cycle, ctx.tables.inventory);
    if (host) hosted.set(host, new Map([...(hosted.get(host) ?? []), ...cycle]));
  }
  if (hosted.size === 0) return ctx.tables;
  const inventory = recomposedPlaced(inventoryMovedBy(ctx.tables.inventory, hosted, name), new Set(hosted.keys()), to);
  const overlays = movedOverlayRows(ctx.tables.inventory, inventory, ctx.overlays);
  return createClassifyTablesFromRows(ctx.published, overlays, ctx.compounds, inventory, wordParserFor(inventory));
}

/** The words a set's moves take along by the moved spelling, by set: the closed words on a moved role letter (`closedWordMoves`), and the same hook in another set (`hookWordMoves`). */
function wordsSpelledWith(set: string, cycle: ReadonlyMap<string, string>, inventory: FormInventory): Map<string, Map<Spelling, Spelling>> {
  return new Map([...closedWordMoves(set, cycle, inventory), ...hookWordMoves(set, cycle, inventory)]);
}

/** The words a set's moves take along, by set: those of `wordsSpelledWith`, and the closed hooks made of a moved part (`closedHookMoves`). */
export function wordsMovedWith(set: string, cycle: ReadonlyMap<string, string>, inventory: FormInventory): Map<string, Map<Spelling, Spelling>> {
  const words = wordsSpelledWith(set, cycle, inventory);
  return new Map([...words, ...closedHookMoves(inventory, movedFormInventory(inventory, set, spellingMoves(cycle), `${set} moved`, words))]);
}

/**
 * The inventory with some sets' members moved, each form of a set's map to its value: every member that takes its
 * spelling from the same place moves too (`movedFormInventory`), and so do the words `wordsSpelledWith` gives, and the closed hooks made of a moved part (`closedHookMoves`). The sets move in one pass, so two sets that
 * name one member never move it twice. Throws when a member asked to move does not end up as asked, since another
 * set of the trade moves its spelling elsewhere. The drill, a candidate's build and the design search's cost
 * (docs/meta/design-search.md#candidate) all move an inventory by it.
 */
export function inventoryMovedBy(inventory: FormInventory, moves: ReadonlyMap<string, ReadonlyMap<string, string>>, name: string): FormInventory {
  const all = new Map<string, Map<Spelling, Spelling>>();
  const add = (set: string, setMoves: ReadonlyMap<Spelling, Spelling>) => all.set(set, new Map([...(all.get(set) ?? []), ...setMoves]));
  for (const [set, cycle] of moves) for (const [other, words] of wordsSpelledWith(set, cycle, inventory)) add(other, words);
  for (const [set, cycle] of moves) add(set, spellingMoves(cycle));
  const [first, ...rest] = all;
  if (!first) return inventory;
  let moved = movedFormInventory(inventory, ...first, name, new Map(rest));
  const closed = closedHookMoves(inventory, moved);
  if (closed.size > 0) {
    for (const [set, setMoves] of closed) add(set, setMoves);
    const [start, ...others] = all;
    moved = movedFormInventory(inventory, ...start!, name, new Map(others));
  }
  for (const [set, cycle] of moves) {
    const after = membersByJob(moved, set);
    for (const [job, form] of Object.entries(membersByJob(inventory, set))) {
      const to = cycle.get(form);
      invariant(to === undefined || after[job] === to, () => `${name}: ${set}.${job} was to move from ${form} to ${to}, but another member of the trade spells it ${after[job]}`);
    }
  }
  return moved;
}

/**
 * The hook words a trade of hooks moves, by set: a hook is one word whichever set lists it (`ur` is both
 * `closed.discourseHook.dropLast` and `closed.pointBackHook.fromThere`, discourse-hooks.md#discourse), and the sets that spell
 * hooks themselves (`codeSets("hook")`) spell the same word apart, so each member of another such set spelled as a
 * traded hook takes its new spelling too. The trade stays a bijection on hook spellings, so no two hooks are spelled
 * alike. Empty for a trade of anything but hooks: a set some member of which takes its spelling from no hook set.
 */
function hookWordMoves(host: string, cycle: ReadonlyMap<string, string>, inventory: FormInventory): Map<string, Map<Spelling, Spelling>> {
  const out = new Map<string, Map<Spelling, Spelling>>();
  const hookSets: readonly string[] = codeSets("hook");
  if (cycle.size === 0 || !Object.keys(membersByJob(inventory, host)).every((job) => hookSets.includes(spellingRoot(inventory, host, job).set))) return out;
  for (const set of hookSets) {
    if (set === host) continue;
    const moves = spellingMoves(Object.values(membersByJob(inventory, set)).flatMap((form) => (cycle.has(form) ? [[form, cycle.get(form)!] as const] : [])));
    if (moves.size > 0) out.set(set, moves);
  }
  return out;
}

/**
 * What the closed hooks move by when a trade of their parts moves the hooks of the form tables, by set: a hook is its
 * column's vowels and an ending (hooks.md#extra-noun), which `parser.HOOK_EXTRA_NOUN` states by parts, and a closed hook
 * set (`closed.discourseHook`, `closed.pointBackHook`), whose data file spells the same word, takes the spelling the
 * parts give it. Holds each closed hook that `after` leaves behind the form tables' hook of its spelling in `before`.
 */
function closedHookMoves(before: FormInventory, after: FormInventory): Map<string, Map<Spelling, Spelling>> {
  const sets = codeSets("hook").filter((set) => Object.hasOwn(before.sets, set));
  const moves = new Map(
    sets.filter((set) => !set.startsWith("closed.")).flatMap((set) => {
      const now = membersByJob(after, set);
      return Object.entries(membersByJob(before, set)).flatMap(([job, form]) => (now[job] === form ? [] : [[form, now[job]!] as const]));
    }),
  );
  const out = new Map<string, Map<Spelling, Spelling>>();
  for (const set of sets.filter((s) => s.startsWith("closed."))) {
    const now = membersByJob(after, set);
    const its = Object.entries(membersByJob(before, set)).flatMap(([job, form]) => (moves.has(form) && now[job] !== moves.get(form) ? [[form, moves.get(form)!] as const] : []));
    if (its.length > 0) out.set(set, new Map(its));
  }
  return out;
}

/**
 * The inventory with each set the rows place after role letters (`placedAfter`) spelled as the respeller writes its
 * words under the trade `to`: such a set's words hold a part its members do not name (`parser.TIME_JOINS` makes `hual` of
 * the vowels `ua` and **-l**, and the word grammar reads those vowels as a join series), so a trade of that part moves
 * them too, and no traded word on `/h/` is spelled as one of them. So does each set of whole content words (`contentWordSet`):
 * `parser.DEGREE_WORDS` spells `welazem`, whose ending an ending trade moves as it does any content word's.
 */
function recomposedPlaced(inventory: FormInventory, hosts: ReadonlySet<string>, to: Inventory | undefined): FormInventory {
  if (!to) return inventory;
  let out = inventory;
  for (const placed of Object.keys(inventory.sets)) {
    if (hosts.has(placed)) continue;
    const letters = placedAfter(placed);
    if (!letters && !contentWordSet(placed)) continue;
    const moves = new Map<Spelling, Spelling>();
    // default inventory: the respeller reads the tree's spelling; a member made of a moved part has moved already
    for (const [job, form] of Object.entries(membersByJob(defaultFormInventory(), placed))) {
      const next = letters ? new Set(letters.map((pos) => withoutFront(respellWord(pos + form, DEFAULT_INVENTORY, to), to.slots.pos?.get(pos) ?? pos))) : new Set([respellWord(form, DEFAULT_INVENTORY, to)]);
      invariant(next.size === 1, () => `forms drill: ${placed} member ${form} respells differently after ${letters?.join(", ")}`);
      const [spelled] = next;
      const now = formOfJob(inventory, placed, job);
      if (spelled !== now) moves.set(now, asSpelling(spelled!));
    }
    if (moves.size > 0) out = movedFormInventory(out, placed, moves, out.name);
  }
  return out;
}

const contentWordSets = new Map<string, boolean>();

/**
 * Whether a `parser.*` set spells each member itself (no `same`) as a whole content word on its role letter
 * (`parser.DEGREE_WORDS`: `welazem` is `w`, the root `elaze` and **-m**, very-and-slightly.md#grading-a-quality): the
 * word parser reads such a word by its parts, so a trade of a part moves its spelling.
 */
function contentWordSet(set: string): boolean {
  let known = contentWordSets.get(set);
  if (known === undefined) {
    // default inventory: the set as the tree spells it, before any trade
    const inventory = defaultFormInventory();
    const byJob = set.startsWith("parser.") ? membersByJob(inventory, set) : {};
    const jobs = Object.keys(byJob);
    known =
      jobs.length > 0 &&
      jobs.every((job) => spellingRoot(inventory, set, job).set === set) &&
      Object.values(byJob).every((form) => {
        const word = tryParseWord(form);
        return word?.family.kind === "content" && word.pos !== undefined && form.startsWith(memberText("form.roleLetter", word.pos));
      });
    contentWordSets.set(set, known);
  }
  return known;
}

/**
 * A word less its role letter as the trade spells it, which may be longer than the code (`h` written `th` makes
 * `hual` `thual`, whose member is still `ual`).
 */
function withoutFront(word: string, front: string): string {
  invariant(word.startsWith(front), () => `forms drill: ${word} does not start with its role letter ${front}`);
  return word.slice(front.length);
}

/**
 * The inventory set a set's trade moves: the set itself, or for a construction group the inventory does not hold
 * (`parser.FORCE_CONSTRUCTIONS`, whose spelled members are `form.forceVowel`'s), the smallest set that holds every
 * traded spelling; undefined when none does (construction ids, kinds).
 */
function hostSet(set: string, cycle: ReadonlyMap<string, string>, inventory: FormInventory): string | undefined {
  if (Object.hasOwn(inventory.sets, set)) return set;
  if (cycle.size === 0) return undefined;
  const holders = Object.entries(inventory.sets).filter(([, forms]) => [...cycle.keys()].every((form) => Object.values(forms).includes(asSpelling(form))));
  holders.sort((a, b) => Object.keys(a[1]).length - Object.keys(b[1]).length);
  return holders[0]?.[0];
}

/**
 * The overlay rows with every sense the trade moved traded too: an overlay set's own, or one a `parser.*` set names
 * through `same` (`parser.LIVE_CHANNELS`, whose members are `overlay.evidential`'s).
 */
function movedOverlayRows(from: FormInventory, to: FormInventory, overlays: OverlayRow[]): OverlayRow[] {
  let rows = overlays;
  for (const [set, forms] of Object.entries(to.sets)) {
    if (!set.startsWith("overlay.")) continue;
    const before = membersByJob(from, set);
    const moves = new Map(Object.entries(forms).filter(([job, form]) => before[job] !== form).map(([job, form]) => [before[job]!, form]));
    if (moves.size > 0) rows = tradedOverlays(set, moves, rows);
  }
  return rows;
}

/**
 * The first stage at which the respelled text's values differ from the original's carried forward, or undefined.
 * `respelledValues` holds one set's stage values of respelled texts, keyed by stage and text, so a text the corpus
 * holds several times runs through the engines once per set.
 */
async function firstDifference(
  item: FormsText,
  respelled: string,
  to: Inventory,
  tables: ClassifyTables,
  ctx: DrillContext,
  respelledValues: Map<string, string>,
): Promise<Pick<DrillDiff, "stage" | "expected" | "got"> | undefined> {
  const defaults = ctx.defaults.get(item.text) ?? {};
  ctx.defaults.set(item.text, defaults);
  const trade = wordTrade(item.text, to);
  for (const stage of DRILL_STAGES) {
    const before = (defaults[stage] ??= await stageValue(stage, item.text, ctx.tables));
    const key = `${stage}\u0000${respelled}`;
    let after = respelledValues.get(key);
    if (after === undefined) {
      after = await stageValue(stage, respelled, tables);
      respelledValues.set(key, after);
    }
    const expected = forward(before, item.text, trade, to);
    if (expected !== after) return { stage, expected, got: after };
    if (stage === "parse" && (item.kind === "reject" || before.startsWith("reject "))) return undefined;
  }
  return undefined;
}

/** One set's drill over the context's corpus; with `all`, every differing text after the first three goes in `rest`. */
export async function drillSet(set: string, ctx: DrillContext, all = false): Promise<SetResult> {
  const madeOf = ctx.madeOf.get(set);
  if (!madeOf) throw new Error(`forms drill: no grammar set ${set}`);
  const held = ctx.held.filter((h) => h.set === set);
  const traded = tradedMembers(madeOf, held);
  const inventory = tradedInventory(madeOf, held, ctx.index, ctx.overlays);
  const result: SetResult = { set, madeOf, held, traded, noTrade: !inventory, texts: 0, differ: 0, first: [] };
  if (!inventory) return result;
  if (all) result.rest = [];
  const tables = tradedTables(set, cycleOf(traded), ctx);
  // One set's memo: another set trades other tables, so its respelled values differ.
  const respelledValues = new Map<string, string>();
  for (const item of ctx.corpus) {
    const respelled = respellText(item.text, DEFAULT_INVENTORY, inventory);
    if (respelled === item.text || hasUnreadWord(item.text) || madeActHomograph(item.text, inventory, tables.inventory) || brokenPrefixStem(item.text, inventory)) continue;
    result.texts += 1;
    const diff = await firstDifference(item, respelled, inventory, tables, ctx, respelledValues);
    if (!diff) continue;
    result.differ += 1;
    const entry = { source: formsSource(item), text: item.text, respelled, ...diff };
    if (result.first.length < 3) result.first.push(entry);
    else result.rest?.push(entry);
  }
  return result;
}

/**
 * Whether a text holds a word the word parser rejects, outside a span (which may quote a fragment): the respeller
 * cannot read it, so no trade says how it is spelled (`zoxuan`, a hooked join on **-n**, is `zoxual` when **-n** is
 * written **-l**, but the respeller leaves it as written, which the traded parser reads as **-m**), and the drill leaves
 * the text out.
 */
export function hasUnreadWord(text: string): boolean {
  return textWords(text).some(({ word, inSpan }) => !inSpan && !tryParseWord(word));
}

/**
 * Whether the trade respells a word of the text onto an act, stance or polar word it was not: those sets spell their
 * words whole (`actWordJob`), so a trade of a part they are made of leaves them as written, and a word it respells onto
 * one (`yan`, a turn-series call on **-n**, as `yal` when **-n** is written **-l**) is a homograph the trade made, which
 * no reading tells apart; the drill leaves the text out.
 */
export function madeActHomograph(text: string, to: Inventory, inventory: FormInventory): boolean {
  // default inventory: the text is the tree's, read before the trade respells it
  return respelledWords(text, DEFAULT_INVENTORY, to).some(({ word, next }) => next !== word && actWordJob(asSpelling(next), inventory) !== undefined && actWordJob(asSpelling(word), defaultFormInventory()) === undefined);
}

/**
 * Whether the trade writes the hook of a hook prefix's hook-compound stem with another number of vowels. The word grammar
 * reads such a stem as one long root (`HookPrefix.1`, shape-rows.ts), vowel and consonant in turn, so only a hook of one
 * vowel closes it: `guoxowurolul` is a word and `guoxowuroluel` is none, in the tree too. A trade that gives the hook two
 * vowels makes a word no rule reads, and the drill leaves the text out.
 */
export function brokenPrefixStem(text: string, to: Inventory): boolean {
  return respelledWords(text, DEFAULT_INVENTORY, to).some(({ word }) => {
    const parsed = tryParseWord(word);
    if (parsed?.family.kind !== "x" || parsed.family.xFamily !== "hookPrefix") return false;
    const parts = respellerParts(parsed, to.isRoot);
    const hook = parts.find((part, at) => part.slot === "hook" && parts[at - 1]?.slot === "leftEnding");
    if (!hook) return false;
    // default inventory: the word is the tree's, read before the trade respells it
    const vowels = memberText("form.vowelSeries", hookSpellingParts(asSpelling(hook.value), defaultFormInventory()).vowels);
    return (to.slots.seamVowel?.get(vowels) ?? vowels).length !== vowels.length;
  });
}

/** A made-of in a few words: `words 5/5`, `slot ending 3/3, shared with parser.WORD_ENDING_CONSTRUCTIONS`. */
export function madeOfText(m: MadeOf): string {
  if (m.kind === "none") return "none (no word spells a member)";
  const place = m.kind === "slot" ? `slot ${m.slot}` : m.kind;
  const shared = m.sharedWith.length
    ? `, shared with ${m.sharedWith.slice(0, 3).join(", ")}${m.sharedWith.length > 3 ? ` and ${m.sharedWith.length - 3} more` : ""}`
    : "";
  return `${place} ${m.covered.length}/${m.members.length}${shared}`;
}

/** A set's verdict in one word: `row-driven`, `differs`, `no-trade` (under two members to trade) or `unused`. */
export function verdictOf(r: SetResult): "row-driven" | "differs" | "no-trade" | "unused" {
  if (r.noTrade) return "no-trade";
  if (r.texts === 0) return "unused";
  return r.differ === 0 ? "row-driven" : "differs";
}

/**
 * The report's one line for a set: its verdict (`row-driven`, or how many of the texts that use it differ, with the
 * first three by the engine that differs and their source), the members held back with the row that says why, and
 * what its members are made of.
 */
export function resultLine(r: SetResult): string {
  const verdict = verdictOf(r);
  const first = r.first.map((d) => `${d.stage} ${d.source}`).join(", ");
  const head = verdict === "differs" ? `${r.differ} of ${r.texts} differ (${first})` : verdict === "row-driven" ? `row-driven (${r.texts} texts)` : verdict;
  const held = r.held.length ? `; held back ${r.held.map((h) => h.member).join(", ")} (${[...new Set(r.held.map((h) => h.row))].join(", ")})` : "";
  return `${r.set}: ${head}${held}; made of ${madeOfText(r.madeOf)}`;
}

/**
 * The report's full entry for a set: its line, then each held-back member with why, and the texts of each first
 * difference and of each in `rest`.
 */
export function resultLines(r: SetResult): string[] {
  const lines = [resultLine(r)];
  for (const h of r.held) lines.push(`  held back ${h.member}: ${h.row} (${h.why})`);
  for (const d of [...r.first, ...(r.rest ?? [])]) {
    lines.push(`  ${d.stage} ${d.source}: ${d.text} → ${d.respelled}`);
    // The first line on which the two values part, each cut to a line's length.
    const [expected, got] = [d.expected.split("\n"), d.got.split("\n")];
    const at = expected.findIndex((line, i) => line !== got[i]);
    const line = at < 0 ? expected.length : at;
    lines.push(`    expected: ${(expected[line] ?? "(nothing)").slice(0, 200)}`, `    got:      ${(got[line] ?? "(nothing)").slice(0, 200)}`);
  }
  return lines;
}

/** A set's saved result, which a later run compares with: the verdict, the counts, and what its members are made of. */
export type SavedSet = { verdict: ReturnType<typeof verdictOf>; texts: number; differ: number; madeOf: string; held: string[] };

/** A result as the baseline file keeps it. */
export function savedSet(r: SetResult): SavedSet {
  return { verdict: verdictOf(r), texts: r.texts, differ: r.differ, madeOf: madeOfText(r.madeOf), held: r.held.map((h) => h.member) };
}

/**
 * How `now` differs from the saved `was`: a line for each set whose result `moved`, and the sets that have only
 * `grown`, with more texts and every other field the same, as when the docs gain an example. Fewer texts is a move,
 * since a text the drill stopped reading shows nowhere else.
 */
export function compareLines(was: Readonly<Record<string, SavedSet>>, now: Readonly<Record<string, SavedSet>>): { moved: string[]; grown: string[] } {
  const moved: string[] = [];
  const grown: string[] = [];
  for (const set of [...new Set([...Object.keys(was), ...Object.keys(now)])].sort()) {
    const a = was[set];
    const b = now[set];
    const show = (x: SavedSet | undefined): string => (x ? `${x.verdict} ${x.differ}/${x.texts}` : "absent");
    if (JSON.stringify(a) === JSON.stringify(b)) continue;
    if (a && b && b.texts > a.texts && JSON.stringify({ ...a, texts: b.texts }) === JSON.stringify(b)) grown.push(set);
    else moved.push(`${set}: ${show(a)} → ${show(b)}${a && b && a.madeOf !== b.madeOf ? ` (made of ${a.madeOf} → ${b.madeOf})` : ""}`);
  }
  return { moved, grown };
}
