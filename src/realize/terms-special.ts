/**
 * The discourse specials as role terms (speech-roles: `speaker`, `listener`, `we`): the `TERM_REALIZERS` entry for
 * their kinds, and their pronoun words.
 */
import { built, frontParts, memberParts } from "../forms/built.js";
import type { ClassifyTables } from "../parse/classify.js";
import { termEntry } from "./entries.js";
import type { ListStyle } from "./lists.js";
import { Unrealized } from "./gaps.js";
import type { MeaningTerm } from "./meaning.js";
import { unit, withPlural, adjectives, cited } from "./terms.js";
import { wordLeaf, type Ending } from "./words.js";
import { frontText, type LeafFront } from "../forms/leaf-front.js";
import type { ClaimRole } from "../interpret/claim-roles.js";
import { codeOfJob } from "../forms/inventory.js";

/** The discourse specials by term kind, as their `closed.pronoun` jobs (pronouns.md#special-pronouns). */
export const SPECIAL_JOB = { speaker: "speaker", listener: "listener", we: "youAndMe" } as const;

/**
 * A closed pronoun's leaf under `pos` (`z`, `speaker` → `z-speaker`): its job's word in codes under the letter, as the
 * gloss index glosses it.
 */
export function pronounWordLeaf(pos: LeafFront, job: string, tables: ClassifyTables): string {
  const out = wordLeaf(built(frontParts(pos), memberParts(codeOfJob("closed.pronoun", job))), tables);
  if (!out) throw new Unrealized("noSpell", `no ${frontText(pos)} form of the ${job} pronoun`);
  return out;
}

/**
 * A discourse special (`speaker`, `listener`, `we`): its pronoun word, then its adjectives; a citation is bare (`uwen.`,
 * `speaker`). Soft *we*, hedging the shared act, is the `softWe` pronoun (`zayam`, collectives.md#addressing-several-people).
 */
function specialRoleWord(term: Extract<MeaningTerm, { kind: "speaker" | "listener" | "we" }>, pos: ClaimRole, _ending: Ending | undefined, tables: ClassifyTables, style: ListStyle): string {
  const job = term.kind === "we" && term.values?.["hedge"] === "share" ? "softWe" : SPECIAL_JOB[term.kind];
  return unit([cited(withPlural(pronounWordLeaf(pos, job, tables), term.values), term.values), ...adjectives(term.details, tables, false, style)]);
}

export const SPECIAL_TERMS = termEntry(["speaker", "listener", "we"], specialRoleWord);
