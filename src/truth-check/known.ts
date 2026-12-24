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
  { says: "{A} {B} zal {P}.", where: "asked", wrong: [{ count: "no", solver: "unknown", cases: 51 }, { count: "unknown", solver: "yes", cases: 2 }, { count: "yes", solver: "unknown", cases: 1 }], line: { said: "zazozon vowurol.", asked: "zalazun zahelan zal vowurol." } },
  { says: "{A} {P} {Q} val.", where: "asked", wrong: [{ count: "no", solver: "unknown", cases: 54 }, { count: "unknown", solver: "yes", cases: 2 }], line: { said: "zazozon vowurol.", asked: "zazozon vozuyel vezuvel val." } },
  { says: "{A} zal {P}.", where: "asked", wrong: [{ count: "unknown", solver: "yes", cases: 12 }, { count: "no", solver: "unknown", cases: 29 }, { count: "no", solver: "yes", cases: 7 }], line: { said: "zazozon vowurol.", asked: "zazozon zal vowurol." } },
  { says: "{A} {P} val.", where: "asked", wrong: [{ count: "unknown", solver: "yes", cases: 13 }, { count: "no", solver: "unknown", cases: 29 }, { count: "no", solver: "yes", cases: 6 }], line: { said: "zazozon vowurol.", asked: "zazozon vowurol val." } },
  { says: "{A} {B} zel {P}.", where: "asked", wrong: [{ count: "no", solver: "unknown", cases: 34 }, { count: "yes", solver: "unknown", cases: 2 }], line: { said: "zazozon vowurol.", asked: "zalazun zahelan zel vowurol." } },
  { says: "{A} {P} {Q} vel.", where: "asked", wrong: [{ count: "no", solver: "unknown", cases: 28 }, { count: "yes", solver: "unknown", cases: 2 }], line: { said: "zazozon vowurol.", asked: "zazozon vozuyel vezuvel vel." } },
  { says: "{A} {P} {Q} vael.", where: "asked", wrong: [{ count: "unknown", solver: "yes", cases: 34 }, { count: "no", solver: "unknown", cases: 18 }, { count: "no", solver: "yes", cases: 10 }, { count: "yes", solver: "unknown", cases: 2 }], line: { said: "zazozon vowurol.", asked: "zazozon vowurol vozuyel vael." } },
  { says: "{A} {B} zael {P}.", where: "asked", wrong: [{ count: "unknown", solver: "yes", cases: 34 }, { count: "no", solver: "unknown", cases: 19 }, { count: "no", solver: "yes", cases: 12 }, { count: "yes", solver: "unknown", cases: 3 }], line: { said: "zazozon vowurol.", asked: "zazozon zalazun zael vowurol." } },
  { says: "{A} el {B} {P}.", where: "asked", wrong: [{ count: "no", solver: "unknown", cases: 49 }, { count: "yes", solver: "unknown", cases: 3 }, { count: "unknown", solver: "no", cases: 7 }, { count: "yes", solver: "no", cases: 1 }], line: { said: "zazozon vowurol.", asked: "zazozon el zalazun vowurol." } },
  { says: "{A} {P} el {Q}.", where: "asked", wrong: [{ count: "no", solver: "unknown", cases: 49 }, { count: "yes", solver: "unknown", cases: 3 }, { count: "unknown", solver: "no", cases: 8 }], line: { said: "zazozon vowurol.", asked: "zazozon vowurol el vozuyel." } },
  { says: "{A} {B} zal {P}.", where: "said", wrong: [{ count: "no", solver: "unknown", cases: 39 }, { count: "no", solver: "yes", cases: 6 }, { count: "unknown", solver: "yes", cases: 6 }, { count: "yes", solver: "unknown", cases: 11 }], line: { said: "zazozon zalazun zal vowurol.", asked: "zahelan vowurol." } },
  { says: "{A} {P} {Q} val.", where: "said", wrong: [{ count: "no", solver: "unknown", cases: 42 }, { count: "unknown", solver: "yes", cases: 6 }, { count: "no", solver: "yes", cases: 6 }, { count: "yes", solver: "unknown", cases: 12 }], line: { said: "zazozon vowurol vozuyel val.", asked: "zazozon vezuvel." } },
  { says: "{A} zal {P}.", where: "said", wrong: [{ count: "no", solver: "unknown", cases: 29 }, { count: "unknown", solver: "yes", cases: 3 }, { count: "yes", solver: "unknown", cases: 11 }], line: { said: "zazozon zal vowurol.", asked: "zalazun vowurol." } },
  { says: "{A} {P} val.", where: "said", wrong: [{ count: "no", solver: "unknown", cases: 29 }, { count: "unknown", solver: "yes", cases: 3 }, { count: "yes", solver: "unknown", cases: 12 }], line: { said: "zazozon vowurol val.", asked: "zazozon vozuyel." } },
  { says: "{A} {B} zel {P}.", where: "said", wrong: [{ count: "no", solver: "unknown", cases: 24 }, { count: "yes", solver: "unknown", cases: 10 }], line: { said: "zazozon zalazun zel vowurol.", asked: "zahelan vowurol." } },
  { says: "{A} {P} {Q} vel.", where: "said", wrong: [{ count: "no", solver: "unknown", cases: 22 }, { count: "yes", solver: "unknown", cases: 10 }], line: { said: "zazozon vowurol vozuyel vel.", asked: "zazozon vezuvel." } },
  { says: "{A} {P} {Q} vael.", where: "said", wrong: [{ count: "no", solver: "unknown", cases: 22 }, { count: "yes", solver: "unknown", cases: 8 }], line: { said: "zazozon vowurol vozuyel vael.", asked: "zazozon vezuvel." } },
  { says: "{A} {B} zael {P}.", where: "said", wrong: [{ count: "no", solver: "unknown", cases: 23 }, { count: "yes", solver: "unknown", cases: 8 }], line: { said: "zazozon zalazun zael vowurol.", asked: "zahelan vowurol." } },
  { says: "zual {P}.", where: "said", wrong: [{ count: "yes", solver: "unknown", cases: 6 }, { count: "no", solver: "unknown", cases: 17 }], line: { said: "zual vowurol.", asked: "zazozon vowurol." } },
  { says: "{A} zual {P}.", where: "said", wrong: [{ count: "yes", solver: "unknown", cases: 6 }, { count: "no", solver: "unknown", cases: 25 }], line: { said: "zazozon zual vowurol.", asked: "zalazun vowurol." } },
  { says: "{A} el {B} {P}.", where: "said", wrong: [{ count: "no", solver: "yes", cases: 6 }, { count: "yes", solver: "unknown", cases: 12 }, { count: "no", solver: "unknown", cases: 35 }, { count: "unknown", solver: "yes", cases: 6 }, { count: "yes", solver: "no", cases: 2 }, { count: "unknown", solver: "no", cases: 5 }], line: { said: "zazozon el zalazun vowurol.", asked: "zazozon vowurol." } },
  { says: "{A} {P} el {Q}.", where: "said", wrong: [{ count: "no", solver: "yes", cases: 6 }, { count: "yes", solver: "unknown", cases: 12 }, { count: "no", solver: "unknown", cases: 36 }, { count: "unknown", solver: "yes", cases: 6 }, { count: "yes", solver: "no", cases: 2 }, { count: "unknown", solver: "no", cases: 5 }], line: { said: "zazozon vowurol el vozuyel.", asked: "zazozon vowurol." } },
  { says: "zual {P}. ul {A}.", where: "said", wrong: [{ count: "unknown", solver: "yes", cases: 5 }, { count: "yes", solver: "unknown", cases: 4 }, { count: "no", solver: "unknown", cases: 20 }, { count: "no", solver: "yes", cases: 3 }, { count: "unknown", solver: "no", cases: 5 }], line: { said: "zual vowurol. ul zazozon.", asked: "zazozon vowurol." } },
  { says: "zual {K} {P}. ul {A}.", where: "said", wrong: [{ count: "unknown", solver: "yes", cases: 10 }, { count: "unknown", solver: "no", cases: 7 }], line: { said: "zual gebayol vowurol. ul zazozon.", asked: "zazozon vowurol." } },
  { says: "zual {P}. ul {A} {P} vul.", where: "said", wrong: [{ count: "yes", solver: "unknown", cases: 8 }, { count: "no", solver: "unknown", cases: 25 }, { count: "yes", solver: "no", cases: 1 }, { count: "unknown", solver: "no", cases: 1 }], line: { said: "zual vowurol. ul zazozon vowurol vul.", asked: "zalazun vowurol." } },
  { says: "{A} zual {P}.", where: "asked", wrong: [{ count: "yes", solver: "unknown", cases: 3 }, { count: "no", solver: "unknown", cases: 26 }], line: { said: "zazozon zalazun zam vowurol.", asked: "zahelan zual vowurol." } },
  { says: "zual {P}.", where: "asked", wrong: [{ count: "no", solver: "unknown", cases: 18 }], line: { said: "zazozon vowurol vul.", asked: "zual vowurol." } },
  { says: "{A} {P} {Q} vel vul.", where: "asked", wrong: [{ count: "yes", solver: "unknown", cases: 7 }], line: { said: "zazozon vowurol vozuyel vam.", asked: "zazozon vowurol vozuyel vel vul." } },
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
