// The words a claim's fill tries (src/grammar/claims.ts; grammar-tables.md#claims-words): every word a slot picks out of
// the pool, and the kinds of word the parser can tell apart, so that one word of a kind stands for the rest.
//
// The pool comes from the word lists and the form tables, never from a page: each dictionary root and compound after each
// role letter on each ending, each closed word, overlay sense, join, hook, say word and tag pronoun, a number word of
// each marker, digit count and tail, and a few words of each open-ended shape (a compound, a role compound, a reach
// word, a lateral, a holder). A spelling that is no word drops out at the word parser. A build tries the roots a rule
// can tell apart and the first of the rest (`sampleRoots`); the test of every word takes them all (`every`).
import { invariant } from "../assert.js";
import { loadClosedWords } from "../closed-words.js";
import { spellBuilt } from "../forms/code-respell.js";
import { parseWord } from "../forms/word.js";
import { membersByJob } from "../forms/inventory.js";
import { classify, type ClassifyTables } from "../parse/classify.js";
import { seriesGlossIndex } from "../parse/gloss-inverse.js";
import { senseFormRoot } from "../lexicon-search.js";
import { pronounRoot } from "../parse/pronoun-parts.js";
import type { ClosedPronounJob } from "./sets.generated.js";
import { enforceWordRow } from "../parse/enforce-rows.js";
import { checkSlot, slotMatches } from "../parse/slot-match.js";
import { unlessRejected } from "../parse/try-parse.js";
import type { LexWord, Pos } from "../parse/types.js";
import { ENDING, ROLE } from "./jobs.generated.js";
import { RETIRED_ROOTS } from "./retired-roots.js";
import type { GrammarFile, Slot, SlotRoot, WordSlot } from "./types.js";

/** The fields of a slot that name roots by their letters: a root so named is one the parser may treat apart. */
const ROOT_FIELDS = ["root", "roots", "leftRoots", "rightRoots"] as const;

/** The roots the rows name by their letters, each with the roles its slots name it after (`any` for a slot with no role). */
export type NamedRoots = ReadonlyMap<string, ReadonlySet<Pos | "any">>;

/** Every root some row names by its letters ({@link NamedRoots}). */
export function namedRoots(files: readonly GrammarFile[]): NamedRoots {
  const out = new Map<string, Set<Pos | "any">>();
  const walk = (value: unknown): void => {
    if (Array.isArray(value)) return value.forEach(walk);
    if (!value || typeof value !== "object") return;
    const slot = value as Slot;
    for (const field of ROOT_FIELDS)
      for (const root of [slot[field]].flat())
        if (typeof root === "string") {
          const roles = out.get(root) ?? new Set();
          for (const role of Array.isArray(slot.roles) ? slot.roles : (["any"] as const)) roles.add(role);
          out.set(root, roles);
        }
    for (const [key, item] of Object.entries(value)) if (key !== "claims") walk(item);
  };
  walk(files);
  return out;
}

/** The digit strings a number word is tried with, as digit jobs: none, zero, one, three, and two digits. */
const DIGITS: readonly (readonly string[])[] = [[], ["zero"], ["one"], ["three"], ["one", "two"]];

/** Each string of `items`, joined to each of `others`. */
const pairs = (items: readonly string[], others: readonly string[]): string[] => items.flatMap((a) => others.map((b) => a + b));

/** The roots the parser's code reads by a job, whatever a row's slot says: the pronouns' and the ability word's. */
const jobRoots = (() => {
  const kept = new WeakMap<ClassifyTables, ReadonlySet<string>>();
  return (tables: ClassifyTables): ReadonlySet<string> => {
    let out = kept.get(tables);
    if (!out) {
      const abilities = Object.values(membersByJob(tables.inventory, "overlay.ability")).map(senseFormRoot);
      kept.set(tables, (out = new Set([...Object.keys(membersByJob(tables.inventory, "closed.pronoun")).map((job) => pronounRoot(job as ClosedPronounJob)), ...abilities])));
    }
    return out;
  };
})();

/** The dictionary roots a build tries: the first root and the first compound, and each root a row names, a pronoun, a sake or an overlay is made of. */
function sampleRoots(tables: ClassifyTables, named: NamedRoots): string[] {
  const roots = [...tables.published.keys()];
  return [...new Set([roots[0]!, [...tables.compounds.keys()][0]!, ...roots.filter((root) => named.has(root) || tables.sakeRoots.has(root)), ...jobRoots(tables)])];
}

