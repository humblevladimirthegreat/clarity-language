/**
 * A plan's sentence as a tree of steps: the evaluator's own (`shape`, src/interpret/evaluate.ts), with each set put around
 * every step it reaches (universals-domains.md#bound-tags), since the evaluator runs a set over one step only. The plan
 * reader takes its steps from the tree, and the machine is read off it (docs/meta/ageben-plan.md). Browser-safe: no Node
 * APIs.
 */
import { reached, shape, type Each, type JoinRun, type Shape } from "../interpret/evaluate.js";
import type { Reading, Term } from "../interpret/types.js";

/** A node of a sentence. `path` is the evaluator's (`PlanNode`) from the sentence down, with a bare `e` where the evaluator numbers each member of a set. */
export type PlanTree =
  | { kind: "step"; path: string; reading: Reading; verb: string; prohibition: boolean }
  | { kind: "condition"; path: string; sense: string; condition: Reading; yes: PlanTree }
  | { kind: "join"; path: string; run: JoinRun; members: PlanTree[] }
  | { kind: "each"; path: string; each: Each; reading: Reading; body: PlanTree };

/** An act of a tree, with the clauses it is done under and the sets it is done once for each member of, outermost first. */
export type TreeStep = Extract<PlanTree, { kind: "step" }> & { conditions: Reading[]; repeats: Term[] };

type Part = { shape: Shape; path: string };
/** `reading` is the act the set is given in. */
type SetAt = { each: Each; path: string; reading: Reading };

export const under = (path: string, seg: string): string => (path ? `${path}/${seg}` : seg);

/** Each act in a shape, and each *every* set given there, outermost first. */
function actsAndSets({ shape: s, path }: Part): { acts: Reading[]; sets: SetAt[] } {
  if (s.kind === "step") return { acts: [s.reading], sets: [] };
  if (s.kind === "condition") return actsAndSets({ shape: s.yes, path: under(path, "if") });
  if (s.kind === "each") {
    const { acts, sets } = actsAndSets({ shape: s.body, path: under(path, "e") });
    return { acts, sets: [...(s.each.every ? [{ each: s.each, path, reading: s.reading }] : []), ...sets] };
  }
  const parts = s.members.map((m, i) => actsAndSets({ shape: m, path: under(path, `m${i}`) }));
  return { acts: parts.flatMap((p) => p.acts), sets: parts.flatMap((p) => p.sets) };
}

const reaches = ({ binder }: Each, act: Reading): boolean => !!binder && act.frames.some((f) => reached(f) && f.words.some((w) => binder.words.includes(w)));

/** A tree from a shape; the sets in `placed` are around it already. */
function build({ shape: s, path }: Part, placed: ReadonlySet<Each>): PlanTree {
  if (s.kind === "step") return { kind: "step", path, reading: s.reading, verb: s.verb, prohibition: s.prohibition };
  if (s.kind === "condition") return { kind: "condition", path, sense: s.hinge.sense, condition: s.condition, yes: build({ shape: s.yes, path: under(path, "if") }, placed) };
  if (s.kind === "each") {
    const body = build({ shape: s.body, path: under(path, "e") }, placed);
    return placed.has(s.each) ? body : { kind: "each", path, each: s.each, reading: s.reading, body };
  }
  return group(s.members.map((m, i) => ({ shape: m, path: under(path, `m${i}`) })), path, s.run, placed);
}

/** A join of parts, each run of them that a set in its first part reaches put inside that set. */
function group(parts: readonly Part[], path: string, run: JoinRun, placed: ReadonlySet<Each>): PlanTree {
  const members: PlanTree[] = [];
  for (let i = 0; i < parts.length; i++) {
    const { sets } = actsAndSets(parts[i]!);
    const last = (each: Each): number => parts.findLastIndex((p, k) => k > i && actsAndSets(p).acts.some((act) => reaches(each, act)));
    const wide = sets.filter(({ each }) => !placed.has(each) && last(each) > i);
    if (!wide.length) {
      members.push(build(parts[i]!, placed));
      continue;
    }
    const end = Math.max(...wide.map(({ each }) => last(each)));
    const body = group(parts.slice(i, end + 1), under(wide[0]!.path, "group"), run, new Set([...placed, ...wide.map((w) => w.each)]));
    members.push(wide.reduceRight<PlanTree>((inner, w) => ({ kind: "each", ...w, body: inner }), body));
    i = end;
  }
  return members.length === 1 ? members[0]! : { kind: "join", path, run, members };
}

/** The tree of a command. `turn` is the plan's readings, for a condition in the next sentence. */
export const treeOf = (sentence: Reading, turn: readonly Reading[]): PlanTree => build({ shape: shape(sentence, turn), path: "" }, new Set());

/** The acts of a tree, in text order. */
export function stepsIn(tree: PlanTree, conditions: Reading[] = [], repeats: Term[] = []): TreeStep[] {
  if (tree.kind === "condition") return stepsIn(tree.yes, [...conditions, tree.condition], repeats);
  if (tree.kind === "join") return tree.members.flatMap((m) => stepsIn(m, conditions, repeats));
  if (tree.kind === "each") return stepsIn(tree.body, conditions, [...repeats, tree.each.list]);
  return [{ ...tree, conditions, repeats }];
}

/** The conditions of a tree, in text order, one inside another too. */
export function conditionsIn(tree: PlanTree): Extract<PlanTree, { kind: "condition" }>[] {
  if (tree.kind === "condition") return [tree, ...conditionsIn(tree.yes)];
  if (tree.kind === "join") return tree.members.flatMap(conditionsIn);
  return tree.kind === "each" ? conditionsIn(tree.body) : [];
}
