/**
 * The solver as the claims' answerer (`npm run claims -- --solver`, docs/meta/grammar-tables.md#claims): what `given`
 * says is one turn, and the claim holds when the solver answers *yes* to `follows`, or to `notFollows` the `answer` it
 * names and *yes* after `yesFrom`.
 */
import { invariant } from "../../src/assert.js";
import { frameWord, type PoolOptions } from "../../src/grammar/claim-words.js";
import { claimInputs, claimOptions, fillTries, framesOf, isSolved, parserOutcome, rootsOf, textsOf, trySolved, wordsIn, type Answered, type Outcome, type TriedClaim } from "../../src/grammar/claims.js";
import { buildLog, readQuestion, type Log, type LogParse } from "../../src/interpret/log.js";
import { follows } from "../../src/interpret/solve-questions.js";
import { standingRow } from "../../src/interpret/standing.js";
import { SEVERAL, wholeQuestion } from "../../src/interpret/translate-next-sentence.js";
import type { LeftOut } from "../../src/interpret/translate-types.js";
import type { ClassifyTables } from "../../src/parse/classify.js";
import { parseWithTables } from "../../src/parse/parse-core.js";
import { isParseRejection } from "../../src/parse/try-parse.js";
import type { ParseResult } from "../../src/parse/types.js";
import type { Answerer } from "./claims-run.ts";

/**
 * What the solver's answer to a claim depends on beside its code: what the parser's does, and, since the solver reads a
 * word's dictionary row, each word said as it reads alone and the rows of its roots.
 */
export function solvedInputs(claim: TriedClaim, options: PoolOptions): string {
  const { tables } = options;
  const own = claimOptions(claim, options);
  const said = [...framesOf(claim).flatMap(wordsIn).flatMap((text) => frameWord(text, tables) ?? []), ...claim.fill.flatMap((fill) => fillTries(fill, own)).flatMap(({ words }) => words)];
  const words = [...new Set(said)];
  const roots = [...new Set(words.flatMap(rootsOf))];
  return JSON.stringify([claimInputs(claim, options), words, roots.map((root) => [root, tables.published.get(root), tables.compounds.get(root)])]);
}

/** How many parses {@link lastParses} keeps: the texts of the few questions a claim has open, since a parse is large. */
const PARSES_KEPT = 16;

/**
 * `parseWithTables` that keeps its last parses with no options, a rejection too: the claims ask whether the parser takes
 * `given` and the sentence after it, and the log and the question are then read from the same two texts.
 */
export function lastParses(tables: ClassifyTables): LogParse {
  const kept = new Map<string, ParseResult | Error>();
  return (text, given, options) => {
    if (given !== tables || options) return parseWithTables(text, given, options);
    let parsed = kept.get(text);
    if (!parsed) {
      try {
        parsed = parseWithTables(text, tables);
      } catch (error) {
        if (!isParseRejection(error)) throw error;
        parsed = error;
      }
      if (kept.size >= PARSES_KEPT) kept.delete(kept.keys().next().value!);
      kept.set(text, parsed);
    }
    if (parsed instanceof Error) throw parsed;
    return parsed;
  };
}

/**
 * Whether what the solver left out is only the act of a question or a command, which says nothing more than its answer
 * does. Of two act words the second says how the first sounds, or that the first is not meant, so theirs is left out.
 */
function isAct({ readings }: Log, { reading: id, key }: LeftOut): boolean {
  if (key !== "edge:force") return false;
  const reading = readings.find((r) => r.id === id);
  const acts = reading?.frames.filter((frame) => frame.key === key) ?? [];
  const does = acts.length === 1 ? standingRow(acts[0]!, reading!)?.does : undefined;
  return does === "asked" || does === "directed";
}

/** How many logs a process keeps: the texts of about one claim, since the claims of a sentence often ask of the same texts, one claim after another. */
const LOGS_KEPT = 500;

/** The solver as the claims' answerer; `key` is what it is built from. */
export function bySolver(options: PoolOptions, key: string): Answerer {
  const { tables } = options;
  const parseOnce = lastParses(tables);
  const outcome = parserOutcome(tables, parseOnce);
  /** The parser for one claim, which asks after each text up to three times: for the words its rules leave out, before the solver is asked, and to count. */
  const parser = (): ((text: string) => Outcome) => {
    const read = new Map<string, Outcome>();
    return (text) => {
      const kept = read.get(text) ?? outcome(text);
      read.set(text, kept);
      return kept;
    };
  };
  const logs = new Map<string, Log>();
  /** The log of a text said in one turn, kept for the next claim that asks of it: a question changes no log. */
  const logOf = (given: string): Log => {
    let log = logs.get(given);
    if (!log) {
      log = buildLog([{ speaker: "speaker", at: 0, text: given }], tables, { parse: parseOnce });
      if (logs.size >= LOGS_KEPT) logs.delete(logs.keys().next().value!);
      logs.set(given, log);
    }
    return log;
  };
  /** What the solver says of a sentence after a text said in one turn. The sentence is read after the text, so a pointer in it finds its noun there, and in the same turn, so its *you* and *we* are the text's. */
  const solver = (parse: (text: string) => Outcome, widen: boolean) => async (given: string, sentence: string): Promise<Answered> => {
    // A text with a log is one the parser takes.
    const refused = [...(logs.has(given) ? [] : [given]), `${given} ${sentence}`].map(parse).find((outcome) => !outcome.ok);
    if (refused && !refused.ok) return refused;
    const log = logOf(given);
    const question = wholeQuestion(readQuestion(log, sentence, tables, { speaker: "speaker" }));
    invariant(question, () => `the parser takes ${sentence}, and it holds no sentence`);
    if (question === "several") return { ok: false, why: `the question ${SEVERAL}` };
    const { verdict, left, switches } = await follows(log, question, { lexicon: tables, asker: { turn: 0 }, widen });
    return { verdict, left: [...new Set(left.filter((part) => !isAct(log, part)).map(({ construction }) => construction))], widened: switches.includes("widen") };
  };
  return {
    who: "solver",
    takes: isSolved,
    words: (claim) => textsOf(claim, options),
    run: async (claim, tries) => {
      invariant(isSolved(claim), "the solver was given a claim the parser answers");
      const parse = parser();
      return trySolved(claim, options, parse, solver(parse, claim.widen === true), tries);
    },
    inputs: (claim) => solvedInputs(claim, options),
    key,
  };
}
