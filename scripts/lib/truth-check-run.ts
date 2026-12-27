/**
 * The run of the truth check (`npm run truth-check`, docs/meta/truth-check.md#truth-check) and the solver's answers it keeps.
 * The answers to the questions after a rule's statement are kept for that rule, under a key of the statement and what
 * the solver is built from (`solverKey`). So a changed rule runs alone, said and asked; a changed `truth` asks nothing,
 * since the counting is done again in every run; and a change to the solver runs every rule. The answers after a pair's
 * sentence are kept the same way, so a changed rule runs the pairs it is in and no others.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import type { GrammarFile } from "../../src/grammar/types.js";
import type { ClassifyTables } from "../../src/parse/classify.js";
import { casesOf, checkCases, type Ask, type Case, type Found, type Reply } from "../../src/truth-check/compare.js";
import type { Draw } from "../../src/truth-check/everyday.js";
import { checkPair, type PairAnswers, type PairQuestion } from "../../src/truth-check/pair-check.js";
import { refusalOf, type Pairs, type PairSentence } from "../../src/truth-check/pairs.js";
import { FILLERS, type FiledRule } from "../../src/truth-check/rules.js";
import { builtFrom, hash } from "./claims-run.ts";

/** Where the solver's answer to a text starts: the check's one call, and the tables it reads the text with. */
const SOLVER_ENTRIES = ["src/truth-check/ask.ts", "src/parse/default-tables.ts"] as const;

/** The roots of the words the truth rules' gaps are filled with. */
const isFiller = (word: string): boolean => FILLERS.some((filler) => filler.includes(word));

/** What the solver's answers are built from: its code and the rows, the dictionary rows of the words a check says (`said`, the truth check's by default), and the Clingo package. */
export function solverKey(root: string, files: readonly GrammarFile[], tables: ClassifyTables, said: (root: string) => boolean = isFiller): string {
  const { dependencies } = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { dependencies: Record<string, string> };
  const words = [...tables.published].filter(([word]) => said(word));
  return hash(JSON.stringify([builtFrom(SOLVER_ENTRIES, root, files), words, dependencies["clingo-wasm"]]));
}

/** The kept answers: by the key of a statement, the solver's reply to each question. */
export type Kept = Record<string, Record<string, Reply>>;

export type TruthRun = { asked: number; kept: number; differences: Found[]; gaps: Found[]; answers: Kept };

/** The kept answers `before` with those of `answers` added, statement by statement. */
export function addKept(before: Kept, answers: Kept): Kept {
  const merged = Object.entries(answers).map(([key, replies]) => [key, { ...before[key], ...replies }]);
  return { ...before, ...Object.fromEntries(merged) };
}

/** The draw of the everyday questions: a change to what the solver is built from draws others. */
export const drawOf = (solver: string): Draw => (text) => parseInt(hash(solver + text).slice(0, 8), 16);

/** The kept answers after the sentences `said`, under what the solver is built from now: what a run that asks fewer questions than the full one still keeps of the last run's. */
export function keptOf(before: Kept, solver: string, said: Iterable<string>): Kept {
  const out: Kept = {};
  for (const text of said) {
    const key = hash(solver + text);
    if (before[key]) out[key] = before[key];
  }
  return out;
}

/** Asks the solver where no answer is kept under the statement's key, and counts both. */
export function keeping(ask: Ask, solver: string, before: Kept) {
  const out = { asked: 0, kept: 0, answers: {} as Kept };
  const keep: Ask = async (said, asked) => {
    const key = hash(solver + said);
    const old = before[key]?.[asked];
    const reply = old ?? (await ask(said, asked));
    out[old ? "kept" : "asked"]++;
    (out.answers[key] ??= {})[asked] = reply;
    return reply;
  };
  return { out, keep };
}

/** Whether a case says or asks a rule of one of the rows. */
export const ofRows = (rows: readonly string[]) => ({ statement, question }: Case): boolean => rows.includes(statement.row) || rows.includes(question.row);

/** Every question the rules give after each rule's statement; with `wanted`, only the cases it takes. */
export const casesOfAll = (rules: readonly FiledRule[], wanted: (one: Case) => boolean = () => true): Case[] => rules.flatMap((statement) => casesOf(statement, rules).filter(wanted));

/** Asks the cases, the solver only where no answer is kept. */
export async function runTruthCheck(cases: readonly Case[], ask: Ask, solver: string, before: Kept): Promise<TruthRun> {
  const { out, keep } = keeping(ask, solver, before);
  const { differences, gaps } = await checkCases(cases, keep);
  return { ...out, differences, gaps };
}

export type PairRun = PairAnswers & {
  asked: number;
  kept: number;
  answers: Kept;
  /** How many sentences the parser refused, by rejection, and how many it took. */
  refused: Map<string, number>;
  said: number;
};

/** The pairs whose sentence `list` names, one a line, and the lines that are no pair's sentence. */
export function pairsSaying(pairs: Pairs, list: string): { pairs: Pairs; unknown: string[] } {
  const wanted = new Set(list.split("\n").map((line) => line.trim()).filter(Boolean));
  const sentences = pairs.sentences.filter(({ said }) => wanted.delete(said));
  return { pairs: { ...pairs, sentences }, unknown: [...wanted] };
}

/** Asks the questions `of` gives after every pair the parser accepts, all of them by default, the solver only where no answer is kept. */
export async function runPairs(pairs: Pairs, parse: (text: string) => string | undefined, ask: Ask, solver: string, before: Kept, of?: (pair: PairSentence) => readonly PairQuestion[]): Promise<PairRun> {
  const { out, keep } = keeping(ask, solver, before);
  const found: PairAnswers = { differences: [], gaps: [], questions: [] };
  const refused = new Map<string, number>();
  for (const pair of pairs.sentences) {
    const why = refusalOf(pair, parse);
    if (why) {
      refused.set(why, (refused.get(why) ?? 0) + 1);
      continue;
    }
    const { differences, gaps, questions } = await checkPair(pair, keep, of?.(pair));
    found.differences.push(...differences);
    found.gaps.push(...gaps);
    found.questions.push(...questions);
  }
  return { ...out, ...found, refused, said: pairs.sentences.length - [...refused.values()].reduce((sum, n) => sum + n, 0) };
}
