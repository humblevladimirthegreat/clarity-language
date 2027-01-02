/**
 * Step conditions (docs/meta/interpreter.md#matching): when the matcher's `widen` and `infer` switches may take a
 * step beyond the claim as said. Each condition reads one claim, its reading's pairing links, or the lexicon, nothing
 * across readings, so any engine that chains these steps calls the same functions.
 *
 * - `widen`: {@link compoundHeads}, the heads a compound term matches on.
 * - `infer`: {@link claimMemberLists} and {@link memberList} (membership in a stated list, {@link asMember} for the
 *   member as it stands), {@link universalInstance} (closed `zual` + kind to an instance), {@link universalSet}
 *   (any other closed `zual` to what names its set), and {@link collective}, the verb that blocks both,
 *   as {@link openCount} blocks membership.
 */
import type { ClassifyTables } from "../parse/classify.js";
import { ENDING, ROLE, SERIES, VOWEL } from "../grammar/jobs.generated.js";
import { isMemberJob, membersOfText } from "../forms/set-jobs.js";
import type { VowelJob } from "../forms/vowel-parts.js";
import type { LexWord, Series } from "../parse/types.js";
import type { Claim, Detail, Reading, Term } from "./types.js";
import { type ClaimRole, isClaimRole } from "./claim-roles.js";
import { isPlural, phraseHookOf } from "./value.js";
import { columnHookText, HOOK_MEMBER_SETS, hookParts } from "../forms/hook-members.js";

/** The lexicon tables the step conditions read: dictionary compound rows and published roots, and the spelling of a word a step writes. */
export type StepLexicon = Pick<ClassifyTables, "compounds" | "published"> & Partial<Pick<ClassifyTables, "inventory">>;

export type ListTerm = Extract<Term, { kind: "list" }>;

type PronounTerm = Extract<Term, { kind: "pronoun" }>;

/**
 * The kind of content a stand-in or a speech-act verb brings, by its vowel, on the clause term it makes
 * (stand-in-vowels.md#stand-in): an instruction (`dorl`), a question (`derl`) or something to avoid (`durl`). A
 * statement's (`darl`) has none, as a sentence said with no stand-in has.
 */
export function contentKind({ family }: LexWord): { content?: Series } {
  if (family.kind !== "joinMarker") return {};
  const { series } = family;
  return series === SERIES.rankMore || series === SERIES.orExactlyOne || series === SERIES.not ? { content: series } : {};
}

/** A word for a person of the turn: *I*, *you* or *we*. */
export type PersonTerm = Extract<Term, { kind: "speaker" | "listener" | "we" }>;

export const isPerson = (t: Term): t is PersonTerm => t.kind === "speaker" || t.kind === "listener" || t.kind === "we";

/**
 * A role pointer that names a part of its event, not the word it is bound to (reader rule 6, `names` `part`): whoever
 * did it, the way it was done, the state it left someone in. A `y` pointer to an earlier turn is that remark, the
 * `clause` its antecedent is, unless its ending makes it another one (role-parts.md#content-of-the-event).
 */
function namesPart(term: PronounTerm): boolean {
  if (term.values?.["names"] !== "part") return false;
  return !(term.values["part"] === ROLE.act && term.values["ending"] === ENDING.resume && term.antecedent?.kind === "clause");
}

/**
 * Who or what a claim says in a role, or as its verb: beside *instead* the phrase that "really belongs in that role"
 * (hooks.md#instead-el), so a word that points back at the walker of *Azozon, or instead Alazun, walks* means Alazun.
 * Undefined where the claim has none there, or several stand in one's place and no one of them is meant.
 */
export function saidIn(claim: Claim, role: ClaimRole | typeof ROLE.verb): Term | undefined {
  const own = role === ROLE.verb ? claim.verb : claim.roles[role];
  const instead = [...claim.details, ...(own?.kind === "list" ? (own.sharedDetails ?? []) : [])].filter((d) => d.hosted && !d.frames?.length && d.values["part"] === role && phraseHookOf(d) === "instead");
  return instead.length === 0 ? own : instead.length === 1 ? instead[0]!.hosted : undefined;
}

