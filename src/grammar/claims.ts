// Runs the claims of the grammar files (grammar-tables.md#claims): what a page's sentence says of the grammar, as data.
//
// `tryClaim` puts each word of a claim's fill (claim-words.ts) in its frame and asks the parser, or the solver for a
// `given` claim; `sentenceProblems` checks what keeps a claim honest: a fill that finds a word, every form the sentence
// names among the words tried or in a frame, and a group for a sentence about a group. Neither reads a page: that a
// claim quotes whole sentences of its section is `quoteProblem`'s to check (src/lint/claim-sentences.ts).
import { assertNever, invariant } from "../assert.js";
import { ConstructionError } from "../parse/enforce.js";
import { formatNumberGroup } from "../parse/morph-gloss-tables.js";
import { plainParse } from "../parse/corpus-parse.js";
import type { ClassifyTables } from "../parse/classify.js";
import { isParseRejection } from "../parse/try-parse.js";
import { unknownWordsWith } from "../parse/unknown-words.js";
import type { LexWord } from "../parse/types.js";
import { frameWord, kindOf, kindsFor, slotRoots, type KindOptions, type PoolOptions, type PoolWord } from "./claim-words.js";
import type { Claim, Fill, GrammarFile, WordSlot } from "./types.js";

/** A claim and the grammar file that holds it. */
export type FiledClaim = { file: string; claim: Claim };

/** A claim that is tried on words. */
export type TriedClaim = Exclude<Claim, { untestable: string }>;

/** A claim the solver answers. */
export type SolvedClaim = Extract<Claim, { given: string }>;

/** Every claim of the files, in file order. */
export const claimsOf = (files: readonly GrammarFile[]): FiledClaim[] => files.flatMap((file) => (file.claims ?? []).map((claim) => ({ file: file.file, claim })));

export const isTried = (claim: Claim): claim is TriedClaim => !("untestable" in claim);

/** Whether the solver answers the claim; `npm test` tries these, and the words job the rest. */
export const isSolved = (claim: Claim): claim is SolvedClaim => "given" in claim;

/** What an engine says of a text: it holds, or why not (`by`, the rejection id the parser gives). */
export type Outcome = { ok: true } | { ok: false; by?: string; why: string };

/** Whether the parser accepts a text, every word of it in the dictionary; a crash is thrown on. */
export function parserOutcome(tables: ClassifyTables): (text: string) => Outcome {
  return (text) => {
    try {
      const unknown = unknownWordsWith(plainParse(text, tables), tables);
      return unknown.length ? { ok: false, why: "a word the dictionary lacks" } : { ok: true };
    } catch (error) {
      if (!isParseRejection(error)) throw error;
      return error instanceof ConstructionError ? { ok: false, by: error.rejection, why: error.rejection } : { ok: false, why: "no rejection id" };
    }
  };
}

/** One fill as tried: the words in the gap, their kinds, and how the words read alone. */
export type FillTry = { text: string; kind: string; words: LexWord[] };

const slotsOf = (fill: Fill): readonly WordSlot[] => (Array.isArray(fill) ? fill : [fill]) as readonly WordSlot[];

/** Up to this many rows of words, a fill of several slots tries every row. */
const ALL_ROWS = 2000;
/** Past {@link ALL_ROWS}, each word of a slot is tried beside this many words of every other. */
const BESIDE = 3;

/** The rows of words a fill of several slots tries: each with each, or past {@link ALL_ROWS} each word of a slot beside a few of the others, ordinary words first. */
function rowsOf(slots: readonly PoolWord[][]): PoolWord[][] {
  const product = (lists: readonly PoolWord[][]) => lists.reduce<PoolWord[][]>((rows, list) => rows.flatMap((row) => list.map((word) => [...row, word])), [[]]);
  if (slots.reduce((n, list) => n * list.length, 1) <= ALL_ROWS) return product(slots);
  const few = slots.map((list) => [...list.filter((w) => w.word.reading === "ordinary"), ...list.filter((w) => w.word.reading !== "ordinary")].slice(0, BESIDE));
  const rows = slots.flatMap((list, at) => product(few.map((others, i) => (i === at ? list : others))));
  return [...new Map(rows.map((row) => [row.map((w) => w.text).join(" "), row])).values()];
}

