/**
 * Clause joins for the realizer (joins.md#clause-joins, clause-sequence.md#clause-sequence): a join that starts with `x`
 * goes between the clauses it joins (first clause, join, second clause); a different join word closes everything before
 * it as one group, which stays on the left (`[[A | x-or-exactly-one | B] | x-and | C]`); `-n` on a clause join tells
 * the clauses in the order they happened (`x-and-then`). The act words at the start of the turn are about every clause,
 * so they stand before the bracket (`y-command | [v-sit | x-and-then | v-walk]`).
 */
import { ENDING, ROLE, SERIES } from "../grammar/jobs.generated.js";
import { memberText } from "../forms/set-jobs.js";
import type { Pos } from "../parse/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import type { MeaningClaim, MeaningDetail, MeaningFrame, MeaningReading, MeaningTerm } from "./meaning.js";
import { hookWord, hostedOf, type DetailWriters } from "./details.js";
import type { FrameSlots } from "./frames.js";
import { joinLeaf, linkerDeniesJoin } from "./lists.js";
import { Unrealized } from "./gaps.js";
import { frontLeaf } from "../forms/leaf-front.js";
import { inClauseHookLabel } from "../parse/morph-gloss-labels.js";

const noRule = (detail: string): Unrealized => new Unrealized("noRule", detail);

/**
 * Each sequence join's job in a morph gloss (clause-sequence.md#clause-sequence): `-n` on a clause join orders the
 * clauses. The realizer writes the label itself, as `lists.ts` does a join's; `spell` keeps only a line that glosses
 * back to it.
 */
const SEQUENCE: Record<string, string> = {
  [SERIES.and]: "and-then",
  [SERIES.orExactlyOne]: "or-else",
  [SERIES.not]: "and-then-not",
  [SERIES.andOr]: "and-or-else",
  [SERIES.rankLess]: "and-before-that",
};

/**
 * A join word with no clause before it, which stands for a clause of its own (joins.md#clause-joins: `xal.` *nothing
 * happened*, `xual` *everything happened*): on **-l** and **-m** its standalone job (`xam` open, verb-and-stance-joins.md),
 * on **-r** an unspecified clause by its series' label, as the glosser writes a join on **-r** (`xar` *something
 * happened*, `xur` *something else happened*, `xer` `x-anything`, `xor` `x-whatever-ranks`; lists.ts).
 */
export function clauseOfItsOwn(values: Record<string, string>, tables: ClassifyTables): string {
  return joinLeaf(values, ROLE.joiner, true, tables);
}

/** A clause join's word under `x`: a sequence join on **-n** by its job, any other by its series' job (`x-and.open`). */
export function clauseJoinLeaf(values: Record<string, string>, tables: ClassifyTables): string {
  if (values["ending"] !== ENDING.named) return joinLeaf(values, ROLE.joiner, false, tables);
  const job = values["series"] ? SEQUENCE[values["series"]] : undefined;
  if (!job) throw noRule(`a sequence join of series ${values["series"] ?? "?"}`);
  return frontLeaf(ROLE.joiner, job);
}

/**
 * The words around a clause join that the bracket leaves no place for: the join's own claim has only its members, and
 * its frames are the act words before them (joins.md#clause-joins: a stance word "sits in one clause"), so anything
 * else the frame stage placed, or a body word on the outer claim, is a gap. The denial a sentence-initial `xul` puts on
 * the whole join (sentence-linkers.md#continue-x) is no body word: the linker's link writes it.
 */
function checkOuter(view: MeaningReading, slots: FrameSlots, late: readonly string[], resumes: readonly string[]): void {
  const claim = view.claim;
  const words = (claim.verb && !linkerDeniesJoin(claim.verb)) || Object.keys(claim.roles).length || claim.predicate.length || claim.details.length;
  if (words && !standInHook(claim)) throw noRule("a clause join with words of the outer claim");
  const placed = late.length + slots.says.length + slots.zones.length + slots.hinges.length + slots.stanceList.length + slots.restrictors.length + slots.early.length + resumes.length;
  if (placed) throw noRule("a clause join with a frame of the whole join");
}

/** The claim's in-clause hook (`hookJob:clause`) when the claim joins no clauses: a join word that stands for a clause of its own. */
function standInHook(claim: MeaningClaim): MeaningDetail | undefined {
  const clauses = claim.clauses;
  if (clauses?.kind !== "list" || clauses.members.length) return undefined;
  return claim.details.find((detail) => detail.kind === "hook" && detail.key === "hookJob:clause");
}

