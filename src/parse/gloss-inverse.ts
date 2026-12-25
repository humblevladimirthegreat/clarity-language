/**
 * Morph gloss → Ageben ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)).
 *
 * Leaves resolve through an index of glossed word forms (every published root
 * and compound under each role letter and ending, the closed join / hook
 * series, plus any extra forms the caller supplies — mid-word `x` compounds
 * and the numbers below are open-ended). Resumes, names, plain number words
 * (a count, rank or signed amount with one run of digits), quoted
 * pass-through, labeled brackets, and sentence marks invert structurally. Each candidate line is
 * re-glossed; only a line whose gloss matches the input is returned.
 *
 * The index builds every form as a sequence of codes, each with its part (`BuiltWord`, built.ts), and glosses it under
 * the code tables (`codeTables`, code-respell.ts), which give it the gloss the tables give its spelling; it holds the
 * sequences, and one step writes a leaf's candidates as the tables' inventory spells them (`spellBuilt`, gloss-leaf.ts),
 * so no builder here spells a part (grammar-tables.md#forms-drill).
 */

import { CLOSED } from "../closed-roots.js";
import { built, builtText, endingPart, frontParts, frontPartsOf, memberParts, codePart, part, PLURAL, vowelPart, W_SEAM, X_SEAM, type BuiltPart, type BuiltWord } from "../forms/built.js";
import { codeTables, spellBuilt } from "../forms/code-respell.js";
import { defaultFormInventory, type FormInventory, codesByJob, codesIn } from "../forms/inventory.js";
import { parseWholeWord, senseKey } from "../forms/word-reads.js";
import { namesClosedForm, onEnding, pronounStem } from "../forms/closed-stems.js";
import { codeNameLabels, spelledNameLabels } from "../forms/name-labels.js";
import type { ClassifyTables } from "./classify.js";
import { classify, SAME_ROLE_POS } from "./classify.js";
import { hookedJoinHookLabel, hyphenEnglish, rootSense, sameRoleLabel } from "./morph-gloss-labels.js";
import { morphGlossFor, morphGlossWords } from "./morph-gloss.js";
import { normalizeMorphLine } from "./morph-gloss-blocks.js";
import { ENDING, ROLE, SERIES } from "../grammar/jobs.generated.js";
import { memberCode, memberJobs, memberOfText, membersIn, membersOfCode } from "../forms/set-jobs.js";
import { isSingleVowel, type VowelJob } from "../forms/vowel-parts.js";
import type { Ending, ParseResult, Pos, Series } from "./types.js";
import { GlossLabelError, type MorphGlossContext, UnknownWordError } from "./morph-gloss-tables.js";
import { codeOfText, codeSets, distinctlySpelled, hookedJoinHookCodes, overlayCode } from "../forms/word-codes.js";
import { parseHookCompoundCite } from "../forms/hook-compounds.js";
import { endsOn } from "../forms/word-endings.js";
import { HOOK_MEMBER_SETS, hookMemberOfParts } from "../forms/hook-members.js";
import { GlossReader } from "./gloss-tree.js";
import { assemble, resolve } from "../forms/gloss-assemble.js";
import { isParseRejection } from "./try-parse.js";
import { shapeRowsOverridden } from "../forms/word-shape-rows.js";
import { FilledMap } from "./filled-map.js";
import { frontText, frontLeaf, HOSTED, LEAF_FRONTS, LEFT_BOUND, leafLabel, leafPattern, NAME_FRONTS, ROLE_FRONTS, type LeafFront } from "../forms/leaf-front.js";
import type { Code } from "../forms/spelling.js";

/** The join series, in the order the index tries them. */
const INDEX_SERIES: readonly Series[] = [SERIES.and, SERIES.rankMore, SERIES.orExactlyOne, SERIES.not, SERIES.andOr, SERIES.inOrder, SERIES.equalRank, SERIES.anythingBut, SERIES.everythingBut, SERIES.rankLess];
/** Every ending a join word takes: the word endings less the name instance. */
const joinEndings = (): Ending[] => memberJobs("parser.WORD_ENDING_CONSTRUCTIONS").filter((ending) => ending !== ENDING.nameInstance);
/** A join series, as one part of a built word. */
const seriesPart = (series: Series): BuiltPart => codePart("series", memberCode("parser.JOIN_SERIES", series));
const CONTEXTS: MorphGlossContext[] = [
  {},
  { hookJob: "extraNoun" },
  { hookJob: "discourse" },
  { hookJob: "span" },
  { restrictorListed: true },
  { fillAsk: true },
  { standaloneJoin: true },
  { kindReference: true },
];

/** Glossed word forms indexed by their gloss, for turning a morph gloss back into Ageben. */
export type GlossIndex = {
  /** The tables a leaf's candidates are spelled for (`spellBuilt`); the index's forms are codes, glossed under their code tables. */
  tables: ClassifyTables;
  /** The tables' inventory, which spells the parts of a number word no code table row trades (its marker, digits and number words). */
  inventory: FormInventory;
  /** Leaf gloss → the built words that produce it, no two spelled alike in codes. */
  forms: Map<string, Set<BuiltWord>>;
  /** Sense label (no PoS) → content roots, for resumes. */
  roots: Map<string, Set<string>>;
  /** Sake label → sake root (sakes.md#word-shape), for sake words. */
  sakes?: Map<string, string>;
  /** The hostless ability root (`ABIL`, can-and-cant.md#ability), for ability words. */
  ability?: string | undefined;
};

/** One gloss that several forms produce, so the gloss alone cannot say which form was meant. */
export type GlossCollision = { gloss: string; forms: string[] };

/** What an index maps a gloss or a sense to: a built word (`forms`) or a root (`roots`). */
type Entry = string | BuiltWord;

/** Adds `value` to `set` unless it holds the same root, or a built word spelled alike in codes. */
function put<T extends Entry>(set: Set<T>, value: T): void {
  if (typeof value !== "string") for (const had of set) if (typeof had !== "string" && builtText(had) === builtText(value)) return;
  set.add(value);
}

function add<T extends Entry>(map: Map<string, Set<T>>, key: string, value: T): void {
  let set = map.get(key);
  if (!set) map.set(key, (set = new Set()));
  put(set, value);
}

/** The gloss of a built word, read under the code tables `codes`; undefined when it is no one word or has no label there. */
function glossOne(word: BuiltWord, codes: ClassifyTables, ctx: MorphGlossContext): string | undefined {
  return glossText(builtText(word), codes, ctx);
}

