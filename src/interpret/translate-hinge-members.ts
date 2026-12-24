/** The members a universal hinge runs over (row 22, src/interpret/translate-conditions.ts `hinge`): the slots, the claims and the conditional of each, and for two sets which pairs are built and what they fit. */
import { invariant } from "../assert.js";
import type { LexWord } from "../parse/types.js";
import { CLAIM_ROLES } from "./claim-roles.js";
import { type TermSite, match } from "./match.js";
import { splitAtom } from "./solve-clingo.js";
import { pool as poolClaim } from "./translate-conditions.js";
import { replaceTerm } from "./translate-helpers.js";
import { excepted } from "./translate-links.js";
import type { EveryHinge, EveryTemplate, HingeSet, Subst, TermSource } from "./translate-types.js";
import type { Translator } from "./translate.js";
import type { Claim, ReadingId, Term } from "./types.js";

/** An individual of the log: its text and its term. */
type Member = readonly [text: string, term: Term];

/** One member of each set a hinge runs over. */
type Members = ReadonlyMap<HingeSet, Member>;

/** A pair a hinge over two sets is built for. */
export type HingePair = { hinge: EveryHinge; members: Members };

/** A hinge's two sides, the condition and the outcome, each a slot of its own. */
const SIDES = ["cond", "out"] as const;
type Side = (typeof SIDES)[number];

/** Where a query and a target sit, by their readings. */
export function sites(tr: Translator, query: ReadingId, target: ReadingId): { querySite: TermSite; targetSite: TermSite } {
  return { querySite: tr.site(query), targetSite: tr.site(target) };
}

/** The individuals the log puts in a set: in its kind, or in some kind when it has none, but the ones left out of it. */
export function setMembers(tr: Translator, reading: ReadingId, set: { list: Term; kind?: string | undefined; leftovers?: readonly string[] | undefined }): Member[] {
  const except = new Set([...excepted(tr, reading, set.list), ...(set.leftovers ?? [])]);
  const kinded = set.kind ? undefined : new Set([...tr.terms.keys()].filter((k) => k.startsWith("isa(")).map((k) => splitAtom(k).args[0]!));
  return [...tr.individuals].filter(([text]) => !except.has(text) && (kinded ? kinded.has(text) : tr.terms.has(`isa(${text},${set.kind})`)));
}

/**
 * R4b-16, R4e decision 2 (c): a universal hinge's member slots and member conditional, per member the log states of
 * its kind (`isa(M, K)` in the pool); a member known only through `widen` gets none. A hinge over two sets has them per
 * pair a claim of the log names: every pair of individuals would be a square of the log, and a pair that no claim names
 * has a slot that nothing could meet. A member's own claims are pooled too, and may state another member or name
 * another pair, so the hinges are gone over until none has a new one. The hinge's template gets its own conditional, so
 * that a question over the whole kind is matched as a plain hinge is (`conditionalPairs`).
 */
export function everyHingeMembers(tr: Translator): void {
  for (const e of tr.everyHinges) tr.conditionals.set(e.template, { ...e.conditional, id: e.ctx.id, every: hingeTemplate(tr, e) });
  const built = new Set<string>();
  const names = namesOf(tr);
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
      const found = e.sets.length > 1 ? fresh.flatMap(([text, claim]) => namedPairs(tr, e, all, text, claim, names)) : all[0]!.map((m) => new Map([[e.sets[0]!, m]]));
      for (const each of found) {
        const id = slotArgs(e, each);
        if (built.has(id)) continue;
        built.add(id);
        buildMember(tr, e, id, each);
      }
    }
  }
}

/** The arguments of a member's slots: `Id,M`, or `Id,M,N`. */
const slotArgs = (e: EveryHinge, members: Members): string => [e.ctx.id, ...e.sets.map((set) => members.get(set)![0])].join(",");

/** One member's slots, its two claims in the pool, and its conditional. */
function buildMember(tr: Translator, e: EveryHinge, id: string, members: Members): void {
  const cond = withMembers(e, "cond", members);
  const out = withMembers(e, "out", members);
  const written = (side: Side): Subst => new Map([...e.ctx.subst, ...wordsOf(e, side).map(([word, set]): [Term, { text: string; term: Term }] => [word, { text: members.get(set)![0], term: members.get(set)![1] }])]);
  tr.slots.set(`c(${id})`, { reading: e.condSite.id, claim: cond });
  tr.slots.set(`o(${id})`, { reading: e.reading.id, claim: out });
  poolClaim(tr, e.condSite, tr.claim(cond, { ...e.ctx, reading: e.condSite, asserted: false, subst: written("cond"), out: [] }), cond, 1);
  poolClaim(tr, e.reading, tr.claim(out, { ...e.ctx, asserted: false, subst: written("out"), out: [] }), out, 1);
  const variables = new Map<string, string>([...members].map(([set, [text]]) => [set.variable, text]));
  tr.conditionals.set(e.member.replace(/\b[XY]\b/g, (v) => variables.get(v) ?? v), { ...e.conditional, id });
  if (e.sets.length > 1) tr.pairs.set(id, { hinge: e, members });
}

/** The words of one side of a hinge that name a member, each with its set: the condition's bound words, the outcome's lists. */
const wordsOf = (e: EveryHinge, side: Side): readonly [Term, HingeSet][] => (side === "cond" ? [...e.bound] : e.sets.map((set) => [set.list, set]));

