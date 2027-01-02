/**
 * Row 99, a hook between two phrases of one role, `A HOOK B` (hooks.md#closed-open): the claims a sentence with one makes.
 * - `el` and `em` (hooks.md#instead-el) put B in A's place: the claim about B, and the claim about A denied.
 * - `al`, `am`, `ol` and `om` (hooks.md#including-am-al, hooks.md#rather-ol) claim A and claim B in the same role.
 * - `ul` and `um` (hooks.md#except-ul) leave open what is said of B, so the hook stays on the claim, and `match()` keeps
 *   a claim with one from answering a question without it.
 * Hooks in a row all belong to the first phrase (in-clause-hooks.md#parallel-chains). `droppedParts` reports a hook that
 * no claim here uses: one on an adverb, a denial of A beside a frame or a denial the two are not read with, or a hook in
 * a sentence that is a term.
 */
import { ENDING, ROLE, SERIES } from "../grammar/jobs.generated.js";
import type { LexWord } from "../parse/types.js";
import { CLAIM_ROLES, type ClaimRole } from "./claim-roles.js";
import { thing } from "./read-context.js";
import { plainLabel } from "./translate-body.js";
import { claimTerms, plainView, replaceTerm, termDetails } from "./translate-helpers.js";
import { measures } from "./translate-margin.js";
import { withoutMembers } from "./translate-members.js";
import type { Ctx, Frames } from "./translate-types.js";
import type { Translator } from "./translate.js";
import type { Claim, Detail, Reading, Term } from "./types.js";
import { phraseHookOf } from "./value.js";

/** What a hook says beside its claim about B, by name; `first`, the claim about A that a mark of the pair names too, `denied` where B replaces A. */
export type HookMark = { name: string; first?: Claim; denied?: boolean };

/** A claim a hooked sentence makes, or with `denied` one it denies; `marks`, what its hooks say beside it ({@link marksOf}). */
export type HookedClaim = { claim: Claim; denied?: true; marks?: readonly HookMark[] };

/** The marks of a pair, `name(Ta, Tb)`: which phrase the hook goes with, which the claims about A and B alone do not say. */
export const PAIR_MARKS: ReadonlySet<string> = new Set(["hooked", "instead", "several"]);

const replaces = (d: Detail): boolean => phraseHookOf(d) === "instead";

/** Whether a hook between two phrases brings claims of its own ({@link hookedClaims}), so a term that only holds it drops it. */
export const bringsClaims = (d: Detail): boolean => replaces(d) || ["add", "reword"].includes(phraseHookOf(d) ?? "");

/**
 * What a hook says of its B beside the claim, as marks a question with the hook asks too. Each says which A its B goes
 * with ({@link PAIR_MARKS}), so in a chain no later hook is said of the B before it (in-clause-hooks.md#parallel-chains):
 * closed `el` that B alone takes A's place, open `em` that B is one of several replacements (hooks.md#closed-open), and
 * the others that B stands beside A. Closed `al` and `ol` say too that B is the whole of it; `ol` and `om` say that A and
 * B are the same (hooks.md#rather-ol).
 */
function marksOf(hook: Detail): string[] {
  const closed = hook.values["ending"] === ENDING.concrete;
  if (replaces(hook)) return [closed ? "instead" : "several"];
  return ["hooked", ...(closed ? ["whole"] : []), ...(phraseHookOf(hook) === "reword" ? ["same"] : [])];
}

const at = (word: LexWord | undefined): number => word?.at ?? 0;

/** One place of the claim, the phrase A, with the hooks on it and the claim with another phrase there. */
type Place = { hooks: Detail[]; put: (claim: Claim, b: Term) => Claim; /** The adjective A is, a detail of its noun that the claims write as another word. */ own?: Detail; /** The claim that A alone is so, to deny; none when a phrase inside a larger one is replaced. */ alone?: (claim: Claim) => Claim };

/** The claim less these hooks, on the claim itself and on a role's list. */
function without(claim: Claim, hooks: ReadonlySet<Detail>): Claim {
  const roles: Claim["roles"] = {};
  for (const r of CLAIM_ROLES) {
    const t = claim.roles[r];
    if (t) roles[r] = t.kind === "list" && t.sharedDetails?.some((d) => hooks.has(d)) ? { ...t, sharedDetails: t.sharedDetails.filter((d) => !hooks.has(d)) } : t;
  }
  return { ...claim, roles, details: claim.details.filter((d) => !hooks.has(d)) };
}

