/**
 * A claim's roles (`Claim.roles`): the noun roles' jobs in `form.roleLetter`, compared with `ROLE`.
 * A role's key into a solver atom, a match or blank id or a reading's text is its letter as text (`memberText`); such a code
 * becomes a role here. The realizer's meaning view keys a claim's roles by the role itself, which a reading's
 * `values.part` and `values.pos` hold too.
 */
import { ROLE } from "../grammar/jobs.generated.js";
import { memberOfTextIn } from "../forms/set-jobs.js";
import type { ClaimRole } from "./types.js";


export type { ClaimRole };

/** A claim's roles in their order: subject, object, extra noun. */
export const CLAIM_ROLES: readonly ClaimRole[] = [ROLE.subject, ROLE.object, ROLE.extraNoun];

const CLAIM_ROLE_SET: ReadonlySet<string> = new Set(CLAIM_ROLES);

export function isClaimRole(value: unknown): value is ClaimRole {
  return typeof value === "string" && CLAIM_ROLE_SET.has(value);
}

/** The claim role a code spells, or undefined when it spells none (a verb's `v`, an adverb's `h`, any other text). */
export function claimRoleOfCodeIn(code: string | undefined): ClaimRole | undefined {
  const role = code === undefined ? undefined : memberOfTextIn("form.roleLetter", code);
  return isClaimRole(role) ? role : undefined;
}

/** The claim role a code spells; throws when it spells none. */
export function claimRoleOfCode(code: string): ClaimRole {
  const role = claimRoleOfCodeIn(code);
  if (!role) throw new Error(`no claim role spelled ${code}`);
  return role;
}
