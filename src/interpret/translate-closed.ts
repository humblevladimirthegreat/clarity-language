// A closed list shuts out everyone and everything it does not name (joins.md#join-endings: "Azozon and Alazun, and
// nobody else"), and the constants the rules of *nobody else* and *everyone* run over.
import { memberText } from "../forms/set-jobs.js";
import { ENDING, ROLE, SERIES } from "../grammar/jobs.generated.js";
import { CLAIM_ROLES, type ClaimRole } from "./claim-roles.js";
import { type ListTerm, collective, compoundHeads, listedAction } from "./steps.js";
import { pool as poolClaim } from "./translate-conditions.js";
import { placeOf, replaceTerm } from "./translate-helpers.js";
import { rootName } from "./translate-numeric.js";
import { sharedAdverbs } from "./translate-rank.js";
import type { Ctx, Literal, Subst } from "./translate-types.js";
import type { Translator } from "./translate.js";
import type { Claim, Reading, ReadingId, Term } from "./types.js";

/**
 * Whoever the log does not name: *everyone* claims the act of it and *nobody else* denies it, so an answer about every
 * person needs one of the two, and the two clash. There is always someone the log does not name.
 */
export const ELSE = "else";
/** The functor of an act the log does not name, as {@link ELSE} is a person it does not name. */
const ELSE_ACT = "elseact";

/**
 * A closed verb list, whose other verbs are known only once every reading is written ({@link closedVerbs}): a list of no
 * verbs (`val`, does *nothing*) has `like`, a term of the shape its verbs would have. `unless` is the literal of a
 * denied list of one (*not just walks*, `notOnly`), whose other verbs are not denied but asked for.
 */
export type ClosedVerb = { ctx: Ctx; reading: Reading; claim: Claim; verbs: readonly Term[]; like?: Term; unless?: Literal };

/** {@link ELSE} as a term for `match()`, which tells two things apart by their roots; none in a log that names nothing. */
export function elseTerm(tr: Translator): [string, Term][] {
  const some = [...tr.individuals.values()].find((t) => t.kind === "thing");
  return some?.kind === "thing" ? [[ELSE, { ...some, root: ELSE, named: true, details: [] }]] : [];
}

/** Whether a term's text names someone or an act the log does not name, which no answer lists. */
export const namesElse = (text: string): boolean => /\b(else|elseact)\b/.test(text.replace(/"(?:[^"\\]|\\.)*"/g, ""));