/** What a pool holds: the tables it is spelled by, the roots rows name, the roles its words take (all with none), and whether it holds every root. */
export type PoolOptions = { tables: ClassifyTables; roots: NamedRoots; every?: boolean };

/** The parts a pool's words are spelled from: a set's members, and what stands before a root and after it. */
function partsOf(tables: ClassifyTables, roles: readonly Pos[] | undefined) {
  const byJob = (set: string): Readonly<Record<string, string>> => membersByJob(tables.inventory, set);
  const forms = (set: string) => Object.values(byJob(set));
  const form = (set: string, job: string): string => {
    const found = byJob(set)[job];
    invariant(found !== undefined, `${set} has no job ${job}`);
    return found;
  };
  const letter = (role: Pos) => form("form.roleLetter", role);
  const fronts = (roles ?? (Object.keys(byJob("form.roleLetter")) as Pos[])).flatMap((role) =>
    role === ROLE.extraNoun || role === ROLE.adjective ? [letter(role), `${letter(role)}l`] : [letter(role)],
  );
  if (!roles?.length) fronts.push("");
  const plain = [ENDING.concrete, ENDING.abstract, ENDING.named, ENDING.resume].map((job) => form("parser.WORD_ENDING_CONSTRUCTIONS", job));
  const endings = [...new Set([...forms("parser.WORD_ENDING_CONSTRUCTIONS"), ...plain.map((ending) => `${ending}x`)])];
  // A viewpoint lateral takes every role but these (viewpoint.md#a-side-of-a-facing-person), and a citation none.
  const unfaced = ["", ...[ROLE.stance, ROLE.joiner, ROLE.act].map(letter)];
  const facing = fronts.filter((front) => !unfaced.includes(front));
  return { forms, form, letter, fronts, facing, plain, endings, vowels: forms("form.vowelSeries") };
}

/** The number bodies tried: each marker with no digits and with each string of {@link DIGITS}, with each tail after no digit and one, and with an exponent of its own digits. */
function numberBodies({ forms, form }: ReturnType<typeof partsOf>): string[] {
  const digits = DIGITS.map((jobs) => jobs.map((job) => form("form.digit", job)).join(""));
  const word = (job: string) => form("form.numberWord", job);
  const tails = [word("exponentUp"), word("exponentUp") + form("form.digit", "three"), word("exponentDown"), form("form.digit", "zero") + word("exponentUp"), word("percent"), word("percentagePoints")];
  const markers = forms("form.numberMarker");
  // An exponent with its own digits comes first and `ya` ends it (`+3e3`, `+0e-1`).
  const digit = (job: string) => form("form.digit", job);
  const own = [word("exponentUp") + digit("three") + word("exponentEnd") + digit("three"), word("exponentDown") + digit("one") + word("exponentEnd") + digit("zero")];
  return [...pairs(markers, digits), ...pairs(pairs(markers, ["", digit("three")]), tails), ...pairs(markers, own)];
}

/** A root after each number body as a numeric prefix (numeric-derivation.md). */
const prefixedSpellings = (root: string, parts: ReturnType<typeof partsOf>): string[] => pairs(pairs(pairs(parts.fronts, numberBodies(parts)), [`x${root}`]), parts.plain);

/** The words of a root in each shape that takes one: plain, a compound of two (`other` on its other side), a lateral that `other` faces, with a reach or an ability vowel, and a role compound. */
function* rootSpellings(root: string, other: string, { fronts, facing, plain, endings, vowels, letter }: ReturnType<typeof partsOf>): Generator<string> {
  yield* pairs(pairs(fronts, [root]), endings);
  yield* pairs(pairs(fronts, [`${root}x${other}`, `${other}x${root}`]), plain);
  yield* pairs(pairs(facing, [`${root}th${other}`]), plain);
  yield* pairs(pairs(fronts, pairs([`${root}th`, `${root}x`], vowels)), plain);
  yield* pairs(pairs(fronts, pairs(pairs(["w"], vowels), [`${letter(ROLE.subject)}${root}`, `${letter(ROLE.object)}${root}`, root])), plain);
}

