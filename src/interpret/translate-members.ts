/**
 * Row 76, member claims: the claims a clause's detail adds for a further member of a role.
 * - A same-role word (same-role-words.md#same-role-words): "B is a second member of A's role, in the same event: in
 *   *Azozon walks ahead of Ahelan*, Ahelan walks too." The reader marks its detail `member`, the role's letter in
 *   `values.part`. The derived claim is the clause with B in that role, or as its verb, and without the same-role
 *   details: "The part the two phrases share is said once." (`zazozon abam zahelan vowurol.` gives `zahelan vowurol.`;
 *   `zazozon vowurol abam vazuvol.` gives `zazozon vazuvol.`). In a chain each B relates to the first A, so each has
 *   its own claim and none names another B. *Before* and *after* say one order from its two sides, so the claim of B
 *   also comes with the other word on A: `zazozon abam zahelan vowurol.` gives `zahelan alam zazozon vowurol.`
 * - A hosted relation with no `bl-` word after a joined subject (relations.md#likeness): "the model is the other
 *   members: each one resembles the others." The reader marks it `distribute`. For each ordered pair A ≠ B of named
 *   members: with the relation on `/h/` (`zazozon zalazun zal hewem vowurol.`) the clause with A as its subject and B
 *   as the word's model, the term of `zazozon hewem blalazun vowurol.`; with a SHARED `/ɡ/` likeness
 *   (`zazozon zalazun zal gewem vowurol.`) or kin number (`zazozon zalazun zal growamol vowurol.`) the term of
 *   `A gewem blB.`, as row 28 writes it for a list with no verb.
 *
 * A derived claim M holds wherever the claim's own term T does, `holds(M) :- holds(T), on(Id).`: under MAY in the
 * worlds that hold T, as a hinge's outcome when its condition holds, and never from a denied T. So the step runs
 * under any frame, and writes nothing where T itself is not the reading's term: under a denial, a universal or a say
 * word, and for the heads of a rank list or a verb join. Inside a holder's view both terms are the holder's,
 * `holds(view(H, M)) :- holds(view(H, T)), on(Id).` (holder.md#what-the-holder-covers: "The rest of the clause …
 * is the holder's"), written by `memberRules` (translate-body.ts).
 */
import { stemOf } from "./read-context.js";
import { H_RELATION_KEYS } from "./read.js";
import { memberList, type ListTerm } from "./steps.js";
import { pool as poolClaim } from "./translate-conditions.js";
import type { Ctx } from "./translate-types.js";
import type { Translator } from "./translate.js";
import type { Claim, Detail, Reading, Term } from "./types.js";
import { isClaimRole } from "./claim-roles.js";
import { ROLE } from "../grammar/jobs.generated.js";
import type { FormInventory } from "../forms/inventory.js";
import { memberSpelling, memberText } from "../forms/set-jobs.js";
import { senseParts } from "../forms/word-codes.js";

/** The keys of a same-role word's detail (`sameRoleKey`, read.ts). */
const MEMBER_KEYS: ReadonlySet<string> = new Set(["lexReading:sameRole", "overlay:likeness:cite"]);


/**
 * One derived claim; `member` is the B a same-role word puts in a role, written as a hosted phrase is, and `word`
 * the word with its A, which says the order from B's side too ({@link converseWord}).
 */
export type MemberClaim = { claim: Claim; word?: { detail: Detail; a: Term }; member?: { term: Term; part: string } };
/** What row 76 writes: the derived claims, and the SHARED detail the step reads. */
export type MemberClaims = { claims: MemberClaim[]; used: Detail[] };

/** A detail without its `distribute` role, hosting `model`: the relation of one member to one other. */
function toModel(d: Detail, model: Term): Detail {
  const { role: _role, ...values } = d.values;
  return { ...d, values, hosted: model };
}

/** A list whose members are all names: the one shape a pair of members is written for (row 28). */
function namedMembers(z: Term | undefined): z is ListTerm {
  return !!z && memberList(z) && z.members.every((m) => m.kind === "thing" && m.named);
}

