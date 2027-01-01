// Runs the claims of the grammar files (grammar-tables.md#claims): what a page's sentence says of the grammar, as data.
//
// `tryClaim` puts each word of a claim's fill (claim-words.ts) in its frame and asks the parser, or the solver for a
// `given` claim, which says what follows from a text or what does not. A word the parser refuses is left out when the claim lists the rule that refuses it, and breaks the
// claim otherwise; a rule that leaves no word out fails, so the list can't go stale (`runProblem`). What keeps a claim
// as wide as its sentence is claim-checks.ts's to check, and that it quotes whole sentences `quoteProblem`'s
// (src/lint/claim-sentences.ts).
import { assertNever, invariant } from "../assert.js";
import { memberJobs, memberText } from "../forms/set-jobs.js";
import { scanWordTokens } from "../forms/span-scan.js";
import { WordParseError } from "../forms/word.js";
import { ConstructionError } from "../parse/enforce.js";
import { plainParse } from "../parse/corpus-parse.js";
import type { ClassifyTables } from "../parse/classify.js";
import { isParseRejection } from "../parse/try-parse.js";
import { unknownWordsWith } from "../parse/unknown-words.js";
import type { LexWord, ParseResult } from "../parse/types.js";
import { frameWord, kindOf, kindsFor, matchesSlot, pickRoots, type KindOptions, type PoolOptions, type PoolWord } from "./claim-words.js";
import type { GrammarFile } from "./types.js";
import type { Claim, Fill, WordFault, WordPick } from "./claim-types.js";

/** A claim and the grammar file that holds it. */
export type FiledClaim = { file: string; claim: Claim };

/** A claim that is tried on words. */
export type TriedClaim = Exclude<Claim, { untestable: string }>;

/** A claim the solver answers. */
export type SolvedClaim = Extract<Claim, { given: string }>;

/** Every claim of the files, in file order. */
export const claimsOf = (files: readonly GrammarFile[]): FiledClaim[] => files.flatMap((file) => (file.claims ?? []).map((claim) => ({ file: file.file, claim })));

export const isTried = (claim: Claim): claim is TriedClaim => !("untestable" in claim);

/** Whether the solver answers the claim; `npm run claims -- --solver` tries these, and `npm run claims` the rest. */
export const isSolved = (claim: Claim): claim is SolvedClaim => "given" in claim;

/** What an engine says of a text: it holds, or why not (`by`, the rejection id the parser gives; `fault`, the word it refuses with none, and why). */
export type Outcome = { ok: true } | { ok: false; by?: string; fault?: { by: WordFault; word: string }; why: string };

/** Whether the parser accepts a text, every word of it in the dictionary; a crash is thrown on. `parse` is how the text is parsed, for a caller that reads the parse too. */
export function parserOutcome(tables: ClassifyTables, parse: (text: string, tables: ClassifyTables) => ParseResult = plainParse): (text: string) => Outcome {
  return (text) => {
    try {
      const unknown = unknownWordsWith(parse(text, tables), tables);
      if (unknown.length === 0) return { ok: true };
      return { ok: false, why: "a word the dictionary lacks", ...(unknown.length === 1 ? { fault: { by: "notInDictionary", word: unknown[0]!.raw } } : {}) };
    } catch (error) {
      if (!isParseRejection(error)) throw error;
      if (error instanceof ConstructionError) return { ok: false, by: error.rejection, why: error.rejection };
      return { ok: false, why: "no rejection id", ...(error instanceof WordParseError && error.word !== undefined ? { fault: { by: "noWord", word: error.word } } : {}) };
    }
  };
}

/** One fill as tried: the words in the gap, their kinds, and how the words read alone. */
export type FillTry = { text: string; kind: string; words: LexWord[] };

/** What trying a claim reads of one fill: the words in the gap, and how they read alone where the claim has an `unanswered`. */
export type TriedText = { text: string; words?: LexWord[] };

/** The picks of a fill, one for each word of its row. */
export const picksOf = (fill: Fill): readonly WordPick[] => (Array.isArray(fill) ? fill : [fill]) as readonly WordPick[];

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
  if ("follows" in claim) return [claim.given, claim.follows];
  if ("notFollows" in claim) return [claim.given, claim.notFollows, claim.yesFrom];
  return assertNever(claim);
}

/** The words of a text, its sentence marks and the gap left out. */
export const wordsIn = (text: string): string[] => text.split(/\s+/).map((w) => w.replace(/[.?!,]+$/, "")).filter((w) => w !== "" && w !== "…");

/** The roots of a word, by its letters. */
export function rootsOf(word: LexWord): string[] {
  const family = word.family;
  if (family.kind === "content") return family.roots;
  return family.kind === "x" ? [...family.leftRoots, ...(family.rightRoots ?? [])] : [];
}

