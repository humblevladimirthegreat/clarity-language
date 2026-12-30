/**
 * The forms a page's sentence names in backticks, and whether a word holds one (docs/meta/grammar-tables.md#claims).
 * Each is read as what it is, never as letters that may stand anywhere:
 *
 * - **A part of a word** (`-r`, `x`, `bl-`) by the members its form tag names (fragments.ts). A word holds one where a
 *   part of it (`wordParts`, parts.ts), in a slot that the member's set fills, is spelled so. A part with no tag has no
 *   reading (`untagged`), and a sound between slashes (`/h/`) is the role letter it writes, so it needs none.
 * - **A written number** (`w#2`) or a pattern of one (`w#N`, `±0eK`, `+exROOT`) by the number reader: a pattern's
 *   capital stands for any digits, `±` for either sign, and `xROOT` for any root after a numeric prefix.
 * - **A word** by itself, its root or its citation.
 *
 * A word that the word grammar has no shape for (`dlazozon`) has no parts, so it holds a part where that kind of part
 * stands: a role letter at its front, an ending at its end, any other between.
 */
import { invariant } from "../assert.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { wordsIn } from "../grammar/claims.js";
import type { MorphWord, NumberStem } from "../parse/types.js";
import { tagParts } from "./form-tag.js";
import { fragmentLetters, LETTER_SET, memberSpelling, refSet } from "./fragments.js";
import { formOfJob, membersByJob } from "./inventory.js";
import { bodyStem } from "./number-body.js";
import { markerJob, spokenMarker } from "./number-marker.js";
import { type PartSlot, type WordPart, wordParts } from "./parts.js";
import { memberSpelling as spellingIn } from "./set-jobs.js";
import { spokenPart } from "./spoken-number.js";
import { parseWordOrMiss, type WordParser } from "./word.js";

/** A form a sentence names: a part, by its tag, or with none (`untagged`); a role letter by its sound; or a word, a written number among them. */
export type NamedForm = { text: string } & ({ is: "part"; tag: string } | { is: "sound"; letters: string } | { is: "untagged" } | { is: "word" });

