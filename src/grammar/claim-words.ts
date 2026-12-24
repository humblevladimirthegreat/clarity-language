// The words a claim's fill tries (src/grammar/claims.ts; grammar-tables.md#claims-words): every word a slot picks out of
// the pool, and the kinds of word the parser can tell apart, so that one word of a kind stands for the rest.
//
// The pool comes from the word lists and the form tables, never from a page: each dictionary root and compound after each
// role letter on each ending, each closed word, overlay sense, join, hook, say word and tag pronoun, a number word of
// each marker, digit count and tail, and a few words of each open-ended shape (a compound, a role compound, a reach
// word, a written span). A spelling that is no word drops out at the word parser. A build tries the roots a rule can
// tell apart and the first of the rest (`sampleRoots`); the test of every word takes them all (`every`).
import { invariant } from "../assert.js";
import { loadClosedWords } from "../closed-words.js";
import { spellBuilt } from "../forms/code-respell.js";
import { parseWord } from "../forms/word.js";
import { membersByJob } from "../forms/inventory.js";
import { classify, type ClassifyTables } from "../parse/classify.js";
import { seriesGlossIndex } from "../parse/gloss-inverse.js";
import { slotMatches } from "../parse/slot-match.js";
import { unlessRejected } from "../parse/try-parse.js";
import type { LexWord, Pos } from "../parse/types.js";
import { ENDING, ROLE } from "./jobs.generated.js";
import type { GrammarFile, Slot, WordSlot } from "./types.js";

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

/** The dictionary roots a build tries: the first root and the first compound, and each root a row names, a sake or an overlay is made of. */
function sampleRoots(tables: ClassifyTables, named: NamedRoots): string[] {
  const roots = [...tables.published.keys()];
  return [...new Set([roots[0]!, [...tables.compounds.keys()][0]!, ...roots.filter((root) => named.has(root) || tables.sakeRoots.has(root))])];
}

/** What a pool holds: the tables it is spelled by, the roots rows name, the roles its words take (all with none), and whether it holds every root. */
export type PoolOptions = { tables: ClassifyTables; roots: NamedRoots; every?: boolean };

/** The spellings a pool is made of, after the role letters of `roles` alone; most open-ended ones are no word. */
function* spellings({ tables, roots: named, every }: PoolOptions, roles: readonly Pos[] | undefined): Generator<string> {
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
  if (!roles) fronts.push("");
  const plain = [ENDING.concrete, ENDING.abstract, ENDING.named, ENDING.resume].map((job) => form("parser.WORD_ENDING_CONSTRUCTIONS", job));
  const endings = [...new Set([...forms("parser.WORD_ENDING_CONSTRUCTIONS"), ...plain.map((ending) => `${ending}x`)])];
  const roots = every ? [...tables.published.keys(), ...tables.compounds.keys()] : sampleRoots(tables, named);
  yield* pairs(pairs(fronts, roots), endings);
  yield* closedSpellings(tables);
  for (const { form: word } of loadClosedWords()) yield* pairs(fronts, [word]);
  for (const row of tables.overlays.values()) yield* pairs(fronts, [row.senseForm]);
  // Each vowel, and one stacked pair.
  const vowels = [...["open", "close", "back", "front"].map((job) => form("form.vowelSeries", job)), form("form.vowelSeries", "openBack")];
  yield* pairs(pairs(fronts, pairs(["w"], vowels)), endings);
  const digits = DIGITS.map((jobs) => jobs.map((job) => form("form.digit", job)).join(""));
  const word = (job: string) => form("form.numberWord", job);
  const tails = [word("exponentUp"), word("exponentDown"), form("form.digit", "zero") + word("exponentUp"), word("percent"), word("percentagePoints")];
  const markers = forms("form.numberMarker");
  yield* pairs(pairs(fronts, [...pairs(markers, digits), ...pairs(pairs(markers, ["", form("form.digit", "three")]), tails)]), plain);
  // The open-ended shapes: a name and a common root on either side of each seam.
  const common = roots[0]!;
  const sides = [common, NAME_ROOT];
  yield* pairs(pairs(fronts, pairs(pairs(sides, ["x"]), sides)), plain);
  yield* pairs(pairs(fronts, pairs(pairs(["w"], vowels), [`${letter(ROLE.subject)}${common}`, `${letter(ROLE.object)}${common}`, common])), plain);
  yield* pairs(pairs(fronts, pairs(pairs([common, ...tables.sakeRoots], ["th"]), vowels)), plain);
  for (const open of ["<azozon>", "[azozon]", "(zazozon vowurol)"]) yield* pairs(pairs(fronts, ["", "@", "~"]), [open]);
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

/** A word read alone, or undefined for text that is no word of the dictionary. */
function readWord(text: string, tables: ClassifyTables): LexWord | undefined {
  const word = unlessRejected(() => classify(parseWord(text, tables.wordParser), tables));
  return word && word.reading !== "unknown" ? word : undefined;
}

/** The word fields that hold letters or English for show, which no rule of the parser reads. */
const SHOWN = new Set(["raw", "at", "rootGloss", "potentialCompounds", "senseForm", "gloss", "definition", "mnemonic", "anchor", "payload"]);

/** What tells the kinds of a claim apart: the pool's options, and the roots its frames hold, kept by their letters. */
export type KindOptions = PoolOptions & { frameRoots?: ReadonlySet<string> };

/**
 * The kind of a word: all the parser knows of it, with an open root's letters left out. Two open roots of one word keep
 * whether they are the same, and a sake root its letters, since a sake word is read by its host.
 */
export function kindOf(word: LexWord, { roots, tables, frameRoots }: KindOptions): string {
  const open = new Map<string, string>();
  const rootName = (root: string): string => {
    const roles = roots.get(root);
    if (frameRoots?.has(root) || roles?.has("any") || (word.pos !== undefined && roles?.has(word.pos))) return root;
    if (word.family.kind === "x" && tables.sakeRoots.has(root)) return root;
    let name = open.get(root);
    if (name === undefined) open.set(root, (name = `*${open.size}`));
    return name;
  };
  return JSON.stringify(word, (key, value: unknown) => {
    if (SHOWN.has(key)) return undefined;
    if (key === "roots" || key === "leftRoots" || key === "rightRoots") return (value as string[]).map(rootName);
    if (key === "leftRoot") return rootName(value as string);
    if (key === "hookCompound") return value === undefined ? undefined : "listed";
    return value;
  });
}

/** The words a slot picks out of the pool, by kind, in pool order. */
export function kindsFor(slot: WordSlot, options: KindOptions): Map<string, PoolWord[]> {
  const out = new Map<string, PoolWord[]>();
  for (const entry of wordPool(options, slot.roles)) {
    if (!slotMatches(slot as Slot, entry.word, undefined, undefined, options.tables)) continue;
    const kind = kindOf(entry.word, options);
    const kept = out.get(kind);
    if (kept) kept.push(entry);
    else out.set(kind, [entry]);
  }
  return out;
}

/** The word a frame holds, read alone, for its kind; undefined for one the word grammar or the lexicon has no reading for. */
export const frameWord = readWord;