/** The words a fill tries, one row for each kind; with `every`, each word of every kind. A slot that finds no word gives none. */
export function fillTries(fill: Fill, options: KindOptions): FillTry[] {
  const kinds = slotsOf(fill).map((slot) => kindsFor(slot, options));
  const words = kinds.map((byKind) => [...byKind.values()].flatMap((entries) => (options.every ? entries : entries.slice(0, 1))));
  return rowsOf(words).map((row) => ({ text: row.map((w) => w.text).join(" "), kind: row.map((w) => kindOf(w.word, options)).join(" "), words: row.map((w) => w.word) }));
}

/** The frames of a claim, by field. */
export function framesOf(claim: TriedClaim): string[] {
  if ("works" in claim) return [claim.works];
  if ("refused" in claim) return [claim.refused];
  if ("worksIn" in claim) return [claim.worksIn, claim.soWorksIn];
  if ("given" in claim) return [claim.given, claim.follows];
  return assertNever(claim);
}

/** The words of a text, its sentence marks and the gap left out. */
const wordsIn = (text: string): string[] => text.split(/\s+/).map((w) => w.replace(/[.?!,]+$/, "")).filter((w) => w !== "" && w !== "…");

/** The roots of a word, by its letters. */
function rootsOf(word: LexWord): string[] {
  const family = word.family;
  if (family.kind === "content") return family.roots;
  return family.kind === "x" ? [...family.leftRoots, ...(family.rightRoots ?? [])] : [];
}

/** The options a claim's kinds are told apart by: the roots its frames hold keep their letters, since a word may point back to one, and so do those its fills name, since the sentence speaks of each. */
export function claimOptions(claim: TriedClaim, options: PoolOptions): KindOptions {
  const read = framesOf(claim).flatMap(wordsIn).map((text) => frameWord(text, options.tables));
  return { ...options, claimRoots: new Set([...read.flatMap((word) => (word ? rootsOf(word) : [])), ...claim.fill.flatMap(slotsOf).flatMap(slotRoots)]) };
}

/** What a claim's answer depends on beside the parser: the claim, the kinds it tries, and how its frames' words read. */
export function claimInputs(claim: TriedClaim, options: PoolOptions): string {
  const own = claimOptions(claim, options);
  const frames = framesOf(claim).flatMap(wordsIn).map((text) => {
    const word = frameWord(text, options.tables);
    return word ? kindOf(word, own) : text;
  });
  return JSON.stringify([claim, frames, claim.fill.map((fill) => fillTries(fill, own).map((t) => t.kind))]);
}

/** One word that breaks a claim: the fill, the sentence it made, and what the engine said. */
export type Break = { fill: string; text: string; why: string };
/** What trying a claim gave: how many fills it was tried on, those that break it, and each fill that found no word. */
export type ClaimRun = { tried: number; broken: Break[]; empty: string[] };

/** How a claim's engine answers: the parser on one text, and the solver on a text and a sentence. */
export type Engine = { parse: (text: string) => Outcome; follows?: (given: string, sentence: string) => Outcome };

/** A frame with its gap filled. */
export const filled = (frame: string, words: string): string => frame.replace("…", words);

/** What breaks a claim on one fill; `skip` when the sentence says nothing of the fill. */
function breakOf(claim: TriedClaim, fill: string, engine: Engine): Break | "skip" | undefined {
  const broken = (text: string, outcome: Outcome): Break | undefined => (outcome.ok ? undefined : { fill, text, why: outcome.why });
  if ("works" in claim) {
    const text = filled(claim.works, fill);
    return broken(text, engine.parse(text));
  }
  if ("refused" in claim) {
    const text = filled(claim.refused, fill);
    const outcome = engine.parse(text);
    if (outcome.ok) return { fill, text, why: "accepted" };
    return outcome.by === claim.by ? undefined : { fill, text, why: outcome.why };
  }
  if ("worksIn" in claim) {
    if (!engine.parse(filled(claim.worksIn, fill)).ok) return "skip";
    const text = filled(claim.soWorksIn, fill);
    return broken(text, engine.parse(text));
  }
  if ("given" in claim) {
    invariant(engine.follows, "a claim the solver answers needs the solver");
    const text = filled(claim.given, fill);
    return broken(text, engine.follows(text, filled(claim.follows, fill)));
  }
  return assertNever(claim);
}

