/**
 * What an entry is, read from its own readings (docs/meta/knowledge-store.md#types): the statement kinds of its
 * clauses, and the steps and commitment of their standing. The store has no frame rule of its own: a method's shape is `readActions`'s `how` part.
 * Browser-safe: no Node APIs.
 */
import { invariant } from "../assert.js";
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

/** A `<name>.rule` label, in a text of action descriptions: the entry says what follows from how things are, and is no tool's. */
export const isRule = (id: string): boolean => /^[^.]+\.rule(-|$)/.test(id);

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

/** The clauses that a sentence's chain joins, at any depth, or the sentence itself. */
function clausesOf(reading: Reading): Reading[] {
  const inTerm = (term: Term): Reading[] => (term.kind === "clause" ? clausesOf(term.reading) : term.kind === "list" ? term.members.flatMap(inTerm) : []);
  return reading.claim.clauses ? inTerm(reading.claim.clauses) : [reading];
}

/** What one clause of an entry is on its own; no `type` when it is no fact, rule or policy. */
export type ClauseStanding = EntryStanding & { type?: "fact" | "rule" | "policy" };

/** The standing of each clause of a sentence, under the frames of the chain that joins it. */
export function clauseStandings(reading: Reading): ClauseStanding[] {
  const tree = readingTree([reading]);
  return clausesOf(reading).map((clause) => {
    const path = framePath(clause, tree);
    const { steps, ...standing } = pathStanding(path);
    const kinds = path.readings.map(statementKind);
    const type = kinds.some((ks) => ks.some((k) => k === "requirement" || k === "norm"))
      ? ("policy" as const)
      : !kinds.every((ks) => ks.includes("fact"))
        ? undefined
        : steps.some((s) => s.kind === "mode" && (s.mode === "scoped" || s.mode === "conditional"))
          ? ("rule" as const)
          : ("fact" as const);
    return { ...standing, ...(type ? { type } : {}) };
  });
}

/**
 * The standing of an entry, from its clauses: their commitment when they share one, else `no`, since the bare claim is
 * all of them. A clause that a source told makes the entry told, so that nothing takes its claim as the store's own.
 */
export function entryStanding(clauses: readonly EntryStanding[]): EntryStanding {
  const [first] = clauses;
  invariant(first, "an entry with no clause has no standing");
  const { owner } = clauses.find((c) => c.owner?.kind === "told") ?? clauses.find((c) => c.owner) ?? {};
  return { commitment: clauses.every((c) => c.commitment === first.commitment) ? first.commitment : "no", ...(owner ? { owner } : {}) };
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
