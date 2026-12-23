/**
 * The forms drill's sets (docs/meta/grammar-tables.md#forms-drill): what each set's members are made of, measured from
 * the parse of the corpus words; the members a row holds back from a trade; and the traded inventory, in which each
 * member takes the next member's spelling.
 */
import { invariant } from "../assert.js";
import { citesOf, isKeyedByJob } from "../grammar/expand.js";
import { GRAMMAR_FILES } from "../grammar/index.js";
import { GRAMMAR_SETS } from "../grammar/sets.generated.js";
import type { GrammarFile } from "../grammar/types.js";
import type { OverlayRow } from "../lexicon-search.js";
import { isTreeRoot } from "../parse/default-tables.js";
import { CODE_TABLE } from "./code-table.js";
import { isMemberJob, memberJob, memberText } from "./set-jobs.js";
import { tryParseWord } from "../parse/try-parse.js";
import { defaultFormInventory, jobOfForm, membersByJob, movedFormInventory, spellingRoot, type FormInventory, type SpellingRoot } from "./inventory.js";
import { OPAQUE_SLOTS, wordParts, type PartSlot } from "./parts.js";
import { slotSpelledAs, textWords, type Inventory, type TradeSlot } from "./respell.js";
import { FORM_TABLES } from "./tables.js";
import { type Spelling, asSpelling, spellingMoves } from "./spelling.js";

/** The spellings the corpus words hold, by where they sit: whole words, role letter plus sense form, each slot's values. */
export type PartIndex = {
  /** Each whole word. */
  words: Set<string>;
  /** Each sense form (the word less its role letter and `gl-` / `bl-` `l`) with the role letters it comes after. */
  senses: Map<string, Set<string>>;
  /** Each slot's part values, and those of the slots one map trades together (`slotSpelledAs`, respell.ts) under that map's. */
  slots: Map<TradeSlot, Set<string>>;
};

/** The index of every word of `texts` that parses; a word that does not parse is a fragment, and holds no member. */
export function partIndex(texts: Iterable<string>): PartIndex {
  const index: PartIndex = { words: new Set(), senses: new Map(), slots: new Map() };
  const seen = new Set<string>();
  for (const text of texts) {
    for (const { word: raw } of textWords(text)) {
      if (seen.has(raw)) continue;
      seen.add(raw);
      const word = tryParseWord(raw);
      if (!word) continue;
      index.words.add(word.raw);
      const parts = wordParts(word);
      const prefixLength = parts.findIndex((part) => part.slot !== "pos" && part.slot !== "bound");
      if (prefixLength > 0) {
        const pos = parts.filter((part) => part.slot === "pos").map((part) => part.letters).join("");
        const prefix = parts.slice(0, prefixLength).map((part) => part.letters).join("");
        const sense = word.raw.slice(prefix.length);
        index.senses.set(sense, (index.senses.get(sense) ?? new Set()).add(pos));
      }
      for (const part of parts) {
        if (OPAQUE_SLOTS.has(part.slot)) continue;
        const slot = part.slot as TradeSlot;
        for (const at of new Set([slot, slotSpelledAs(slot)])) index.slots.set(at, (index.slots.get(at) ?? new Set()).add(part.value));
      }
    }
  }
  return index;
}

/**
 * What a set's members are made of, as the corpus parses them: whole words, sense forms (a stem after a role letter),
 * the values of one slot, or nothing a word spells (`none`: construction ids, kinds, English). `covered` are the
 * members found so; `sharedWith` names each other set with a member spelled in the same place.
 */
export type MadeOf = {
  set: string;
  kind: "words" | "senses" | "slot" | "none";
  slot?: TradeSlot;
  members: readonly string[];
  covered: readonly string[];
  sharedWith: readonly string[];
};

/** The slots in the order a tie between them is settled, the order of the word's parts. */
const SLOT_ORDER: readonly PartSlot[] = [
  "pos", "bound", "root", "seam", "series", "hook", "stance", "reach", "part", "pointer", "horizon", "locus", "answer",
  "tag", "marker", "leftEnding", "ending", "plural", "endingMark",
];

