// The wrong answers of the solver that the truth check has found and nobody has fixed yet (docs/meta/solver.md#truth-check).
// A mark covers the wrong answers of one rule's sentences, said or asked, and no others: a difference no mark covers fails
// the check. So does a mark whose line comes right, until it is taken off, and one whose number of wrong answers changed.
import { casesOf, type Case, type Found, type Verdict } from "./compare.js";
import type { FiledRule } from "./rules.js";

/** One fault of the solver: a rule whose sentence it gets wrong where it is said, or where it is asked. */
export type Known = {
  /** The rule's pattern. */
  says: string;
  where: "said" | "asked";
  /** Each way it answers wrong: what the count says, what the solver says, and how many questions of the full run it answers so. */
  wrong: readonly { count: Verdict; solver: Verdict; cases: number }[];
  /** The shortest statement and question that show it. */
  line: { said: string; asked: string };
};

export const KNOWN: readonly Known[] = [
  { says: "{A} el {B} {P}.", where: "asked", wrong: [{ count: "no", solver: "unknown", cases: 48 }, { count: "yes", solver: "no", cases: 4 }, { count: "unknown", solver: "no", cases: 15 }], line: { said: "zazozon vowurol.", asked: "zazozon el zalazun vowurol." } },
  { says: "{A} {P} el {Q}.", where: "asked", wrong: [{ count: "yes", solver: "no", cases: 3 }, { count: "no", solver: "unknown", cases: 48 }, { count: "unknown", solver: "no", cases: 16 }], line: { said: "zazozon vowurol.", asked: "zazozon vowurol el vozuyel." } },
  { says: "{A} el {B} {P}.", where: "said", wrong: [{ count: "no", solver: "unknown", cases: 38 }, { count: "unknown", solver: "no", cases: 16 }, { count: "no", solver: "yes", cases: 2 }, { count: "yes", solver: "unknown", cases: 10 }, { count: "yes", solver: "no", cases: 2 }, { count: "unknown", solver: "yes", cases: 2 }], line: { said: "zazozon el zalazun vowurol.", asked: "zazozon vowurol." } },
  { says: "{A} {P} el {Q}.", where: "said", wrong: [{ count: "no", solver: "unknown", cases: 39 }, { count: "unknown", solver: "no", cases: 16 }, { count: "no", solver: "yes", cases: 2 }, { count: "yes", solver: "unknown", cases: 10 }, { count: "yes", solver: "no", cases: 2 }, { count: "unknown", solver: "yes", cases: 2 }], line: { said: "zazozon vowurol el vozuyel.", asked: "zazozon vowurol." } },
  { says: "zual {P}. ul {A}.", where: "said", wrong: [{ count: "unknown", solver: "no", cases: 11 }, { count: "unknown", solver: "yes", cases: 6 }, { count: "no", solver: "unknown", cases: 3 }], line: { said: "zual vowurol. ul zazozon.", asked: "zazozon vowurol." } },
  { says: "zual {K} {P}. ul {A}.", where: "said", wrong: [{ count: "unknown", solver: "no", cases: 15 }, { count: "unknown", solver: "yes", cases: 4 }], line: { said: "zual gebayol vowurol. ul zazozon.", asked: "zazozon vowurol." } },
  { says: "{A} {P} {T} hal.", where: "said", wrong: [{ count: "no", solver: "unknown", cases: 3 }], line: { said: "zazozon vowurol herulal hal.", asked: "zazozon vowurol hal." } },
  { says: "{A} {P} {T} hal.", where: "asked", wrong: [{ count: "no", solver: "unknown", cases: 3 }], line: { said: "zazozon vowurol hal.", asked: "zazozon vowurol herulal hal." } },
  { says: "{A} {P} {T} hual.", where: "asked", wrong: [{ count: "no", solver: "unknown", cases: 2 }, { count: "yes", solver: "unknown", cases: 1 }], line: { said: "zazozon vowurol hal.", asked: "zazozon vowurol herulal hual." } },
  { says: "{A} {P} {T} hual.", where: "said", wrong: [{ count: "no", solver: "unknown", cases: 2 }], line: { said: "zazozon vowurol herulal hual.", asked: "zazozon vowurol hal." } },
];

/** Whether a mark covers a difference. */
export function covers(mark: Known, { statement, question, right, reply }: Found): boolean {
  const rule = mark.where === "said" ? statement : question;
  return rule.rule.says === mark.says && mark.wrong.some(({ count, solver }) => count === right.verdict && solver === reply.verdict);
}

/** Whether a difference is the one a mark's line shows. */
export const isLine = ({ line }: Known, { said, asked }: Found): boolean => line.said === said && line.asked === asked;

/** The case a mark's line shows, or undefined when the rules give no such statement and question. */
export function lineCase(mark: Known, rules: readonly FiledRule[]): Case | undefined {
  const own = rules.filter(({ rule }) => rule.says === mark.says);
  const cases = mark.where === "said" ? own.flatMap((statement) => casesOf(statement, rules)) : rules.flatMap((statement) => casesOf(statement, own));
  return cases.find(({ said, asked }) => said === mark.line.said && asked === mark.line.asked);
}

/** The differences no mark covers, and what is wrong with the marks after a run of every rule: a line that comes right, a way of answering wrong that no difference has, and a number of cases that rose or fell. */
export function againstKnown(differences: readonly Found[], known: readonly Known[]): { fresh: Found[]; stale: string[] } {
  const fresh = differences.filter((found) => !known.some((mark) => covers(mark, found)));
  const stale = known.flatMap((mark) => {
    const name = `\`${mark.says}\`, ${mark.where}`;
    if (!differences.some((found) => isLine(mark, found) && covers(mark, found))) return [`${name}: \`${mark.line.said}\` ? \`${mark.line.asked}\` is no longer answered wrong this way: take its mark off (src/truth-check/known.ts)`];
    return mark.wrong.flatMap((way) => {
      const now = differences.filter((found) => covers({ ...mark, wrong: [way] }, found)).length;
      if (now === way.cases) return [];
      if (!now) return [`${name}: nothing is answered ${way.solver} for ${way.count} any more: take that pair off its mark (src/truth-check/known.ts)`];
      const why = now > way.cases ? "find the new ones among the known differences of the log, then write" : "write";
      return [`${name}: ${now} question(s) are answered ${way.solver} for ${way.count}, not ${way.cases}: ${why} \`cases: ${now}\` on its mark (src/truth-check/known.ts)`];
    });
  });
  return { fresh, stale };
}
