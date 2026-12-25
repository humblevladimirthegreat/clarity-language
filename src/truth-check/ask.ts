// The truth check's calls to the solver (docs/meta/solver.md#truth-check): what follows from a statement, and whether it
// clashes with itself. No other file of the check imports it.
import { buildLog, readQuestion, type Log } from "../interpret/log.js";
import { clashes } from "../interpret/solve.js";
import { follows } from "../interpret/solve-questions.js";
import type { ClassifyTables } from "../parse/classify.js";
import type { Ask, Verdict } from "./compare.js";

/** The solver's verdicts as the check compares them: *both* is a clash, and a question it does not take has no answer. */
const VERDICTS: Record<Awaited<ReturnType<typeof follows>>["verdict"], Verdict> = { yes: "yes", no: "no", both: "clash", unknown: "unknown", beyond: "unknown", refused: "unknown" };

/** Says a statement in one turn and asks the solver a question. The last statement's log is kept for the questions after it. */
export function askSolver(tables: ClassifyTables): Ask {
  let last: { said: string; log: Log; clash: boolean } | undefined;
  return async (said, asked) => {
    if (last?.said !== said) {
      const log = buildLog([{ speaker: "speaker", at: 0, text: said }], tables);
      last = { said, log, clash: (await clashes(log, { lexicon: tables })).clashes.length > 0 };
    }
    const { log, clash } = last;
    const { verdict, left } = await follows(log, readQuestion(log, asked, tables)[0]!, { lexicon: tables, asker: "speaker" });
    return { verdict: VERDICTS[verdict], left: left.map((l) => `${l.key ?? l.construction}: ${l.reason}`), ...(clash ? { clash: true } : {}) };
  };
}
