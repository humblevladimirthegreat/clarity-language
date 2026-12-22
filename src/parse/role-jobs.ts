/**
 * The role letters by job (grammar-tables.md#code-table): a word's role, a member of `form.roleLetter`, is named by its
 * job through these lookups (`ROLE.subject`), never by the letters an inventory spells it with, so a trade of the set's
 * form table moves spellings and no reading. Uses no Node API, since the site bundles the parser.
 *
 * A word's role (`Pos`) is its job, so a site still testing a letter fails to compile.
 */
import { codeOfJob, codeText, formOfJob, jobOfText, type FormInventory } from "../forms/inventory.js";
import type { Code, CodeText, Spelling } from "../forms/spelling.js";
import type { Pos } from "./types.js";

/** The role-letter set. */
export const ROLE_SET = "form.roleLetter";

/** A role's job, in the order of `form.roleLetter` (`src/grammar/forms/role-letter.ts`; the test holds it to the table). */
export type RoleJob = "subject" | "object" | "extraNoun" | "verb" | "adjective" | "nextDescriber" | "adverb" | "stance" | "joiner" | "act";

/** Each role, by its job: compare a word's role with `ROLE.subject`, never with letters. */
export const ROLE = {
  subject: "subject",
  object: "object",
  extraNoun: "extraNoun",
  verb: "verb",
  adjective: "adjective",
  nextDescriber: "nextDescriber",
  adverb: "adverb",
  stance: "stance",
  joiner: "joiner",
  act: "act",
} as const satisfies { readonly [J in RoleJob]: J };

const ROLES: ReadonlySet<string> = new Set(Object.values(ROLE));

/** A role's job; throws on a value that is no role. */
export function roleJob(pos: Pos): RoleJob {
  if (!ROLES.has(pos)) throw new Error(`no role ${String(pos)}`);
  return pos;
}

/** Whether a value is a role. */
export function isRole(value: unknown): value is Pos {
  return typeof value === "string" && ROLES.has(value);
}

/** A role's code, for a word built from its parts. */
export function roleCode(pos: Pos): Code {
  return codeOfJob(ROLE_SET, roleJob(pos));
}

/** A role's letter as text (`codeText`), for a key, the solver's atom, a match path or a message. */
export function roleText(pos: Pos): CodeText {
  return codeText(roleCode(pos));
}

/** The role whose letter the tree's own data or a reading writes as `text` (`roleText`), or undefined when none is. */
export function roleOfTextIn(text: string): Pos | undefined {
  const job = jobOfText(ROLE_SET, text);
  return job !== undefined && Object.hasOwn(ROLE, job) ? ROLE[job as RoleJob] : undefined;
}

/** The role whose letter the tree's own data or a reading writes as `text`; throws on a non-member. */
export function roleOfText(text: string): Pos {
  const role = roleOfTextIn(text);
  if (role === undefined) throw new Error(`${text} spells no role of ${ROLE_SET}`);
  return role;
}

/** What a learner sees for a role (a message, a gloss label, a cue): the inventory's spelling of its job. */
export function roleSpelling(pos: Pos, inventory: FormInventory): Spelling {
  return formOfJob(inventory, ROLE_SET, roleJob(pos));
}
