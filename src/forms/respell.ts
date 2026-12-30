/**
 * The respeller: writes a text as a second inventory spells it, word by word, by parsing each word under the first
 * inventory and spelling its located parts (parts.ts) under the second.
 */
import { memberSpelling, memberText } from "./set-jobs.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import { parseHookCompoundCite } from "./hook-compounds.js";
import { hookSpellingParts } from "./hook-members.js";
import { writtenHookForm } from "../parse/written-forms.js";
import { lowerNative, spanFrontAt, writingSpanEnd } from "./span-scan.js";
import { segmentUtterance } from "./tokenize.js";
import { tryParseWord } from "../parse/try-parse.js";
import type { Ending, MorphWord } from "../parse/types.js";
import { DEFAULT_WORD_PARSER, parseWord, type WordParser } from "./word.js";
import { OPAQUE_SLOTS, wordParts, type PartSlot, type WordPart } from "./parts.js";
import type { Pos } from "../parse/types.js";
import { builtText, locatedParts, type BuiltWord } from "./built.js";
import { defaultFormInventory, type FormInventory } from "./inventory.js";
import { asSpelling } from "./spelling.js";
import { endsOn, PLAIN_ENDINGS, SENSE_FORM_ENDINGS } from "./word-endings.js";

/** A slot an inventory can trade: every slot but the opaque ones, which keep their letters. */
export type TradeSlot = Exclude<PartSlot, "digits" | "span" | "foreign"> | "seamVowel";

/**
 * An inventory: how it spells each member. `words` is the whole-word rule, checked first: a whole word (`uwen`, `yal`)
 * to the spelling this inventory gives it. `senses` is the sense rule, checked next: a word's role letter and sense
 * form, less a `gl-` / `bl-` word's `l` (`habal`), to the sense form this inventory gives it (`abam`), the role letter
 * kept; a same-role word has no role letter, so its key is its sense form alone. `slots` is the per-slot rule, checked last: for one slot, a part's value (`ua` in the `series` slot) to the
 * value this inventory gives it. A spelling the maps leave out stays as it is, so empty maps are the default inventory.
 * `hosts`, when given, is what a holder compound's host reads in place of `senses` (`spellHolder`): a `/th/` word's role
 * letter and sense form to the sense form this inventory gives the member, its ending with it (`seamHosts`, classify.ts).
 */
export type Inventory = {
  readonly name: string;
  readonly words: ReadonlyMap<string, string>;
  readonly senses: ReadonlyMap<string, string>;
  readonly hosts?: ReadonlyMap<string, string>;
  readonly slots: Readonly<Partial<Record<TradeSlot, ReadonlyMap<string, string>>>>;
  /**
   * Each dictionary compound's stem whose join moves, to its new spelling (`stemMoves`, moved-stems.ts). The word grammar reads
   * such a stem as one root, and its join is its left root's own ending (compounds.md#dictionary-compounds), so the
   * dictionary alone says where the ending sits. A code inventory gives none: the traded tables list each stem as moved.
   */
  readonly stems?: ReadonlyMap<string, string>;
  /**
   * The tree's dictionary roots, which a hook compound's left root is and its whole stem is not
   * (hook-compounds.md#hook-compounds, `readHookCompound`), so that a root-shaped stem that only has a hook
   * compound's shape (`theyomalel`, *CLUES-star*) is not split as one. Without it the split is by shape alone, for a
   * caller with no lexicon (the code inventories, whose words a trade does not respell).
   */
  readonly isRoot?: (root: string) => boolean;
  /**
   * The parser of the text to respell (`from`), whose inventory spells it and so the keys of the maps above, and the
   * parser of what it is respelled to (`to`): a forms map read on the tree it was made for moves words the tree no longer
   * spells (`mapInventory`, map.ts). Both are the tree's when not given.
   */
  readonly parsers?: { readonly from: WordParser; readonly to: WordParser };
};

/** The parser of the text an inventory respells (`Inventory.parsers`). */
export function sourceParser(to: Inventory): WordParser {
  return to.parsers?.from ?? DEFAULT_WORD_PARSER;
}

/** The default inventory: every spelling is its own. */
export const DEFAULT_INVENTORY: Inventory = Object.freeze({ name: "default", words: new Map(), senses: new Map(), slots: Object.freeze({}) });

