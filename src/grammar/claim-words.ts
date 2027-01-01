// The words a claim's fill tries (src/grammar/claims.ts; grammar-tables.md#claims-words): every word a slot picks out of
// the pool, and the kinds of word the parser can tell apart, so that one word of a kind stands for the rest.
//
// The pool comes from the word lists and the form tables, never from a page: each dictionary root and compound after each
// role letter on each ending, each closed word, overlay sense, join, hook, say word and tag pronoun, a number word of
// each marker, digit count and tail, and a few words of each open-ended shape (a compound, a role compound, a reach
// word, a lateral, a holder). A spelling that is no word drops out at the word parser. A build tries the roots a rule
// can tell apart and the first of the rest (`sampleRoots`); the test of every word takes them all (`every`).
//
// A pick of a group (word-groups.ts) is the group's slot in its place, less the group's exceptions, narrowed by each of
// its limits (`pickSlots`). A pick that is a slot stands for one word of the frame.
import { invariant } from "../assert.js";
import { loadClosedWords } from "../closed-words.js";
import { spellBuilt } from "../forms/code-respell.js";
import { membersByJob } from "../forms/inventory.js";
import { memberJobs } from "../forms/set-jobs.js";
import { tailRoot } from "../forms/word-codes.js";
import { classify, type ClassifyTables } from "../parse/classify.js";
import { seriesGlossIndex } from "../parse/gloss-inverse.js";
import { senseFormRoot } from "../lexicon-search.js";
import { pronounRoot } from "../parse/pronoun-parts.js";
import type { ClosedPronounJob } from "./sets.generated.js";
import { enforceWord } from "../parse/enforce-word.js";
import { checkSlot, slotMatches } from "../parse/slot-match.js";
import { tryParseWord, unlessRejected } from "../parse/try-parse.js";
import type { LexWord, Pos } from "../parse/types.js";
import { ENDING, ROLE } from "./jobs.generated.js";
import type { GrammarFile, Slot, SlotRoot } from "./types.js";
import type { GroupPick, GroupSlot, Limit, Place, WordGroup, WordPick, WordSlot } from "./claim-types.js";
import { WORD_GROUPS } from "./word-groups.js";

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

/** One string of each list, joined: every string of each list once, beside the first of the others. */
const oneAtATime = (...lists: readonly (readonly string[])[]): string[] => [...new Set(lists.flatMap((list, at) => list.map((item) => lists.map((other, k) => (k === at ? item : other[0]!)).join(""))))];
/** One string of each list, joined, in every combination. */
const everyWay = (...lists: readonly (readonly string[])[]): string[] => lists.reduce<string[]>((made, list) => pairs(made, list), [""]);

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

/** The dictionary's first root, which stands for any other in an open-ended shape. */
const commonRoot = ({ published }: ClassifyTables): string => [...published.keys()][0]!;