/** The options a claim's kinds are told apart by: the roots its frames hold keep their letters, since a word may point back to one, and so do those its fills name, since the sentence speaks of each. */
export function claimOptions(claim: TriedClaim, options: PoolOptions): KindOptions {
  const read = framesOf(claim).flatMap(wordsIn).map((text) => frameWord(text, options.tables));
  return { ...options, claimRoots: new Set([...read.flatMap((word) => (word ? rootsOf(word) : [])), ...claim.fill.flatMap(picksOf).flatMap(pickRoots)]), beforeX: framesOf(claim).some((frame) => frame.includes("…x")) };
}

/** The words a claim tries, a list for each of its fills. */
export function triesOf(claim: TriedClaim, options: PoolOptions): FillTry[][] {
  const own = claimOptions(claim, options);
  return claim.fill.map((fill) => fillTries(fill, own));
}

/**
 * {@link triesOf}, cut down to what trying the claim reads ({@link TriedText}), for a message to another process: a word's
 * reading and its kind take some fifty times the room of its text.
 */
export function textsOf(claim: TriedClaim, options: PoolOptions): TriedText[][] {
  const readsWords = "given" in claim && claim.unanswered !== undefined;
  return triesOf(claim, options).map((row) => row.map(({ text, words }) => (readsWords ? { text, words } : { text })));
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
 * reason the solver can't answer them (`unanswered`). `fault` is the word of the frame a claim by a `WordFault` found at fault, and `widened` says that some answer needed the claim's `widen`.
 */
export type ClaimRun = { tried: number; words: string[]; broken: Break[]; empty: string[]; leftOut: Record<string, LeftOut>; first: Record<string, LeftOut>; unanswered: Record<string, LeftOut>; fault?: string; widened?: true };

/** How many words a run keeps to show. */
const SHOWN_WORDS = 6;

const keep = (words: string[], word: string): void => {
  if (words.length < SHOWN_WORDS) words.push(word);
};

/** What the solver says of a sentence after a text: its verdict (`SolveVerdict`) and the constructions of the text it left out, but for the act of a question or a command, which claims nothing, or why one of them is no sentence. `widened`: the verdict needed the `widen` switch. */
export type Answered = { verdict: string; left: readonly string[]; widened?: boolean } | (Outcome & { ok: false });

/** How a claim's engine answers: the parser on one text, and the solver on a text and a sentence. */
export type Engine = { parse: (text: string) => Outcome; solve?: (given: string, sentence: string) => Answered };

/** A gap of a frame, with the ending it puts on the fill's word, by its job, where it names one (`…-resume`). */
const GAP = /…(?:-([A-Za-z]+))?/g;
const ENDINGS = "parser.WORD_ENDING_CONSTRUCTIONS";

/** The letters of the ending a gap names, in any case, since the word scanner lowercases a frame. */
function endingOf(job: string): string {
  const named = memberJobs(ENDINGS).find((ending) => ending.toLowerCase() === job.toLowerCase());
  invariant(named, () => `…-${job} names no ending by its job (${memberJobs(ENDINGS).join(", ")})`);
  return memberText(ENDINGS, named);
}

/** A word on another ending, in place of the one after its last vowel; a plural `-x` stays (`zowalx` → `zowarx`). */
function onAnother(word: string, job: string): string {
  const [, stem, plural] = /^(\S*[aeiou])[^aeiou\s]+?(x?)$/.exec(word) ?? []; // fallback: the fill is no one word with an ending
  invariant(stem !== undefined, () => `…-${job} puts an ending on one word, and the gap holds "${word}"`);
  return stem + endingOf(job) + plural;
}

/** A frame with its gap filled. A gap that stands twice takes the same words, and one that names an ending (`…-resume`) the same word on that ending. */
export const filled = (frame: string, words: string): string => frame.replace(GAP, (_, job?: string) => (job === undefined ? words : onAnother(words, job)));

/** A frame as a page writes it, the ending of a gap by its letters (`…-r` for `…-resume`). */
export const spelledFrame = (frame: string): string => frame.replace(GAP, (gap, job?: string) => (job === undefined ? gap : `…-${endingOf(job)}`));

/** The words that the gaps with an ending make of a fill of a claim. */
export const wordsOnEndings = (claim: TriedClaim, words: string): string[] => framesOf(claim).flatMap((frame) => [...frame.matchAll(GAP)]).flatMap(([, job]) => (job === undefined ? [] : [onAnother(words, job)]));

/** A word of a frame: which it is, and how the frame writes it. */
type FramePlace = { at: string; word: string };

/** What a fill comes to: it holds (`fault`, by the fault of that word; `widened`, by a step the claim's `widen` allows), it breaks the claim, or a rule or a reason the claim lists leaves it out. */
type Result = { holds: true; fault?: FramePlace; widened?: boolean } | { breaks: Break } | { leaves: "leftOut" | "first" | "unanswered"; by: string };

/** What the parser's refusal of a text comes to: a word left out when the claim lists the rule. */
function refusal(at: "leftOut" | "first", rules: readonly string[] | undefined, outcome: Outcome & { ok: false }, broken: Break): Result {
  return outcome.by !== undefined && rules?.includes(outcome.by) ? { leaves: at, by: outcome.by } : { breaks: broken };
}

/** The word of a frame that a word of the text, by its number, comes from. A gap may hold several words, so it says which of them too. */
function framePlace(frame: string, fill: string, nth: number, { tables }: PoolOptions): FramePlace {
  let from = 0;
  for (const [i, word] of scanWordTokens(frame, tables.inventory).entries()) {
    const count = scanWordTokens(filled(word, fill), tables.inventory).length;
    if (nth < from + count) return { at: `${i} ${nth - from}`, word };
    from += count;
  }
  throw new Error(`${frame} with ${fill} has no word ${nth}`);
}

/**
 * What the parser's refusal of a text comes to in a claim by a {@link WordFault}: it holds when that is the fault of one
 * word and every other is a word on its own, so that a slip elsewhere in the frame breaks it. A text the dictionary
 * lacks one word of has parsed, so its other words need no look.
 */
function faultResult(claim: Extract<TriedClaim, { refused: string }>, fill: string, outcome: Outcome & { ok: false }, engine: Engine, options: PoolOptions): Result {
  const text = filled(claim.refused, fill);
  const { fault } = outcome;
  if (fault?.by !== claim.by) return refusal("leftOut", claim.leftOut, outcome, { fill, text, why: fault?.by === "noWord" ? `${fault.word}, which is no word` : outcome.why });
  const words = scanWordTokens(text, options.tables.inventory);
  // A written span is no word of the lists, so the parser says whether one is a word.
  const isWord = (word: string) => frameWord(word, options.tables) !== undefined || engine.parse(word).ok;
  const faulty = [...words.keys()].filter((nth) => words[nth] === fault.word || (fault.by === "noWord" && !isWord(words[nth]!)));
  if (faulty.length !== 1 || words[faulty[0]!] !== fault.word) return { breaks: { fill, text, why: `the fault of ${faulty.length ? faulty.map((nth) => words[nth]).join(" and ") : `${fault.word}, inside another word`}, not of one word` } };
  return { holds: true, fault: framePlace(claim.refused, fill, faulty[0]!, options) };
}

/** What a claim asks the solver with one fill: each text and sentence, the claim's own first. */
function questionsOf(claim: SolvedClaim, fill: string): [given: string, sentence: string][] {
  const sentence = filled("follows" in claim ? claim.follows : claim.notFollows, fill);
  const from = "follows" in claim ? [claim.given] : [claim.given, claim.yesFrom];
  return from.map((frame) => [filled(frame, fill), sentence]);
}

/** Why the solver's answer is not the one `wanted`, or undefined when it is. An *unknown* that leaves out part of the text is none: what was left out might have said more. */
function wrongAnswer(said: Answered, wanted: "yes" | "no" | "unknown"): string | undefined {
  if (!("verdict" in said)) return said.why;
  if (said.verdict !== wanted) return `the solver says ${said.verdict}${wanted === "yes" ? "" : `, not ${wanted}`}`;
  return wanted === "unknown" && said.left.length > 0 ? `the solver says unknown, and left out ${said.left.join(", ")}` : undefined;
}

/** Whether the solver's answer goes against what a claim says: only a slot that `says` *no* excuses such a word, and only where the claim says that a sentence follows. */
const isAgainst = (said: Answered, claim: SolvedClaim): boolean =>
  "verdict" in said && ("notFollows" in claim ? said.verdict === "yes" || said.verdict === "both" || (said.verdict === "no" && claim.answer === "unknown") : said.verdict === "no");

/** What the solver's answers to one fill of a claim come to. */
function solvedResult(claim: SolvedClaim, { text: fill, words }: TriedText, solve: NonNullable<Engine["solve"]>, options: PoolOptions): Result {
  const [[given, sentence], guard] = questionsOf(claim, fill) as [[string, string], [string, string]?];
  const said = solve(given, sentence);
  const wrong = wrongAnswer(said, "follows" in claim ? "yes" : claim.answer);
  const guarded = guard && solve(...guard);
  const unread = guarded && wrongAnswer(guarded, "yes");
  const why = wrong ?? (unread && `${unread} where \`yesFrom\` must give yes`);
  if (why === undefined) return { holds: true, widened: [said, guarded].some((answer) => answer && "verdict" in answer && answer.widened) };
  const against = isAgainst(said, claim);
  const reason = claim.unanswered?.find((slot) => {
    invariant(words, () => `${given}: the words of a claim with an \`unanswered\` came without their readings`);
    return against === ("follows" in claim && slot.says === "no") && words.some((word) => matchesSlot(slot, word, options.tables));
  });
  return reason ? { leaves: "unanswered", by: reason.why } : { breaks: { fill, text: wrong === undefined ? guard![0] : given, why } };
}

/** What trying one fill of a claim comes to. */
function resultOf(claim: TriedClaim, row: TriedText, engine: Engine, options: PoolOptions): Result {
  const fill = row.text;
  const parsed = (text: string): Result => {
    const outcome = engine.parse(text);
    return outcome.ok ? { holds: true } : refusal("leftOut", claim.leftOut, outcome, { fill, text, why: outcome.why });
  };
  if ("works" in claim) return parsed(filled(claim.works, fill));
  if ("refused" in claim) {
    const text = filled(claim.refused, fill);
    const outcome = engine.parse(text);
    if (outcome.ok) return { breaks: { fill, text, why: "accepted" } };
    if (claim.by === "noWord" || claim.by === "notInDictionary") return faultResult(claim, fill, outcome, engine, options);
    return outcome.by === claim.by ? { holds: true } : refusal("leftOut", claim.leftOut, outcome, { fill, text, why: outcome.why });
  }
  if ("worksIn" in claim) {
    const text = filled(claim.worksIn, fill);
    const first = engine.parse(text);
    if (!first.ok) return refusal("first", claim.firstLeavesOut, first, { fill, text, why: `${first.why}, by the first frame` });
    return parsed(filled(claim.soWorksIn, fill));
  }
  if ("given" in claim) {
    const read = questionsOf(claim, fill).map((question) => parsed(question.join(" ")));
    return read.find((result) => !("holds" in result)) ?? (engine.solve ? solvedResult(claim, row, engine.solve, options) : { holds: true });
  }
  return assertNever(claim);
}

/**
 * Tries a claim on every kind of word its fills pick out (every word with `options.every`). With no `engine.solve` a
 * claim the solver answers is read by the parser alone, which finds the words its rules leave out. `tries` holds the
 * claim's words when they are found already ({@link triesOf}).
 */
export function tryClaim(claim: TriedClaim, options: PoolOptions, engine: Engine, tries: readonly TriedText[][] = triesOf(claim, options)): ClaimRun {
  const own = claimOptions(claim, options);
  const run: ClaimRun = { tried: 0, words: [], broken: [], empty: [], leftOut: {}, first: {}, unanswered: {} };
  if (claim.fill.length === 0) run.empty.push("the claim has no fill");
  let fault: FramePlace | undefined;
  for (const [at, fill] of claim.fill.entries()) {
    let tried = 0;
    for (const row of tries[at]!) {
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
      if (!("holds" in result)) continue;
      if (result.widened) run.widened = true;
      if (!result.fault) continue;
      fault ??= result.fault;
      if (result.fault.at !== fault.at) run.broken.push({ fill: row.text, text: filled(framesOf(claim)[0]!, row.text), why: `the fault of ${result.fault.word}, and of ${fault.word} with other words` });
    }
    run.tried += tried;
    if (tried === 0) run.empty.push(`${JSON.stringify(fill)} finds no word to try`);
  }
  return fault ? { ...run, fault: fault.word } : run;
}

/** How many questions of a claim are asked at once: Clingo runs in a worker, so one question's texts are read while it solves another's. */
const ASKED_AT_ONCE = 8;

/** Tries a claim the solver answers: the solver is asynchronous, so each answer is awaited first, then read as a parser's. */
export async function trySolved(claim: SolvedClaim, options: PoolOptions, parse: Engine["parse"], solve: (given: string, sentence: string) => Promise<Answered>, tries: readonly TriedText[][] = triesOf(claim, options)): Promise<ClaimRun> {
  const answers = new Map<string, Answered>();
  const asked = new Set<string>();
  const open = new Set<Promise<void>>();
  for (const { text } of tries.flat()) {
    const questions = questionsOf(claim, text);
    if (!questions.every((question) => parse(question.join(" ")).ok)) continue;
    for (const question of questions) {
      const key = question.join("\n");
      if (asked.has(key)) continue;
      asked.add(key);
      const asking = solve(...question).then((answer) => {
        answers.set(key, answer);
        open.delete(asking);
      });
      open.add(asking);
      if (open.size >= ASKED_AT_ONCE) await Promise.race(open);
    }
  }
  await Promise.all(open);
  return tryClaim(claim, options, { parse, solve: (...question) => answers.get(question.join("\n"))! }, tries);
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
  if ("given" in claim && claim.widen && !run.widened && !run.broken.length) return "`widen` is on, and no answer needs it: take it off";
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
