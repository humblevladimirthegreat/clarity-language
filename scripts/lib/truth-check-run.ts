/**
 * The run of the truth check (`npm run truth-check`, docs/meta/solver.md#truth-check) and the solver's answers it keeps.
 * The answers to the questions after a rule's statement are kept for that rule, under a key of the statement and what
 * the solver is built from (`solverKey`). So a changed rule runs alone, said and asked; a changed `truth` asks nothing,
 * since the counting is done again in every run; and a change to the solver runs every rule.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import type { GrammarFile } from "../../src/grammar/types.js";
import type { ClassifyTables } from "../../src/parse/classify.js";
import { checkRules, type Ask, type Found, type Reply } from "../../src/truth-check/compare.js";
import { FILLERS, type FiledRule } from "../../src/truth-check/rules.js";
import { builtFrom, hash } from "./claims-run.ts";

/** Where the solver's answer to a text starts: the check's one call, and the tables it reads the text with. */
const SOLVER_ENTRIES = ["src/truth-check/ask.ts", "src/parse/default-tables.ts"] as const;

/** What the solver's answers are built from: its code and the rows, the dictionary rows of the words the check says, and the Clingo package. */
export function solverKey(root: string, files: readonly GrammarFile[], tables: ClassifyTables): string {
  const { dependencies } = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { dependencies: Record<string, string> };
  const words = [...tables.published].filter(([word]) => FILLERS.some((filler) => filler.includes(word)));
  return hash(JSON.stringify([builtFrom(SOLVER_ENTRIES, root, files), words, dependencies["clingo-wasm"]]));
}

/** The kept answers: by the key of a statement, the solver's reply to each question. */
export type Kept = Record<string, Record<string, Reply>>;

export type TruthRun = { asked: number; kept: number; differences: Found[]; gaps: Found[]; answers: Kept };

/** Asks every question the rules give after each rule's statement, the solver only where no answer is kept. */
export async function runTruthCheck(rules: readonly FiledRule[], ask: Ask, solver: string, before: Kept): Promise<TruthRun> {
  const out: TruthRun = { asked: 0, kept: 0, differences: [], gaps: [], answers: {} };
  const keep: Ask = async (said, asked) => {
    const key = hash(solver + said);
    const old = before[key]?.[asked];
    const reply = old ?? (await ask(said, asked));
    out[old ? "kept" : "asked"]++;
    (out.answers[key] ??= {})[asked] = reply;
    return reply;
  };
  const { differences, gaps } = await checkRules(rules, rules, keep);
  return { ...out, differences, gaps };
}
