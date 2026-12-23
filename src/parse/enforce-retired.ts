/**
 * Retired shapes: forms the language closed by a design decision (docs/meta/design-decisions.md), one row per
 * rejection id, each citing its D-id. A row here checks an `/h/` unit with its hosted noun.
 */
import { standInKind } from "./classify.js";
import { ConstructionError } from "./enforce.js";
import type { RejectionId } from "../grammar/ids.generated.js";
import type { HUnit } from "./types.js";
import { ROLE } from "../grammar/jobs.generated.js";

// `retiredSomeone` (**-n** on the neutral root, D-69) and `retiredChannelRoot` (the record and scroll roots on `/th/`, D-42)
// are their grammar rows', through the predicates they name; `retiredNotYet` (`/h/` on the seedling root, D-76),
// `retiredIntentionRoot` (`/h/` on the map and check roots, D-48), `retiredDeonticRoot` (`/th/` on the green, no-entry
// and memo roots, D-46) and `retiredPurposeHinge` (`hovam`, D-64) are their rows', through the slots that name the word
// (enforce-rows.ts).
type RetiredId = Exclude<
  Extract<RejectionId, `retired${string}`>,
  "retiredSomeone" | "retiredChannelRoot" | "retiredNotYet" | "retiredIntentionRoot" | "retiredDeonticRoot" | "retiredPurposeHinge"
>;

/** A retired shape: the decision that closed it, and the test on an `/h/` unit. */
type Retired = { decision: string; hUnit: (unit: HUnit) => boolean };

/**
 * The retired `/h/`-unit shapes, by rejection id: each row's decision and its test, run by {@link enforceRetiredHUnit}.
 */
export const RETIRED: Record<RetiredId, Retired> = {
  // WHEREAS hosts no noun: *despite* weighs a thing against an expectation, and an expectation is in a mind, so it is
  // `thezem` + a `bl-` noun only (dependents.md#hinges). `hezem` takes a stand-in, forward, back or named, or a number
  // word; a noun with a numeric prefix is a noun. No stand-in follows an offset here (`blNoHost` rejects it first).
  retiredDespiteHinge: {
    decision: "D-76",
    hUnit: (unit) => {
      const bound = unit.hosted?.bound;
      if (unit.word.pos !== ROLE.adverb || unit.word.overlay?.gloss !== "whereas" || !bound) return false;
      return !(standInKind(bound) || bound.family.kind === "number");
    },
  },
};

const ROWS = Object.entries(RETIRED) as [RetiredId, Retired][];

/** Throws for an `/h/` unit in a retired shape, citing the word and its hosted noun. */
export function enforceRetiredHUnit(unit: HUnit): void {
  for (const [id, row] of ROWS) if (row.hUnit(unit)) throw new ConstructionError(id, `${unit.word.raw} ${unit.hosted!.bound!.raw}`);
}