/** The gloss of one word as text, as the inventory of `tables` spells it. */
function glossText(surface: string, tables: ClassifyTables, ctx: MorphGlossContext): string | undefined {
  try {
    const word = parseWholeWord(surface, tables.wordParser, tables.inventory);
    return word && morphGlossFor(classify(word, tables), tables, ctx);
  } catch (error) {
    // The index tries every spelling in every context: a rejected word, or one with no label in that context, adds nothing.
    if (isParseRejection(error) || error instanceof GlossLabelError) return undefined;
    throw error;
  }
}

/**
 * The gloss a join word takes as a fill-ask blank (questions.md#fill-ask: `zar` → `z-wh`), which its glosses elsewhere
 * (`z-something`) do not show; `undefined` when the word is not one such. The word is glossed under
 * the code tables of `tables`, as the index's forms are; so are the words of the three lookups after it.
 */
export function fillAskGloss(word: BuiltWord, tables: ClassifyTables): string | undefined {
  return glossOne(word, codeTables(tables), { fillAsk: true });
}

/**
 * The gloss a restrictor takes with occasions before it or bare (restrictors.md#only-when-never-hal: `hal` →
 * `h-only-when` listed, `h-never` bare), which one word's index entries do not tell apart; `undefined` when the
 * word is not one such.
 */
export function restrictorGloss(word: BuiltWord, tables: ClassifyTables, listed: boolean): string | undefined {
  return glossOne(word, codeTables(tables), listed ? { restrictorListed: true } : {});
}

/**
 * The gloss of a sake word (sakes.md#word-shape: `thuwatham` → `th-competence-met-for-a-while`; a feeling word,
 * how-you-feel.md#feeling-word, with its urge and duration); `undefined` when the word is not one such. The
 * index keeps sakes as roots (`GlossIndex.sakes`), not forms, so the realizer asks for one word's gloss here.
 */
export function sakeGloss(word: BuiltWord, tables: ClassifyTables): string | undefined {
  return glossOne(word, codeTables(tables), {});
}

/**
 * The gloss of one seam word the index keeps by its parts, not by its gloss: a say adverb (`hwuvol` →
 * `h-episode-event-REQUIRE-rule`, say-reasons.md) or an ability word (`hodaxal` → `h-ABIL-able`,
 * can-and-cant.md#ability); `undefined` when it is not one word.
 */
export function seamGloss(word: BuiltWord, tables: ClassifyTables): string | undefined {
  return glossOne(word, codeTables(tables), {});
}

/**
 * The gloss of one word as `tables` spell it, not in codes: a word a line holds as written (a cite span's payload word,
 * `onurer` → `Onuren` when the inventory writes the name ending `r`), which no builder built; `undefined` when it is no
 * one word.
 */
export function writtenGloss(surface: string, tables: ClassifyTables): string | undefined {
  return glossText(surface, tables, {});
}

/** An empty index whose candidates are spelled for `tables`. */
function emptyIndex(tables: ClassifyTables): GlossIndex {
  return { tables, inventory: tables.inventory, forms: new Map(), roots: new Map() };
}

/** The published roots and compounds the index glosses, in the order {@link buildGlossIndex} walks them. */
function indexedRoots(tables: ClassifyTables): Set<string> {
  return new Set<string>([...tables.published.keys(), ...tables.compounds.keys()]);
}

/** Every content root × role letter × **-l/-m/-n**, and every closed join / hook form, in codes. */
export function buildGlossIndex(tables: ClassifyTables, extraLines: string[] = []): GlossIndex {
  const codes = codeTables(tables);
  const index: GlossIndex = { ...emptyIndex(tables), sakes: sakeRoots(tables), ability: tables.hostlessAbilityRoot ?? undefined };
  for (const root of indexedRoots(codes)) indexRootForms(index, root, codes);
  indexSeriesForms(index, codes);
  indexHookedJoinForms(index, codes);
  indexSayForms(index, codes);
  indexSameRoleForms(index, codes);
  indexOverlayForms(index, codes);
  indexPronounForms(index, codes, tables.inventory);
  indexLineForms(index, extraLines, tables);
  return index;
}

const bareIndexes = new WeakMap<ClassifyTables, GlossIndex>();

/**
 * {@link buildGlossIndex} with no extra lines, made once per tables object and shared by every caller; read it, never
 * add to it. Its closed forms are built at once and a root's forms when a lookup first names the root
 * ({@link RootFills}), so a tables object costs only the roots it spells. Built whole and stored nowhere while
 * `withWordShapeRows` swaps the shape rows.
 */
export function bareGlossIndex(tables: ClassifyTables): GlossIndex {
  if (shapeRowsOverridden()) return buildGlossIndex(tables);
  let index = bareIndexes.get(tables);
  if (!index) bareIndexes.set(tables, (index = lazyGlossIndex(tables)));
  return index;
}

/**
 * The bare index: the closed forms in buildGlossIndex's order, the hooked joins among them filled on lookup
 * ({@link HookedJoinFills}), and the two maps that hold root forms filled on lookup. What reads only the code tables
 * (the closed forms, {@link closedParts}, and the root fills, {@link rootFills}) is built once per code tables object
 * and shared by every tables object whose code tables it is; the pronoun forms, whose resumed roots are spelled as the
 * tables' inventory writes them, the sakes and the ability root are this tables object's own, and so are the two maps.
 */
function lazyGlossIndex(tables: ClassifyTables): GlossIndex {
  const codes = codeTables(tables);
  const { before, hooked, after } = closedParts(codes);
  // The pronoun forms after the closed ones, as buildGlossIndex adds them: a part of their own, so no shared map takes them.
  const pronouns = emptyIndex(tables);
  indexPronounForms(pronouns, codes, tables.inventory);
  const fills = rootFills(codes);
  return {
    ...emptyIndex(tables),
    sakes: sakeRoots(tables),
    ability: tables.hostlessAbilityRoot ?? undefined,
    forms: new FilledOnLookup<BuiltWord>((root) => fills.entries(root).forms, fills, [before.forms, hooked, after.forms, pronouns.forms]),
    roots: new FilledOnLookup<string>((root) => fills.entries(root).roots, fills, [before.roots, after.roots, pronouns.roots]),
  };
}

const rootFillsOf = new WeakMap<ClassifyTables, RootFills>();

/** The root fills of the code tables `codes`, made once and shared by the bare index of every tables object they serve. */
function rootFills(codes: ClassifyTables): RootFills {
  let fills = rootFillsOf.get(codes);
  if (!fills) rootFillsOf.set(codes, (fills = new RootFills(codes)));
  return fills;
}

