/**
 * The laws of the solver (docs/meta/truth-check.md#laws): what holds of any answer, whatever the words mean. A case is two
 * statements that a law says answer alike, or, for `differ`, that some question tells apart, with the questions asked of
 * both. The solver is given as a function (`Ask`), so a test can hand a law a wrong answer.
 */
import type { Ask, Reply } from "../truth-check/compare.js";

export const LAWS = ["names", "order", "more", "same", "differ", "clashes"] as const;
export type Law = (typeof LAWS)[number];

/** Two statements a law speaks of, and each question as it is asked after the one and after the other. `from` is the page or the grammar row the first comes from. */
export type LawCase = { law: Law; from: string; sides: readonly [string, string]; asks: readonly (readonly [string, string])[] };

/** The replies to one question after each of the two statements. */
export type Answered = { asked: readonly [string, string]; replies: readonly [Reply, Reply] };

/** A case whose answers break its law: the questions that show it, or for `differ` every question, since none tells the two apart. */
export type Break = LawCase & { shown: Answered[] };

const sorted = (left: readonly string[]): string => [...new Set(left)].sort().join("\n");

/** Whether one of two replies is an *unknown* that reports a part left out which the other does not: the solver says why they differ. */
function isGap([a, b]: Answered["replies"]): boolean {
  const [ofA, ofB] = [sorted(a.left), sorted(b.left)];
  return ofA !== ofB && ((a.verdict === "unknown" && a.left.length > 0) || (b.verdict === "unknown" && b.left.length > 0));
}

const clashes = (reply: Reply): boolean => reply.clash ?? false;

/** Whether two replies agree as a law asks: what more said may add is a *yes* or a *no* where there was none. */
function agree(law: Law, [a, b]: Answered["replies"]): boolean {
  if (clashes(a) !== clashes(b)) return false;
  if (law === "clashes") return true;
  return a.verdict === b.verdict || (law === "more" && a.verdict === "unknown");
}

/** What the answers to a case say of its law: `holds`, a `gap` where a part reported left out explains the break, or the break. */
export function judge(one: LawCase, answers: readonly Answered[]): "holds" | "gap" | Break {
  if (one.law === "differ") {
    if (answers.some(({ replies }) => !agree("differ", replies))) return "holds";
    return answers.some(({ replies }) => replies.some(({ left }) => left.length)) ? "gap" : { ...one, shown: [...answers] };
  }
  const wrong = answers.filter(({ replies }) => !agree(one.law, replies));
  const shown = wrong.filter(({ replies }) => !isGap(replies));
  if (shown.length) return { ...one, shown };
  return wrong.length ? "gap" : "holds";
}

export type LawRun = { tried: Record<Law, number>; breaks: Break[]; gaps: LawCase[]; /** How many statements of the `clashes` cases clash: with none, the law would say nothing. */ clashing: number };

/** Asks every question of the cases, whatever the replies are, and judges each case. */
export async function runLaws(cases: readonly LawCase[], ask: Ask): Promise<LawRun> {
  const out: LawRun = { tried: { names: 0, order: 0, more: 0, same: 0, differ: 0, clashes: 0 }, breaks: [], gaps: [], clashing: 0 };
  for (const one of cases) {
    const answers: Answered[] = [];
    // One side's questions come together, since the solver keeps the last statement's log (`askSolver`).
    const first: Reply[] = [];
    for (const [asked] of one.asks) first.push(await ask(one.sides[0], asked));
    for (const [i, asked] of one.asks.entries()) answers.push({ asked, replies: [first[i]!, await ask(one.sides[1], asked[1])] });
    out.tried[one.law]++;
    if (one.law === "clashes" && answers.some(({ replies }) => replies.some(clashes))) out.clashing++;
    const found = judge(one, answers);
    if (found === "gap") out.gaps.push(one);
    else if (found !== "holds") out.breaks.push(found);
  }
  return out;
}

/** A break as printed: the two statements, and each question that shows it with both answers. */
export function breakText({ law, from, sides, shown }: Break): string {
  const answer = ({ verdict, left, clash }: Reply) => `${verdict}${clash ? ", a clash" : ""}${left.length ? ` (left out: ${[...new Set(left)].join(", ")})` : ""}`;
  return [
    `${law}: ${sides[0]} / ${sides[1]} (${from})`,
    ...shown.map(({ asked: [one, other], replies: [a, b] }) => `  ? ${one === other ? one : `${one} / ${other}`}  ${answer(a)} / ${answer(b)}`),
  ].join("\n");
}
