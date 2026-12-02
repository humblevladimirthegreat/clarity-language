/**
 * The discourse specials as role terms (speech-roles: `speaker`, `listener`, `we`): the `TERM_REALIZERS` entry for
 * their kinds, and their roots.
 */
import { CLOSED } from "../closed-roots.js";
import type { ClassifyTables } from "../parse/classify.js";
import { termEntry } from "./entries.js";
import type { MeaningTerm } from "./meaning.js";
import { type RolePos, unit, withPlural, leafOf, adjectives, cited } from "./terms.js";
import type { Ending } from "./words.js";

/** The discourse specials by term kind (speech-roles: the microphone, headphones and handshake roots on **-n**). */
export const SPECIAL_ROOT = { speaker: CLOSED.microphone, listener: CLOSED.headphones, we: CLOSED.handshake } as const;

/** A discourse special (`speaker`, `listener`, `we`): its root on **-n**, then its adjectives; a citation is bare (`uwen.`, `speaker`). */
function specialRoleWord(term: Extract<MeaningTerm, { kind: "speaker" | "listener" | "we" }>, pos: RolePos, _ending: Ending | undefined, tables: ClassifyTables): string {
  return unit([cited(withPlural(leafOf(pos, SPECIAL_ROOT[term.kind], "n", tables), term.values), term.values), ...adjectives(term.details, tables)]);
}

export const SPECIAL_TERMS = termEntry(["speaker", "listener", "we"], specialRoleWord);
