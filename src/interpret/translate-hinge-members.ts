/** The members a universal hinge runs over (row 22, src/interpret/translate-conditions.ts `hinge`): the slots, the claims and the conditional of each, and for two sets which pairs are built and what they fit. */
import { invariant } from "../assert.js";
import type { LexWord } from "../parse/types.js";
import { CLAIM_ROLES } from "./claim-roles.js";
import { type TermSite, match } from "./match.js";
import { splitAtom } from "./atom-text.js";
import { conditionWith, itemSlot } from "./translate-condition-items.js";
import { elseTerm, isNamed } from "./translate-closed.js";
import { pool as poolClaim } from "./translate-conditions.js";
import { claimTerms, replaceTerm } from "./translate-helpers.js";
import { excepted, leftOutOf } from "./translate-links.js";
import type { EveryHinge, EveryTemplate, HingeSet, Subst, TermSource } from "./translate-types.js";
import type { Translator } from "./translate.js";
import type { Claim, Reading, ReadingId, Term } from "./types.js";

/** An individual of the log: its text and its term. */
type Member = readonly [text: string, term: Term];

/** One member of each set a hinge runs over. */
type Members = ReadonlyMap<HingeSet, Member>;

/** A pair a hinge over two sets is built for. */
export type HingePair = { hinge: EveryHinge; members: Members };

/** A side of a hinge that a claim may meet, with the slot of the member `id`: its claim, and the words that name a member, each with its set. */
type Side = { slot: (id: string) => string; site: Reading; claim: Claim; words: readonly (readonly [Term, HingeSet])[] };

/** The condition's slot of one member, `c(Id, M)`. */
export const condSlot = (id: string): string => `c(${id})`;

/**
 * A hinge's sides: the condition, or each item of its *and* list (row 98), and the outcome. A condition with items is
 * itself met only by the term its items give.
 */
function sidesOf(e: EveryHinge): Side[] {
  const condition = (claim: Claim, slot: (id: string) => string): Side => {
    const own = claimTerms(claim, false);
    return { slot, site: e.condSite, claim, words: [...e.bound].filter(([word]) => own.includes(word)) };
  };
  const conditions = e.items ? e.items.claims.map((claim, k) => condition(claim, (id) => itemSlot(condSlot(id), k))) : [condition(e.cond, condSlot)];
  return [...conditions, { slot: (id) => `o(${id})`, site: e.reading, claim: e.out, words: e.sets.map((set) => [set.list, set]) }];
}

/** The slots of the built pairs' sides, which only the claims that name the pair meet ({@link pairFits}), and their conditions'. */
export function pairSlots(tr: Translator): Set<string> {
  return new Set([...tr.pairs].flatMap(([id, { hinge }]) => [condSlot(id), ...sidesOf(hinge).map((side) => side.slot(id))]));
}

/** Where a query and a target sit, by their readings. */
export type Sites = (query: ReadingId, target: ReadingId) => { querySite: TermSite; targetSite: TermSite };

/** {@link Sites}, each site built anew. */
export function sites(tr: Translator, query: ReadingId, target: ReadingId): ReturnType<Sites> {
  return { querySite: tr.site(query), targetSite: tr.site(target) };
}

/**
 * {@link sites} with each reading's site kept, for a pass that compares every claim with every other. The table is for
 * one pass that only matches: a site is built from what the translator has written so far, so it goes stale once a claim is added.
 */
export function siteTable(tr: Translator): Sites {
  const known = new Map<ReadingId, TermSite>();
  const siteOf = (id: ReadingId): TermSite => {
    const site = known.get(id) ?? tr.site(id);
    known.set(id, site);
    return site;
  };
  return (query, target) => ({ querySite: siteOf(query), targetSite: siteOf(target) });
}

/** The individuals the log puts in a set: in its kind, or all of them when it has none, but the ones left out of it. */
export function setMembers(tr: Translator, reading: ReadingId, set: { list: Term; kind?: string | undefined; leftovers?: readonly string[] | undefined }): Member[] {
  const except = new Set(leftOutOf(tr, reading, set.list, set.leftovers));
  return [...tr.individuals].filter(([text]) => !except.has(text) && (!set.kind || tr.terms.has(`isa(${text},${set.kind})`)));
}

/** The kinds of the lexicon whose words say how someone is or what they do, and no kind of thing they are. */
const OF_ANYONE: ReadonlySet<string> = new Set(["counting", "doing", "mind"]);