/**
 * The event a role compound on `-r` resumes by its verb, whose participant in `values.part` it names ("names *this
 * instance*", roles.md#the-extra-b-party-b), and the term in that role, if the event says one; undefined for any other
 * term, and for a word that itself fills the role in its own event (`zalazun vayebel dwudayeber`), which points at nobody else.
 */
function participant(term: Term): { event: Reading; filler: Term | undefined } | undefined {
  if (term.kind !== "pronoun" || term.bind?.kind !== "role" || !term.event) return undefined;
  const role = term.values?.["part"];
  if (!isClaimRole(role)) return undefined;
  const filler = saidIn(term.event.claim, role);
  return filler === term ? undefined : { event: term.event, filler };
}

/** A part of an event as a term of its own: a share (`dwuzem`), or what fills the part, unnamed (`zwuzur`, `dwuher`). `other`: the second part of a tag pair's share. `who`: whose share it is, where others filled the part too. */
export type EventPart = { share: boolean; event: Reading; part: string; other?: string; reach?: VowelJob; who?: string };

/**
 * The part of its event a pointer names (pronouns.md#share, #whoever-it-was, role-parts.md#content-of-the-event):
 * undefined for any other term, for a pointer whose event no reading holds, and for another one on `-l` (`dwuhel`
 * *another way*), which is not the event's own. `reach` is there where it tells two parts apart: on a share (*this
 * time*, or their practice) and on a quality of the event (a way, or the usual way), and left out for `u`; who took part
 * is the same one in any capacity (role-parts.md#reach).
 */
export function eventPart(term: Term): EventPart | undefined {
  if (term.kind !== "pronoun") return undefined;
  const { part = term.share?.parts?.[0], reach, ending } = term.values ?? {};
  const [, other] = term.share?.parts ?? [];
  const who = term.share?.who;
  const unsaid = participant(term);
  const event = term.share ? term.share.event : (namesPart(term) || (unsaid && !unsaid.filler)) && ending === ENDING.resume ? term.event : undefined;
  if (!event || !part) return undefined;
  const person = part === ROLE.subject || part === ROLE.object || part === ROLE.extraNoun;
  return { share: !!term.share, event, part, ...(other ? { other } : {}), ...(isMemberJob("form.vowelSeries", reach) && reach !== VOWEL.close && (term.share || !person) ? { reach } : {}), ...(who ? { who } : {}) };
}

/**
 * Follow a pronoun to the term it resumes, through a chain of pronouns (reader rule 6: the resolver's binding, never
 * re-derived). A pointer that names a part of its event ends the chain: it is neither the event's verb nor the person
 * whose state it is ({@link eventPart}). A role compound on `-r` goes on to the event's participant, not to its verb
 * ({@link participant}). A noun recast on `/v/` is "the same action again"
 * (resume-sense.md#resuming-in-a-different-role), so it resumes the verb of the reading its event is (read-recast.ts).
 */
export function throughAntecedent(term: Term): Term {
  let out = term;
  for (let i = 0; i < 32; i++) {
    const party = participant(out);
    const next = party ? party.filler : out.kind === "pronoun" ? (namesPart(out) ? undefined : out.antecedent) : out.kind === "thing" && out.recast?.kind === "action" ? out.recast.event && saidIn(out.recast.event.claim, ROLE.verb) : undefined;
    if (!next) break;
    out = next;
  }
  return out;
}

/**
 * The action a verb of a list says: its own, or the one a recast (`vazozor` in `vazozor vul`) takes again, out of its
 * denial. Undefined for a recast with no event in the log or with an action of several verbs, which no row reads in a list.
 */