// ── The bare index's root forms, filled on lookup ──

/** One root's own entries, as {@link indexRootForms} writes them. */
type RootEntries = Pick<GlossIndex, "forms" | "roots">;

/** The endings a root's forms take. */
const ROOT_ENDINGS = [ENDING.concrete, ENDING.abstract, ENDING.named] as const;

/**
 * The root forms of one tables object's bare index, each root glossed with {@link indexRootForms} the first time a
 * lookup may need it. A key may need a root when it starts with a label ({@link rowLabels}) of the root or of a root a
 * parse may read in its place ({@link readAsRoots}), which their rows give with no parse. A root a closed form or table names ({@link closedNamedRoots}) can gloss as that form
 * instead, so its forms are glossed at once and found by their keys. The entries belong to this tables object alone,
 * the code tables of the index's tables.
 */
class RootFills {
  /** Each root's place in buildGlossIndex's walk: a key's forms are listed in that order. */
  private readonly rank = new Map<string, number>();
  /** A label → the roots whose forms may gloss under it. */
  private readonly byLabel = new Map<string, Set<string>>();
  /** A key → the closed-named roots whose entries hold it. */
  private readonly namedByKey = new Map<string, Set<string>>();
  private readonly filled = new Map<string, RootEntries>();

  constructor(private readonly tables: ClassifyTables) {
    const named = closedNamedRoots(tables);
    const all = indexedRoots(tables);
    const labels = new Map([...all].map((root) => [root, rowLabels(root, tables)]));
    for (const root of all) {
      this.rank.set(root, this.rank.size);
      if (named.has(root)) {
        const { forms, roots } = this.entries(root);
        for (const key of [...forms.keys(), ...roots.keys()]) add(this.namedByKey, key, root);
      } else {
        for (const other of readAsRoots(root, all)) for (const label of labels.get(other)!) add(this.byLabel, label, root);
      }
    }
  }

  /** The roots whose entries may hold `key` (a gloss of `forms` or a body of `roots`), in walk order. */
  rootsFor(key: string): string[] {
    const found = new Set(this.namedByKey.get(key));
    for (const body of new Set([key, leafLabel(key)])) {
      const head = body.replace(/^←/, "");
      // The body up to each `-` or `.`, and whole: `z-glasses.named` may need a root labeled `glasses`.
      for (let end = 1; end <= head.length; end++) {
        if (end < head.length && head[end] !== "-" && head[end] !== ".") continue;
        for (const root of this.byLabel.get(head.slice(0, end)) ?? []) found.add(root);
      }
    }
    return [...found].sort((a, b) => this.rank.get(a)! - this.rank.get(b)!);
  }

  /** Every root, in walk order. */
  all(): string[] {
    return [...this.rank.keys()];
  }

  /** A root's entries, glossed the first time; kept only while the grammar's shape rows are in place. */
  entries(root: string): RootEntries {
    const kept = this.filled.get(root);
    if (kept) return kept;
    const index = emptyIndex(this.tables);
    indexRootForms(index, root, this.tables);
    const entries = { forms: index.forms, roots: index.roots };
    if (!shapeRowsOverridden()) this.filled.set(root, entries);
    return entries;
  }
}

/**
 * A root and the roots a parse of its forms may read in its place, whose labels its forms may then take: each root
 * that begins it (`owuro`, *walk*, of the listed compound `owurolaem`, whose hook a trade of hooks can respell into a
 * tail the shorter root takes), and a listed compound one ending longer, whose last letter is that ending.
 */
function readAsRoots(root: string, roots: ReadonlySet<string>): string[] {
  const read = [root];
  for (let end = 3; end < root.length; end++) if (roots.has(root.slice(0, end))) read.push(root.slice(0, end));
  for (const ending of ROOT_ENDINGS) if (roots.has(onEnding(root, ending))) read.push(onEnding(root, ending));
  return read;
}

/**
 * The roots a closed form or table names, whose forms can gloss as that form rather than by the root's rows: a closed
 * root (`CLOSED`: the house cast, the greeting's wave), a sake root, the hostless ability root, a root that begins a
 * closed form or an overlay's sense form (`abe` of `abel`, `INTUITION.strong`; a pronoun's root, a linker's), a
 * compound that begins with one (an overlay's sense form and then a root, glossed as the two), and a listed hook
 * compound, which ends in a hook (`owurolaem`), and a degree word's root, whose word glosses by its job (`ohala` of
 * `wohalal`, `w-extremely`; `namesClosedForm`, closed-stems.ts). `tables` are code tables.
 */
function closedNamedRoots(tables: ClassifyTables): Set<string> {
  const closed = new Set<string>(Object.values(CLOSED));
  return new Set(
    [...indexedRoots(tables)].filter(
      (root) =>
        closed.has(root) || tables.sakeGloss.has(root) || root === tables.hostlessAbilityRoot || namesClosedForm(root) || endsOn(root, ROOT_ENDINGS),
    ),
  );
}

/**
 * The labels a root's forms may gloss under, from its rows with no parse: the sense the glosser gives the root under
 * each ending, role letter and name reading (`rootSense`), and each English of its rows; each also with a leading
 * role letter's front taken off, as {@link indexRootForms} takes it off a body (`ogobel` glosses `x-ray`, body `ray`).
 */
function rowLabels(root: string, tables: ClassifyTables): Set<string> {
  const labels = new Set<string>();
  const row = tables.published.get(root);
  const compound = tables.compounds.get(root);
  for (const english of [row?.concrete, row?.abstract, compound?.concrete, compound?.abstract]) if (english) labels.add(hyphenEnglish(english));
  for (const ending of ROOT_ENDINGS) {
    for (const pos of [...ROLE_FRONTS, undefined]) {
      for (const named of [false, true]) {
        try {
          labels.add(rootSense(root, ending, tables, { named, pos }));
        } catch (error) {
          // A compound has no published row for the readings that look one up: its rows' English stands for them.
          if (!(error instanceof UnknownWordError)) throw error;
        }
      }
    }
  }
  for (const label of [...labels]) labels.add(leafLabel(label));
  return labels;
}

/** Closed entries by key, one part of the closed forms in buildGlossIndex's order: a map, or the hooked joins filled on lookup. */
type ClosedEntries<T extends Entry> = Pick<ReadonlyMap<string, ReadonlySet<T>>, "get" | typeof Symbol.iterator>;

/**
 * The bare index's `forms` or `roots`: a key's root entries are merged in the first time it is looked up, in walk
 * order, then the closed entries, part by part, as buildGlossIndex lists them; a walk over the map fills every root
 * and every hooked join first. Read-only.
 */