/**
 * Whom a definition reaches beside the members of its fence's kind: whoever the log names, and whoever it does not
 * (ELSE), but one it puts in a kind of another sort (*Ahelan is a cat*) or leaves out.
 */
function definedMembers(tr: Translator, e: EveryHinge): Member[] {
  const [set] = e.sets;
  invariant(set?.kind, "a definition's fence has a kind");
  const published = tr.options.lexicon?.published;
  const except = new Set(leftOutOf(tr, e.reading.id, set.list));
  for (const text of tr.terms.keys()) {
    const [, one, kind] = /^isa\(([^()]+|\w+\(.*\)),(\w+)\)$/.exec(text) ?? [];
    const sort = kind && published?.get(kind)?.kind;
    if (one && (kind === set.kind || (sort && sort !== e.defines && !OF_ANYONE.has(sort)))) except.add(one);
  }
  return [...[...tr.individuals].filter(([text]) => isNamed(tr, text)), ...elseTerm(tr)].filter(([text]) => !except.has(text));
}

/**
 * R4b-16, R4e decision 2 (c): a universal hinge's member slots and member conditional, per member the log states of
 * its kind (`isa(M, K)` in the pool); a member known only through `widen` gets none. A hinge over two sets has them per
 * pair a claim of the log names: every pair of individuals would be a square of the log, and a pair that no claim names
 * has a slot that nothing could meet. A member's own claims are pooled too, and may state another member or name
 * another pair, so the hinges are gone over until none has a new one. The hinge's template gets its own conditional, so
 * that a question over the whole kind is matched as a plain hinge is (`conditionalPairs`). A definition has them for
 * whoever the log names too ({@link definedMembers}), each listed as `member(c(Id), M, N)` for its rules.
 */
export function everyHingeMembers(tr: Translator): void {
  for (const e of tr.everyHinges) tr.conditionals.set(e.template, { ...e.conditional, id: e.ctx.id, every: hingeTemplate(tr, e) });
  const built = new Set<string>();
  const names = namesOf(tr);
  const sides = new Map(tr.everyHinges.map((e) => [e, sidesOf(e)]));
  /** How far each hinge has read the pool, and the members its sets had then: a new member reads the pool again. */
  const read = new Map<EveryHinge, { members: string; terms: number }>();
  for (let size = -1; size < built.size; ) {
    size = built.size;
    for (const e of tr.everyHinges) {
      const all = e.sets.map((set) => setMembers(tr, e.reading.id, set));
      const members = all.map((of) => of.length).join();
      const before = read.get(e);
      read.set(e, { members, terms: tr.terms.size });
      const fresh = [...tr.terms].slice(before?.members === members ? before.terms : 0);
      const found = e.sets.length > 1 ? fresh.flatMap(([text, claim]) => namedPairs(tr, e, sides.get(e)!, all, text, claim, names)) : all[0]!.map((m) => new Map([[e.sets[0]!, m]]));
      for (const each of found) {
        const id = slotArgs(e, each);
        if (built.has(id)) continue;
        built.add(id);
        buildMember(tr, e, id, each);
      }
      if (!e.defines) continue;
      definedMembers(tr, e).forEach((m, i) => {
        const each = new Map([[e.sets[0]!, m]]);
        const id = slotArgs(e, each);
        if (built.has(id)) return;
        built.add(id);
        buildMember(tr, e, id, each);
        tr.facts.add(`member(${condSlot(e.ctx.id)},${m[0]},${i + 1}).`);
      });
    }
  }
}

/** The arguments of a member's slots: `Id,M`, or `Id,M,N`. */
const slotArgs = (e: EveryHinge, members: Members): string => [e.ctx.id, ...e.sets.map((set) => members.get(set)![0])].join(",");

