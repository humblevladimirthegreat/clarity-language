/**
 * What a word's letters say, for the engines' interior, which reads none (form-tables.md#code-table): the job of a
 * word as written in a set, the key of its overlay row, its pronoun, its whole stem, and a word's text cut or compared.
 * Each takes a parsed word and the inventory its text is spelled in, where one is needed, and gives a job, a word's
 * parts, or text no set is asked for. Uses no Node API, since the site bundles the parser.
 */
import { invariant } from "../assert.js";
import type { ClosedPronounJob } from "../grammar/sets.generated.js";
import { ENDING, ROLE, SERIES } from "../grammar/jobs.generated.js";
import { frontOf, frontSpelling, frontText } from "./leaf-front.js";
import { type SeriesParts, stemParts } from "./series-parts.js";
import { memberCode, memberJobs, memberOfCode, memberSpelling } from "./set-jobs.js";
import type { Ending, LexWord, MorphWord, Pos, Series } from "../parse/types.js";
import { codeSets, overlayKey, type OverlayRole, readCode, wholeWordParts } from "./word-codes.js";
import { parseWords, type WordParser } from "./word.js";
import { type FormInventory, heldSpelling, jobOfFormIn } from "./inventory.js";
import { spokenMarker, spokenOfWritten } from "./number-marker.js";
import { asSpelling, type Spelling } from "./spelling.js";

/** The job of the member of `set` a word is written as, its role letter and ending with it (`wewem`); undefined when it is none. */
export function writtenJob(set: string, word: { readonly raw: Spelling }, inventory: FormInventory): string | undefined {
  return jobOfFormIn(inventory, set, word.raw);
}

/** The job of the member of `set` a one-root content word's root and ending spell (`odum` for a `parser.LINKER_ENGLISH` word); undefined when they spell none. */
export function rootEndingJob(set: string, word: MorphWord, inventory: FormInventory): string | undefined {
  if (word.family.kind !== "content" || word.family.roots.length !== 1) return undefined;
  return jobOfFormIn(inventory, set, heldSpelling(word.family.roots[0]!, word.ending && memberCode("parser.WORD_ENDING_CONSTRUCTIONS", word.ending), inventory));
}

/** The key of the overlay row on `stem` and `ending` under a role (`ClassifyTables.overlays`), as the tables' `inventory` spells it. */
export function senseKey(role: OverlayRole, stem: string, ending: Ending, inventory: FormInventory): string {
  return overlayKey(role, heldSpelling(stem, memberCode("parser.WORD_ENDING_CONSTRUCTIONS", ending), inventory));
}

/**
 * The key of the overlay row that would list a word under a role: its root, or its join series, and its ending, as the
 * tables' `inventory` spells them. Undefined for a word no row can list: one with no ending, or with more than one root.
 */
export function wordSenseKey(role: OverlayRole, word: MorphWord, inventory: FormInventory): string | undefined {
  const { family, ending } = word;
  if (!ending) return undefined;
  if (family.kind === "content" && family.roots.length === 1) return senseKey(role, family.roots[0]!, ending, inventory);
  if (family.kind === "joinMarker") return senseKey(role, memberSpelling("parser.JOIN_SERIES", family.series, inventory), ending, inventory);
  return undefined;
}

/** The root an overlay row sits on: its sense form less the ending, as the row's tables' `inventory` spells it. */
export function overlayRoot(row: { readonly senseForm: string }, inventory: FormInventory): string {
  const parts = stemParts(row.senseForm, inventory);
  invariant(parts, () => `inventory ${inventory.name}: the overlay sense form ${row.senseForm} is no stem and one-letter ending`);
  return parts.stem;
}

/** The job of the pronoun `root`, `ending` and a plural `-x` spell in `inventory`; undefined when they spell none. */
export function pronounOn(root: string, ending: Ending | undefined, plural: boolean, inventory: FormInventory): ClosedPronounJob | undefined {
  const code = readCode(codeSets("rootEnding"), heldSpelling(root, ending && memberCode("parser.WORD_ENDING_CONSTRUCTIONS", ending), inventory, plural), inventory);
  return code === undefined ? undefined : memberOfCode("closed.pronoun", code);
}