class FilledOnLookup<T extends Entry> extends FilledMap<T> {
  private readonly settled = new Set<string>();
  private whole = false;

  constructor(
    private readonly entriesOf: (root: string) => ReadonlyMap<string, ReadonlySet<T>>,
    private readonly fills: RootFills,
    private readonly closed: readonly ClosedEntries<T>[],
  ) {
    super();
  }

  /** `key`'s forms: its roots' entries in walk order, then the closed ones; kept once the key is settled. */
  protected override settle(key: string): Set<T> | undefined {
    if (this.whole || this.settled.has(key)) return this.filled(key);
    const merged = new Set<T>();
    for (const root of this.fills.rootsFor(key)) for (const value of this.entriesOf(root).get(key) ?? []) put(merged, value);
    for (const part of this.closed) for (const value of part.get(key) ?? []) put(merged, value);
    const found = merged.size ? merged : undefined;
    if (shapeRowsOverridden()) return found;
    this.settled.add(key);
    if (found) this.keep(key, found);
    return found;
  }

  /** Every key, as buildGlossIndex adds them: each root's entries in walk order, then the closed ones. */
  protected override settleAll(): void {
    if (this.whole) return;
    const sets = new Map<string, Set<T>>();
    for (const root of this.fills.all()) for (const [key, values] of this.entriesOf(root)) for (const value of values) add(sets, key, value);
    for (const part of this.closed) for (const [key, values] of part) for (const value of values) add(sets, key, value);
    this.keepAll(sets);
    if (!shapeRowsOverridden()) this.whole = true;
  }
}

// ── The hooked joins, filled on lookup ──

/**
 * The hooked join forms of one tables object ({@link indexHookedJoinForms}), each hook's under one front glossed the
 * first time a lookup may need them. A hooked join glosses as its front, its hook's label off the extra-noun grid
 * ({@link hookedJoinHookLabel}, which needs no parse), then `-x-` and its join's label (`z-by-x-wh`): a key may need a
 * hook's joins when it starts with that front and label. A hook the grid gives no label is glossed at once and found
 * by its keys. `codes` are code tables. Read-only: a lookup returns the forms in indexHookedJoinForms's order.
 */
class HookedJoinFills implements ClosedEntries<BuiltWord> {
  private readonly groups: HookedJoinGroup[];
  /** A front and hook label (`z-by`) → the groups whose glosses start with it, in order. */
  private readonly byLabel = new Map<string, number[]>();
  /** A key → the groups the grid gives no label whose entries hold it, in order. */
  private readonly unlabeledByKey = new Map<string, number[]>();
  private readonly filled = new Map<number, Map<string, Set<BuiltWord>>>();
  private whole: Map<string, Set<BuiltWord>> | undefined;

  constructor(private readonly codes: ClassifyTables) {
    this.groups = hookedJoinGroups(codes);
    this.groups.forEach((group, at) => {
      let label: string;
      try {
        label = hookedJoinHookLabel(membersOfCode(HOOK_MEMBER_SETS, group.hook).extraNoun, group.pos);
      } catch (error) {
        // A hook with no hooked-join label glosses no surface as a hooked join: its forms, if any, are found by their keys.
        if (!(error instanceof GlossLabelError)) throw error;
        for (const key of this.entries(at).keys()) push(this.unlabeledByKey, key, at);
        return;
      }
      push(this.byLabel, frontLeaf(group.front, label), at);
    });
  }

  /** `key`'s forms, in indexHookedJoinForms's order; `undefined` when no hooked join glosses as it. */
  get(key: string): Set<BuiltWord> | undefined {
    const groups = new Set(this.unlabeledByKey.get(key));
    // The key up to each `-` or `.`, and whole: `z-by-x-wh` may need the hooks labeled `by` under `/z/`.
    for (let end = 1; end <= key.length; end++) {
      if (end < key.length && key[end] !== "-" && key[end] !== ".") continue;
      for (const at of this.byLabel.get(key.slice(0, end)) ?? []) groups.add(at);
    }
    const found = new Set<BuiltWord>();
    for (const at of [...groups].sort((a, b) => a - b)) for (const value of this.entries(at).get(key) ?? []) put(found, value);
    return found.size ? found : undefined;
  }

  /** Every key, as indexHookedJoinForms adds them: every group glossed first. */
  *[Symbol.iterator](): MapIterator<[string, Set<BuiltWord>]> {
    let whole = this.whole;
    if (!whole) {
      whole = new Map();
      for (let at = 0; at < this.groups.length; at++) for (const [key, values] of this.entries(at)) for (const value of values) add(whole, key, value);
      if (!shapeRowsOverridden()) this.whole = whole;
    }
    yield* whole;
  }

  /** A group's forms by gloss, glossed the first time; kept only while the grammar's shape rows are in place. */
  private entries(at: number): Map<string, Set<BuiltWord>> {
    const kept = this.filled.get(at);
    if (kept) return kept;
    const index = emptyIndex(this.codes);
    indexHookedJoins(index, this.groups[at]!.surfaces, this.codes);
    if (!shapeRowsOverridden()) this.filled.set(at, index.forms);
    return index.forms;
  }
}

function push<T>(map: Map<string, T[]>, key: string, value: T): void {
  const list = map.get(key);
  if (list) list.push(value);
  else map.set(key, [value]);
}

/** The series index of one tables object, in parts: what every caller's copy starts from. */
type SeriesParts = { forms: readonly ClosedEntries<BuiltWord>[]; roots: readonly ClosedEntries<string>[]; sakes: Map<string, string>; ability: string | undefined };

const seriesPartsOf = new WeakMap<ClassifyTables, SeriesParts>();

/**
 * Only the closed join / hook forms: callers that spell a few roots add them with {@link indexRootForms}. Its parts are
 * made once per tables object and each call gets an index of its own over them, so a caller may add to it; its hooked
 * joins are glossed on lookup ({@link HookedJoinFills}). Built whole and stored nowhere while `withWordShapeRows` swaps
 * the shape rows.
 */
export function seriesGlossIndex(tables: ClassifyTables): GlossIndex {
  const overridden = shapeRowsOverridden();
  let parts = overridden ? undefined : seriesPartsOf.get(tables);
  if (!parts) {
    parts = seriesParts(tables);
    if (!overridden) seriesPartsOf.set(tables, parts);
  }
  return {
    ...emptyIndex(tables),
    sakes: new Map(parts.sakes),
    ability: parts.ability,
    forms: overridden ? mergedEntries(parts.forms) : new SeriesForms(parts.forms),
    roots: mergedEntries(parts.roots),
  };
}