/** Tries a claim on every kind of word its fills pick out (every word with `options.every`). */
export function tryClaim(claim: TriedClaim, options: PoolOptions, engine: Engine): ClaimRun {
  const own = claimOptions(claim, options);
  const run: ClaimRun = { tried: 0, broken: [], empty: [] };
  if (claim.fill.length === 0) run.empty.push("the claim has no fill");
  for (const fill of claim.fill) {
    let tried = 0;
    for (const { text } of fillTries(fill, own)) {
      const result = breakOf(claim, text, engine);
      if (result === "skip") continue;
      tried++;
      if (result) run.broken.push(result);
    }
    run.tried += tried;
    if (tried === 0) run.empty.push(`${JSON.stringify(fill)} finds no word${"worksIn" in claim ? " the first frame accepts" : ""}`);
  }
  return run;
}

/** Tries a claim the solver answers: the solver is asynchronous, so each kind's answer is awaited first, then read as a parser's. */
export async function trySolved(claim: SolvedClaim, options: PoolOptions, parse: Engine["parse"], follows: (given: string, sentence: string) => Promise<Outcome>): Promise<ClaimRun> {
  const own = claimOptions(claim, options);
  const answers = new Map<string, Outcome>();
  for (const { text } of claim.fill.flatMap((fill) => fillTries(fill, own))) {
    const given = filled(claim.given, text);
    if (!answers.has(given)) answers.set(given, await follows(given, filled(claim.follows, text)));
  }
  return tryClaim(claim, options, { parse, follows: (given) => answers.get(given)! });
}

/** What is wrong with a claim after a run, as one line; undefined when it holds, or is pending and still false. */
export function runProblem(claim: TriedClaim, run: ClaimRun): string | undefined {
  if (run.empty.length) return `a fill tries nothing: ${run.empty.join("; ")}`;
  if (claim.pending !== undefined) return run.broken.length ? undefined : `is pending and holds (${run.tried} tried): take its \`pending\` off`;
  if (!run.broken.length) return undefined;
  const first = run.broken.slice(0, 4).map((b) => `\`${b.text}\` (${b.why})`);
  return `${run.broken.length} of ${run.tried} tried break it: ${first.join(", ")}${run.broken.length > first.length ? ", …" : ""}`;
}

/** A sentence about a whole group: it says so of any, every or all of something, or that one thing takes *the same … as* another. */
const GROUP = /\b(any|every|all)\b|\bthe same\b.*\bas\b/i;

/** Text outside inline code and link targets. */
const outsideCode = (text: string) => text.replace(/`[^`]*`/g, "").replace(/\]\([^)]*\)/g, "]");

/** The forms a sentence names in backticks, by word, a sound between slashes (`/z/`) by its letter; a span of marks alone names none. */
function formsNamed(sentence: string): string[] {
  const spans = [...sentence.replace(/\{data-form=[^}]*\}/g, "").matchAll(/`([^`]+)`/g)].map((m) => m[1]!);
  const forms = spans.flatMap(wordsIn).map((form) => form.replace(/^\/(.+)\/$/, (_, sound: string) => sound.replace("ɡ", "g")));
  return [...new Set(forms)].filter((form) => /[\p{L}\d]/u.test(form));
}

/** Part of a word written alone: a vowel run (`ua`), or a letter with or without one (`x`, `mo`, `the`). */
const PART = /^(?:th|[^aeiou])?[aeiou]*$/;

/**
 * Whether a word tried or in a frame holds a form the sentence names: the word, its part before or after a hyphen, a
 * {@link PART} anywhere in it, or the word less its role letter, with or without its ending or what a seam joins to it.
 */
