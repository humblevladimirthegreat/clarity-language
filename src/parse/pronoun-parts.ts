/**
 * The root, ending and plural `-x` of a pronoun of `closed.pronoun`, by its job (grammar-tables.md#code-table): the parse
 * of the spelling its data file gives (`uwen`, `awanx`; `stemParts`). A trade in memory moves a pronoun's spelling and
 * never its parts, and a pronoun the data file gives another's spelling has that pronoun's parts. A reader that tests a
 * word's root asks which pronoun's root it is (`pronounRoot("speaker")`), so it follows the data file too. Uses no Node
 * API, since the site bundles the parser.
 */
import { invariant } from "../assert.js";
import { closedDerived, closedRootNow } from "../closed-roots.js";
import { defaultFormInventory } from "../forms/inventory.js";
import { stemParts } from "../forms/series-parts.js";
import { memberJobs, memberSpelling } from "../forms/set-jobs.js";
import type { ClosedPronounJob } from "../grammar/sets.generated.js";
import type { Ending } from "./types.js";

/** A pronoun's parts, its root spelled as the lexicon being read spells it. */
export type PronounParts = { readonly root: string; readonly ending: Ending; readonly plural: boolean };

/** Each pronoun's parts, by job, read again when the closed roots are respelled for another lexicon. */
const partsByJob = closedDerived((): ReadonlyMap<ClosedPronounJob, PronounParts> => {
  // default inventory: a pronoun's parts are the tree's, and a traded inventory moves its spelling alone
  const tree = defaultFormInventory();
  return new Map(
    memberJobs("closed.pronoun").map((job) => {
      const form = memberSpelling("closed.pronoun", job, tree);
      const parts = stemParts(form, tree);
      invariant(parts, () => `closed.pronoun.${job} (${form}) is no root and one-letter ending`);
      return [job, { root: closedRootNow(parts.stem), ending: parts.ending, plural: parts.plural }];
    }),
  );
});

/** The parts of the pronoun whose job is `job`, its root as the lexicon spells it. */
export function pronounParts(job: ClosedPronounJob): PronounParts {
  const found = partsByJob().get(job);
  invariant(found, () => `no pronoun has the job ${job}`);
  return found;
}

/** The lexicon root of the pronoun whose job is `job` (`uwe` for `speaker`): for a reader of the root, whatever its ending. */
export const pronounRoot = (job: ClosedPronounJob): string => pronounParts(job).root;
