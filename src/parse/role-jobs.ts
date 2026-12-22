/**
 * The role letters by job (grammar-tables.md#code-table): a word's role, a member of `form.roleLetter`, is named by its
 * job through these lookups (`ROLE.subject`), never by the letters an inventory spells it with, so a trade of the set's
 * form table moves spellings and no reading. Uses no Node API, since the site bundles the parser.
 *
 * The flip runs in two steps (forms-job-role-letters-words): while a word's role (`Pos`) is still its letters, `ROLE`
 * gives each job's letters, so a site that names `ROLE.subject` reads as before; then `Pos` and `ROLE` become the jobs,
 * and a site still testing a letter fails to compile.
 */
import { defaultFormInventory, formOfJob, jobOfFormIn, type FormInventory } from "../forms/inventory.js";
import type { Pos } from "./types.js";

/** The role-letter set. */
export const ROLE_SET = "form.roleLetter";

/** A role's job, in the order of `form.roleLetter` (`src/grammar/forms/role-letter.ts`; the test holds it to the table). */
export type RoleJob = "subject" | "object" | "extraNoun" | "verb" | "adjective" | "nextDescriber" | "adverb" | "stance" | "joiner" | "act";

/** Each role, by its job: compare a word's role with `ROLE.subject`, never with letters. */
export const ROLE = {
  subject: "z",
  object: "d",
  extraNoun: "b",
  verb: "v",
  adjective: "g",
  nextDescriber: "w",
  adverb: "h",
  stance: "th",
  joiner: "x",
  act: "y",
} as const satisfies { readonly [J in RoleJob]: Pos };

const JOB_OF_ROLE: ReadonlyMap<Pos, RoleJob> = new Map((Object.entries(ROLE) as [RoleJob, Pos][]).map(([job, pos]) => [pos, job]));

/** A role's job; throws on a value that is no role. */
export function roleJob(pos: Pos): RoleJob {
  const job = JOB_OF_ROLE.get(pos);
  if (job === undefined) throw new Error(`no role ${String(pos)}`);
  return job;
}

/** Whether a value is a role. */
export function isRole(value: unknown): value is Pos {
  return typeof value === "string" && JOB_OF_ROLE.has(value as Pos);
}

/**
 * A role's code letters, for a code or key built from parts (a gloss key, a classification key, the solver's atom, a
 * word spelled from its parts): the default inventory's spelling of its job.
 */
export function roleCode(pos: Pos): string {
  return formOfJob(defaultFormInventory(), ROLE_SET, roleJob(pos));
}

/** The role a code's letters spell (a row slot's letter, a word's first letters); throws on a non-member. */
export function roleOfCode(code: string): Pos {
  const job = jobOfFormIn(defaultFormInventory(), ROLE_SET, code);
  if (job === undefined || !Object.hasOwn(ROLE, job)) throw new Error(`${code} spells no role of ${ROLE_SET}`);
  return ROLE[job as RoleJob];
}

/** The role a code's letters spell, or undefined when they spell none. */
export function roleOfCodeIn(code: string): Pos | undefined {
  const job = jobOfFormIn(defaultFormInventory(), ROLE_SET, code);
  return job !== undefined && Object.hasOwn(ROLE, job) ? ROLE[job as RoleJob] : undefined;
}

/** What a learner sees for a role (a message, a gloss label, a cue): the inventory's spelling of its job. */
export function roleSpelling(pos: Pos, inventory: FormInventory): string {
  return formOfJob(inventory, ROLE_SET, roleJob(pos));
}
