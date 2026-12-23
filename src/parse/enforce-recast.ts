/** Recast checks on what resolve bound: a resume under a role letter of another kind (resume-sense.md#resuming-in-a-different-role). */
import type { ClassifyTables } from "./classify.js";
import { ConstructionError } from "./enforce.js";
import type { AnaphorBind } from "./types.js";
import { ROLE } from "../grammar/jobs.generated.js";
import type { Pos } from "./types.js";

const NOUN_LETTERS = new Set<Pos>([ROLE.subject, ROLE.object, ROLE.extraNoun]);

/**
 * A place is not recast on `/h/`: `/h/` names when or how, and *there* of a place already named is a hook with a `/b/`
 * resume (`al blohahar`). A content resume on `/h/` whose antecedent is a noun of one root with lexicon kind `place`
 * has no reading (the row `recastPlaceOnH`, pronouns/resume.ts; D-102).
 */
export function enforceRecastPlace(bind: AnaphorBind, tables: ClassifyTables): void {
  const antecedent = bind.antecedent;
  if (bind.kind !== "content" || bind.pronoun.pos !== ROLE.adverb || !antecedent?.pos || !NOUN_LETTERS.has(antecedent.pos)) return;
  if (antecedent.family.kind !== "content" || antecedent.family.roots.length !== 1) return;
  if (tables.published.get(antecedent.family.roots[0]!)?.kind === "place") throw new ConstructionError("recastPlaceOnH", bind.pronoun.raw);
}