/** Whether `inventory` gives every spelling itself, as the default inventory does. */
export function isDefaultInventory(inventory: Inventory): boolean {
  const same = (map: ReadonlyMap<string, string>) => [...map].every(([from, to]) => from === to);
  return same(inventory.words) && same(inventory.senses) && same(inventory.hosts ?? new Map()) && same(inventory.stems ?? new Map()) && Object.values(inventory.slots).every((map) => same(map));
}

/** A text is read by the parser its new spelling names (`Inventory.parsers`), the default inventory's when none, so `from` must be the default inventory. */
function requireDefault(from: Inventory): void {
  if (!isDefaultInventory(from)) {
    throw new Error(`respell: the parser reads only the default inventory, not "${from.name}"`);
  }
}

/**
 * Every slot, with the slot whose map trades its values (`by`), its own or another's, or why no trade moves it (`kept`).
 * The record names each slot, so a new one fails the type check until its line says which it is; the respeller's tests
 * hold each line to the set the shape rows read the slot's field from (src/grammar/shape-rows.ts).
 */
export const SLOT_TRADES: Readonly<Record<TradeSlot, { readonly by: TradeSlot } | { readonly kept: string }>> = {
  pos: { by: "pos" },
  part: { by: "pos" },
  series: { by: "series" },
  hook: { by: "hook" },
  ending: { by: "ending" },
  horizon: { by: "ending" },
  leftEnding: { by: "ending" },
  seamVowel: { by: "seamVowel" },
  stance: { by: "seamVowel" },
  reach: { by: "seamVowel" },
  pointer: { by: "seamVowel" },
  locus: { by: "seamVowel" },
  answer: { by: "seamVowel" },
  tag: { by: "seamVowel" },
  seam: { by: "seam" },
  marker: { by: "marker" },
  root: { kept: "the alphabet spells the roots, and no inventory moves a letter (`form.letter`); a dictionary compound's stem, read as one root, moves whole by its join (`Inventory.stems`)" },
  bound: { kept: "the hosted `l` is a mark of `form.wordMark`, which the drill trades no member of" },
  plural: { kept: "the plural `x` is the one member of `form.pluralMark`, so there is none to trade it with" },
  endingMark: { kept: "a written mark is a symbol of the shorthand, which an inventory of spoken spellings holds none of" },
};

/**
 * The slot whose map trades a slot's values: a feeling word's horizon is a word ending turned mid-word, which the word
 * grammar spells from the endings (the row `ValueCompound.1`, src/grammar/shape-rows.ts; how-you-feel.md#feeling-word),
 * and a hook compound's left ending is its left word's cited ending (hook-compounds.md#hook-compounds), so the ending
 * map trades each; and a part consonant is a role letter (the rows `RoleCompound.1`, `sayWord.1`;
 * roles.md#role-compounds), so the role letter map trades it. A stance, a reach, a pointer, a locus, an answer and a tag
 * are each a member of the vowel series (`form.vowelSeries`), so the one map `seamVowel` trades them all. A slot no
 * trade moves (`SLOT_TRADES`) is its own.
 */
export function slotSpelledAs(slot: TradeSlot): TradeSlot {
  const trade = SLOT_TRADES[slot];
  return "by" in trade ? trade.by : slot;
}

/**
 * A word's parts as the respeller spells them: its located parts (`wordParts`), but a root right before the word's
 * ending that, with that ending, splits as a hook compound's citation (`parseHookCompoundCite`, hook-compounds.ts: a
 * five-letter root, its cited **-l** / **-m**, an extra-noun hook) laid out as that hook compound's root, cited ending
 * and hook (hook-compounds.md#hook-compounds). The word grammar reads a hook compound whose hook ends the word on a
 * root-shaped stem as that stem on the hook's last letter (`vowurolul` is the root `owurolu` on **-l**, `guoxowurolul`
 * a hook prefix on it), so laid out as written a trade would spell the hook's last letter by the ending map and the cited
 * ending not at all; laid out by its parts, the cited ending goes by the ending map and the hook by the hook map
 * (`owuro` + `l` + `ul`). The split is by shape, as the lexicon's reading is (`hookCompoundFromMorph`); under the
 * default inventory the word spells back as written either way. With `isRoot` (the inventory's, `Inventory.isRoot`) the
 * split also takes the lexicon's check: its left root is a dictionary root and the whole stem is not. `parser` is the one
 * that read the word (`wordParts`).
 */
