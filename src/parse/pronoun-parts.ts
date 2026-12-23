/**
 * The root, ending and plural `-x` a pronoun of `closed.pronoun` carries, by its job (grammar-tables.md#code-table). A
 * pronoun is spelled whole (`uwen`, `awanx`), though its letters are a published root, an ending and a plural: the set
 * keeps its spellings when the endings trade, so a pronoun is never cut into parts by its letters. Its job, found by its
 * spelling, names its parts here; the root is named by its closed root (closed-roots.ts), which a lexicon retie keeps.
 * Uses no Node API, since the site bundles the parser.
 */
import { CLOSED, type ClosedName } from "../closed-roots.js";
import type { ClosedPronounJob } from "../grammar/sets.generated.js";
import { ENDING } from "../grammar/jobs.generated.js";
import type { Ending } from "./types.js";

/** A pronoun's parts: its root's closed name, its ending and whether it is plural. */
type Parts = { readonly root: ClosedName; readonly ending: typeof ENDING.abstract | typeof ENDING.named; readonly plural: boolean };

/** A pronoun's parts, its root spelled as the lexicon spells it. */
export type PronounParts = { readonly root: string; readonly ending: Ending; readonly plural: boolean };

const parts = (root: ClosedName, ending: Parts["ending"], plural = false): Parts => ({ root, ending, plural });

/** Each pronoun's parts, by job: as the tree spelled them when the set was first read by job (pronouns.md#special-pronouns). */
const PARTS = {
  speaker: parts("microphone", ENDING.named),
  meAndMine: parts("microphone", ENDING.named, true),
  listener: parts("headphones", ENDING.named),
  youAll: parts("headphones", ENDING.named, true),
  youAndMe: parts("handshake", ENDING.named),
  allOfUs: parts("handshake", ENDING.named, true),
  softWe: parts("handshake", ENDING.abstract),
  topic: parts("star", ENDING.named),
  generic: parts("person", ENDING.named),
} as const satisfies Record<ClosedPronounJob, Parts>;

/** The parts of the pronoun whose job is `job`, its root as the lexicon spells it. */
export function pronounParts(job: ClosedPronounJob): PronounParts {
  const found = PARTS[job];
  return { root: CLOSED[found.root], ending: found.ending, plural: found.plural };
}

/** The lexicon root of the pronoun whose job is `job` (`uwe` for `speaker`): for a reader of the root, whatever its ending. */
export const pronounRoot = (job: ClosedPronounJob): string => CLOSED[PARTS[job].root];
