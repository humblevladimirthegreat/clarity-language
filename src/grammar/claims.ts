// Runs the claims of the grammar files (grammar-tables.md#claims): what a page's sentence says of the grammar, as data.
//
// `tryClaim` puts each word of a claim's fill (claim-words.ts) in its frame and asks the parser, or the solver for a
// `given` claim. A word the parser refuses is left out when the claim lists the rule that refuses it, and breaks the
// claim otherwise; a rule that leaves no word out fails, so the list can't go stale (`runProblem`). What keeps a claim
// as wide as its sentence is claim-checks.ts's to check, and that it quotes whole sentences `quoteProblem`'s
// (src/lint/claim-sentences.ts).
import { assertNever } from "../assert.js";
import { ConstructionError } from "../parse/enforce.js";
import { plainParse } from "../parse/corpus-parse.js";
import type { ClassifyTables } from "../parse/classify.js";
import { isParseRejection } from "../parse/try-parse.js";
import { unknownWordsWith } from "../parse/unknown-words.js";
import type { LexWord } from "../parse/types.js";
import { frameWord, isGroupPick, kindOf, kindsFor, matchesSlot, pickRoots, type KindOptions, type PoolOptions, type PoolWord } from "./claim-words.js";
import type { Claim, Fill, GrammarFile, WordPick } from "./types.js";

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

/** The picks of a fill, one for each word of its row. */
export const picksOf = (fill: Fill): readonly WordPick[] => (Array.isArray(fill) ? fill : [fill]) as readonly WordPick[];

/** Whether a claim is on groups: one with only slots, none a group, still waits to be moved, and keeps the old rules (a word the first frame refuses is passed over, no limit is checked). */
export const onGroups = (claim: TriedClaim): boolean => claim.fill.flatMap(picksOf).some(isGroupPick);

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
  const kinds = picksOf(fill).map((pick) => kindsFor(pick, options));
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
export const wordsIn = (text: string): string[] => text.split(/\s+/).map((w) => w.replace(/[.?!,]+$/, "")).filter((w) => w !== "" && w !== "…");

/** The roots of a word, by its letters. */
function rootsOf(word: LexWord): string[] {
  const family = word.family;
  if (family.kind === "content") return family.roots;
  return family.kind === "x" ? [...family.leftRoots, ...(family.rightRoots ?? [])] : [];
}

