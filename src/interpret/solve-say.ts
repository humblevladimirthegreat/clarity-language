/**
 * Which say word holds on an act (docs/meta/solver.md#holders-and-say-words, row 6; permission-consent.md#say-words).
 * The ranking is the generic rules' (`SAY_RANK` in `translate-helpers.ts`); this job gives them the facts only it knows,
 * `ask(T)` for each say word's act that fits the act asked about ({@link fitsQuestion}, as a question fits a claim) and
 * `later(J, I)` for the log's order, runs them cautiously, and reads back what they derive. It never reads the frames.
 */
import { invariant } from "../assert.js";
import type { Log } from "./log.js";
import { consequences, tooLarge, unquote } from "./solve-clingo.js";
import { splitAtom } from "./atom-text.js";
import { fitsQuestion, normalQuestion, prepare } from "./solve-questions.js";
import type { SolveOptions } from "./solve.js";
import { claimIds, readingOf, type LeftOut } from "./translate-types.js";
import type { Claim, Reading } from "./types.js";
import { ENDING, VOWEL } from "../grammar/jobs.generated.js";
import type { SingleVowelJob } from "../forms/vowel-parts.js";
import { isMemberJob } from "../forms/set-jobs.js";
import type { Ending } from "../parse/types.js";

/**
 * One say word on a fitting act, as the rules wrote it: `say(Who, Part, Reach, Answer, Ending, Act[, To])`. `key` is the
 * rules' own id for it, `s(Reading, Say)`, since two say words of one clause share a reading (permission-consent.md#say-reach).
 */
export type SayEntry = { key: string; reading: string; who: string; part: string; reach: string; answer: SingleVowelJob; ending: Ending; act: string; to?: string };

/**
 * `allowed`, `forbidden`, `required`, `open` (an `e` say alone, *their call*): what the say words that hold say together
 * (a grant beside an `e` say is `allowed`);
 * `none`: no say word fits the act, or every one was withdrawn; `unsettled`: the ones that hold disagree and no test
 * orders them (two rules say words of different reach, `e` against a requirement); `beyond`: the solver cannot ask about
 * the act, since it has a frame or construction with no row (named in `left`) or is NOTIONAL with no supposition.
 */
export type SayVerdict = "allowed" | "forbidden" | "required" | "open" | "none" | "unsettled" | "beyond";

/** The last test that set a say word aside: a withdrawal, a ban over a permission, the rules over a person, stated over tacit. */
export type SayTest = "withdrawn" | "ban" | "rule-over-person" | "stated-over-tacit";

/** Which say words hold on one act, and what they say together (solver.md#holders-and-say-words, row 6). */
export type SayStanding = {
  /** The act asked about. */
  act: Claim;
  /** The say words whose act fits it, in log order. */
  fitting: SayEntry[];
  /** Each fitting say word a later one withdrew, and the reading that withdrew it. */
  withdrawn: { entry: SayEntry; by: string }[];
  /** The say words that hold: neither withdrawn, nor a tacit one beside a stated one, nor beaten. */
  holds: SayEntry[];
  /** What the say words that hold say together. */
  verdict: SayVerdict;
  /** The last test that set a fitting say word aside; absent when none did. */
  test?: SayTest;
  /** The readings behind the verdict: those that hold, and those that withdrew a fitting say word, in log order. */
  readings: string[];
  /** Readings the program left out (a frame with no row): the standing is from the rest. */
  left: LeftOut[];
  /** Why the solver gave no standing (a program too large, a Clingo failure); the other fields are then empty. */
  refused?: string | undefined;
};

const ANSWERS = new Set<string>([VOWEL.open, VOWEL.close, VOWEL.back, VOWEL.front]);
/** The endings a `sayAt` atom carries, by job. */
const ENDINGS: readonly string[] = [ENDING.concrete, ENDING.abstract, ENDING.resume];

/** A `sayAt(s(I, Say), W, k(P, R[, X]), A, E, T)` atom as an entry; the rules write every one, so a malformed atom throws. */
export function entryOf(atom: string): SayEntry {
  const [at, who, key, answer, ending, act] = splitAtom(atom).args;
  invariant(at !== undefined && who !== undefined && key !== undefined && act !== undefined && ANSWERS.has(answer!) && ENDINGS.includes(ending!) && isMemberJob("parser.WORD_ENDING_CONSTRUCTIONS", ending), () => `malformed sayAt atom: ${atom}`);
  const [id, say] = splitAtom(at).args;
  invariant(id !== undefined && say !== undefined, () => `malformed say id in ${atom}`);
  const [part, reach, to] = splitAtom(key).args;
  invariant(part !== undefined && reach !== undefined, () => `malformed say key in ${atom}`);
  return { key: at, reading: readingOf(unquote(id)), who, part, reach, answer: answer as SayEntry["answer"], ending, act, ...(to === undefined ? {} : { to }) };
}

/**
 * The verdict of the say words that hold. The ranking rules leave at least one candidate unbeaten (nothing beats the
 * rules' requirement, and each other beater is unbeaten when it is absent), so candidates with none holding are a bug.
 */