function holds(word: string, form: string): boolean {
  if (word === form) return true;
  if (form.startsWith("-")) return word.endsWith(form.slice(1));
  if (form.endsWith("-")) return word.startsWith(form.slice(0, -1));
  if (PART.test(form)) return word.includes(form);
  const bare = word.replace(/^(?:bl|gl|th|[^aeiou])(?=[aeiou])/, "");
  return bare === form || (bare.startsWith(form) && /^(?:[lmnr]{0,2}x?|(?:x|th)[aeiou].*)$/.test(bare.slice(form.length)));
}

/** How a group's percent and percentage points are written. */
const WRITTEN_PERCENT = { yo: "%", yu: "%*" } as const;

/** A word's number as written (`+25%` in `zradozayoxunugem`), a free number's or a numeric prefix's. */
function writtenNumber(word: LexWord | undefined): string | undefined {
  const family = word?.family;
  const stem = family?.kind === "number" ? family.stem : family?.kind === "x" ? family.numberStem : undefined;
  return stem && `${stem.marker}${stem.groups.length ? stem.groups.map(({ percent, ...group }) => formatNumberGroup(group) + (percent ? WRITTEN_PERCENT[percent] : "")).join(",") : (stem.digitlessExp ?? "")}`;
}

/** Whether a number as written is one a form names: the same, the start a `-` leaves open (`-0e-`), or a pattern whose `±` is either sign and whose capital is any number (`±0eK`). */
function writesForm(number: string, form: string): boolean {
  if (number === form || (form.endsWith("-") && number.startsWith(form))) return true;
  const pattern = form.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace("±", "[+-]").replace(/[A-Z]/g, "-?\\d+");
  return /[±A-Z]/.test(form) && new RegExp(`^${pattern}$`).test(number);
}

/** What a slot picks out: one root, or a group. */
const isGroup = (slot: WordSlot): boolean => slot.root === undefined && (slot.roots === undefined || slot.roots.length > 1);

/**
 * What is wrong with the claims of one sentence, taken together: a form the sentence names that no word tried and no
 * frame holds, and a sentence about a group whose fills name one root each. A sentence no tool can check is left out.
 */
export function sentenceProblems(claims: readonly Claim[], options: PoolOptions): string[] {
  const tried = claims.filter(isTried);
  if (tried.length === 0) return [];
  const quote = tried[0]!.cite.quote;
  const problems: string[] = [];
  const written = [...new Set(tried.flatMap(framesOf).flatMap(wordsIn))];
  const numbers = (words: readonly (LexWord | undefined)[]) => new Set(words.flatMap((word) => writtenNumber(word) ?? []));
  const lacks = (words: readonly string[], read: ReadonlySet<string>) => (form: string) => !words.some((word) => holds(word, form)) && ![...read].some((number) => writesForm(number, form));
  let missing = formsNamed(quote).filter(lacks(written, new Set()));
  if (missing.length) missing = missing.filter(lacks([], numbers(written.map((text) => frameWord(text, options.tables)))));
  if (missing.length) {
    const fills = tried.flatMap((claim) => claim.fill.flatMap((fill) => fillTries(fill, claimOptions(claim, options))));
    missing = missing.filter(lacks([...new Set(fills.flatMap((t) => t.text.split(" ")))], numbers(fills.flatMap((t) => t.words))));
  }
  if (missing.length) problems.push(`names ${missing.map((form) => `\`${form}\``).join(", ")}, which no frame holds and no word tried is`);
  if (GROUP.test(outsideCode(quote)) && !tried.some((claim) => claim.fill.some((fill) => slotsOf(fill).some(isGroup))))
    problems.push("speaks of a whole group, and every fill of its claims names one root");
  return problems;
}

/** The claims of each sentence, by the quote they share, in file order. */
export function bySentence(claims: readonly FiledClaim[]): FiledClaim[][] {
  const out = new Map<string, FiledClaim[]>();
  for (const filed of claims) {
    const key = `${filed.claim.cite.anchor} ${filed.claim.cite.quote}`;
    const kept = out.get(key);
    if (kept) kept.push(filed);
    else out.set(key, [filed]);
  }
  return [...out.values()];
}
