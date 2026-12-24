/**
 * What an entry is, read from its own readings (docs/meta/knowledge-store.md#types): its statement kinds, and the steps
 * and commitment of its standing. The store has no frame rule of its own: a method's shape is `readActions`'s `how` part.
 * Browser-safe: no Node APIs.
 */
import { readActions, type ActionHow } from "../interpret/actions.js";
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

/** A `<task>.call` label: the entry says which act a task is. */
export const isCall = (id: string): boolean => /^[^.]+\.call(-|$)/.test(id);

/** The task a label is about, before its dot. */
export const taskOf = (id: string): string => id.split(".")[0]!;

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

/** The method a text says, or why it says none. */
export function readMethod(text: string, tables: ClassifyTables): ActionHow | { why: string } {
  const [record] = readActions(`@ task.how\n${text}`, tables);
  return record!.hows[0] ?? { why: record!.gaps.map((gap) => gap.why).join("; ") };
}

/** Why a text is no call line, or nothing when it is one. */
export const callFault = (text: string, tables: ClassifyTables): string | undefined => readActions(`@ task.call\n${text}`, tables)[0]!.gaps.map((gap) => gap.why).join("; ") || undefined;

/** Whether a text says how a task is done: a result, and as its cause an act, or acts joined as the evaluator runs them. */
export const isMethod = (text: string, tables: ClassifyTables): boolean => !("why" in readMethod(text, tables));