/**
 * The hook after a join word that stands for a clause of its own, and the clause on its right (hooks.md#except: "The
 * left side is then **`xual`** *everything*, a join with the `x` that joins whole clauses, and the right side is a
 * clause": `xual ul zazozon vowurol.`). The hook's hosted phrase opens that clause in the hook's part, so the rest of
 * the claim fills no role of its own; the act words stand before the join word, and the links are the turn's.
 */
function hookedClause(view: MeaningReading, hook: MeaningDetail, write: (reading: MeaningReading) => string, tables: ClassifyTables): string[] {
  const { clauses: _, ...claim } = view.claim;
  const job = hook.values["part"];
  if (job !== ROLE.subject && job !== ROLE.object && job !== ROLE.extraNoun) throw noRule(`a hook after a clause of its own, on the part ${job === undefined ? "?" : memberText("form.roleLetter", job as Pos)}`);
  if (Object.keys(claim.roles).length) throw noRule("a hook after a clause of its own, with a role before its hosted phrase");
  const writers: DetailWriters = {
    phrase: () => {
      throw noRule("a hosted phrase in a hook word");
    },
    degree: (detail) => {
      throw noRule(`${detail.key} on a hook after a clause of its own`);
    },
    endingOf: () => undefined,
  };
  const word = hookWord(hook, inClauseHookLabel, writers);
  const details = claim.details.filter((detail) => detail !== hook);
  return [word, write({ ...view, frames: [], links: [], claim: { ...claim, roles: { [job]: hostedOf(hook) }, details } })];
}

/**
 * A clause join's gloss unit (joins.md#clause-joins): its clauses with its join word between each two; a group a
 * different join word closed is a member list of its own, one unit on the left (`[[A | x-or-exactly-one | B] | x-and
 * | C]`: "a group always sits on the left"); a group after it is an island of clauses, `SCOPE[…]`. `write` writes one
 * member clause.
 */
export function clauseJoinGloss(term: MeaningTerm, write: (reading: MeaningReading) => string, tables: ClassifyTables): string {
  if (term.kind !== "list") throw noRule(`clause-join members that are a ${term.kind}`);
  if (term.frames?.length || term.bound || term.sharedDetails?.length || term.shared.length) throw noRule("a clause join with a frame, bound or shared word");
  if (term.parts.some((part) => part.values || part.shared?.length || part.details?.length)) throw noRule("a clause join with a join of its own on a part");
  if (!term.members.length) return clauseOfItsOwn(term.values, tables);
  const join = clauseJoinLeaf(term.values, tables);
  const items = term.members.map((member, i) => {
    if (member.kind === "clause") return write(member.reading);
    if (member.kind !== "list") throw noRule(`a clause-join member that is a ${member.kind}`);
    if (!member.members.length) return clauseOfItsOwn(member.values, tables);
    // A group after the first clause is an island of clauses (scope-islands.md#clause-groups): `SCOPE[B | x-or-exactly-one | C]`.
    const group = clauseJoinGloss(member, write, tables);
    return i ? `SCOPE[${group.slice(1, -1)}]` : group;
  });
  return `[${items.flatMap((item, j) => (j ? [join, item] : [item])).join(" | ")}]`;
}

/**
 * Whether a member's frame is its copy of the outer frame `own`: the same family and key, with no value `own` does
 * not hold. A free-standing tone mark at the start of the sentence is copied into each member (interpreter.md#boundaries).
 */
function copies(frame: MeaningFrame, own: MeaningFrame): boolean {
  if (frame.family !== own.family || frame.key !== own.key || frame.party || frame.hosted) return false;
  const values: Record<string, unknown> = frame.values ?? {};
  const outer: Record<string, unknown> = own.values ?? {};
  return Object.entries(values).every(([name, value]) => JSON.stringify(outer[name]) === JSON.stringify(value));
}

/**
 * The body of a turn that joins clauses: the clause join as one unit, after the opening words; or a gap. The turn's act
 * words are the sentence's alone and are written once, before the bracket (`y-command | [v-sit | x-and-then | v-walk]`);
 * a frame the reader copies into each member (a tone mark) is written once too, so a member leaves out its copy.
 */
export function joinedBody(view: MeaningReading, slots: FrameSlots, late: readonly string[], resumes: readonly string[], write: (reading: MeaningReading) => string): string[] {
  checkOuter(view, slots, late, resumes);
  const member = (reading: MeaningReading): string => write({ ...reading, frames: reading.frames.filter((frame) => !view.frames.some((own) => copies(frame, own))) });
  const joined = clauseJoinGloss(view.claim.clauses!, member, slots.tables);
  const hook = standInHook(view.claim);
  return hook ? [joined, ...hookedClause(view, hook, write, slots.tables)] : [joined];
}
