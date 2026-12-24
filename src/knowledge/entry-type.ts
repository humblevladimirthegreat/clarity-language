/**
 * What an entry is, read from its own readings (docs/meta/knowledge-store.md#types): its statement kinds, and the steps
 * and commitment of its standing. The store has no frame rule of its own: a method's shape is `readActions`'s `gives`
 * convention with a sequence of acts as the cause. Browser-safe: no Node APIs.
 */
import { SERIES } from "../grammar/jobs.generated.js";
import { readActions } from "../interpret/actions.js";
import { statementKind } from "../interpret/kinds.js";
import { framePath, readingTree, type FramePath } from "../interpret/match.js";
import { commitment, standingOf, type Commitment, type OwnerKind, type Step } from "../interpret/standing.js";
import type { Reading, Term } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";

export type EntryType = "fact" | "rule" | "tool" | "method" | "policy" | "plan";

/** How far the store's speaker stands behind an entry's bare claim, and whose claim it is when it is another's. */
export type EntryStanding = { commitment: Commitment["value"]; owner?: { kind: OwnerKind; party?: Term } };

/** A `<task>.how` label: the entry says how a task is done. */
export const isHow = (id: string): boolean => /^[^.]+\.how(-|$)/.test(id);

/** A `<name>.plan` label: the entry says what could be done, and orders nothing (docs/meta/ageben-plan.md). */
export const isPlan = (id: string): boolean => /^[^.]+\.plan(-|$)/.test(id);

/** The standing of the claim at the end of a frame path, with the steps it is read from. */
export function pathStanding(path: FramePath): EntryStanding & { steps: Step[] } {
  const steps = standingOf(path);
  const owner = steps.find((s) => s.kind === "owner");
  return {
    commitment: commitment(steps).value,
    ...(owner?.kind === "owner" ? { owner: { kind: owner.owner, ...(owner.party ? { party: owner.party } : {}) } } : {}),
    steps,
  };
}

/** The standing of one reading of an entry. */
export function readingStanding(reading: Reading): EntryStanding & { type?: "fact" | "rule" | "policy" } {
  const { steps, ...standing } = pathStanding(framePath(reading, readingTree([reading])));
  const kinds = statementKind(reading);
  const type = kinds.some((k) => k === "requirement" || k === "norm")
    ? ("policy" as const)
    : !kinds.includes("fact")
      ? undefined
      : steps.some((s) => s.kind === "mode" && (s.mode === "scoped" || s.mode === "conditional"))
        ? ("rule" as const)
        : ("fact" as const);
  return { ...standing, ...(type ? { type } : {}) };
}

/** What a method's text says to do: the sequence of acts that is the cause of its result; nothing when the text is no method. */
export function methodAct(text: string, tables: ClassifyTables): Reading | undefined {
  const act = readActions(`@ task.gives\n${text}`, tables)[0]?.gives[0]?.act;
  return act?.claim.clauses?.kind === "list" && act.claim.clauses.values["series"] === SERIES.and ? act : undefined;
}

/** Whether a text says how a task is done: a result, and as its cause a sequence of acts. */
export const isMethod = (text: string, tables: ClassifyTables): boolean => methodAct(text, tables) !== undefined;
