/**
 * The self-answer check of `npm run sweep` (docs/meta/solver-jobs.md): a statement followed by its own yes/no question
 * should answer *yes*, and its denial followed by the same question *no*. The examples come from the translation
 * accounting walk (`accounting-walk.ts`), which keeps those the translator takes whole.
 */
import { withDenialAfter } from "../forms/word-reads.js";
import type { ClassifyTables } from "../parse/classify.js";
import { isParseRejection } from "../parse/try-parse.js";
import { SERIES } from "../grammar/jobs.generated.js";
import { memberSpelling } from "../forms/set-jobs.js";
import { blankSites } from "./host.js";
import { buildLog, readQuestion } from "./log.js";
import type { SolveVerdict } from "./solve.js";
import { follows } from "./solve-questions.js";
import { wholeQuestion } from "./translate-next-sentence.js";
import { leftWhole } from "./translate-types.js";
import type { Reading, Term } from "./types.js";

/** An example the translator took whole, with its one reading. */
export type WholeExample = { file: string; text: string; reading: Reading };

/** The check: the statement then its question (`asserted`, should be *yes*), or its denial then the question (`denied`, should be *no*). */
export type SelfCheck = "asserted" | "denied";

/**
 * What a question answered: the solver's verdict, `error` when the parser rejected the question, or `left` when the
 * translator left out a reading of the turn before it (a denial that is not taken whole) and the answer is wrong.
 */
export type SelfVerdict = SolveVerdict | "error" | "left";

/** A question that answered wrong: its check, its verdict, the reading's first key. */
export type SelfAnswerMiss = { file: string; text: string; check: SelfCheck; verdict: SelfVerdict; key: string };

/** What the check found: how many examples each check tried, and each miss. */
export type SelfAnswer = { tried: Record<SelfCheck, number>; misses: SelfAnswerMiss[] };

/**
 * The key a miss counts under: the reading's first frame key; for a reading with none, a clause list's join
 * (`joinSeries:and` for `xal`), else `plain`.
 */
export function selfAnswerKey(reading: Reading): string {
  const clauses = reading.claim.clauses;
  const series = clauses?.kind === "list" ? clauses.values["series"] : undefined;
  return reading.frames[0]?.key ?? (series ? `joinSeries:${series}` : "plain");
}

/**
 * True when the reading is a statement with something to ask about: no act word (no `force` frame), and a verb, a
 * clause list, or a subject with a predicate (clause.md). A fragment, a short reply or a turn opened by an act word has
 * no statement to ask about or deny.
 */
export function isStatement(reading: Reading): boolean {
  const { verb, clauses, roles, predicate } = reading.claim;
  return !reading.frames.some((f) => f.family === "force") && (!!verb || !!clauses || (!!roles.subject && predicate.length > 0));
}

/**
 * The statement's yes/no question (questions.md#question): the question act word (`closed.turn`, `yel`) of the inventory
 * of `tables` before the body, which keeps its statement forms; after the call when the turn opens with one
 * (`yalazun yel zazozon veruvol.`).
 */
export function questionOf(text: string, reading: Reading, tables: ClassifyTables): string {
  return beforeBody(text, reading, memberSpelling("closed.turn", "question", tables.inventory));
}

/**
 * The text with `word` before the sentence's body: after the call when the turn opens with one, since a `/y/` word
 * starts a turn before its body (speech-moves.md#turn-y).
 */
export function beforeBody(text: string, reading: Reading, word: string): string {
  const call = new Set<string>(reading.frames.filter((f) => f.key === "edge:vocative").flatMap((f) => f.words.map((w) => w.raw)));
  const words = text.trim().split(/\s+/);
  let at = 0;
  while (at < words.length - 1 && call.has(words[at]!)) at++;
  words.splice(at, 0, word);
  return words.join(" ");
}

/** Hinges whose clause stays asserted, so a denied outcome under them still denies the question (causation.md). */
const ASSERTING_HINGES: ReadonlySet<string> = new Set(["because", "although"]);

/**
 * Whether the reading has a frame under which a denial does not deny the question: MAY (*may not* leaves *may*
 * open), a hinge other than *because* or *although* (a denied outcome of *if* claims nothing for the plain one), a
 * universal with no member (in the check's one-turn log, *every … not* says nothing of any one), and a likelihood.
 */