/**
 * The role letters the rows place a `parser.*` set's members after, when the set spells each member itself (no
 * `same`) and every row slot that names it gives roles and nothing else of the word (no endings, no root): the
 * default inventory's spelling of those roles, as the drill's words spell them; `parser.TIME_JOINS` after `h` (the
 * `adverb` role), whose `al` is also a hook word. Undefined for any other set: `parser.TIME_HOOKS`
 * names the hooks' members, and a hooked join's hook is no sense.
 */
export function placedAfter(set: string, files: readonly GrammarFile[] = GRAMMAR_FILES): string[] | undefined {
  // default inventory: the drill plans its trades from the tree's spellings
  const inventory = defaultFormInventory();
  if (!set.startsWith("parser.") || !Object.hasOwn(inventory.sets, set)) return undefined;
  if (Object.keys(membersByJob(inventory, set)).some((job) => spellingRoot(inventory, set, job).set !== set)) return undefined;
  const slots = files.flatMap((file) => (file.constructions ?? []).flatMap((row) => row.slots ?? [])).filter((slot) => slot.set === set);
  if (slots.length === 0 || !slots.every((slot) => slot.roles?.length && !slot.endings && !slot.root)) return undefined;
  return [...new Set(slots.flatMap((slot) => slot.roles!.map((role) => memberText("form.roleLetter", role))))];
}

/** The sets whose members the code table says are seam vowels. */
const SEAM_VOWEL_SETS: ReadonlySet<string> = new Set(CODE_TABLE.filter((row) => row.part === "seamVowel").map((row) => row.set));

/**
 * A set's made-of before sharing: the place that holds the most members; on a tie whole words before senses before
 * slots, except that an overlay set puts senses first.
 */
function measureOne(set: string, members: readonly string[], index: PartIndex): Omit<MadeOf, "sharedWith"> {
  // A set the rows place after role letters only is made of senses after them, wherever else its spellings sit.
  const letters = placedAfter(set);
  if (letters) {
    const covered = members.filter((m) => [...(index.senses.get(m) ?? [])].some((pos) => letters.includes(pos)));
    return covered.length === 0 ? { set, kind: "none", members, covered } : { set, kind: "senses", members, covered };
  }
  // The seam vowels stand in slots of their own that one map trades, and a join's series holds the same spellings.
  if (SEAM_VOWEL_SETS.has(set)) {
    const covered = members.filter((m) => index.slots.get("seamVowel")?.has(m));
    return covered.length === 0 ? { set, kind: "none", members, covered } : { set, kind: "slot", slot: "seamVowel", members, covered };
  }
  const places: { kind: MadeOf["kind"]; slot?: TradeSlot; covered: string[] }[] = [
    { kind: "words", covered: members.filter((m) => index.words.has(m)) },
    { kind: "senses", covered: members.filter((m) => index.senses.has(m)) },
    ...SLOT_ORDER.map((slot) => ({
      kind: "slot" as const,
      slot: slot as TradeSlot,
      covered: members.filter((m) => index.slots.get(slot as TradeSlot)?.has(m)),
    })),
  ];
  // An overlay set's inventory rule is the sense rule, so on a tie its senses come first.
  if (set.startsWith("overlay.")) places.unshift(places.splice(1, 1)[0]!);
  let best = places[0]!;
  for (const place of places) if (place.covered.length > best.covered.length) best = place;
  if (best.covered.length === 0) return { set, kind: "none", members, covered: [] };
  return { set, kind: best.kind, ...(best.slot ? { slot: best.slot } : {}), members, covered: best.covered };
}

/** Whether every member of an inventory set is spelled by the set itself (no `same`). */
function spellsOwn(set: string): boolean {
  // default inventory: the drill plans its trades from the tree's spellings
  const inventory = defaultFormInventory();
  return Object.hasOwn(inventory.sets, set) && Object.keys(membersByJob(inventory, set)).every((job) => spellingRoot(inventory, set, job).set === set);
}

/**
 * Whether a slot set holds its letters in a slot another set owns: both spell their members themselves, a row slot
 * names the owner and none names this one, so the letters in that slot are the owner's (`parser.SPAN_VOWELS`, the
 * vowels inside a range hook, which the hook sets' own parts name, against `parser.JOIN_SERIES`), and no word part is this set's.
 * A set a word part is read by (`CODE_TABLE`: `parser.HOOK_EXTRA_NOUN`, whose hooks the closed hook sets spell too) holds
 * its own letters there.
 */
