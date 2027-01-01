/**
 * One step tried on a trial copy (docs/meta/plan-planner.md#looking-ahead): whether each thing the step needs is so
 * there, by the solver, and the copy as it is after the step. Nothing is called, and the copy given stays as it is.
 * Browser-safe: no Node APIs.
 */
import { VOWEL } from "../grammar/jobs.generated.js";
import type { Value } from "../generic-ui/values.js";
import { tagsIn, type ActionEntry, type ActionGive, type ActionNeed, type ActionRecord, type ActionTag, type Tagged } from "../interpret/actions.js";
import { CLAIM_ROLES } from "../interpret/claim-roles.js";
import type { Log } from "../interpret/log.js";
import { follows, prepare, type Answer, type Prepared } from "../interpret/solve-browser.js";
import type { Claim, Reading, Term } from "../interpret/types.js";
import { asStore } from "../knowledge/derived.js";
import type { ClassifyTables } from "../parse/classify.js";
import { filledBy, obeying, type Obeyed } from "./owed.js";
import { kindOf, saidIn, wordingOf } from "./sayings.js";
import type { Instruction } from "./standing.js";
import { both, clausesOf, factsOn, holdsFact, openTags, revise, saidFrames, tagIn, truthOf, waysIn, type Clause, type Fact, type Revised, type Rules, type TrialCopy, type Truth } from "./trial-copy.js";

/** A step: what a description says of its act, and what stands for each tag. Without A, a thing does it to itself. */
export type Step = { act: ActionRecord; things: Tagged<Value> };

/** Whether one need of a step holds; `asked` has the solver's part in it. */
export type NeedFound = { need: ActionNeed; so: Truth; asked: { prepared: Prepared; answer: Answer }[] };

/** `log`: what else the solver is told, such as the rules of a store; it holds no fact that a step can change. */
export type Asking = { tables: ClassifyTables; log?: Pick<Log, "readings"> & Partial<Log> };

const DOER = VOWEL.open;

/** Whether a line about this act is about the step: each tag stands for something, but for the doer when there is none. */
const isAbout = (act: Reading, { things }: Step): boolean => tagsIn(act).every((tag) => things[tag] || (tag === DOER && !things[DOER]));

const termsOf = ({ roles, details }: Claim): Term[] => [...CLAIM_ROLES.flatMap((role) => roles[role] ?? []), ...details.flatMap((d) => d.hosted ?? [])];

const asReading = (id: string, claim: Claim, frames: Reading["frames"]): Reading => ({ id: `${id}:0.0`, source: undefined as never, frames, order: [], unordered: [], claim, links: [], unread: [] });

/** Each way to put a thing of its kind to every noun of a claim (*a magnifier*), and whether it is one; undefined when a term is neither a tag nor such a noun. */
function nounsOf(copy: TrialCopy, condition: Reading): { nouns: Map<Term, Value>; so: Truth }[] | undefined {
  let ways: { nouns: Map<Term, Value>; so: Truth }[] = [{ nouns: new Map(), so: "yes" }];
  for (const term of termsOf(condition.claim)) {
    if (tagIn(term, condition)) continue;
    const kind = kindOf(term);
    if (kind === undefined) return undefined;
    const known = [...(copy.facts.get(kind)?.values() ?? [])].filter((f) => f.so !== "no");
    ways = ways.flatMap(({ nouns, so }) => known.map((f) => ({ nouns: new Map([...nouns, [term, f.of[0]!]]), so: both(so, f.so) })));
  }
  return ways;
}

/** What the solver answered a caller, by the whole of what it was asked and told: a plan's search asks one need again in every order of its steps, where what it is about is as it was. */
const answered = new WeakMap<Asking, Map<string, Promise<NeedFound["asked"][number]>>>();

/** The solver's answer to a question about some things, from what the copy holds of them. */
async function ask(copy: TrialCopy, question: Reading, things: readonly Value[], left: readonly Fact[], asking: Asking, asked: NeedFound["asked"], more: readonly Reading[] = []): Promise<Truth> {
  const { tables, log } = asking;
  const facts = [...factsOn(copy, things, log ? "some" : "every"), ...left].filter((f) => f.so !== "unknown");
  const solved = async (): Promise<NeedFound["asked"][number]> => {
    const told = facts.map(({ says, of, so }, i) => asReading(`fact${i}`, wordingOf(tables).claim(says, of, so === "yes"), [...says.frames]));
    const all = { ...log, readings: [...(log?.readings ?? []), ...told, ...more] };
    const prepared = await prepare(all, question, asStore(tables));
    return { prepared, answer: await follows(all, question, asStore(tables), prepared) };
  };
  const key = JSON.stringify([question, more, facts.map(({ says, of, so }) => [says.key, of, so])]);
  const had = answered.get(asking) ?? new Map<string, ReturnType<typeof solved>>();
  answered.set(asking, had);
  const one = had.get(key) ?? solved();
  had.set(key, one);
  const found = await one;
  asked.push(found);
  const { verdict } = found.answer;
  return verdict === "yes" || verdict === "no" ? verdict : "unknown";
}

