/**
 * Whether two people's claims are the same (docs/meta/argument-map.md#same): each fits the other as a claim, with no
 * switch, a denial taken off both. `match` reads the claim alone, so what it leaves out is compared here: the frames that
 * say what a claim covers, how many each noun names, and which one. Browser-safe: no Node APIs.
 */
import type { FrameFamily } from "../parse/scope.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { match, throughAntecedent, type TermSite } from "../interpret/match.js";
import type { Claim, Detail, Frame, Term } from "../interpret/types.js";
import type { LexWord } from "../parse/types.js";
import type { Sides, Stand } from "./sides.js";

/**
 * The families whose frames say how a claim is put, not what it covers: two claims that differ in these alone are the
 * same. A frame of any other family (*always*, *every K*, *still*) must be on both, so a family added later keeps two
 * claims apart until it is put here.
 */
export const PUT_FORWARD: ReadonlySet<FrameFamily> = new Set(["force", "stance", "holder", "attitude", "call", "quote", "mirative", "sake", "hinge"]);

/** `same`; `maybe` when a noun of one is brought in as new, so they may be about two things; undefined when they differ. */
export function sameClaim(a: Stand, b: Stand, { person }: Pick<Sides, "person">): "same" | "maybe" | undefined {
  const site = (x: Stand): TermSite => ({ reading: x.reading, person: (term) => person(term, x.reading) });
  const fits = (query: Stand, target: Stand): boolean => {
    const binding = match(query.claim, target.claim, { querySite: site(query), targetSite: site(target) });
    return !!binding && !binding.blanks.length && !binding.switches.length && !binding.islands && !binding.listFrames;
  };
  if (!fits(a, b) || !fits(b, a)) return undefined;
  // A frame that no rule holds may change what a claim covers or not: the pair fits, and is shown as not checked.
  const checked = a.side !== "not checked" && b.side !== "not checked";
  if (a.doer !== b.doer || (checked && covers(a) !== covers(b))) return undefined;
  const [as, bs] = [nouns(a.claim), nouns(b.claim)];
  if (as.map((n) => n.key).join() !== bs.map((n) => n.key).join()) return undefined;
  return as.some((n, i) => n.first !== bs[i]!.first && (n.fresh || bs[i]!.fresh)) ? "maybe" : "same";
}

/** The frames that say what a claim covers, a denial and a first mention aside. */
function covers({ reading, steps, path }: Stand): string {
  const denials = new Set<Frame>(steps.flatMap((s) => (s.kind === "mode" && s.mode === "denied" && s.frame ? [s.frame] : [])));
  const own = path.frames.filter((pf) => pf.reading === reading).map((pf) => pf.frame);
  const kept = own.filter((f) => !denials.has(f) && !PUT_FORWARD.has(f.family) && f.key !== "slot:newMember");
  return kept.map((f) => JSON.stringify([f.key, Object.entries(f.values).sort(), (f.details ?? []).map(wordsOf)])).sort().join();
}

const wordsOf = (detail: Detail): string => detail.words.map((w) => w.raw).join(" ");

const wordOf = (term: Term): LexWord | undefined => (term.kind === "thing" ? term.head : "word" in term ? term.word : undefined);

/** A noun of a claim: its place and number (`key`), where it was first said (`first`), and whether that brought it in as new. */
type Noun = { key: string; first: number | undefined; fresh: boolean };

/** The nouns of a claim's roles and of the phrases in its details, in the order of their places. */
function nouns(claim: Claim): Noun[] {
  const out: Noun[] = [];
  const inTerm = (term: Term, at: string): void => {
    if (term.kind === "list") return term.members.forEach((m, i) => inTerm(m, `${at}/${i}`));
    if (term.kind === "clause") return void out.push(...nouns(term.reading.claim).map((n) => ({ ...n, key: `${at}/${n.key}` })));
    const first = throughAntecedent(term);
    const fresh = first.kind === "thing" && !first.named && first.values?.["ending"] === ENDING.concrete;
    out.push({ key: `${at}${wordOf(term)?.plural ? " x" : ""}`, first: wordOf(first)?.at, fresh });
    if (first.kind === "thing") first.details.forEach((d) => inDetail(d, `${at}/${d.kind}`));
  };
  const inDetail = (detail: Detail, at: string): void => {
    if (detail.hosted) inTerm(detail.hosted, at);
    detail.details?.forEach((d) => inDetail(d, `${at}/${d.kind}`));
  };
  for (const [letter, term] of Object.entries(claim.roles) as [string, Term][]) inTerm(term, letter);
  claim.details.forEach((d) => inDetail(d, `detail/${d.key}`));
  return out.sort((x, y) => (x.key < y.key ? -1 : x.key > y.key ? 1 : 0));
}