function slotOwnedElsewhere(one: Omit<MadeOf, "sharedWith">, measured: ReadonlyMap<string, Omit<MadeOf, "sharedWith">>, files: readonly GrammarFile[] = GRAMMAR_FILES): boolean {
  if (one.kind !== "slot" || !spellsOwn(one.set) || CODE_TABLE.some((row) => row.set === one.set)) return false;
  const named = new Set<string | undefined>(files.flatMap((file) => (file.constructions ?? []).flatMap((row) => (row.slots ?? []).map((slot) => slot.set))));
  if (named.has(one.set)) return false;
  return [...measured.values()].some((other) => other.set !== one.set && other.kind === "slot" && other.slot === one.slot && named.has(other.set) && spellsOwn(other.set));
}

/** Every set's made-of, measured on `index`; two sets share when a member is spelled in the same place in both. */
export function measureSets(index: PartIndex, sets: Readonly<Record<string, { members: readonly string[] }>> = GRAMMAR_SETS): MadeOf[] {
  const alone = new Map(Object.entries(sets).map(([set, { members }]) => [set, measureOne(set, members, index)]));
  // A set whose members are another set's slot values whole (`parser.RESPECTIVELY_ENDINGS`, the endings) sits in that
  // set's slot, whatever other slot holds the same letters (a feeling word's horizon).
  const measured = [...alone.values()].map((one) => {
    const root = rootSetOf(one.set);
    const host = root && !root.start ? alone.get(root.set) : undefined;
    if (host?.kind !== "slot" || (one.kind === "slot" && one.slot === host.slot)) return one;
    return { set: one.set, kind: "slot" as const, slot: host.slot!, members: one.members, covered: one.members.filter((m) => index.slots.get(host.slot!)?.has(m)) };
  }).map((one) => (slotOwnedElsewhere(one, alone) ? { set: one.set, kind: "none" as const, members: one.members, covered: [] } : one));
  const placeOf = (m: Omit<MadeOf, "sharedWith">): string => `${m.kind}:${m.slot ?? ""}`;
  return measured.map((one) => ({
    ...one,
    sharedWith: one.kind === "none"
      ? []
      : measured
        .filter((other) => other.set !== one.set && placeOf(other) === placeOf(one) && other.covered.some((m) => one.covered.includes(m)))
        .map((other) => other.set),
  }));
}

/**
 * A member held back from its set's trade, since a row gives its spelling a second job, a row spells it as another
 * member and more (a composed ending), a form table cuts it off the start of closed words the trade leaves as
 * written, or it is written with no letter (a written number marker); `row` names the row, or the form tables.
 */
export type HeldBack = { set: string; member: string; row: string; why: string };

/** The set a set row (`eachMember`) stands for one row per member of: its first set-naming slot's. */
function eachMemberSet(row: { slots?: readonly { set?: string }[] }): string | undefined {
  return row.slots?.find((slot) => slot.set)?.set;
}

/**
 * The members held back: on a set row (`eachMember`), each member whose `reads.toByMember` gives it a discourse slot to
 * point at that the set's other members do not (the resume hooks `ar`, `er`, `or`, which also point at the sentence
 * before), named with the row's file and id; each composed ending ({@link composedMembers}); each member a form
 * table cuts off the start of its members ({@link cutStartMembers}); and each member written with no letter
 * ({@link writtenMembers}).
 */
export function heldBackMembers(files: readonly GrammarFile[] = GRAMMAR_FILES): HeldBack[] {
  const out: HeldBack[] = [...cutStartMembers(), ...composedMembers(files), ...writtenMembers(files)];
  for (const file of files) {
    for (const row of file.constructions ?? []) {
      if (!row.eachMember) continue;
      const set = eachMemberSet(row);
      const byMember = row.reads?.toByMember;
      if (!set || !byMember) continue;
      for (const [member, to] of Object.entries(byMember)) {
        if (to === undefined || to === row.reads?.to) continue;
        // A set keyed by job names its member by job (`addToEarlier`); the member held back is its spelling.
        const spelling = isKeyedByJob(set) ? memberText(set, memberJob(set, member)) : member;
        out.push({ set, member: spelling, row: `${file.file}#${row.id}`, why: `reads.toByMember: also points at ${to}` });
      }
    }
  }
  return out;
}