/** Whether a constant is one the log names, so that it is no other than a second one named: a first mention, or someone left unnamed, may be anyone. */
export const isNamed = (tr: Translator, text: string): boolean => tr.individuals.has(text) && !/^(nm|kind|ls|filled|sp|we)\(|^(speaker|we)$/.test(text);

/**
 * *I* or *we* of the turn of `from`, written as `text`, counted among the people of the log: *everyone walks* says that I
 * do, and *nobody walks* that we don't. A turn person of a question that names no asker is no one the log names.
 */
export function turnPerson(tr: Translator, term: Term, from: ReadingId, text: string): string {
  if (text === term.kind && tr.options.asker === undefined) return text;
  if (!tr.individuals.has(text)) tr.individuals.set(text, term);
  // The person stays the turn's own where a claim of another turn is written of them (`Translator.site`).
  if (!tr.people.has(term)) tr.people.set(term, from);
  return text;
}

/** Whether a role's list closes: it is one list of members it names, and nobody else. */
export const closes = (t: Term | undefined): t is ListTerm => t?.kind === "list" && t.values["ending"] === ENDING.concrete && t.members.length > 0 && t.parts.length === 1 && !t.bound && ([SERIES.and, SERIES.orExactlyOne, SERIES.andOr] as unknown[]).includes(t.values["series"]);

/** The claim's lists in a role, each with the text of its members. */
export const roleLists = (tr: Translator, claim: Claim, ctx: Ctx): { role: ClaimRole; list: ListTerm; members: string[] }[] =>
  CLAIM_ROLES.flatMap((role) => {
    const list = claim.roles[role];
    return list?.kind === "list" ? [{ role, list, members: list.members.map((m, i) => tr.term(m, `${placeOf(claim, list)}${i + 1}`, { ...ctx, asserted: false })) }] : [];
  });

/** Every way to put one member in the place of each list. */
export const ways = (lists: ReturnType<typeof roleLists>): { subst: [Term, { text: string; term: Term }][] }[] =>
  lists.reduce<{ subst: [Term, { text: string; term: Term }][] }[]>((all, { list, members }) => all.flatMap(({ subst }) => members.map((text, i) => ({ subst: [...subst, [list, { text, term: list.members[i]! }] as [Term, { text: string; term: Term }]] }))), [{ subst: [] }]);

/**
 * What the claim's closed lists shut out. A role's list whose members are all named denies the claim of each other
 * named one, `holds(neg(T[X])) :- named(X), X != m, on(Id).`, beside each member of the claim's other lists. A member
 * no name tells apart (*a dog*, *I*) may be any named one, so the list keeps only its mark, `holds(only(T)) :- on(Id).`,
 * which a question that closes the same list needs. A verb list's others are written at the end ({@link closedVerbs}), each with
 * the adverbs the list's verbs share: *almost walks or almost sings* says that nothing else is almost done, and leaves open what is done.
 * A list none of this closes (paired by *respectively*, a hook's landmarks, one act together) has a mark instead ({@link leftOpen}).
 *
 * Where each member's claim is `denied` (*Azozon and Alazun don't walk*), nobody else is one it is denied of, so each
 * other named one has the claim, `holds(T[X])`. Such a list with a member no name tells apart keeps the mark. Where the
 * denial is beside an *always*, before the verb or after its join, each other one always has it: `always(T[X])` too.
 */
export function closedLists(tr: Translator, reading: Reading, said: Claim, ctx: Ctx, verbs?: Term, denied?: "denied" | "always"): void {
  if (ctx.deny || ctx.choice || (ctx.wrap && (ctx.wrap.kind !== "view" || ctx.wrap.say)) || reading.links.some((l) => l.kind === "pairing")) return;
  const shared = said.verb === verbs ? sharedAdverbs(verbs) : undefined;
  const claim = shared?.length ? { ...said, details: [...said.details, ...shared] } : said;
  const lists = roleLists(tr, claim, ctx);
  for (const { list, members } of lists) {
    if (!closes(list) || (denied && !members.every((m) => isNamed(tr, m)))) continue;
    tr.closed.add(list);
    if (!members.every((m) => isNamed(tr, m))) {
      const whole = tr.claim(claim, ctx);
      poolClaim(tr, reading, whole, claim, 1);
      tr.rule(ctx, tr.w(ctx, `only(${whole})`), []);
      continue;
    }
    const others = lists.filter((l) => l.list !== list);
    const body: Literal[] = [{ atom: "named(X)" }, ...[...new Set(members)].sort().map((m) => ({ atom: `X!=${m}` }))];
    for (const { subst } of ways(others)) {
      const at: Subst = new Map([...ctx.subst, ...subst]);
      const rest = subst.reduce((c, [l, { term }]) => replaceTerm(c, l, term), claim);
      const other = tr.claim(claim, { ...ctx, subst: new Map(at).set(list, { text: "X" }), asserted: false });
      tr.rule(ctx, tr.w(ctx, denied ? other : `neg(${other})`), body);
      if (denied === "always") tr.rule(ctx, tr.w(ctx, other), body, "always");
      tr.templates.push({ ctx: { ...ctx, subst: at }, list, claim, matched: rest, sign: denied ? 1 : -1, leftovers: members, named: true });
    }
  }
  if (closes(verbs) && claim.verb) for (const { subst } of ways(lists)) {
    tr.closed.add(verbs);
    const rest = subst.reduce((c, [l, { term }]) => replaceTerm(c, l, term), claim);
    tr.closedVerbs.push({ ctx: { ...ctx, subst: new Map([...ctx.subst, ...subst]) }, reading, claim: rest, verbs: verbs.members.map((m) => listedAction(m) ?? m) });
  }
}

/**
 * What a closed list shuts out of a denial of each of its members, `whole` each claim `said` denies by `denial`, its list
 * in place. The list keeps its mark alone where no rule says what each other one does: of two denied acts one at least, and
 * with a denied place or person (*walk, and not at the house*) the act there or no such act at all.
 */
export function closedDenial(tr: Translator, reading: Reading, said: Claim, denial: Term, whole: readonly Claim[], ctx: Ctx, denied: "denied" | "always" = "denied"): void {
  if (whole.length === 1 && (said.verb === denial || said.predicate.includes(denial))) closedLists(tr, reading, whole[0]!, ctx, undefined, denied);
}

/** The places of the closed lists a reading's claim has that no rule closes: a hook's landmarks, two lists paired, an act done together. A row of adjectives says as much with its join as without (joins.md#join-endings), and a denial takes in its whole list. */
export function leftOpen(tr: Translator, reading: Reading): string[] {
  const { claim } = reading;
  const lists: [string, Term | undefined][] = [
    ...CLAIM_ROLES.map((r): [string, Term | undefined] => [memberText("form.roleLetter", r), claim.roles[r]]),
    [memberText("form.roleLetter", ROLE.verb), claim.verb],
    [memberText("form.roleLetter", ROLE.joiner), claim.clauses],
    ...claim.details.map((d): [string, Term | undefined] => [d.kind, d.hosted]),
  ];
  return lists.flatMap(([place, t]) => (t?.kind === "list" && !tr.closed.has(t) && t.members.length && closing(t) ? [place] : []));
}

/** Whether the fence that closes a list closes it to anyone else, a list inside it aside. A hook's list has no parts, its join in its own values. */
const closing = (t: ListTerm): boolean => {
  const last = t.parts.at(-1) ?? t;
  return last.members.length > 0 && last.values?.["ending"] === ENDING.concrete && last.values["series"] === SERIES.and && !t.bound;
};

/** A verb as one shared act, as `-x` on it says. */
const shared = (verb: Term): Term =>
  verb.kind === "thing" || verb.kind === "list" ? { ...verb, values: { ...verb.values, plural: "x" } } : verb;

/**
 * Each other verb of the log, denied of a closed verb list's subject, a listed root's other sense too; a kind of a listed verb, or one it is a kind of, is
 * no other. An act a claim leaves unnamed is another when the list names nothing but what that act is not. Under a
 * list on `-x` only the shared act of each other verb is denied, so a solo stays open (join-limits.md#allowed-joins-by-pos).
 */
export function closedVerbs(tr: Translator): void {
  const kinds = (t: Term): string[] => (t.kind === "thing" ? [t.root, ...(tr.options.lexicon ? compoundHeads(t, tr.options.lexicon) : [])].map((r) => rootName(t.head, r)) : []);
  const others = [...tr.verbs.values()];
  for (const { ctx, reading, claim, verbs, like, unless } of tr.closedVerbs) {
    const out: string[] = [];
    const at = { ...ctx, out, asserted: false as const };
    const listed = verbs.flatMap((v) => (v.kind === "clause" ? kinds(v.reading.claim.verb!) : kinds(v)));
    const first = like ?? (verbs[0]!.kind === "clause" ? verbs[0]!.reading.claim.verb! : verbs[0]!);
    // The act the log does not name is one more verb, so a question's first mention still fits the statement's.
    const unnamed: Term[] = first.kind === "thing" ? [{ ...first, root: ELSE_ACT, details: [] }] : [];
    const unsaid = tr.unnamed.filter((u) => u.list === u.claim.verb && listed.every((k) => u.others.includes(k))).map((u) => u.list);
    const together = collective(like ? { ...claim, verb: like } : claim);
    for (const verb of [...others, ...unnamed, ...unsaid]) {
      if (kinds(verb).some((k) => listed.includes(k))) continue;
      const other = replaceTerm(claim, claim.verb!, together ? shared(verb) : verb);
      const text = tr.claim(other, at);
      if (unless) {
        tr.rule(at, `other(${ctx.id})`, [unless, { atom: `not holds(${tr.w(ctx, `neg(${text})`)})` }], "some");
        continue;
      }
      tr.rule(at, tr.w(ctx, `neg(${text})`), []);
      poolClaim(tr, reading, text, other, -1);
    }
    tr.lines.push(...out);
  }
}

/** The facts the rules of *nobody else* and *everyone* read, when the program has one: who the log names, and whoever it does not. */
export function everyone(tr: Translator): string[] {
  if (!tr.lines.some((l) => /\b(any|named)\([XYM]/.test(l))) return [];
  const known = [...tr.individuals.keys()].filter((c) => !c.startsWith("kind("));
  return ["any(X) :- named(X).", "any(X) :- holds(isa(X,K)).", `named(${ELSE}).`, ...known.map((c) => (isNamed(tr, c) ? `named(${c}).` : `any(${c}).`))];
}
