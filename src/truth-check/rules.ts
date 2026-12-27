// The truth rules of the grammar rows (docs/meta/truth-check.md#truth-check): the words that fill a pattern's gaps, the members a
// question asks about, and what is wrong with a rule as written (`npm run grammar-rows -- --check`).
import type { GrammarFile } from "../grammar/types.js";
import { invariant } from "../assert.js";
import { GAPS, VARS, type Gap, type Truth, type TruthRule } from "./truth.js";
import { NAMED, SPEAKER, partsOf, rightAnswer, type Seats } from "./world.js";

/** A rule, and the grammar file and row that hold it. */
export type FiledRule = { file: string; row: string; rule: TruthRule };

/** The words for the people and the acts of a world, in seat order, and for its kind and its named time. */
const PEOPLE = "zazozon zalazun zahelan zalon".split(" ");
const ACTS = "vowurol vozuyel vezuvel veruvol".split(" ");
const KINDS = { K: "gebayol", J: "gohoyol" } as const;
const TIME = "herulal";
/** Every word a gap is filled with: an answer depends on how each reads. */
export const FILLERS: readonly string[] = [...PEOPLE, ...ACTS, ...Object.values(KINDS), TIME];

/** Every truth rule of the rows, in file order, the rows as written: a set row's members share its rules. */
export const truthRules = (files: readonly GrammarFile[]): FiledRule[] => files.flatMap((file) => (file.constructions ?? []).flatMap((row) => (row.truth ?? []).map((rule) => ({ file: file.file, row: row.id, rule }))));

const isGap = (name: string): name is Gap => Object.values(GAPS).some((gaps) => (gaps as readonly string[]).includes(name));

/** The names in braces of a pattern, each once, in order, without the role and the ending they give their words (`{K:z:r}`). */
const bracesOf = (says: string): string[] => [...new Set([...says.matchAll(/\{([^{}:]*)[^{}]*\}/g)].map((m) => m[1]!))];

/** The gaps a pattern holds, each once, in order. */
export const gapsOf = (says: string): Gap[] => bracesOf(says).filter(isGap);

const wordFor = (gap: Gap, seats: Seats): string => {
  if (gap === "K" || gap === "J") return KINDS[gap];
  if (gap === "T") return TIME;
  const words = gap === "A" || gap === "B" ? PEOPLE : ACTS;
  const [seat, word] = [seats[gap], typeof seats[gap] === "number" ? words[seats[gap]] : undefined];
  invariant(word, `{${gap}} stands for ${JSON.stringify(seat)}, which has no word`);
  return word;
};

/** A pattern with its gaps filled by the words of the members they stand for, each in the role and with the ending its gap names. */
export const fillPattern = (says: string, seats: Seats): string =>
  says.replaceAll(/\{([^{}:]*)(?::([a-z]*))?(?::([a-z]+))?\}/g, (braces, name: string, role?: string, ending?: string) => {
    if (!isGap(name)) return braces;
    const word = role === undefined ? wordFor(name, seats) : role + wordFor(name, seats).slice(1);
    return ending === undefined ? word : word.slice(0, -1) + ending;
  });

/** Whether a pattern is one sentence. */
export const isOneSentence = (says: string): boolean => !/[.!?]\s/.test(says);

/** Whether a pattern is also asked: one sentence, with no act word of its own at its front. */
export const isAsked = (says: string): boolean => isOneSentence(says) && !says.startsWith("y");

/** The words of a person and an act by seat, for printing a world. */
export const personWord = (seat: number): string => (seat === SPEAKER ? "the speaker" : (PEOPLE[seat] ?? "someone else"));
export const actWord = (seat: number): string => ACTS[seat] ?? "another act";
export const kindWord = (kind: keyof typeof KINDS): string => KINDS[kind];
export const TIME_WORD = TIME;

/** The seats a statement's gaps take: the first member for the first gap of a sort. */
export const FIRST_SEATS: Seats = { A: 0, B: 1, P: 0, Q: 1, T: 0, K: 0, J: 0 };

/** The gaps and the variables a truth names, and each variable that nothing binds. */
function namesIn(truth: Truth, bound: ReadonlySet<string> = new Set()): { gaps: Set<string>; loose: Set<string> } {
  const out = { gaps: new Set<string>(), loose: new Set<string>() };
  const variables: readonly string[] = Object.values(VARS);
  const name = (at: string | undefined) => {
    if (at === undefined || at === "plain" || at === "earlier" || at === "S") return;
    if (!variables.includes(at)) out.gaps.add(at);
    else if (!bound.has(at)) out.loose.add(at);
  };
  const part = (inner: Truth, more: ReadonlySet<string> = bound) => {
    const { gaps, loose } = namesIn(inner, more);
    for (const gap of gaps) out.gaps.add(gap);
    for (const v of loose) out.loose.add(v);
  };
  if ("does" in truth) [truth.does, truth.who, truth.when, truth.to].forEach(name);
  else if ("isA" in truth) [truth.isA, truth.who, truth.when].forEach(name);
  else if ("more" in truth) [truth.more, truth.than, truth.when, truth.thanWhen].forEach(name);
  else if ("fact" in truth) ["who" in truth ? truth.who : undefined, "to" in truth ? truth.to : undefined].forEach(name);
  if ("every" in truth || "any" in truth || "count" in truth) {
    if (truth.of === "K" || truth.of === "J") name(truth.of);
    if ("but" in truth) truth.but?.forEach(name);
    part(truth.holds, new Set([...bound, "every" in truth ? truth.every : "any" in truth ? truth.any : truth.count]));
  } else partsOf(truth).forEach((inner) => part(inner));
  return out;
}

/** What is wrong with a rule, its quote aside: a gap only one of its two sides has, a variable nothing binds, a pattern that does not parse, a truth that tells no two worlds apart. */
export function ruleProblems({ says, truth, asks, granted }: TruthRule, parses: (text: string) => string | undefined): string[] {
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
  const always = (one: Truth, name: string): string[] => {
    const { verdict } = rightAnswer({ truth: { all: [] }, seats: FIRST_SEATS }, { truth: one, seats: FIRST_SEATS });
    return verdict === "unknown" ? [] : [`${name} holds in ${verdict === "yes" ? "every" : "no"} world`];
  };
  const ofQuestion = [
    { field: "asks", what: "what it asks", part: asks },
    { field: "granted", what: "what it takes for granted", part: granted },
  ].flatMap(({ field, what, part }) => (part ? [{ field, what, truth: part.truth }] : []));
  const extra = ofQuestion.flatMap(({ what, truth: one }) => [...namesIn(one).gaps].filter((name) => !named.includes(name)).map((name) => `${what} names ${name}, a gap the pattern lacks`));
  if (extra.length) return extra;
  return [...(isAsked(says) ? [] : ofQuestion.map(({ field }) => `no question is asked of this pattern, so \`${field}\` says nothing`)), ...always(truth, "the truth"), ...ofQuestion.flatMap(({ what, truth: one }) => always(one, what))];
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
  const fixed: Seats = Object.fromEntries([...GAPS.time, ...GAPS.kind].filter((gap) => asked.includes(gap)).map((gap) => [gap, 0]));
  return pick(GAPS.person, NAMED.person).flatMap((people) => pick(GAPS.act, NAMED.act).map((acts) => ({ ...people, ...acts, ...fixed })));
}