export function listedAction(verb: Term): Term | undefined {
  if (verb.kind !== "thing" || verb.recast?.kind !== "action") return verb;
  const said = throughAntecedent(verb);
  const action = said.kind === "list" && said.values["series"] === SERIES.not && said.members.length === 1 ? throughAntecedent(said.members[0]!) : said;
  return action !== verb && action.kind === "thing" ? action : undefined;
}

/**
 * The positions of the words that the pronouns in a reading are bound to, its nested readings and the terms its pronouns
 * resume included, so a chain of pronouns gives each word on it (reader rule 6: the resolver's binding).
 */
export function antecedentWords(reading: Reading): Set<number> {
  const at = new Set<number>();
  const seen = new Set<object>();
  const walk = (value: unknown): void => {
    if (!value || typeof value !== "object" || seen.has(value)) return;
    seen.add(value);
    if (Array.isArray(value)) return value.forEach(walk);
    const term = value as Partial<PronounTerm>;
    if (term.kind === "pronoun" && typeof term.bind?.antecedent?.at === "number") at.add(term.bind.antecedent.at);
    Object.values(value).forEach(walk);
  };
  walk(reading);
  return at;
}

// ── Widening ────────────────────────────────────────────────────────────────

/** The heads of a compound term, nearest first: an `x` compound's last root, then a dictionary compound's right root, in turn. */
export function compoundHeads(term: Term, lexicon: StepLexicon): string[] {
  if (term.kind !== "thing" || term.named) return [];
  const out: string[] = [];
  const family = term.head.family;
  let root: string | undefined = family.kind === "x" && family.xFamily === "compound" ? family.rightRoots?.at(-1) : term.root;
  if (root !== undefined && root !== term.root) out.push(root);
  for (let i = 0; root !== undefined && i < 8; i++) {
    const row = lexicon.compounds.get(root);
    // Only a root on the right is a head: a tail suffix (empty join) or a hook is not a thing of its own.
    root = row && row.join !== "" && lexicon.published.has(row.right) ? row.right : undefined;
    if (root !== undefined) out.push(root);
  }
  return out;
}

// ── Inference ───────────────────────────────────────────────────────────────

/**
 * A list a member may stand for: an `a` (*and*) list, flat, with members, no list frame and no bound. On `-r` it is
 * *one of these* ({@link oneOf}), so only a list of one, *some X*, is its member.
 */
export function memberList(term: Term): term is ListTerm {
  return term.kind === "list" && term.values["series"] === SERIES.and && term.members.length > 0 && term.parts.length === 1 && !term.frames?.length && !term.bound && !(term.values["ending"] === ENDING.resume && (term.members.length > 1 || term.values["plural"]));
}

/** *One of these*: an *and* list on `-r` with more than one item stands for a member it leaves unnamed (joins.md#unspecified-member-r-phrase), so one of them at least. */
export function oneOf(term: Term): boolean {
  return term.kind === "list" && term.values["series"] === SERIES.and && term.values["ending"] === ENDING.resume && term.members.length > 1 && term.parts.length === 1 && !term.values["plural"] && !term.frames?.length && !term.bound;
}

/**
 * Someone or something a join on `-r` leaves unnamed (joins.md#unspecified-member-r-phrase): `zar` with no items,
 * *someone*, or `zur` or `zurx` after its items, someone or some who are none of them (*something other than X*,
 * set-joins.md#set-joins-with-one-item-or-none).
 */
export function unnamedMember(term: Term): term is ListTerm {
  return unnamed(term) && !term.bound;
}

/**
 * Whatever ranks highest (`zor`) or any one of the options (`zer`, joins.md#unspecified-member-r-phrase), alone or in a
 * hook's bound (`zexor blohahal`, *whoever ranks highest at the house*): a join on `-r` with no items, whose own term the
 * matcher compares by its join.
 */
export function pickedMember(term: Term): term is ListTerm {
  return term.kind === "list" && term.values["ending"] === ENDING.resume && (term.values["series"] === SERIES.rankMore || term.values["series"] === SERIES.orExactlyOne) && !term.members.length && term.parts.length === 1 && !term.sharedDetails?.length && !term.values["plural"];
}

