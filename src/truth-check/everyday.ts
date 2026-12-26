// What the truth check asks without `--full` (docs/meta/solver.md#truth-run): the questions that showed nearly every fault of
// older solvers, about a third of them all. It says nothing of an answer: the full run asks the rest.
import type { Case, Verdict } from "./compare.js";
import { DOES, pairQuestions } from "./pair-check.js";
import { carriesOver, type PairSentence } from "./pairs.js";
import { FIRST_SEATS, type FiledRule } from "./rules.js";
import { rightAnswer, type Seats } from "./world.js";

/** One in how many of the other sentence pairs is asked. */
export const SAMPLED = 20;

/** Whether a rule's question after a rule's statement is asked every day: each with a right answer of its own, *yes*, *no* or a clash, and the first of the ways its gaps are filled. */
export const isEverydayCase = ({ right, first }: Case): boolean => first || right.verdict !== "unknown";

/** The right answers after one rule's statement, by the rule's pattern and the question. */
const alone = new Map<string, Verdict>();

function rightAlone({ rule: { says, truth } }: FiledRule, { asked, seats }: { asked: string; seats: Seats }): Verdict {
  const key = `${says} ? ${asked}`;
  const known = alone.get(key) ?? rightAnswer({ truth, seats: FIRST_SEATS }, { truth: DOES, seats }).verdict;
  alone.set(key, known);
  return known;
}

/** Whether two sentences together give an answer that neither gives alone: a clash, or what follows from the two. */
function joint(pair: PairSentence, first: FiledRule, second: FiledRule): boolean {
  return pairQuestions(pair).some((question) => {
    const given = [rightAlone(first, question), rightAlone(second, question)];
    return question.right.some((verdict) => verdict !== "unknown" && !given.includes(verdict));
  });
}

/**
 * Whether a pair is asked every day: each with one rule inside the other; and of one sentence after another, those where
 * the first leaves a frame over the second, those that together give an answer neither gives alone, and one in
 * {@link SAMPLED} of the rest. A fault in any other shows in one of its two rules alone, nearly always. `draw` gives a
 * sentence its number: the same sentences while the solver stays the same, and others once it changes.
 */
export const isEverydayPair = (pair: PairSentence, draw: (said: string) => number): boolean =>
  draw(pair.said) % SAMPLED === 0 || pair.builds.some((build) => build.how === "inside" || carriesOver(build.first, build.second) || joint(pair, build.first, build.second));