/** Whether a condition holds in the copy with its tags filled: each thing it says is a question of its own. */
async function holds(copy: TrialCopy, condition: Reading, tags: Tagged<Value>, asking: Asking, asked: NeedFound["asked"]): Promise<Truth> {
  const ways = nounsOf(copy, condition);
  const said = saidIn(condition.claim, saidFrames(condition));
  if (!ways || !said || tagsIn(condition).some((tag) => !tags[tag])) return "unknown";
  const { claim } = wordingOf(asking.tables);
  // With a noun, a copy that is not closed may not know of every thing of the kind.
  let any: Truth = copy.closed || termsOf(condition.claim).every((term) => tagIn(term, condition)) ? "no" : "unknown";
  for (const { nouns, so: ofKind } of ways) {
    let so = ofKind;
    for (const { says, of: terms, so: stated } of said) {
      if (so === "no") break;
      const of = terms.map((term) => nouns.get(term) ?? tags[tagIn(term, condition)!]!);
      const fact: Fact = { says, of, so: truthOf(copy, says, of) };
      // What a closed copy leaves out is not so, which the solver does not take from its silence.
      so = both(so, await ask(copy, asReading("need", claim(says, of, stated), [...says.frames]), of, holdsFact(copy, fact) ? [] : [fact], asking, asked));
    }
    if (so === "yes") return "yes";
    if (so === "unknown") any = so;
  }
  return any;
}

/**
 * Whether each need of a step holds in the copy. A need with a case is about each thing the case fits, and holds where the
 * case is known not to be so. What the solver refuses or can't take up can't be told.
 */
export async function needsOf(copy: TrialCopy, step: Step, asking: Asking): Promise<NeedFound[]> {
  const found: NeedFound[] = [];
  for (const need of step.act.needs) {
    const { reading, condition, when = [] } = need;
    // What is asked of the doer can't be asked where a thing does it to itself.
    if (!isAbout(reading, step) || (!step.things[DOER] && tagsIn(condition).includes(DOER))) continue;
    const asked: NeedFound["asked"] = [];
    const cases = when.map(clausesOf);
    let so: Truth = "yes";
    if (!cases.every((c) => c !== undefined)) so = "unknown";
    else {
      const ways = [...waysIn(copy, cases.flat(), step.things, true)].sort((a, b) => Number(b.so === "yes") - Number(a.so === "yes"));
      // The case may also fit something that a copy that is not closed knows nothing of.
      if (!copy.closed && ways[0]?.so !== "yes" && cases.flat().some((c) => openTags(c, step.things).length)) so = "unknown";
      for (const way of ways) {
        if (so === "no" || (so === "unknown" && way.so === "unknown")) break;
        const met = await holds(copy, condition, way.tags, asking, asked);
        so = both(so, way.so === "yes" || met === "yes" ? met : "unknown");
      }
    }
    found.push({ need, so, asked });
  }
  return found;
}

/**
 * What stands for a tag that a result's act has and the step leaves open (*A pays E the money O*, where the call says only
 * *money*): what is of the kind the result names it by, and meets each need that has a noun of that kind in its place.
 */
function openThings(copy: TrialCopy, step: Step, { result, act }: ActionGive): { tags: Tagged<Value>; so: Truth }[] {
  let ways: { tags: Tagged<Value>; so: Truth }[] = [{ tags: step.things, so: "yes" }];
  for (const tag of tagsIn(act).filter((t) => t !== DOER && !step.things[t])) {
    const term = termsOf(result.claim).find((t) => tagIn(t, result) === tag);
    const kind = term && kindOf(term);
    if (kind === undefined) return [];
    const named: Clause[] = step.act.needs.flatMap(({ condition }) => clausesOf(condition) ?? []).filter((c) => c.of.some((slot) => "kind" in slot && slot.kind === kind));
    const needs = named.map((c) => ({ ...c, of: c.of.map((slot) => ("kind" in slot && slot.kind === kind ? { tag } : slot)) }));
    const known = [...(copy.facts.get(kind)?.values() ?? [])].filter((f) => f.so !== "no");
    ways = ways.flatMap(({ tags, so }) => known.flatMap((f) => [...waysIn(copy, needs, { ...tags, [tag]: f.of[0]! }, true)].map((way) => ({ tags: way.tags, so: both(both(so, f.so), way.so) }))));
  }
  // Where several would do, nothing says which one it is.
  return ways.length > 1 ? ways.map((way) => ({ ...way, so: "unknown" })) : ways;
}

