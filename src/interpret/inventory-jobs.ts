/**
 * Glosses by job off the inventory rows (`inventory-jobs.generated.ts`, from the `job` column of
 * data/closed-words.csv and data/lexicon-overlays.csv): the reader gives a discourse hook and a join-relation by its job
 * (read-context.ts, through the inventory of its tables), and the realizer goes back from the job to its gloss.
 */
import { HOOK_JOB_GLOSSES, JOIN_RELATION_GLOSSES } from "./inventory-jobs.generated.js";

const own = <T>(table: Readonly<Record<string, T>>, key: string): T | undefined => (Object.hasOwn(table, key) ? table[key] : undefined);

/** A discourse hook job's gloss line (`add` → `additionally`): what the realizer writes for the job. */
export const hookJobGloss = (job: string): string | undefined => own<string>(HOOK_JOB_GLOSSES, job);

/** A join-relation job's gloss on `/ɡ/` or `/h/`, as its overlay row has it (`against` on the adverb → `refusing`). */
export const joinRelationGloss = (job: string, role: "adjective" | "adverb"): string | undefined => own<Readonly<Record<string, string>>>(JOIN_RELATION_GLOSSES, job)?.[role];