/**
 * Whether a SHARED `/ɡ/` word with no `bl-` word relates each member to each other one: a likeness (relations.md#likeness),
 * or a kin number, "each member is that relative of the others" (generations.md#kin-generations).
 */
export function relatesMembers(d: Detail): boolean {
  if (d.values["role"] !== "distribute" || d.hosted || d.details?.length || d.words.length !== 1) return false;
  return d.key === "overlay:likeness:adjective" ? d.words[0]!.family.kind === "content" : d.key === "lexReading:number" && d.values["generation"] !== undefined;
}

/**
 * Row 28's terms: for each ordered pair A ≠ B of the list's members, the claim of `A gewem blB.`, the SHARED word `d`
 * ({@link relatesMembers}) as A's predicate with B as its model, as the reader writes the word with a `bl-` word after
 * it. Row 28 writes them as the heads of a list with no verb.
 */
export function likenessPairs(z: ListTerm, d: Detail): Claim[] {
  const word = d.words[0]!;
  const { role: _role, ...values } = d.values;
  const kin = word.family.kind === "number";
  const head = { kind: "thing" as const, head: word, root: word.family.kind === "content" ? word.family.roots.join("") : stemOf(word), named: false, ...(kin ? { values } : {}) };
  const model = (b: Term): Detail => (kin ? toModel(d, b) : { ...d, hosted: b });
  return z.members.flatMap((a, i) => z.members.flatMap((b, j) => (i === j ? [] : [{ roles: { subject: a }, predicate: [{ ...head, details: [model(b)] }], details: [] }])));
}

/** The word that says each order from the other side: `abam` "when A comes before B" and `alam` "when A comes after B" (same-role-words.md#before-and-after). A closed one gives the open one, since B may come after others too. */
const CONVERSE: Readonly<Record<string, "before" | "after">> = { before: "after", sameRoleBefore: "after", after: "before", sameRoleAfter: "before" };

/** A same-role word's detail turned round, hosting `a`: `abam B` as `alam A`; undefined for a word that says no order. */
function converseWord({ detail: d, a }: { detail: Detail; a: Term }, inventory: FormInventory): Detail | undefined {
  const word = d.words[0];
  const job = CONVERSE[word?.overlay?.job ?? ""];
  if (!word || !job || d.words.length !== 1 || d.details?.length || d.frames?.length) return undefined;
  const { stem, ending } = senseParts("overlay.clauseHinge", job);
  const raw = memberSpelling("overlay.clauseHinge", job, inventory);
  return { ...d, words: [{ ...word, raw, ending, family: { kind: "content", roots: [stem] }, overlay: { ...word.overlay!, job, gloss: job, senseForm: raw } }], values: { ...d.values, gloss: job, ending }, hosted: a };
}

/** A same-role word's derived claims: the clause with each B in the role its detail names, or as the verb. */
function sameRoleClaims(claim: Claim, members: Detail[]): MemberClaim[] | undefined {
  const part = members[0]!.values["part"];
  if (!part || !members.every((d) => d.values["part"] === part)) return undefined;
  const details = claim.details.filter((d) => !members.includes(d));
  const out: MemberClaim[] = [];
  for (const d of members) {
    const b = d.hosted;
    if (!b || !(b.kind === "thing" || b.kind === "speaker" || b.kind === "listener" || b.kind === "we")) return undefined;
    if (part === ROLE.verb) {
      if (!claim.verb || b.kind !== "thing") return undefined;
      out.push({ claim: { ...claim, verb: b, details }, word: { detail: d, a: claim.verb } });
      continue;
    }
    // A same-role word's `values.part` names a role, or `verb` for two verbs.
    const role = isClaimRole(part) ? part : undefined;
    const a = role && claim.roles[role];
    if (!role || !a) return undefined;
    out.push({ claim: { ...claim, roles: { ...claim.roles, [role]: b }, details }, word: { detail: d, a }, member: { term: b, part: memberText("form.roleLetter", role) } });
  }
  return out;
}

