/**
 * Which method uses which (docs/meta/ageben-plan.md#methods), and what is wrong with a method that the reader of its
 * steps can't say. Browser-safe: no Node APIs.
 */
import { readActions, stepsOf, type ActionHow, type ActionRecord } from "../interpret/actions.js";
import { CLAIM_ROLES } from "../interpret/claim-roles.js";
import { commandFrames } from "../interpret/run.js";
import { compoundHeads } from "../interpret/steps.js";
import type { Detail, Reading, Term } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { isCall, isHow, taskOf } from "./entry-type.js";
import { filled, meets, shapesOf } from "./rule-map.js";

/** A line of a task's description: its label, `<task>.how` or `<task>.call`, and its Ageben. */
export type TaskLine = { id: string; text: string };

/** The descriptions that the methods of a pack or a store are in, with the call lines of their tasks and their English. */
export function methodRecords(entries: readonly (TaskLine & { english?: string })[], tables: ClassifyTables): ActionRecord[] {
  const known = new Set(entries.filter((e) => isHow(e.id)).map((e) => taskOf(e.id)));
  const lines = entries.filter((e) => known.has(taskOf(e.id)) && (isHow(e.id) || isCall(e.id)));
  return readActions(lines.map(({ id, text, english }) => `@ ${id}\n${text}\n${english === undefined ? "" : `= ${english}\n`}`).join("\n"), tables);
}

/** One way to do a task, and what says that the task is done: its call lines, or this method's result when it has none. */
type Method = { id: string; how: ActionHow; tasks: readonly Reading[] };

const rootsOf = (term: Term, tables: ClassifyTables): Set<string> | undefined => (term.kind === "thing" ? new Set([term.root, ...compoundHeads(term, tables)]) : undefined);

/** The kind of each thing a method tags with a noun, by the variable that `shapesOf` gives the tag. */
export function tagKinds({ result, steps }: ActionHow, tables: ClassifyTables): Map<string, ReadonlySet<string>> {
  const links = [result, ...stepsOf(steps).map((step) => step.reading)].flatMap((r) => r.links.filter((link) => link.kind === "tag"));
  return new Map(links.flatMap(({ tagged, values }) => {
    const roots = tagged && rootsOf(tagged, tables);
    return roots ? [[`tag ${values!["tag"]}`, roots] as const] : [];
  }));
}

/** The stance, phase and polarity words of a claim, which make *has already changed O* another thing than *changes O*. */
const wordsOn = (reading: Reading): string =>
  commandFrames(reading)
    .filter((f) => f.family !== "binder" && f.family !== "hinge" && f.key !== "overlay:notional:stance")
    .map((f) => `${f.key} ${JSON.stringify(f.values)}`)
    .sort()
    .join("; ");

/** Whether doing `task` does `step`: the task says the same act, with every role and detail that the step has. A tag stands for anything of its kind. */
export function does(task: Reading, step: Reading, kinds: ReadonlyMap<string, ReadonlySet<string>>, tables: ClassifyTables): boolean {
  const shape = (r: Reading) => shapesOf([r], tables).claims[0]!;
  const sameDetail = (a: Detail, b: Detail): boolean => {
    if (a.key !== b.key || JSON.stringify(a.values) !== JSON.stringify(b.values)) return false;
    const [x, y] = [a.hosted && rootsOf(a.hosted, tables), b.hosted && rootsOf(b.hosted, tables)];
    return !x || !y || !x.isDisjointFrom(y);
  };
  return (
    CLAIM_ROLES.every((role) => !step.claim.roles[role] || task.claim.roles[role]) &&
    step.claim.details.every((d) => task.claim.details.some((t) => sameDetail(d, t))) &&
    wordsOn(task) === wordsOn(step) &&
    meets(shape(task), filled(shape(step), kinds)) !== undefined
  );
}

/**
 * Each way that the methods of a pack or a store lead back to themselves, as their labels from one round to itself again
 * (`a.how`, `b.how`, `a.how`). A step not to take uses nothing. Every set of methods that use each other gives at least
 * one. The lines of a task with no method, and those that describe no task, take no part.
 */
export function methodCycles(entries: readonly TaskLine[], tables: ClassifyTables): string[][] {
  const records = methodRecords(entries, tables);
  const methods = records.flatMap((r) => r.hows.map((how): Method => ({ id: how.entry.label, how, tasks: r.calls.length ? r.calls.map((c) => c.reading) : [how.result] })));
  const uses = new Map(
    methods.map((m) => {
      const kinds = tagKinds(m.how, tables);
      const steps = stepsOf(m.how.steps).filter((step) => !step.prohibition);
      return [m, methods.filter((other) => steps.some((step) => other.tasks.some((task) => does(task, step.reading, kinds, tables))))];
    }),
  );
  const cycles: string[][] = [];
  const done = new Set<Method>();
  const follow = (m: Method, path: readonly Method[]): void => {
    const from = path.indexOf(m);
    if (from >= 0) cycles.push([...path.slice(from), m].map((x) => x.id));
    if (from >= 0 || done.has(m)) return;
    for (const next of uses.get(m)!) follow(next, [...path, m]);
    done.add(m);
  };
  for (const m of methods) follow(m, []);
  return cycles;
}

/** What is wrong with a method in such a cycle, after its label. */
export const cycleFault = (cycle: readonly string[]): string => `${cycle[0]}: a method may not use itself, directly or through others: ${cycle.join(", ")}`;

/**
 * The step of a method's gloss that holds an act word or a blank. The grammar takes neither inside a clause, so such a
 * text has no reading whose steps could be refused.
 */
export function askingStep(gloss: string): string | undefined {
  const cause = gloss.split("bl-that-clause").slice(1).join("");
  let at = 1;
  for (const word of cause.split(/[\s|[\]]+/)) {
    if (word.startsWith("x-")) at++;
    if (word.startsWith("y-")) return `step ${at}: \`${word}\` starts a sentence of its own, and a step is an act with no act word`;
    if (/^[a-z]+-wh(\.|$)/.test(word)) return `step ${at}: \`${word}\` asks for something, and a step is an act`;
  }
  return undefined;
}