/** `beyond`: each result that no fact of a copy can hold, so the copy says nothing of it. The rest is what the standing instructions make of the step. */
export type Played = Revised & { beyond: readonly ActionEntry[] } & Omit<Obeyed, "dues">;

/** The copy as it is after the step: its results are news to it, and the rules say what follows and what ends. It does not ask whether the step's needs hold. `more`: what else comes about with it, as a method has it. */
export function played(copy: TrialCopy, step: Step, rules: Rules, more: readonly Fact[] = []): Played {
  const news: Fact[] = [];
  const beyond: ActionEntry[] = [];
  for (const give of step.act.gives) {
    const { entry, result, act, when = [] } = give;
    if (tagsIn(act).some((tag) => tag !== DOER && !step.things[tag] && !termsOf(result.claim).some((t) => tagIn(t, result) === tag && kindOf(t) !== undefined))) continue;
    const said = clausesOf(result);
    const cases = when.map(clausesOf);
    if (!said || !cases.every((c) => c !== undefined)) {
      beyond.push(entry);
      continue;
    }
    // The case is about how things are before the act.
    const ways = openThings(copy, step, give).flatMap((open) => [...waysIn(copy, cases.flat(), open.tags, true)].map((way) => ({ tags: way.tags, so: both(open.so, way.so) })));
    for (const { tags, so } of ways)
      for (const clause of said) {
        const of = clause.of.map((slot) => ("tag" in slot ? tags[slot.tag] : undefined));
        if (!of.every((v) => v !== undefined)) continue;
        const made: Truth = clause.so ? "yes" : "no";
        if (so === "yes") news.push({ says: clause.says, of, so: made });
        else if (truthOf(copy, clause.says, of) !== made) news.push({ says: clause.says, of, so: "unknown" });
      }
  }
  const once = revise(copy, news, rules);
  const { copy: after, clashes } = more.length && !once.clashes.length ? revise(once.copy, more, rules) : once;
  const { dues, ...obeyed } = rules.instructions?.length ? obeying(copy, after, step, rules.instructions) : { dues: after.dues, set: [], does: [], as: [], after: [], spares: [], lacks: [], barred: [] };
  return { copy: { ...after, dues }, clashes, beyond, ...obeyed };
}

/**
 * The solver's answer to whether the condition of an instruction is so of these things once the step is done, whose act
 * it is told of beside what the copy holds.
 */
export async function hasComeTrue(after: TrialCopy, step: Step, { condition: { parts, kinds } }: Instruction<Value>, tags: Tagged<Value>, asking: Asking, asked: NeedFound["asked"] = []): Promise<Truth> {
  const { about } = wordingOf(asking.tables);
  const call = step.act.calls.filter(({ reading }) => isAbout(reading, step)).sort((a, b) => b.roles.length - a.roles.length)[0];
  const act = call && asReading("act", about(call.reading.claim, (term) => step.things[tagIn(term, call.reading)!]), []);
  let so = Object.entries(kinds).reduce<Truth>((all, [tag, kind]) => both(all, truthOf(after, { key: kind }, [tags[tag as keyof typeof tags]!])), "yes");
  for (const { sentence, tagOf, said, deed } of parts) {
    const byAct = !!deed && !!filledBy(after, deed, step, tags);
    const facts = said.map(({ says, of }): Fact => ({ says, of: of.map((slot) => tags[(slot as { tag: ActionTag }).tag]!), so: "no" }));
    const left = byAct ? [] : facts.map((f) => ({ ...f, so: truthOf(after, f.says, f.of) })).filter((f) => !holdsFact(after, f));
    const question = asReading("condition", about(sentence.claim, (term) => tags[tagOf.get(term)!]), []);
    so = both(so, await ask(after, question, [...tagOf.values()].map((tag) => tags[tag]!), left, asking, asked, byAct && act ? [act] : []));
  }
  return so;
}