/** The closed join / hook forms of `tables` in buildGlossIndex's order ({@link closedParts}), with its sakes and ability root. */
function seriesParts(tables: ClassifyTables): SeriesParts {
  const { before, hooked, after } = closedParts(codeTables(tables));
  return { forms: [before.forms, hooked, after.forms], roots: [before.roots, after.roots], sakes: sakeRoots(tables), ability: tables.hostlessAbilityRoot ?? undefined };
}

/** The entries of `parts` in one map, part by part, in new sets. */
function mergedEntries<T extends Entry>(parts: readonly ClosedEntries<T>[]): Map<string, Set<T>> {
  const merged = new Map<string, Set<T>>();
  for (const part of parts) for (const [key, values] of part) for (const value of values) add(merged, key, value);
  return merged;
}

/**
 * One caller's `forms` of the series index: a key's closed entries are merged into a set of its own the first time it is
 * looked up, so what the caller adds reaches no other index. A walk lists the closed keys in order, then the keys the
 * caller added.
 */
class SeriesForms extends FilledMap<BuiltWord> {
  private readonly settled = new Set<string>();
  private whole = false;

  constructor(private readonly parts: readonly ClosedEntries<BuiltWord>[]) {
    super();
  }

  override set(key: string, value: Set<BuiltWord>): this {
    this.settled.add(key);
    this.keep(key, value);
    return this;
  }

  protected override settle(key: string): Set<BuiltWord> | undefined {
    if (this.whole || this.settled.has(key)) return this.filled(key);
    this.checkRows();
    const merged = new Set<BuiltWord>();
    for (const part of this.parts) for (const value of part.get(key) ?? []) put(merged, value);
    this.settled.add(key);
    if (merged.size) this.keep(key, merged);
    return this.filled(key);
  }

  protected override settleAll(): void {
    if (this.whole) return;
    this.checkRows();
    const all = mergedEntries(this.parts);
    for (const [key, set] of this.filledEntries()) all.set(key, set);
    this.keepAll(all);
    this.whole = true;
  }

  /** A form glossed under swapped shape rows would stay in this index after the swap: an index read there is made there. */
  private checkRows(): void {
    if (shapeRowsOverridden()) throw new Error("a series gloss index made outside withWordShapeRows is read inside it: call seriesGlossIndex there");
  }
}

const closedGlossesOf = new WeakMap<ClassifyTables, Map<string, string | undefined>>();

/**
 * The gloss the series index files a built closed word under: an act word (`yel` → `y-question`), a speech-act verb
 * (`vaorn` → `v-confirm`) or a stand-in word (`blarl` → `bl-that-clause`), whose gloss there names more than the word
 * alone; of the first context that gives it one, `undefined` when the index holds no such form.
 */
export function closedGloss(word: BuiltWord, tables: ClassifyTables): string | undefined {
  const codes = codeTables(tables);
  const text = builtText(word);
  const kept = closedGlossesOf.get(codes) ?? new Map<string, string | undefined>();
  if (!shapeRowsOverridden()) {
    if (kept.has(text)) return kept.get(text);
    closedGlossesOf.set(codes, kept);
  }
  const { forms } = seriesGlossIndex(tables);
  const holds = (gloss: string): boolean => [...(forms.get(gloss) ?? [])].some((had) => builtText(had) === text);
  const gloss = CONTEXTS.map((ctx) => glossOne(word, codes, ctx)).find((one) => one !== undefined && holds(one));
  if (!shapeRowsOverridden()) kept.set(text, gloss);
  return gloss;
}

/** The closed forms of one code tables object, in three parts ({@link closedParts}); read-only. */
type ClosedParts = { before: RootEntries; hooked: HookedJoinFills; after: RootEntries };

const closedPartsOf = new WeakMap<ClassifyTables, ClosedParts>();

/**
 * The closed join / hook forms in buildGlossIndex's order, in three parts: the join series before the hooked joins,
 * the hooked joins, glossed on lookup ({@link HookedJoinFills}), and the say, same-role and overlay forms after them.
 * Each builder reads only the code tables `codes` (and the shape rows), so the parts are made once per code tables
 * object and shared by the bare and series indexes of every tables object they serve; made afresh and stored nowhere
 * while `withWordShapeRows` swaps the shape rows.
 */
function closedParts(codes: ClassifyTables): ClosedParts {
  const overridden = shapeRowsOverridden();
  const kept = overridden ? undefined : closedPartsOf.get(codes);
  if (kept) return kept;
  const before = emptyIndex(codes);
  indexSeriesForms(before, codes);
  const after = emptyIndex(codes);
  indexSayForms(after, codes);
  indexSameRoleForms(after, codes);
  indexOverlayForms(after, codes);
  const parts: ClosedParts = { before: { forms: before.forms, roots: before.roots }, hooked: new HookedJoinFills(codes), after: { forms: after.forms, roots: after.roots } };
  if (!overridden) closedPartsOf.set(codes, parts);
  return parts;
}

/** Each sake root under its sake label (lexicon-overlays.csv, sakes.md#word-shape): `competence` → `uwa`. */
function sakeRoots(tables: ClassifyTables): Map<string, string> {
  return new Map([...tables.sakeGloss].map(([root, label]) => [label, root]));
}

/**
 * Every pronoun (`closed.pronoun`) in codes, under each role letter (and `gl-` / hosted `bl-`), glossed under the code
 * tables `codes`: the root forms cover **-l/-m/-n** with no `-x`. A resume is written on the letters before its written
 * ending and `-x` (`zawanx … dawar`), and a trade may spell a pronoun with or without its plural `-x` (`uwen` →
 * `uwenx`, which reads as *speaker*), so the root its sense label resumes is the letters of the pronoun as `inventory`
 * spells it: a stem is no part the word step trades (`spellBuilt`), so it is spelled here, the resume's role letter
 * and ending left in codes.
 */
function indexPronounForms(index: GlossIndex, codes: ClassifyTables, inventory: FormInventory): void {
  for (const [job, code] of Object.entries(codesByJob("closed.pronoun"))) {
    for (const front of LEAF_FRONTS) {
      const surface = built(frontParts(front), memberParts(code));
      const gloss = glossOne(surface, codes, {});
      if (!gloss) continue;
      add(index.forms, gloss, surface);
      add(index.roots, leafLabel(gloss), pronounStem(job, inventory));
    }
  }
}