export function respellerParts(word: MorphWord, isRoot?: (root: string) => boolean, parser: WordParser = DEFAULT_WORD_PARSER): WordPart[] {
  const parts = wordParts(word, parser);
  const at = parts.findIndex((part, i) => part.slot === "root" && parts[i + 1]?.slot === "ending");
  if (at < 0) return parts;
  const cite = parts[at]!.letters + parts[at + 1]!.letters;
  const hooked = parseHookCompoundCite(cite, parser.inventory);
  if (!hooked) return parts;
  if (isRoot && (!isRoot(hooked.leftRoot) || isRoot(parts[at]!.letters))) return parts;
  const left = memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", hooked.leftEnding, parser.inventory);
  const hook = cite.slice(hooked.leftRoot.length + left.length);
  const split: WordPart[] = [
    { slot: "root", letters: hooked.leftRoot, value: hooked.leftRoot },
    { slot: "leftEnding", letters: left, value: left },
    { slot: "hook", letters: hook, value: hook },
  ];
  return [...parts.slice(0, at), ...split, ...parts.slice(at + 2)];
}

/** A member's letters, alone, as the map of `slot` in `to` spells them: a whole hook in the slot `hook`. */
export function spellSlot(slot: TradeSlot, letters: string, to: Inventory): string {
  return spellPart({ slot: slot as PartSlot, letters, value: letters }, to, { seamHook: false, joinHook: false });
}

/** A part's letters under `to`: its value traded by the slot's map (`slotSpelledAs`), a hook's by `spellHook`. */
function spellPart(part: WordPart, to: Inventory, { seamHook, joinHook }: { seamHook: boolean; joinHook: boolean }): string {
  if (OPAQUE_SLOTS.has(part.slot)) return part.letters;
  if (part.slot === "root") return to.stems?.get(part.value) ?? part.letters;
  if (part.slot === "hook") return spellHook(part.value, to, seamHook ? (joinHook ? "join" : "prefix") : "whole");
  const next = to.slots[slotSpelledAs(part.slot as TradeSlot)]?.get(part.value);
  return next === undefined || next === part.value ? part.letters : next;
}

/**
 * The hook the respelled text spells `hook` as `to` spells it, where it stands in a word. A hooked join's (`join`) is a hook word,
 * so the whole-word rule trades it (`al` → `am` makes `zaxual` `zamxual`), and it and a hook compound's (`whole`) take the
 * hook map. A hook is its column's vowels and its ending (hooks.md#extra-noun), so one no map trades whole is spelled by
 * the maps of those parts (`vowurolul` → `vowuronun` when **-l** is written **-n**). A hook prefix's (`prefix`) is always
 * spelled so, since the word grammar reads its vowels and its zone (`gemxohahal` *near the house*, whose `m` is the
 * hook's **-m**, hook-compounds.md#hook-prefixes) and no hook. Before the seam a hook is written without the ending the
 * seam stands for (`writtenHookForm`).
 */
function spellHook(hook: string, to: Inventory, place: "join" | "prefix" | "whole"): string {
  const whole = place === "prefix" ? undefined : ((place === "join" ? to.words.get(hook) : undefined) ?? to.slots.hook?.get(hook));
  const { inventory } = sourceParser(to);
  const endingAs = (job: Ending): string => {
    const ending = memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", job, inventory);
    return to.slots.ending?.get(ending) ?? ending;
  };
  let spelled = whole;
  if (spelled === undefined) {
    const parts = hookSpellingParts(asSpelling(hook), inventory);
    const vowels = memberSpelling("form.vowelSeries", parts.vowels, inventory);
    spelled = (to.slots.seamVowel?.get(vowels) ?? vowels) + endingAs(parts.ending);
  }
  return place === "whole" ? spelled : writtenHookForm(spelled, endingAs(ENDING.concrete));
}