/**
 * The composed endings, held back: in a set that spells its members itself and whose members row slots name as
 * `endings`, each member spelled as another member and more (`parser.WORD_ENDING_CONSTRUCTIONS`: `ln` is **-l** then
 * `n`, `rl` **-r** then `l`). A composed ending carries the jobs of its parts, so it differs from the one-letter members
 * in more than one job, and a cycle through it would spell a one-letter ending as a composed one (**-l** as `ln`), a
 * trade no inventory makes. The one-letter members trade among themselves; each composed one is named with the row
 * that reads it (`reads.classKey` `ending:<member>`), else the first whose slot gives it alone, else the set.
 */
export function composedMembers(files: readonly GrammarFile[] = GRAMMAR_FILES): HeldBack[] {
  // default inventory: the drill plans its trades from the tree's spellings
  const inventory = defaultFormInventory();
  // A slot's ending as the default inventory spells it, the spelling the set's members are compared in.
  const codeOf = (ending: string): string => {
    invariant(isMemberJob("parser.WORD_ENDING_CONSTRUCTIONS", ending), () => `a row slot names ${ending}, no ending of the word ending set`);
    return memberText("parser.WORD_ENDING_CONSTRUCTIONS", ending);
  };
  const rows = files.flatMap((file) => (file.constructions ?? []).map((row) => ({ file: file.file, row })));
  const endings = new Set(rows.flatMap(({ row }) => (row.slots ?? []).flatMap((slot) => (slot.endings ?? []).map(codeOf))));
  const out: HeldBack[] = [];
  for (const set of Object.keys(inventory.sets)) {
    const members = Object.values(membersByJob(inventory, set));
    if (!spellsOwn(set) || !members.some((m) => endings.has(m))) continue;
    for (const member of members) {
      const part = members.find((other) => other !== member && member.startsWith(other));
      if (part === undefined) continue;
      const alone = rows.filter(({ row }) => (row.slots ?? []).some((slot) => slot.endings?.length === 1 && codeOf(slot.endings[0]!) === member));
      const own = alone.find(({ row }) => row.reads?.classKey === `ending:${jobOfForm(inventory, set, member)}`) ?? alone[0];
      const row = own ? `${own.file}#${own.row.id}` : set;
      out.push({ set, member, row, why: `composed: ${member} is ${part} and more, so it carries more than one job` });
    }
  }
  return out;
}

/**
 * The members held back since a form table cuts their spelling off the start of its members (`dropStart`): a trade
 * moves the cut spelling but not the closed words spelled with it, so the cut no longer fits. `parser.LINKER_ENGLISH`
 * cuts `form.roleLetter.joiner` off each `closed.linker` word, and a trade of the role letters (`parser.JOIN_BY_POS`)
 * moves the joiner's letter while every linker still starts with it. Held back in each set whose member has that
 * spelling root whole, named with the tables that cut it.
 */
export function cutStartMembers(inventory: FormInventory = defaultFormInventory()): HeldBack[] { // default inventory: the drill plans its trades from the tree's spellings
  const rootRef = (root: SpellingRoot) => `${root.set}.${root.job}`;
  const cutBy = new Map<string, Set<string>>();
  for (const table of FORM_TABLES) {
    for (const member of table.members) {
      if (!("same" in member) || member.dropStart === undefined) continue;
      const at = member.dropStart.lastIndexOf(".");
      const ref = rootRef(spellingRoot(inventory, member.dropStart.slice(0, at), member.dropStart.slice(at + 1)));
      cutBy.set(ref, (cutBy.get(ref) ?? new Set()).add(table.name));
    }
  }
  const out: HeldBack[] = [];
  for (const set of Object.keys(inventory.sets)) {
    for (const [job, member] of Object.entries(membersByJob(inventory, set))) {
      const root = spellingRoot(inventory, set, job);
      const tables = cutBy.get(rootRef(root));
      if (!tables || root.start !== "" || root.end !== "") continue;
      const names = [...tables].join(", ");
      out.push({ set, member, row: names, why: `dropStart: ${names} cuts ${rootRef(root)} off the start of closed words the trade leaves as written` });
    }
  }
  return out;
}

