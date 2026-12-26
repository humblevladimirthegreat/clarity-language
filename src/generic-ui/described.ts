/**
 * A role the command describes and does not name (docs/meta/generic-ui.md#described): *Azozon gave me a file. Send the
 * file to Alazun.* The command's word resumes a noun first said in a sentence that states a fact, so that sentence is
 * the description, and the noun's role in it is the unknown. Reads readings only (interpreter.md#reader-rules), and asks
 * no application: the host finds the query and makes the call (host.ts).
 */
import { CLAIM_ROLES, type ClaimRole } from "../interpret/claim-roles.js";
import { statementKind, type StatementKind } from "../interpret/kinds.js";
import { readingTree } from "../interpret/match.js";
import { throughAntecedent } from "../interpret/steps.js";
import { claimTerms } from "../interpret/translate-helpers.js";
import type { Claim, Detail, Reading, Term } from "../interpret/types.js";
import { plainReading } from "../interpret/view-told.js";
import { wordsUnder } from "../parse/scope.js";
import { holderIn, type Names } from "./narrow.js";
import type { QueryFit } from "./query.js";
import type { CallMade } from "./host.js";
import type { Value } from "./values.js";

/** The sentence that describes a noun, as written, with the role the noun fills there; or why no query could take it. */
export type Description = { text: string } & ({ reading: Reading; role: ClaimRole } | { why: string });

/**
 * A role's referent before its query has run: the queries that can find it, or why there is none. One object stands for
 * the noun through a command, so `value`, once found, serves each later step. `named` holds the applications named for
 * the query, by the description, the command's word or the person's answer; `asked` is the question its step waits on,
 * and `made` the query's call until an effect reports it.
 */
export type Described = { type: "described"; text: string; value?: Value; asked?: "may" | "which" | "application"; made?: CallMade } & ({ reading: Reading; fits: QueryFit[]; named: Set<string> } | { why: string });

/**
 * A role that several things fit, in a command that two applications could still run: which thing it is may follow from
 * which application, so the step asks for the application first. `value`, once found, serves each later step.
 */
export type Open = { type: "open"; term: Term; values: Value[]; value?: Value; asked?: "which" };

/** What a role refers to: a value, a described thing whose query has not run, or one of several that the application decides. */
export type Entity = Value | Described | Open;

export const isValue = (e: Entity): e is Value => e.type !== "described" && e.type !== "open";

/** The kinds that state no fact about a noun they mention first: it is looked up by the noun, since nothing yet says which one it is. */
const NO_FACT: ReadonlySet<StatementKind> = new Set(["question", "norm", "task", "requirement", "decision", "wish", "scenario"]);

/** What a sentence says, in its own words, its act word left out. */
export const sentenceWords = (reading: Reading): string => [...wordsUnder(reading.source.clause.units)].sort((a, b) => a.at! - b.at!).map((w) => w.raw).join(" ");

/** The nouns a claim's details host, at any depth. */
const hostedIn = (details: readonly Detail[]): Term[] =>
  details.flatMap((d) => [...(d.hosted ? [d.hosted, ...("details" in d.hosted ? hostedIn(d.hosted.details ?? []) : [])] : []), ...hostedIn(d.details ?? [])]);

const mentions = (claim: Claim): Term[] => [...claimTerms(claim), ...hostedIn(claim.details)];

/**
 * What describes a term, among the top-level readings said so far, or undefined when nothing does. A turn is read once
 * before it is logged and once after, so the noun is found by its place among the conversation's words, which is the same
 * in both.
 */
export function describedBy(term: Term, said: readonly Reading[], names: Names): Description | undefined {
  const noun = term.kind === "pronoun" ? throughAntecedent(term) : undefined;
  if (noun?.kind !== "thing" || noun.named) return undefined;
  const isNoun = (t: Term | undefined): boolean => t?.kind === "thing" && t.head.at === noun.head.at;
  const tree = readingTree(said);
  const reading = [...tree.keys()].find((r) => mentions(r.claim).some(isNoun));
  if (!reading) return undefined;
  let top = reading;
  for (let up = tree.get(top); up; up = tree.get(top)) top = up.reading;
  if ([reading, top].some((r) => statementKind(r).some((k) => NO_FACT.has(k)))) return undefined;
  const text = sentenceWords(top);
  const role = CLAIM_ROLES.find((r) => isNoun(reading.claim.roles[r]));
  if (!role) return { text, why: `nothing yields what «${text}» describes` };
  if (!plainReading(reading, tree)) return { text, why: `«${text}» does not say it is so` };
  const lost = noun.details.find((d) => holderIn(d, names) === undefined);
  if (lost) return { text, why: `no query takes ${lost.words.map((w) => w.raw).join(" ")} in «${text}»` };
  return { text, reading, role };
}
