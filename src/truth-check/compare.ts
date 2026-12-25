// The truth check (docs/meta/solver.md#truth-check): every statement and question the truth rules give, the right answer to
// each by counting, and where the solver's answer differs. It is given the solver as a function (`Ask`, ask.ts) and
// imports nothing of it.
import { FIRST_SEATS, TIME_WORD, actWord, fillPattern, isAsked, kindWord, personWord, questionSeats, type FiledRule } from "./rules.js";
import { askedTruth } from "./truth.js";
import { EARLIER, NAMED_TIME, rightAnswer, type Fact, type RightAnswer, type World } from "./world.js";

/** An answer to a question after a statement; `clash` is a statement no world makes true. */
export type Verdict = RightAnswer["verdict"];
/** What the solver says, the parts it reports left out, and `clash` where it reports that the statement clashes with itself, whatever is asked. */
export type Reply = { verdict: Verdict; left: string[]; clash?: true };
/** The one call that asks the solver: a statement said in one turn, then a question. */
export type Ask = (said: string, asked: string) => Promise<Reply>;

/** One statement and one question, with the rule each comes from. */
export type Case = { statement: FiledRule; question: FiledRule; said: string; asked: string; right: RightAnswer };

/** Every question of the rules after one rule's statement. */
export function casesOf(statement: FiledRule, questions: readonly FiledRule[]): Case[] {
  const said = statement.rule.says;
  return questions.filter((q) => isAsked(q.rule.says)).flatMap((question) =>
    questionSeats(question.rule.says, said).map((seats) => ({
      statement,
      question,
      said: fillPattern(said, FIRST_SEATS),
      asked: fillPattern(question.rule.says, seats),
      right: rightAnswer({ truth: statement.rule.truth, seats: FIRST_SEATS }, { truth: askedTruth(question.rule), seats }),
    })),
  );
}

/** How a reply compares with the right answer: an *unknown* where the count says more is a `gap` when a part is reported left out, and a difference when none is. */
export function compare(right: Verdict, reply: Reply): "agrees" | "gap" | "differs" {
  if (reply.verdict === right) return "agrees";
  return reply.verdict === "unknown" && reply.left.length ? "gap" : "differs";
}

/** A case the solver gets wrong or gives no answer to, with what it said. */
export type Found = Case & { reply: Reply };

/** Asks the solver every question of `questions` after each statement of `statements`: the cases where it answers wrong, and those where it gives no answer and reports a part left out, in order. With `wanted`, only the cases it takes. */
export async function checkRules(statements: readonly FiledRule[], questions: readonly FiledRule[], ask: Ask, wanted: (one: Case) => boolean = () => true): Promise<{ asked: number; differences: Found[]; gaps: Found[] }> {
  const out = { asked: 0, differences: [] as Found[], gaps: [] as Found[] };
  for (const one of statements.flatMap((statement) => casesOf(statement, questions).filter(wanted))) {
    const reply = await ask(one.said, one.asked);
    out.asked++;
    const how = compare(one.right.verdict, reply);
    if (how !== "agrees") out[how === "gap" ? "gaps" : "differences"].push({ ...one, reply });
  }
  return out;
}

/** A world in words: each fact the two sentences read, with its time where a fact is of another time than the plain one, and the way things may be where it is not this world's own. */
export function worldText({ plain, facts }: World): string {
  const timed = facts.some(({ fact }) => "time" in fact && fact.time !== undefined && fact.time !== plain);
  const at = (time: number) =>
    time === EARLIER ? "earlier" : time === NAMED_TIME ? `at ${TIME_WORD}${time === plain ? ", the plain time" : ""}` : time === plain ? "at the plain time" : "at another time";
  const when = (time: number | undefined) => (timed && time !== undefined ? ` (${at(time)})` : "");
  const text = (fact: Fact, holds: boolean): string => {
    const no = holds ? "" : "not ";
    if ("named" in fact) return `${no}${fact.named}`;
    if ("kind" in fact) return `${personWord(fact.who)} ${no}${kindWord(fact.kind)}${when(fact.time)}`;
    if ("level" in fact) return `${personWord(fact.who)} ${no}level ${fact.level}${when(fact.time)}`;
    return `${personWord(fact.who)} ${no}${actWord(fact.act)}${fact.to === undefined ? "" : ` to ${personWord(fact.to)}`}${when(fact.time)}`;
  };
  return facts.map(({ fact, holds }) => `${fact.way ? `in way ${fact.way} ` : ""}${text(fact, holds)}`).join("; ");
}

/** A world of the statement that shows a reply wrong: for a yes, one where the question is false; for any other reply, one where it is true; where there is none, the other. */
function worldAgainst({ right: { shows }, reply }: Found): World | undefined {
  return reply.verdict === "yes" ? (shows.false ?? shows.true) : (shows.true ?? shows.false);
}

/** A found case as printed: the statement, the question, both answers, the parts reported left out, and a world that shows it. */
export function foundText(found: Found): string {
  const world = worldAgainst(found);
  return [
    `${found.said} ? ${found.asked}`,
    `  the solver: ${found.reply.verdict}${found.reply.left.length ? ` (left out: ${found.reply.left.join(", ")})` : ""}; the count: ${found.right.verdict}`,
    ...(world ? [`  a world of the statement: ${worldText(world)}`] : []),
    `  rules: \`${found.statement.rule.says}\` (${found.statement.row}), \`${found.question.rule.says}\` (${found.question.row})`,
  ].join("\n");
}
