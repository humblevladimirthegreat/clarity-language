/**
 * The word test (docs/meta/solver.md#word-test): each word of an example sentence the translator takes whole is taken
 * away, and each closed word is swapped for every other member of its set in the same role. A sentence that still
 * parses and gives the same program is one whose word the solver did not notice. It compares programs and never solves.
 */
import { invariant } from "../assert.js";
import { CURRENT_PARSER, parseExample } from "../find/examples.js";
import type { FoundWord } from "../find/query.js";
import { wordEdits } from "../forms/word-swaps.js";
import type { Slot } from "../grammar/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { HOOK_JOBS, type HookJob } from "../parse/hook-jobs.js";
import { slotMatches } from "../parse/slot-match.js";
import type { LexWord } from "../parse/types.js";
import { normalize } from "./normalize.js";
import { ownProgram, translate } from "./translate.js";
import { leftWhole } from "./translate-types.js";

/** What was done to the word: taken away, or swapped for another member of its set. */
export type WordChange = "removal" | "swap";

/** A changed sentence that gives the program of the sentence as written: the word that went unnoticed, the word put in for a swap, and the change as a message says it (`said`); `job` is the word's when it is a hook, and `toJob` the put-in word's (hook-jobs.ts). */
export type Unnoticed = { file: string; text: string; word: LexWord; /** The word right after it. */ next?: LexWord; job?: HookJob; change: WordChange; to?: LexWord; toJob?: HookJob; said: string; edited: string };

/** One page's whole sentences, quoted as a row's cite quotes them. */
export type PageQuote = { anchor: string; quote: string };

/** Which unnoticed words an entry covers: the word, the change (either, when it is `both`), for a swap the word put in, any when left out, and the word right after it where the page speaks only of the two together. */
export type Covers = { slot: Slot; change: WordChange | "both"; to?: Slot; next?: Slot };

/** A word whose loss or swap may leave the program as it is, with the page sentences that say why. */
export type HarmlessWord = Covers & { why: string; quotes: readonly [PageQuote, ...PageQuote[]] };

/** A known wrong answer, not yet fixed: `statement` is the sentence that shows it. Its mark comes off with the fix. */
export type KnownWord = Covers & { statement: string };

/** A sentence to try, with the file it is from. */
export type TestSentence = { file: string; text: string };

/** The word test's result, of one sentence or of them all: how many changed sentences were tried and still parsed, and the words that went unnoticed. */
export type WordTest = { sentences: number; tried: number; parsed: number; unnoticed: Unnoticed[] };

type Program = { text: string; whole: boolean; words: FoundWord[] };

/**
 * The sentence's own program lines with its comments left out; undefined for a text the parser rejects or that has no
 * reading. It parses past the corpus cache (`src/parse/corpus-parse.ts`), which would hold every changed sentence's parse
 * to the end of the process, about a gigabyte.
 */
function programOf(text: string, tables: ClassifyTables): Program | undefined {
  const parsed = parseExample(text, "sentence", tables, CURRENT_PARSER);
  if (!parsed?.readings.length) return undefined;
  const { program, left, slots } = translate({ readings: normalize(parsed.readings) }, { lexicon: tables });
  const lines = ownProgram(program).split("\n").filter((line) => line.trim() && !line.startsWith("%"));
  // An item of a whole-list denial is in the program by its slot alone, and is matched by its claim.
  const items = [...slots].flatMap(([slot, { text: item }]) => (item === undefined ? [] : [`${slot} = ${item}`]));
  // A part reported dropped is no silent loss: its words are in the text, so a change to one of them changes it.
  const dropped = left.filter((l) => !leftWhole(l)).flatMap((l) => l.unused ?? []);
  return { text: [...lines, ...items, ...dropped].join("\n"), whole: !left.some(leftWhole), words: parsed.words };
}

/** A found word's hook job under the name an `Unnoticed` holds it by; nothing for a word that is no hook. */
function jobOf<Name extends "job" | "toJob">(found: FoundWord, name: Name): { [name in Name]?: HookJob } {
  const job = HOOK_JOBS.find((one) => one === found.job);
  return job === undefined ? {} : ({ [name]: job } as { [name in Name]?: HookJob });
}

