/**
 * The word endings by job (grammar-tables.md#code-table): a member of `parser.WORD_ENDING_CONSTRUCTIONS` is named by its
 * job through these lookups, never by the letters an inventory spells it with, so a trade of the set's form table moves
 * spellings and no reading. Uses no Node API, since the site bundles the parser.
 */
import { formOfJob, type FormInventory } from "../forms/inventory.js";
import type { ParserWordEndingConstructionsJob } from "../grammar/sets.generated.js";
import type { Ending } from "./types.js";

/** The ending set. */
export const ENDING_SET = "parser.WORD_ENDING_CONSTRUCTIONS";

/** An ending's job. */
export type EndingJob = ParserWordEndingConstructionsJob;

/** Each ending, by its job: compare a word's ending with `ENDING.concrete`, never with letters. */
export const ENDING: { readonly [J in EndingJob]: Ending } = {
  concrete: "l",
  abstract: "m",
  named: "n",
  nameInstance: "ln",
  resume: "r",
  standInLocked: "rl",
  standInOpen: "rm",
  standInNamed: "rn",
  standInBack: "rth", // form: stage A of forms-fixed-codes, until the ending holds its job
};

const JOB_OF: ReadonlyMap<Ending, EndingJob> = new Map(Object.entries(ENDING).map(([job, ending]) => [ending, job as EndingJob]));

/** An ending's job; throws on a value that is no ending. */
export function endingJob(ending: Ending): EndingJob {
  const job = JOB_OF.get(ending);
  if (job === undefined) throw new Error(`no ending ${String(ending)}`);
  return job;
}

/** Whether a value is an ending. */
export function isEnding(value: unknown): value is Ending {
  return typeof value === "string" && JOB_OF.has(value as Ending);
}

/**
 * An ending's code letters, for a code or key built from parts (a pronoun's `rootEnding` code, a gloss key
 * `${pos}${series}…`, a hook's form): the default inventory's spelling of its job.
 */
export function endingCode(ending: Ending): string {
  endingJob(ending);
  return ending;
}

/** The ending a code's letters spell (a hook form's last letter, a span's ending mark); throws on a non-member. */
export function endingOfCode(code: string): Ending {
  if (!isEnding(code)) throw new Error(`${code} spells no ending of ${ENDING_SET}`);
  return code;
}

/** What a learner sees for an ending (a message, a gloss label, a cue): the inventory's spelling of its job. */
export function endingSpelling(ending: Ending, inventory: FormInventory): string {
  return formOfJob(inventory, ENDING_SET, endingJob(ending));
}
