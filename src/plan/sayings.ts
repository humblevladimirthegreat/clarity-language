/**
 * What a fact of a trial copy says (docs/meta/plan-planner.md#facts), its things left out: read off a claim, and put
 * back into one about other things. Reads readings only (interpreter.md#reader-rules). Browser-safe: no Node APIs.
 */
import { span } from "../agent/permissions/act.js";
import { invariant } from "../assert.js";
import { HOSTED, type LeafFront } from "../forms/leaf-front.js";
import { valueKey, type Value } from "../generic-ui/values.js";
import { termAt, type Site } from "../generic-ui/sites.js";
import { ROLE, SERIES } from "../grammar/jobs.generated.js";
import { CLAIM_ROLES } from "../interpret/claim-roles.js";
import { firstPlace } from "../interpret/host.js";
import { readText } from "../interpret/read.js";
import { positive } from "../interpret/solve-questions.js";
import { isExistenceVerb } from "../interpret/translate-helpers.js";
import type { Claim, Detail, Frame, Reading, Term } from "../interpret/types.js";
import { spellGloss } from "../knowledge/spell.js";
import type { ClassifyTables } from "../parse/classify.js";
import { project } from "../realize/meaning.js";
import { realize } from "../realize/realize.js";
import { leaf, nameLeaf, type Ending } from "../realize/words.js";

/** What is said, its things left out. `key` is the same for two claims that say the same of other things; `sites`: where the things sit; `claim`: one that says it, not denied. */
export type Saying = { key: string; sites: readonly Site[]; claim: Claim; frames: readonly Frame[] };

/** A saying about terms, things or tags, in the order of its sites; `so`: said, not denied. */
export type Said<T> = { says: Saying; of: readonly T[]; so: boolean };

const SITES: readonly Site[] = [...CLAIM_ROLES, "place"];

const sayingOf = (what: readonly unknown[], claim: Claim, frames: readonly Frame[]): Said<Term> => {
  const sites = SITES.filter((site) => termAt(claim, site));
  return { says: { key: JSON.stringify([sites, ...what, frames.map((f) => [f.key, f.values])]), sites, claim, frames }, of: sites.map((site) => termAt(claim, site)!), so: true };
};

/** A plain word by its root and what its form adds; undefined when it is described or is no word of its own. An adjective is its own first detail. */
function wordKey(term: Term): unknown[] | undefined {
  if (term.kind !== "thing" || term.join || term.recast || term.details.some((d) => d.words[0] !== term.head)) return undefined;
  const able = term.frames ?? [];
  return able.every((f) => f.family === "ability") ? [term.root, term.values, able.map((f) => f.values["stanceVowel"])] : undefined;
}

/** An act by its verb's root and form (*gives*, *can give*), for two verbs to be compared by; undefined when the verb is described or is no word of its own. */
export function verbKey(verb: Term): string | undefined {
  const word = wordKey(verb);
  return word && JSON.stringify(word);
}

/** The key of a kind: what an adjective of this root says of a thing, as the noun of that root says it of what it names. */
const qualityKey = (word: unknown[]): string => JSON.stringify([[ROLE.subject], "is", ...word, []]);

/** The kind a noun names a thing by (*a door*), as the {@link Saying.key} of *is a door*; undefined for any other term. */
export function kindOf(term: Term): string | undefined {
  const word = term.kind === "thing" && !term.named && !term.details.length ? wordKey(term) : undefined;
  return word && qualityKey(word);
}

/**
 * Everything a claim says, each a saying of its own: a quality, a place, or a verb of its roles. `frames` are the ones
 * that are part of what it says (*already*). Undefined when some part of it can't be told apart like that.
 */
export function saidIn(whole: Claim, frames: readonly Frame[]): Said<Term>[] | undefined {
  if (whole.clauses) return undefined;
  const { claim, negated } = positive(whole);
  const { verb, predicate, roles } = claim;
  const isPlace = (d: Detail): boolean => d.kind === "place" && !!d.hosted && !!d.words[0] && !d.details?.length && !d.frames?.length && !d.content?.length;
  if (!claim.details.every(isPlace)) return undefined;
  const existing = isExistenceVerb(verb) && claim.details.length > 0;
  const parts: (Said<Term> | undefined)[] = [];
  if (verb && !existing) {
    const word = wordKey(verb);
    if (!word || predicate.length || claim.details.length) return undefined;
    parts.push(sayingOf(["does", ...word], claim, frames));
  } else {
    if (Object.keys(roles).some((role) => role !== ROLE.subject)) return undefined;
    const qualities = predicate.flatMap((q) => (q.kind === "list" && q.values["series"] === SERIES.and && q.parts.length === 1 && !q.frames?.length ? q.members : [q]));
    for (const quality of qualities) {
      const word = wordKey(quality);
      parts.push(word && sayingOf(["is", ...word], { roles, predicate: [quality], details: [] }, frames));
    }
    // Two places side by side say which one the hook follows (`onLeft`), and nothing more about either.
    for (const place of claim.details) parts.push(sayingOf(["at", place.key, { ...place.values, onLeft: undefined }], { roles, predicate: [], details: [place] }, frames));
  }
  const said = parts.filter((p) => p !== undefined);
  // *Not A and B* denies neither one.
  if (!said.length || said.length !== parts.length || (negated && said.length > 1)) return undefined;
  return said.map((s) => ({ ...s, so: !negated }));
}

