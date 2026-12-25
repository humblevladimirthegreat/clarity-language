// The truth rules of the grammar rows (docs/meta/solver.md#truth-check): the words that fill a pattern's gaps, the members a
// question asks about, and what is wrong with a rule as written (`npm run grammar-rows -- --check`).
import type { GrammarFile } from "../grammar/types.js";
import { invariant } from "../assert.js";
import { GAPS, VARS, type Gap, type Truth, type TruthRule } from "./truth.js";
import { NAMED, rightAnswer, type Seats } from "./world.js";

/** A rule, and the grammar file and row that hold it. */
export type FiledRule = { file: string; row: string; rule: TruthRule };

/** The words for the people and the acts of a world, in seat order, and for its kind and its named time. */
const PEOPLE = "zazozon zalazun zahelan zalon".split(" ");
const ACTS = "vowurol vozuyel vezuvel veruvol".split(" ");
const [KIND, TIME] = "gebayol herulal".split(" ") as [string, string];
/** Every word a gap is filled with: an answer depends on how each reads. */
export const FILLERS: readonly string[] = [...PEOPLE, ...ACTS, KIND, TIME];

/** Every truth rule of the rows, in file order, the rows as written: a set row's members share its rules. */
export const truthRules = (files: readonly GrammarFile[]): FiledRule[] => files.flatMap((file) => (file.constructions ?? []).flatMap((row) => (row.truth ?? []).map((rule) => ({ file: file.file, row: row.id, rule }))));

const isGap = (name: string): name is Gap => Object.values(GAPS).some((gaps) => (gaps as readonly string[]).includes(name));

/** The names in braces of a pattern, each once, in order. */
const bracesOf = (says: string): string[] => [...new Set([...says.matchAll(/\{([^{}]*)\}/g)].map((m) => m[1]!))];

/** The gaps a pattern holds, each once, in order. */
export const gapsOf = (says: string): Gap[] => bracesOf(says).filter(isGap);

const wordFor = (gap: Gap, seats: Seats): string => {
  if (gap === "K") return KIND;
  if (gap === "T") return TIME;
  const words = gap === "A" || gap === "B" ? PEOPLE : ACTS;
  const [seat, word] = [seats[gap], typeof seats[gap] === "number" ? words[seats[gap]] : undefined];
  invariant(word, `{${gap}} stands for ${JSON.stringify(seat)}, which has no word`);
  return word;
};

/** A pattern with its gaps filled by the words of the members they stand for. */
export const fillPattern = (says: string, seats: Seats): string => gapsOf(says).reduce((text, gap) => text.replaceAll(`{${gap}}`, wordFor(gap, seats)), says);

/** Whether a pattern is one sentence: only such a one is asked. */
export const isOneSentence = (says: string): boolean => !/[.!?]\s/.test(says);

/** The words of a person and an act by seat, for printing a world. */
export const personWord = (seat: number): string => PEOPLE[seat] ?? "someone else";
export const actWord = (seat: number): string => ACTS[seat] ?? "another act";
export const KIND_WORD = KIND;
export const TIME_WORD = TIME;

/** The seats a statement's gaps take: the first member for the first gap of a sort. */
export const FIRST_SEATS: Seats = { A: 0, B: 1, P: 0, Q: 1, T: 0, K: 0 };

/** The gaps and the variables a truth names, and each variable that nothing binds. */
function namesIn(truth: Truth, bound: ReadonlySet<string> = new Set()): { gaps: Set<string>; loose: Set<string> } {
  const out = { gaps: new Set<string>(), loose: new Set<string>() };
  const variables: readonly string[] = Object.values(VARS);
  const name = (at: string | undefined) => {
    if (at === undefined || at === "plain") return;
    if (!variables.includes(at)) out.gaps.add(at);
    else if (!bound.has(at)) out.loose.add(at);
  };
  const part = (inner: Truth, more: ReadonlySet<string> = bound) => {
    const { gaps, loose } = namesIn(inner, more);
    for (const gap of gaps) out.gaps.add(gap);
    for (const v of loose) out.loose.add(v);
  };
  if ("does" in truth) [truth.does, truth.who, truth.when].forEach(name);
  else if ("isA" in truth) [truth.isA, truth.who].forEach(name);
  else if ("not" in truth) part(truth.not);
  else if ("open" in truth) part(truth.open);
  else if ("every" in truth || "any" in truth) {
    if (truth.of === "K") name(truth.of);
    truth.but?.forEach(name);
    part(truth.holds, new Set([...bound, "every" in truth ? truth.every : truth.any]));
  } else ("all" in truth ? truth.all : "some" in truth ? truth.some : truth.oneOf).forEach((inner) => part(inner));
  return out;
}

/** What is wrong with a rule, its quote aside: a gap only one of its two sides has, a variable nothing binds, a pattern that does not parse, a truth that tells no two worlds apart. */
export function ruleProblems({ says, truth }: TruthRule, parses: (text: string) => string | undefined): string[] {
  const named = bracesOf(says);
  const { gaps, loose } = namesIn(truth);
  const problems = [
    ...named.filter((name) => !isGap(name)).map((name) => `{${name}} is no gap: a pattern has ${Object.values(GAPS).flat().map((gap) => `{${gap}}`).join(", ")}`),
    ...named.filter((name) => isGap(name) && !gaps.has(name)).map((name) => `the truth says nothing of {${name}}`),
    ...[...gaps].filter((name) => !named.includes(name)).map((name) => `the truth names ${name}, a gap the pattern lacks`),
    ...[...loose].map((name) => `the truth names ${name} outside an \`every\` or \`any\` that ranges over it`),
  ];
  if (problems.length) return problems;
  const why = parses(fillPattern(says, FIRST_SEATS));
  if (why) return [`\`${fillPattern(says, FIRST_SEATS)}\` does not parse: ${why}`];
  const { verdict } = rightAnswer({ truth: { all: [] }, seats: FIRST_SEATS }, { truth, seats: FIRST_SEATS });
  return verdict === "unknown" ? [] : [`the truth holds in ${verdict === "yes" ? "every" : "no"} world`];
}

/** The seats a question's gaps may take beside a statement's: each way to pick different members, members the statement leaves unnamed taken in order, since any two of those are alike. */
export function questionSeats(question: string, statement: string): Seats[] {
  const asked = gapsOf(question);
  const said = gapsOf(statement);
  const pick = (gaps: readonly Gap[], size: number): Seats[] => {
    const known = said.filter((gap) => gaps.includes(gap)).length;
    return asked.filter((gap) => gaps.includes(gap)).reduce<number[][]>(
      (rows, _) => rows.flatMap((row) => {
        const next = Math.max(known, ...row.map((seat) => seat + 1));
        return Array.from({ length: Math.min(next + 1, size) }, (_unused, seat) => seat).filter((seat) => !row.includes(seat)).map((seat) => [...row, seat]);
      }),
      [[]],
    ).map((row) => Object.fromEntries(asked.filter((gap) => gaps.includes(gap)).map((gap, i) => [gap, row[i]!])));
  };
  const fixed: Seats = { ...(asked.includes("T") ? { T: 0 } : {}), ...(asked.includes("K") ? { K: 0 } : {}) };
  return pick(GAPS.person, NAMED.person).flatMap((people) => pick(GAPS.act, NAMED.act).map((acts) => ({ ...people, ...acts, ...fixed })));
}