/** An {@link unnamedMember} in a hook's bound: `zexar blohahal`, *someone at the house* (hooked-joins.md#hooked-joins). */
export function boundMember(term: Term): term is ListTerm {
  return unnamed(term) && !!term.bound;
}

function unnamed(term: Term): term is ListTerm {
  if (term.kind !== "list" || term.values["ending"] !== ENDING.resume || term.parts.length !== 1 || term.sharedDetails?.length) return false;
  // *Some of them* (`zarx`) is a group no rule reads yet, and *some others* (`zurx` after its items) has one other at least.
  return term.values["series"] === SERIES.and ? !term.members.length && !term.values["plural"] : term.values["series"] === SERIES.not && term.members.length > 0 && !(term.values["plural"] && term.bound);
}

/**
 * A collective verb (`-x`): the members act together (universals-domains.md#universals-domains-generics, collectives.md).
 * A `/v/` join word is a verb too, so a verb list whose join carries the `-x` (`vezuvel vowurol valx`, the list's
 * `values.plural`) is one shared act as well (collectives.md#verbs-v); a list verb (`vanx`) is a verb with its own `-x`.
 */
export function collective(claim: Claim): boolean {
  const verb = claim.verb;
  if (verb?.kind === "list") return verb.values["plural"] === "x";
  return verb?.kind === "thing" && isPlural(verb);
}

/**
 * A counted object with a plain verb and no per-member count (collectives.md#verbs-v): `zazozon zalazun zal dogozelx
 * gragel vayebel` leaves apiece or total open, so no member holds the claim on its own. The per-member count, `hrubal`
 * (÷1) hosting the member's `bl-` kind word after the object (number-roles.md#number-as-adverb-by-marker), says apiece.
 * A collective verb is one shared act and is read by {@link collective}.
 */
export function openCount(claim: Claim): boolean {
  const object = claim.roles.object && throughAntecedent(claim.roles.object);
  const counted = object?.kind === "thing" && object.details.some((d) => d.key === "lexReading:number" && d.words[0]?.pos === ROLE.adjective && d.values["marker"] === "+");
  if (!counted) return false;
  const perMember = claim.details.some((d) => d.key === "lexReading:number" && d.words[0]?.pos === ROLE.adverb && d.values["number"] === "-1" && d.hosted?.kind === "thing" && d.hosted.head.bl === true);
  return !perMember;
}

/** An extra-noun hook's landmark; a locative relation's (`hedam` *between*) is one place made of its two landmarks. */
const hookLandmark = (claim: Claim): Term | undefined => claim.details.find((d) => d.key === "hookJob:extraNoun" && d.kind === "place" && !!d.hosted && !!d.words[0])?.hosted;

/**
 * The plain *and* list of landmarks a claim's verb has (`vowurol el blohahal blezahol blal`, hooks.md#extra-noun), when
 * no role of the claim holds a list. The claim keeps it whole as well as at each landmark, so a frame that writes no
 * member rule (a denial, a hinge, a universal) drops nothing.
 */
export function verbPlaceList(claim: Claim): ListTerm | undefined {
  const landmark = claim.verb && hookLandmark(claim);
  const list = landmark && throughAntecedent(landmark);
  return list && memberList(list) && ![...Object.values(claim.roles), ...claim.predicate].some((t) => throughAntecedent(t).kind === "list") ? list : undefined;
}

const NO_SETS: ReadonlySet<Term> = new Set();

/**
 * The list a claim chooses as the one choice (`duwedal dogudal dal ven`, "lock the object as the sole pick",
 * list-verbs.md#list-verbs): its things are one pick together, so none of them is the only one.
 */
