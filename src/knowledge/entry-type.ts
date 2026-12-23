/**
 * What an entry is, read from its own readings (docs/meta/knowledge-store.md#types): its statement kinds, and the steps
 * and commitment of its standing. The store has no frame rule of its own: a method's shape is `readActions`'s `gives`
 * convention with a sequence of acts as the cause. Browser-safe: no Node APIs.
 */
import { SERIES } from "../grammar/jobs.generated.js";
import { readActions } from "../interpret/actions.js";
import { statementKind } from "../interpret/kinds.js";
import { framePath, readingTree } from "../interpret/match.js";
import { commitment, standingOf, type Commitment, type OwnerKind } from "../interpret/standing.js";
import type { Reading, Term } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";

export type EntryType = "fact" | "rule" | "tool" | "method" | "policy";

/** How far the store's speaker stands behind an entry's bare claim, and whose claim it is when it is another's. */
export type EntryStanding = { commitment: Commitment["value"]; owner?: { kind: OwnerKind; party?: Term } };

/** A `<task>.how` label: the entry says how a task is done. */
export const isHow = (id: string): boolean => /^[^.]+\.how(-|$)/.test(id);

/** The standing of one reading of an entry. */
export function readingStanding(reading: Reading): EntryStanding & { type?: "fact" | "rule" | "policy" } {
  const steps = standingOf(framePath(reading, readingTree([reading])));
  const owner = steps.find((s) => s.kind === "owner");
  const kinds = statementKind(reading);
  const type = kinds.some((k) => k === "requirement" || k === "norm")
    ? ("policy" as const)
    : !kinds.includes("fact")
      ? undefined
      : steps.some((s) => s.kind === "mode" && (s.mode === "scoped" || s.mode === "conditional"))
        ? ("rule" as const)
        : ("fact" as const);
  return {
    commitment: commitment(steps).value,
    ...(owner?.kind === "owner" ? { owner: { kind: owner.owner, ...(owner.party ? { party: owner.party } : {}) } } : {}),
    ...(type ? { type } : {}),
  };
}

/** Whether a text says how a task is done: a result, and as its cause a sequence of acts. */
export function isMethod(text: string, tables: ClassifyTables): boolean {
  const act = readActions(`@ task.gives\n${text}`, tables)[0]?.gives[0]?.act;
  return act?.claim.clauses?.kind === "list" && act.claim.clauses.values["series"] === SERIES.and;
}