/** The adjective the hook comes after: the last predicate word before it, or the last `/ɡ/` word on a noun of a role. */
function adjectivePlace(tr: Translator, claim: Claim, hook: Detail): Omit<Place, "hooks"> | undefined {
  const here = at(hook.words[0]);
  const i = claim.predicate.findLastIndex((p) => p.kind === "thing" && at(p.head) < here);
  if (i >= 0) return { put: (c, b) => ({ ...c, predicate: c.predicate.map((p, j) => (j === i ? b : p)) }), alone: (c) => c };
  const found = CLAIM_ROLES.flatMap((role) => {
    const t = claim.roles[role];
    return t?.kind === "thing" ? t.details.flatMap((d) => (d.key === "slot:adj" && d.words[0] && at(d.words[0]) < here ? [{ role, d }] : [])) : [];
  }).sort((x, y) => at(x.d.words[0]) - at(y.d.words[0])).at(-1);
  if (!found) return undefined;
  const { role, d } = found;
  const noun = claim.roles[role] as Extract<Term, { kind: "thing" }>;
  // With a verb beside it the adjective only describes its noun, and no claim of A alone is there to deny.
  if (role !== ROLE.subject || claim.verb || claim.predicate.length) {
    return { own: d, put: (c, b) => (c.roles[role] === noun ? { ...c, roles: { ...c.roles, [role]: { ...noun, details: noun.details.flatMap((x) => (x === d ? termDetails(b).filter((y) => y.key === "slot:adj") : [x])) } } } : c) };
  }
  // With none the adjective is what the sentence says of its subject (`zazozon gadamul.`), and so is B: both of one thing,
  // the new noun the sentence brings in or the one it goes back to.
  const one = { ...noun, details: noun.details.filter((x) => x !== d) };
  if (tr.newMembers.has(noun)) tr.newMembers.add(one);
  const known = tr.consts.get(noun);
  if (known !== undefined) tr.consts.set(one, known);
  // What else a name has beside it stands (`zazozon gelazem gadamul el guzemel.`), and is no part of what is denied.
  const denied = one.named ? { ...one, details: one.details.filter((x) => !plainLabel(x)) } : one;
  const is = (c: Claim, who: Term, label: Term): Claim => ({ ...c, roles: { ...c.roles, ...(c.roles[role] === noun ? { [role]: who } : {}) }, predicate: [label] });
  return { own: d, put: (c, b) => is(c, one, b), alone: (c) => is(c, denied, { ...thing(d.words[0]!), details: [d] } as Term) };
}

/** Where a hook's A is: the phrase of its role before it; undefined with none, as for a hook on an adverb. */
function placeOfHook(tr: Translator, claim: Claim, hook: Detail): Omit<Place, "hooks"> | undefined {
  const part = hook.values["part"];
  if (part === ROLE.adjective) return adjectivePlace(tr, claim, hook);
  if (part === ROLE.verb) return claim.verb && { put: (c, b) => ({ ...c, verb: b }), alone: (c) => c };
  const role = part as ClaimRole;
  const a = claim.roles[role];
  // A set's exceptions are its own (`zual ul zazozon`), and what else a hook after it does has no row.
  if (!a || (a.kind === "list" && (a.values["series"] === SERIES.everythingBut || a.frames?.length))) return undefined;
  return { put: (c, b) => ({ ...c, roles: { ...c.roles, [role]: b } }), alone: (c) => c };
}

/** The claim's places with a hook that brings claims, each with its hooks in text order. */
function hookedPlaces(tr: Translator, claim: Claim): Place[] {
  const hooks = [...claim.details, ...CLAIM_ROLES.flatMap((r) => { const t = claim.roles[r]; return t?.kind === "list" ? (t.sharedDetails ?? []) : []; })].filter(
    // *Never including B* (`wal al`) does not add B.
    (d) => bringsClaims(d) && d.hosted && !d.frames?.length,
  );
  const out = new Map<string, Place>();
  for (const hook of hooks) {
    const part = hook.values["part"] ?? "";
    const known = out.get(part);
    if (known) known.hooks.push(hook);
    else {
      const place = placeOfHook(tr, claim, hook);
      if (place) out.set(part, { ...place, hooks: [hook] });
    }
  }
  return [...out.values()];
}

/** The claim that a verb was to be done instead of, without the words after the hook that measure the verb done in its place (`zazozon vowurol el vozuyel hruwul.`: it is the sitting that fell short). */
function withoutLaterMeasures(claim: Claim, hook: Detail): Claim {
  return hook.values["part"] === ROLE.verb ? { ...claim, details: claim.details.filter((d) => !(measures(d) && at(d.words[0]) > at(hook.words[0]))) } : claim;
}

/** The claim about each member of its *and* lists, since what holds of a list's members is denied of each; undefined with a list no denial distributes. */
function eachMember(tr: Translator, claim: Claim): Claim[] | undefined {
  const list = claimTerms(claim, false).find((t) => t.kind === "list");
  if (list?.kind !== "list") return [claim];
  if (list.values["series"] !== SERIES.and || list.values["ending"] === ENDING.resume || !list.members.length || list.parts.length !== 1 || list.bound || list.sharedDetails?.length) return undefined;
  tr.write(list);
  const each = list.members.map((m) => eachMember(tr, replaceTerm(claim, list, m)));
  return each.every((c) => c !== undefined) ? each.flat() : undefined;
}