/**
 * The word spelled under `to` from its parts: the whole-word rule first, then the sense rule (the role letter and the
 * word less its role letter and `gl-` / `bl-` `l`), else each part by the per-slot rule, and a hooked join's hook by
 * the whole-word rule. An act, stance or polar word (`yel`) and a bare restrictor that `parser.TIME_JOINS` spells
 * (`hual`) are a series and an ending on their role letter (series-parts.ts), so a trade of either part respells them as
 * any join word (the drill's traded tables spell those sets so too).
 */
export function spellParts(parts: readonly WordPart[], to: Inventory): string {
  return spelledPieces(parts, to).join("");
}

/** {@link spellParts} in two pieces: the word's front (its role letter and `l`) and the rest; a word spelled whole is all rest. */
function spelledPieces(parts: readonly WordPart[], to: Inventory): [front: string, rest: string] {
  const raw = lettersOf(parts);
  const whole = to.words.get(raw);
  if (whole !== undefined) return ["", whole];
  const joinHook = parts.some((part, i) => part.slot === "hook" && parts[i + 1]?.slot === "seam") && parts.some((part) => part.slot === "series");
  const found = parts.findIndex((part) => !PREFIX_SLOTS.has(part.slot));
  const at = found < 0 ? parts.length : found;
  const front = parts.slice(0, at).map((part) => spellPart(part, to, { seamHook: false, joinHook })).join("");
  if (at < parts.length) {
    // A same-role word has no role letter (`abam`), so its key is its sense form alone.
    const sense = to.senses.get(roleLetters(parts) + lettersOf(parts.slice(at)));
    if (sense !== undefined) return [front, sense];
  }
  // A hooked join's join after the seam is spelled as the join word on its role letter is (`hamxual` as `hual`).
  const join = joinHook ? hookedJoinJoin(parts, to) : undefined;
  const rest = parts.slice(at).map((part, i) => {
    if (join && part.slot === "series") return join;
    if (join && part.slot === "ending") return "";
    return spellPart(part, to, { seamHook: parts[at + i + 1]?.slot === "seam", joinHook });
  });
  return [front, rest.join("")];
}

/** The letters of `parts` as written, one after another. */
function lettersOf(parts: readonly WordPart[]): string {
  return parts.map((part) => part.letters).join("");
}

/** A word's role letter as written, or nothing. */
function roleLetters(parts: readonly WordPart[]): string {
  return lettersOf(parts.filter((part) => part.slot === "pos"));
}

/**
 * A built word (built.ts) as `to` spells it: the one step that writes a sequence of codes as text. It takes the rules
 * a parsed word takes ({@link respellWordAlone}) from the parts it is given: `spellParts`, but for a holder's or a
 * lateral's anchor (`anchorAt`), which is spelled as its noun is, and a holder's host, which is spelled as the
 * sense form it is (`Inventory.hosts`). A `written` word is text, which it reads by parse.
 */
export function spellSequence(word: BuiltWord, to: Inventory): string {
  if (word[0]?.slot === "written") return respellWordAlone(builtText(word), DEFAULT_INVENTORY, to);
  const parts = locatedParts(word);
  const at = anchorAt(parts);
  if (at === undefined) return spellParts(parts, to);
  const [host, anchor] = [parts.slice(0, at), parts.slice(at)];
  const noun: WordPart = { slot: "pos", letters: memberText("form.roleLetter", ROLE.subject), value: memberText("form.roleLetter", ROLE.subject) };
  const [, spelled] = spelledPieces([noun, ...anchor], to);
  if (host.at(-1)!.slot === "seam") return spellParts(host, to) + spelled;
  const sense = lettersOf(host.slice(1));
  return spellPart(host[0]!, to, { seamHook: false, joinHook: false }) + ((to.hosts ?? to.senses).get(host[0]!.letters + sense) ?? sense) + spelled;
}

/**
 * Where a holder's or a lateral's anchor starts in a word's parts: after a host's own ending when letters other than
 * the plural follow it (holder.md#naming-a-holder), or after a `th` seam that no stance or reach follows
 * (viewpoint.md#a-side-of-a-facing-person). Undefined for any other word.
 */
function anchorAt(parts: readonly WordPart[]): number | undefined {
  const at = parts.findIndex((part, i) => {
    const next = parts[i + 1]?.slot;
    if (next === undefined) return false;
    return part.slot === "ending" ? next !== "plural" : part.slot === "seam" && part.letters === "th" && next !== "stance" && next !== "reach";
  });
  return at < 0 ? undefined : at + 1;
}