/** One member's slots, its two claims in the pool, and its conditional. */
function buildMember(tr: Translator, e: EveryHinge, id: string, members: Members): void {
  const variables = new Map<string, string>([...members].map(([set, [text]]) => [set.variable, text]));
  const filled = (text: string): string => text.replace(/\b[XY]\b/g, (v) => variables.get(v) ?? v);
  for (const side of sidesOf(e)) {
    const claim = withMembers(side, members);
    const subst: Subst = new Map([...e.ctx.subst, ...side.words.map(([word, set]): [Term, { text: string; term: Term }] => [word, { text: members.get(set)![0], term: members.get(set)![1] }])]);
    const text = tr.claim(claim, { ...e.ctx, reading: side.site, asserted: false, subst, out: [] });
    tr.slots.set(side.slot(id), { reading: side.site.id, claim, text });
    poolClaim(tr, side.site, text, claim, 1);
  }
  if (e.items) {
    const claim = conditionOf(e, members);
    const subst: Subst = new Map([...e.ctx.subst, ...[...e.listTerms].map(([list, { text }]): [Term, { text: string }] => [list, { text: filled(text) }])]);
    const text = tr.claim(e.cond, { ...e.ctx, reading: e.condSite, asserted: false, subst, out: [] });
    tr.slots.set(condSlot(id), { reading: e.condSite.id, claim, text });
    poolClaim(tr, e.condSite, text, claim, 1);
    if (e.sets.length > 1) tr.groups.set(condSlot(id), text);
  }
  tr.conditionals.set(filled(e.member), { ...e.conditional, id });
  if (e.sets.length > 1) tr.pairs.set(id, { hinge: e, members });
}

/** One side of a hinge with its members in place of the words that name them. */
function withMembers(side: Side, members: Members): Claim {
  return side.words.reduce((claim, [word, set]) => replaceTerm(claim, word, members.get(set)![1]), side.claim);
}

/** A hinge's whole condition with its members in place of the words that name them, a list's items among them. */
const conditionOf = (e: EveryHinge, members: Members): Claim => conditionWith(e.cond, e.items, (word) => members.get(e.bound.get(word)!)?.[1]);

/**
 * A hinge's template, its members written as one stand-in for each set, by the role that holds the set in the outcome:
 * so two templates meet only where the same set's member is in the same place of both conditions.
 */
function hingeTemplate(tr: Translator, e: EveryHinge): EveryTemplate {
  const roleOf = (set: HingeSet): string => CLAIM_ROLES.find((r) => e.out.roles[r] === set.list) ?? "elsewhere";
  const stands: Members = new Map(e.sets.map((set) => [set, ["", { kind: "literal", word: joinWord(set.list), payload: `\u0000${roleOf(set)}` }]]));
  const sets = e.sets.map((set) => ({ role: roleOf(set), kind: set.kind, except: [...new Set(excepted(tr, e.reading.id, set.list))].sort() }));
  const sides = sidesOf(e).map((side): TermSource => ({ reading: side.site.id, claim: withMembers(side, stands) }));
  return {
    sets: sets.sort((a, b) => (a.role < b.role ? -1 : 1)),
    cond: { reading: e.condSite.id, claim: conditionOf(e, stands) },
    items: e.items ? sides.slice(0, -1) : [],
    out: sides.at(-1)!,
  };
}

/** The join word of a set's list. */
function joinWord(list: Term): LexWord {
  const word = list.kind === "list" ? list.parts[0]?.join : undefined;
  invariant(word, "a set a hinge runs over is a list with its join word");
  return word;
}

// ── Pairs ───────────────────────────────────────────────────────────────────

/** Every term inside each claim's text, the individuals it names among them, kept by the text. */
function namesOf(tr: Translator): (text: string) => ReadonlySet<string> {
  const known = new Map<string, ReadonlySet<string>>();
  const collect = (term: string, out: Set<string>): Set<string> => {
    out.add(term);
    if (!term.startsWith('"')) for (const arg of splitAtom(term).args) collect(arg, out);
    return out;
  };
  return (text) => {
    const names = known.get(text) ?? new Set([...collect(text, new Set())].filter((t) => tr.individuals.has(t)));
    known.set(text, names);
    return names;
  };
}

/**
 * The pairs of a hinge over two sets that one claim names: it fits the condition or the outcome with that pair in it,
 * either way round. A set that the claim says nothing of takes each of its members: one the condition does not name (*A
 * holds each O if A is awake*), and one whose role a denied claim leaves unsaid (*Azozon holds nothing*).
 */
function namedPairs(tr: Translator, e: EveryHinge, sides: readonly Side[], all: readonly Member[][], text: string, claim: TermSource, names: (text: string) => ReadonlySet<string>): Members[] {
  const named = names(text);
  // No table: `everyHingeMembers` adds claims between these calls.
  const at: Sites = (query, target) => sites(tr, query, target);
  return sides.flatMap((side) => {
    const of = e.sets.map((set, i) => {
      const open = tr.denied.has(text) && saysNothingOf(side, set, claim.claim);
      return open || !side.words.some(([, s]) => s === set) ? all[i]! : all[i]!.filter(([m]) => named.has(m));
    });
    return meeting(at, e, side, claim, of).map(([members]) => members);
  });
}