export function solePick({ verb, roles }: Claim): ListTerm | undefined {
  if (verb?.kind !== "thing" || verb.head.reading !== "listVerb" || verb.head.family.kind !== "joinMarker" || verb.head.family.series !== SERIES.orExactlyOne) return undefined;
  const object = roles.object && throughAntecedent(roles.object);
  return object && memberList(object) ? object : undefined;
}

/**
 * The target lists whose members a query term may match in this claim (see the matcher's `infer` switch): the one list
 * of the claim, or the lists a *respectively* link pairs, each with its pairing group. None under a collective verb,
 * none for a counted object left open ({@link openCount}), and none for what is chosen as one ({@link solePick}). A place claim's landmark is one of its terms here, as it is to
 * a denial (row 75, hooks.md#extra-noun): *at the house and the station* is at each, with a verb or without. Beside a
 * verb and a list in a role that no *respectively* pairs it with, the landmark list stays whole, and the role's list
 * keeps its members; a landmark list a `u` join denies counts beside the role's list, as a denied object does.
 *
 * `sets` are lists left out of the count, the closed `zual` sets a rule reads one member at a time (joins.md#everything-ua):
 * a list beside one is then the clause's one list. Only a caller that writes such a rule passes them, since a set and a
 * list no rule reads together stay whole.
 */
export function claimMemberLists(target: Claim, reading: Reading | undefined, sets: ReadonlySet<Term> = NO_SETS): Map<Term, object | undefined> {
  const out = new Map<Term, object | undefined>();
  if (collective(target) || openCount(target)) return out;
  // A pronoun that resumes a list stands for that list (reader rule 6: the reader points it at the list term).
  const landmark = target.verb ? hookLandmark(target) : target.details.find((d) => d.kind === "place" && !!d.hosted && !!d.words[0])?.hosted;
  const listsOf = (terms: (Term | undefined)[]): ListTerm[] => terms.filter((t): t is Term => t !== undefined).map(throughAntecedent).filter((t): t is ListTerm => t.kind === "list" && !sets.has(t));
  const pick = solePick(target);
  const inRoles = listsOf([...Object.values(target.roles), ...target.predicate]).filter((l) => l !== pick);
  const landmarks = listsOf([landmark]);
  const lists = [...inRoles, ...landmarks];
  for (const link of reading?.links ?? []) {
    if (link.kind !== "pairing" || !link.partners?.length) continue;
    const own = lists.find((l) => l.join !== undefined && link.words.includes(l.join));
    const group = [own, ...link.partners].filter((t): t is ListTerm => t !== undefined && lists.includes(t as ListTerm));
    const size = group[0]?.members.length ?? 0;
    if (group.length < 2 || !group.every((l) => memberList(l) && l.members.length === size)) continue;
    const id = {};
    for (const l of group) out.set(l, id);
  }
  const deniedPlace = landmarks.some((l) => l.frames?.some((f) => f.key === "joinSeries:not" || f.key === "joinSeries:anythingBut"));
  const alone = target.verb && inRoles.length && !deniedPlace ? inRoles : lists;
  if (out.size === 0 && alone.length === 1 && memberList(alone[0]!)) out.set(alone[0]!, undefined);
  return out;
}

/** A list member as it stands in the claim: its own details and the SHARED ones after the join (list-structure.md#a-word-for-the-whole-list). */
export function asMember(member: Term, list: ListTerm): Term {
  const shared = list.sharedDetails ?? [];
  if (!shared.length || !("details" in member)) return member;
  return { ...member, details: [...(member.details ?? []), ...shared] } as Term;
}

/**
 * Closed `zual` + kind, no leftovers (universals-domains.md#universals-domains-generics): the instance it stands for, the
 * first SHARED `/ɡ/` its kind and what follows its details, a second adjective (`zual godozel gelazem`) or an owner.
 * With `series` `u`, closed `zul` + kind (*no K*, the `joinSeries:not:kind` binder): the instance its denial covers.
 */
