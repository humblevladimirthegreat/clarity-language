/**
 * The plan reader (docs/meta/ageben-plan.md): the readings of one paragraph in, its sentences with their steps out, or
 * every refusal, each naming its sentence and its rule. It reads readings alone, never the parse tree, and takes what a
 * command does from the evaluator (src/interpret/evaluate.ts). Browser-safe: no Node APIs.
 */
import { invariant } from "../assert.js";
import { reached } from "../interpret/evaluate.js";
import { blankSites, isTimeHinge } from "../interpret/host.js";
import { statementKind } from "../interpret/kinds.js";
import { allReadings } from "../interpret/read.js";
import { ANY_HOST, commandBeyond, forceOf, type BeyondPart } from "../interpret/run.js";
import { isStanding, withdraws } from "../interpret/standing-orders.js";
import { commandBefore, startsWithThen } from "../interpret/then-stops.js";
import type { Detail, Frame, Reading, ReadingId, Term } from "../interpret/types.js";
import { hedgedFrames } from "../interpret/value.js";
import type { ClassifyTables } from "../parse/classify.js";
import type { LexWord } from "../parse/types.js";
import { rootOf } from "../realize/words.js";
import { isTime } from "./clock.js";
import { stepsIn, treeOf, type PlanTree, type TreeStep } from "./tree.js";

/** The rules that refuse a plan, each with what it tells the author (docs/meta/ageben-plan.md#refusals). */
export const PLAN_RULES = {
  statement: "it states something, and a plan holds only commands and questions with a blank",
  prohibition: "a *don't* is no step; a step not to take comes after another one, joined by *and then not*",
  "standing-order": "a standing order changes what is done later, and is never a plan's step",
  "yes-no": "a yes / no question has no blank for a later step to use",
  hole: "each blank of a question needs a tag, or no step can use the answer",
  until: "*until* goes only with a wait; for a retry, say each try, joined by *failing that*",
  "wait-end": "a wait says what it waits for, with *until*",
  deadline: "a wait for an event needs a deadline: *by* and a time",
  tag: "it recalls a tag that nothing earlier in the plan was given",
  answer: "it uses the answer to a question the plan has not asked yet",
  beyond: "a step holds something that no run of a plan can do",
  "no-step": "a plan needs a command",
} as const;

export type PlanRule = keyof typeof PLAN_RULES;

/** Why a text is no plan: the sentence, its place in the plan from 1, the rule, and the rule in words with what broke it. */
export type PlanRefusal = { sentence: ReadingId; at: number; rule: PlanRule; why: string };

/** A tag given in a plan: its vowels' jobs (`back`), and the word it names. */
export type PlanTag = { tag: string; word: LexWord };

/** A tag recalled in a plan: the sentence that gave what it names, and whether that is the answer to a question. */
export type PlanRecall = PlanTag & { from: ReadingId; answer: boolean };

/**
 * One act of a sentence. `wait` is what ends a wait, and its deadline; `event` when that may not come by itself, so that
 * only the deadline is sure to.
 */
export type PlanStep = Omit<TreeStep, "kind"> & { wait?: { until: Detail; by?: Detail; event: boolean } };

/** One sentence of a plan. A question has no steps and no `tree`. `after` is the command it follows, when it starts with *and then* or *and then not*. */
export type PlanSentence = { id: ReadingId; reading: Reading; asks: boolean; after?: ReadingId; tree?: PlanTree; steps: PlanStep[]; tags: PlanTag[]; recalls: PlanRecall[] };

export type PlanRead = { sentences: PlanSentence[] } | { refusals: PlanRefusal[] };

/** The concrete sense of the root of *wait*. */
const WAIT = "bus-stop";

const gloss = (x: Detail | Frame): string | undefined => x.values["gloss"];

/** The word that names a term: a recall's binding holds the word, not the term. */
const wordOf = (t: Term): LexWord | undefined => (t.kind === "thing" ? t.head : t.kind === "list" ? t.join : t.kind === "clause" ? undefined : t.word);

/** A sentence's readings and terms at any depth, and where each word that names a term is. */
type Said = { readings: Reading[]; terms: Term[]; words: Set<number> };