/**
 * The `fits` facts of the built pairs' slots, each claim of the pool against the pairs it may be about: the ones whose
 * members it names, or any, for a set it names no member of or says nothing of.
 */
export function pairFits(tr: Translator, at: Sites): string[] {
  const names = namesOf(tr);
  const out: string[] = [];
  for (const e of tr.everyHinges) {
    if (e.sets.length < 2) continue;
    const sides = sidesOf(e);
    const pairs = [...tr.pairs.values()].filter((p) => p.hinge === e);
    const all = e.sets.map((set) => [...new Map(pairs.map((p) => [p.members.get(set)![0], p.members.get(set)!])).values()]);
    for (const [text, claim] of pairs.length ? tr.terms : []) {
      const named = names(text);
      for (const side of sides) {
        const of = e.sets.map((set, i) => {
          const about = all[i]!.filter(([m]) => named.has(m));
          return about.length && !saysNothingOf(side, set, claim.claim) ? about : all[i]!;
        });
        for (const [members, says, said] of meeting(at, e, side, claim, of)) {
          const id = slotArgs(e, members);
          if (!tr.pairs.has(id)) continue;
          const slot = side.slot(id);
          if (says) out.push(`fits(${slot},${text}).`);
          if (said) out.push(`fits(${text},${slot}).`);
        }
      }
    }
  }
  return out;
}

/** Whether a claim says nothing in the role that names a set's member on one side of a hinge. */
function saysNothingOf({ claim: own, words }: Side, set: HingeSet, claim: Claim): boolean {
  return words.some(([word, s]) => s === set && CLAIM_ROLES.some((r) => own.roles[r] === word && !claim.roles[r]));
}

/**
 * The pairs of the given members with which one side of a hinge meets a claim: whether the claim says at least the side
 * (`fits(slot, P)`), and the side at least the claim (`fits(P, slot)`). A claim that is not even about the side with the
 * members' words left out is compared once; so is each member with a side that does not name the other.
 */
function meeting(at: Sites, e: EveryHinge, side: Side, { reading, claim }: TermSource, [firsts, seconds]: readonly (readonly Member[])[]): [Members, boolean, boolean][] {
  const [first, second] = e.sets as readonly [HingeSet, HingeSet];
  if (!firsts?.length || !seconds?.length) return [];
  const { words, claim: own } = side;
  const site = side.site.id;
  const says = (query: Claim): boolean => !!match(query, claim, { ...at(site, reading), groups: true });
  const said = (query: Claim, target: Claim): boolean => !!match(query, target, at(reading, site));
  const less = (c: Claim): Claim => lessWords(c, own, words.map(([word]) => word));
  const any = withMembers(side, new Map([[first, firsts[0]!], [second, seconds[0]!]]));
  const [maySay, maySaid] = [says(less(own)), said(less(claim), any)];
  if (!maySay && !maySaid) return [];
  const known = new Map<string, [boolean, boolean]>();
  return firsts.flatMap((x) =>
    seconds.flatMap((y): [Members, boolean, boolean][] => {
      const members: Members = new Map([[first, x], [second, y]]);
      const key = JSON.stringify(e.sets.filter((set) => words.some(([, s]) => s === set)).map((set) => members.get(set)![0]));
      const both = known.get(key) ?? ((c: Claim): [boolean, boolean] => [maySay && says(c), maySaid && said(claim, c)])(withMembers(side, members));
      known.set(key, both);
      return both[0] || both[1] ? [[members, ...both]] : [];
    }),
  );
}

/**
 * A claim without what it says where `words` stand in `own`: those roles, the predicate when one stands there, and a
 * genitive, which the matcher reads on the `/z/` noun. As a query it fits wherever the whole claim does.
 */
function lessWords(claim: Claim, own: Claim, words: readonly Term[]): Claim {
  const roles = { ...claim.roles };
  for (const r of CLAIM_ROLES) if (own.roles[r] && words.includes(own.roles[r])) delete roles[r];
  return {
    ...claim,
    verb: own.verb && words.includes(own.verb) ? undefined : claim.verb,
    roles,
    predicate: own.predicate.some((p) => words.includes(p)) ? [] : claim.predicate,
    details: claim.details.filter((d) => d.key !== "hookJob:genitive"),
  };
}