const SPAN = /`([^`]+)`(?:\{data-form=([^\s{}]+)\})?/g;

/** The forms a sentence names in backticks, each once; a span of marks alone names none, nor does the capital that stands for any item of a pattern (`A xel B`), since Ageben has no capitals. */
export function formsNamed(sentence: string): NamedForm[] {
  const forms = [...sentence.matchAll(SPAN)].flatMap(([, span, tag]): NamedForm[] => {
    if (tag !== undefined) return [{ text: span!, is: "part", tag }];
    if (fragmentLetters(span!) !== undefined) return [{ text: span!, is: "untagged" }];
    return wordsIn(span!).filter((text) => /[\p{Ll}\d]/u.test(text)).map((text) => {
      const sound = /^\/(.+)\/$/.exec(text)?.[1];
      return sound === undefined ? { text, is: "word" } : { text, is: "sound", letters: sound.replace("ɡ", "g") };
    });
  });
  return [...new Map(forms.map((form) => [JSON.stringify(form), form])).values()];
}

const VOWELS = "form.vowelSeries";
const ENDINGS = "parser.WORD_ENDING_CONSTRUCTIONS";
const ROLES = "form.roleLetter";
const PLURAL = "form.pluralMark";
const NUMBER_SETS = ["form.digit", "form.numberWord"] as const;

/** The sets whose members fill a slot of a word; one with none holds letters that are no member's (a root) or is read below (a number's digits). */
const SLOT_SETS: Partial<Record<PartSlot, readonly string[]>> = {
  pos: [ROLES],
  part: [ROLES],
  bound: ["form.wordMark"],
  seam: ["form.wordMark"],
  series: ["parser.JOIN_SERIES", "parser.STAND_IN_CONSTRUCTIONS", VOWELS],
  stance: [VOWELS],
  reach: [VOWELS],
  pointer: [VOWELS],
  locus: [VOWELS],
  answer: [VOWELS],
  tag: [VOWELS],
  horizon: [ENDINGS],
  leftEnding: [ENDINGS],
  ending: [ENDINGS],
  plural: [PLURAL],
};

/** One spelled piece of a word, and the sets it can be a member of. */
type Piece = { sets: readonly string[]; letters: string };

/** The syllables of a number's body after its marker, a written one as it is spoken. */
function syllables(body: string, parser: WordParser): Piece[] {
  const { inventory } = parser;
  const plus = spokenMarker("plus", inventory);
  const spoken = /^[a-z]*[aeou][a-z]*$/.test(body) ? body : spokenPart({ marker: "+", body }, inventory)?.text.slice(plus.length);
  if (spoken === undefined) return []; // a letter code, which is spelled by its letters' names
  const all = NUMBER_SETS.flatMap((set) => Object.values(membersByJob(inventory, set))).sort((a, b) => b.length - a.length);
  const out: Piece[] = [];
  for (let at = 0; at < spoken.length; ) {
    const letters = all.find((syllable) => spoken.startsWith(syllable, at));
    if (letters === undefined) return []; // a letter's name in a spoken code
    out.push({ sets: NUMBER_SETS, letters });
    at += letters.length;
  }
  return out;
}

/** The pieces of a word, in order: its parts, a hook as its vowels and its ending, the seam of an approximate number as the ending and the seam it is made of. */
function piecesOf(word: MorphWord, parser: WordParser): Piece[] {
  const { inventory } = parser;
  return wordParts(word, parser).flatMap(({ slot, letters, value }): Piece[] => {
    if (slot === "digits") return syllables(letters, parser);
    if (slot === "marker") {
      const stem = bodyStem(word);
      const job = stem?.calendarOrdinal ? "labelRank" : markerJob(letters, inventory);
      invariant(job, () => `the marker ${letters} of ${word.raw} has no job`);
      return [{ sets: ["form.numberMarker"], letters: spokenMarker(job, inventory) }];
    }
    if (slot === "endingMark") return word.ending ? [{ sets: [ENDINGS], letters: spellingIn(ENDINGS, word.ending, inventory) }] : [];
    const seam = formOfJob(inventory, "form.wordMark", "compoundSeam");
    if (slot === "seam" && letters !== seam && letters.endsWith(seam)) return [{ sets: [ENDINGS], letters: spellingIn(ENDINGS, ENDING.abstract, inventory) }, { sets: ["form.wordMark"], letters: seam }];
    if (slot === "hook") {
      const [, vowels, ending] = /^([aeou]+)(.*)$/.exec(value)!;
      return [{ sets: [VOWELS], letters: vowels! }, ...(ending ? [{ sets: [ENDINGS], letters: ending }] : [])];
    }
    return [{ sets: SLOT_SETS[slot] ?? [], letters }]; // fallback: a root, a span and a foreign word are of no set
  });
}

/** The members a tag names, in order, each with its set. */
const membersOf = (tag: string): Piece[] =>
  tagParts(tag).map((part) => {
    if ("literal" in part) return { sets: [], letters: part.literal };
    const letters = memberSpelling(part.ref);
    invariant(letters !== undefined, `data-form=${tag} names no member of a spelling set`);
    return { sets: [refSet(part.ref)], letters };
  });

/** Whether a piece of a word is a member: of its set, and spelled so; a stack of the vowel series (`ua`) holds each vowel it is made of. */
const isMember = (piece: Piece | undefined, { sets: [set], letters }: Piece): boolean =>
  piece !== undefined && (set === undefined ? piece.letters === letters : piece.sets.includes(set) && (piece.letters === letters || (set === VOWELS && letters.length === 1 && piece.letters.includes(letters))));

/** Where text that is no word holds a part: a role letter at its front, an ending or the plural at its end, any other between. */
function placedIn(text: string, letters: string, members: readonly Piece[]): boolean {
  if (members[0]?.sets[0] === ROLES) return text.startsWith(letters);
  const last = members.at(-1)?.sets[0];
  return last === ENDINGS || last === PLURAL ? text.endsWith(letters) : text.slice(1).includes(letters);
}

/** Whether a word, or text that is none, holds the part a tag names. A letter of the alphabet, and letters the page tags as no form (`none`), are read as letters. */
function holdsPart(text: string, word: MorphWord | undefined, form: string, tag: string, parser: WordParser): boolean {
  const members = membersOf(tag);
  const letters = form.replace(/^-|-$/g, "");
  if (members.every(({ sets: [set] }) => set === LETTER_SET)) return text.includes(letters);
  if (!word) return placedIn(text, letters, members);
  const pieces = piecesOf(word, parser);
  return pieces.some((_, at) => members.every((member, i) => isMember(pieces[at + i], member)));
}

const lettersOf = (parts: readonly WordPart[]): string => parts.map(({ letters }) => letters).join("");
const isFront = ({ slot }: WordPart): boolean => slot === "pos" || slot === "bound";

/** The digits a number stem holds, as written: each group's, its exponent's with either sign, a code field's. */
function digitsOf({ groups, digitlessExp }: NumberStem): string[] {
  const inGroups = groups.flatMap(({ mantissa, exponentDigits, code }) => [mantissa, exponentDigits, exponentDigits && `-${exponentDigits}`, code]);
  const inTail = [...(digitlessExp ?? "").matchAll(/-?\d+(?:\.\d+)?/g)].map(([digits]) => digits);
  return [...new Set([...inGroups, ...inTail])].filter((digits) => digits !== undefined && digits !== "") as string[];
}

/** What a stem says, however it is written. */
const saidBy = ({ marker, calendarOrdinal, groups, digitlessExp }: NumberStem): string =>
  JSON.stringify([marker, calendarOrdinal ?? false, digitlessExp ?? "", groups.map((g) => [g.mantissa ?? "", g.exponentSign ?? "", g.exponentDigits ?? "", g.percent ?? "", g.code ?? ""])]);

/** Whether a word is the written number a form names, or one of the pattern it is (file header): the form is read with the word's own digits for a capital. With no role letter it names the number under any, and before any root. */
function isNumber(word: MorphWord, form: string, parser: WordParser): boolean {
  const stem = bodyStem(word);
  if (!stem || !/[#+_±\d]|^-|^[a-z]+-/.test(form)) return false;
  const digits = digitsOf(stem);
  if (/^\d+$/.test(form)) return digits.includes(form);
  const [, prefix] = /^(.*)xROOT$/.exec(form) ?? []; // fallback: most forms are no numeric prefix
  if (prefix !== undefined && (word.family.kind !== "x" || word.family.approx)) return false;
  const signed = (prefix ?? form).replace("±", stem.marker);
  const filled = /[A-Z]/.test(signed) ? digits.map((d) => signed.replace(/[A-Z]/, d)) : [signed];
  return filled.some((text) => {
    if (stem.groups.length === 0 && !stem.digitlessExp && markerJob(text, parser.inventory) === markerJob(stem.marker, parser.inventory)) return true;
    const read = parseWordOrMiss(text, parser);
    if (!read || (read.pos !== undefined && (read.pos !== word.pos || read.bl !== word.bl || read.gl !== word.gl))) return false;
    const said = bodyStem(read);
    return said !== undefined && saidBy(said) === saidBy(stem);
  });
}

/** Whether a word is one a form names: the word itself, its citation or its root, with or without its ending, or a written number ({@link isNumber}). */
export function isNamed(text: string, { text: form, is }: NamedForm, parser: WordParser): boolean {
  if (text === form) return true;
  const word = is === "word" ? parseWordOrMiss(text, parser) : undefined;
  if (!word) return false;
  const bare = wordParts(word, parser).filter((part) => !isFront(part));
  const single = bare.filter(({ slot }) => slot !== "plural");
  return [bare, single, single.filter(({ slot }) => slot !== "ending")].some((parts) => lettersOf(parts) === form) || isNumber(word, form, parser);
}

/** Whether a word tried or in a frame holds a form a sentence names (file header): beside a word that is one ({@link isNamed}), the end of an elided word (`…thom`), and what a seam joins to more. */
export function holdsForm(text: string, form: NamedForm, parser: WordParser): boolean {
  if (form.is === "untagged") return false;
  if (isNamed(text, form, parser)) return true;
  const word = parseWordOrMiss(text, parser);
  if (form.is === "part") return holdsPart(text, word, form.text, form.tag, parser);
  if (form.is === "sound") {
    if (!word) return text.startsWith(form.letters);
    const [pos, bound] = wordParts(word, parser).filter(isFront);
    return form.letters === pos?.letters || (bound !== undefined && form.letters === lettersOf([pos!, bound]));
  }
  if (!word) return false;
  const parts = wordParts(word, parser);
  if (form.text.startsWith("…")) return parts.some((_, at) => at > 0 && lettersOf(parts.slice(at)) === form.text.slice(1));
  const bare = parts.filter((part) => !isFront(part));
  return bare.some(({ slot }, at) => slot === "seam" && at > 0 && lettersOf(bare.slice(0, at)) === form.text);
}
