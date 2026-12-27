// What the truth check asks without `--full` (docs/meta/truth-check.md#truth-run): about 20,000 questions of 586,000, those that
// showed most faults of older solvers. It says nothing of an answer: the full run asks the rest.
import type { Case, Verdict } from "./compare.js";
import { DOES, pairQuestions, type PairQuestion } from "./pair-check.js";
import type { PairSentence, Pairs } from "./pairs.js";
import { FIRST_SEATS, type FiledRule } from "./rules.js";
import { rightAnswer } from "./world.js";

/** Gives a text its number in the draw: the same while the solver stays the same, and another once it changes. */
export type Draw = (text: string) => number;

/** One in how many of the rules' questions whose right answer is *unknown* is asked, of the first way each pattern's gaps are filled. */
export const SAMPLED = 14;

/** The one the draw takes, if there is any. */
const drawn = <T>(all: readonly T[], number: (one: T) => number): T[] => (all.length ? [all.reduce((least, one) => (number(one) < number(least) ? one : least))] : []);

/** The questions asked every day of those the rules give after each other's statements: of the ways of asking a rule after another, one with an answer of its own, *yes*, *no* or a clash; and one in {@link SAMPLED} of the others. */
export function everydayCases(cases: readonly Case[], draw: Draw): Case[] {
  const number = ({ said, asked }: Case) => draw(`${said} ? ${asked}`);
  const definite = Map.groupBy(cases.filter(({ right }) => right.verdict !== "unknown"), ({ statement, question }) => `${statement.rule.says} ? ${question.rule.says}`);
  const asked = new Set([...definite.values()].flatMap((ways) => drawn(ways, number)));
  return cases.filter((one) => asked.has(one) || (one.first && one.right.verdict === "unknown" && number(one) % SAMPLED === 0));
}

/** The right answers after one rule's statement, by the rule's pattern and the question. */
const alone = new Map<string, Verdict>();

function rightAlone({ rule: { says, truth } }: FiledRule, { asked, seats }: PairQuestion): Verdict {
  const key = `${says} ? ${asked}`;
  const known = alone.get(key) ?? rightAnswer({ truth, seats: FIRST_SEATS }, { truth: DOES, seats }).verdict;
  alone.set(key, known);
  return known;
}

/** Whether a question's right answer is this one under every reading. */
const is = (verdict: Verdict) => ({ right }: PairQuestion): boolean => right.length === 1 && right[0] === verdict;

/**
 * The questions asked every day after a pair, none for most pairs of one sentence after another. After a pair that
 * contradicts itself, one, since the solver reports the clash of the sentence with any answer. After one rule inside
 * another, one whose right answer is *no*, and the last whose right answer is *yes*: the solver more often loses what a
 * sentence says last than what it says first. After two sentences, one whose answer neither gives alone: a fault in the
 * others shows in one of the two rules alone, nearly always.
 */
export function everydayQuestions(pair: PairSentence, draw: Draw): PairQuestion[] {
  const questions = pairQuestions(pair);
  const number = ({ asked }: PairQuestion) => draw(`${pair.said} ? ${asked}`);
  if (questions.every(is("clash"))) return questions.slice(0, 1);
  const [yes, no] = [questions.filter(is("yes")), questions.filter(is("no"))];
  if (pair.builds.some(({ how }) => how === "inside")) return [...yes.slice(-1), ...drawn(no, number)];
  const joint = [...yes, ...no].filter((question) => pair.builds.every((build) => build.how === "after" && ![build.first, build.second].some((rule) => question.right[0] === rightAlone(rule, question))));
  return drawn(joint, number);
}

/** The pairs that are asked anything every day. */
export const everydayPairs = (pairs: Pairs, draw: Draw): Pairs => ({ ...pairs, sentences: pairs.sentences.filter((pair) => everydayQuestions(pair, draw).length > 0) });
