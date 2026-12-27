// How the solver's answers after a sentence built from two truth rules compare with the right ones
// (docs/meta/truth-check.md#truth-pairs). A sentence may have two readings no page chooses between: an answer that none of them
// gives is a difference, and one that only some of them give is a question for the user.
import { compare, worldText, type Ask, type Reply, type Verdict } from "./compare.js";
import type { Build, PairSentence } from "./pairs.js";
import { fillPattern } from "./rules.js";
import type { Truth } from "./truth.js";
import { membersIn, rightAnswer, type Seats, type World } from "./world.js";

/** One question after a sentence: the right answer under each of its readings, a world that shows the first, and what the solver says. */
export type PairFound = { said: string; asked: string; builds: Build[]; right: Verdict[]; world: World | undefined; reply: Reply };
export type PairAnswers = { differences: PairFound[]; gaps: PairFound[]; questions: PairFound[] };

/** The rules a sentence is built from, as printed. */
const buildText = (build: Build): string => (build.how === "after" ? `\`${build.first.rule.says}\` then \`${build.second.rule.says}\`` : `\`${build.inner.rule.says}\` at {${build.gap}} of \`${build.outer.rule.says}\``);

/** A found answer as printed. */
export const pairText = ({ said, asked, builds, right, world, reply }: PairFound): string =>
  [
    `${said} ? ${asked}`,
    `  the solver: ${reply.verdict}${reply.left.length ? ` (left out: ${reply.left.join(", ")})` : ""}; the count: ${right.join(" or ")}`,
    ...(world ? [`  a world of the statement: ${worldText(world)}`] : []),
    `  rules: ${builds.map(buildText).join("; ")}`,
  ].join("\n");

/** The question asked of each person and each act: whether the one does the other. */
const ASKED = "{A} {P}.";
export const DOES: Truth = { does: "P", who: "A" };

export type PairQuestion = { asked: string; seats: Seats; right: Verdict[]; world: World | undefined };

/** The questions of each pair already worked out, since a run goes through its pairs more than once. */
const worked = new WeakMap<PairSentence, PairQuestion[]>();

/** The questions after a sentence, with the right answers: about each member it names, and one of each sort it does not. */
export function pairQuestions(pair: PairSentence): PairQuestion[] {
  const before = worked.get(pair);
  if (before) return before;
  const questions = questionsAfter(pair);
  worked.set(pair, questions);
  return questions;
}

function questionsAfter({ readings }: PairSentence): PairQuestion[] {
  const upTo = (sort: "person" | "act") => Array.from({ length: Math.max(-1, ...readings.flatMap(({ seats }) => membersIn(seats, sort))) + 2 }, (_, seat) => seat);
  return upTo("person").flatMap((A) => upTo("act").map((P) => {
    const answers = readings.map((reading) => rightAnswer(reading, { truth: DOES, seats: { A, P } }));
    const [{ verdict, shows }] = answers as [(typeof answers)[number]];
    return { asked: fillPattern(ASKED, { A, P }), seats: { A, P }, right: [...new Set(answers.map((one) => one.verdict))], world: verdict === "yes" ? shows.true : (shows.false ?? shows.true) };
  }));
}

/** Asks the solver questions after a sentence, all of them by default, and sorts its answers. */
export async function checkPair(pair: PairSentence, ask: Ask, questions: readonly PairQuestion[] = pairQuestions(pair)): Promise<PairAnswers & { asked: number }> {
  const out = { asked: questions.length, differences: [] as PairFound[], gaps: [] as PairFound[], questions: [] as PairFound[] };
  const found: PairFound[] = [];
  for (const { asked, right, world } of questions) found.push({ said: pair.said, asked, builds: pair.builds, right, world, reply: await ask(pair.said, asked) });
  // A reading no world makes true is not what a sentence means when another reading holds somewhere.
  const contradicts = found.every(({ right }) => right.length === 1 && right[0] === "clash");
  if (contradicts) {
    // The clash is on one of the facts, or on when they hold: an answer about another one may stand, so it is enough that
    // the solver reports the clash, or that one question shows it.
    if (found.some(({ reply }) => reply.clash || reply.verdict === "clash")) return out;
    const left = found.find(({ reply }) => reply.left.length);
    out[left ? "gaps" : "differences"].push(left ?? found[0]!);
    return out;
  }
  // A clash the solver reports of a statement that some world makes true.
  const [first] = found;
  if (first?.reply.clash && !found.some(({ right, reply }) => right.includes("clash") || reply.verdict === "clash")) out.differences.push({ ...first, reply: { ...first.reply, verdict: "clash" } });
  for (const one of found) {
    const how = one.right.filter((verdict) => verdict !== "clash").map((verdict) => compare(verdict, one.reply));
    if (how.every((each) => each === "agrees")) continue;
    out[how.includes("gap") ? "gaps" : how.includes("agrees") ? "questions" : "differences"].push(one);
  }
  return out;
}
