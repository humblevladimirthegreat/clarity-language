/**
 * The word endings by job (grammar-tables.md#code-table): a member of `parser.WORD_ENDING_CONSTRUCTIONS` is named by its
 * job through these lookups, never by the letters an inventory spells it with, so a trade of the set's form table moves
 * spellings and no reading. Uses no Node API, since the site bundles the parser.
 */
import { codeOfJob, formOfJob, jobOfCodeIn, type FormInventory } from "../forms/inventory.js";
import type { Code, Spelling } from "../forms/spelling.js";
import type { ParserWordEndingConstructionsJob } from "../grammar/sets.generated.js";
import type { Ending } from "./types.js";

/** The ending set. */
export const ENDING_SET = "parser.WORD_ENDING_CONSTRUCTIONS";

/** An ending's job. */
export type EndingJob = ParserWordEndingConstructionsJob;

/** Each ending, by its job: compare a word's ending with `ENDING.concrete`, never with letters. */
export const ENDING: { readonly [J in EndingJob]: J } = {
  concrete: "concrete",
  abstract: "abstract",
  named: "named",
  nameInstance: "nameInstance",
  resume: "resume",
  standInLocked: "standInLocked",
  standInOpen: "standInOpen",
  standInNamed: "standInNamed",
  standInBack: "standInBack",
};

const JOBS: ReadonlySet<string> = new Set(Object.keys(ENDING));

/** An ending's job (an ending is its job); throws on a value that is no ending. */
export function endingJob(ending: Ending): EndingJob {
  if (!JOBS.has(ending)) throw new Error(`no ending ${String(ending)}`);
  return ending;
}

/** Whether a value is an ending. */
export function isEnding(value: unknown): value is Ending {
  return typeof value === "string" && JOBS.has(value);
}

/**
 * An ending's code letters, for a code or key built from parts (a pronoun's `rootEnding` code, a gloss key
 * `${pos}${series}…`, a hook's form): the default inventory's spelling of its job.
 */
export function endingCode(ending: Ending): Code {
  return codeOfJob(ENDING_SET, endingJob(ending));
}

/** The ending a code's letters spell (a hook form's last letter, a span's ending mark); throws on a non-member. */
export function endingOfCode(code: Code): Ending {
  const job = jobOfCodeIn(ENDING_SET, code);
  if (job === undefined || !isEnding(job)) throw new Error(`${code} spells no ending of ${ENDING_SET}`);
  return job;
}

/** The ending a word is written with: a resume pinned to one sense is written as the composed ending (`-rl`, `-rm`, resume-sense.md#resume-sense). */
export function writtenEndingOf(word: { readonly ending?: Ending | undefined; readonly resumeSense?: Ending | undefined }): Ending | undefined {
  if (word.resumeSense === undefined) return word.ending;
  return word.resumeSense === ENDING.concrete ? ENDING.standInLocked : ENDING.standInOpen;
}

/** What a learner sees for an ending (a message, a gloss label, a cue): the inventory's spelling of its job. */
export function endingSpelling(ending: Ending, inventory: FormInventory): Spelling {
  return formOfJob(inventory, ENDING_SET, endingJob(ending));
}
