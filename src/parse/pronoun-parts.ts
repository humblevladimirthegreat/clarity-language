/**
 * The root, ending and plural `-x` of a pronoun of `closed.pronoun`, by its job (grammar-tables.md#code-table): the parse
 * of the spelling its data file gives (`uwen`, `awanx`; `memberStemParts`). A trade in memory moves a pronoun's spelling and
 * never its parts, and a pronoun the data file gives another's spelling has that pronoun's parts. A reader that tests a
 * word's root asks which pronoun's root it is (`pronounRoot("speaker")`), so it follows the data file too. Uses no Node
 * API, since the site bundles the parser.
 */
import { invariant } from "../assert.js";
import { closedDerived, closedRootNow } from "../closed-roots.js";
import { memberStemParts } from "../forms/series-parts.js";
import { memberJobs } from "../forms/set-jobs.js";
import type { ClosedPronounJob } from "../grammar/sets.generated.js";
import type { SlotRoot } from "../grammar/types.js";
import type { Ending } from "./types.js";

/** A pronoun's parts, its root spelled as the lexicon being read spells it. */
export type PronounParts = { readonly root: string; readonly ending: Ending; readonly plural: boolean };

/** Each pronoun's parts, by job, read again when the closed roots are respelled for another lexicon. */
const partsByJob = closedDerived((): ReadonlyMap<ClosedPronounJob, PronounParts> =>
  new Map(
    memberJobs("closed.pronoun").map((job) => {
      const { stem, ending, plural } = memberStemParts("closed.pronoun", job);
      return [job, { root: closedRootNow(stem), ending, plural }];
    }),
  ),
);

/** The parts of the pronoun whose job is `job`, its root as the lexicon spells it. */
export function pronounParts(job: ClosedPronounJob): PronounParts {
  const found = partsByJob().get(job);
  invariant(found, () => `no pronoun has the job ${job}`);
  return found;
}

/** The lexicon root of the pronoun whose job is `job` (`uwe` for `speaker`): for a reader of the root, whatever its ending. */
export const pronounRoot = (job: ClosedPronounJob): string => pronounParts(job).root;

/** The letters of a root a row's slot names: read when the slot is, since a pronoun's root follows the lexicon being read. */
export const slotRootText = (root: SlotRoot): string => (typeof root === "string" ? root : pronounRoot(root.pronoun));

/** Whether `root` is a pronoun's, so a word on it names no one of its own. */
export const isPronounRoot = (root: string): boolean => [...partsByJob().values()].some((parts) => parts.root === root);