/** The series and ending of the act word a word is written as (`wholeWordParts`), by its job; undefined for any other word. */
export function actWordParts(word: MorphWord, inventory: FormInventory): SeriesParts | undefined {
  return word.pos === undefined ? undefined : wholeWordParts(codeSets("word"), word.raw, inventory, { pos: word.pos });
}

/** The series and ending of the bare restrictor a join's written series and ending spell on `pos` (`wholeWordParts`), by its job; undefined when they spell none. */
export function restrictorParts(series: Series, ending: Ending, pos: Pos, inventory: FormInventory): SeriesParts | undefined {
  const written = asSpelling(`${memberSpelling("parser.JOIN_SERIES", series, inventory)}${memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", ending, inventory)}`);
  return wholeWordParts(codeSets("seriesEnding"), written, inventory, { pos });
}

/** An overlay word's body less the sense ending it is written with in `inventory` (-l, -m, -n, -r as it spells them); as it is when none. */
function withoutWrittenEnding(body: string, inventory: FormInventory): string {
  const written = [ENDING.concrete, ENDING.abstract, ENDING.named, ENDING.resume].map((ending) => memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", ending, inventory));
  const longest = written.filter((form) => body.length > form.length && body.endsWith(form)).sort((a, b) => b.length - a.length)[0];
  return longest === undefined ? body : body.slice(0, -longest.length);
}

/**
 * The whole stem of a word: its letters between the role letter and the ending (`odoga` of
 * `zodogal`, `owogala` of *enter* `vowogalal`, `owogaxa` of *can walk* `vowogaxal`). A content
 * **-r** resumes only a word with the identical stem ([pronouns.md](docs/grammar/pronouns.md#resume-r)). The word
 * parser gives the role letter and the ending as their codes, so the front and the ending cut off are those codes as
 * `inventory` writes them (`frontSpelling`, `memberSpelling`).
 */
export function wholeStem(word: MorphWord, inventory: FormInventory): string {
  let body: string = word.raw;
  const front = frontOf(word);
  const prefix = front === undefined ? "" : frontSpelling(front, inventory);
  if (body.startsWith(prefix)) body = body.slice(prefix.length);
  if (word.plural && body.endsWith("x")) body = body.slice(0, -1);
  const written = writtenEndingOf(word);
  const ending = written && memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", written, inventory);
  if (ending && body.endsWith(ending)) body = body.slice(0, -ending.length);
  // An overlay word read as its job's code (`overlayCodeShape`, classify.ts) keeps the letters it is written with, so a
  // later resume, written on those letters, finds it: its stem is the letters before its written ending (`thoval`, `ova`).
  else if ("overlay" in word && word.overlay) body = withoutWrittenEnding(body, inventory);
  // So does a pronoun read as its job's code (`pronounShape`, classify.ts): a written `-x` its code lacks comes off with
  // its written ending (`zawanx` read as `awan`, `awa`).
  else if (word.family.kind === "content") {
    const parts = stemParts(body, inventory);
    if (parts?.plural) body = parts.stem;
  }
  return body;
}

/** The one word `text` spells, as `parser` reads it; undefined when it spells several, or not all of it is the word. Throws on text that is no word. */
export function parseWholeWord(text: string, parser: WordParser, inventory: FormInventory): MorphWord | undefined {
  const words = parseWords(text, parser, inventory);
  return words.length === 1 && words[0]!.raw === text ? words[0] : undefined;
}

/** How many letters a word is written with: where its token ends. */
export function writtenLength(word: { readonly raw: Spelling }): number {
  return word.raw.length;
}

/** A word written as `text`, its reading kept: a word the solver writes an atom of, for one the text never spelled. */
export function writtenAs(word: LexWord, text: string): LexWord {
  return { ...word, raw: asSpelling(text) };
}

/** An adjective as it is written after its noun: `glonumul` before a noun is `gonumul` after it, and "both orders mean the same" (left-bound-adjectives.md#left-bound-adjectives). Any other word as written. */
export function afterItsNoun(word: LexWord): LexWord {
  return word.gl ? writtenAs(word, `${word.raw.slice(0, 1)}${word.raw.slice(2)}`) : word;
}

/** A word as it is written with the role letter of `pos` in place of its own: the occasion `werulal` is `herulal` on the clause (restrictors.md#on-the-following-adjective-w). */
export function inRole(word: LexWord, pos: Pos): LexWord {
  const [own, other] = [frontOf(word), frontOf({ pos })];
  invariant(own && other, () => `${word.raw} has no role letter to write another in place of`);
  return writtenAs({ ...word, pos }, `${frontText(other)}${word.raw.slice(frontText(own).length)}`);
}

/**
 * Words as written, less the ability vowel built into the last one (`guzemexal` is `guzemel`; can-and-cant.md#ability-fallback):
 * the `x` and the vowel come out from before its ending. As written when the last word has no such vowel.
 */
export function withoutBuiltVowel(words: readonly LexWord[], vowel: string): string {
  const raw = words.map((word) => word.raw).join(" ");
  const at = raw.lastIndexOf(`x${vowel}`);
  const ending = at < 0 ? "" : raw.slice(at + 1 + vowel.length);
  return /^[a-wyz]+$/.test(ending) ? `${raw.slice(0, at)}${ending}` : raw;
}

/** Whether two texts are one but for the last letter, the ending (`guzemel` and `guzemer`). */
export function sameButEnding(a: string, b: string): boolean {
  return a.slice(0, -1) === b.slice(0, -1);
}

/** A text with the verb denial (*not* on `/v/`, joins.md#negation-u) put after `word`; undefined when `word` is not in it exactly once. */
export function withDenialAfter(text: string, word: { readonly raw: Spelling }, inventory: FormInventory): string | undefined {
  const words = text.trim().split(/\s+/);
  const at = words.flatMap((w, i) => (w.replace(/[.!?,]+$/, "") === word.raw ? [i] : []));
  if (at.length !== 1) return undefined;
  const denial = `${memberSpelling("form.roleLetter", ROLE.verb, inventory)}${memberSpelling("parser.JOIN_SERIES", SERIES.not, inventory)}${memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.concrete, inventory)}`;
  const mark = words[at[0]!]!.slice(word.raw.length);
  words.splice(at[0]!, 1, word.raw, `${denial}${mark}`);
  return words.join(" ");
}

/** The ending a word is written with: a resume pinned to one sense is written as the composed ending (`-rl`, `-rm`, resume-sense.md#resume-sense). */
export function writtenEndingOf(word: { readonly ending?: Ending | undefined; readonly resumeSense?: Ending | undefined }): Ending | undefined {
  if (word.resumeSense === undefined) return word.ending;
  return word.resumeSense === ENDING.concrete ? ENDING.standInLocked : ENDING.standInOpen;
}

/** Whether a number word is written in letters (`grababal`), not in digits and marks (`g+11`). */
export function writtenInLetters(word: { readonly raw: Spelling }): boolean {
  return /^[a-z][a-z']*$/.test(word.raw);
}

/** The endings a word may be written with, as `inventory` spells them, the longest first. */
const writtenEndings = (inventory: FormInventory): Spelling[] =>
  memberJobs("parser.WORD_ENDING_CONSTRUCTIONS").map((job) => memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", job, inventory)).sort((a, b) => b.length - a.length);

/**
 * A number written with both an ending mark and an ending letter (`g~+3l`, `g~ragel`), as the word that shows its ending
 * once: the shorthand without the letter (`g~+3`), a spelled word without the mark, on the mark's ending (`gragem`).
 * Undefined for any other word: a code's letters after a mark are its own (`z@_nl`, number-markers.md#letter-codes).
 */
export function withoutSecondEnding(word: MorphWord, inventory: FormInventory): string | undefined {
  const { family } = word;
  if (family.kind !== "number" || !family.writingEndingMark || word.ending === undefined) return undefined;
  const bare = word.raw.replace(family.writingEndingMark, "");
  const spelled = writtenInLetters({ raw: asSpelling(bare) });
  if (!spelled && family.stem.groups.some((group) => group.code !== undefined)) return undefined;
  const plural = word.plural ? "x" : "";
  const cut = (text: string) => {
    const body = text.slice(0, text.length - plural.length);
    const letter = writtenEndings(inventory).find((ending) => body.endsWith(ending));
    return letter === undefined ? undefined : body.slice(0, -letter.length);
  };
  const body = cut(spelled ? bare : word.raw);
  if (body === undefined) return undefined;
  return `${body}${spelled ? memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", word.ending, inventory) : ""}${plural}`;
}

/** The one-letter endings a two-letter ending is written of, by job: what is left when one of its letters comes out. */
const LETTERS_OF: ReadonlyMap<Ending, readonly Ending[]> = new Map([
  [ENDING.standInNamed, [ENDING.named, ENDING.resume]],
  [ENDING.standInLocked, [ENDING.resume, ENDING.concrete]],
  [ENDING.standInOpen, [ENDING.resume, ENDING.abstract]],
]);

/** A word on a two-letter ending with one of the letters taken out, each way (`zodozen` and `zodozer` for `zodozern`); none for any other word. */
export function withoutOneEndingLetter(word: MorphWord, inventory: FormInventory): string[] {
  const written = writtenEndingOf(word);
  const left = written && LETTERS_OF.get(written);
  if (!left) return [];
  const plural = word.plural ? "x" : "";
  const body = word.raw.slice(0, word.raw.length - plural.length - memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", written, inventory).length);
  return left.map((ending) => `${body}${memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", ending, inventory)}${plural}`);
}

/** A word without its `-x`, as text (`xahor` for `xahorx`); as it is written when it has none. */
export function withoutPlural(word: MorphWord): string {
  return word.plural ? word.raw.slice(0, -1) : word.raw;
}

/** The divider of an amount (`hrudol` for `gradol`, `h-2` for `g+2`), as the amount is written: its marker minus, on `/h/`. */
export function dividerFor(amount: LexWord, inventory: FormInventory): string | undefined {
  if (amount.family.kind !== "number") return undefined;
  const body = amount.raw.slice(memberSpelling("form.roleLetter", amount.pos!, inventory).length);
  const { marker } = amount.family.stem;
  const spoken = spokenOfWritten(marker, inventory);
  const [had, minus] = body.startsWith(marker) ? [marker, "-"] : [spoken, spokenMarker("minus", inventory)];
  return body.startsWith(had) ? `${memberSpelling("form.roleLetter", ROLE.adverb, inventory)}${minus}${body.slice(had.length)}` : undefined;
}

/** A refused word and the words to write in its place, for an error: `zodozern (write zodozen or zodozer)`. */
export function writeInstead(word: { readonly raw: Spelling }, words: readonly string[]): string {
  return words.length ? `${word.raw} (write ${words.join(" or ")})` : word.raw;
}

/** A word named by its role letter's sound, for a message: *an /h/ word*, *a /ɡ/ word*. */
export function roleLetterWord(role: Pos, inventory: FormInventory): string {
  const letter = memberSpelling("form.roleLetter", role, inventory);
  return `${letter === "h" ? "an" : "a"} /${letter === "g" ? "ɡ" : letter}/ word`;
}

/** Two words as written, side by side, for a message; the first alone when there is no second. */
export function writtenBeside(first: { readonly raw: Spelling }, second: { readonly raw: Spelling } | undefined): string {
  return second ? `${first.raw} ${second.raw}` : first.raw;
}

/**
 * A degree word's job in `parser.DEGREE_WORDS` (`very`, `sortOf`; very-and-slightly.md#grading-a-quality): a `/w/` word on
 * a lexicon root that an `/h/` restrictor hosts, as `inventory` spells it; undefined for any other word. The job is what the word means: the gloss, the reader and the realizer take it from here, never from the
 * root the word is spelled on (`wohalal` is *extremely*, though its root is *ocean*).
 */
export function degreeJob(word: LexWord, inventory: FormInventory): string | undefined {
  return word.pos === ROLE.nextDescriber && word.family.kind === "content" ? writtenJob("parser.DEGREE_WORDS", word, inventory) : undefined;
}