/** The section and the start of the cite by which a row says a written number names the same word as the spoken one. */
const SAME_WORD_SECTION = "number-markers.md#writing-preferred-shorthand";
const SAME_WORD_QUOTE = "Both writings name the same word, so the choice changes only how the page looks";

/**
 * The written members, held back: every member of a `written` form table (`form.writtenMarker`'s `#-`,
 * `form.writtenExponent`'s `e-`, even where a glyph holds a letter), and each member of another set written with no
 * letter of the inventory, the written number markers of `parser.SPAN_ENDPOINT_KIND` (`+`, `#-`, `_`): symbols of the
 * shorthand as a digit is. A written number names the same word as its spoken one and changes only how the page looks,
 * so an inventory, which spells what is said, holds no written glyph, and a cycle through one would spell a spoken form
 * as a symbol. The spoken members trade among themselves. Named with the row that cites the shorthand's sameness.
 */
export function writtenMembers(files: readonly GrammarFile[] = GRAMMAR_FILES, inventory: FormInventory = defaultFormInventory()): HeldBack[] { // default inventory: the drill plans its trades from the tree's spellings
  const letters = Object.values(membersByJob(inventory, "form.letter"));
  const writtenSets = new Set<string>(FORM_TABLES.filter((table) => table.written).map((table) => table.name));
  const lettered = (member: string) => letters.some((letter) => member.includes(letter));
  const rows = files.flatMap((file) => (file.constructions ?? []).map((row) => ({ file: file.file, row })));
  const own = rows.find(({ row }) => citesOf(row.cite).some((cite) => cite.anchor === SAME_WORD_SECTION && cite.quote?.startsWith(SAME_WORD_QUOTE)));
  const out: HeldBack[] = [];
  for (const set of Object.keys(inventory.sets)) {
    for (const member of Object.values(membersByJob(inventory, set))) {
      if (!writtenSets.has(set) && lettered(member)) continue;
      invariant(own, `forms drill: no row cites ${SAME_WORD_SECTION} for the written member ${member} of ${set}`);
      out.push({ set, member, row: `${own.file}#${own.row.id}`, why: "written: a symbol of the shorthand, which an inventory of spoken spellings holds none of" });
    }
  }
  return out;
}

/** `overlay.joinRelation` → `join_relation`, the overlay file's `kind`. */
export function overlayKindOf(set: string): string {
  return set.slice("overlay.".length).replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
}

/** The members a set trades: those its made-of covers, less those held back, in the set's order. */
export function tradedMembers(madeOf: MadeOf, held: readonly HeldBack[]): string[] {
  const out = new Set(held.filter((h) => h.set === madeOf.set).map((h) => h.member));
  return madeOf.covered.filter((m) => !out.has(m));
}

/** Each traded member to the next one's spelling, the last to the first's; empty below two members. */
export function cycleOf(members: readonly string[]): Map<string, string> {
  if (members.length < 2) return new Map();
  return new Map(members.map((m, i) => [m, members[(i + 1) % members.length]!]));
}

/**
 * The one set every member of `set` takes its spelling from whole, through `same` (`spellingRoot`), with the same part
 * cut off its start and none off its end; undefined when the members' roots differ so.
 */
function rootSetOf(set: string): { set: string; start: string } | undefined {
  // default inventory: the drill plans its trades from the tree's spellings
  const inventory = defaultFormInventory();
  if (!Object.hasOwn(inventory.sets, set)) return undefined;
  const roots = Object.keys(membersByJob(inventory, set)).map((job) => spellingRoot(inventory, set, job));
  const first = roots[0];
  if (!first || first.set === set || first.end) return undefined;
  return roots.every((root) => root.set === first.set && root.start === first.start && !root.end) ? { set: first.set, start: first.start } : undefined;
}

/**
 * The role letters a sense set's member is spelled after, by sense form: an overlay set's, or a set's whose members
 * are an overlay set's, from the rows of its kind in `overlays` (less `cite`); a set's whose members are another set's
 * words less a leading role letter (`parser.LINKER_ENGLISH`), that letter; a set the rows place after role letters
 * (`placedAfter`), those letters; any other's from the role letters the corpus puts before the sense.
 */
