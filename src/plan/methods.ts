/**
 * The methods of a store made ready for some tools (docs/meta/plan-planner.md#methods): each step in place of the call
 * that does it, or of another method for it, until every step is a call; or why a method can't be used with these tools.
 * No thing is filled in yet. Browser-safe: no Node APIs.
 */
import { sentenceWords } from "../generic-ui/described.js";
import { slotOf, type UiFunction } from "../generic-ui/manifest.js";
import { VOWEL } from "../grammar/jobs.generated.js";
import { rolesIn, stepsOf, type ActionEntry, type ActionHow, type ActionRecord, type ActionRole, type ActionTag, type HowStep, type HowSteps } from "../interpret/actions.js";
import { positive } from "../interpret/solve-questions.js";
import type { Reading, Term } from "../interpret/types.js";
import { does, tagKinds } from "../knowledge/methods.js";
import type { ClassifyTables } from "../parse/classify.js";
import { shapesOf, type CallShape } from "./relevance.js";
import { kindOf, saidIn, type Saying } from "./sayings.js";
import { saidFrames, tagIn } from "./trial-copy.js";

/** A name for a thing of a method: its tag, or a name of its own for a noun and for each tag of a method inside it. */
export type Name = string;
/** A call that a step comes to, with the name of what stands for each of its tags. */
export type Use = { tool: UiFunction; shape: CallShape; names: ReadonlyMap<ActionTag, Name> };
/** What a method says of its things, by their names. */
export type Said = { says: Saying; of: readonly Name[]; so: boolean };
/**
 * A method as calls. `before` has the steps that come before each one, and `backups` the calls that are taken when it is
 * refused. `nots`: calls not to take once every step of `after` is done. `gives`: what comes about once the steps of
 * `after` are done, by this method or by one inside it. `apart`: the names that are each another thing.
 */
export type Fitted = {
  entry: ActionEntry;
  steps: readonly { use: Use; backups: readonly Use[]; before: readonly number[] }[];
  nots: readonly { use: Use; after: readonly number[] }[];
  gives: readonly { entry: ActionEntry; said: readonly Said[]; after: readonly number[] }[];
  /** What the method itself brings about. */
  result: readonly Said[];
  doer: Name;
  apart: readonly (readonly Name[])[];
  kinds: ReadonlyMap<Name, string>;
};
/** A method that these tools can't follow, and why, in words that come after its label. `result`: what it would bring about, where that can be told. */
export type Unfit = { entry: ActionEntry; why: string; result: readonly Said[] };

/** Why no call stands for a step. */
class NoCall extends Error {}

type Build = { steps: { use: Use; backups: Use[]; before: number[] }[]; nots: { use: Use; after: number[] }[]; gives: { entry: ActionEntry; said: readonly Said[]; after: number[] }[]; apart: Name[][]; kinds: Map<Name, string> };

/** The most forms that one method is tried in, where its steps can each be done in several ways. */
const MOST_FORMS = 24;

/** The methods of a store, for a search. */
export type Methods = { fitted: readonly Fitted[]; unfit: readonly Unfit[] };

/** The verb of an act. A verb made from another one (*reads*, of *sees*) is not that act. */
const rootOf = ({ claim: { verb } }: Reading): string | undefined => (verb?.kind === "thing" ? verb.root : undefined);

const nounName = (kind: string): Name => `#${kind}`;

/** The name of a role's thing: its tag, or its noun. */
function nameOf({ tag, term }: Pick<ActionRole, "tag" | "term">): Name | undefined {
  const kind = kindOf(term);
  return tag ?? (kind === undefined ? undefined : nounName(kind));
}

/** What a method's result says, by names; undefined when no fact can hold it. */
function resultOf({ result }: ActionHow): Said[] | undefined {
  const said = saidIn(result.claim, saidFrames(result))?.map(({ says, of, so }) => ({ says, so, of: of.map((term: Term) => nameOf({ term, ...(tagIn(term, result) ? { tag: tagIn(term, result)! } : {}) })) }));
  return said?.every(({ of }) => of.every((n) => n !== undefined)) ? (said as Said[]) : undefined;
}