function saidIn(sentence: Reading): Said {
  const out: Said = { readings: [], terms: [], words: new Set() };
  const seen = new Set<object>();
  const term = (t: Term | undefined): void => {
    if (!t || seen.has(t)) return;
    seen.add(t);
    out.terms.push(t);
    const at = wordOf(t)?.at;
    if (at !== undefined) out.words.add(at);
    if (t.kind === "clause") reading(t.reading);
    if (t.kind === "list") t.members.forEach(term);
    if ("details" in t) t.details?.forEach(detail);
    if (t.kind === "list") t.sharedDetails?.forEach(detail);
  };
  const detail = (d: Detail): void => {
    term(d.hosted);
    d.content?.forEach(reading);
    d.details?.forEach(detail);
  };
  const reading = (r: Reading): void => {
    if (seen.has(r)) return;
    seen.add(r);
    out.readings.push(r);
    r.frames.forEach((f) => (term(f.hosted), term(f.party), f.content?.forEach(reading)));
    term(r.claim.verb);
    Object.values(r.claim.roles).forEach(term);
    r.claim.predicate.forEach(term);
    r.claim.details.forEach(detail);
    term(r.claim.clauses);
  };
  allReadings([sentence]).forEach(reading);
  return out;
}

/** The terms of a sentence that `word` names. */
export const termsNamed = ({ reading }: PlanSentence, word: LexWord): Term[] => saidIn(reading).terms.filter((t) => wordOf(t) === word);

/**
 * The terms of a plan, each by a key that the same text always gives it: its word's place and spelling, and which of the
 * word's terms it is. So a text that is read otherwise later finds no term for a key, and never another word's.
 */
export function termKeys(sentences: readonly PlanSentence[]): Map<string, Term> {
  const out = new Map<string, Term>();
  for (const term of sentences.flatMap(({ reading }) => saidIn(reading).terms)) {
    const word = wordOf(term);
    if (word?.at === undefined) continue;
    const key = `${word.at} ${word.raw}`;
    let nth = 1;
    while (out.has(nth > 1 ? `${key} ${nth}` : key)) nth++;
    out.set(nth > 1 ? `${key} ${nth}` : key, term);
  }
  return out;
}

/** The terms that a reading holds, at any depth. */
export const termsIn = (reading: Reading): Term[] => saidIn(reading).terms;

/** Each tag given to a phrase in a sentence, and whether the phrase is a question's blank. */
const tagsOf = (said: Said): (PlanTag & { blank: boolean })[] =>
  said.readings.flatMap((r) =>
    r.links.flatMap((l) => {
      const word = l.kind === "tag" && l.tagged && wordOf(l.tagged);
      return word ? [{ tag: l.values!["tag"]!, word, blank: l.tagged!.kind === "blank" }] : [];
    }),
  );

/** Each tag a sentence recalls, and the word it is bound to. */
const recallsOf = (said: Said): { tags: readonly string[]; word: LexWord; names?: LexWord }[] =>
  said.readings.flatMap((r) =>
    r.links.flatMap(({ bind }) => {
      const family = bind?.pronoun.family;
      return bind && family?.kind === "tag" ? [{ tags: family.vowels, word: bind.pronoun, ...(bind.antecedent ? { names: bind.antecedent } : {}) }] : [];
    }),
  );

/** A rule that a step breaks, with the word that breaks it where the rule alone doesn't say. */
type Broken = { rule: PlanRule; word?: string };

/**
 * What ends a step's wait, or the rules its time words break. An act that is not a wait takes none of them. A wait does
 * nothing but end, so whatever else it says, such as a clock time beside its date, nothing would ever read.
 */
function waitOf(step: Omit<PlanStep, "wait">, tables: ClassifyTables): PlanStep["wait"] | Broken[] {
  const { details, roles } = step.reading.claim;
  const hinges = details.filter(isTimeHinge);
  if (step.verb !== rootOf({ sense: WAIT }, tables) || step.prohibition) return hinges.map((d) => ({ rule: gloss(d) === "until" ? "until" : "beyond" }));
  const untils = hinges.filter((d) => gloss(d) === "until");
  const until = untils.find((d) => !isTime(d.hosted, tables)) ?? untils[0];
  const by = hinges.find((d) => gloss(d) === "by" && isTime(d.hosted, tables));
  if (!until) return [{ rule: "wait-end" }];
  const event = !isTime(until.hosted, tables);
  if (event && !by) return [{ rule: "deadline" }];
  const said = (words: readonly (LexWord | undefined)[]): Broken => ({ rule: "beyond", word: words.flatMap((w) => w?.raw ?? []).join(" ") });
  const unread = [
    ...details.filter((d) => d !== until && d !== by).map((d) => said([...d.words, d.hosted && wordOf(d.hosted)])),
    ...Object.values(roles).map((term) => said([wordOf(term)])),
  ];
  return unread.length ? unread : { until, ...(by ? { by } : {}), event };
}