export function verdictOf(holds: SayEntry[], cands: number): SayVerdict {
  invariant(holds.length || !cands, () => `${cands} say candidates and none holds`);
  if (!holds.length) return "none";
  const answers = new Set(holds.map((h) => h.answer));
  if (answers.size === 1 && answers.has(VOWEL.close)) return "forbidden";
  if (answers.size === 1 && answers.has(VOWEL.front)) return "open";
  // An e say counts as a permission (answer 6), so a grant beside it is still allowed.
  if (answers.has(VOWEL.open) && [...answers].every((a) => a === VOWEL.open || a === VOWEL.front)) return "allowed";
  if (answers.has(VOWEL.back) && [...answers].every((a) => a === VOWEL.back || a === VOWEL.open)) return "required";
  // What is left disagrees: a ban beside another answer, or `e` against a requirement.
  invariant(answers.has(VOWEL.close) || (answers.has(VOWEL.back) && answers.has(VOWEL.front)), () => `say answers ${[...answers].join(",")} have no verdict`);
  return "unsettled";
}

/**
 * Row 6's precedence on one act: the say words that fit it, those a later say word withdrew, and the ones that hold, with
 * the verdict and the readings behind it. A say word held in a holder's view is the holder's, never ranked here.
 */
export async function sayStands(log: Pick<Log, "readings">, act: Reading | Claim, options: SolveOptions = {}): Promise<SayStanding> {
  const claim = normalQuestion("claim" in act ? act.claim : act);
  const empty = (left: LeftOut[], refused?: string, verdict: SayVerdict = "none"): SayStanding => ({ act: claim, fitting: [], withdrawn: [], holds: [], verdict, readings: [], left, refused });
  const p = prepare(log, claim, options);
  // `prepare` fails only as `beyond` (a frame with no row) or `unknown` (NOTIONAL with no supposition): either way the act is not asked.
  if (!p.ok) return empty(p.answer.left, undefined, "beyond");
  const t = p.translation;
  const asked = t.site(p.qid ?? "?");
  const ask = new Set<string>();
  for (const [term, source] of t.terms) {
    if (source.reading === p.qid ? source.claim === p.claim : fitsQuestion(source.claim, claim, options, { querySite: t.site(source.reading), targetSite: asked })) ask.add(term);
  }
  // The log's order, only among the readings that fire a say word or a say word under *no longer*.
  const order = t.readings.flatMap(claimIds).filter((id) => p.program.includes(`fired(${JSON.stringify(id)},say(`) || p.program.includes(`fired(${JSON.stringify(id)},nolonger(say(`));
  const later = order.flatMap((j, at) => order.slice(0, at).map((i) => `later(${JSON.stringify(j)},${JSON.stringify(i)}).`));
  const program = [p.program, "% sayStands: the acts that fit the one asked about, and the log's order.", ...[...ask].map((a) => `ask(${a}).`), ...later, ""].join("\n");
  const big = tooLarge(program, options);
  if (big) return empty(t.left, big);
  const run = await consequences(program, "cautious");
  if (!run.ok) return empty(t.left, run.why);
  const args = (name: string): string[][] => run.atoms.filter((a) => a.startsWith(`${name}(`)).map((a) => splitAtom(a).args.map((x) => (x.startsWith('"') ? unquote(x) : x)));
  const rank = (id: string): number => t.readings.indexOf(id);
  const fitting = run.atoms
    .filter((a) => a.startsWith("sayAt("))
    .map(entryOf)
    .filter((e) => ask.has(e.act))
    .sort((a, b) => rank(a.reading) - rank(b.reading));
  const byKey = new Map(fitting.map((e) => [e.key, e]));
  const withdrawn = args("withdrawn").flatMap(([i, j]) => (byKey.has(i!) ? [{ entry: byKey.get(i!)!, by: readingOf(j!) }] : []));
  const cand = new Set(args("cand").map(([i]) => i!).filter((i) => byKey.has(i)));
  const beats = args("beats").filter(([j, i]) => cand.has(j!) && cand.has(i!));
  const holding = new Set(args("sayHolds").map(([i]) => i!));
  const holds = fitting.filter((e) => holding.has(e.key));
  const lifted = new Set(withdrawn.map((w) => w.entry.key));
  const tacit = fitting.some((e) => e.ending === ENDING.resume && !lifted.has(e.key) && !cand.has(e.key));
  const test: SayTest | undefined = beats.some((b) => b[2] === "rules") ? "rule-over-person" : beats.length ? "ban" : tacit ? "stated-over-tacit" : withdrawn.length ? "withdrawn" : undefined;
  const behind = new Set([...holds.map((h) => h.reading), ...withdrawn.map((w) => w.by)]);
  const readings = t.readings.filter((id) => behind.has(id));
  return { act: claim, fitting, withdrawn, holds, verdict: verdictOf(holds, cand.size), ...(test ? { test } : {}), readings, left: t.left };
}