/** The spellings a pool is made of, after the role letters of `roles` alone; most open-ended ones are no word. */
function* spellings({ tables, roots: named, every }: PoolOptions, roles: readonly Pos[] | undefined): Generator<string> {
  const parts = partsOf(tables, roles);
  const { form, letter, fronts, plain, endings, vowels } = parts;
  const roots = every ? [...tables.published.keys(), ...tables.compounds.keys()] : sampleRoots(tables, named);
  yield* pairs(pairs(fronts, roots), endings);
  yield* pairs(closedSpellings(tables), ["", form("form.pluralMark", "plural")]);
  yield* pairs(pairs(fronts, vowels), plain);
  for (const { form: word } of loadClosedWords()) yield* pairs(fronts, [word]);
  for (const row of tables.overlays.values()) yield* pairs(fronts, [row.senseForm]);
  const stance = letter(ROLE.stance);
  if (fronts.includes(stance)) for (const row of tables.overlays.values()) yield* pairs([`${stance}${row.senseForm}${NAME_ROOT}`], plain);
  yield* pairs(pairs(fronts, pairs(["w"], vowels)), endings);
  yield* pairs(pairs(fronts, numberBodies(parts)), plain);
  // The open-ended shapes: a name and a common root on either side of each seam, and each sake with its stance and its urge.
  const common = roots[0]!;
  yield* rootSpellings(common, NAME_ROOT, parts);
  yield* rootSpellings(NAME_ROOT, NAME_ROOT, parts);
  yield* pairs(pairs(fronts, pairs([senseFormRoot(form("overlay.ability", "ability")) + "x"], vowels)), endings);
  const sakes = [...tables.sakeRoots].map((root) => `${root}th`);
  yield* pairs(pairs(fronts, pairs(sakes, vowels)), plain);
  const met = [form("form.vowelSeries", "open"), form("form.vowelSeries", "close")];
  const abstract = form("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.abstract);
  yield* pairs(pairs(fronts, pairs(pairs(sakes, met), pairs(pairs(plain, vowels), [abstract]))), [""]);
}

/** The root of the cast's first name (grammar-docs.md#house-cast), which a compound of names is made with. */
const NAME_ROOT = "azozo";

/** The glosser's closed forms: joins, hooks, say words and overlay senses, hooked joins left to a frame that writes one. */
const closedSpellings = (() => {
  const kept = new WeakMap<ClassifyTables, string[]>();
  return (tables: ClassifyTables): string[] => {
    let out = kept.get(tables);
    if (!out) kept.set(tables, (out = [...seriesGlossIndex(tables).forms].flatMap(([, words]) => [...words].map((word) => spellBuilt(word, tables)))));
    return out;
  };
})();

/** The role letters a slot's words take: its own, or those of its kind, so that no pool is made of every role for a hook. */
const rolesOf = (slot: WordSlot): readonly Pos[] | undefined => slot.roles ?? (slot.kind === "hook" ? [] : slot.kind === "linker" ? [ROLE.joiner] : undefined);

/** The roots a slot names by their letters, which the pool holds whatever the dictionary's first roots are. */
export const slotRoots = (slot: WordSlot): string[] =>
  slot.set !== undefined ? [] : ROOT_FIELDS.flatMap((field) => [slot[field]].flat() as readonly (SlotRoot | undefined)[]).filter((root) => typeof root === "string");

/** A word of the pool, as text and as the parser reads it alone. */
export type PoolWord = { text: string; word: LexWord };

const pools = new WeakMap<ClassifyTables, Map<string, PoolWord[]>>();

/** Every word of the pool after the role letters given ({@link spellings}), each once; made once per tables object. */
export function wordPool(options: PoolOptions, roles?: readonly Pos[]): PoolWord[] {
  const byKey = pools.get(options.tables) ?? new Map<string, PoolWord[]>();
  pools.set(options.tables, byKey);
  const key = `${options.every ? "every" : "sample"} ${roles ? [...roles].sort().join(" ") : "any"}`;
  const kept = byKey.get(key);
  if (kept) return kept;
  const out: PoolWord[] = [];
  for (const text of new Set(spellings(options, roles))) {
    const word = readWord(text, options.tables);
    if (word) out.push({ text, word });
  }
  byKey.set(key, out);
  return out;
}

const RETIRED = Object.keys(RETIRED_ROOTS) as (keyof typeof RETIRED_ROOTS)[];

/** The word rules that refuse an ending whose letters the word has no reading for (`zodozern`, `thomarl`), wherever it stands. */
const ENDING_RULES = ["reserved.standInEnding", "reserved.pinnedEnding"] as const;

/** A word read alone, or undefined for text that is no word of the dictionary: a retired root's in its old role, and one on an ending it has no reading for, included. */
function readWord(text: string, tables: ClassifyTables): LexWord | undefined {
  const word = unlessRejected(() => {
    const read = classify(parseWord(text, tables.wordParser), tables);
    for (const id of [...RETIRED, ...ENDING_RULES]) enforceWordRow(id, read, tables);
    return read;
  });
  return word && word.reading !== "unknown" ? word : undefined;
}

/** The word fields that hold letters or English for show, which no rule of the parser reads. */
const SHOWN = new Set(["raw", "at", "rootGloss", "potentialCompounds", "senseForm", "gloss", "definition", "mnemonic", "anchor", "payload"]);

/** What tells the kinds of a claim apart: the pool's options, and the roots its frames and fills name, kept by their letters. */
export type KindOptions = PoolOptions & { claimRoots?: ReadonlySet<string> };

/** The word rules that look for a seam at each cut of a root's letters, so a root may be refused for how it is spelled (`thoheleboral`). */
const CUT_RULES = ["holderHost", "holderSeamW"] as const;

/** Whether a rule of {@link CUT_RULES} refuses the word. */
const cutRefused = (word: LexWord, tables: ClassifyTables): boolean =>
  unlessRejected(() => {
    for (const id of CUT_RULES) enforceWordRow(id, word, tables);
    return true;
  }) === undefined;

/**
 * The kind of a word: all the parser knows of it, with an open root's letters left out. Two open roots of one word keep
 * whether they are the same, and a sake root and a holder's roots their letters, since each is read by its host.
 */
export function kindOf(word: LexWord, { roots, tables, claimRoots }: KindOptions): string {
  const open = new Map<string, string>();
  const rootName = (root: string): string => {
    const roles = roots.get(root);
    if (claimRoots?.has(root) || jobRoots(tables).has(root) || roles?.has("any") || (word.pos !== undefined && roles?.has(word.pos))) return root;
    if (word.family.kind === "x" && (tables.sakeRoots.has(root) || word.family.xFamily === "holder")) return root;
    let name = open.get(root);
    if (name === undefined) open.set(root, (name = `*${open.size}`));
    return name;
  };
  const shape = JSON.stringify(word, (key, value: unknown) => {
    if (SHOWN.has(key)) return undefined;
    if (key === "roots" || key === "leftRoots" || key === "rightRoots") return (value as string[]).map(rootName);
    if (key === "leftRoot") return rootName(value as string);
    if (key === "hookCompound") return value === undefined ? undefined : "listed";
    return value;
  });
  return cutRefused(word, tables) ? `${shape} cut` : shape;
}

/** The words of the roots a slot names, which the pool may lack: each in every shape, and each left root joined to each right one. */
function ownWords(slot: WordSlot, { tables }: PoolOptions): PoolWord[] {
  const parts = partsOf(tables, rolesOf(slot));
  const texts = new Set(slotRoots(slot).flatMap((root) => [...rootSpellings(root, NAME_ROOT, parts)]));
  for (const left of (slot.leftRoots ?? []).filter((root) => typeof root === "string"))
    for (const right of (slot.rightRoots ?? []).filter((root) => typeof root === "string"))
      for (const text of [...pairs(pairs(parts.fronts, [`${left}x${right}`]), parts.plain), ...pairs(pairs(parts.facing, [`${left}th${right}`]), parts.plain)]) texts.add(text);
  if (slot.body) for (const root of slotRoots(slot)) for (const text of prefixedSpellings(root, parts)) texts.add(text);
  return [...texts].flatMap((text) => readWord(text, tables) ?? []).map((word) => ({ text: word.raw, word }));
}

/** Whether a hooked join (`zaxar`) is one a slot speaks of: it stands for a place an earlier phrase names, so only a slot that names its seam or its hook's vowels picks it out. */
const hookedJoinAsked = (slot: WordSlot, word: LexWord): boolean => !(word.family.kind === "joinMarker" && word.family.hook) || slot.seam !== undefined || slot.vowels !== undefined;

/** The words a slot picks out of the pool, by kind, in pool order. */
export function kindsFor(slot: WordSlot, options: KindOptions): Map<string, PoolWord[]> {
  checkSlot("of a claim", slot as Slot);
  const out = new Map<string, PoolWord[]>();
  const words = new Map([...ownWords(slot, options), ...wordPool(options, rolesOf(slot))].map((entry) => [entry.text, entry]));
  for (const entry of words.values()) {
    if (!slotMatches(slot as Slot, entry.word, undefined, undefined, options.tables) || !hookedJoinAsked(slot, entry.word)) continue;
    const kind = kindOf(entry.word, options);
    const kept = out.get(kind);
    if (kept) kept.push(entry);
    else out.set(kind, [entry]);
  }
  return out;
}

/** The word a frame holds, read alone, for its kind; undefined for one the word grammar or the lexicon has no reading for. */
export const frameWord = readWord;