/** A built word's parts, a `written` one's read by parse; undefined for a written word that is none. */
export function sequenceOf(word: BuiltWord): BuiltWord | undefined {
  if (word[0]?.slot !== "written") return word;
  const parsed = tryParseWord(builtText(word));
  return parsed && respellerParts(parsed).map((part) => ({ slot: part.slot, text: part.value }));
}

/** A hooked join's series and ending as the sense rule spells the join word on its role letter, or undefined. */
function hookedJoinJoin(parts: readonly WordPart[], to: Inventory): string | undefined {
  if (to.senses.size === 0) return undefined;
  const pos = parts.filter((part) => part.slot === "pos").map((part) => part.letters).join("");
  const at = parts.findIndex((part) => part.slot === "series");
  if (at < 0 || parts[at + 1]?.slot !== "ending") return undefined;
  return to.senses.get(pos + parts[at]!.letters + parts[at + 1]!.letters);
}

/**
 * One word as `to` spells it, read by its parser (`Inventory.parsers`). Throws the parser's `WordParseError` for a
 * word that does not parse, and `UnspelledWord` for one whose parts cannot be placed.
 */
export function respellWord(raw: string, from: Inventory, to: Inventory): string {
  requireDefault(from);
  const word = parseWord(raw, sourceParser(to));
  return spellParts(respellerParts(word, to.isRoot, sourceParser(to)), to);
}

/**
 * One word as `to` spells it, read by its parser (`Inventory.parsers`), by every rule a text's word takes that
 * reads the word alone ({@link respelledWords}): a holder compound's traded host with its anchor (`spellHolder`), else
 * its parts (`spellParts`), else a holder's or a lateral's traded anchor (`spellAnchor`). A resume, which reads the words before
 * it, keeps its parts' spelling. Throws as {@link respellWord} does.
 */
export function respellWordAlone(raw: string, from: Inventory, to: Inventory): string {
  requireDefault(from);
  return spellAlone(parseWord(raw, sourceParser(to)), to);
}

/** A parsed word as `to` spells it by the rules that read it alone, as {@link respellWordAlone} gives them. */
function spellAlone(parsed: MorphWord, to: Inventory): string {
  const parts = respellerParts(parsed, to.isRoot, sourceParser(to));
  const { prefix } = splitWord(parts);
  // A holder's host first: its anchor, the word's end, is spelled with it, where the parts would move the end alone.
  let next = spellHolder(parsed, prefix, to) ?? spellParts(parts, to);
  if (next === parsed.raw) next = spellAnchor(parsed, parts, prefix, to) ?? next;
  return next;
}

/**
 * One word of a text and where it sits: `text.slice(start, start + word.length)`, lowered as the parser reads it;
 * `inSpan` for a word inside a cite or aside span, which may quote a fragment that is no word (`d[odoze]`).
 */
export type TextWord = { word: string; start: number; inSpan?: true };

/**
 * The words inside a cite or aside span: its text's words, each less the editorial close marks after it (`#`, `|`,
 * span-nesting.md#close-forms-complete-editorial-close-all) and an aside the close mark ends unclosed (`th(hugowul |`),
 * whose front goes to `fronts`, as each nested span's does.
 */