export function universalInstance(target: Term, series: Series = SERIES.everythingBut): Term | undefined {
  if (target.kind !== "list" || target.values["series"] !== series || target.values["ending"] !== ENDING.concrete) return undefined;
  if (target.members.length || target.frames?.length || target.bound || exceptions(target).length) return undefined;
  const shared = target.sharedDetails ?? [];
  const kind = shared.find((d) => d.values["role"] === "kind");
  if (kind?.words.length !== 1) return undefined;
  const word = kind.words[0]!;
  if (word.family.kind !== "content" || word.family.roots.length !== 1) return undefined;
  return { kind: "thing", head: word, root: word.family.roots[0]!, named: false, details: shared.filter((d) => d !== kind) };
}

/**
 * The hooks that say whom a closed set leaves out, after its join (`zual ul zazozon`, *everyone except Azozon*;
 * hooks.md#except-ul): what each hosts is a leftover, as an item before the join is. An open one (`um`) leaves room for
 * others too, so it is none of these.
 */
export function exceptions(target: Term): Detail[] {
  if (target.kind !== "list") return [];
  return (target.sharedDetails ?? []).filter((d) => phraseHookOf(d) === "except" && d.values["ending"] === ENDING.concrete && !!d.hosted && !d.details?.length && !d.frames?.length);
}

/**
 * The set a closed `zual` ranges over when it is not a plain kind ({@link universalInstance}): the solver row that
 * writes it, what its premise is made of, and its leftovers, the items left out. Row 8 is a kind with leftovers, 88 any
 * kind, 89 the event a role compound names, 92 a hook's relation to its landmark.
 */
export type UniversalSet = { leftovers: readonly Term[] } & (
  | { row: 8; kind: Term }
  | { row: 88 }
  | { row: 89; word: LexWord; root: string; part: ClaimRole; party: Term | undefined; label: Detail }
  | { row: 92; join: LexWord; relation: string; landmark: Term; anchor: string }
);
/** One row's set. */
export type UniversalSetOf<R extends UniversalSet["row"]> = Extract<UniversalSet, { row: R }>;

/** The set of a closed `zual` that is not a plain kind; undefined for any other term, or a set with no row. */
export function universalSet(target: Term): UniversalSet | undefined {
  return universalRange(target) ?? universalDomain(target) ?? universalBound(target);
}

/**
 * Closed `zual` with items before it, with an exception after it ({@link exceptions}) or with no kind
 * (joins.md#everything-ua, universals-domains.md#universals-domains-generics):
 * the instance its one-word kind stands for (row 8; row 88 has no kind, *everything*) and the leftovers (*every K but
 * X*, *everything but X*); undefined for a plain kind or any other list.
 */
function universalRange(target: Term): UniversalSetOf<8 | 88> | undefined {
  if (target.kind !== "list" || target.values["series"] !== SERIES.everythingBut || target.values["ending"] !== ENDING.concrete) return undefined;
  if (target.frames?.length || target.bound || target.parts.length > 1) return undefined;
  const hooks = exceptions(target);
  const shared = (target.sharedDetails ?? []).filter((d) => !hooks.includes(d));
  const leftovers = [...target.members, ...hooks.flatMap(({ hosted }) => (memberList(hosted!) ? hosted.members : [hosted!]))];
  if (!shared.length) return { row: 88, leftovers };
  const kind = leftovers.length ? universalInstance({ ...target, members: [], sharedDetails: shared }) : undefined;
  return kind?.kind === "thing" ? { row: 8, kind, leftovers } : undefined;
}

/**
 * Closed `zual` bounded by a role compound in the kind's place (universals-domains.md#kind-domains): the event's
 * one-root stem, the role its members take (the compound's part), the other party, and the leftovers. With pair reach
 * `e` the part is `d` and the party the `bl-` word after it, the event's doer (*everyone we know*, `zual gwedanam
 * blayan`); with reach `u` (universals-domains.md#not-every, *whoever* / *whatever*) the part is `z`, `d` or `b` and
 * there is no `bl-` word. Undefined for any other list, compound or reach.
 */