export function senseRoles(set: string, index: PartIndex, overlays: readonly OverlayRow[]): (sense: string) => string[] {
  const letters = placedAfter(set);
  if (letters) return () => letters;
  const root = set.startsWith("overlay.") ? { set, start: "" } : rootSetOf(set);
  if (root && !root.set.startsWith("overlay.") && root.start) return () => [root.start];
  if (!root?.set.startsWith("overlay.") || root.start) return (sense) => [...(index.senses.get(sense) ?? [])];
  const kind = overlayKindOf(root.set);
  return (sense) => [...new Set(overlays.filter((row) => row.kind === kind && row.pos !== "cite" && row.senseForm === sense).map((row) => row.pos))];
}

/**
 * The inventory that moves a set's members, each key of `moves` to its value, in the place `madeOf` names. A sense
 * set's keys are each role letter `rolesOf` gives the old sense form, plus that form. Undefined when nothing moves, or
 * for a set no word spells.
 */
export function movedInventory(
  name: string,
  madeOf: Pick<MadeOf, "kind" | "slot">,
  moves: ReadonlyMap<string, string>,
  rolesOf: (sense: string) => Iterable<string>,
): Inventory | undefined {
  if (moves.size === 0 || madeOf.kind === "none") return undefined;
  const base = { name, words: new Map<string, string>(), senses: new Map<string, string>(), slots: {}, isRoot: isTreeRoot };
  if (madeOf.kind === "words") return { ...base, words: new Map(moves) };
  if (madeOf.kind === "slot") return { ...base, slots: { [madeOf.slot!]: new Map(moves) } };
  const senses = new Map<string, string>();
  for (const [sense, next] of moves) for (const pos of rolesOf(sense)) senses.set(pos + sense, next);
  return { ...base, senses };
}

/** The sets some member of which is made of parts (`parts`, src/grammar/types.ts), with those members' jobs. */
const PART_SETS: ReadonlyMap<string, readonly string[]> = new Map(
  FORM_TABLES.map((table) => [table.name, table.members.flatMap((member) => ("parts" in member ? [member.job] : []))] as const).filter(([, jobs]) => jobs.length > 0),
);

/**
 * What the members made of parts move by between two inventories, by set: each one's old spelling to its new, where a
 * trade of a part moved it (`ln`, **-l** then **-n**, is `mr` once **-l** is `m` and **-n** is `r`).
 */
export function partMoves(before: FormInventory, after: FormInventory): Map<string, Map<Spelling, Spelling>> {
  const out = new Map<string, Map<Spelling, Spelling>>();
  for (const [set, jobs] of PART_SETS) {
    if (!Object.hasOwn(before.sets, set)) continue;
    const [was, now] = [membersByJob(before, set), membersByJob(after, set)];
    const moves = jobs.flatMap((job): [Spelling, Spelling][] => (was[job] === now[job] ? [] : [[was[job]!, now[job]!]]));
    if (moves.length > 0) out.set(set, new Map(moves));
  }
  return out;
}

/**
 * A respeller inventory with the moves of members made of parts (`partMoves`) added, each set's in the place the corpus
 * spells it (`measureSets`), so a text's words follow their parts as the traded tables spell them. Throws when a word
 * or a part would move to two spellings.
 */
export function withPartMoves(base: Inventory, moves: ReadonlyMap<string, ReadonlyMap<string, string>>, index: PartIndex, overlays: readonly OverlayRow[]): Inventory {
  if (moves.size === 0) return base;
  const [words, senses] = [new Map(base.words), new Map(base.senses)];
  const slots: Partial<Record<TradeSlot, Map<string, string>>> = Object.fromEntries(Object.entries(base.slots).map(([slot, map]) => [slot, new Map(map)]));
  const add = (into: Map<string, string>, entries: ReadonlyMap<string, string>, set: string): void => {
    for (const [from, to] of entries) {
      const had = into.get(from);
      invariant(had === undefined || had === to, () => `${base.name}: ${set} follows its parts from ${from} to ${to}, which another set moves to ${had}`);
      into.set(from, to);
    }
  };
  const measured = measureSets(index, Object.fromEntries([...PART_SETS.keys()].map((set) => [set, { members: Object.values(membersByJob(defaultFormInventory(), set)) }]))); // default inventory: the corpus is the tree's
  for (const madeOf of measured) {
    const its = moves.get(madeOf.set);
    const one = its && movedInventory(base.name, madeOf, its, senseRoles(madeOf.set, index, overlays));
    if (!one) continue;
    add(words, one.words, madeOf.set);
    add(senses, one.senses, madeOf.set);
    for (const [slot, map] of Object.entries(one.slots) as [TradeSlot, ReadonlyMap<string, string>][]) add((slots[slot] ??= new Map()), map, madeOf.set);
  }
  return { ...base, words, senses, slots };
}

