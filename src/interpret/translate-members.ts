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
 * worlds that hold T, as a hinge's outcome when its condition holds, and never from a denied T, whose own step is
 * {@link deniedMemberRows}. So the step runs
 * under any frame but a say word's. A same-role word's step also runs from each other claim a row writes with the word on
 * it ({@link memberRows}): a member's of a list, a universal's over its set, an item's of an *or* list, each verb's of a
 * verb list, and the second clause of a hinge, a channel or a speech-act verb. Inside a holder's view both terms are the
 * holder's, `holds(view(H, M)) :- holds(view(H, T)), on(Id).` (holder.md#what-the-holder-covers: "The rest of the
 * clause … is the holder's"), written by `memberRules` (translate-body.ts).
 *
 * Row 104, what someone is told: each item of an *and* list in it is told too ({@link toldRows}).
 */
import { stemOf } from "./read-context.js";
import { H_RELATION_KEYS } from "./read-units.js";
import { asMember, claimMemberLists, memberList, throughAntecedent, type ListTerm } from "./steps.js";
import { told } from "./read-told.js";
import { pool as poolClaim } from "./translate-conditions.js";
import { readingFrames } from "./translate-frames.js";
import { bareFrames, claimTerms, plainView, replaceTerm, statementAct, unsureVerb } from "./translate-helpers.js";
import { clauseJob, joinedSentence, verbDenial } from "./translate-links.js";
import { bareClaims, marginRows } from "./translate-margin.js";
import type { Ctx, Frames } from "./translate-types.js";
import type { Head, Ranked, Translator, UniversalTemplate } from "./translate.js";
import type { Claim, Detail, Reading, Term } from "./types.js";
import { CLAIM_ROLES, isClaimRole, type ClaimRole } from "./claim-roles.js";
import { ROLE, SERIES } from "../grammar/jobs.generated.js";
import type { FormInventory } from "../forms/inventory.js";
import { memberSpelling, memberText } from "../forms/set-jobs.js";
import { senseParts } from "../forms/word-codes.js";

/** The keys of a same-role word's detail (`sameRoleKey`, read-units.ts). */
const MEMBER_KEYS: ReadonlySet<string> = new Set(["lexReading:sameRole", "overlay:likeness:cite"]);


/**
 * One derived claim; `member` is the B a same-role word puts in a role, written as a hosted phrase is, and `word`
 * the word with its A, which says the order from B's side too ({@link converseWord}).
 */
export type MemberClaim = { claim: Claim; word?: { detail: Detail; a: Term }; member?: { term: Term; part: string } };
/** What row 76, or row 104 (`row`), writes: the derived claims, and the SHARED detail or the lists the step reads. */
export type MemberClaims = { claims: MemberClaim[]; used: object[]; row?: 104 };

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

/**
 * What a claim's same-role words derive: each B's claim ({@link sameRoleClaims}), and A's own without the words where a
 * rule reads that claim by its own term and not by a match: the clause *almost* or *barely* reaches (row 94), and a place
 * with no verb, which puts A in the set of whoever is there (`zazozon abam zalazun el blohahal.`, hooked-joins.md#hooked-joins).
 */
function sharedClaims(claim: Claim, parts = sameRoleParts(claim)): MemberClaim[] | undefined {
  const found = sameRoleClaims(claim, parts);
  if (!found?.length || (claim.verb && !bareClaims(claim).length)) return found;
  const words = [...parts.values()].flat();
  return [...found, { claim: { ...claim, details: claim.details.filter((d) => !words.includes(d)) } }];
}

/** The details of a claim's same-role words, by the role each one's `values.part` names. */
function sameRoleParts(claim: Claim): Map<string | undefined, Detail[]> {
  return Map.groupBy(claim.details.filter((d) => MEMBER_KEYS.has(d.key) && d.values["role"] === "member"), (d) => d.values["part"]);
}

/**
 * A same-role word's derived claims: the clause with each B in the role its detail names, or as the verb. Words on two
 * roles (`zazozon abam zalazun vowurol abam vozuyel.`) each pair their own role, so a claim derived for one keeps the
 * other's words and derives that one's in its turn: each of the two people does each of the two acts.
 */
