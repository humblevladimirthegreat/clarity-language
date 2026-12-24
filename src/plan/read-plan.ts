/**
 * The plan reader (docs/meta/ageben-plan.md): the readings of one paragraph in, its sentences with their steps out, or
 * every refusal, each naming its sentence and its rule. It reads readings alone, never the parse tree, and takes what a
 * command does from the evaluator (src/interpret/evaluate.ts). Browser-safe: no Node APIs.
 */
import { invariant } from "../assert.js";
import { HOSTED_KINDS } from "../grammar/hosted-kinds.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { shape, type Shape } from "../interpret/evaluate.js";
import { blankSites, isTimeHinge, type Host } from "../interpret/host.js";
import { statementKind } from "../interpret/kinds.js";
import { allReadings } from "../interpret/read.js";
import { commandBeyond, forceOf, type BeyondPart } from "../interpret/run.js";
import { isStanding, withdraws } from "../interpret/standing-orders.js";
import { commandBefore, startsWithThen } from "../interpret/then-stops.js";
import type { Detail, Frame, Reading, ReadingId, Term } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import type { LexWord } from "../parse/types.js";
import { rootOf } from "../realize/words.js";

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
 * One act of a sentence. `path` is the evaluator's (`PlanNode`) from the sentence down, with a bare `e` where the
 * evaluator numbers each member of a set. `conditions` are the clauses it is done under, outermost first, and
 * `repeats` the sets it is done once for each member of. `wait` is what ends a wait, and its deadline.
 */
export type PlanStep = {
  path: string;
  reading: Reading;
  verb: string;
  prohibition: boolean;
  conditions: Reading[];
  repeats: Term[];
  wait?: { until: Detail; by?: Detail };
};

/** One sentence of a plan. A question has no steps. `after` is the command it follows, when it starts with *and then* or *and then not*. */
export type PlanSentence = { id: ReadingId; reading: Reading; asks: boolean; after?: ReadingId; steps: PlanStep[]; tags: PlanTag[]; recalls: PlanRecall[] };

export type PlanRead = { sentences: PlanSentence[] } | { refusals: PlanRefusal[] };

/** A host that takes every verb, so that `commandBeyond` says only what no host could run. */
const ANY_HOST: Host<unknown> = {
  handler: () => () => {
    throw new Error("a plan is read, never run");
  },
  refer: () => ({ kind: "none" }),
};

/** The concrete sense of the root of *wait*. */
const WAIT = "bus-stop";

/** Times of day by their concrete senses: each comes by itself within a day. Any other noun is an event that may not come. */
const TIMES_OF_DAY = ["morning", "sunrise", "sunset", "nightfall", "night"] as const;
const UNITS: ReadonlySet<string> = new Set(HOSTED_KINDS.offset.amountOn.roots);

/** Whether a landmark says when by itself: a date or a clock time, an offset from now, a time of day. */
function isTime(term: Term | undefined, tables: ClassifyTables): boolean {
  if (term?.kind === "number") return true;
  if (term?.kind !== "thing") return false;
  if (UNITS.has(term.root)) return term.details.some((d) => d.values["number"] !== undefined);
  return term.values?.["ending"] === ENDING.concrete && TIMES_OF_DAY.some((sense) => rootOf({ sense }, tables) === term.root);
}

const gloss = (x: Detail | Frame): string | undefined => x.values["gloss"];

/** The word that names a term: a recall's binding holds the word, not the term. */
const wordOf = (t: Term): LexWord | undefined => (t.kind === "thing" ? t.head : t.kind === "list" ? t.join : t.kind === "clause" ? undefined : t.word);

/** A sentence's readings at any depth, the clauses its frames host too, which `allReadings` leaves out, and where each word that names a term is. */
type Said = { readings: Reading[]; words: Set<number> };

function saidIn(sentence: Reading): Said {
  const out: Said = { readings: [], words: new Set() };
  const seen = new Set<object>();
  const term = (t: Term | undefined): void => {
    if (!t || seen.has(t)) return;
    seen.add(t);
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

const under = (path: string, seg: string): string => (path ? `${path}/${seg}` : seg);

/** Whether a set given in an earlier step reaches this one: the binder's word, with no list of its own here. */
const reached = (f: Frame): boolean => f.key === "joinSeries:everythingBut" && f.family === "binder" && !f.hosted;

/** The acts of a command, in text order, off the evaluator's own tree. */
function stepsOf(sentence: Reading, turn: readonly Reading[]): PlanStep[] {
  const out: PlanStep[] = [];
  let set: Term | undefined;
  const walk = (s: Shape, path: string, conditions: Reading[], repeats: Term[]): void => {
    if (s.kind === "condition") return walk(s.yes, under(path, "if"), [...conditions, s.condition], repeats);
    if (s.kind === "join") return s.members.forEach((m, i) => walk(m, under(path, `m${i}`), conditions, repeats));
    if (s.kind === "each") {
      if (s.each.every) set = s.each.list;
      return walk(s.body, under(path, "e"), conditions, [...repeats, s.each.list]);
    }
    const { reading, verb, prohibition } = s;
    const again = set && reading.frames.some(reached) ? [set] : [];
    out.push({ path, reading, verb, prohibition, conditions, repeats: [...again, ...repeats] });
  };
  walk(shape(sentence, turn), "", [], []);
  return out;
}

/** What ends a step's wait, or the rules its time words break. An act that is not a wait takes none of them. */
function waitOf(step: PlanStep, tables: ClassifyTables): PlanStep["wait"] | PlanRule[] {
  const hinges = step.reading.claim.details.filter(isTimeHinge);
  const waits = step.verb === rootOf({ sense: WAIT }, tables) && !step.prohibition;
  const broken = hinges.flatMap((d): PlanRule[] => (waits && ["until", "by"].includes(gloss(d) ?? "") ? [] : [gloss(d) === "until" ? "until" : "beyond"]));
  if (broken.length || !waits) return broken;
  const untils = hinges.filter((d) => gloss(d) === "until");
  const by = hinges.find((d) => gloss(d) === "by" && isTime(d.hosted, tables));
  if (!untils.length) return ["wait-end"];
  if (!by && !untils.every((d) => isTime(d.hosted, tables))) return ["deadline"];
  return { until: untils[0]!, ...(by ? { by } : {}) };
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
      steps = stepsOf(reading, readings).map((step) => {
        const wait = waitOf(step, tables);
        if (!Array.isArray(wait)) return wait ? { ...step, wait } : step;
        wait.forEach((rule) => refuse(rule));
        return step;
      });
    }
    const after = startsWithThen(reading) ? commandBefore(readings.slice(0, i)) : undefined;
    return { id: reading.id, reading, asks: force === "question", ...(after ? { after: after.id } : {}), steps, tags: tags[i]!.map(({ tag, word }) => ({ tag, word })), recalls };
  });
  if (!refusals.length && sentences.every((s) => s.asks)) refusals.push({ sentence: readings[0]!.id, at: 1, rule: "no-step", why: PLAN_RULES["no-step"] });
  return refusals.length ? { refusals } : { sentences };
}

/** A refusal as one line for the plan's author. */
export const refusalText = (r: PlanRefusal): string => `sentence ${r.at}: ${r.why}`;
