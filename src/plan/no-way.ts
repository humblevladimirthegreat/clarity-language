/**
 * The conditions of a run that were not so and that its plan has no other way for (docs/meta/plan-executor.md#goal). A
 * plan's text can't say that something is missing there: a command whose *if* isn't so leaves nothing undone.
 * Browser-safe: no Node APIs.
 */
import { sentenceWords } from "../generic-ui/described.js";
import { throughAntecedent } from "../interpret/steps.js";
import type { Reading } from "../interpret/types.js";
import { idOf } from "./machine.js";
import type { GoalEnd, RunState } from "./record.js";
import { kindOf, saidIn } from "./sayings.js";
import { conditionsIn } from "./tree.js";
import { saidFrames } from "./trial-copy.js";

/** What a condition or a goal says, to find its opposite by: undefined when it says more than one thing, or something of a thing that no plain word names. */
function whatSays(condition: Reading, isGoal = false): { key: string; so: boolean } | undefined {
  const [said, ...more] = saidIn(condition.claim, saidFrames(condition)) ?? [];
  if (!said || more.length) return undefined;
  const of = said.of.map((term) => {
    const thing = throughAntecedent(term);
    return thing.kind === "thing" ? (thing.named ? thing.root : kindOf(thing)) : thing.kind === "listener" || (isGoal && thing.kind === "speaker") ? "listener" : thing.kind === "speaker" ? thing.kind : undefined;
  });
  // A goal's *I* is whoever acts, whom a plan calls *you*.
  return of.includes(undefined) ? undefined : { key: JSON.stringify([said.says.key, ...of]), so: said.so };
}

/**
 * The conditions that were not so and whose opposite the plan never asks: it says nothing of what to do then. One that
 * denies the goal is left out, since the goal is so where that isn't.
 */
export function noWayAt({ sentences, noes, aim }: Pick<RunState, "sentences" | "noes" | "aim">): GoalEnd["noWay"] {
  const conditions = sentences.flatMap(({ id, tree }, i) => (tree ? conditionsIn(tree).map(({ path, condition }) => ({ number: i + 1, at: idOf(id, path), condition, says: whatSays(condition) })) : []));
  const said = [...conditions.map(({ says }) => says), aim && whatSays(aim, true)];
  const isOpposed = (a: ReturnType<typeof whatSays>): boolean => said.some((b) => a && b && a.key === b.key && a.so !== b.so);
  return conditions.flatMap(({ number, at, condition, says }) => (noes.has(at) && !isOpposed(says) ? [{ number, words: sentenceWords(condition) }] : []));
}
