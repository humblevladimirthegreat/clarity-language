/**
 * Row 78, *each other* (collectives.md#reciprocal): root `ewu` on `/h/` after a joined subject of names, with no object
 * and no `bl-` word, is the act running between the members; the reader marks its detail `reciprocal` (read-units.ts
 * `eachOtherRelations`).
 * - `-l` `hewul` is "strictly pairwise, every one of them does it to every other one": for each ordered pair A ≠ B of
 *   members, M is the clause with A as its subject and B as its object, without the word (`zazozon dalazun vayebel.`).
 * - `-m` `hewum` "only has to go both ways in general": with two members both ways is each to the other, so it gives
 *   the same two claims; with three or more it names no pair, and the claim's own term keeps the word.
 *
 * As row 76 writes a member claim, M holds wherever the claim's own term T does, `holds(M) :- holds(T), on(Id).`, and
 * M is pooled, so a question is matched against it. Not written where T is not the reading's term (a denial, a
 * universal, a holder's view or a say word, a rank list or a verb join).
 */
import { memberList } from "./steps.js";
import { pool as poolClaim } from "./translate-conditions.js";
import type { Ctx } from "./translate-types.js";
import type { Translator } from "./translate.js";
import type { Claim, Reading, Term } from "./types.js";
import { ENDING } from "../grammar/jobs.generated.js";

/** The claims row 78 derives from a claim with a `reciprocal` detail, or undefined when it derives none. */
export function reciprocalOf(claim: Claim): Claim[] | undefined {
  const z = claim.roles.subject;
  if (!claim.verb || claim.roles.object || !z || !memberList(z) || !z.members.every((m) => m.kind === "thing" && m.named)) return undefined;
  const found = claim.details.filter((d) => d.values["role"] === "reciprocal");
  const d = found[0];
  if (found.length !== 1 || !d) return undefined;
  const ending = d.words[0]?.ending;
  if (ending === ENDING.abstract && z.members.length !== 2) return undefined;
  const details = claim.details.filter((x) => x !== d);
  const pair = (a: Term, b: Term): Claim => ({ ...claim, roles: { ...claim.roles, subject: a, object: b }, details });
  return z.members.flatMap((a, i) => z.members.flatMap((b, j) => (i === j ? [] : [pair(a, b)])));
}

/** Row 78's rules: each derived claim M from the claim's own term `source`, and M in the pool. */
export function reciprocalRows(tr: Translator, reading: Reading, claims: Claim[], source: string, ctx: Ctx): void {
  const plain: Ctx = { ...ctx, choice: false, gate: undefined };
  for (const claim of claims) {
    const text = tr.claim(claim, ctx);
    tr.fromRow(plain, 78, { values: { M: text, T: source } });
    poolClaim(tr, reading, text, claim, 1);
  }
}