/**
 * What a reading with hooks between phrases claims, the first in the reading's place; undefined with none to read. Where
 * several roles have one, each phrase said in a role goes with each said in the others, and what a phrase replaces is
 * denied of the phrases that hold in the others (`zazozon el zalazun dodozel el dogozel vayebel.`).
 */
export function hookedClaims(tr: Translator, reading: Reading, frames: Frames, ctx: Ctx): HookedClaim[] | undefined {
  const places = hookedPlaces(tr, reading.claim);
  if (!places.length) return undefined;
  const plain = (Object.entries(frames) as [keyof Frames, unknown][]).every(([key, frame]) => !frame || (Array.isArray(frame) && !frame.length) || key === "holder" || key === "channel" || key === "standalone");
  const denies = claimTerms(reading.claim).some((t) => t.kind === "list" && t.frames?.length);
  // Beside a frame that a second claim would write its rules for again, only what stands in A's place is read.
  const adds = plain && !ctx.deny && !ctx.choice && (!ctx.wrap || plainView(ctx.wrap));
  // A denied sentence denies each phrase the hook adds, and says nothing of one that B replaces.
  const alone = adds && !denies;
  const used = places.map((p) => ({ ...p, hooks: p.hooks.filter((h) => replaces(h) || adds) })).filter((p) => p.hooks.length);
  if (!used.length) return undefined;
  const bare = without(reading.claim, new Set(used.flatMap((p) => p.hooks)));
  // What else a chain says goes with its first A (in-clause-hooks.md#parallel-chains, same-role-words.md#same-role-words):
  // an exception to A, a range from it or who it comes after is none of a phrase added beside it. A phrase in A's place
  // keeps the same-role word alone, which the denied claim about A does not say ({@link withoutMembers}).
  const withA = (p: Place): Detail[] => bare.details.filter((d) => d.values["part"] === p.hooks[0]!.values["part"] && (phraseHookOf(d) === "except" || d.key === "hookJob:span" || d.values["role"] === "member"));
  /** A phrase said in a place: the claim with it there, its hook, and the claim about the A it goes with. */
  type Way = { put: (claim: Claim) => Claim; hook?: Detail; first?: (claim: Claim) => Claim | undefined };
  const replacedIn = (p: Place, hook: Detail) => (c: Claim): Claim | undefined => p.alone?.(withoutMembers(withoutLaterMeasures(c, hook), hook.values["part"]));
  const said = used.map((p): Way[] => {
    const instead = p.hooks.filter(replaces);
    const drop = new Set(withA(p));
    const hooksOfA = new Set([...drop].filter((d) => d.values["role"] !== "member"));
    const own: Way[] = instead.length ? instead.map((hook) => ({ put: (c) => p.put(without(c, hooksOfA), hook.hosted!), hook, first: replacedIn(p, hook) })) : [{ put: (c) => c }];
    return [...own, ...p.hooks.filter((h) => !instead.includes(h)).map((hook): Way => ({ put: (c) => p.put(without(c, drop), hook.hosted!), hook, first: (c) => c }))];
  });
  const marksIn = ({ hook, first }: Way, claim: Claim): HookMark[] => {
    const a = first?.(claim);
    return hook && alone ? marksOf(hook).map((name) => ({ name, ...(a && PAIR_MARKS.has(name) ? { first: a, denied: replaces(hook) } : {}) })) : [];
  };
  // A later place's phrase stands in a mark's claim about A as well.
  const all = (ways: readonly Way[][]) =>
    ways.reduce<{ claim: Claim; marks: HookMark[] }[]>(
      (claims, way) => claims.flatMap(({ claim, marks }) => way.map((w) => ({ claim: w.put(claim), marks: [...marks.map((m) => (m.first ? { ...m, first: w.put(m.first) } : m)), ...marksIn(w, claim)] }))),
      [{ claim: bare, marks: [] }],
    );
  used.flatMap((p) => p.hooks.filter((h) => !replaces(h))).forEach((h, i) => tr.beside.set(h.hosted!, `h${i + 1}`));
  const out: HookedClaim[] = all(said);
  used.forEach((p, i) => {
    // The hook replaces A alone, and a same-role word before or after it "still relates its phrase to A"
    // (same-role-words.md#same-role-words), so what the word says of its B is no part of what is denied of A.
    const replacing = p.hooks.find(replaces);
    const denied = replacing ? alone && p.alone && all(said.map((ways, j) => (i === j ? [{ put: (c) => replacedIn(p, replacing)(c)! }] : ways))).map(({ claim }) => eachMember(tr, claim)) : [];
    // A denial left out leaves the hook dropped, though its B is said.
    if (!denied || !denied.every((c) => c !== undefined)) return;
    for (const claim of denied.flat()) out.push({ claim, denied: true });
    tr.write(...p.hooks, ...(p.own ? [p.own] : []));
  });
  return out;
}