/** The same-role words (same-role-words.md): a listed citation glosses as its relation only inside a clause. */
function indexSameRoleForms(index: GlossIndex, codes: ClassifyTables): void {
  for (const row of codes.overlays.values()) if (row.pos === SAME_ROLE_POS) add(index.forms, sameRoleLabel(row), memberParts(overlayCode(row)));
}

/**
 * Every closed overlay sense form under its role letter (lexicon-overlays.csv), from the code tables' rows, whose sense
 * forms are codes: the root forms cover only **-l/-m/-n**, so an overlay on **-r** (`thubor` PATTERN.weak, `thomar`
 * MAY-who-knows) is indexed from its row. A `/ɡ/` overlay is
 * also indexed left-bound on `gl-` (left-bound-adjectives.md#left-bound-adjectives). A row whose gloss is a SMALLCAPS
 * label is also indexed under that label, which it takes only in context (spans-as-words.md#mention: `glegol` is
 * `gl-letters` alone and `gl-MENTION` before a cited span); the re-gloss check keeps it only where the line agrees.
 */
function indexOverlayForms(index: GlossIndex, codes: ClassifyTables): void {
  for (const row of codes.overlays.values()) {
    // A same-role row is a citation with no role letter, indexed apart (`indexSameRoleForms`).
    if (row.pos === SAME_ROLE_POS) continue;
    for (const front of [row.pos, ...(row.role === ROLE.adjective ? [frontText(LEFT_BOUND)] : [])]) {
      const surface = built(frontPartsOf(front), memberParts(overlayCode(row)));
      for (const ctx of CONTEXTS) {
        const gloss = glossOne(surface, codes, ctx);
        if (gloss) add(index.forms, gloss, surface);
      }
      if (/^[A-Z][A-Z.]*$/.test(row.gloss)) add(index.forms, `${front}-${row.gloss}`, surface);
    }
  }
}

function indexSeriesForms(index: GlossIndex, codes: ClassifyTables): void {
  for (const series of INDEX_SERIES) {
    for (const ending of joinEndings()) {
      // A hosted `bl-` join is a whole landmark (`hewom blar`, `zexual blual`).
      for (const front of [...LEAF_FRONTS.filter((front) => front !== LEFT_BOUND), undefined]) {
        const join = built(frontParts(front), seriesPart(series), endingPart(ending));
        // With no role letter the letters are a hook word's (`al`), one code.
        const hook = front === undefined ? codeOfText(codeSets("hook"), builtText(join)) : undefined;
        const surface = hook ? [codePart("hook", hook)] : join;
        for (const ctx of CONTEXTS) {
          const gloss = glossOne(surface, codes, ctx);
          if (gloss) add(index.forms, gloss, surface);
        }
      }
    }
  }
}

/** The columns of the extra-noun grid, in the order the index tries their hooks. */
const HOOK_COLUMNS: readonly VowelJob[] = ["open", "openBack", "back", "backFront", "close", "closeOpen", "closeBack", "front", "openFront", "closeFront"];

/** The codes of the extra-noun hooks on `endings`, column by column; a column with no hook on an ending has none there. */
function gridHooks(...endings: readonly Ending[]): Code[] {
  return HOOK_COLUMNS.flatMap((column) => endings.flatMap((ending) => {
    const job = hookMemberOfParts("extraNoun", { column, ending });
    return job === undefined ? [] : [memberCode("parser.HOOK_EXTRA_NOUN", job)];
  }));
}

/**
 * Hooked joins (hooked-joins.md#hooked-joins): every hook on **-l**, **-m**, and point-back **-r** × every join on **-l**,
 * **-m**, **-r**, **-rx** under `/z/` `/d/` `/b/`; under `/h/`, the time hooks × the bare restrictors. In codes, under
 * the code tables `codes`.
 */
function indexHookedJoinForms(index: GlossIndex, codes: ClassifyTables): void {
  for (const group of hookedJoinGroups(codes)) indexHookedJoins(index, group.surfaces, codes);
}

/** The contexts a hooked join is glossed in: alone, as a fill-ask blank, and standing alone. */
const HOOKED_JOIN_CONTEXTS: MorphGlossContext[] = [{}, { fillAsk: true }, { standaloneJoin: true }];

/** Each of `surfaces`, hooked joins in codes, in its three contexts, glossed under the code tables `codes`. */
function indexHookedJoins(index: GlossIndex, surfaces: readonly BuiltWord[], codes: ClassifyTables): void {
  for (const surface of surfaces) {
    for (const ctx of HOOKED_JOIN_CONTEXTS) {
      const gloss = glossOne(surface, codes, ctx);
      if (gloss) add(index.forms, gloss, surface);
    }
  }
}

/** One hook under one front with every join it takes, as {@link indexHookedJoinForms} spells them, in its order. */
type HookedJoinGroup = { front: LeafFront; pos: Pos; hook: Code; surfaces: BuiltWord[] };

/**
 * The hooked joins {@link indexHookedJoinForms} glosses, by front and hook in its order: every hook on **-l**, **-m**,
 * and point-back **-r** × every join on **-l**, **-m**, **-r**, **-rx** under `/z/` `/d/` `/b/` and `bl-`; under `/h/`,
 * the time hooks × the bare restrictors. `codes` are code tables.
 */
function hookedJoinGroups(codes: ClassifyTables): HookedJoinGroup[] {
  const hooks = distinctlySpelled([
    // Every hook the grid has on **-r** is a point-back.
    ...gridHooks(ENDING.concrete, ENDING.abstract, ENDING.resume),
    ...hookedJoinHookCodes(),
  ]);
  const joins = INDEX_SERIES.flatMap((series) => {
    const [vowels, resume] = [seriesPart(series), endingPart(ENDING.resume)];
    return [[vowels, endingPart(ENDING.concrete)], [vowels, endingPart(ENDING.abstract)], [vowels, resume], [vowels, resume, PLURAL]];
  });
  const group = (front: LeafFront, pos: Pos, hook: Code, joins: readonly BuiltWord[]): HookedJoinGroup => ({ front, pos, hook, surfaces: joins.map((join) => built(frontParts(front), codePart("hook", hook), X_SEAM, join)) });
  return [
    // `bl-`: a hooked join as a hook's landmark (`al blaexar bledohel`, hooked-joins.md#hooked-joins).
    ...([ROLE.subject, ROLE.object, ROLE.extraNoun, HOSTED] as const).flatMap((front) => hooks.map((hook) => group(front, front === HOSTED ? ROLE.extraNoun : front, hook, joins))),
    ...membersIn("parser.TIME_HOOKS", "parser.HOOK_EXTRA_NOUN").map((hook) => group(ROLE.adverb, ROLE.adverb, memberCode("parser.HOOK_EXTRA_NOUN", hook), [...codesIn("parser.TIME_JOINS")].map(memberParts))),
  ];
}

