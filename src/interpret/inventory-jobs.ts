/**
 * Job ids off the inventory rows (`inventory-jobs.generated.ts`, from the `job` column of data/closed-words.csv and
 * data/lexicon-overlays.csv): the reader gives a discourse hook and a join-relation by its job, not by its spelling, so
 * two spellings of one job read the same; the word stays on the link or detail. The realizer goes back from the job.
 */
import { HOOK_JOBS, HOOK_JOB_FORMS, HOOK_JOB_GLOSSES, JOIN_RELATION_GLOSSES, JOIN_RELATION_JOBS } from "./inventory-jobs.generated.js";

const own = <T>(table: Readonly<Record<string, T>>, key: string): T | undefined => (Object.hasOwn(table, key) ? table[key] : undefined);

/** A discourse hook's job by its form (`al` → `add`); none for a hook with no row (`an`). */
export const hookJob = (form: string): string | undefined => own<string>(HOOK_JOBS, form);

/** The discourse hook a job is written with (`add` → `al`). */
export const hookJobForm = (job: string): string | undefined => own<string>(HOOK_JOB_FORMS, job);

/** A discourse hook job's gloss line (`add` → `additionally`): what the realizer writes for the job. */
export const hookJobGloss = (job: string): string | undefined => own<string>(HOOK_JOB_GLOSSES, job);

/** A join-relation's job by its sense form (`an` → `include`), on any letter. */
export const joinRelationJob = (senseForm: string): string | undefined => own<string>(JOIN_RELATION_JOBS, senseForm);

/** A join-relation job's gloss on `/ɡ/` or `/h/`, as its overlay row has it (`against` on `h` → `refusing`). */
export const joinRelationGloss = (job: string, pos: "g" | "h"): string | undefined => own<Readonly<Record<string, string>>>(JOIN_RELATION_GLOSSES, job)?.[pos];