/** The sentences the word test tries: each text once, from the first file that holds it. */
export function sentencesOnce(examples: readonly TestSentence[]): TestSentence[] {
  const first = new Map<string, TestSentence>();
  for (const { file, text } of examples) if (!first.has(text)) first.set(text, { file, text });
  return [...first.values()];
}

/**
 * Tries one sentence, when the translator takes it whole: with each word taken away and each closed word swapped. A
 * changed sentence with a part reported left out (`Translation.left`) was noticed; a note (`Translation.notes`) reports
 * nothing, since the program drops what it names. A changed sentence two sentences share is read once.
 */
export function sentenceTester(tables: ClassifyTables): (sentence: TestSentence) => WordTest {
  const programs = new Map<string, Program | undefined>();
  const read = (text: string): Program | undefined => {
    if (!programs.has(text)) programs.set(text, programOf(text, tables));
    return programs.get(text);
  };
  return ({ file, text }) => {
    const out: WordTest = { sentences: 0, tried: 0, parsed: 0, unnoticed: [] };
    const base = read(text);
    if (!base?.whole) return out;
    out.sentences++;
    for (const at of base.words) {
      if (at.position < 0) continue;
      for (const { text: edited, change, said } of wordEdits(text, at, tables.inventory)) {
        out.tried++;
        const next = read(edited);
        if (!next) continue;
        out.parsed++;
        if (next.text !== base.text || !next.whole) continue;
        const to = change === "swap" ? next.words.find((w) => w.position === at.position) : undefined;
        invariant(change === "removal" || to, () => `${edited}: no word at ${at.position}`);
        const after = base.words.find((w) => w.position === at.position + 1);
        out.unnoticed.push({ file, text, word: at.word, ...(after && { next: after.word }), ...jobOf(at, "job"), change, ...(to && { to: to.word, ...jobOf(to, "toJob") }), said, edited });
      }
    }
    return out;
  };
}

/** The results of single sentences as one, in their order. */
export function sumWordTests(parts: readonly WordTest[]): WordTest {
  const sum = (count: (part: WordTest) => number): number => parts.reduce((total, part) => total + count(part), 0);
  return { sentences: sum((p) => p.sentences), tried: sum((p) => p.tried), parsed: sum((p) => p.parsed), unnoticed: parts.flatMap((p) => p.unnoticed) };
}

/** The word test over `examples`, in this process. */
export function runWordTest(examples: readonly TestSentence[], tables: ClassifyTables): WordTest {
  return sumWordTests(sentencesOnce(examples).map(sentenceTester(tables)));
}

/** Whether an entry covers an unnoticed word: its change, the word, and the word put in where the entry names one. */
export function covers(entry: Covers, one: Unnoticed, tables: ClassifyTables): boolean {
  if (entry.change !== "both" && entry.change !== one.change) return false;
  if (!slotMatches(entry.slot, one.word, one.job, undefined, tables)) return false;
  if (entry.next && !(one.next && slotMatches(entry.next, one.next, undefined, undefined, tables))) return false;
  return entry.to === undefined || (one.to !== undefined && slotMatches(entry.to, one.to, one.toJob, undefined, tables));
}

/** One line for a word nothing covers: the sentence, the word, and what it was swapped for. */
const uncoveredLine = ({ file, text, said, edited }: Unnoticed): string =>
  `${file}: ${text}: the solver does not notice ${said} (${edited})`;

/**
 * What fails: each unnoticed word no entry covers, each harmless entry that covers nothing, and each known mark that
 * covers nothing, whose line has come right. A known mark is asked first, so a harmless entry never hides a wrong answer.
 */
export function wordTestProblems(unnoticed: readonly Unnoticed[], harmless: readonly HarmlessWord[], known: readonly KnownWord[], tables: ClassifyTables): string[] {
  const used = new Set<Covers>();
  const open: string[] = [];
  for (const one of unnoticed) {
    const entry = known.find((k) => covers(k, one, tables)) ?? harmless.find((h) => covers(h, one, tables));
    if (entry) used.add(entry);
    else open.push(uncoveredLine(one));
  }
  return [
    ...open,
    ...harmless.filter((h) => !used.has(h)).map((h) => `harmless entry covers nothing: ${JSON.stringify(h.slot)} (${h.why})`),
    ...known.filter((k) => !used.has(k)).map((k) => `known line came right, take its mark off: ${k.statement}`),
  ];
}