/** A `distribute` relation's derived claims on a clause with a verb: one for each ordered pair of the subject's members. */
function pairClaims(claim: Claim): MemberClaims | undefined {
  const z = claim.roles.subject;
  if (!claim.verb || !namedMembers(z)) return undefined;
  const hosted = claim.details.filter((d) => H_RELATION_KEYS.has(d.key) && d.values["role"] === "distribute" && !d.hosted);
  const shared = z.sharedDetails ?? [];
  if (hosted.length === 1 && !shared.length) {
    const d = hosted[0]!;
    const pair = (a: Term, b: Term): MemberClaim => ({ claim: { ...claim, roles: { ...claim.roles, subject: a }, details: claim.details.map((x) => (x === d ? toModel(d, b) : x)) } });
    return { claims: z.members.flatMap((a, i) => z.members.flatMap((b, j) => (i === j ? [] : [pair(a, b)]))), used: [] };
  }
  const d = shared[0];
  if (hosted.length || shared.length !== 1 || !d || !relatesMembers(d)) return undefined;
  return { claims: likenessPairs(z, d).map((pair) => ({ claim: pair })), used: [d] };
}

/**
 * The claims a claim's details add for a further member of a role, or undefined when it has none: a same-role word's
 * B (`values.role` `member`), or each ordered pair of a joined subject's members under a `distribute` relation. A
 * clause with both, same-role words on two roles, or a B that is no single phrase, derives nothing.
 */
export function memberClaimsOf(claim: Claim): MemberClaims | undefined {
  const members = claim.details.filter((d) => MEMBER_KEYS.has(d.key) && d.values["role"] === "member");
  const pairs = pairClaims(claim);
  if (!members.length) return pairs;
  const claims = pairs ? undefined : sameRoleClaims(claim, members);
  return claims && { claims, used: [] };
}

/** A same-role word's B in its role: a new noun as a first mention at the i-th place after A's, any other phrase as a detail's. */
function memberTermText(tr: Translator, member: { term: Term; part: string }, i: number, ctx: Ctx): string {
  const b = member.term;
  if (b.kind === "thing" && !b.named && ctx.asserted === true && tr.newMembers.has(b)) return tr.firstMention(b, `${member.part}${i + 2}`, ctx);
  return tr.term(b, member.part, { ...ctx, asserted: false });
}

/**
 * Row 76's rules: each derived claim M from the claim's own term `source`, `holds(M) :- holds(T), on(Id).`, and M in
 * the pool, so a question is matched against it. A name or a pronoun as B is written as the phrase a detail hosts is. A
 * new noun is a first mention at a place of its own, the role's letter and its number after A (`z2`, `z3`), since a new
 * `-l` noun brings its thing in (predication.md#existence); inside a view it stays its kind, as A does there.
 */
export function memberClaimRows(tr: Translator, reading: Reading, found: MemberClaims, source: string, ctx: Ctx): void {
  // A B with a constant changes how the claim is written from here on, so later rules on the claim take its term from here.
  ctx.own = source;
  const plain: Ctx = { ...ctx, choice: false, gate: undefined };
  const view = ctx.wrap?.kind === "view" ? ctx.wrap : undefined;
  const held = (t: string): string => (view?.may ? `may(${t})` : t);
  for (const [i, { claim: said, word, member }] of found.claims.entries()) {
    const subst = member ? new Map(ctx.subst).set(member.term, { text: memberTermText(tr, member, i, ctx) }) : ctx.subst;
    const turned = word && tr.options.lexicon?.inventory && converseWord(word, tr.options.lexicon.inventory);
    for (const claim of turned ? [said, { ...said, details: [...said.details, turned] }] : [said]) {
      const text = tr.claim(claim, { ...ctx, subst });
      if (text === source) continue;
      tr.fromRow(plain, 76, view ? { when: "view", values: { H: view.holder, M: held(text), T: held(source) } } : { when: "plain", values: { M: text, T: source } });
      poolClaim(tr, reading, text, claim, 1);
    }
  }
  tr.write(...found.used);
}