function denialUndecided(reading: Reading): boolean {
  const memberless = (t: Term | undefined) => t?.kind === "list" && t.values["series"] === SERIES.everythingBut && t.members.length === 0;
  const roles = Object.values(reading.claim.roles) as (Term | undefined)[];
  return reading.frames.some(
    (f) =>
      f.key.startsWith("overlay:may:") ||
      (f.key === "overlay:clause_hinge:stance" && !ASSERTING_HINGES.has(String(f.values["gloss"]))) ||
      (f.key === "joinSeries:everythingBut" && roles.some(memberless)) ||
      f.key === "lexReading:number:stance",
  );
}

/**
 * The statement's denial (joins.md#negation-u): `vul` after the verb, which denies the act and leaves the rest
 * standing (`zazozon vowurol vul.`). Undefined when the verb is not one word, or its word is not once in the text: a
 * verb list closed with `u` reads *neither*, not the denial. The round trip's variants take it as it is.
 */
export function denialOf(text: string, reading: Reading, tables: ClassifyTables): string | undefined {
  const verb = reading.claim.verb;
  return verb?.kind === "thing" ? withDenialAfter(text, verb.head, tables.inventory) : undefined;
}

/**
 * The denial the check's denied half tries: `denialOf`, but none under a frame a denial does not deny the question
 * under (`denialUndecided`). The check skips the half there rather than expect `unknown`, which would pin the answers
 * of rows it is not about.
 */
export function checkedDenialOf(text: string, reading: Reading, tables: ClassifyTables): string | undefined {
  return denialUndecided(reading) ? undefined : denialOf(text, reading, tables);
}

/**
 * One question after one turn, in a fresh log: the verdict (`SelfVerdict`; `want` is the right one), undefined when the
 * parser rejects the turn alone (an example the corpus reads only in its context) or its question asks for a blank. The question is asked in
 * the turn's place (`SolveOptions.asker`), so its *I*, *you* and *we* are the turn's,
 * but it reads as a turn of its own, so no frame the turn carries (a holder, a supposition) carries into it.
 */
async function ask(turn: string, question: string, want: SolveVerdict, tables: ClassifyTables): Promise<SelfVerdict | undefined> {
  const log = buildLog([{ speaker: "speaker", at: 0, text: turn }], tables);
  if (log.rejected.length || !log.readings.length) return undefined;
  let read: ReturnType<typeof wholeQuestion>;
  try {
    read = wholeQuestion(readQuestion(log, question, tables));
    // fallback: a question the parser rejects is reported, as a miss with verdict `error`
  } catch (error) {
    if (!isParseRejection(error)) throw error;
    return "error";
  }
  if (!read || read === "several") return "error";
  // `har` after `yel` asks *when?* (fill-ask-jobs.md#when), so the statement has no yes/no question of its own.
  if (blankSites(read.claim).length) return undefined;
  const answer = await follows(log, read, { lexicon: tables, asker: { turn: 0 } });
  if (answer.verdict === want) return want;
  const turnIds = new Set(log.readings.map((r) => r.id));
  return answer.left.some((l) => leftWhole(l) && turnIds.has(l.reading)) ? "left" : answer.verdict;
}

/** Run both checks over each statement among the examples. */
export async function checkSelfAnswer(examples: readonly WholeExample[], tables: ClassifyTables): Promise<SelfAnswer> {
  const out: SelfAnswer = { tried: { asserted: 0, denied: 0 }, misses: [] };
  for (const { file, text, reading } of examples) {
    if (!isStatement(reading)) continue;
    const question = questionOf(text, reading, tables);
    const key = selfAnswerKey(reading);
    const asserted = await ask(text, question, "yes", tables);
    if (asserted === undefined) continue;
    out.tried.asserted++;
    if (asserted !== "yes") out.misses.push({ file, text, check: "asserted", verdict: asserted, key });
    const denial = checkedDenialOf(text, reading, tables);
    const denied = denial === undefined ? undefined : await ask(denial, question, "no", tables);
    if (denied === undefined) continue;
    out.tried.denied++;
    if (denied !== "no") out.misses.push({ file, text, check: "denied", verdict: denied, key });
  }
  return out;
}