/** The words a saying is put into a claim with, for one set of tables. */
export type Wording = {
  /** *X exists.* */
  exists: Saying;
  /** The saying about these things, or its denial, as a claim; a place as *exists in*. */
  claim: (says: Saying, of: readonly Value[], so: boolean) => Claim;
  /** *X is a door*, for the noun *door*; undefined for a term that names no kind ({@link kindOf}). */
  kind: (noun: Term) => Saying | undefined;
  /** A claim about things in place of its terms: `at` gives the one for a term, or undefined to leave it. */
  about: (claim: Claim, at: (term: Term) => Value | undefined) => Claim;
};

const made = new WeakMap<ClassifyTables, Wording>();

/** {@link Wording}, made once for a set of tables. */
export function wordingOf(tables: ClassifyTables): Wording {
  const known = made.get(tables);
  if (known) return known;
  const read = (gloss: string): Reading => {
    const spelled = spellGloss(gloss, tables);
    invariant("text" in spelled, () => `${gloss} does not spell: ${"why" in spelled ? spelled.why : ""}`);
    return readText(spelled.text, tables)[0]!;
  };
  const listOf = (term: Term | undefined): Term & { kind: "list" } => {
    invariant(term?.kind === "list", "a denied word reads as a list of one");
    return term;
  };
  const absent = listOf(read("z-tag.A | [v-exist | v-not] | [in | bl-tag.O]").claim.verb);
  const unlike = listOf(read("z-tag.A | [g-big | g-not]").claim.predicate[0]);
  const not = (list: Term & { kind: "list" }, member: Term): Term => ({ ...list, members: [member], parts: list.parts.map((p) => ({ ...p, members: [member] })) });

  const FRONT: Record<Site, { front: LeafFront; line: (leaf: string) => string }> = {
    subject: { front: ROLE.subject, line: (leaf) => `${leaf} | v-exist` },
    object: { front: ROLE.object, line: (leaf) => `z-tag.A | ${leaf} | v-hold` },
    extraNoun: { front: ROLE.extraNoun, line: (leaf) => `z-tag.A | v-tell | ${leaf}` },
    place: { front: HOSTED, line: (leaf) => `z-tag.A | [in | ${leaf}]` },
  };
  const terms = new Map<string, Term>();
  // A thing is named by its name word or by its key, never by its label: two bells are both labelled *bell*.
  const termOf = (v: Value, site: Site): Term => {
    const key = `${site} ${v.name ?? valueKey(v)}`;
    const { front, line } = FRONT[site];
    const leaf = v.name === undefined ? span(front as typeof ROLE.subject, valueKey(v)) : nameLeaf(front, v.name, tables);
    invariant(leaf, () => `${v.name} is no name word`);
    const term = terms.get(key) ?? termAt(read(line(leaf)).claim, site)!;
    terms.set(key, term);
    return term;
  };
  const about: Wording["about"] = (claim, at) => {
    const put = (term: Term, site: Site): Term => {
      const v = at(term);
      return v ? termOf(v, site) : term;
    };
    return {
      ...claim,
      roles: Object.fromEntries(CLAIM_ROLES.flatMap((role) => (claim.roles[role] ? [[role, put(claim.roles[role], role)]] : []))),
      details: claim.details.map((d) => (d.hosted ? { ...d, hosted: put(d.hosted, "place") } : d)),
    };
  };
  const denied = (claim: Claim): Claim =>
    claim.verb ? { ...claim, verb: not(absent, claim.verb) } : { ...claim, predicate: claim.predicate.map((q) => not(unlike, q)) };
  const saying = (gloss: string): Saying => saidIn(read(gloss).claim, [])![0]!.says;
  const kinds = new Map<string, Saying>();
  const wording: Wording = {
    exists: saying("z-tag.A | v-exist"),
    kind: (noun) => {
      const key = kindOf(noun);
      if (key === undefined || noun.kind !== "thing") return undefined;
      const word = leaf(ROLE.adjective, noun.root, noun.values!["ending"] as Ending, tables);
      invariant(word, () => `the noun ${noun.root} has no adjective`);
      const says = kinds.get(key) ?? saying(`z-tag.A | ${word}`);
      invariant(says.key === key, () => `the adjective ${word} says something else than its noun`);
      kinds.set(key, says);
      return says;
    },
    about,
    claim: (says, of, so) => {
      const things = new Map(says.sites.map((site, i) => [termAt(says.claim, site)!, of[i]!]));
      const said = about(says.claim, (term) => things.get(term));
      // works around: src/interpret/solve-questions.ts#follows: after *the bell is in the hall* it can't tell whether the bell does not exist in the hall
      const plain = firstPlace(said) ? { ...said, verb: absent.members[0]! } : said;
      return so ? plain : denied(plain);
    },
  };
  made.set(tables, wording);
  return wording;
}

/** A saying about things as morph gloss, with each thing as `named` has it under its front; undefined where no gloss says it. */
export function glossOfSaid({ says, of, so }: { says: Saying; of: readonly Value[]; so: boolean }, tables: ClassifyTables, named: (thing: Value, front: LeafFront) => string): string | undefined {
  // By its key alone, since a name would be written as a word.
  const claim = wordingOf(tables).claim(says, of.map(({ name: _, ...v }): Value => v), so);
  const reading: Reading = { id: "said:0.0", source: undefined as never, frames: [...says.frames], order: [], unordered: [], claim, links: [], unread: [] };
  const said = realize(project([reading], tables)[0]!, tables);
  if (!("gloss" in said)) return undefined;
  return says.sites.reduce((text, site, i) => {
    const front: LeafFront = site === "place" ? HOSTED : site;
    return text.replaceAll(span(front as typeof ROLE.subject, valueKey(of[i]!)), () => named(of[i]!, front));
  }, said.gloss);
}