/** The rule a part the loop calls beyond breaks in a plan: none for a wait's time words, which {@link waitOf} reads, or a set that reaches a later step. */
function ruleOf({ kind, frame }: BeyondPart): PlanRule | undefined {
  if (kind === "detail" || (frame && reached(frame))) return undefined;
  if (frame?.key === "lexReading:restrictor") return "standing-order";
  return frame && gloss(frame) === "until" ? "until" : "beyond";
}

/** The plan that a paragraph's readings make, or why they make none. */
export function readPlan(readings: readonly Reading[], tables: ClassifyTables): PlanRead {
  invariant(readings.length, "a plan's text holds no sentence");
  const refusals: PlanRefusal[] = [];
  const said = readings.map(saidIn);
  const tags = said.map(tagsOf);
  const sentences = readings.map((reading, i): PlanSentence => {
    const refuse = (rule: PlanRule, what?: string): void => {
      if (!refusals.some((r) => r.at === i + 1 && r.rule === rule)) refusals.push({ sentence: reading.id, at: i + 1, rule, why: what ? `${PLAN_RULES[rule]} (${what})` : PLAN_RULES[rule] });
    };
    for (const r of said[i]!.readings) for (const u of r.unread) refuse("beyond", u.construction);
    for (const r of said[i]!.readings) for (const { frame } of hedgedFrames(r)) refuse("beyond", frame.construction);
    for (const r of said[i]!.readings) for (const [a, b] of r.unordered) refuse("beyond", `${a.key} / ${b.key}`);
    const recalls = recallsOf(said[i]!).flatMap(({ tags: called, word, names }): PlanRecall[] => {
      const from = names ? said.findIndex((s) => names.at !== undefined && s.words.has(names.at)) : -1;
      const tag = called.join("+");
      if (from >= 0) return [{ tag, word, from: readings[from]!.id, answer: tags[from]!.some((t) => t.blank && t.word.at === names!.at) }];
      refuse(tags.slice(i + 1).some((later) => later.some((t) => t.blank && called.includes(t.tag))) ? "answer" : "tag", word.raw);
      return [];
    });
    const force = forceOf(reading);
    let steps: PlanStep[] = [];
    let tree: PlanTree | undefined;
    if (force === "question") {
      const given = new Set(tags[i]!.filter((t) => t.blank).map((t) => t.word.at));
      if (reading.frames.some((f) => f.values["ask"] === "yesNo")) refuse("yes-no");
      else if (!blankSites(reading.claim).every(({ blank }) => given.has(wordOf(blank)?.at)) || !given.size) refuse("hole");
    } else if (force === "prohibition") refuse("prohibition");
    else if (force !== "command") refuse("statement");
    else if (isStanding(reading) || withdraws(reading) || statementKind(reading).includes("norm")) refuse("standing-order");
    else {
      for (const part of commandBeyond(reading, "command", ANY_HOST)) {
        const rule = ruleOf(part);
        if (rule) refuse(rule, part.name);
      }
      tree = treeOf(reading, readings);
      steps = stepsIn(tree).map(({ kind: _, ...step }) => {
        const wait = waitOf(step, tables);
        if (!Array.isArray(wait)) return wait ? { ...step, wait } : step;
        wait.forEach(({ rule, word }) => refuse(rule, word));
        return step;
      });
    }
    const after = startsWithThen(reading) ? commandBefore(readings.slice(0, i)) : undefined;
    return { id: reading.id, reading, asks: force === "question", ...(after ? { after: after.id } : {}), ...(tree ? { tree } : {}), steps, tags: tags[i]!.map(({ tag, word }) => ({ tag, word })), recalls };
  });
  if (!refusals.length && sentences.every((s) => s.asks)) refusals.push({ sentence: readings[0]!.id, at: 1, rule: "no-step", why: PLAN_RULES["no-step"] });
  return refusals.length ? { refusals } : { sentences };
}

/** A refusal as one line for the plan's author. */
export const refusalText = (r: PlanRefusal): string => `sentence ${r.at}: ${r.why}`;