/** Say words (permission-consent.md#say-words): every reach × whose say × answer × ending on `/h/`, in codes. */
function indexSayForms(index: GlossIndex, codes: ClassifyTables): void {
  for (const reach of memberJobs("form.vowelSeries")) {
    for (const whose of [ROLE.subject, ROLE.object, ROLE.extraNoun, ROLE.verb]) {
      for (const answer of memberJobs("form.vowelSeries").filter(isSingleVowel)) {
        for (const ending of [ENDING.concrete, ENDING.abstract, ENDING.resume]) {
          const surface = built(frontParts(ROLE.adverb), W_SEAM, vowelPart("reach", reach), codePart("part", memberCode("form.roleLetter", whose)), vowelPart("answer", answer), endingPart(ending));
          const gloss = glossOne(surface, codes, {});
          if (gloss) add(index.forms, gloss, surface);
        }
      }
    }
  }
}

/** Each listed hook compound's parts, by the code of the ending that completes it, then by its stem. */
type ListedHookCompounds = ReadonlyMap<Code, ReadonlyMap<string, BuiltWord>>;

const hookCompoundParts = new WeakMap<ClassifyTables, ListedHookCompounds>();

/**
 * Each hook compound the dictionary lists (`owurolul`, hook-compounds.md#hook-compounds), as its root, its cited ending
 * and its hook, by the stem the index's roots hold for it (`owurolu`) and the ending that completes it. The dictionary's
 * stems are written text, read once here.
 */
function listedHookCompounds(codes: ClassifyTables): ListedHookCompounds {
  let listed = hookCompoundParts.get(codes);
  if (!listed) {
    const out = new Map<Code, Map<string, BuiltWord>>();
    for (const root of indexedRoots(codes)) {
      // default inventory: the dictionary writes its stems so
      const cite = endsOn(root, ROOT_ENDINGS) ? parseHookCompoundCite(root, defaultFormInventory()) : null;
      if (!cite) continue;
      const ending = memberCode("parser.WORD_ENDING_CONSTRUCTIONS", memberOfText("parser.WORD_ENDING_CONSTRUCTIONS", root.slice(-1)));
      const stems = out.get(ending) ?? new Map<string, BuiltWord>();
      out.set(ending, stems.set(root.slice(0, -1), [part("root", cite.leftRoot), codePart("leftEnding", memberCode("parser.WORD_ENDING_CONSTRUCTIONS", cite.leftEnding)), codePart("hook", memberCode("parser.HOOK_EXTRA_NOUN", cite.hook))]));
    }
    hookCompoundParts.set(codes, (listed = out));
  }
  return listed;
}

/** A stem on an ending: a listed hook compound's stem and last letter are its root, its cited ending and its hook, which keeps its own ending. */
export function stemOn(stem: BuiltWord, ending: BuiltPart, tables: ClassifyTables): BuiltWord {
  const last = stem.at(-1);
  const hooked = last?.slot === "root" && ending.code ? listedHookCompounds(codeTables(tables)).get(ending.code)?.get(last.text) : undefined;
  return hooked ? [...stem.slice(0, -1), ...hooked] : [...stem, ending];
}

/**
 * One content root under each role letter (and `gl-` / hosted `bl-`) and **-l/-m/-n**, in codes, glossed under the
 * code tables of `tables`. A listed hook compound (`owurolul`, hook-compounds.md) already ends in its hook, so it takes
 * no ending; as a stem it is the compound less its last letter, which a built word's ending then supplies
 * (`guoxowurolul`).
 */
export function indexRootForms(index: GlossIndex, root: string, tables: ClassifyTables): void {
  const codes = codeTables(tables);
  const hooked = endsOn(root, ROOT_ENDINGS);
  const stem = hooked ? root.slice(0, -1) : root;
  for (const ending of hooked ? [memberOfText("parser.WORD_ENDING_CONSTRUCTIONS", root.slice(-1))] : membersIn("parser.ENDINGS", "parser.WORD_ENDING_CONSTRUCTIONS")) {
    for (const front of [...LEAF_FRONTS, undefined]) {
      const surface = built(frontParts(front), stemOn([part("root", stem)], endingPart(ending), codes));
      const gloss = glossOne(surface, codes, {});
      if (!gloss) continue;
      add(index.forms, gloss, surface);
      const body = leafLabel(gloss);
      add(index.roots, body, stem);
    }
  }
}

/**
 * Open-ended forms (numbers, mid-word `x`) as whole Ageben lines use them, the lines written in codes (the default
 * inventory's spelling, as the docs write them) and read under the code tables of `tables`, as the index's own forms
 * are; `parses` holds lines already parsed under those tables.
 */
export function indexLineForms(index: GlossIndex, lines: readonly string[], tables: ClassifyTables, parses?: ReadonlyMap<string, ParseResult | undefined>): void {
  const codes = codeTables(tables);
  for (const line of lines) {
    try {
      for (const { raw, gloss } of morphGlossWords(line, codes, parses?.get(line))) {
        if (!gloss.includes("[") && !raw.includes("[")) add(index.forms, gloss, [part("written", raw)]);
      }
    } catch (error) {
      // Rejected doc lines contribute nothing.
      if (!isParseRejection(error)) throw error;
    }
  }
}

/**
 * Context-free label collisions: one gloss for several content forms (glosses.md § Round trip) or for a content form
 * and a closed one ({@link addClosedForms}), and a root sense that is also a built word's front label
 * ({@link builtFrontClashes}). Each form is built in codes and glossed under the
 * code tables, and named as `tables` spells it.
 */
export function glossCollisions(tables: ClassifyTables): GlossCollision[] {
  const codes = codeTables(tables);
  const forms = new Map<string, Set<BuiltWord>>();
  // Each root + ending surface's gloss, read once here and again by builtFrontClashes.
  const glosses = new Map<string, string>();
  const roots = new Set<string>([...codes.published.keys(), ...codes.compounds.keys()]);
  for (const root of roots) {
    for (const ending of membersIn("parser.ENDINGS", "parser.WORD_ENDING_CONSTRUCTIONS")) {
      for (const front of NAME_FRONTS) {
        const surface = built(frontParts(front), part("root", root), endingPart(ending));
        const gloss = glossOne(surface, codes, {});
        if (!gloss) continue;
        glosses.set(builtText(surface), gloss);
        add(forms, gloss, surface);
      }
    }
  }
  const spelled = (set: Iterable<BuiltWord>) => [...new Set([...set].map((form) => spellBuilt(form, tables)))].sort();
  addClosedForms(forms, codes, tables.inventory, spelled);
  return [
    ...[...forms].filter(([, set]) => set.size > 1).map(([gloss, set]) => ({ gloss, forms: spelled(set) })),
    ...builtFrontClashes(codes, roots, glosses).map(([gloss, set]) => ({ gloss, forms: spelled(set) })),
  ].sort((a, b) => a.gloss.localeCompare(b.gloss));
}