/** The dictionary roots a build tries: the first root and the first compound, and each root a row names, a pronoun, a sake or an overlay is made of. */
function sampleRoots(tables: ClassifyTables, named: NamedRoots): string[] {
  const roots = [...tables.published.keys()];
  return [...new Set([commonRoot(tables), [...tables.compounds.keys()][0]!, ...roots.filter((root) => named.has(root) || tables.sakeRoots.has(root)), ...jobRoots(tables)])];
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
  const nameInstance = form("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.nameInstance);
  const endings = [...new Set([...forms("parser.WORD_ENDING_CONSTRUCTIONS"), ...plain.map((ending) => `${ending}x`)])];
  // A viewpoint lateral takes every role but these (viewpoint.md#a-side-of-a-facing-person), and a citation none.
  const unfaced = ["", ...[ROLE.stance, ROLE.joiner, ROLE.act].map(letter)];
  const facing = fronts.filter((front) => !unfaced.includes(front));
  return { forms, form, letter, fronts, facing, plain, nameInstance, endings, vowels: forms("form.vowelSeries") };
}

/** The number bodies tried: each marker with no digits and with each string of {@link DIGITS}, with each tail after no digit and one, and with an exponent of its own digits. */
function numberBodies({ forms, form }: ReturnType<typeof partsOf>): string[] {
  const digits = DIGITS.map((jobs) => jobs.map((job) => form("form.digit", job)).join(""));
  const word = (job: string) => form("form.numberWord", job);
  const tails = [word("exponentUp"), word("exponentUp") + form("form.digit", "three"), word("exponentDown"), form("form.digit", "zero") + word("exponentUp"), form("form.digit", "zero") + word("exponentDown"), word("percent"), word("percentagePoints")];
  const markers = forms("form.numberMarker");
  // An exponent with its own digits comes first and `ya` ends it (`+3e3`, `+0e-1`).
  const digit = (job: string) => form("form.digit", job);
  const own = [word("exponentUp") + digit("three") + word("exponentEnd") + digit("three"), word("exponentDown") + digit("one") + word("exponentEnd") + digit("zero")];
  return [...pairs(markers, digits), ...pairs(pairs(markers, ["", digit("three")]), tails), ...pairs(markers, own)];
}

/** A root after each number body as a numeric prefix (numeric-derivation.md). */
const prefixedSpellings = (root: string, parts: ReturnType<typeof partsOf>): string[] => pairs(pairs(pairs(parts.fronts, numberBodies(parts)), [`x${root}`]), parts.plain);

/** The parts a role compound's stem may stand in (roles.md#role-compounds, role-parts.md). */
const ROLE_PARTS = Object.values(ROLE).filter((role) => role !== ROLE.verb);

/** The words of a root in each shape that takes one: plain, a compound of two (`other` on its other side), a lateral that `other` faces, with a reach or an ability vowel, and a role compound. `join` says how many of a word's vowels, parts and endings are tried together. */
function* rootSpellings(root: string, other: string, join: typeof everyWay, { fronts, facing, plain, nameInstance, endings, vowels, letter }: ReturnType<typeof partsOf>): Generator<string> {
  yield* pairs(pairs(fronts, [root]), endings);
  yield* pairs(pairs(fronts, [`${root}x${other}`, `${other}x${root}`]), [...plain, nameInstance]);
  yield* pairs(pairs(facing, [`${root}th${other}`]), plain);
  for (const seam of ["th", "x"]) yield* pairs(fronts, join([`${root}${seam}`], vowels, plain));
  yield* pairs(fronts, join(["w"], vowels, [...ROLE_PARTS.map((part) => `${letter(part)}${root}`), root], plain));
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
  const common = commonRoot(tables);
  yield* rootSpellings(common, NAME_ROOT, oneAtATime, parts);
  yield* rootSpellings(NAME_ROOT, NAME_ROOT, oneAtATime, parts);
  yield* pairs(pairs(fronts, pairs([senseFormRoot(form("overlay.ability", "ability")) + "x"], vowels)), endings);
  const sakes = [...tables.sakeRoots].map((root) => `${root}th`);
  yield* pairs(pairs(fronts, pairs(sakes, vowels)), plain);
  // A feeling word: met, unmet or motive, the sake word's ending, the urge, and how long it lasts; the last two of each are tried on one sake.
  const [open, close, back] = (["open", "close", "back"] as const).map((job) => form("form.vowelSeries", job)) as [string, string, string];
  const abstract = form("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.abstract);
  const tails = pairs(plain, vowels);
  yield* pairs(pairs(fronts, pairs(pairs(sakes, [open, close]), tails)), [abstract]);
  yield* pairs(pairs(fronts, pairs(pairs(sakes.slice(0, 1), [open, close, back]), tails)), plain);
  // A role pointer: the part it points at, which of those who had it, and its ending (pronouns.md#role-pointers).
  const which = SINGLE_VOWELS.map((job) => form("form.vowelSeries", job));
  yield* pairs(pairs(fronts, pairs([`w${close}`], Object.values(ROLE).map(letter))), pairs(which, endings));
}

/** The jobs of the four single vowels. */
const SINGLE_VOWELS = ["open", "front", "back", "close"] as const;

/** The root of the cast's first name (grammar-docs.md#house-cast), which a compound of names is made with. */
const NAME_ROOT = "azozo";

/** The roots a pool's words have when any root would do: the dictionary's first root and first compound, and the name. A group with a word of one of them is open. */
export const anyRoots = (tables: ClassifyTables): ReadonlySet<string> => new Set([commonRoot(tables), [...tables.compounds.keys()][0]!, NAME_ROOT]);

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

/** Whether a pick names a group; the other kind is a slot of one word. */
export const isGroupPick = (pick: WordPick): pick is GroupPick => "group" in pick;

/** What may stand between the two vowels of a feeling tail (how-you-feel.md#feeling-word). */
const HORIZONS = [ENDING.concrete, ENDING.abstract, ENDING.resume] as const;

/** A group's slot as a slot of the rows, its `feelingTail` as the roots so spelled: a stance vowel, a horizon and an urge. */
function spelledSlot({ feelingTail, ...slot }: GroupSlot): WordSlot {
  if (!feelingTail) return slot as WordSlot;
  const roots = feelingTail.flatMap((stance) => HORIZONS.flatMap((horizon) => memberJobs("form.vowelSeries").map((urge) => tailRoot(stance, horizon, urge))));
  return { ...slot, roots } as WordSlot;
}

/** A word group with its slots as the rows write one. */
export type SpelledGroup = Omit<WordGroup, "pick" | "except"> & { pick: WordSlot; except?: readonly WordSlot[] };

/** The word groups, by id, their slots spelled. */
export const SPELLED_GROUPS: Readonly<Record<string, SpelledGroup>> = Object.fromEntries(
  Object.entries(WORD_GROUPS as Readonly<Record<string, WordGroup>>).map(([id, { pick, except, ...rest }]) => [id, { ...rest, pick: spelledSlot(pick), ...(except && { except: except.map(spelledSlot) }) }]),
);

/** The group a pick names. */
export const groupOf = (pick: GroupPick): SpelledGroup => SPELLED_GROUPS[pick.group]!;

/** The place a group's words take in a pick. */
export function placeOf(pick: GroupPick): Place {
  const { places } = groupOf(pick);
  const place = pick.as ?? (places.length === 1 ? places[0] : undefined);
  invariant(place !== undefined, `a pick of the group ${pick.group} says where its words stand (\`as\`: ${places.join(", ")})`);
  return place;
}

/** The fields a place gives a word's slot. */
export function placeSlot(place: Place): Pick<WordSlot, "roles" | "bl" | "notBl" | "gl" | "notGl"> {
  if (place === "bare") return { roles: [] };
  if (place === "hosted") return { roles: [ROLE.extraNoun], bl: true };
  if (place === "beforeNoun") return { roles: [ROLE.adjective], gl: true };
  if (place === ROLE.extraNoun) return { roles: [place], notBl: true };
  return place === ROLE.adjective ? { roles: [place], notGl: true } : { roles: [place] };
}

/** The slot a limit is, without the words of the sentence it quotes. */
export const limitSlot = ({ said: _, ...slot }: Limit): WordSlot => slot as WordSlot;

/** The slots a word of a pick matches, every one of `all` and none of `none`; a slot with no role has the place's. */
function pickSlots(pick: WordPick): { all: WordSlot[]; none: WordSlot[] } {
  if (!isGroupPick(pick)) return { all: [pick], none: [] };
  const { pick: picked, except = [] } = groupOf(pick);
  const place = placeSlot(placeOf(pick));
  const inPlace = (slot: WordSlot): WordSlot => ({ ...place, ...slot }) as WordSlot;
  return { all: [picked, ...(pick.only ?? []).map(limitSlot)].map(inPlace), none: except.map(inPlace) };
}

/** The roots a pick names by their letters, in its slot or its limits. */
export const pickRoots = (pick: WordPick): string[] => pickSlots(pick).all.flatMap(slotRoots);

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

const readWords = new WeakMap<ClassifyTables, Map<string, LexWord | undefined>>();

/** A word read alone ({@link readAlone}); read once per tables object, since the picks that name a root each spell its words again. */
function readWord(text: string, tables: ClassifyTables): LexWord | undefined {
  const byText = readWords.get(tables) ?? new Map<string, LexWord | undefined>();
  readWords.set(tables, byText);
  if (!byText.has(text)) byText.set(text, readAlone(text, tables));
  return byText.get(text);
}

/** A word read alone, or undefined for text that is no word of the dictionary, or a word no sentence takes: one that breaks a rule on its own, whatever its place (a retired root in its old role, an ending it has no reading for). A hooked join is read as one after a hook when it needs to be. */
function readAlone(text: string, tables: ClassifyTables): LexWord | undefined {
  const morph = tryParseWord(text, tables.wordParser);
  if (!morph) return undefined;
  const word = unlessRejected(() => {
    const read = classify(morph, tables);
    enforceWord(read, tables, read.family.kind === "joinMarker" && read.family.hook !== undefined);
    return read;
  });
  return word && word.reading !== "unknown" ? word : undefined;
}

/** The word fields that hold letters or English for show, which no rule of the parser reads. */
const SHOWN = new Set(["raw", "at", "rootGloss", "potentialCompounds", "senseForm", "gloss", "definition", "mnemonic", "anchor", "payload"]);

/** What tells the kinds of a claim apart: the pool's options, and the roots its frames and fills name, kept by their letters. `beforeX`: a frame writes `-x` right after its gap, so no word that has one of its own fits. */
export type KindOptions = PoolOptions & { claimRoots?: ReadonlySet<string> | undefined; beforeX?: boolean };

/**
 * The kind of a word: all the parser knows of it, with an open root's letters left out. Two open roots of one word keep
 * whether they are the same, and a sake root and a holder's roots their letters, since each is read by its host.
 * Each root it meets is added to `seen`.
 */
export function kindOf(word: LexWord, { roots, tables, claimRoots }: KindOptions, seen?: Set<string>): string {
  const open = new Map<string, string>();
  const rootName = (root: string): string => {
    seen?.add(root);
    const roles = roots.get(root);
    if (claimRoots?.has(root) || jobRoots(tables).has(root) || roles?.has("any") || (word.pos !== undefined && roles?.has(word.pos))) return root;
    if (word.family.kind === "x" && (tables.sakeRoots.has(root) || word.family.xFamily === "holder")) return root;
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

/**
 * The words of the roots a slot names, which the pool may lack, and each left root joined to each right one. A root of
 * `root` or `roots` is the only root of its word (`slotRoot`, slot-match.ts), so it is spelled with an ending and no more; one
 * of `leftRoots` or `rightRoots` in every shape. A slot with a number `body` has the body before each root of
 * `stems` too, as a numeric prefix, which the pool leaves out.
 */
function ownWords(slot: WordSlot, stems: readonly string[], { tables }: PoolOptions): PoolWord[] {
  const parts = partsOf(tables, rolesOf(slot));
  const sides = new Set(slotRoots({ leftRoots: slot.leftRoots, rightRoots: slot.rightRoots } as WordSlot));
  const texts = new Set(slotRoots(slot).flatMap((root) => (sides.has(root) ? [...rootSpellings(root, NAME_ROOT, everyWay, parts)] : pairs(pairs(parts.fronts, [root]), parts.endings))));
  for (const left of (slot.leftRoots ?? []).filter((root) => typeof root === "string"))
    for (const right of (slot.rightRoots ?? []).filter((root) => typeof root === "string"))
      for (const text of [...pairs(pairs(parts.fronts, [`${left}x${right}`]), parts.plain), ...pairs(pairs(parts.facing, [`${left}th${right}`]), parts.plain)]) texts.add(text);
  if (slot.body) for (const root of stems) for (const text of prefixedSpellings(root, parts)) texts.add(text);
  return [...texts].flatMap((text) => readWord(text, tables) ?? []).map((word) => ({ text: word.raw, word }));
}

/**
 * Whether a slot speaks of a word that stands for what an earlier phrase names, and so is tried only where it is named: a
 * hooked join (`zaxar`) by its seam or its hook's vowels, a role pointer (`zwuzer`) by its pointer vowel.
 */
const pointerAsked = (slot: WordSlot, { family }: LexWord): boolean => {
  if (family.kind === "joinMarker" && family.hook) return slot.seam !== undefined || slot.vowels !== undefined;
  return !(family.kind === "x" && family.xFamily === "pointer") || slot.pointerVowel !== undefined;
};

/** Whether a word matches a slot of a claim. */
export const matchesSlot = (slot: WordSlot, word: LexWord, tables: ClassifyTables): boolean => slotMatches(slot as Slot, word, undefined, undefined, tables);

const picked = new WeakMap<ClassifyTables, Map<string, PoolWord[]>>();

/** The words a pick finds in the pool, in pool order; found once per tables object, since every check of a claim asks for them again. */
export function wordsFor(pick: WordPick, options: KindOptions): PoolWord[] {
  const byPick = picked.get(options.tables) ?? new Map<string, PoolWord[]>();
  picked.set(options.tables, byPick);
  const { all, none } = pickSlots(pick);
  const key = JSON.stringify([all, none, options.every ?? false, options.beforeX ?? false]);
  const kept = byPick.get(key);
  if (kept) return kept;
  for (const slot of [...all, ...none]) checkSlot("of a claim", slot as Slot);
  const matches = (slot: WordSlot, word: LexWord): boolean => matchesSlot(slot, word, options.tables);
  // A numeric prefix stands on the roots the pick names, else on a common one; a pick of numbers alone takes none.
  const named = all.flatMap(slotRoots);
  const stems = all.some(({ family }) => family && !family.includes("x")) ? [] : named.length ? named : [commonRoot(options.tables)];
  const words = new Map([...all.flatMap((slot) => ownWords(slot, stems, options)), ...wordPool(options, rolesOf(all[0]!))].map((entry) => [entry.text, entry]));
  const out = [...words.values()].filter(
    ({ word }) => all.every((slot) => matches(slot, word)) && !none.some((slot) => matches(slot, word)) && all.some((slot) => pointerAsked(slot, word)) && !(options.beforeX && word.plural),
  );
  byPick.set(key, out);
  return out;
}

/** What a word's kind is in a claim that holds none of its roots, and those roots, by the roots the rows name. */
const plainKinds = new WeakMap<NamedRoots, WeakMap<LexWord, { kind: string; roots: Set<string> }>>();

/** The kind of a word of the pool ({@link kindOf}), kept for every claim that holds none of its roots, where it is the same. */
function poolKind(word: LexWord, options: KindOptions): string {
  const byWord = plainKinds.get(options.roots) ?? new WeakMap<LexWord, { kind: string; roots: Set<string> }>();
  plainKinds.set(options.roots, byWord);
  let plain = byWord.get(word);
  if (!plain) {
    const roots = new Set<string>();
    byWord.set(word, (plain = { kind: kindOf(word, { ...options, claimRoots: undefined }, roots), roots }));
  }
  const own = options.claimRoots;
  return own && [...plain.roots].some((root) => own.has(root)) ? kindOf(word, options) : plain.kind;
}

/** The words a pick finds in the pool, by kind, in pool order. */
export function kindsFor(pick: WordPick, options: KindOptions): Map<string, PoolWord[]> {
  const out = new Map<string, PoolWord[]>();
  for (const entry of wordsFor(pick, options)) {
    const kind = poolKind(entry.word, options);
    const kept = out.get(kind);
    if (kept) kept.push(entry);
    else out.set(kind, [entry]);
  }
  return out;
}

/** The word a frame holds, read alone, for its kind; undefined for one the word grammar or the lexicon has no reading for. */
export const frameWord = readWord;
