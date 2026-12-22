/**
 * The word endings by job (grammar-tables.md#code-table): a member of `parser.WORD_ENDING_CONSTRUCTIONS` is named by its
 * job through these lookups, never by the letters an inventory spells it with, so a trade of the set's form table moves
 * spellings and no reading. Uses no Node API, since the site bundles the parser.
 */
import { codeOfJob, codesIn, codeText, formOfJob, jobOfText, type FormInventory } from "../forms/inventory.js";
import type { Code, CodeText, Spelling } from "../forms/spelling.js";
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

/** An ending's code, for a word built from its parts. */
export function endingCode(ending: Ending): Code {
  return codeOfJob(ENDING_SET, endingJob(ending));
}

/** An ending's letters as text (`codeText`), for a key, a cite or a message. */
export function endingText(ending: Ending): CodeText {
  return codeText(endingCode(ending));
}

/** The ending the tree's own data or a reading writes as `text` (a sense form's last letter, a seam's grade); throws on a non-member. */
export function endingOfText(text: string): Ending {
  const job = jobOfText(ENDING_SET, text);
  if (job === undefined || !isEnding(job)) throw new Error(`${text} spells no ending of ${ENDING_SET}`);
  return job;
}

/** The endings of an ending set (`parser.ENDINGS`), in its order. */
export function endingsIn(set: string): Ending[] {
  return [...codesIn(set)].map((code) => endingOfText(codeText(code)));
}

/** Whether `ending` is in an ending set (`parser.RESPECTIVELY_ENDINGS`), whose members name theirs by `same`. */
export function endingIn(set: string, ending: Ending): boolean {
  return codesIn(set).has(endingCode(ending));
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