/**
 * The traded inventory of a set: its traded members cycled (`cycleOf`) in the place its made-of measured, a sense
 * set's keyed by `senseRoles`, and every member made of a traded part with them (`withPartMoves`). Undefined below two
 * traded members, or for a set no word spells.
 */
export function tradedInventory(
  madeOf: MadeOf,
  held: readonly HeldBack[],
  index: PartIndex,
  overlays: readonly OverlayRow[],
): Inventory | undefined {
  const cycle = cycleOf(tradedMembers(madeOf, held));
  const moved = movedInventory(`${madeOf.set} traded`, madeOf, cycle, senseRoles(madeOf.set, index, overlays));
  if (!moved) return undefined;
  const closedMoves = closedWordMoves(madeOf.set, cycle);
  const closed = [...closedMoves.values()].flatMap((moves) => [...moves]);
  // default inventory: the drill plans its trades from the tree's spellings
  const tree = defaultFormInventory();
  const followed = Object.hasOwn(tree.sets, madeOf.set) ? partMoves(tree, movedFormInventory(tree, madeOf.set, spellingMoves(cycle), moved.name, closedMoves)) : new Map();
  return withPartMoves(closed.length > 0 ? { ...moved, words: new Map([...moved.words, ...closed]) } : moved, followed, index, overlays);
}

/** The role letters, the set every role-letter set names its members from. */
const ROLE_LETTERS = "form.roleLetter";

/**
 * The closed words a trade of role letters moves, by set: a word's first letter is its role letter, closed words
 * included (clause.md#role-letters: the linkers on `x`, the act, stance and polar words on `y`), so each closed word
 * that starts with a traded letter takes that letter's new spelling, the rest kept. The trade stays a bijection on
 * first letters, so no spelling is new, and a table that cuts the letter off such a word (`parser.LINKER_ENGLISH`)
 * still finds it there. Empty for a trade of anything but role letters.
 */
export function closedWordMoves(set: string, cycle: ReadonlyMap<string, string>, inventory: FormInventory = defaultFormInventory()): Map<string, Map<Spelling, Spelling>> { // default inventory: the drill plans its trades from the tree's spellings
  const out = new Map<string, Map<Spelling, Spelling>>();
  if (cycle.size === 0 || set === ROLE_LETTERS || !Object.hasOwn(inventory.sets, set)) return out;
  const roots = Object.keys(membersByJob(inventory, set)).map((job) => spellingRoot(inventory, set, job));
  if (!roots.every((root) => root.set === ROLE_LETTERS && !root.start && !root.end)) return out;
  // Longest first, so a word on `th` is not read as one on `h`.
  const letters = Object.values(membersByJob(inventory, ROLE_LETTERS)).sort((a, b) => b.length - a.length);
  for (const [closed, words] of Object.entries(inventory.sets)) {
    if (!closed.startsWith("closed.")) continue;
    for (const word of Object.values(words)) {
      const letter = letters.find((l) => word.startsWith(l));
      const to = letter === undefined ? undefined : cycle.get(letter);
      if (to === undefined) continue;
      if (!out.has(closed)) out.set(closed, new Map());
      out.get(closed)!.set(word, asSpelling(to + word.slice(letter!.length)));
    }
  }
  return out;
}

/** The overlay rows with an overlay set's traded senses moved: each row of its kind takes its sense form's next one. */
export function tradedOverlays(set: string, cycle: ReadonlyMap<string, string>, overlays: readonly OverlayRow[]): OverlayRow[] {
  const kind = overlayKindOf(set);
  return overlays.map((row) => {
    const next = row.kind === kind ? cycle.get(row.senseForm) : undefined;
    return next === undefined ? row : { ...row, senseForm: asSpelling(next) };
  });
}