/** One side of a hinge with its members in place of the words that name them. */
function withMembers(e: EveryHinge, side: Side, members: Members): Claim {
  return wordsOf(e, side).reduce((claim, [word, set]) => replaceTerm(claim, word, members.get(set)![1]), side === "cond" ? e.cond : e.out);
}

/**
 * A hinge's template, its members written as one stand-in for each set, by the role that holds the set in the outcome:
 * so two templates meet only where the same set's member is in the same place of both conditions.
 */
function hingeTemplate(tr: Translator, e: EveryHinge): EveryTemplate {
  const roleOf = (set: HingeSet): string => CLAIM_ROLES.find((r) => e.out.roles[r] === set.list) ?? "elsewhere";
  const stands: Members = new Map(e.sets.map((set) => [set, ["", { kind: "literal", word: joinWord(set.list), payload: `\u0000${roleOf(set)}` }]]));
  const sets = e.sets.map((set) => ({ role: roleOf(set), kind: set.kind, except: [...new Set(excepted(tr, e.reading.id, set.list))].sort() }));
  return {
    sets: sets.sort((a, b) => (a.role < b.role ? -1 : 1)),
    cond: { reading: e.condSite.id, claim: withMembers(e, "cond", stands) },
    out: { reading: e.reading.id, claim: withMembers(e, "out", stands) },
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
function namedPairs(tr: Translator, e: EveryHinge, all: readonly Member[][], text: string, claim: TermSource, names: (text: string) => ReadonlySet<string>): Members[] {
  const named = names(text);
  return SIDES.flatMap((side) => {
    const words = wordsOf(e, side);
    const of = e.sets.map((set, i) => {
      const open = tr.denied.has(text) && saysNothingOf(e, side, set, claim.claim);
      return open || !words.some(([, s]) => s === set) ? all[i]! : all[i]!.filter(([m]) => named.has(m));
    });
    return meeting(tr, e, side, claim, of).map(([members]) => members);
  });
}

/**
 * The `fits` facts of the built pairs' slots, each claim of the pool against the pairs it may be about: the ones whose
 * members it names, or any, for a set it names no member of or says nothing of.
 */
export function pairFits(tr: Translator): string[] {
  const names = namesOf(tr);
  const out: string[] = [];
  for (const e of tr.everyHinges) {
    if (e.sets.length < 2) continue;
    const pairs = [...tr.pairs.values()].filter((p) => p.hinge === e);
    const all = e.sets.map((set) => [...new Map(pairs.map((p) => [p.members.get(set)![0], p.members.get(set)!])).values()]);
    for (const [text, claim] of pairs.length ? tr.terms : []) {
      const named = names(text);
      for (const side of SIDES) {
        const of = e.sets.map((set, i) => {
          const about = all[i]!.filter(([m]) => named.has(m));
          return about.length && !saysNothingOf(e, side, set, claim.claim) ? about : all[i]!;
        });
        for (const [members, says, said] of meeting(tr, e, side, claim, of)) {
          const id = slotArgs(e, members);
          if (!tr.pairs.has(id)) continue;
          const slot = `${side === "cond" ? "c" : "o"}(${id})`;
          if (says) out.push(`fits(${slot},${text}).`);
          if (said) out.push(`fits(${text},${slot}).`);
        }
      }
    }
  }
  return out;
}

/** Whether a claim says nothing in the role that names a set's member on one side of a hinge. */
function saysNothingOf(e: EveryHinge, side: Side, set: HingeSet, claim: Claim): boolean {
  const own = side === "cond" ? e.cond : e.out;
  return wordsOf(e, side).some(([word, s]) => s === set && CLAIM_ROLES.some((r) => own.roles[r] === word && !claim.roles[r]));
}

/**
 * The pairs of the given members with which one side of a hinge meets a claim: whether the claim says at least the side
 * (`fits(slot, P)`), and the side at least the claim (`fits(P, slot)`). A claim that is not even about the side with the
 * members' words left out is compared once; so is each member with a side that does not name the other.
 */
function meeting(tr: Translator, e: EveryHinge, side: Side, { reading, claim }: TermSource, [firsts, seconds]: readonly (readonly Member[])[]): [Members, boolean, boolean][] {
  const [first, second] = e.sets as readonly [HingeSet, HingeSet];
  if (!firsts?.length || !seconds?.length) return [];
  const words = wordsOf(e, side);
  const own = side === "cond" ? e.cond : e.out;
  const site = side === "cond" ? e.condSite.id : e.reading.id;
  const says = (query: Claim): boolean => !!match(query, claim, sites(tr, site, reading));
  const said = (query: Claim, target: Claim): boolean => !!match(query, target, sites(tr, reading, site));
  const less = (c: Claim): Claim => lessWords(c, own, words.map(([word]) => word));
  const any = withMembers(e, side, new Map([[first, firsts[0]!], [second, seconds[0]!]]));
  const [maySay, maySaid] = [says(less(own)), said(less(claim), any)];
  if (!maySay && !maySaid) return [];
  const known = new Map<string, [boolean, boolean]>();
  return firsts.flatMap((x) =>
    seconds.flatMap((y): [Members, boolean, boolean][] => {
      const members: Members = new Map([[first, x], [second, y]]);
      const key = JSON.stringify(e.sets.filter((set) => words.some(([, s]) => s === set)).map((set) => members.get(set)![0]));
      const both = known.get(key) ?? ((c: Claim): [boolean, boolean] => [maySay && says(c), maySaid && said(claim, c)])(withMembers(e, side, members));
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