function spanWords(text: string, fronts: TextWord[] | undefined, inventory: FormInventory): TextWord[] {
  return textWords(text, fronts, inventory).flatMap(({ word, start }) => {
    const front = spanFrontAt(word, 0, inventory);
    const open = (front === undefined ? 0 : front.length) + (/^[@~]*\(/.exec(word.slice(front?.length ?? 0))?.[0].length ?? 0);
    const unclosed = open > 0 && word[open - 1] === "(";
    if (unclosed && front !== undefined) fronts?.push({ word: front, start, inSpan: true });
    const bare = word.slice(unclosed ? open : 0).replace(/[#|]+$/, "");
    return bare ? [{ word: bare, start: start + (unclosed ? open : 0), inSpan: true as const }] : [];
  });
}

/**
 * The words of a text as the parser splits it (`segmentUtterance`, tokenize.ts), each with its offset: an opaque span
 * (`<…>`) is one word, a cite or aside span's words (`d[ zalazun … ]`, spans.md#writing, spans.md#asides-th) are
 * words of the text, and island braces, tone marks and a trailing end mark are not part of any word. A cite or aside
 * span's front (its role letter, or `gl` / `bl`: the `d` of `d[…]`, spans.md#pos) is no word: each goes to `fronts`. The text
 * is spelled in `inventory`, the tree's when none is given.
 */
// default inventory: a text with no inventory named is the tree's
export function textWords(text: string, fronts?: TextWord[], inventory: FormInventory = defaultFormInventory()): TextWord[] {
  const lowered = lowerNative(text);
  const words: TextWord[] = [];
  for (const segment of segmentUtterance(text, inventory)) {
    if (segment.kind !== "word") continue;
    const { text: word, start } = segment;
    const spanEnd = writingSpanEnd(lowered, start, inventory);
    if (spanEnd === undefined) {
      words.push({ word, start });
      continue;
    }
    // A cite or aside span (`d[…]`, `th(…)`) holds Ageben words, the parser's own; an opaque payload (`<…>`) is one word.
    const open = start + word.search(/[[(<]/);
    if (lowered[open] === "<") words.push({ word, start });
    else {
      const front = spanFrontAt(lowered, start, inventory);
      if (front !== undefined) fronts?.push({ word: front, start });
      const inner: TextWord[] = [];
      for (const inWord of spanWords(lowered.slice(open + 1, spanEnd - 1), inner, inventory)) words.push({ ...inWord, start: open + 1 + inWord.start });
      for (const inWord of inner) fronts?.push({ ...inWord, start: open + 1 + inWord.start, inSpan: true });
    }
  }
  return words;
}

/** The slots that open a word (its role letter, a `gl-` / `bl-` `l`) and those that close it (ending, plural). */
const PREFIX_SLOTS: ReadonlySet<PartSlot> = new Set<PartSlot>(["pos", "bound"]);
const TAIL_SLOTS: ReadonlySet<PartSlot> = new Set<PartSlot>(["ending", "plural"]);

/** A word's prefix, stem and tail letters: the role letter (and `l`), what lies between, and the ending with what follows it. */
function splitWord(parts: readonly WordPart[]): { prefix: string; stem: string; tail: string; ending: string | undefined } {
  const join = (list: readonly WordPart[]) => list.map((part) => part.letters).join("");
  let open = 0;
  while (open < parts.length && PREFIX_SLOTS.has(parts[open]!.slot)) open += 1;
  let close = parts.length;
  while (close > open && TAIL_SLOTS.has(parts[close - 1]!.slot)) close -= 1;
  const ending = parts.slice(close).find((part) => part.slot === "ending")?.value;
  return { prefix: join(parts.slice(0, open)), stem: join(parts.slice(open, close)), tail: join(parts.slice(close)), ending };
}

/** The stem of a spelled word as `parser` reads it (the tree's when none is given), or undefined when the spelling is no word. */
export function stemOf(raw: string, parser: WordParser = DEFAULT_WORD_PARSER): string | undefined {
  const parsed = tryParseWord(raw, parser);
  return parsed ? splitWord(wordParts(parsed, parser)).stem : undefined;
}

/**
 * A content resume in codes on another stem (`delazer` → `dohalar` when `moved` takes `elaze` to `ohala`): the word with
 * its stem as `moved` maps it, or undefined when the word is no content resume or `moved` leaves its stem.
 */
export function resumeOnStem(word: BuiltWord, moved: ReadonlyMap<string, string>): BuiltWord | undefined {
  const parts = sequenceOf(word) ?? [];
  const at = parts.findIndex((part) => !PREFIX_SLOTS.has(part.slot as PartSlot));
  if (parts[at]?.slot !== "root" || parts[at + 1]?.slot !== "ending" || parts[at + 1]!.text !== memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.resume)) return undefined;
  const to = moved.get(parts[at]!.text);
  return to === undefined ? undefined : [...parts.slice(0, at), { slot: "root", text: to }, ...parts.slice(at + 1)];
}

/**
 * A holder compound (holder.md#naming-whose-view-a-sentence-gives) as `to` spells it: a host the inventory trades
 * (role letter + sense form, by `hosts` when the inventory gives them, else the sense rule) whose own last letter is
 * followed by the holder as its noun would be written without a role letter (`theyom` + `azozon`), which is spelled
 * as that noun is. A host on the named ending is no holder, and is respelled the same way so that it stays none
 * (`hostMoves`, drill-sets.ts). Undefined for a word that opens with no traded host, or whose root the lexicon lists.
 */
function spellHolder({ raw, family }: MorphWord, prefix: string, to: Inventory): string | undefined {
  // Only a `/th/` overlay hosts a holder, and the holder opens on a vowel other than `i` (`seamHosts`, classify.ts).
  if (prefix !== "th" || (family.kind === "content" && family.roots.length === 1 && to.isRoot?.(family.roots[0]!))) return undefined;
  const hosts = to.hosts ?? to.senses;
  const parser = sourceParser(to);
  for (let k = raw.length - 1; k > prefix.length; k--) {
    const host = raw.slice(0, k);
    if (!endsOn(host, PLAIN_ENDINGS, parser.inventory) || !/^[aeou]/.test(raw.slice(k))) continue;
    const sense = hosts.get(host);
    const next = sense !== undefined ? spellSlot("pos", prefix, to) + sense : undefined;
    if (next === undefined || next === host) continue;
    if (tryParseWord(`${memberText("form.roleLetter", ROLE.subject)}${raw.slice(k)}`, parser)) return next + (spellAnchorNoun(raw.slice(k), to) ?? raw.slice(k));
  }
  return undefined;
}

/**
 * A holder or a viewpoint lateral whose anchor, written as its noun would be without a role letter (`theyom` + `ayan`,
 * holder.md#naming-a-holder; `hewuhoth` + `awan`, viewpoint.md#a-side-of-a-facing-person), the inventory spells
 * otherwise: the word with the anchor as `to` spells that noun (`theyomayanx` when `zayan` is `zayanx`). A lateral's
 * anchor is what follows its `th` seam; a holder's, a noun after a `/th/` word's `-l`, `-m` or `-r`, as `spellHolder`
 * finds it. Undefined for any other word, or an anchor the inventory leaves as it is.
 */
function spellAnchor(word: MorphWord, parts: readonly WordPart[], prefix: string, to: Inventory): string | undefined {
  const raw = word.raw;
  const parser = sourceParser(to);
  const anchors: string[] = [];
  if (word.family.kind === "x" && word.family.xFamily === "lateral") {
    const seam = parts.findIndex((part) => part.slot === "seam" && part.letters === "th");
    if (seam >= 0) anchors.push(parts.slice(seam + 1).map((part) => part.letters).join(""));
  } else if (prefix === "th") {
    for (let k = raw.length - 1; k > prefix.length; k--) {
      if (endsOn(raw.slice(0, k), SENSE_FORM_ENDINGS, parser.inventory) && /^[aeou]/.test(raw.slice(k))) anchors.push(raw.slice(k));
    }
  }
  for (const anchor of anchors) {
    const next = spellAnchorNoun(anchor, to);
    if (next !== undefined && next !== anchor) return raw.slice(0, raw.length - anchor.length) + next;
  }
  return undefined;
}

/** An anchor as `to` spells its noun, less the role letter. It is a noun on one root (`ayan`), never a join word its letters may also spell (`oxal` in `thowuroxal`): undefined for any other. */
function spellAnchorNoun(anchor: string, to: Inventory): string | undefined {
  const parser = sourceParser(to);
  const subject = memberText("form.roleLetter", ROLE.subject);
  const noun = tryParseWord(`${subject}${anchor}`, parser);
  return noun?.family.kind === "content" && noun.family.roots.length === 1 ? spellParts(respellerParts(noun, to.isRoot, parser), to).slice(spellSlot("pos", subject, to).length) : undefined;
}

/** One word of a text and its spelling under `to`. */
export type RespelledWord = TextWord & { next: string };

/**
 * The words of a text that parse, each with its spelling under `to`, read by its parser (`Inventory.parsers`). A
 * word is spelled by the inventory's rules (`spellParts`); one they leave as it is takes, when it is a holder compound
 * whose host is traded, the host's spelling (`spellHolder`), when it is a holder or a lateral whose anchor is traded,
 * the anchor's spelling (`spellAnchor`), and when it is a resume (`-r`, pronouns.md#resume-with-r),
 * the stem of the word it resumes, as that word is spelled (`xezem … xezer` → `xugohul … xugohur`): the latest before
 * it with the same stem and of its own kind, else the latest of any kind, as the resolver binds it (`resumeKind`;
 * `welazer` after `welazem gelazem` resumes `welazem`, resume-sense.md#resume-sense). Only a content word resumes a stem: a join word's vowels are its series, and a
 * join on **-r** is its unspecified member, not a resume (`gan blar` → `gaon blar`, joins.md#unspecified-member-r-phrase).
 */
export function respelledWords(text: string, from: Inventory, to: Inventory): RespelledWord[] {
  requireDefault(from);
  const out: RespelledWord[] = [];
  const latest = new Map<string, string>();
  const parser = sourceParser(to);
  for (const { word, start } of textWords(text, undefined, parser.inventory)) {
    const parsed = tryParseWord(word, parser);
    if (!parsed) continue;
    out.push({ word, start, next: respellTextWord(parsed, to, latest) });
  }
  return out;
}

/**
 * One word of a text as `to` spells it, by the rules {@link respelledWords} gives: those that read the word alone
 * (`spellAlone`), and for a resume, the stem of the word it resumes as `latest` holds it. `latest` maps a stem as
 * written to that stem as the trade spells it, the latest word's first, and the same keyed by kind and stem for the
 * latest of each kind; the word's own stem is set in both. Throws `UnspelledWord` for a word whose parts cannot be placed, leaving `latest` as it was.
 */
export function respellTextWord(parsed: MorphWord, to: Inventory, latest: Map<string, string>): string {
  const { inventory } = sourceParser(to);
  const parts = wordParts(parsed, sourceParser(to));
  const { prefix, stem, tail, ending } = splitWord(parts);
  const content = parsed.family.kind === "content";
  let next = spellAlone(parsed, to);
  const kind = `${resumeKind(parsed.pos)} ${stem}`;
  if (next === parsed.raw && ending === memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.resume, inventory) && stem && content) {
    const resumed = latest.get(kind) ?? latest.get(stem);
    if (resumed !== undefined) next = prefix + resumed + tail;
  }
  if (stem && content) {
    const spelled = next === parsed.raw ? stem : (stemOf(next, to.parsers?.to) ?? stem);
    latest.set(stem, spelled);
    latest.set(kind, spelled);
  }
  return next;
}

/**
 * A word's kind for a resume, as the resolver binds one (resume-sense.md#resume-sense): the noun roles `/z/`, `/d/`,
 * `/b/` one kind, every other role letter its own (`bindContent`, src/parse/resolve-anaphor.ts).
 */
function resumeKind(pos: Pos | undefined): string {
  return pos === ROLE.subject || pos === ROLE.object || pos === ROLE.extraNoun ? "noun" : pos === undefined ? "" : memberText("form.roleLetter", pos);
}

/**
 * A cite or aside span's front as `to` spells it: its role letter by the role letter map, and a `gl` / `bl` front's
 * hosted `l` kept, as a `gl-` / `bl-` word's is (`bound`, parts.ts).
 */
function spellSpanFront(front: string, to: Inventory): string {
  const pos = to.slots.pos;
  const whole = pos?.get(front);
  if (whole !== undefined) return whole;
  const letter = front.length > 1 ? pos?.get(front.slice(0, -1)) : undefined;
  return letter === undefined ? front : letter + front.slice(-1);
}

/**
 * The text as `to` spells it, read by its parser (`Inventory.parsers`): each word respelled (`respelledWords`), and
 * each cite or aside span's front (`spellSpanFront`), everything between words kept as written. A word that does not parse (a fragment, a letter named in prose) is kept
 * as written.
 */
export function respellText(text: string, from: Inventory, to: Inventory): string {
  const fronts: TextWord[] = [];
  textWords(text, fronts, sourceParser(to).inventory);
  const spelled = [...respelledWords(text, from, to), ...fronts.map((front) => ({ ...front, next: spellSpanFront(front.word, to) }))].sort((a, b) => a.start - b.start);
  let out = "";
  let at = 0;
  for (const { word, start, next } of spelled) {
    if (next === word) continue;
    out += text.slice(at, start) + next;
    at = start + word.length;
  }
  return out + text.slice(at);
}