/**
 * Adds to each gloss of the root forms `forms` the closed forms the index holds under it, when a root form there is
 * spelled as none of them: a compound with the sense *command* glosses `y-command` on `y-`, which is the act word
 * `yol`'s, so the realizer could write either. A root an overlay or a pronoun is built on is that closed form itself.
 */
function addClosedForms(forms: ReadonlyMap<string, Set<BuiltWord>>, codes: ClassifyTables, inventory: FormInventory, spelled: (set: Iterable<BuiltWord>) => string[]): void {
  const { before, hooked, after } = closedParts(codes);
  const pronouns = emptyIndex(codes);
  indexPronounForms(pronouns, codes, inventory);
  const parts: ClosedEntries<BuiltWord>[] = [before.forms, hooked, after.forms, pronouns.forms];
  for (const [gloss, set] of forms) {
    const closed = parts.flatMap((part) => [...(part.get(gloss) ?? [])]);
    if (!closed.length) continue;
    const own = new Set(spelled(closed));
    if (spelled(set).some((form) => !own.has(form))) for (const form of closed) put(set, form);
  }
}

/** Digitless number bodies before `x` (numeric-derivation.md#limit-polarity-stage): marker, then exponent spelling. */
const DIGITLESS_MARKERS = ["ra", "ru", "ro"];
const DIGITLESS_EXPONENTS = ["", "wa", "wu"];

/**
 * Numeric prefix bodies with a digit or an exponent that take a kind label (numeric-derivation.md): quasi-N, the wipes
 * and residues, the wiped rank, the comic bodies, a band, a digit with an exponent, a percent.
 */
const LABELED_BODIES = [
  "ruwuba", "ruwudo", "ramowa", "ramowu", "rumowa", "rumowu", "romowa",
  "rabawa", "rabawu", "rubawa", "rubawu", "robawa", "robawu", "ragewa", "rogewu",
  "rawage", "rawuba", "ruwage", "rawubayaza", "rageyo",
];

/**
 * A built word's front label read as a sense: a number body's kind label (`z-infinity-x-love`, `z-total-null-x-love`,
 * numeric-derivation.md) or a hook prefix's label (`z-by-x-love`) that is also a root's sense would name two words,
 * `LABEL-x-STEM`, so no root sense may equal one. Overlay senses (lexicon-overlays.csv) are grammar labels, not
 * root senses, and are left out. `glosses` holds each `prefix + root + ending` surface's gloss; `tables` are code tables.
 */
function builtFrontClashes(
  tables: ClassifyTables,
  roots: ReadonlySet<string>,
  glosses: ReadonlyMap<string, string>,
): [gloss: string, forms: Set<BuiltWord>][] {
  const stem = [...tables.published.keys()][0];
  if (!stem) return [];
  const fronts = new Map<string, BuiltWord>();
  const bodies = [
    ...DIGITLESS_MARKERS.flatMap((marker) => DIGITLESS_EXPONENTS.map((exp) => built(part("marker", marker), part("digits", exp)))),
    ...LABELED_BODIES.map((body) => part("digits", body)),
    ...gridHooks(ENDING.abstract).map((hook) => codePart("hook", hook)),
  ];
  const noun = frontParts(ROLE.subject);
  const tail = [X_SEAM, part("root", stem), endingPart(ENDING.concrete)];
  /** The label before the last `-x-` of a built noun's gloss, or undefined for a surface that glosses as none. */
  const frontLabel = (surface: BuiltWord): string | undefined => {
    const gloss = glossOne(surface, tables, {});
    return gloss && leafPattern("(.+)-x-.*", [ROLE.subject]).exec(gloss)?.[2];
  };
  for (const body of bodies) {
    const surface = built(noun, body, tail);
    const label = frontLabel(surface);
    if (label) fronts.set(label, surface);
  }
  const clashes = new Map<string, Set<BuiltWord>>();
  for (const root of roots) {
    const senses = new Map<string, BuiltWord>();
    const compound = built(noun, part("root", root), tail);
    const front = frontLabel(compound);
    if (front) senses.set(front, compound);
    for (const ending of membersIn("parser.ENDINGS", "parser.WORD_ENDING_CONSTRUCTIONS")) {
      for (const front of NAME_FRONTS) {
        if (tables.overlays.has(senseKey(front === LEFT_BOUND ? ROLE.adjective : front, root, ending, tables.inventory))) continue;
        const surface = built(frontParts(front), part("root", root), endingPart(ending));
        const gloss = glosses.get(builtText(surface));
        const body = gloss && leafLabel(gloss);
        if (body) senses.set(body, surface);
      }
    }
    for (const [sense, surface] of senses) {
      const built = fronts.get(sense);
      if (built) for (const form of [built, surface]) add(clashes, sense, form);
    }
  }
  return [...clashes];
}

/**
 * A gloss built under the code tables of `tables` (`codeTables`), its names labelled as `tables` spells them: a name's
 * label is the name as written (name-labels.ts), the one part of a gloss that follows a spelling, not a job.
 */
export function spelledGloss(gloss: string, tables: ClassifyTables): string {
  return spelledNameLabels(gloss, tables.inventory);
}

/**
 * Rebuild Ageben from a morph gloss line. Throws when no form sequence
 * re-glosses to exactly this line (a non-invertible gloss). A name's label is the name as written (name-labels.ts):
 * the line is read against the index with its names labelled as the code tables label them, and checked against the
 * tables' gloss with them as the tables' inventory spells them, so a line built under the code tables spells too.
 */
export function glossToAgeben(gloss: string, tables: ClassifyTables, index: GlossIndex): string {
  const target = spelledGloss(normalizeMorphLine(gloss), tables);
  const pieces = assemble(new GlossReader(codeNameLabels(target, tables.inventory)).seq(false), index, tables);
  return resolve(pieces, tables, (w) => w, target)[0]!;
}
