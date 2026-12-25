// The truth check's one call to the solver (docs/meta/solver.md#truth-check). No other file of the check imports it.
import { buildLog, readQuestion, type Log } from "../interpret/log.js";
import { follows } from "../interpret/solve-questions.js";
import { wholeQuestion } from "../interpret/translate-next-sentence.js";
import type { ClassifyTables } from "../parse/classify.js";
import type { Ask, Verdict } from "./compare.js";

/** The solver's verdicts as the check compares them: *both* is a clash, and a question it does not take has no answer. */
const VERDICTS: Record<Awaited<ReturnType<typeof follows>>["verdict"], Verdict> = { yes: "yes", no: "no", both: "clash", unknown: "unknown", beyond: "unknown", refused: "unknown" };

/** Says a statement in one turn and asks the solver a question. The last statement's log is kept for the questions after it. */
export function askSolver(tables: ClassifyTables): Ask {
  let last: { said: string; log: Log } | undefined;
  return async (said, asked) => {
    if (last?.said !== said) last = { said, log: buildLog([{ speaker: "speaker", at: 0, text: said }], tables) };
    const { log } = last;
    const { verdict, left } = await follows(log, wholeQuestion(readQuestion(log, asked, tables))!, { lexicon: tables, asker: "speaker" });
    return { verdict: VERDICTS[verdict], left: left.map((l) => `${l.key ?? l.construction}: ${l.reason}`) };
  };
}