/** The options a claim's kinds are told apart by: the roots its frames hold keep their letters, since a word may point back to one, and so do those its fills name, since the sentence speaks of each. */
export function claimOptions(claim: TriedClaim, options: PoolOptions): KindOptions {
  const read = framesOf(claim).flatMap(wordsIn).map((text) => frameWord(text, options.tables));
  return { ...options, claimRoots: new Set([...read.flatMap((word) => (word ? rootsOf(word) : [])), ...claim.fill.flatMap(picksOf).flatMap(pickRoots)]) };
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
/** The words one rule or one reason leaves out: how many, and the first few. */
export type LeftOut = { count: number; words: string[] };
/**
 * What trying a claim gave: how many fills it was tried on, with the first few, those that break it, each fill that
 * found no word, and the words left out by rule (`leftOut`), by rule in the first of two frames (`first`) and by the
 * reason the solver can't answer them (`unanswered`).
 */
export type ClaimRun = { tried: number; words: string[]; broken: Break[]; empty: string[]; leftOut: Record<string, LeftOut>; first: Record<string, LeftOut>; unanswered: Record<string, LeftOut> };

/** How many words a run keeps to show. */
const SHOWN_WORDS = 6;

const keep = (words: string[], word: string): void => {
  if (words.length < SHOWN_WORDS) words.push(word);
};

/** How a claim's engine answers: the parser on one text, and the solver on a text and a sentence. */
export type Engine = { parse: (text: string) => Outcome; follows?: (given: string, sentence: string) => Outcome };

/** A frame with its gap filled. */
export const filled = (frame: string, words: string): string => frame.replace("…", words);

/** What a fill comes to: it holds, it breaks the claim, or a rule or a reason the claim lists leaves it out. */
type Result = { holds: true } | { breaks: Break } | { leaves: "leftOut" | "first" | "unanswered"; by: string };

/** What the parser's refusal of a text comes to: a word left out when the claim lists the rule. */
function refusal(at: "leftOut" | "first", rules: readonly string[] | undefined, outcome: Outcome & { ok: false }, broken: Break): Result {
  return outcome.by !== undefined && rules?.includes(outcome.by) ? { leaves: at, by: outcome.by } : { breaks: broken };
}

/** What trying one fill of a claim comes to. */
function resultOf(claim: TriedClaim, { text: fill, words }: FillTry, engine: Engine, options: PoolOptions): Result {
  const parsed = (text: string): Result => {
    const outcome = engine.parse(text);
    return outcome.ok ? { holds: true } : refusal("leftOut", claim.leftOut, outcome, { fill, text, why: outcome.why });
  };
  if ("works" in claim) return parsed(filled(claim.works, fill));
  if ("refused" in claim) {
    const text = filled(claim.refused, fill);
    const outcome = engine.parse(text);
    if (outcome.ok) return { breaks: { fill, text, why: "accepted" } };
    return outcome.by === claim.by ? { holds: true } : refusal("leftOut", claim.leftOut, outcome, { fill, text, why: outcome.why });
  }
  if ("worksIn" in claim) {
    const text = filled(claim.worksIn, fill);
    const first = engine.parse(text);
    if (!first.ok && !onGroups(claim)) return { leaves: "first", by: first.why };
    if (!first.ok) return refusal("first", claim.firstLeavesOut, first, { fill, text, why: `${first.why}, by the first frame` });
    return parsed(filled(claim.soWorksIn, fill));
  }
  if ("given" in claim) {
    const given = filled(claim.given, fill);
    const both = parsed(`${given} ${filled(claim.follows, fill)}`);
    if (!("holds" in both) || engine.follows === undefined) return both;
    const outcome = engine.follows(given, filled(claim.follows, fill));
    if (outcome.ok) return both;
    const reason = claim.unanswered?.find((slot) => words.some((word) => matchesSlot(slot, word, options.tables)));
    return reason ? { leaves: "unanswered", by: reason.why } : { breaks: { fill, text: given, why: outcome.why } };
  }
  return assertNever(claim);
}

/**
 * Tries a claim on every kind of word its fills pick out (every word with `options.every`). With no `engine.follows` a
 * claim the solver answers is read by the parser alone, which finds the words its rules leave out.
 */
export function tryClaim(claim: TriedClaim, options: PoolOptions, engine: Engine): ClaimRun {
  const own = claimOptions(claim, options);
  const run: ClaimRun = { tried: 0, words: [], broken: [], empty: [], leftOut: {}, first: {}, unanswered: {} };
  if (claim.fill.length === 0) run.empty.push("the claim has no fill");
  for (const fill of claim.fill) {
    let tried = 0;
    for (const row of fillTries(fill, own)) {
      const result = resultOf(claim, row, engine, own);
      if ("leaves" in result) {
        const left = (run[result.leaves][result.by] ??= { count: 0, words: [] });
        left.count++;
        keep(left.words, row.text);
        continue;
      }
      tried++;
      keep(run.words, row.text);
      if ("breaks" in result) run.broken.push(result.breaks);
    }
    run.tried += tried;
    if (tried === 0) run.empty.push(`${JSON.stringify(fill)} finds no word to try`);
  }
  return run;
}

/** Tries a claim the solver answers: the solver is asynchronous, so each answer is awaited first, then read as a parser's. */
export async function trySolved(claim: SolvedClaim, options: PoolOptions, parse: Engine["parse"], follows: (given: string, sentence: string) => Promise<Outcome>): Promise<ClaimRun> {
  const own = claimOptions(claim, options);
  const answers = new Map<string, Outcome>();
  for (const { text } of claim.fill.flatMap((fill) => fillTries(fill, own))) {
    const given = filled(claim.given, text);
    const sentence = filled(claim.follows, text);
    if (!answers.has(`${given} ${sentence}`) && parse(`${given} ${sentence}`).ok) answers.set(`${given} ${sentence}`, await follows(given, sentence));
  }
  return tryClaim(claim, options, { parse, follows: (given, sentence) => answers.get(`${given} ${sentence}`)! });
}

/** What breaks a claim, by what the engine said, the most words first. */
function breaksText(broken: readonly Break[]): string {
  const by = new Map<string, Break[]>();
  for (const b of broken) by.set(b.why, [...(by.get(b.why) ?? []), b]);
  return [...by]
    .sort((a, b) => b[1].length - a[1].length)
    .map(([why, all]) => `${all.length} by ${why}, as \`${all[0]!.text}\`${all.length > 1 ? ` (${all.slice(1, 4).map((b) => b.fill).join(", ")}${all.length > 4 ? ", …" : ""})` : ""}`)
    .join("; ");
}

/** What is wrong with a claim after a run, as one line; undefined when it holds, or is pending and still false. */
export function runProblem(claim: TriedClaim, run: ClaimRun): string | undefined {
  if (run.empty.length) return `a fill tries nothing: ${run.empty.join("; ")}`;
  const idle = [
    ...(claim.leftOut ?? []).filter((id) => !Object.hasOwn(run.leftOut, id)).map((id) => `\`leftOut\` lists ${id}`),
    ...(("worksIn" in claim && claim.firstLeavesOut) || []).filter((id) => !Object.hasOwn(run.first, id)).map((id) => `\`firstLeavesOut\` lists ${id}`),
    ...(("given" in claim && claim.unanswered) || []).filter(({ why }) => !Object.hasOwn(run.unanswered, why)).map(({ why }) => `\`unanswered\` says "${why}"`),
  ];
  if (idle.length) return `${idle.join(", ")}, which leaves no word out: take it off`;
  if (claim.pending !== undefined) return run.broken.length ? undefined : `is pending and holds (${run.tried} tried): take its \`pending\` off`;
  return run.broken.length ? `${run.broken.length} of ${run.tried} tried break it: ${breaksText(run.broken)}` : undefined;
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