function universalDomain(target: Term): UniversalSetOf<89> | undefined {
  if (target.kind !== "list" || target.values["series"] !== SERIES.everythingBut || target.values["ending"] !== ENDING.concrete) return undefined;
  if (target.frames?.length || target.bound || target.parts.length > 1) return undefined;
  const shared = target.sharedDetails ?? [];
  const compound = shared[0];
  if (shared.length !== 1 || !compound || compound.values["role"] !== "kind") return undefined;
  const event = roleEvent(compound);
  return event && { row: 89, ...event, label: compound, leftovers: target.members };
}

/**
 * The event a role compound on `/ɡ/` puts someone in, and their part in it: *someone who walks* (`gwuzowurol`, reach `u`,
 * part `z`, `d` or `b`), or *known to Azozon* (`gwedanam blazozon`, reach `e`, part `d`, the `bl-` word the event's doer).
 * Undefined for any other compound or reach.
 */
export function roleEvent(compound: Detail): Pick<UniversalSetOf<89>, "word" | "root" | "part" | "party"> | undefined {
  if (compound.values["built"] !== "role") return undefined;
  if (compound.words.length !== 1 || compound.details?.length || compound.frames?.length) return undefined;
  const word = compound.words[0]!;
  const family = word.family;
  if (family.kind !== "x" || family.xFamily !== "role" || family.leftRoots.length || family.rightRoots?.length !== 1 || family.stanceVowel) return undefined;
  const { reach, part, root, ending } = compound.values;
  if (!root || root !== family.rightRoots[0] || (ending !== ENDING.concrete && ending !== ENDING.abstract)) return undefined;
  const party = compound.hosted;
  if (reach === VOWEL.front && part === ROLE.object && party) return { word, root, part, party };
  if (reach === VOWEL.close && isClaimRole(part) && !party) return { word, root, part, party: undefined };
  return undefined;
}

/**
 * Closed `zual` with a hook (hooked-joins.md#hooked-joins): the members in the hook's relation to its landmark, a `bl-`
 * word or, with a point-back hook, the landmark the resolve stage binds (hooked-joins.md#hooked-joins-point-back). The
 * relation is the hook as a free hook writes it on `-l`: a point-back hook is its relation's vowels on `-r`
 * (in-clause-hooks.md#hook-resume), so `zerxual` is everyone *at* that landmark. No leftovers: items before a hooked
 * join, a SHARED kind after its landmark and a split list have no row yet. Undefined for any other list.
 */
function universalBound(target: Term): UniversalSetOf<92> | undefined {
  if (target.kind !== "list" || target.values["series"] !== SERIES.everythingBut || target.values["ending"] !== ENDING.concrete) return undefined;
  const bound = target.bound;
  const join = bound?.words[0];
  const hook = bound?.values["hook"];
  if (!bound?.hosted || !join || !hook || target.frames?.length || target.parts.length > 1 || target.members.length || target.sharedDetails?.length) return undefined;
  const relation = bound.hosted.kind === "pronoun" ? columnHookText(hookParts(membersOfText(HOOK_MEMBER_SETS, hook)).column) : hook;
  return { row: 92, join, relation, landmark: bound.hosted, anchor: bound.anchor, leftovers: [] };
}

/** The existence verb `vuzuvem` (predication.md#existence): `uzuve` on `v` with `-m`. */
export function isExistenceVerb(term: Term | undefined): boolean {
  if (term?.kind !== "thing") return false;
  const w = term.head;
  return w.pos === ROLE.verb && w.ending === ENDING.abstract && w.family.kind === "content" && w.family.roots.join("") === "uzuve";
}

/**
 * A claim's first place detail with a landmark (`el bual ganal`, *at every book*): the one a command's step takes as
 * its place.
 */
export const firstPlace = (claim: Claim): Detail | undefined => claim.details.find((d) => d.kind === "place" && !!d.hosted && !!d.words[0]);