function sameRoleClaims(claim: Claim, parts = sameRoleParts(claim)): MemberClaim[] | undefined {
  const out: MemberClaim[] = [];
  for (const [part, members] of parts) {
    const own = roleClaims(claim, part, members);
    if (!own) return undefined;
    out.push(...own);
    if (parts.size > 1) for (const { claim: said } of own) out.push(...(sameRoleClaims(said) ?? []));
  }
  return out;
}

/** Each B that the claim's same-role words put beside the phrase in `role`. */
export const membersBeside = (claim: Claim, role: ClaimRole): Term[] => (sameRoleParts(claim).get(role) ?? []).flatMap((d) => (d.hosted ? [d.hosted] : []));

/** Whether no same-role word relates two phrases of the claim: of what {@link deniedMemberRows} denies, each one's own claim and not their order. */
export const ofOneAlone = (claim: Claim): boolean => sameRoleParts(claim).size === 0;

/** The claim without the same-role words of `part`: each relates its own B to A and says no more of A. */
export function withoutMembers(claim: Claim, part: string | undefined): Claim {
  const words = sameRoleParts(claim).get(part) ?? [];
  return words.length ? { ...claim, details: claim.details.filter((d) => !words.includes(d)) } : claim;
}

/** The derived claims of one role's same-role words. */
function roleClaims(claim: Claim, part: string | undefined, members: Detail[]): MemberClaim[] | undefined {
  if (!part) return undefined;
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
 * clause with both, or a B that is no single phrase, derives nothing.
 */
export function memberClaimsOf(claim: Claim): MemberClaims | undefined {
  const parts = sameRoleParts(claim);
  const pairs = pairClaims(claim);
  if (!parts.size) return pairs;
  const claims = pairs ? undefined : sharedClaims(claim, parts);
  return claims && { claims, used: [] };
}

/** A same-role word's B in its role: a new noun as a first mention at the i-th place after A's, any other phrase as a detail's. */
function memberTermText(tr: Translator, member: { term: Term; part: string }, i: number, ctx: Ctx): string {
  const b = member.term;
  if (b.kind === "thing" && !b.named && ctx.asserted === true && tr.newMembers.has(b)) return tr.firstMention(b, `${member.part}${i + 2}`, ctx);
  return tr.term(b, member.part, { ...ctx, asserted: false });
}

/** The context without its wrap, for a claim that is yours beside a wrapped one. */
export function bareCtx({ wrap: _wrap, ...ctx }: Ctx): Ctx {
  return ctx;
}

/** How a claim other than the reading's own is written: `one`, the claim a question is matched against where `ctx.subst` writes a list's member, and `set`, the universal whose every member the claim is of. */
type MemberClaimOf = { one?: MemberClaim[] | undefined; set?: Omit<UniversalTemplate, "ctx" | "claim" | "sign"> | undefined };

/**
 * Row 76's rules: each derived claim M from the claim's own term `source`, `holds(M) :- holds(T), on(Id).`, and M in
 * the pool, so a question is matched against it. A name or a pronoun as B is written as the phrase a detail hosts is. A
 * new noun is a first mention at a place of its own, the role's letter and its number after A (`z2`, `z3`), since a new
 * `-l` noun brings its thing in (predication.md#existence); inside a view it stays its kind, as A does there. A word that
 * *almost* or *barely* reaches the clause is in the part the two share, so M has its own row 94.
 */
export function memberClaimRows(tr: Translator, reading: Reading, found: MemberClaims, source: string, ctx: Ctx, { one, set }: MemberClaimOf = {}): void {
  // A B with a constant changes how the claim is written from here on, so later rules on the claim take its term from here.
  ctx.own = source;
  const plain: Ctx = { ...ctx, choice: false, gate: undefined };
  const view = ctx.wrap?.kind === "view" && !ctx.wrap.scene ? ctx.wrap : undefined;
  const held = (t: string): string => (view?.may ? `may(${t})` : t);
  for (const [i, { claim: said, word, member }] of found.claims.entries()) {
    const subst = member ? new Map(ctx.subst).set(member.term, { text: memberTermText(tr, member, i, ctx) }) : ctx.subst;
    const matched = one?.[i]?.claim ?? said;
    const turned = word && tr.options.lexicon?.inventory && converseWord(word, tr.options.lexicon.inventory);
    for (const more of turned ? [[], [turned]] : [[]]) {
      const claim = more.length ? { ...said, details: [...said.details, ...more] } : said;
      const text = tr.claim(claim, { ...ctx, subst });
      if (text === source) continue;
      tr.fromRow(plain, found.row ?? 76, view ? { when: "view", values: { H: view.holder, M: held(text), T: held(source) } } : { when: "plain", values: { M: text, T: source }, wrap: (t) => tr.w(ctx, t) });
      if (set) tr.templates.push({ ...set, ctx: { ...ctx, subst }, claim, sign: 1 });
      else poolClaim(tr, reading, text, more.length ? { ...matched, details: [...matched.details, ...more] } : matched, 1);
      if (more.length) continue;
      marginRows(tr, reading, text, claim, { ...ctx, subst }, matched);
      toldRows(tr, reading, text, claim, { ...ctx, subst }, { one: matched, set });
    }
  }
  tr.write(...found.used);
}

type ClauseTerm = Extract<Term, { kind: "clause" }>;

/**
 * What a claim says someone is told (stand-in-vowels.md#stand-in: "The outer sentence has one plain `/b/`, the person
 * told"): a statement, an instruction or something to avoid in its `/d/`. A question is asked as a whole, and what
 * nobody is told may be doubted or denied as a whole.
 */
function toldContent(claim: Claim): ClauseTerm | undefined {
  const { object } = claim.roles;
  return object?.kind === "clause" && !object.named && !object.details?.length && object.content !== SERIES.orExactlyOne && told(claim) ? object : undefined;
}

/** The jobs of a list that claims each of its clauses: *and*, and the two sequences. */
const CLAIMS_EACH: ReadonlySet<ReturnType<typeof clauseJob>> = new Set(["and", "seq", "thenNot"]);

/** The clauses an *and* list or a sequence of clauses claims, one inside another too; an *or* list or a denial among them is no clause of its own. */
function joinedClauses(list: Term): Reading[] {
  if (list.kind === "clause") return [list.reading];
  return list.kind === "list" && CLAIMS_EACH.has(clauseJob(list)) ? list.members.flatMap(joinedClauses) : [];
}

/**
 * The *and* lists `claim`, what `content` says, speaks of one by one, each with the group *respectively* pairs it in;
 * undefined beside a list no row reads by its members. A list that a claim around it (`outer`) holds too is not its own.
 */
function itemLists(claim: Claim, content: Reading, outer: readonly Claim[]): Map<ListTerm, object | undefined> | undefined {
  const shared = new Set(outer.flatMap((c) => claimTerms(c, false)).map(throughAntecedent));
  const lists = new Map([...claimMemberLists(claim, content)].filter(([l]) => !shared.has(l)) as [ListTerm, object | undefined][]);
  return claimTerms(claim, false).map(throughAntecedent).some((t) => t.kind === "list" && !lists.has(t as ListTerm) && !shared.has(t)) ? undefined : lists;
}

/**
 * An *and* list that an earlier join closed a list inside of (`vehohel vul vowurol vam`, list-structure.md#fence-nesting),
 * as one list with that group for its first item, as an island is an item (`vowurol { vehohel vul } vam`); undefined for
 * any other.
 */
function regrouped(list: Term): ListTerm | undefined {
  const last = list.kind === "list" && list.parts.length > 1 ? list.parts.at(-1)! : undefined;
  if (list.kind !== "list" || !last) return undefined;
  const parts = list.parts.slice(0, -1);
  const { join, values } = parts.at(-1)!;
  if (!join || !values) return undefined;
  const { true: inner = [], false: own = [] } = Object.groupBy(list.frames ?? [], (f) => `${f.words.every((w) => parts.some((p) => p.join === w))}` as const);
  const members = [{ kind: "list" as const, join, members: parts.flatMap((p) => p.members), shared: [], values, parts, frames: inner }, ...last.members];
  const whole: ListTerm = { ...list, members, parts: [{ ...last, members }], frames: own };
  return memberList(whole) ? whole : undefined;
}

/**
 * The sentences `content` says as one: each clause of its clause join, each verb of its verb list, or each member of its
 * list; where it is a telling with no list of its own, the same telling of each sentence its own content says as one. A
 * list that a claim around it (`outer`) holds too is who the content is about one by one already (`dorl vehohel`, each of them
 * themselves), and beside a list no row reads by its members nothing is said of one alone. An item that is a list itself
 * (a denied group, an *or* group) is said as it stands.
 */
function contentItems(tr: Translator, content: Reading, outer: readonly Claim[], ctx: Ctx): { items: Reading[]; used: object[] } | undefined {
  if (content.frames.some((f) => f.key !== "slot:newMember" && !statementAct(f))) return undefined;
  if (content.claim.clauses) return { items: joinedClauses(content.claim.clauses), used: [] };
  const nested = claimTerms(content.claim, false).find((t): t is ListTerm => !!regrouped(t));
  const claim = nested ? replaceTerm(content.claim, nested, regrouped(nested)!) : content.claim;
  const whole = nested ? [nested] : [];
  if (nested) tr.nested.add(nested);
  const said = (c: Claim): Reading => ({ ...content, claim: c });
  // An item that is an *and* list itself gives its own items at once, since a list's term names its place and not its items.
  const each = (items: [Reading, Term][], used: object[]): { items: Reading[]; used: object[] } => {
    const found = items.map(([item, member]) => (member.kind === "list" && contentItems(tr, item, outer, ctx)) || { items: [item], used: [] });
    return { items: found.flatMap((f) => f.items), used: [...used, ...found.flatMap((f) => f.used)] };
  };
  const swapped = (c: Claim, l: ListTerm, j: number): Claim => claimTerms(c, false).filter((t) => throughAntecedent(t) === l).reduce((d, t) => replaceTerm(d, t, asMember(l.members[j]!, l)), replaceTerm(c, l, asMember(l.members[j]!, l)));
  const { verb } = claim;
  if (verb && memberList(verb) && verb.members.some((m) => m.kind === "list")) {
    const listed = content.links.some((l) => l.kind === "pairing") ? undefined : tr.verbClaims(content, claim, verb, true);
    if (!listed) return undefined;
    listed.mention({ ...ctx, reading: content, asserted: false });
    return each(listed.items.flatMap((c, k) => (unsureVerb(verb.members[k]!) ? [] : [[said(c), verb.members[k]!]])), [verb, ...whole, ...listed.used]);
  }
  const verbs = tr.verbJoin(content, claim, readingFrames(content), { ...ctx, reading: content, asserted: false });
  if (verbs) {
    const pair = verbs.paired && content.links.find((l) => l.kind === "pairing")?.partners?.find((t): t is ListTerm => t.kind === "list" && t !== claim.verb);
    // A verb of the list that only may be so (`vowurol hogugem vehohel val`) is not told outright.
    const heads = pair ? verbs.heads : verbs.heads.filter((h) => !h.unasked);
    return { items: heads.map((h, k) => said(pair ? swapped(h.claim, pair, k) : h.claim)), used: [] };
  }
  const lists = itemLists(claim, content, outer);
  if (!lists) return undefined;
  const inner = lists.size ? undefined : toldContent(claim);
  const within = inner && contentItems(tr, inner.reading, [...outer, claim], ctx);
  if (inner && within) return { items: within.items.map((item) => said(telling(claim, inner, item))), used: within.used };
  if (!lists.size) return undefined;
  const [[first, group]] = [...lists] as [[ListTerm, object | undefined]];
  const paired = group ? [...lists].flatMap(([l, g]) => (g === group ? [l] : [])) : [first];
  return each(first.members.map((m, j) => [said(paired.reduce((c, l) => swapped(c, l, j), claim)), m]), [...paired, ...whole, ...content.links.filter((l) => l.kind === "pairing")]);
}

/** `claim` with another sentence told in the place of its own. */
const telling = (claim: Claim, content: ClauseTerm, reading: Reading): Claim => ({ ...claim, roles: { ...claim.roles, object: { ...content, reading } } });

/**
 * Row 104: a list says of each member what it says of the list (joins.md#and-lists-a), so whoever is told a sentence with
 * an *and* list in it is told it of each member, each verb and each joined clause: `holds(M) :- holds(T), on(Id).`, as
 * row 76 writes a derived claim. `source` is the term of `claim`, one told or a list of them, and `one` the claim a
 * question is matched against. An item with a list of its own gives that list's items in its turn.
 */
export function toldRows(tr: Translator, reading: Reading, source: string, claim: Claim, ctx: Ctx, { one, set }: { one?: Claim | undefined; set?: MemberClaimOf["set"] } = {}): void {
  if (ctx.deny || (ctx.wrap && !plainView(ctx.wrap))) return;
  const content = toldContent(claim);
  const found = content && contentItems(tr, content.reading, [claim], ctx);
  if (!content || !found?.items.length) return;
  const matched = one && toldContent(one);
  const asked = matched && contentItems(tr, matched.reading, [one], ctx);
  const claims = found.items.map((item) => ({ claim: telling(claim, content, item) }));
  memberClaimRows(tr, reading, { claims, used: found.used, row: 104 }, source, { ...ctx }, { one: asked?.items.map((item) => ({ claim: telling(one!, matched!, item) })), set });
}

/** The tellings around a told join of clauses, outermost first, each in the `/d/` of the one before it, and the readings they bring, the join's own last. */
function toldJoin(claim: Claim): { tellings: Claim[]; readings: [...Reading[], Reading] } | undefined {
  const reading = toldContent(claim)?.reading;
  if (!reading || reading.frames.some((f) => !statementAct(f) && (reading.claim.clauses || f.key !== "slot:newMember"))) return undefined;
  if (reading.claim.clauses) return { tellings: [claim], readings: [reading] };
  const inner = toldJoin(reading.claim);
  return inner && { tellings: [claim, ...inner.tellings], readings: [reading, ...inner.readings] };
}

/** `claim` with `next` in the place of the join of clauses it tells, inside as many tellings as hold it. */
function retold(claim: Claim, next: Reading): Claim {
  const content = toldContent(claim)!;
  return telling(claim, content, content.reading.claim.clauses ? next : { ...content.reading, claim: retold(content.reading.claim, next) });
}

/** The lists of a tree of clauses, outermost first. */
const listsIn = (term: Term): ListTerm[] => (term.kind === "list" ? [term, ...term.members.flatMap(listsIn)] : []);

/** Whether `list` stands in a role of the clause, said there or pointed back at. */
const fills = ({ claim }: Reading, list: Term): boolean => CLAIM_ROLES.some((r) => claim.roles[r] && throughAntecedent(claim.roles[r]) === list);

/** The first of the several told that a clause is about themselves, each one in their turn. */
function toldSelves(tellings: readonly Claim[], clauses: readonly Reading[]): ListTerm | undefined {
  return tellings.flatMap((c) => claimTerms(c, false)).map(throughAntecedent).filter(memberList).find((l) => clauses.some((r) => fills(r, l)));
}

/**
 * What someone is told as clauses joined by *and*, or as a sequence, that no one term holds: a clause has a list of its
 * own, so the join is no group ({@link joinedSentence}), or is about each of the several told themselves, whom a group
 * would take together. A join with an *or* list or a denial in it claims no clause of its own, so it is none of these.
 */
export function toldApart(tr: Translator, claim: Claim): { readings: Reading[]; list: ListTerm } | undefined {
  const found = toldJoin(claim);
  const content = found?.readings.at(-1);
  const list = content?.claim.clauses;
  if (!found || !content || list?.kind !== "list" || !listsIn(list).every((l) => l.members.every((m) => m.kind === "list" || m.kind === "clause") && CLAIMS_EACH.has(clauseJob(l)))) return undefined;
  const clauses = joinedClauses(list);
  if (clauses.some((r) => r.claim.clauses || tr.unrowed(r) || r.frames.some((f) => f.key !== "slot:newMember"))) return undefined;
  return toldSelves(found.tellings, clauses) || !joinedSentence(tr, content) ? { readings: found.readings, list } : undefined;
}

/**
 * The sequences that a told one with *and* lists in its steps tells, the steps in the order told: one for each member of
 * a list, in the place of the list and of each pointer to it, and for each of several told themselves. Undefined when a
 * step keeps a list no row reads by its members.
 */
function toldSequences(tr: Translator, claim: Claim, ctx: Ctx): Claim[] | undefined {
  const { tellings, readings } = toldJoin(claim)!;
  const content = readings.at(-1)!;
  const clauses = joinedClauses(content.claim.clauses!);
  const all = (claims: Claim[]): Claim[] | undefined => {
    const found = claims.map((c) => toldSequences(tr, c, ctx));
    return found.every((c) => c !== undefined) ? found.flat() : undefined;
  };
  const ofEach = (l: ListTerm): Claim[] | undefined => all(l.members.map((m) => replaceTerm(claim, l, asMember(m, l))));
  const selves = toldSelves(tellings, clauses);
  if (selves) return ofEach(selves);
  if (joinedSentence(tr, content)) return [claim];
  const step = clauses.find((r) => !verbDenial(r.claim) && claimTerms(r.claim, false).some((t) => t.kind === "list"));
  if (!step) return undefined;
  const one = [...(itemLists(step.claim, step, tellings) ?? [])].find(([l, group]) => !group && fills(step, l))?.[0];
  if (one) return ofEach(one);
  const items = contentItems(tr, step, tellings, ctx)?.items;
  // What the list shares out or pairs is in each item, so its links go with it.
  const links = step.links.filter((l) => l.kind !== "verbShared" && l.kind !== "pairing");
  return items?.length ? all(items.map((item) => retold(claim, { ...content, claim: { ...content.claim, clauses: withClause(content.claim.clauses!, step, { ...item, links }) } }))) : undefined;
}

/** A tree of clauses with `to` for the clause `from`. */
function withClause(term: Term, from: Reading, to: Reading): Term {
  if (term.kind === "clause") return term.reading === from ? { ...term, reading: to } : term;
  if (term.kind !== "list") return term;
  const members = term.members.map((m) => withClause(m, from, to));
  return { ...term, members, parts: term.parts.map((p) => ({ ...p, members: p.members.map((m) => members[term.members.indexOf(m)] ?? m) })) };
}

/**
 * Row 104 on what is {@link toldApart}: a claim of its own for each clause, as a verb list gives one for each verb (row
 * 43), and for a sequence one for each that it tells whole ({@link toldSequences}), which keeps the order of its steps.
 */
export function toldEach(tr: Translator, reading: Reading, claim: Claim, frames: Frames, ctx: Ctx): Ranked | undefined {
  const apart = bareFrames(frames, ctx) ? toldApart(tr, claim) : undefined;
  if (!apart) return undefined;
  const { readings, list } = apart;
  const ordered = listsIn(list).some((l) => clauseJob(l) !== "and");
  const sequences = ordered ? toldSequences(tr, claim, ctx) : [];
  if (!sequences) return undefined;
  const content = readings.at(-1)!;
  // A group's term names the sentence it is, so each sequence is a sentence of its own.
  const whole = sequences.map((c, k) => retold(c, { ...toldJoin(c)!.readings.at(-1)!, id: `${content.id}/${k + 1}` }));
  tr.use(...[reading, ...readings].flatMap((r) => r.links.filter((l) => l.kind === "standIn" && readings.some((c) => l.to === c.id))), ...readings.flatMap((r) => r.frames));
  tr.write(...listsIn(list));
  tr.visited.push(...readings);
  return { heads: [...joinedClauses(list).map((item) => retold(claim, item)), ...whole].map((c) => ({ text: tr.claim(c, ctx), claim: c })), verbs: true };
}

/**
 * Row 76 on a claim another row writes: `source` is the term of `claim`, a member's of a list, a universal's over its
 * set, an item's of an *or* list, or a hinge's second clause. The same-role word says of it what it says of a plain
 * claim, that each B does it too, so its derived claims hold wherever that term does. A claim that `members` (row 11)
 * writes for each member of `lists` gives only the claims that still name the member: the others hold from the list's.
 */
export function memberRows(tr: Translator, reading: Reading, source: string, claim: Claim, ctx: Ctx, at: { one?: Claim; lists?: readonly Term[]; set?: MemberClaimOf["set"] } = {}): void {
  if (ctx.deny || (ctx.wrap && !plainView(ctx.wrap))) return;
  toldRows(tr, reading, source, claim, reading === ctx.reading ? ctx : { ...ctx, reading, asserted: false }, at);
  const claims = sharedClaims(claim);
  if (!claims?.length) return;
  const names = ({ claim: c }: MemberClaim): boolean => !at.lists || claimTerms(c, false).some((t) => at.lists!.includes(t));
  const one = at.one && sharedClaims(at.one);
  const own: Ctx = reading === ctx.reading ? { ...ctx } : { ...ctx, reading, asserted: false };
  memberClaimRows(tr, reading, { claims: claims.filter(names), used: [] }, source, own, { one: one?.filter((_, i) => names(claims[i]!)), set: at.set });
}

/** Whether one of the clause's denied lists stands in the role a same-role word relates, so that the denial is not in the part the two share. */
const deniesPart = (claim: Claim, part: string | undefined, denied: readonly Term[]): boolean => denied.some((t) => (part === ROLE.verb ? claim.verb === t : !!part && isClaimRole(part) && claim.roles[part] === t));

/**
 * Row 76 under a denial of the part a same-role word's two share, by a list (`vul`) or by *not yet* or *no longer*: the
 * sentence says it of each of the two (same-role-words.md#same-role-words), so the claim of A and of each B without the
 * same-role words is denied wherever the denied head `h` is, `holds(neg(M)) :- holds(neg(T)), on(Id).` A denied T says
 * nothing of a claim with less in it, so A's own is written as each B's is. `denied` is the clause's denied lists. The
 * claims it denies, and the order from B's side, for the row of the word that denies them: a denial of B's claim covers
 * that order, and a stage (row 72) does not.
 */
export function deniedMemberRows(tr: Translator, reading: Reading, h: Head, denied: readonly Term[], ctx: Ctx, set?: MemberClaimOf["set"]): Head[] {
  if (ctx.wrap && !plainView(ctx.wrap)) return [];
  if ([...sameRoleParts(reading.claim).keys()].some((part) => deniesPart(reading.claim, part, denied))) return [];
  const found = sameRoleClaims(h.claim);
  if (!found?.length) return [];
  ctx.own = h.text;
  const plain: Ctx = { ...ctx, choice: false, gate: undefined };
  const view = ctx.wrap?.kind === "view" ? ctx.wrap : undefined;
  const held = (t: string): string => (view?.may ? `may(neg(${t}))` : `neg(${t})`);
  const heads = new Map<string, Head>();
  const turnedRound: Head[] = [];
  for (const [i, { claim: said, member, word }] of [{ claim: h.claim, member: undefined, word: undefined }, ...found].entries()) {
    const words = [...sameRoleParts(said).values()].flat();
    const claim: Claim = { ...said, details: said.details.filter((d) => !words.includes(d)) };
    const subst = member ? new Map(ctx.subst).set(member.term, { text: memberTermText(tr, member, i - 1, ctx) }) : ctx.subst;
    const turned = word && tr.options.lexicon?.inventory && converseWord(word, tr.options.lexicon.inventory);
    if (turned) {
      const order: Claim = { ...claim, details: [...claim.details, turned] };
      turnedRound.push({ text: tr.claim(order, { ...ctx, subst }), claim: order, sign: -1 });
    }
    const text = tr.claim(claim, { ...ctx, subst });
    if (heads.has(text)) continue;
    heads.set(text, { text, claim, sign: -1 });
    tr.fromRow(plain, 76, view ? { when: "view", values: { H: view.holder, M: held(text), T: held(h.text) } } : { when: "plain", values: { M: held(text), T: held(h.text) }, wrap: (t) => tr.w(ctx, t) });
    if (set) tr.templates.push({ ...set, ctx: { ...ctx, subst }, claim, sign: -1 });
    else poolClaim(tr, reading, text, claim, -1);
  }
  return [...heads.values(), ...turnedRound];
}