export function methodsFor(records: readonly Pick<ActionRecord, "hows" | "calls">[], { tools, tables }: { tools: readonly UiFunction[]; tables: ClassifyTables }): Methods {
  type Method = { how: ActionHow; tasks: { entry: ActionEntry; reading: Reading }[]; kinds: ReturnType<typeof tagKinds>; result: Said[] | undefined };
  const methods = records.flatMap(({ hows, calls }) => hows.map((how): Method => ({ how, tasks: calls.length ? calls : [{ entry: how.entry, reading: how.result }], kinds: tagKinds(how, tables), result: resultOf(how) })));
  const acting = tools.filter((t) => !t.query);

  /** Each call that says just what a step says. */
  const usesOf = (step: HowStep, kinds: Method["kinds"]): { tool: UiFunction; shape: CallShape; names: Map<ActionTag, Name> }[] => {
    // *And then not X* denies the act of X.
    const act: Reading = { ...step.reading, claim: positive(step.reading.claim).claim };
    return acting.flatMap((tool) =>
      shapesOf(tool).flatMap((shape) => {
        if (rootOf(shape.call.reading) !== step.verb || shape.call.roles.length !== step.roles.length || !does(shape.call.reading, act, kinds, tables)) return [];
        const names = new Map<ActionTag, Name>();
        for (const [tag, slot] of shape.slots) {
          const role = step.roles.find((r) => slotOf(r) === slot);
          const name = role && nameOf(role);
          if (name === undefined) return [];
          names.set(tag, name);
        }
        return [{ tool, shape, names }];
      }),
    );
  };

  /**
   * Each form of a method: `pick` chooses among what can do a step, and counts how many there were. `at` says which use of
   * the method this is, for the names of its own, and `outer` has the names that the step it stands for gives.
   */
  function build(method: Method, outer: ReadonlyMap<Name, Name>, at: string, out: Build, before: readonly number[], doer: Name, pick: (of: number) => number): number[] {
    const { how, kinds, result } = method;
    if (!result) throw new NoCall("its result says something that no fact can hold");
    const inner = new Map(outer);
    const named = (name: Name): Name => {
      const had = inner.get(name);
      if (had !== undefined) return had;
      const own = at === "" ? name : name.startsWith("#") ? name : name === VOWEL.open ? doer : `${at}${name}`;
      inner.set(name, own);
      return own;
    };
    const use = (one: ReturnType<typeof usesOf>[number], number: number, isTaken = true): Use => {
      const names = new Map([...one.names].map(([tag, name]) => [tag, named(name)]));
      if (isTaken && names.get(VOWEL.open) !== doer) throw new NoCall(`somebody else does its step ${number}, and a plan has only what its own doer does`);
      return { ...one, names };
    };
    let count = 0;
    const words = ({ reading }: HowStep): string => `«${sentenceWords(reading)}»`;
    const one = (step: HowStep): Use => {
      const found = usesOf(step, kinds);
      if (!found.length) throw new NoCall(`no tool does its step ${count}, ${words(step)}`);
      return use(found[pick(found.length)]!, count, !step.prohibition);
    };
    for (const role of [...rolesIn(how.entry, how.result), ...stepsOf(how.steps).flatMap((s) => s.roles)]) {
      const [name, kind] = [nameOf(role), kindOf(role.term)];
      if (name !== undefined && kind !== undefined) out.kinds.set(named(name), kind);
    }
    const start = out.steps.length;
    /** Put a part after the steps in `after`, and give the steps that what comes next has to wait for. */
    const put = (part: HowSteps, after: readonly number[]): number[] => {
      if (part.kind === "condition") throw new NoCall("a step of it is taken only if something holds, which no plan is made for yet");
      if (part.kind === "step") {
        count++;
        if (part.prohibition) {
          out.nots.push({ use: one(part), after: [...after] });
          return [...after];
        }
        const calls = usesOf(part, kinds);
        const inside = methods.flatMap((m) => (m.how === how ? [] : m.tasks.flatMap((task) => (rootOf(task.reading) === part.verb && does(task.reading, part.reading, kinds, tables) ? [{ m, task }] : []))));
        if (!calls.length && !inside.length) throw new NoCall(`no tool does its step ${count}, ${words(part)}`);
        const chosen = pick(calls.length + inside.length);
        if (chosen < calls.length) {
          out.steps.push({ use: use(calls[chosen]!, count), backups: [], before: [...after] });
          return [out.steps.length - 1];
        }
        const { m, task } = inside[chosen - calls.length]!;
        const own = new Map<Name, Name>();
        for (const role of rolesIn(task.entry, task.reading)) {
          const said = part.roles.find((r) => slotOf(r) === slotOf(role));
          const [from, to] = [nameOf(role), said && nameOf(said)];
          if (from !== undefined && to !== undefined) own.set(from, named(to));
        }
        try {
          return build(m, own, `${at}${start + count}/`, out, after, doer, pick);
        } catch (error) {
          // fallback: the reason goes on to whoever asked, with the method it is about
          if (error instanceof NoCall) throw new NoCall(`its step ${count} is done by ${m.how.entry.label}: ${error.message}`);
          throw error;
        }
      }
      if (part.run === "backup") {
        const [first, ...rest] = part.members.map((m) => {
          count++;
          if (m.kind !== "step") throw new NoCall(`a backup of it, at step ${count}, takes several calls`);
          return one(m);
        });
        out.steps.push({ use: first!, backups: rest, before: [...after] });
        return [out.steps.length - 1];
      }
      if (part.run === "anyOrder") return [...new Set(part.members.flatMap((m) => put(m, after)))];
      return part.members.reduce((last, m) => put(m, last), [...after]);
    };
    const last = put(how.steps, before);
    out.gives.push({ entry: how.entry, said: result.map((s) => ({ ...s, of: s.of.map(named) })), after: out.steps.map((_, i) => i).slice(start) });
    out.apart.push([...new Set([...inner].flatMap(([name, own]) => (name.startsWith("#") ? [] : [own])))]);
    return last;
  }

  const fitted: Fitted[] = [];
  const unfit: Unfit[] = [];
  for (const method of methods) {
    const { how: { entry }, result = [] } = method;
    // Each form is a list of choices, counted through like the digits of a number.
    let why: string | undefined;
    const forms: Fitted[] = [];
    let choices: number[] | undefined = [];
    while (choices && forms.length < MOST_FORMS) {
      const taken: readonly number[] = choices;
      const sizes: number[] = [];
      const out: Build = { steps: [], nots: [], gives: [], apart: [], kinds: new Map() };
      try {
        build(method, new Map(), "", out, [], VOWEL.open, (of) => (sizes.push(of), taken[sizes.length - 1] ?? 0));
        forms.push({ entry, ...out, result, doer: VOWEL.open });
      } catch (error) {
        // fallback: a form that comes to no calls is the answer for that form, and the caller gets its reason
        if (!(error instanceof NoCall)) throw error;
        why ??= error.message;
      }
      const digits = sizes.map((_, i) => taken[i] ?? 0);
      const at = digits.findLastIndex((d, i) => d + 1 < sizes[i]!);
      choices = at < 0 ? undefined : [...digits.slice(0, at), digits[at]! + 1];
    }
    if (forms.length) fitted.push(...forms);
    else unfit.push({ entry, why: why!, result });
  }
  return { fitted, unfit };
}
