// The truth check's calls to the solver (docs/meta/truth-check.md#truth-check): what follows from a statement, and whether it
// clashes with itself. No other file of the check imports it.
import { buildLog, readQuestion, type Log } from "../interpret/log.js";
import { clashes } from "../interpret/solve.js";
import { follows } from "../interpret/solve-questions.js";
import type { ClassifyTables } from "../parse/classify.js";
import type { Ask, Verdict } from "./compare.js";

/** The solver's verdicts as the check compares them: *both* is a clash, and a question it does not take has no answer. */
const VERDICTS: Record<Awaited<ReturnType<typeof follows>>["verdict"], Verdict> = { yes: "yes", no: "no", both: "clash", unknown: "unknown", beyond: "unknown", refused: "unknown" };

/**
 * Who says the statement and asks: a person by name, so that a closed list of other names shuts them out, as the small
 * worlds keep the speaker apart from the people a pattern names. No pattern's word is this name (`fillPattern`, rules.ts).
 */
const SPEAKER = "olowon";

/** Says a statement in one turn and asks the solver a question. A word built on a kind says that kind too, as the pages
 * have it (`widen`). The last statement's log is kept for the questions after it. Without `clash`, no reply says whether
 * the statement clashes with itself, which takes the solver as long as the question. */
export function askSolver(tables: ClassifyTables, { clash: asksClash = true }: { clash?: boolean } = {}): Ask {
  let last: { said: string; log: Log; clash: boolean } | undefined;
  const ask: Ask = async (said, asked) => {
    if (last?.said !== said) {
      const log = buildLog([{ speaker: SPEAKER, at: 0, text: said }], tables);
      last = { said, log, clash: asksClash && (await clashes(log, { lexicon: tables, widen: true })).clashes.length > 0 };
    }
    const { log, clash } = last;
    const { verdict, left } = await follows(log, readQuestion(log, asked, tables)[0]!, { lexicon: tables, widen: true, asker: SPEAKER });
    return { verdict: VERDICTS[verdict], left: left.map((l) => `${l.key ?? l.construction}: ${l.reason}`), ...(clash ? { clash: true } : {}) };
  };
  // A run asks for minutes in several processes, so a throw says which sentence it is of.
  return (said, asked) => ask(said, asked).catch((error: unknown) => {
    throw new Error(`the solver throws on \`${said}\` ? \`${asked}\``, { cause: error });
  });
}
